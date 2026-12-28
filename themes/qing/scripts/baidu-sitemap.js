'use strict';

const options = hexo.config.baidusitemap;
if (options && options.path && !hexo.extend.generator.get('baidusitemap')) {
    hexo.extend.generator.register('baidusitemap', function(locals) {
        const root = options.url || this.config.url;
        const urls = locals.posts.sort('updated', -1).toArray()
            .filter(post => post.baidusitemap !== false)
            .map(post => {
                const url = new URL(this.config.root + post.path, root).href.replace(/&/g, '&amp;');
                const updated = post.updated.toISOString().slice(0, 10);
                return `  <url>\n    <loc>${url}</loc>\n    <lastmod>${updated}</lastmod>\n  </url>`;
            });
        return {
            path: options.path,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n' +
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                urls.join('\n') + '\n</urlset>'
        };
    });
}
