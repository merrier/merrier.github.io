# Qing 更新记录

版本号以 [package.json](package.json) 为准。主版本用于不兼容的默认值或配置变更，次版本用于兼容的新功能，补丁版本用于修复。这里记录源码版本，发布标签单独管理。

## 2.1.0 · 2026-12-28

- 新增内置百度站点地图生成器。在博客 `_config.yml` 中设置 `baidusitemap: { path: baidusitemap.xml }` 即可启用。已注册同名生成器时沿用原实现。
- 升级 Bootstrap 至 5.3.9、Font Awesome Free 至 7.3.1，保留旧图标别名，适配手机菜单、分类和归档。同步更新 Highlight.js 至 11.13.0、TagCanvas 至 2.11。
- 修复日历延迟加载时无法应用主题样式的问题，更新 Gulp 构建依赖和静态资源版本处理。

从 2.0 升级时，如曾指定旧版 CDN，请移除 `bootstrap` 和 `fontAwesome` 覆盖。使用 Gulp 的站点请按 [README](README.md) 更新博客根目录的构建依赖。

## 2.0.0 · 2026-12-14

### 从 1.x 升级

1. **先备份**原主题目录的 `_config.yml` 和自己改过的模板、样式。升级主题前将个人配置复制到博客根目录 `_config.qing.yml`，保留原来的顶层键。博客根配置中已有的 `theme_config` 同名字段优先。
2. 原来写在页头模板中的头像改用 `avatar`。请核对 `menu`、`widgets`、`branding`、`carousel`、`social`、`notification`、`links`、`reward`、`declaration`、评论、统计、备案号与站点验证。新安装默认关闭第三方评论、访客统计和自动推送。
3. 在博客根目录按 [安装说明](README.md#快速开始) 安装依赖。升级前已有的 GitHub Actions 请对照[工作流示例](examples/github-actions.yml) 补齐完整 Git 历史、链接报告和图片处理步骤，保留自己的源码分支与发布分支。
4. 执行 `npx hexo clean`、`npx hexo generate`、`node themes/qing/tools/check-links.cjs`，再用 `npx hexo server` 核对首页、文章、归档和站点信息。恢复旧版本时同时恢复对应配置和主题文件，再清理并生成。

### 新增与调整

- 移除主题包中的 Hexo 3 及旧站点插件，站点依赖由博客根目录管理。
- 使用官方测试文章验证 Hexo 8，补齐无标题文章的导航与分享标题。增加英文安装说明与 MIT 许可文件。

- 配置与博客分离，提供示例文件、资源路径与插件校验。更新仓库、作者、版本和问题反馈地址。
- 增加摘要、规范网址、Open Graph、Twitter Card 与文章 JSON-LD。补齐中、英、日界面及繁体中文翻译。
- 增加本地链接和图片检查，支持按需复核外部网址并下载报告。

## 1.2.2 · 迁移前基线

包含宋版排版、明暗模式、标签云、归档、阅读进度、代码工具、图片优化、按更新时间排序、文章置顶和相关文章。该版本号沿用原包信息，未逐项标注历史功能的首次发布日期。
