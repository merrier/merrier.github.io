'use strict';
const { load } = require('cheerio');
const escape = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

hexo.extend.helper.register('qing_seo', function () {
    const { page, config } = this;
    const post = this.is_post();
    const info = post && this.qing_info(page);
    const title = page.title || (post ? this.__('untitled') : config.title);
    const url = this.full_url_for((page.path || '').replace(/(^|\/)index\.html$/, '$1'));
    const source = page.description || page.excerpt;
    const description = (source && load(String(source), null, false).text().replace(/\s+/g, ' ').trim().slice(0, 160))
        || info?.summary || config.description;
    const cover = page.img || info?.image || this.theme.avatar;
    let image;
    if (typeof cover === 'string' && cover) {
        try {
            const src = new URL(cover.startsWith('/') && !cover.startsWith('//') ? this.url_for(cover) : cover, url);
            if (/^https?:$/.test(src.protocol)) image = src.href;
        } catch (_) { /* An invalid cover should not prevent rendering. */ }
    }
    const tags = ['<link rel="canonical" href="' + escape(url) + '">'];
    function meta(name, value) {
        if (!value) return;
        const attr = /^(og|article):/.test(name) ? 'property' : 'name';
        tags.push('<meta ' + attr + '="' + name + '" content="' + escape(value) + '">');
    }
    meta('description', description);
    meta('keywords', page.keywords || (page.tags?.length ? page.tags.map(t => t.name).join(', ') : '') || config.keywords);
    meta('og:type', post ? 'article' : 'website');
    meta('og:site_name', config.title);
    meta('og:url', url);
    meta('twitter:card', image ? 'summary_large_image' : 'summary');
    for (const prefix of ['og:', 'twitter:']) {
        meta(prefix + 'title', title);
        meta(prefix + 'description', description);
        meta(prefix + 'image', image);
    }
    if (post) {
        const datePublished = page.date.toISOString();
        const dateModified = info ? new Date(info.updated).toISOString() : datePublished;
        meta('article:published_time', datePublished);
        meta('article:modified_time', dateModified);
        const data = {
            '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title,
            url, description, image, datePublished, dateModified,
            author: config.author ? { '@type': 'Person', name: config.author } : undefined
        };
        tags.push('<script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>');
    }
    return tags.join('\n');
});
