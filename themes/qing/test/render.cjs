// Run after `hexo generate`: node themes/qing/test/render.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '../../..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const page = name => new JSDOM(read('public/' + name), { url: 'http://localhost:4000/', runScripts: 'outside-only' });
const nunjucks = require('nunjucks');
for (const title of ['作品', '', undefined]) {
    const html = nunjucks.renderString(read('themes/qing/layout/_widget/works.njk'), {
        theme: { carousel: { title, img: '/cover.png', url: '/works/' } }, url_for: value => value, __: key => key
    });
    const works = new JSDOM(html).window.document;
    assert.equal(!!works.querySelector('h3'), !!title, 'Works title is optional');
    assert(works.querySelector('img'), 'Empty title preserves the image');
}
const home = page('index.html');
const doc = home.window.document;
assert(doc.querySelector('.menu a').textContent.includes('Home'), 'Configured mixed-language menu survives');
assert(doc.querySelector('main').firstElementChild.matches('.works-widget'), 'Works appear before the article list');
assert(doc.querySelector('main .works-widget img') && !doc.querySelector('.sidebar .works-widget'), 'Works are not duplicated in the sidebar');
assert([...doc.querySelectorAll('.post-media img')].every(img => img.getAttribute('src') && !img.src.startsWith('data:')), 'Article covers work without JS');
const tagCounts = [...doc.querySelectorAll('.tag-cloud .tag-count')].map(el => Number(el.textContent));
assert.equal(doc.querySelectorAll('.tag-cloud-visible a').length, 12, 'Only twelve tags shown initially');
assert(tagCounts.length > 12 && tagCounts.every((count, i) => count > 0 && (!i || count <= tagCounts[i - 1])), 'All tags have descending article counts');
assert(doc.querySelector('.tag-cloud-more:not([open]) a'), 'Remaining tag links are inside a closed disclosure');
const archive = page('archives/index.html').window.document;
assert(archive.querySelector('.timeline h2').textContent.includes('巳2025'), 'Archive year uses the same earthly-branch seal as article dates');
const quotes = page('20170801/a-sentence.html').window.document;
assert(quotes.querySelector('.without-toc') && !quotes.querySelector('#article-toc'), 'No empty TOC column');
const article = page('20180918/server-side-render.html').window.document;
assert(article.querySelector('#article-toc .toc a'), 'Desktop TOC has links');
assert(article.querySelector('.mobile-toc summary') && article.querySelector('.mobile-toc .toc a'), 'Mobile TOC remains accessible');
assert(!doc.querySelector('meta[name=viewport]').content.includes('user-scalable=no'), 'Readers can zoom');
home.window.eval(read('themes/qing/source/js/app.js'));
doc.dispatchEvent(new home.window.Event('DOMContentLoaded'));
assert(!doc.querySelector('.category-list-link .fa, .archive-list-link .fa'), 'List labels must not use fixed-width icon fonts');
const menu = doc.querySelector('#mnav');
menu.click();
assert.equal(menu.getAttribute('aria-expanded'), 'true');
assert(doc.querySelector('#main-menu').classList.contains('show'));
menu.click();
assert.equal(menu.getAttribute('aria-expanded'), 'false');
assert(!doc.querySelector('#main-menu').classList.contains('show'));
assert(!read('public/css/style.css').includes('invert(1)'), 'Dark mode does not invert images');
assert(read('public/css/style.css').includes('grid-column: 1 / -1'), 'LESS preserves Grid track syntax');
home.window.close();
console.log('Qing render checks passed');
