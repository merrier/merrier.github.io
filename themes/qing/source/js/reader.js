(function () {
    'use strict';
    var body = document.querySelector('[data-reader]');
    if (!body) return;
    var opt = JSON.parse(body.dataset.reader) || {};
    var label = JSON.parse(body.dataset.labels);
    function button(text, action) {
        var el = document.createElement('button');
        el.type = 'button';
        el.textContent = text;
        el.onclick = action;
        return el;
    }
    function copy(text, getValue) {
        var timer;
        return button(text, function () {
            var el = this;
            function report(message) {
                el.textContent = message;
                clearTimeout(timer);
                timer = setTimeout(function () { el.textContent = text; }, 1800);
            }
            if (!navigator.clipboard) return report(label[2]);
            navigator.clipboard.writeText(getValue()).then(function () { report(label[1]); }, function () { report(label[2]); });
        });
    }
    if (opt.copy_heading) {
        body.querySelectorAll('h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]').forEach(function (heading) {
            var link = copy('#', function () {
                return location.origin + location.pathname + '#' + encodeURIComponent(heading.id);
            });
            link.className = 'heading-copy';
            link.title = label[5];
            link.setAttribute('aria-label', label[5]);
            heading.appendChild(link);
        });
    }
    body.querySelectorAll('pre').forEach(function (pre) {
        if (pre.closest('.gutter')) return;
        var block = pre.closest('figure.highlight') || pre;
        var lines = pre.querySelectorAll('.line');
        var content = lines.length ? Array.from(lines, function (line) { return line.textContent; }).join('\n') : pre.textContent;
        var fold = opt.fold_lines > 0 && content.split('\n').length > opt.fold_lines;
        if (!fold && !opt.copy_code) return;
        var bar = document.createElement('div');
        bar.className = 'code-tools';
        var language = block.className.replace(/\bhighlight\b/, '').trim() || (pre.firstElementChild || pre).className;
        bar.textContent = language.replace(/^language-/, '');
        if (opt.copy_code) bar.appendChild(copy(label[0], function () { return content; }));
        if (fold) {
            block.classList.add('code-folded');
            var toggle = button(label[3], function () {
                var closed = block.classList.toggle('code-folded');
                this.setAttribute('aria-expanded', String(!closed));
                this.textContent = closed ? label[3] : label[4];
            });
            toggle.setAttribute('aria-expanded', 'false');
            bar.appendChild(toggle);
        }
        block.before(bar);
    });
    if (opt.images) body.querySelectorAll('img').forEach(function (image) {
        function failed() {
            if (image.dataset.originalSrc) {
                var src = image.dataset.originalSrc;
                delete image.dataset.originalSrc;
                image.src = src;
                return;
            }
            image.alt = label[8] + (image.alt ? ' · ' + image.alt : '');
            image.classList.add('image-error');
        }
        image.addEventListener('error', failed);
        if (image.complete && !image.naturalWidth) failed();
    });
    var toc = document.querySelector('#article-toc');
    var links = opt.toc ? Array.from(document.querySelectorAll('#article-toc .toc a, .mobile-toc .toc a')) : [];
    var headings = [];
    links.forEach(function (link) {
        var heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        if (heading && headings.indexOf(heading) < 0) headings.push(heading);
    });
    var active;
    function track() {
        var current;
        var low = 0, high = headings.length;
        while (low < high) {
            var mid = Math.floor((low + high) / 2);
            if (headings[mid].getBoundingClientRect().top <= 100) low = mid + 1;
            else high = mid;
        }
        current = headings[Math.max(0, low - 1)];
        if (!current || current === active) return;
        active = current;
        links.forEach(function (link) {
            if (decodeURIComponent(link.hash.slice(1)) !== active.id) return link.removeAttribute('aria-current');
            link.setAttribute('aria-current', 'location');
            if (!toc || !toc.contains(link) || !toc.clientHeight) return;
            var delta = link.getBoundingClientRect().top - toc.getBoundingClientRect().top;
            if (delta < 0 || delta + link.offsetHeight > toc.clientHeight) toc.scrollTop += delta - toc.clientHeight / 2;
        });
    }
    if (headings.length) {
        track();
        window.addEventListener('scroll', track, { passive: true });
    }
    if (!opt.resume) return;
    var key = 'qing:reading:' + location.pathname;
    var saved;
    try { saved = Number(localStorage.getItem(key)); } catch (_) { return; }
    var prompt;
    if (saved > 0 && saved < 1 && !location.hash && !window.scrollY) {
        prompt = document.createElement('div');
        prompt.className = 'reading-resume';
        prompt.appendChild(button(label[6] + ' · ' + Math.round(saved * 100) + '%', function () {
            prompt.remove();
            window.scrollBy(0, body.getBoundingClientRect().top + body.offsetHeight * saved);
        }));
        prompt.appendChild(button(label[7], function () { prompt.remove(); localStorage.removeItem(key); }));
        body.before(prompt);
    }
    function save() {
        var offset = -body.getBoundingClientRect().top;
        try {
            if (offset + innerHeight >= body.offsetHeight - 32) localStorage.removeItem(key);
            else if (offset > 100) {
                if (prompt) prompt.remove();
                localStorage.setItem(key, String(offset / body.offsetHeight));
            }
        } catch (_) {}
    }
    var timer;
    window.addEventListener('scroll', function () { clearTimeout(timer); timer = setTimeout(save, 250); }, { passive: true });
    window.addEventListener('pagehide', save);
})();
