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

主题的 Gulp 路径以 **Hexo 博客根目录**为基准。先在博客根目录安装所需依赖：

```bash
npm install hexo-renderer-nunjucks hexo-renderer-less
npm install --save-dev gulp gulp-less gulp-rename gulp-clean-css gulp-autoprefixer gulp-uglify gulp-jshint jshint jshint-stylish gulp-plumber gulp-htmlclean gulp-htmlmin gulp-rev-append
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

# ==========================================
# 网站主题基础配置
# ==========================================
since: 2018
robot: 'all' ### 控制搜索引擎的抓取和索引编制行为
version: 1.0.2
```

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
