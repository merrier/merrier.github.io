'use strict';

hexo.extend.helper.register('qing_valine_options', function() {
    const config = this.theme.valine;
    const language = config.lang || (Array.isArray(this.config.language) ? this.config.language[0] : this.config.language);
    const options = {
        el: '#vcomments',
        appId: config.appId,
        appKey: config.appKey,
        placeholder: config.placeholder || '',
        avatar: config.avatar || 'mp',
        meta: Array.isArray(config.meta) ? config.meta : (config.meta || 'nick,mail,link').split(',').map(value => value.trim()),
        pageSize: config.pageSize || 10,
        lang: language || 'en'
    };
    if (config.serverURLs) options.serverURLs = config.serverURLs;
    return JSON.stringify(options).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
});
