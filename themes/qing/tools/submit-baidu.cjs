// Run from the blog root after publishing; credentials stay in the CI environment.
'use strict';

const fs = require('node:fs');
const cheerio = require('cheerio');

function sitemapURLs(xml, site, limit) {
    const siteURL = new URL(site.includes('://') ? site : 'https://' + site);
    const $ = cheerio.load(xml, { xmlMode: true });
    if (!$('urlset').length) throw new Error('需要 urlset 格式的 sitemap 文件');
    const entries = $('urlset > url').toArray().map(node => ({
        url: $(node).children('loc').text().trim(),
        updated: Date.parse($(node).children('lastmod').text()) || 0
    })).sort((a, b) => b.updated - a.updated);
    const urls = new Set();
    for (const entry of entries) {
        let url;
        try { url = new URL(entry.url); } catch (_) { continue; }
        if (!['http:', 'https:'].includes(url.protocol) || url.hostname !== siteURL.hostname || url.username || url.password) continue;
        if (site.includes('://') && url.origin !== siteURL.origin) continue;
        url.hash = '';
        urls.add(url.href);
    }
    return [...urls].slice(0, limit);
}

async function submitURLs(urls, endpoint, fetcher = fetch) {
    const response = await fetcher(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: urls.join('\n'),
        redirect: 'error',
        signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('百度接口 HTTP ' + response.status);
    const result = await response.json();
    // Do not echo the endpoint, token, or arbitrary server response into CI logs.
    if (result.error) throw new Error('百度接口返回错误码 ' + Number(result.error));
    if (result.success !== urls.length || (result.not_same_site || []).length || (result.not_valid || []).length) {
        throw new Error('百度未接受全部链接：提交 ' + urls.length + '，接受 ' + (Number(result.success) || 0));
    }
    return { success: result.success, remain: result.remain };
}

async function main() {
    const dryRun = process.argv.includes('--dry-run');
    const api = process.env.BAIDU_PUSH_API;
    if (!api && !dryRun) {
        console.log('未配置 BAIDU_PUSH_API，跳过百度链接提交。');
        return;
    }
    const endpoint = api ? new URL(api) : null;
    if (endpoint && (!['http:', 'https:'].includes(endpoint.protocol) || !endpoint.searchParams.get('token'))) {
        throw new Error('BAIDU_PUSH_API 必须是平台提供的带 token 的 HTTP(S) 提交地址');
    }
    const site = endpoint ? endpoint.searchParams.get('site') : process.env.BAIDU_SITE;
    if (!site) throw new Error('提交地址缺少 site；预览时请设置 BAIDU_SITE');
    const limit = Number(process.env.BAIDU_LIMIT || 100);
    if (!Number.isSafeInteger(limit) || limit < 1) throw new Error('BAIDU_LIMIT 必须是正整数');
    const file = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'public/baidusitemap.xml';
    const urls = sitemapURLs(fs.readFileSync(file, 'utf8'), site, limit);
    if (!urls.length) throw new Error('sitemap 中没有符合站点配置的链接');
    if (dryRun) {
        console.log('预览：将提交 ' + urls.length + ' 条链接（未发送请求）');
        console.log(urls.join('\n'));
        return;
    }
    const result = await submitURLs(urls, endpoint.href);
    console.log('百度已接受 ' + result.success + ' 条链接，剩余配额：' + result.remain);
}

module.exports = { sitemapURLs, submitURLs };
if (require.main === module) {
    main().catch(error => {
        // URL parsing/network errors may contain the secret endpoint; keep these generic.
        console.error(error instanceof TypeError ? '百度提交配置或网络连接失败，请检查配置。' : error.message);
        process.exitCode = 1;
    });
}
