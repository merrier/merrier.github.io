// Run after hexo generate, before HTML minification. Leave original files intact.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('cheerio');
const sharp = require('sharp');
const root = path.resolve('public');
const converted = new Map();
let saved = 0;

async function optimize(src) {
    if (!src || !/^\/(?!\/)[^?#]+\.(png|jpe?g)$/i.test(src)) return;
    let file;
    try { file = path.resolve(root, '.' + decodeURIComponent(src)); } catch { return; }
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return;
    if (converted.has(file)) return converted.get(file);
    converted.set(file, false);
    try {
        const image = sharp(file);
        const meta = await image.metadata();
        if ((meta.pages || 1) > 1 || !['jpeg', 'png'].includes(meta.format)) return;
        const bytes = await image.rotate().webp({ quality: 84 }).toBuffer();
        const original = fs.statSync(file).size;
        if (bytes.length >= original) return;
        fs.writeFileSync(file + '.qing.webp', bytes);
        converted.set(file, true);
        saved += original - bytes.length;
        return true;
    } catch (err) {
        console.warn('Qing image skipped:', src, err.message);
    }
}

async function run() {
    for (const name of fs.readdirSync(root, { recursive: true })) {
        if (!name.endsWith('.html')) continue;
        const file = path.join(root, name);
        let html = fs.readFileSync(file, 'utf8');
        if (!html.includes('data-reader=')) continue;
        const $ = load(html, { sourceCodeLocationInfo: true });
        if (!$('[data-reader]').data('reader')?.images) continue;
        for (const node of $('.post-body img[src]:not([srcset])').toArray().reverse()) {
            const img = $(node);
            const src = img.attr('src');
            if (img.closest('picture').length || !(await optimize(src))) continue;
            const { startOffset, endOffset } = node.sourceCodeLocation;
            img.attr('data-original-src', src).attr('src', src + '.qing.webp');
            html = html.slice(0, startOffset) + $.html(img) + html.slice(endOffset);
        }
        fs.writeFileSync(file, html);
    }
    console.log('Qing WebP:', [...converted.values()].filter(Boolean).length, 'images,', saved, 'bytes saved per complete set');
}
run().catch(err => { console.error(err); process.exitCode = 1; });
