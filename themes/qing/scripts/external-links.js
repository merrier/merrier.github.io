'use strict';

const cheerio = require('cheerio');

hexo.extend.filter.register('after_post_render', function(data) {
    if (!this.theme.config.external_link_icon || !data.content) return data;
    const site = new URL(this.config.url);
    const $ = cheerio.load(data.content, { decodeEntities: false }, false);
    $('a[href]').each(function() {
        const link = $(this);
        if (!link.text().trim() || link.find('img, svg, .external-link-icon').length || link.closest('pre, code').length) return;
        let url;
        try {
            url = new URL(link.attr('href'), site);
        } catch (_) {
            return;
        }
        if (!/^https?:$/.test(url.protocol) || url.hostname === site.hostname) return;
        link.append('<span class="external-link-icon" aria-hidden="true">↗</span>');
    });
    data.content = $.html();
    return data;
}, 20);
