# Hexo Theme Qing (青)

> 一款以宋版书／文人书斋为视觉方向的 Hexo 主题：纸白、墨字、细线与朱印。

**Qing (青)** 将阅读放在首位，以衬线排版、宽松行距和克制的中国风细节呈现技术文章与生活随笔。保留可配置导航、首页推荐图片、分类、归档、搜索和日历，支持浅色、深色及跟随系统。

## 组件预览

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
- **Nunjucks + Less + Gulp 4**：保留 Hexo 静态构建与 GitHub Pages 部署方式。

## 🚀 安装与使用

### 1. 下载主题

将本主题下载（或 Clone）到你的 Hexo 博客的 `themes` 目录下：

```bash
cd your-hexo-site
git clone https://github.com/merrier/hexo-theme-qing.git themes/qing
```

### 2. 启用主题

修改 Hexo 根目录下的 `_config.yml`，将 `theme` 字段设置为 `qing`：

```yaml
theme: qing
```

### 3. 安装依赖与构建

请使用 Node.js 22.13 或更新的 Node.js 22／24 版本；本仓库锁文件和工作流统一使用 npm 11.12.1。主题的 Gulp 路径以 **Hexo 博客根目录**为基准。先在博客根目录安装所需依赖：

```bash
npm install hexo-renderer-nunjucks hexo-renderer-less cheerio@1.0.0 hexo-pagination@4.0.0
npm install --save-dev sharp@0.34.5 gulp@4 gulp-less@4 gulp-rename@1 gulp-clean-css@4 gulp-autoprefixer@3 gulp-uglify@2 gulp-jshint@2 jshint@2 jshint-stylish@2 gulp-plumber@1 gulp-htmlclean@2 gulp-htmlmin@3 gulp-rev-append@0.1 jsdom@29.0.2 nunjucks@3.2.4
```

在博客根目录的 `gulpfile.js` 中引入主题任务（已有任务时按需合并）：

```js
require('./themes/qing/gulpfile');
```

### 4. 构建与本地预览

在博客根目录执行：

```bash
npx gulp less-task
npx hexo generate
npx hexo server
```

修改 Less 后重新执行 `npx gulp less-task`，更新主题自带的 `source/css/style.css`。发布前可执行 `npx gulp` 压缩生成后的 `public` 资源；上述命令不会自动部署。

搜索需要博客安装 `hexo-generator-json-content` 并生成 `content.json`；日历需要安装 `hexo-he-calendar`。可通过 `widgets` 配置选择是否展示对应模块。

## 📋 全部配置预览 (`_config.yml`)

你可以通过修改主题目录下的 `_config.yml` 来开启或关闭相关功能。以下是主题支持的完整配置清单：

```yaml
# ---------------------------------------------------------------
#   Site Information And Theme Configuration Settings
#   language: zh-CN
# ---------------------------------------------------------------

## menu (顶部导航菜单)
menu:
- page: Home
  url: /
  icon: fa-home
- page: 前端
  url: /categories/frontend/
  icon: fa-tablet
# ...更多菜单配置请参考源码

## favicon (网站图标)
favicon: /favicon.ico
appleIcon: /images/hexo_others_10.png

## Feed (RSS 订阅)
rss: /atom.xml

## Carousel (首页文章列表上方的作品/推荐图片)
carousel:
  title: '' # 标题可选；留空隐藏标题，图片仍展示
  img: '/images/hexo_others_3.png'
  url: '//github.com/merrier/mobile-games'

# ==========================================
# 侧边栏小工具 (Widgets) 设置
# ==========================================
widgets:
  - search        # 全站搜索
  - category      # 分类列表
  - social        # 社交链接
  - he-calendar   # 中国风日历 (依赖 hexo-he-calendar 插件)
  - notification  # 网站公告
  - archive       # 归档列表
  - tagcloud      # 标签文章数与折叠
  - friends       # 友情链接

## 搜索功能开关
jsonContent:
  searchLocal: true
  searchGoogle: false
  posts:
    title: true
    text: true
    content: true
    categories: false
    tags: false

## 中国风日历
he_calendar:
  route: 'he-calendar/' # 保持与 Hexo 根目录配置一致
  width: '100%'
  height: '130px'
  view: 'week'
  defaultTheme: 'ink'
  hideHeader: true
  border_radius: '2px'

## 深色模式 (Dark Mode)
# 主题内置深色模式，无须配置，入口位于导航栏右侧，状态自动保存于浏览器 localStorage。

## 网站公告设置 (支持 HTML)
notification: |-
            <p>
                网站源码：<a href="https://github.com/merrier/merrier.github.io" target="_blank">merrier.github.io</a> <br/>
                代码集合：<a href="https://github.com/merrier/web-demo">Web Demo</a><br />
            </p>

## 社交链接设置
social:
 - name: Github
   icon: git
   href: //github.com/merrier
 - name: 邮箱
   icon: envelope-o
   href: mailto:953075999@qq.com

## 文章分类 & 归档面板设置
cate_config:
   show_count: true
   show_current: true

arch_config:
   type: 'monthly'
   format: 'YYYY年MM月'
   show_count: true
   order: -1

# 标签云设置
tagcloud:
  tag3d: false
  limit: 12 # 平面标签云默认显示数量，其余可展开
  textColour: '#444'
  outlineMethod: 'block'
  outlineColour: '#FFDAB9'
  interval: 30
  freezeActive: true
  frontSelect: true
  reverse: true
  wheelZoom: true

## 友情链接设置
links:
  - Harttle Land: https://harttle.land
  - 政子的博客: https://blog2.zhengzi.me/

# ==========================================
# 主题自定义个性化配置
# ==========================================

## 网站宣传语 (展示在左侧/顶部)
branding: 总有人间一两风，填我十万八千梦

## 设置首页头部背景 (国风主题特色配置)
## header_bg 支持以下模式:
##   - false: 书页式纯底色（默认）
##   - 'random': 随机自然摄影图片
##   - 纯色/半透明代码: 例如 '#4a4a4a', 'rgb(74, 74, 74)', 或 'rgba(0, 0, 0, 0.5)'
##   - 图片路径: 例如 '/images/custom_bg.jpg' 或 'http://example.com/bg.png'
header_bg: false

## 首页列表底部面板
homePanel: true

## 正文外链图标提示
external_link_icon: true

## 首页排序：默认顺序、最早、随机
post_sort: true

## 截取文章首页描述字数
excerptLength: 120

## 是否开启文章目录 (TOC)
toc: true

## 文章过期提醒功能
warning:
  days: 36500
  text: '本文于%d天之前发表，文中内容可能已经过时。'

## 文章内声明 (版权声明)
declaration:
  enable: true
  title: '转载声明'
  tip: |-
      商业转载请联系作者获得授权,非商业转载请注明出处 © <a href="//merrier.wang" target="_blank">Merrier说</a>

## 文章打赏 (微信/支付宝二维码)
reward:
  alipay: '/images/hexo_others_5.png'
  wepay: '/images/hexo_others_6.png'
  tip: 听说赞过就能年薪百万

# ==========================================
# 评论系统配置 (支持多种评论插件，选择一个开启)
# ==========================================
gitment:
  enable: false
livere:
  enable: false
uyan:
  enable: false
disqus:
  enable: true
  shortname: merrier
  count: true
changyan:
  enable: false
valine:
   enable: false
   appId: xOKV9J4UeQAtVkvnJC7Kq2Jn-gzGzoHsz
   appKey: erIpQac4azoCmgfBB7Dl9maa
   serverURLs: '' # 按 LeanCloud 应用要求配置自定义 API 域名
   lang: '' # 留空跟随站点语言

# ==========================================
# 网站访客与分析统计
# ==========================================
## 网站访客统计 (文章阅读量与全站访问量)
visit_counter:
   site: true
   page: true

## 分析工具配置
cnzz_analytics: 1264342320
baidu_analytics:
google_analytics:
tencent_analytics:

## 百度站点认证与自动推送
baidu_site_verification:
baidu_push: true

## 留空不输出；本站信息建议放在博客根配置的 theme_config 中
icp: ''
google_site_verification: ''

# ==========================================
# 网站主题基础配置
# ==========================================
since: 2018
robot: 'all' ### 控制搜索引擎的抓取和索引编制行为
version: 1.0.2
```

## 外链、排序和站点信息

- `external_link_icon: true`：构建时为正文外部 HTTP(S) 文字链接添加 `↗`，不改变链接打开方式。本站链接、锚点、邮箱、图片链接和代码块不加图标。修改开关后运行 `npx hexo clean` 再生成，避免使用旧正文缓存。基于 [Hexo 的 after_post_render 过滤器](https://hexo.io/api/filter.html)，保留现有 Markdown 渲染器，无须迁移到 unified。
- `post_sort: true`：首页提供默认顺序、最早和随机入口。默认顺序遵循根配置 `index_generator.order_by`（`-date` 显示“最新”）。其他顺序生成在首页路径下的 `sort/oldest/` 和 `sort/random/`，对全部已发布文章排序并保留分页。随机顺序在每次构建时生成，同一次发布内保持一致，翻页不会重复或漏掉文章。排序页标记 `noindex,follow`。关闭开关后需清理旧生成目录。
- 浏览量排序尚未接入，需要先确定可查询全站文章浏览量的数据源。
- `icp` 和 `google_site_verification` 留空时不输出；备案链接固定指向备案官网。博客自己的值建议通过根目录 `_config.yml` 覆盖，避免修改主题模板：

```yaml
theme_config:
  icp: '你的备案号'
  google_site_verification: '你的站点验证码'
```

## 阅读与文章推荐

在博客根配置的 `theme_config` 中覆盖以下默认值。关闭单项时将布尔值改为 `false`，折叠行数或推荐数设为 0 即可关闭对应功能。

```yaml
theme_config:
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
- 正文图片默认懒加载。博客根目录安装 `sharp@0.34.5`，生成后运行 `node themes/qing/tools/images.cjs`，对根路径引用的本地 JPG 和 PNG 生成更小的 WebP 副本。保留原图供失败时回退，外部地址、已有响应式图片和动图不转换。GitHub Actions 示例已包含此步骤。

## Valine 评论

主题按 [Valine 官方接入方式](https://valine.js.org/quickstart.html)加载固定版本 `1.5.3` 的完整 SDK，不再依赖缺失的本地脚本或单独的旧 LeanCloud SDK。只选择一种评论系统开启；要使用 Valine，先关闭 Disqus 等其他评论开关，再填写自己的 LeanCloud 应用配置：

```yaml
theme_config:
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

## GitHub Pages 自动部署与百度提交

将 [工作流示例](examples/github-actions.yml) 复制到**博客仓库**的 `.github/workflows/deploy.yml`，而不是主题仓库。按站点情况修改源码分支（示例为 `main`）和 `PUBLISH_BRANCH`（示例为 `master`），继续使用 GitHub Pages 的分支部署方式。

前置条件：

1. 按安装步骤配置博客依赖和根目录 `gulpfile.js`，提交 `package-lock.json`；`themes/qing` 默认随仓库提交。若采用子模块安装，需有完整有效的 `.gitmodules`，并在 checkout 步骤显式配置 `with: { submodules: recursive }`；不要对含失效子模块记录的仓库启用递归检出。
2. 在博客仓库 Secrets 配置 `GH_TOKEN`（具有目标仓库写入权限）。可选 `GH_REF` 为 `github.com/用户名/仓库名.git`；未配置时使用当前仓库。
3. GitHub Pages 指向发布分支的根目录。该分支仅存放生成产物，部署沿用覆盖发布分支的方式；源码保留在源码分支，可重跑旧提交的工作流回退。

工作流在 PR 中只做脚本检查、行为测试、LESS 编译、Hexo 生成和资源压缩；源码分支推送及手动运行时才发布。清理与生成串行执行，避免两者并发导致产物丢失。生成后运行图片优化脚本，保留原图并按需生成 WebP。

### 从 sitemap 自动提交百度链接

博客需安装 `hexo-generator-baidu-sitemap` 并生成 `public/baidusitemap.xml`。在百度搜索资源平台获取普通收录的完整 API 提交地址，将其保存为仓库 Secret **`BAIDU_PUSH_API`**（含 `site`、`token` 参数），不要写入主题配置或前端文件。以平台提供的地址为准；[百度接口说明](https://ziyuan.baidu.com/wiki/3019)中的普通收录地址为 `http://data.zz.baidu.com/urls?site=...&token=...`。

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
node themes/qing/tools/images.cjs
npx gulp
```

功能测试覆盖外链识别、可选站点信息、全量排序分页、Valine 配置及加载失败、百度链接筛选与响应校验。`test/render.cjs` 是作者博客的页面回归检查，依赖该博客的文章和配置，不是通用站点的必跑测试。

## 🛠 开发与调试

如果你需要修改主题的 Less 样式或 JS 代码，可以使用主题内置的 Gulp 任务：

- 编译 Less 并压缩：`npx gulp less-task`
- 压缩 JS：`npx gulp minify-js`
- 压缩 HTML 模板（注意已过滤 `canvas` 内部数据源）：`npx gulp minify-html`
- 一键执行全部：`npx gulp default`

## 📝 鸣谢

- 感谢 [Hexo](https://hexo.io/) 提供的强大博客框架。
- 感谢 [Zhui 组件库](https://merrier.wang/zhui/) 提供的国风 UI 交互灵感。
- 感谢 [LoremFlickr](https://loremflickr.com/) 提供的随机图片占位服务。
- 感谢 [故宫博物院](https://www.dpm.org.cn/) 官网提供的标题云纹等传统设计灵感。

---
*“一蓑烟雨任平生，也无风雨也无晴。”* 
愿 **Qing** 能为你带来宁静的写作时光。
