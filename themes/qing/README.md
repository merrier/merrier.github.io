# Hexo Theme Qing (青)

简体中文 · [English](README.en.md) · [下载 v2.0.0](https://github.com/merrier/hexo-theme-qing/releases/tag/v2.0.0)

> 一款以宋版书／文人书斋为视觉方向的 Hexo 主题：纸白、墨字、细线与朱印。

**Qing (青)** 将阅读放在首位，以衬线排版、宽松行距和克制的中国风细节呈现技术文章与生活随笔。保留可配置导航、首页推荐图片、分类、归档、搜索和日历，支持浅色、深色及跟随系统。

[示例博客](https://merrier.wang/) · [快速开始](#快速开始) · [配置示例](examples/_config.qing.yml) · [默认配置](_config.yml) · [版本与升级](CHANGELOG.md)

## 组件预览

以下截图来自配置了头像、作品和日历的示例站点。全新安装只展示基础导航、文章、分类、归档和标签。

![Qing 首页首屏](source/img/readme-home.png)

![Qing 首页组件](source/img/readme-components.png)

![Qing 竹节归档](source/img/readme-archive.png)

## 主题特性

- **书页式页头**：突出站名与宣传语，默认不使用背景图片；仍支持随机图片、自定义图片或纯色。导航文字由配置决定，支持中英文混用。
- **首页作品展示**：推荐图片位于文章列表上方；`carousel.title` 可自定义，留空只隐藏标题，`carousel.img` 留空则不展示整个区域。
- **文章列表**：文字为主、缩略图为辅，图片使用浏览器原生懒加载，保留分类与标签入口。
- **十二地支印章**：文章日期和归档年份使用同款朱红小印章，按公历年份对应地支。
- **竹节时间轴**：保留竹节意象，以细线呈现年份与文章节点。
- **阅读与目录**：长文使用宽松行距；有目录时桌面侧栏吸附，手机端可展开，无目录时居中单栏。
- **标签数量与折叠**：平面标签云显示文章数，按数量降序排列；默认展示 12 个，其余可展开、收起。原有 3D 标签云仍可通过配置开启。
- **中国风日历**：可选 `hexo-he-calendar` 周视图，配色与主题同步。
- **真实深色配色**：使用墨色背景、暖灰文字与朱砂强调，不反转图片颜色。
- **Nunjucks + Less + Gulp 5**：保留 Hexo 静态构建与 GitHub Pages 部署方式。

## 快速开始

以现有 Hexo 8 博客为例，使用 Node.js 22.22.2+ 或 24.15.0+。以下命令都在**博客根目录**执行。主题附带编译好的 CSS，首次预览可以跳过 Gulp。

```bash
git clone https://github.com/merrier/hexo-theme-qing.git themes/qing
npm install hexo-renderer-nunjucks hexo-renderer-less cheerio@1.2.0 hexo-pagination@4.0.0
```

主题自带 Bootstrap 5.3.9 和 Font Awesome Free 7.3.1，并兼容旧版图标名称。如果曾设置 `bootstrap` 或 `fontAwesome` 指向旧版 CDN，请删除这两项覆盖。主题仓库的 `npm ci` 使用 `compat/domutils` 为 Cheerio 补齐旧版节点判断接口。独立博客从根目录安装依赖时，npm 只读取博客自己的 `overrides`。

在博客的 `_config.yml` 中修改已有字段。请用自己的正式站点地址，部署在子目录时同步设置 `root`。

```yaml
theme: qing
language: zh-CN
url: https://example.org
root: /
```

```bash
npx hexo clean
npx hexo generate
npx hexo server
```

打开 [本地首页](http://localhost:4000/)。访问一篇文章，检查目录、阅读时间和文末推荐。若希望把主题文件直接提交到博客仓库，请使用仓库源码压缩包解压到 `themes/qing`，或把主题作为 Git 子模块管理。直接克隆会生成嵌套仓库。

## 站点个性化

在博客根目录新建 `_config.qing.yml`，只写要覆盖的字段。已有该文件时按需合并[示例](examples/_config.qing.yml)。升级前请阅读 [2.0 迁移步骤](CHANGELOG.md)。

| 位置 | 用途 | 优先级 |
| --- | --- | --- |
| 博客 `_config.yml` 中的 `theme_config` | 兼容已有站点覆盖项 | 高 |
| 博客 `_config.qing.yml` | 推荐保存个人资料、导航和外观 | 中 |
| 主题 `themes/qing/_config.yml` | 随主题更新的公共默认值 | 低 |

`_config.qing.yml` 顶层直接写字段，不加 `theme_config`。菜单和侧栏请给出完整列表。下面的图片应放在博客的 `source/images/` 下。

```yaml
avatar: /images/avatar.jpg
branding: 山中何事？松花酿酒，春水煎茶。
menu:
  - { page: Home, url: /, icon: fa-home }
  - { page: 归档, url: /archives/, icon: fa-archive }
carousel:
  title: ''
  img: /images/work.jpg
  url: https://example.org/works/
widgets: [category, archive, tagcloud]
tagcloud:
  limit: 12
```

- 头像留空时隐藏。作品区的 `title` 留空保留图片，`img` 留空隐藏整个区域。
- 语言支持 `zh-CN`、`zh-TW`、`ja` 和英文（默认）。菜单使用 `home`、`archives` 可随语言切换，自定义文字可以中英文混排。
- `header_bg` 默认关闭，支持 `random`、颜色或图片路径。宣传语留空时使用博客的 `subtitle`。
- 侧栏按 `widgets` 的顺序渲染。用 `social` 配置联系方式、`links` 配置友链、`notification` 配置可信 HTML 公告。打赏图片用 `reward.alipay` 和 `reward.wepay`。
- `icp` 和 `google_site_verification` 留空时不输出。配置会进入公开网页，不要填写服务端密钥。

### 可选插件

| 需求 | 在博客根目录安装 | 如何启用 |
| --- | --- | --- |
| 本地全文搜索 | `npm i hexo-generator-json-content` | 侧栏加入 `search`，确认生成的 `content.json` 包含文章标题、路径与正文文本 |
| 周历 | `npm i hexo-he-calendar` | 侧栏加入 `he-calendar`，使 `he_calendar.route` 和实际输出目录一致 |
| RSS | `npm i hexo-generator-feed` | 设置 `rss: /atom.xml` 并确认文件已生成 |
| 图片优化 | `npm i -D sharp@0.35.6` | 生成后执行 `node themes/qing/tools/images.cjs` |

### 文章设置

```yaml
---
title: 读书随记
date: 2026-12-01 09:00:00
updated: 2026-12-12 18:30:00
description: 这个月读完的三本书，以及书页边上的笔记。
img: /images/books.jpg
pin: 10
---
```

`description`、`img`、`updated`、`pin` 均可省略。分享摘要依次取文章描述、节选、正文前 160 个字符和站点简介。分享图优先使用 `img`，其次为正文首图和站点头像。文章页包含规范网址、Open Graph、Twitter Card 和 BlogPosting JSON-LD。请检查正式域名、图片可访问性和页面源代码。

### 排序与链接

- `post_sort` 提供默认、最早、最近更新和随机排序。默认顺序遵循博客的 `index_generator.order_by`。随机顺序每次构建刷新，分页期间保持一致。附加排序页标记为 `noindex,follow`。浏览量排序仍待数据源确定。
- `external_link_icon` 给正文外部 HTTP(S) 文字链接添加 ↗，跳过本站链接、图片、锚点和代码。变更后请清理缓存再生成。

## 阅读与文章推荐

在 `_config.qing.yml` 中按需覆盖以下默认值。关闭单项时将布尔值改为 `false`，折叠行数或推荐数设为 0 即可关闭对应功能。

```yaml
post_pin: true
show_updated: true
reading_stats: true
site_stats: true
related_limit: 3
reader:
  toc: true
  resume: true
  copy_code: true
  fold_lines: 24
  copy_heading: true
  images: true
```

- 在文章头部设置 `pin: 10` 即可置顶，正数越大越靠前。只影响默认首页，其他排序保持独立。推荐依据同系列标题前缀、共同标签和分类，排除当前文章。
- 更新时间优先用文章头部的 `updated`，其次取文件最近一次 Git 提交，无历史时用发布日期。完整历史需要 checkout 设置 `fetch-depth: 0`。开启 `post_sort` 与 `show_updated` 可按最近更新浏览。
- 阅读时间按每分钟约 400 字估算，排除代码块，英文与数字按连续词计。页脚统计发布篇数、总字数与从第一篇文章算起的天数，随构建刷新。
- 目录随阅读位置高亮。上次阅读位置仅保存在当前浏览器，点击提示后恢复，带章节锚点时优先定位章节。复制按钮需 HTTPS 或本机预览。长代码折叠后仍可复制全文。
- 正文图片默认懒加载。博客根目录安装 `sharp@0.35.6`，生成后运行 `node themes/qing/tools/images.cjs`，对根路径引用的本地 JPG 和 PNG 生成更小的 WebP 副本。保留原图供失败时回退，外部地址、已有响应式图片和动图不转换。GitHub Actions 示例已包含此步骤。

## Valine 评论

主题按 [Valine 官方接入方式](https://valine.js.org/quickstart.html)加载固定版本 `1.5.3` 的完整 SDK，不再依赖缺失的本地脚本或单独的旧 LeanCloud SDK。只选择一种评论系统开启；要使用 Valine，先关闭 Disqus 等其他评论开关，再填写自己的 LeanCloud 应用配置：

```yaml
disqus:
  enable: false
valine:
  enable: true
  appId: '你的 App ID'
  appKey: '你的客户端 App Key'
  serverURLs: '' # 如应用要求自定义 API 域名，在这里填写
  lang: 'zh-CN'
  placeholder: '说点什么吧'
  avatar: 'mp'
  meta: 'nick,mail,link'
  pageSize: 10
```

按应用配置网站域名与服务端权限。文章以 URL 路径区分评论，查询参数不会产生新的评论区。凭据为空时不加载 SDK；脚本加载或初始化失败时显示“评论暂不可用”。原来的 `notify`、`verify` 已在 Valine 1.4 起废弃，不再传入；参见[官方配置文档](https://valine.js.org/configuration.html)。测试使用模拟 SDK，不会向评论服务写入内容。

## 构建校验与链接报告

构建会检查菜单、侧栏、头像、作品、打赏资源、评论参数与插件。缺失资源会提示字段和路径。未知侧栏组件会停止构建，以免页面缺少模板。遇到模块加载错误，请确认依赖安装在博客根目录。

```bash
npx hexo generate
node themes/qing/tools/check-links.cjs
# 仅对信任的文章运行下方命令，它会访问正文中的外部网址
node themes/qing/tools/check-links.cjs --external
```

两种模式都会覆盖博客根目录的 `qing-links.json`，只扫描生成文章正文的链接和图片。普通模式核对本地文件并统计外部网址。外部模式去重后以 5 路并发请求，每次最多等待 8 秒。先发 HEAD，出错状态再用 GET 复核。仅检查网址，不验证页内锚点。

| 报告状态 | 含义 |
| --- | --- |
| `missing` / `invalid` | 本地目标不存在，或地址为空、格式不受支持 |
| `broken` | 外部 GET 返回 404 或 410 |
| `redirect` | 返回重定向，目标需另行确认 |
| `unverified` | 超时、拒绝访问、限流或其他未能确认的结果 |

报告按文章保留每处引用。发现问题不会阻断发布。示例工作流默认只检查本地文件，可在 Actions 运行结果下载 `qing-links`。手动运行并勾选 `check_external` 会额外检查外部网址，**该工作流也会发布博客**。只检查时请在本地运行。

## GitHub Pages 自动部署与百度提交

安装构建及测试依赖，提交博客根目录的锁文件。示例工作流使用 Node.js 24 和 npm 12.2.3。

```bash
npm install --save-dev sharp@0.35.6 gulp@5 gulp-less@5 gulp-rename@2 gulp-clean-css@4 gulp-autoprefixer@10 gulp-uglify@3 gulp-plumber@1 gulp-htmlclean@2 html-minifier-terser@8 jsdom@31.3.0 nunjucks@3.2.5
```

在博客根目录的 `gulpfile.js` 中加载任务。已有 Gulp 任务时按需合并。

```js
require('./themes/qing/gulpfile');
```


将 [工作流示例](examples/github-actions.yml) 复制到**博客仓库**的 `.github/workflows/deploy.yml`，而不是主题仓库。按站点情况修改源码分支（示例为 `main`）和 `PUBLISH_BRANCH`（示例为 `master`），继续使用 GitHub Pages 的分支部署方式。

前置条件：

1. 按安装步骤配置博客依赖和根目录 `gulpfile.js`，提交 `package-lock.json`；`themes/qing` 默认随仓库提交。若采用子模块安装，需有完整有效的 `.gitmodules`，并在 checkout 步骤显式配置 `with: { submodules: recursive }`；不要对含失效子模块记录的仓库启用递归检出。
2. 在博客仓库 Secrets 配置 `GH_TOKEN`（具有目标仓库写入权限）。可选 `GH_REF` 为 `github.com/用户名/仓库名.git`；未配置时使用当前仓库。
3. GitHub Pages 指向发布分支的根目录。该分支仅存放生成产物，部署沿用覆盖发布分支的方式；源码保留在源码分支，可重跑旧提交的工作流回退。

工作流在 PR 中只做脚本检查、行为测试、LESS 编译、Hexo 生成和资源压缩；源码分支推送及手动运行时才发布。清理与生成串行执行，避免两者并发导致产物丢失。生成后运行图片优化脚本，保留原图并按需生成 WebP。

### 从 sitemap 自动提交百度链接

在博客 `_config.yml` 中设置 `baidusitemap: { path: baidusitemap.xml }`，Qing 会生成 `public/baidusitemap.xml`，无需额外安装插件。在百度搜索资源平台获取普通收录的完整 API 提交地址，将其保存为仓库 Secret **`BAIDU_PUSH_API`**（含 `site`、`token` 参数），不要写入主题配置或前端文件。以平台提供的地址为准；[百度接口说明](https://ziyuan.baidu.com/wiki/3019)中的普通收录地址为 `http://data.zz.baidu.com/urls?site=...&token=...`。

发布分支推送成功后，工作流运行 `tools/submit-baidu.cjs`：从 sitemap 提取本站链接、去重、优先选择最近修改的页面，通过 API 提交。默认最多 100 条，可用仓库变量 `BAIDU_LIMIT` 调整。未配置 Secret 时明确跳过；请求失败、部分拒绝或配额不足不会被记为成功。提交被接受不等于页面已收录。

本地只预览、不发送请求：

```bash
BAIDU_SITE=https://example.com BAIDU_LIMIT=10 node themes/qing/tools/submit-baidu.cjs --dry-run
```

可在命令后指定其他 sitemap 路径；脚本支持普通 `urlset` 文件，不支持 sitemap 索引。**这里自动提交的是 sitemap 中的页面链接，不是向后台登记 sitemap 文件地址。** 后台登记仍需在平台操作；配置凭据后的真实提交结果需以运行日志为准。

## 功能验证

在博客根目录执行：

```bash
node --test themes/qing/test/features.cjs
npx gulp less-task
npx hexo clean
npx hexo generate
node themes/qing/tools/check-links.cjs
node themes/qing/tools/images.cjs
npx gulp
```

功能测试覆盖分享元数据、配置提示、链接报告、阅读交互、置顶、外链识别、可选站点信息、全量排序分页、Valine 配置及加载失败、百度链接筛选与响应校验。`test/render.cjs` 是作者博客的页面回归检查，依赖该博客的文章和配置，不是通用站点的必跑测试。

## 🛠 开发与调试

如果你需要修改主题的 Less 样式或 JS 代码，可以使用主题内置的 Gulp 任务：

- 编译 Less 并压缩：`npx gulp less-task`
- 压缩 JS：`npx gulp minify-js`
- 压缩 HTML 模板（注意已过滤 `canvas` 内部数据源）：`npx gulp minify-html`
- 一键执行全部：`npx gulp default`

## 参与维护

请在 [Issues](https://github.com/merrier/hexo-theme-qing/issues) 提供 Hexo、Node.js、Qing 版本，最小配置和复现步骤。提交模板文案时请同步四份语言文件，调整 LESS 后重新生成 CSS。版本以 [package.json](package.json) 为准，破坏性变更和迁移步骤记录在 [CHANGELOG](CHANGELOG.md)。

## 许可

本主题采用 [MIT 许可](LICENSE)，保留 Snippet 的原始版权声明。

## 鸣谢

- Qing 源自 [Snippet](https://github.com/shenliyang/hexo-theme-snippet)，感谢原作者 shenliyang。

- 感谢 [Hexo](https://hexo.io/) 提供的强大博客框架。
- 感谢 [Zhui 组件库](https://merrier.wang/zhui/) 提供的国风 UI 交互灵感。
- 感谢 [LoremFlickr](https://loremflickr.com/) 提供的随机图片占位服务。
- 感谢 [故宫博物院](https://www.dpm.org.cn/) 官网提供的标题云纹等传统设计灵感。

---
*“一蓑烟雨任平生，也无风雨也无晴。”* 
愿 **Qing** 能为你带来宁静的写作时光。
