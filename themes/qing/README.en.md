# Qing 青

[简体中文](README.md) · [Live demo](https://merrier.wang/) · [Releases](https://github.com/merrier/hexo-theme-qing/releases) · [Example settings](examples/_config.qing.yml)

Qing is a Hexo theme inspired by printed books from the Song dynasty. Warm paper tones, serif type and red year seals carry through from the homepage to the archive. It supports English, Simplified Chinese, Traditional Chinese and Japanese.

![Qing homepage with optional author artwork and sidebar](source/img/readme-home.png)

## Install

Start in the root of an existing Hexo blog. Qing has been tested with Hexo 7 and the Hexo 8 [theme test site](https://github.com/hexojs/hexo-theme-unit-test). Use Node.js 22.22.2+ or 24.15.0+. The theme includes compiled CSS.

```sh
git clone --depth 1 https://github.com/merrier/hexo-theme-qing.git themes/qing
npm install hexo-renderer-nunjucks hexo-renderer-less cheerio@1.2.0 hexo-pagination@4.0.0
```

Alternatively, extract the [source ZIP](https://github.com/merrier/hexo-theme-qing/archive/refs/heads/main.zip) into `themes/qing` and run the same npm install command. Check that `themes/qing/layout` exists. If you commit theme files with your site, use the ZIP or configure a Git submodule so CI can check out the theme.

Qing bundles Bootstrap 5.3.9 and Font Awesome Free 7.3.1 with legacy icon aliases. Remove any `bootstrap` or `fontAwesome` overrides pointing to older CDN versions. The theme lockfile uses `compat/domutils` to restore the node guards expected by Cheerio. When installing from a blog root, npm only applies the blog’s own `overrides`.

Edit your blog's existing `_config.yml`. Set `url` to the public site address and `root` to the deployment path.

```yaml
theme: qing
language: en
url: https://example.org
root: /
```

```sh
npx hexo clean
npx hexo generate
npx hexo server
```

Visit [localhost:4000](http://localhost:4000/). The demo includes optional artwork, a calendar and personal links. A new installation starts with the article list and basic navigation.

## Make it yours

Keep overrides in `_config.qing.yml` at the **blog root**. Start with the [example](examples/_config.qing.yml) or copy individual settings from [the defaults](_config.yml). Existing `theme_config` entries in the main site config take precedence.

```yaml
avatar: /images/avatar.jpg
branding: Notes from my desk
menu:
  - { page: home, url: /, icon: fa-home }
  - { page: archives, url: /archives/, icon: fa-archive }
widgets: [category, archive, tagcloud]
reader:
  fold_lines: 24
  resume: true
related_limit: 3
```

Place the avatar at `source/images/avatar.jpg` or omit the setting. Set `carousel.img` and `carousel.url` to feature a project above the homepage list. Leave `carousel.title` empty to show the image alone. For local search, install `hexo-generator-json-content` in the blog and add `search` to the widget list. For the calendar, install `hexo-he-calendar` and add `he-calendar`.

## Publishing posts

- Use a positive `pin` in post front matter to prioritize an article on the default homepage. Visitors can also sort by oldest, most recently updated or random order.
- Provide `updated` or let Qing use the last Git commit for that post. Fetch full history in CI. Without history, Qing falls back to the publication date.
- Set `description` and `img` for share previews. Qing generates canonical links, Open Graph, Twitter cards and BlogPosting JSON-LD.
- Readers can follow the active heading, copy section links or code, expand long examples and resume reading in the same browser. Clipboard actions require HTTPS or localhost.

## Maintenance

Run `node themes/qing/tools/check-links.cjs` after generation to write `qing-links.json`. Pass `--external` only for trusted content to request external URLs. Timeouts and denied requests are reported separately from confirmed missing pages.

For optional WebP optimization, install `sharp@0.35.6` in the blog and run `node themes/qing/tools/images.cjs` after generation. Original files remain available as fallbacks.

The [GitHub Pages example](examples/github-actions.yml) requires the blog's Gulp setup and dev dependencies listed in the [deployment instructions](README.md#github-pages-自动部署与百度提交). Review the configured branches and secrets before enabling deployment. The publish step replaces the generated branch.

To run the theme's own tests, clone the repository separately and run `npm ci` followed by `npm test` inside that checkout.

## Upgrading from 1.x

Back up your theme edits and move personal settings from the theme's `_config.yml` to the blog's `_config.qing.yml` before upgrading. Set `avatar` explicitly. Review widgets, comments, analytics, donation images and copyright notices. Reinstall blog dependencies, clean, regenerate and preview. See the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). Qing builds on [Snippet](https://github.com/shenliyang/hexo-theme-snippet) by shenliyang.
