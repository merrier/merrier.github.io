'use strict';
const fs = require('node:fs');
const path = require('node:path');

hexo.extend.filter.register('before_generate', function () {
    const theme = this.theme.config;
    const warn = message => this.log.warn('[Qing] ' + message);
    if (!this.config.title || !this.config.url || this.config.url.includes('example.com')) warn('Set title and url in _config.yml');
    if (!Array.isArray(theme.widgets) || !Array.isArray(theme.menu)) throw new Error('[Qing] widgets and menu must be lists');
    for (const item of theme.menu) {
        if (!item?.page || !item.url) warn('Each menu item needs page and url');
    }
    for (const widget of theme.widgets) {
        if (!fs.existsSync(path.join(this.theme_dir, 'layout/_widget', widget + '.njk'))) {
            throw new Error('[Qing] Unknown widget: ' + widget);
        }
    }
    const dependencies = ['hexo-renderer-nunjucks', 'hexo-pagination', 'cheerio'];
    if (theme.carousel.img && !theme.carousel.url) warn('Missing carousel.url');
    for (const key of ['related_limit', 'reader.fold_lines']) {
        const value = key === 'related_limit' ? theme.related_limit : theme.reader?.fold_lines;
        if (!Number.isInteger(value) || value < 0) warn(key + ' must be a non-negative integer');
    }
    if (theme.widgets.includes('search') && theme.jsonContent.searchLocal) dependencies.push('hexo-generator-json-content');
    if (theme.widgets.includes('he-calendar')) dependencies.push('hexo-he-calendar');
    for (const name of dependencies) {
        try { require.resolve(name, { paths: [this.base_dir] }); }
        catch (_) { warn('Install in blog root: npm install ' + name); }
    }
    if (theme.disqus.enable && !theme.disqus.shortname) warn('Missing disqus.shortname');
    if (theme.valine.enable && (!theme.valine.appId || !theme.valine.appKey)) warn('Missing valine.appId or valine.appKey');
    const assets = { avatar: theme.avatar, favicon: theme.favicon, appleIcon: theme.appleIcon,
        'carousel.img': theme.carousel.img, 'reward.alipay': theme.reward.alipay, 'reward.wepay': theme.reward.wepay };
    for (const [key, value] of Object.entries(assets)) {
        if (!value || /^(?:https?:)?\/\//.test(value)) continue;
        if (typeof value !== 'string') { warn(key + ' must be an image path'); continue; }
        const file = value.split(/[?#]/)[0].replace(/^\/+/, '');
        if (![this.source_dir, path.join(this.theme_dir, 'source')].some(dir => fs.existsSync(path.join(dir, file)))) {
            warn(key + ' not found: ' + value);
        }
    }
});
