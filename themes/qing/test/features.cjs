const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { JSDOM } = require('jsdom');
const nunjucks = require('nunjucks');
const { sitemapURLs, submitURLs } = require('../tools/submit-baidu.cjs');
const theme = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(theme, name), 'utf8');

function registration(file, type) {
    let callback;
    const filename = path.join(theme, 'scripts', file);
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
        hexo: { extend: { [type]: { register: (name, fn) => { callback = fn; } } } },
        require: createRequire(filename), URL, Math
    }, { filename });
    return callback;
}
const externalLinks = registration('external-links.js', 'filter');
const sortPosts = registration('post-sort.js', 'generator');
const valineOptions = registration('valine.js', 'helper');
const render = (file, context) => nunjucks.renderString(read(file), context);
const documentOf = html => new JSDOM(html).window.document;

test('external links: preserve content, ignore internal/image/code/non-HTTP links, remain idempotent', () => {
    const context = { theme: { config: { external_link_icon: true } }, config: { url: 'https://example.com/blog/' } };
    const content = '<p>中文 &amp; text <a href="https://other.test/x?a=1&amp;b=2">外部 <em>链接</em></a>' +
        '<a href="//other.test/x">协议相对</a><a href="http://example.com/a">本站</a><a href="../a">相对</a>' +
        '<a href="#id">锚点</a><a href="mailto:a@b.test">邮件</a><a href="https://other.test"><img src="/a.png">图片</a>' +
        '<code><a href="https://other.test">代码</a></code><a href="http://[">无效</a></p>';
    const result = externalLinks.call(context, { content }).content;
    const doc = documentOf(result);
    assert.equal(doc.querySelectorAll('.external-link-icon').length, 2);
    assert.equal(doc.querySelector('a').getAttribute('href'), 'https://other.test/x?a=1&b=2');
    assert.equal(doc.querySelector('em').textContent, '链接');
    assert(doc.querySelector('p').textContent.startsWith('中文 & text'));
    assert.equal(externalLinks.call(context, { content: result }).content, result);
    context.theme.config.external_link_icon = false;
    assert.equal(externalLinks.call(context, { content }).content, content);
});

test('optional site verification and ICP values are escaped and omitted when empty', () => {
    const context = { theme: {}, config: {}, page: {}, qing_seo: () => '', moment: () => ({ format: () => "2026" }), __: key => key, partial: () => '' };
    const seo = 'layout/_partial/_head-sections/seo.njk';
    const copyright = 'layout/_partial/copyright.njk';
    assert(!documentOf(render(seo, context)).querySelector('[name="google-site-verification"]'));
    assert(!documentOf(render(copyright, context)).querySelector('[href="https://beian.miit.gov.cn/"]'));
    context.theme = { google_site_verification: 'token"<tag>', icp: '测试<script>号' };
    assert.equal(documentOf(render(seo, context)).querySelector('[name="google-site-verification"]').content, 'token"<tag>');
    const doc = documentOf(render(copyright, context));
    assert.equal(doc.querySelector('[href="https://beian.miit.gov.cn/"]').textContent, '测试<script>号');
    assert.equal(doc.querySelectorAll('script').length, 0);
    context.page.qing_sort = 'random';
    assert.equal(documentOf(render(seo, context)).querySelector('[name="robots"]').content, 'noindex,follow');
});

const posts = Array.from({ length: 9 }, (_, i) => ({ id: i, date: new Date(2020, 0, i + 1) })).reverse();
const locals = { posts: { sort: () => ({ toArray: () => posts.slice().sort((a, b) => a.date - b.date) }) } };
function sortContext(perPage = 2) {
    return { theme: { config: { post_sort: true } }, config: { index_generator: { path: 'journal', per_page: perPage }, pagination_dir: 'p' } };
}
test('sorting covers every article once across pages and preserves pagination paths', () => {
    const routes = sortPosts.call(sortContext(), locals);
    for (const mode of ['oldest', 'random']) {
        const selected = routes.filter(route => route.data.qing_sort === mode);
        const ids = Array.from(selected).flatMap(route => Array.from(route.data.posts, post => post.id));
        assert.equal(selected.length, 5);
        assert.deepEqual(ids.slice().sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
        if (mode === 'oldest') assert.deepEqual(ids, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
        assert.equal(selected[0].data.next_link, `journal/sort/${mode}/p/2/`);
        assert.equal(selected[1].data.prev_link, `journal/sort/${mode}/`);
        assert.equal(selected[4].data.next, 0);
    }
    assert.equal(posts[0].id, 8, 'source collection is not mutated');
});
test('sorting handles disabled mode, empty collection and no pagination', () => {
    const context = sortContext(0);
    const routes = sortPosts.call(context, locals);
    assert.equal(routes.length, 2);
    assert(routes.every(route => route.data.posts.length === 9));
    context.theme.config.post_sort = false;
    assert.equal(sortPosts.call(context, locals).length, 0);
    assert.equal(sortPosts.call(sortContext(), { posts: { sort: () => ({ toArray: () => [] }) } }).length, 0);
});
test('sort navigation works under a subdirectory and identifies current order', () => {
    const context = { theme: { post_sort: true }, config: { index_generator: { path: 'journal', order_by: '-date' } }, page: { qing_sort: 'oldest' },
        __: key => key, url_for: value => '/blog/' + value.replace(/^\//, '') };
    const doc = documentOf(render('layout/_partial/post-sort.njk', context));
    assert.equal(doc.querySelector('a').getAttribute('href'), '/blog/journal/');
    assert.equal(doc.querySelector('[aria-current]').getAttribute('href'), '/blog/journal/sort/oldest/');
    context.theme.post_sort = false;
    assert(!documentOf(render('layout/_partial/post-sort.njk', context)).querySelector('nav'));
});

function valineContext() {
    return { theme: { valine: { enable: true, appId: 'id', appKey: 'key', placeholder: "引用 '</script>\u2028", serverURLs: 'https://api.example.com', meta: 'nick, mail' } },
        config: { language: 'zh-CN' }, __: () => '评论暂不可用' };
}
test('Valine serializes configuration safely and initializes on the article path', () => {
    const context = valineContext();
    const json = valineOptions.call(context);
    assert(!json.includes('<') && !json.includes('\u2028'));
    assert.equal(JSON.parse(json).placeholder, context.theme.valine.placeholder);
    context.qing_valine_options = () => json;
    const dom = new JSDOM(render('layout/_vendor/comments/valine.njk', context), { url: 'https://example.com/post.html?x=1#title', runScripts: 'outside-only' });
    let received;
    dom.window.Valine = function(options) { received = options; };
    const doc = dom.window.document;
    assert.equal(doc.querySelector('script[src]').src, 'https://unpkg.com/valine@1.5.3/dist/Valine.min.js');
    dom.window.eval(doc.querySelector('script:not([src])').textContent);
    assert.equal(received.path, '/post.html');
    assert.equal(received.serverURLs, 'https://api.example.com');
    assert.equal(received.lang, 'zh-CN');
    assert.equal(received.meta.join(','), 'nick,mail');
    assert.equal(doc.querySelector('#valine-status').hidden, true);
    delete dom.window.Valine;
    dom.window.eval(doc.querySelector('script:not([src])').textContent);
    assert.equal(doc.querySelector('#valine-status').hidden, false, 'CDN failure is visible');
    dom.window.close();
});
test('Valine with missing credentials does not load or initialize the remote SDK', () => {
    const context = valineContext();
    context.theme.valine.appKey = '';
    const doc = documentOf(render('layout/_vendor/comments/valine.njk', context));
    assert.equal(doc.querySelectorAll('script').length, 0);
    assert.equal(doc.querySelector('#valine-status').hidden, false);
});

const sitemap = '<urlset><url><loc>https://example.com/old</loc><lastmod>2020-01-01</lastmod></url>' +
    '<url><loc>https://example.com/new?a=1&amp;b=2</loc><lastmod>2025-01-01</lastmod></url>' +
    '<url><loc>https://example.com/old</loc></url><url><loc>https://other.test/</loc></url>' +
    '<url><loc>http://example.com/wrong-protocol</loc></url><url><loc>invalid</loc></url></urlset>';
test('Baidu sitemap respects subdirectories, excluded posts and an existing generator', () => {
    const config = { root: '/blog/', url: 'https://example.com/blog/', baidusitemap: { path: 'baidu.xml' } };
    let generate;
    const generator = {
        get: () => generate,
        register: (name, callback) => { assert.equal(name, 'baidusitemap'); generate = callback; }
    };
    const load = () => vm.runInNewContext(read('scripts/baidu-sitemap.js'), {
        hexo: { config, extend: { generator } }, URL
    });
    load();
    const first = generate;
    load();
    assert.equal(generate, first);
    const posts = [{ path: 'a&b/', updated: new Date('2026-01-02') }, { baidusitemap: false }];
    const result = generate.call({ config }, { posts: { sort: () => ({ toArray: () => posts }) } });
    assert.equal(result.path, 'baidu.xml');
    assert.match(result.data, /<lastmod>2026-01-02<\/lastmod>/);
    assert(result.data.includes('<loc>https://example.com/blog/a&amp;b/</loc>'));
});

test('Baidu sitemap parsing decodes XML, deduplicates, filters site and prioritizes recent URLs', () => {
    assert.deepEqual(sitemapURLs(sitemap, 'https://example.com', 100), ['https://example.com/new?a=1&b=2', 'https://example.com/old']);
    assert.equal(sitemapURLs(sitemap, 'https://example.com', 1).length, 1);
    assert.throws(() => sitemapURLs('<sitemapindex/>', 'example.com', 100), /urlset/);
});
test('Baidu submission sends plain-text URLs and validates full acceptance', async () => {
    const urls = ['https://example.com/a', 'https://example.com/b'];
    const endpoint = 'http://data.zz.baidu.com/urls?site=example.com&token=test';
    const result = await submitURLs(urls, endpoint, async (url, options) => {
        assert.equal(url, endpoint);
        assert.equal(options.body, urls.join('\n'));
        assert.equal(options.method, 'POST');
        assert.equal(options.redirect, 'error');
        return { ok: true, json: async () => ({ success: 2, remain: 98 }) };
    });
    assert.deepEqual(result, { success: 2, remain: 98 });
    for (const payload of [{ error: 401 }, { success: 1 }, { success: 2, not_valid: ['bad'] }]) {
        await assert.rejects(submitURLs(urls, endpoint, async () => ({ ok: true, json: async () => payload })));
    }
    await assert.rejects(submitURLs(urls, endpoint, async () => ({ ok: false, status: 500 })), /HTTP 500/);
});

test('reader copies multiline code without gutters, expands, highlights and resumes', () => {
    const dom = new JSDOM('<aside id="article-toc"><div class="toc"><a href="#a">A</a><a href="#b">B</a></div></aside>' +
        '<article data-reader><h2 id="a">A</h2><figure class="highlight js"><div class="gutter"><pre>1<br>2</pre></div>' +
        '<div class="code"><pre><span class="line">abc</span><br><span class="line">  def</span></pre></div></figure>' +
        '<h2 id="b">B</h2></article>', { url: 'https://example.org/test', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    const body = d.querySelector('article');
    body.dataset.reader = JSON.stringify({ toc: true, resume: true, copy_heading: true, copy_code: true, fold_lines: 1 });
    body.dataset.labels = JSON.stringify(['Copy','Done','Error','Expand','Collapse','Link','Resume','Dismiss']);
    let copied, offset;
    w.navigator.clipboard = { writeText: async text => { copied = text; } };
    w.localStorage.setItem('qing:reading:/test', '0.4');
    w.scrollBy = (_, y) => { offset = y; };
    Object.defineProperty(body, 'offsetHeight', { value: 5000 });
    d.querySelector('#b').getBoundingClientRect = () => ({ top: 600 });
    w.eval(read('source/js/reader.js'));
    assert.equal(d.querySelector('[aria-current]').hash, '#a');
    d.querySelector('.reading-resume button').click();
    assert.equal(offset, 2000);
    assert(d.querySelector('figure.code-folded'));
    d.querySelector('.code-tools button').click();
    assert.equal(copied, 'abc\n  def');
    d.querySelector('.code-tools [aria-expanded]').click();
    assert(!d.querySelector('.code-folded'));
    d.querySelector('#b button').click();
    assert.equal(copied, 'https://example.org/test#b');
    dom.window.close();
});

test('pin priorities move posts across pages without duplicates or changing tied order', async () => {
    const pages = [[{ id: 1 }, { id: 2 }], [{ id: 3, pin: 5 }, { id: 4, pin: 10 }], [{ id: 5, pin: 5 }]];
    const generator = {
        get: () => () => pages.map(items => ({ data: { posts: { toArray: () => items, length: items.length } } })),
        register(name, handler) { this[name] = handler; }
    };
    const noop = { register() {} };
    const hexo = { on: (_, fn) => fn(), extend: { generator, helper: noop, filter: noop } };
    vm.runInNewContext(read('scripts/reading.js'), { hexo, require });
    const result = await generator.index.call({ theme: { config: { post_pin: true } } }, { posts: { toArray: () => pages.flat() } });
    assert.deepEqual(result.map(p => p.data.posts.map(item => item.id)), [[4, 3], [5, 1], [2]]);
});

test('article metadata escapes HTML and uses the reading update date', () => {
    const seo = registration('seo.js', 'helper');
    const title = 'A "</script><script>bad()</script>';
    const page = { title, date: new Date('2024-01-01'), path: 'note/index.html', excerpt: '<b>Example</b> &amp; text' };
    const html = seo.call({
        page, config: { title: 'Site', author: 'Author' }, theme: {}, is_post: () => true,
        qing_info: () => ({ updated: Date.UTC(2025, 0, 1), image: '/cover.jpg' }),
        full_url_for: value => 'https://example.org/blog/' + value, url_for: value => '/blog' + value
    });
    const doc = documentOf(html);
    assert.equal(doc.querySelectorAll('script').length, 1);
    const data = JSON.parse(doc.querySelector('script').textContent);
    assert.equal(data.headline, title);
    assert.equal(data.url, 'https://example.org/blog/note/');
    assert.equal(data.description, 'Example & text');
    assert.equal(data.dateModified, '2025-01-01T00:00:00.000Z');
    assert.equal(doc.querySelector('[property="og:image"]').content, 'https://example.org/blog/cover.jpg');
    assert.equal(doc.querySelector('[name="twitter:title"]').content, title);
});

test('asset checks report missing files, deduplicate external probes and distinguish denied access', async t => {
    const { check } = require('../tools/check-links.cjs');
    const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'qing-links-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    fs.writeFileSync(path.join(root, 'index.html'), '<link rel="canonical" href="https://site.test/blog/">');
    fs.writeFileSync(path.join(root, 'a.html'), '<link rel="canonical" href="https://site.test/blog/a.html">' +
        '<div class="post-body" data-reader=""><a href="./"></a><img src="lost.jpg">' +
        '<a href="https://out.test/gone"></a><a href="https://out.test/gone#anchor"></a>' +
        '<img src="https://out.test/blocked"><a href="https://out.test/only-get"></a></div>');
    const local = await check(root);
    assert.deepEqual(local.issues.map(i => i.state), ['missing']);
    const calls = [];
    const result = await check(root, true, async (url, { method }) => {
        calls.push(url);
        return { status: url.endsWith('gone') ? 404 : url.endsWith('blocked') ? 403 : method === 'GET' ? 200 : 405 };
    });
    assert.equal(calls.length, 6);
    assert.deepEqual(result.issues.map(i => i.state).sort(), ['broken', 'broken', 'missing', 'unverified']);
});

test('configuration diagnostics identify missing options and plugins', () => {
    const validate = registration('process.js', 'filter');
    const warnings = [];
    const site = { config: { title: 'Test', url: 'https://test.org' }, log: { warn: msg => warnings.push(msg) },
        theme_dir: theme, source_dir: theme, base_dir: '/nonexistent-qing-site', theme: { config: {
            menu: [], widgets: ['search'], jsonContent: { searchLocal: true }, reader: { fold_lines: 20 },
            related_limit: 0, avatar: '/missing.png', carousel: {}, reward: {}, disqus: { enable: true }, valine: {}
        } } };
    validate.call(site);
    for (const value of ['avatar', 'disqus.shortname', 'hexo-generator-json-content']) assert(warnings.some(msg => msg.includes(value)));
    site.theme.config.widgets = ['missing-widget'];
    assert.throws(() => validate.call(site), /Unknown widget/);
});

test('untitled posts have a readable archive link and matching metadata', () => {
    const post = { path: 'no-title/', date: new Date('2024-03-01') };
    const ctx = { page: post, config: { title: 'Site' }, theme: {}, is_post: () => true,
        __: () => 'Untitled', qing_info: () => null, full_url_for: path => 'https://example.org/' + path,
        url_for: path => '/' + path, site: { posts: { sort: () => ({ toArray: () => [post] }) } }, date: () => 'Mar' };
    post.date.year = () => 2024;
    post.date.format = () => '03';
    assert.equal(documentOf(render('layout/archive.njk', ctx)).querySelector('a').textContent, 'Untitled');
    const seo = registration('seo.js', 'helper');
    assert.equal(documentOf(seo.call(ctx)).querySelector('[property="og:title"]').content, 'Untitled');
});

test('calendar styles wait for the iframe head and are added only once', () => {
    const dom = new JSDOM('<iframe class="he-cal-iframe" data-style="/calendar.css"></iframe>');
    const doc = dom.window.document;
    const frame = doc.querySelector('iframe');
    const inner = frame.contentDocument;
    const head = inner.head;
    head.remove();
    let init;
    vm.runInNewContext(read('source/js/dark-mode.js'), {
        window: { matchMedia: () => ({ matches: false, addEventListener() {} }) },
        localStorage: { getItem: () => null },
        document: {
            addEventListener: (_, fn) => { init = fn; },
            getElementById: id => doc.getElementById(id),
            querySelectorAll: selector => doc.querySelectorAll(selector),
            documentElement: doc.documentElement
        }
    });
    init();
    inner.documentElement.prepend(head);
    frame.dispatchEvent(new dom.window.Event('load'));
    frame.dispatchEvent(new dom.window.Event('load'));
    assert.equal(head.querySelectorAll('link[href="/calendar.css"]').length, 1);
    dom.window.close();
});
