---
title: Hexo主题开发注意事项
categories:
  - 分类
tags:
  - 标签
comments: true
date: 2019-01-21 11:24:45
img:
---


核对日期：2026 年 12 月 8 日。本轮已补齐此前部分实现的代码能力。以下依据 Qing 当前代码、博客配置和本地生成页面整理；博客内主题与独立主题仓库代码一致。第三方评论、百度推送等服务未做在线可用性验证。

## 已完成

这里记录已经具备的能力；仍需补齐的配置或扩展放在“待完成”中。

| 功能 | 当前实现 | 代码位置（相对博客根目录） |
| --- | --- | --- |
| 夜间模式、跟随系统 | 支持浅色、深色、自动三种模式，保存选择并监听系统变化 | `themes/qing/source/js/dark-mode.js` |
| 图文列表页 | 支持缩略图、摘要、响应式排版、等比例裁切和图片懒加载 | `themes/qing/layout/index.njk`、`themes/qing/source/css/less/_book.less` |
| 代码高亮 | 使用 Hexo 高亮能力及主题样式，没有采用 Rainbow | `_config.yml`、`themes/qing/source/css/less/_highlight.less` |
| iPhone“添加至主屏幕”图标 | 通过 `appleIcon` 配置输出 `apple-touch-icon` 标签 | `themes/qing/_config.yml`、`themes/qing/layout/_partial/_head-sections/seo.njk` |
| 底部备案链接展示 | 通过 `icp` 配置展示备案号并链接备案网站，留空隐藏 | `themes/qing/layout/_partial/copyright.njk` |
| Markdown 基础解析 | 博客通过 `hexo-renderer-marked` 渲染正文，并由 Hexo 过滤器添加外链提示 | `package.json` |
| 托管评论基础接入 | 已接入多种评论模板，Valine SDK 加载与配置已补齐；本站仍启用 Disqus | `themes/qing/layout/_vendor/comments/`、`themes/qing/_config.yml` |
| 博客自动构建部署 | 博客及主题通用示例均提供检查、测试、生成、压缩与分支发布；真实运行结果需另行核验 | `.github/workflows/deploy.yml` |

已完成能力的原始参考：

- 夜间模式：[Overreacted](https://overreacted.io/)、[Meckodo](https://www.meckodo.com/)。
- 代码高亮：[Rainbow](https://craig.is/making/rainbows)，保留为替代方案参考。
- iPhone 图标：[apple-touch-icon](https://blog.wpjam.com/m/apple-touch-icon/)、[为网站添加 iOS 图标](https://www.jianshu.com/p/ff35c7d016e2)。
- 备案链接：[原阿里云通知中的操作指南](http://a.aliyun.com/f1.jeiMW)。

### 本轮补齐的功能

#### Markdown 外链提示

已添加 `external_link_icon` 开关，构建时为正文外部 HTTP(S) 文字链接加上 `↗`，跳过本站链接、锚点、邮箱、图片链接和代码块，不改变链接打开方式。保留现有 Markdown 渲染器，使用 Hexo `after_post_render` 过滤器，无须为了这一功能迁移到 unified。

代码：`themes/qing/scripts/external-links.js`。关闭或修改后需清理 Hexo 缓存再构建。

参考：[原笔记中的文章](https://mp.weixin.qq.com/s/hu0jPvPjCenOKGmJpQW5DA)。dumi 的 unified、remark 插件及通过 AST 为外链增加图标的思路，继续保留为扩展解析参考。

#### Valine 评论接入

已改用固定版本 Valine 1.5.3 的完整 SDK，补齐 `serverURLs`、语言和配置转义；文章按 URL 路径区分评论。凭据为空时不加载 SDK，脚本加载或初始化失败时显示提示。移除已废弃的 `notify`、`verify` 参数。

代码：`themes/qing/scripts/valine.js`、`themes/qing/layout/_vendor/comments/valine.njk`。已测试模拟 SDK 初始化与失败分支，未向第三方评论服务写入内容；本站继续使用 Disqus。

参考：[Valine](https://valine.js.org/)。

#### 主题通用 GitHub Actions 方案

已提供 `themes/qing/examples/github-actions.yml`，可复制到博客仓库使用。博客实际工作流也已同步：PR 仅检查和构建，源码分支推送时发布；先检查脚本和行为测试，再依次编译 LESS、清理、生成、压缩，避免清理与生成并发。

继续使用 GitHub Pages 发布分支方案。通用示例需配置源码分支、发布分支和仓库 Secret；图片优化已加入构建流程。

参考：[github-actions-hexo](https://github.com/yrpang/github-actions-hexo)。

#### 备案信息配置化

主题新增 `icp` 配置，留空不展示。本站原备案号已移入根目录 `_config.yml` 的 `theme_config`，主题模板不再写死个人备案号。

#### Google 站点验证码配置化

主题新增 `google_site_verification` 配置，留空不输出验证标签。本站原验证码已移入根目录 `theme_config`，保留现有验证信息。

参考：[Hexo SEO 优化](http://hunao.info/2016/06/01/Hexo-Seo%E4%BC%98%E5%8C%96%E8%AE%A9%E4%BD%A0%E7%9A%84%E5%8D%9A%E5%AE%A2%E5%9C%A8google%E6%90%9C%E7%B4%A2%E6%8E%92%E5%90%8D%E7%AC%AC%E4%B8%80/)。

#### 从 sitemap 自动提交百度链接

已实现 `themes/qing/tools/submit-baidu.cjs`：从 sitemap 提取本站链接、去重、按最近修改时间优先，限量调用百度普通收录 API。支持只预览不发送；检查失败响应和部分拒绝，未配置凭据时明确跳过。发布工作流已接入该工具。

**这里提交的是 sitemap 中的页面链接，不是向百度后台登记 sitemap 文件地址。** 后台登记仍需在平台操作；API 接受也不等于收录成功。目前仓库未配置 `BAIDU_PUSH_API`，已验证真实 sitemap 的预览和模拟响应，未做真实提交。

参考：[百度推送相关笔记](https://juejin.im/post/590b451a0ce46300588c43a0)。

#### 时间与随机排序

首页新增排序入口，默认顺序遵循 Hexo `index_generator.order_by`（本站为最新在前），并支持最早在前、随机排序。对全量已发布文章排序后分页；随机顺序在构建时生成，同一次发布内保持稳定。支持首页子路径和自定义分页路径，排序变体页面标记 `noindex,follow`。

代码：`themes/qing/scripts/post-sort.js`、`themes/qing/layout/_partial/post-sort.njk`。用户已确认原笔记的“按照浏览器进行排序”指“按浏览量排序”，该项等数据源确定后再做。

### 2026 年 12 月 14 日新增功能

- 文章显示字数、预计阅读时间与实际更新日期。页脚汇总文章数、字数和从首篇文章算起的天数。
- 目录跟随并高亮当前章节，支持复制章节链接，在同一浏览器继续上次阅读。
- 代码块可复制全文，超过 24 行默认折叠，可随时展开。
- 正文图片支持懒加载和失败提示。发布时压缩本地 JPG、PNG 为 WebP，仅在副本更小时使用，保留原图供回退。
- 首页新增最近更新排序。文章头部用 `pin` 正整数设置默认首页的置顶优先级，正文后按系列标题、分类和标签推荐相关文章。

原始参考资料

- 参考：[pngquant](https://github.com/kornelski/pngquant)、[imagemin](https://github.com/imagemin/imagemin)、[JPG／PNG 压缩及 WebP 转换文章](https://juejin.im/post/5df184da518825125e1bad11)。
- 参考：[reading-time](https://github.com/ngryman/reading-time)。
- 参考：https://x-nicolo.github.io/。

### Qing 2.0 开源主题

- 头像、作品、公告、社交链接、评论和打赏等本站配置迁入根目录 `_config.qing.yml`，主题默认配置可以独立使用。
- 首页与文章页输出规范网址、摘要和社交分享信息，文章页另有 BlogPosting 结构化数据。
- 主题补齐简体中文、繁体中文、英文和日文界面文案，保留自定义菜单名称。
- 构建时校验配置、资源路径和插件。链接检查生成 `qing-links.json`，外部请求需显式开启。
- 主题包信息、升级说明和版本记录见 Qing 的 README 与 CHANGELOG。

## 待完成

### 待配置或验证

- 百度真实提交：在仓库 Secret 配置平台提供的完整 `BAIDU_PUSH_API`，再核验发布后的接口响应；sitemap 地址登记需在百度后台操作。
- Valine 服务验证：若切换到 Valine，需确认 LeanCloud 应用、域名和权限配置，关闭其他评论开关，再做真实服务验证；当前博客保留 Disqus。

### 浏览量排序

已确认需要按文章浏览量排序，但现有第三方页面浏览量展示不提供全站排序数据。待数据源确定后实现；时间与随机排序已完成。

### 尚未实现

#### 引流到公众号

没有专门的公众号关注、二维码或引导模块，现有微信二维码用于打赏。

参考：[blog-to-wechat](https://github.com/shfshanyue/op-note/blob/master/blog-to-wechat.md)。

#### 复制时附加版权和原文链接

文章末尾已有转载声明，但没有复制事件处理，不会在复制内容后自动附加声明或原文链接。原笔记中三处同类需求合并于此。

参考：[复制时添加版权信息](https://juejin.cn/post/6868087257154289671)。原想法是类似掘金或知乎，在复制内容后附上网站信息与来源链接。

以下仅保留原笔记中的旧示例，尚未接入主题，不能作为当前可用实现：

```javascript
document.body.oncopy = function () {
  setTimeout(function (){
    var text = clipboardData.getData("text");
    if (text) {
      text = text + "\\r\\n本篇文章来源于 www.地址.COM 原文链接："+location.href;
      clipboardData.setData("text", text);
    }
  }, 100)
}
```

#### 下载带水印的 PDF

希望读者能下载文章保存到本地，并添加网站或作者水印。目前没有导出入口、PDF 生成或水印处理。

#### 控制台彩蛋

没有面向访客的控制台彩蛋；构建时的欢迎日志不属于此功能。

参考：https://yizhiyue.me/，原笔记记录其控制台彩蛋很有意思。

#### 网站 Logo 特效

没有专门的 Logo 悬停加速等交互。

参考：https://alephjs.org/，原笔记记录其三角形悬停加速效果。

#### 暗黑模式切换动画

明暗模式切换已经实现，但目前仅替换太阳、月亮等图标，没有专门的图标变形动画。

参考：https://www.joshwcomeau.com/，切换颜色时的图标动画。

#### 读者自定义字体、字号和颜色

没有阅读设置面板，目前仅支持切换浅色、深色与跟随系统模式。

参考：https://wproxy.org/whistle/，原笔记记录其左上角的字体大小、颜色和字体设置。

#### 极客式搜索交互

已有读取 `content.json` 的本地全文搜索，但没有专门的命令式或快捷键搜索交互。

参考：https://supercodepower.com/，原笔记记录其搜索具有极客风格，具体交互仍需进一步明确。

#### 连续点赞与反馈动效

希望文章中可以连续点赞，并提供反馈动效。目前没有点赞事件、计数或动效；打赏提示文案不属于点赞功能。

参考：https://joshwcomeau.com/css/full-bleed/，原笔记记录滚动到文章中间时右侧出现可点击的爱心。

#### 弹幕

没有相关实现。

参考：https://www.bestvist.com/p/59。

#### 文章加密

没有密码输入、加解密逻辑或相关插件接入。

参考：[原笔记中的 Next 主题站点实现](https://github.com/X-Nicolo/X-Nicolo.github.io/blob/master/mcommon.js)。

#### Algolia 搜索

没有 Algolia 配置、索引同步或前端接入。当前使用本地 `content.json` 搜索。

参考：[Algolia 搜索接入文章](https://juejin.im/post/5cd7d3286fb9a0323a01d29a#heading-54)。

## 技术选型与参考资料

以下为参考方向，不作为未完成功能。Qing 当前采用 Hexo、Nunjucks、LESS 和 Bootstrap。

### Hugo 与其他主题

Hugo 是另一种静态网站生成框架。[Stack 主题](https://docs.stack.jimmycai.com/zh/)提供的功能可以参考；目前继续使用 Hexo。

### Tailwind 与类名方案

原笔记考虑过尝试 Tailwind，也担心个性化调整的难度。尚未采用，不属于已确定的迁移任务。

参考：[tailwind-nextjs-starter-blog](https://github.com/timlrx/tailwind-nextjs-starter-blog)、[Tailwind CSS](https://github.com/tailwindlabs/tailwindcss)。

### 扩展阅读

- [Hexo 主题开发指南](http://chensd.com/2016-06/hexo-theme-guide.html)
- [Hexo 主题开发经验杂谈](https://molunerfinn.com/make-a-hexo-theme/)
- [楠哥的个人博客](https://mikelin.cn/)
