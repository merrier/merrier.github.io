'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('cheerio');

async function probe(url, request = fetch) {
    try {
        for (const method of ['HEAD', 'GET']) {
            const response = await request(url, { method, signal: AbortSignal.timeout(8000), redirect: 'manual' });
            await response.body?.cancel();
            const status = response.status;
            if (status >= 200 && status < 300) return null;
            if (status >= 300 && status < 400) return { state: 'redirect', status };
            if (method === 'GET') return { state: [404, 410].includes(status) ? 'broken' : 'unverified', status };
        }
    } catch (err) {
        return { state: 'unverified', reason: err.cause?.code || err.name };
    }
}

async function check(root, external = false, request = fetch) {
    const issues = [];
    const urls = new Map();
    const home = load(fs.readFileSync(path.join(root, 'index.html'), 'utf8'));
    const site = new URL('.', home('link[rel=canonical]').attr('href'));
    let articles = 0, references = 0;
    for (const file of fs.readdirSync(root, { recursive: true })) {
        if (!file.endsWith('.html')) continue;
        const html = fs.readFileSync(path.join(root, file), 'utf8');
        if (!html.includes('data-reader=')) continue;
        const $ = load(html);
        articles++;
        const base = $('link[rel=canonical]').attr('href');
        $('.post-body a[href], .post-body img').each((_, el) => {
            const image = el.name === 'img';
            const href = $(el).attr(image ? 'src' : 'href')?.trim();
            if (href?.startsWith('#') || /^(mailto|tel|data|javascript):/i.test(href)) return;
            const ref = { file, type: image ? 'image' : 'link', href };
            references++;
            try {
                if (!href) throw new Error();
                const url = new URL(href, base);
                if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw new Error();
                url.hash = '';
                if (url.host !== site.host || !url.pathname.startsWith(site.pathname)) {
                    if (!urls.has(url.href)) urls.set(url.href, []);
                    urls.get(url.href).push(ref);
                    return;
                }
                let target = path.resolve(root, decodeURIComponent(url.pathname.slice(site.pathname.length)));
                if (target !== root && !target.startsWith(root + path.sep)) throw new Error();
                if (fs.statSync(target, { throwIfNoEntry: false })?.isDirectory()) target = path.join(target, 'index.html');
                if (!fs.existsSync(target)) issues.push({ ...ref, state: 'missing' });
            } catch (_) { issues.push({ ...ref, state: 'invalid' }); }
        });
    }
    if (external) {
        const entries = urls.entries();
        await Promise.all(Array.from({ length: 5 }, async () => {
            for (const [url, refs] of entries) {
                const result = await probe(url, request);
                if (result) for (const ref of refs) issues.push({ ...ref, ...result });
            }
        }));
    }
    return { articles, references, externalURLs: urls.size, externalChecked: external, issues };
}

module.exports = { check, probe };
if (require.main === module) {
    check(path.resolve('public'), process.argv.includes('--external')).then(report => {
        fs.writeFileSync('qing-links.json', JSON.stringify(report, null, 2) + '\n');
        console.log('Qing: %d articles, %d references, %d external URLs, %d findings. See qing-links.json',
            report.articles, report.references, report.externalURLs, report.issues.length);
    }).catch(err => { console.error(err); process.exitCode = 1; });
}
