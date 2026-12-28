'use strict';

const fs = require('node:fs');
const path = require('node:path');
const config = hexo.config.live2d;

if (config && config.enable) {
    const { pluginRootPath, pluginJsPath, pluginModelPath, display, mobile, react } = config;
    const library = path.join(path.dirname(require.resolve('@wangjiezhe/live2d-widget/package.json')), 'lib');
    const assets = path.join(path.dirname(require.resolve(config.model.use + '/package.json')), 'assets');
    const model = fs.readdirSync(assets).find(name => name.endsWith('.model.json'));
    const root = hexo.config.root + pluginRootPath;
    const options = {
        pluginRootPath, pluginJsPath, pluginModelPath, display, mobile, react,
        model: { jsonPath: root + pluginModelPath + model }, log: false
    };

    hexo.extend.generator.register('live2d', () => {
        const files = (dir, prefix, names) => names.map(name => ({
            path: pluginRootPath + prefix + name,
            data: () => fs.createReadStream(path.join(dir, name))
        }));
        const scripts = fs.readdirSync(library).filter(name => /^L2Dwidget(\.0)?\.min\.js(\.map)?$/.test(name));
        const models = fs.readdirSync(assets, { recursive: true })
            .filter(name => fs.statSync(path.join(assets, name)).isFile());
        return [...files(library, pluginJsPath, scripts), ...files(assets, pluginModelPath, models)];
    });
    hexo.extend.injector.register('body_end',
        `<script src="${root}${pluginJsPath}L2Dwidget.min.js?rev=3.1.7"></script>` +
        `<script>L2Dwidget.init(${JSON.stringify(options)})</script>`);
}
