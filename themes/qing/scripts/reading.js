'use strict';
const { execFileSync } = require('node:child_process');
const { load } = require('cheerio');

hexo.extend.helper.register('qing_body', function(content) {
    if (!this.theme.reader.images) return content;
    const $ = load(content, null, false);
    $('img:not([loading])').attr('loading', 'lazy').attr('decoding', 'async');
    return $.html();
});

const records = new Map();
let total = 0;
let firstPost;
// Use the same published posts for statistics and sorting, after Hexo refreshes locals.
hexo.extend.generator.register('qing-updated', function(locals) {
    const history = new Map();
    try {
        const log = execFileSync('git', ['-c', 'core.quotePath=false', 'log', '--format=@%ct', '--name-only', '--no-renames', '--', this.config.source_dir + '/_posts'], {
            cwd: this.base_dir, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore']
        });
        let time;
        for (const line of log.split('\n')) {
            if (line.startsWith('@')) time = Number(line.slice(1)) * 1000;
            else if (line && !history.has(line)) history.set(line, time);
        }
    } catch (_) {
        this.log.warn('Qing: Git history unavailable, using explicit updated or publication dates.');
    }
    records.clear();
    total = 0;
    firstPost = Date.now();
    locals.posts.forEach(post => {
        const $ = load(post.content || '', null, false);
        $('pre,script,style,.highlight,.external-link-icon').remove();
        $('p,li,h1,h2,h3,h4,h5,h6,br').after(' ');
        const summary = $.root().text().replace(/\s+/g, ' ').trim().slice(0, 160);
        const image = post.img || $('img[src]').first().attr('src');
        const words = ($.root().text().match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[a-zA-Z0-9]+|[\p{L}\p{N}]/gu) || []).length;
        const explicit = /^updated\s*:/m.test((post.raw || '').split(/\r?\n---\s*\r?\n/)[0]);
        const updated = Math.max(+post.date, explicit ? +post.updated : history.get(this.config.source_dir + '/' + post.source) || 0);
        firstPost = Math.min(firstPost, +post.date);
        total += words;
        records.set(post.path, { words, updated, summary, image, post, tags: post.tags.map(t => t.name), categories: post.categories.map(c => c.name) });
    });
    if (!this.theme.config.post_sort || !this.theme.config.show_updated) return [];
    const config = this.config.index_generator || {};
    const posts = locals.posts.toArray().slice().sort((a, b) =>
        records.get(b.path).updated - records.get(a.path).updated || b.date - a.date);
    return require('hexo-pagination')((config.path ? config.path.replace(/\/$/, '') + '/' : '') + 'sort/updated', posts, {
        perPage: config.per_page ?? this.config.per_page, layout: 'index', format: (this.config.pagination_dir || 'page') + '/%d/',
        data: { __index: true, qing_sort: 'updated' }
    });
});

hexo.extend.helper.register('qing_info', post => records.get(post.path));
hexo.extend.helper.register('qing_days', () => Math.floor((Date.now() - firstPost) / 86400000) + 1);
hexo.extend.helper.register('qing_total', () => total.toLocaleString('en-US'));
hexo.extend.helper.register('qing_related', function(post, limit) {
    const current = records.get(post.path);
    if (!current || !limit) return [];
    const series = title => (title || '').split(/——|（|之|，/)[0];
    const overlap = (a, b) => a.filter(value => b.includes(value)).length;
    return [...records.values()].filter(r => r !== current).map(r => ({
        post: r.post, score: (series(post.title) === series(r.post.title) ? 4 : 0) + 3 * overlap(r.tags, current.tags) + overlap(r.categories, current.categories)
    })).filter(r => r.score).sort((a, b) => b.score - a.score || b.post.date - a.post.date)
        .slice(0, limit).map(r => r.post);
});

// Apply priorities before pagination while preserving the site's configured default order.
hexo.on('ready', function() {
    const index = hexo.extend.generator.get('index');
    if (!index) return;
    hexo.extend.generator.register('index', async function(locals) {
        const pages = await index.call(this, locals);
        if (!this.theme.config.post_pin || !locals.posts.toArray().some(p => Number(p.pin) > 0)) return pages;
        const all = pages.flatMap(p => p.data.posts.toArray());
        all.sort((a, b) => (Number(b.pin) || 0) - (Number(a.pin) || 0));
        let offset = 0;
        for (const { data } of pages) {
            const end = offset + data.posts.length;
            data.posts = all.slice(offset, end);
            offset = end;
        }
        return pages;
    });
});
