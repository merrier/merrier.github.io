'use strict';

const pagination = require('hexo-pagination');

hexo.extend.generator.register('qing-sorted-index', function(locals) {
    if (!this.theme.config.post_sort) return [];
    const config = this.config.index_generator || {};
    const base = (config.path || '').replace(/^\/+|\/+$/g, '');
    const prefix = base ? base + '/' : '';
    const oldest = locals.posts.sort('date', 1).toArray();
    const random = oldest.slice();
    for (let i = random.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [random[i], random[j]] = [random[j], random[i]];
    }
    return ['oldest', 'random'].flatMap(mode => pagination(prefix + 'sort/' + mode, mode === 'oldest' ? oldest : random, {
        perPage: config.per_page == null ? this.config.per_page : config.per_page,
        layout: 'index',
        format: (this.config.pagination_dir || 'page') + '/%d/',
        data: { __index: true, qing_sort: mode }
    }));
});
