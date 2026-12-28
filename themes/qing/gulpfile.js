(function() {
    'use strict';
    var gulp = require('gulp'),
        less = require('gulp-less'),
        rename = require('gulp-rename'),
        minifycss = require('gulp-clean-css'),
        autoprefixer = require('gulp-autoprefixer').default,
        uglify = require('gulp-uglify'),
        { Transform } = require('node:stream'),
        { createHash } = require('node:crypto'),
        fs = require('node:fs'),
        plumber = require('gulp-plumber'),
        htmlclean = require('gulp-htmlclean'),
        { minify } = require('html-minifier-terser'),
        path = require('path'),
        paths = {
            root: './',
            source: './themes/qing/source/' //必须加上主题前缀，因为gulp是在根目录执行的
        }

    /*====================================================
         开发主题
    ====================================================*/

    // CSS预处理
    gulp.task('less-task', function() {
        return gulp.src(paths.source + 'css/less/_style.less')
        .pipe(plumber())
        .pipe(less())
        .pipe(rename({basename: "style"}))
        .pipe(gulp.dest(paths.source + 'css'));
    });

    function transformHTML(update) {
        return new Transform({
            objectMode: true,
            transform(file, encoding, done) {
                Promise.resolve().then(() => update(file.contents.toString())).then(html => {
                    file.contents = Buffer.from(html);
                    done(null, file);
                }, done);
            }
        });
    }

    // 校验JS语法
    gulp.task('js-task', async function() {
        for (const file of fs.globSync(paths.source + 'js/*.js')) {
            new (require('node:vm').Script)(fs.readFileSync(file, 'utf8'), { filename: file });
        }
    });

    // 监听任务-主题开发模式
    gulp.task('dev', function() {
        gulp.watch(paths.source + 'css/less/*.less', gulp.series('less-task'));
        gulp.watch(paths.source + 'js/*.js', gulp.series('js-task'));
    });


    /*====================================================
        部署前代码处理
    ====================================================*/

    // 压缩处理 css
    gulp.task('minify-css', function() {
        return gulp.src('./public/**/*.css')
        .pipe(autoprefixer({
            overrideBrowserslist: ['last 10 versions', 'Firefox >= 20', 'Opera >= 36', 'ie >= 9', 'Android >= 4.0', ],
            cascade: true, //是否美化格式
            remove: false //是否删除不必要的前缀
        }))
        .pipe(minifycss())
        .pipe(gulp.dest('./public'));
    });

    // 压缩处理 js
    gulp.task('minify-js', function() {
        return gulp.src('./public/js/*.js')
        .pipe(uglify())
        .pipe(gulp.dest('./public/js'));
    });

    // 压缩处理 html
    gulp.task('minify-html', function() {
        return gulp.src('./public/**/*.html')
        .pipe(htmlclean())
        .pipe(transformHTML(html => minify(html, {
             removeComments: true, //清除HTML注释
             collapseWhitespace: true, //压缩HTML
             minifyJS: true, //压缩页面JS
             minifyCSS: true, //压缩页面CSS
             minifyURLs: true
        })))
        .pipe(gulp.dest('./public'));
    });

    // 添加版本号
    gulp.task('rev', function() {
        const hashes = new Map();
        return gulp.src('./public/**/*.html')
        .pipe(transformHTML(html => html.replace(
            /((?:href|src)=["'])(\/[\w/-]+(?:\.min)?\.(?:css|js))\?rev=[^"']+/g,
            (match, prefix, url) => {
                const file = path.join('public', url);
                if (!hashes.has(url)) {
                    if (!fs.existsSync(file)) return match;
                    hashes.set(url, createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16));
                }
                return prefix + url + '?rev=' + hashes.get(url);
            }
        )))
        .pipe(gulp.dest('./public'));
    });

    // 同步执行task
    gulp.task('deploy', gulp.series(
        gulp.parallel('minify-css', 'minify-js'),
        'rev',
        'minify-html'
    ));

    // 部署前代码处理
    gulp.task('default', gulp.series('deploy', function(done) {
       console.log("[complete] please execute： hexo d");
       done();
    }));
})();