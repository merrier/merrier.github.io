// Keep old post URLs and mixed HTML/Markdown working with hexo-renderer-marked 7.
'use strict';
const { escapeHTML, slugize, stripHTML } = require('hexo-util');

hexo.extend.filter.register('before_post_render', function (post) {
    if (!post.source?.endsWith('.md')) return post;
    // Markdown inside an HTML block needs blank lines. Some imported URLs also contain a backspace.
    post.content = post.content.replace(/\x08(?=https?:\/\/)/g, '')
        .replace(/^(<div align='center'>)\s*(!\[[^\]\n]*\]\(\/images\/[^)\n]+\))\s*(<\/div>)/gm, '$1\n\n$2\n\n$3');
    return post;
});

// Marked reuses its renderer across posts. Keep the original method for normal links.
let renderLink;
hexo.extend.filter.register('marked:renderer', function (renderer) {
    renderLink ||= renderer.link;
    renderer.link = function (token) {
        const html = renderLink.call(this, token);
        // URLSearchParams would replace legacy GBK query bytes with U+FFFD.
        if (/^https?:\/\//i.test(token.href) && html.includes('%EF%BF%BD')) {
            return html.replace(/href="[^"]*"/, () => 'href="' + escapeHTML(token.href) + '"');
        }
        return html;
    };

    renderer.heading = function ({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        // Older links include the entity name in headings such as "CSS &amp; JS".
        const title = stripHTML(html).trim();
        let slug = slugize(title.replace(/&#x(?:2F|3D);/g, '-')) || 'section';
        // The legacy renderer emitted these two IDs in the equality article.
        if (['valueOf()', 'toString()'].includes(title)) slug += '-NaN';
        const ids = this.options._headingId;
        const count = Object.hasOwn(ids, slug) ? ids[slug] : 0;
        ids[slug] = count + 1;
        const id = escapeHTML(count ? slug + '-' + count : slug);
        return '<h' + depth + ' id="' + id + '"><a href="#' + id + '" class="headerlink" title="' +
            title.replace(/"/g, '&quot;') + '"></a>' + html + '</h' + depth + '>';
    };
});
