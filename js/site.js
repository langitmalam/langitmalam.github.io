/* LANGITMALAM — renders the site from content/site.json and content/books.json.
   To change words, books, prices or links, edit those files (or use Pages CMS).
   You should not need to touch this file. */
(function () {
  'use strict';

  var LABELS = {
    en: { by: 'by', sample: 'Read free sample', buy: 'Buy on Ko-fi', soon: 'Coming soon on Ko-fi',
          launch: 'Launch price', sampleTag: 'Free sample',
          step1: 'Read the free sample', step2: 'Buy the full book on Ko-fi', soon2: 'Special edition coming soon to Ko-fi',
          copy: 'Copy excerpt', newTab: 'opens in a new tab' },
    ms: { by: 'oleh', sample: 'Baca sampel percuma', buy: 'Beli di Ko-fi', soon: 'Akan datang di Ko-fi',
          launch: 'Harga pelancaran', sampleTag: 'Sampel percuma',
          step1: 'Baca sampel percuma', step2: 'Beli buku penuh di Ko-fi', soon2: 'Edisi istimewa akan datang di Ko-fi',
          copy: 'Salin petikan', newTab: 'dibuka dalam tab baru' }
  };
  var LANG_NAME = { ms: 'Bahasa Melayu', en: 'English' };
  var LANG_TAG = { ms: 'BM', en: 'EN' };
  var SITE_URL = 'https://langitmalam.github.io';

  // ---------- small helpers ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue;
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function str(v) { return (v === null || v === undefined) ? '' : String(v).trim(); }
  // Only allow normal web links, mail links and paths on this site.
  function safeUrl(u) {
    u = str(u);
    if (!u) return '';
    if (/^(https?:\/\/|mailto:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '';      // javascript:, data:, etc.
    if (u.indexOf('..') !== -1) return '';
    return u;
  }
  function isExternal(u) { return /^https?:\/\//i.test(u) && u.indexOf(SITE_URL) !== 0; }
  function slugify(t) {
    var s = str(t).toLowerCase();
    if (s.normalize) s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function pdfParam(p) { return str(p).replace(/^\/+/, ''); }
  function langOf(b) { return b.language === 'ms' ? 'ms' : 'en'; }
  // Per-book "status" in content/books.json: "coming_soon" shows a non-clickable
  // "Coming soon on Ko-fi" button; anything else (e.g. "available") shows the Buy button.
  function isSoon(b) { return /^coming[\s_-]*soon$/i.test(str(b.status)); }
  // Prices: USD from "price" (e.g. "USD 2.99") shown as "$2.99", plus the editable
  // "price_myr" field shown as "≈ RM12": "$2.99 · ≈ RM12".
  function usdText(b) {
    var p = str(b.price);
    if (!p) return '';
    var m = p.match(/^(?:USD|US\$|\$)\s*([\d.,]+)$/i);
    return m ? '$' + m[1] : p;
  }
  function myrText(b) {
    var m = str(b.price_myr).replace(/^RM\s*/i, '');
    return m ? '≈ RM' + m : '';
  }
  function priceBoth(b) {
    return [usdText(b), myrText(b)].filter(Boolean).join(' · ');
  }
  function priceText(b, l) {
    var p = priceBoth(b);
    if (!p) return '';
    return isSoon(b) ? LABELS[l].launch + ': ' + p : p;
  }
  var PRICE_NOTE = '';   // from content/site.json "price_note"
  function priceNote() {
    return PRICE_NOTE ? el('p', { class: 'price-note', text: PRICE_NOTE }) : null;
  }
  // Optional "edition" in content/books.json, e.g. "Special Edition": a small line under the title.
  function editionLine(b) {
    var e = str(b.edition);
    if (!e) return null;
    return el('p', { class: 'edition', lang: 'en' }, [
      el('span', { class: 'edition-star', 'aria-hidden': 'true', text: '✦' }), ' ' + e]);
  }
  function paras(text) { return str(text).split(/\n\s*\n/).map(str).filter(Boolean); }

  function getJSON(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  }
  function load() {
    return Promise.all([getJSON('content/site.json'), getJSON('content/books.json')]).then(function (res) {
      var site = res[0] || {}, raw = Array.isArray(res[1]) ? res[1] : [];
      var used = {};
      var books = raw.filter(function (b) { return b && str(b.title) && b.show !== false; }).map(function (b, i) {
        var slug = slugify(b.title) || ('book-' + (i + 1));
        while (used[slug]) slug += '-' + (i + 1);
        used[slug] = true;
        b.slug = slug;
        b.kofi = safeUrl(b.kofi_link) || safeUrl(site.kofi_shop_url);
        return b;
      });
      return { site: site, books: books };
    });
  }

  // ---------- pieces ----------
  function tags(b) {
    var l = langOf(b);
    var t = el('div', { class: 'tags', lang: l }, [
      el('span', { class: 'tag tag-lang', title: LANG_NAME[l], lang: 'en' }, [LANG_TAG[l], el('span', { class: 'vh', text: ' — ' + LANG_NAME[l] })]),
      safeUrl(b.sample_pdf) ? el('span', { class: 'tag', text: LABELS[l].sampleTag }) : null
    ]);
    var badge = str(b.badge);
    if (badge && badge.toLowerCase() !== 'none') t.appendChild(el('span', { class: 'tag tag-badge', lang: 'en', text: badge }));
    return t;
  }
  function coverImg(b, eager) {
    var src = safeUrl(b.cover);
    return el('img', {
      src: src || 'icons/icon-512.png', width: 360, height: 504,
      alt: (langOf(b) === 'ms' ? 'Kulit buku ' : 'Cover of ') + str(b.title),
      loading: eager ? null : 'lazy', fetchpriority: eager ? 'high' : null, decoding: 'async'
    });
  }
  function bookHref(b) { return 'book.html?b=' + encodeURIComponent(b.slug); }
  function actions(b, withCopy) {
    var L = LABELS[langOf(b)];
    var box = el('div', { class: 'actions', lang: langOf(b) });
    var sample = safeUrl(b.sample_pdf);
    {
      var soon = isSoon(b);
      if (sample) box.appendChild(el('p', { class: 'flow' }, [
        el('span', { class: 'step', text: '1' }), ' ' + L.step1 + ' ',
        el('span', { class: 'arrow', 'aria-hidden': 'true', text: '→' }), ' ',
        el('span', { class: 'step', text: '2' }), ' ' + (soon ? L.soon2 : L.step2)
      ]));
      if (sample) box.appendChild(el('a', { class: 'btn btn-primary', href: 'reader.html?file=' + encodeURIComponent(pdfParam(sample)), text: L.sample }));
      if (soon) {
        // not a link: nothing to buy yet
        box.appendChild(el('span', { class: 'btn btn-soon', role: 'note' }, [
          el('span', { class: 'soon-star', 'aria-hidden': 'true', text: '✦' }),
          el('span', { class: 'btn-label', text: L.soon })]));
      } else if (b.kofi) box.appendChild(el('a', { class: 'btn btn-gold', href: b.kofi, target: '_blank', rel: 'noopener noreferrer' },
        [el('span', { class: 'btn-label', text: L.buy }),
          priceBoth(b) ? el('span', { class: 'btn-price', text: priceBoth(b) }) : '',
          el('span', { class: 'vh', text: ' (' + L.newTab + ')' })]));
    }
    if (withCopy && str(b.quote)) {
      var text = '“' + str(b.quote) + '” — ' + str(b.title) + ' ' + SITE_URL + '/' + bookHref(b);
      var btn = el('button', { type: 'button', class: 'linkbtn', text: L.copy });
      btn.addEventListener('click', function () { copy(text); });
      box.appendChild(btn);
    }
    return box;
  }
  function card(b, i) {
    var l = langOf(b), L = LABELS[l];
    return el('article', { class: 'book', id: b.slug, 'data-lang': l, 'aria-labelledby': 't-' + b.slug }, [
      el('div', { class: 'cover' }, [el('a', { href: bookHref(b), tabindex: '-1', 'aria-hidden': 'true' }, [coverImg(b, i === 0)])]),
      el('div', { class: 'info', lang: l }, [
        tags(b),
        el('h3', { id: 't-' + b.slug }, [el('a', { href: bookHref(b), text: str(b.title) })]),
        editionLine(b),
        el('p', { class: 'byline', text: L.by + ' ' + str(b.pen_name) }),
        str(b.genre) ? el('p', { class: 'genre', text: str(b.genre) }) : null,
        str(b.blurb) ? el('p', { class: 'blurb', text: str(b.blurb) }) : null,
        str(b.quote) ? el('blockquote', { class: 'hook' }, [el('p', { text: '“' + str(b.quote) + '”' })]) : null,
        priceBoth(b) ? el('p', { class: 'price', text: priceText(b, l) }) : null,
        priceBoth(b) ? priceNote() : null
      ]),
      actions(b, true)
    ]);
  }

  // ---------- toast / copy ----------
  var toastTimer;
  function say(msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function copy(text) {
    function fallback() {
      var t = el('textarea', { readonly: '' }); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); say(ok ? 'Excerpt copied' : 'Could not copy');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say('Excerpt copied'); }, fallback);
    else fallback();
  }

  // ---------- shared site bits ----------
  function setText(id, v) { var n = document.getElementById(id); if (n && str(v)) n.textContent = str(v); }
  function renderShared(site) {
    setText('site-title', site.site_title);
    setText('tagline', site.tagline);
    var foot = document.getElementById('footer');
    if (foot) {
      foot.textContent = '';
      if (str(site.footer_text)) foot.appendChild(el('div', { text: str(site.footer_text) }));
      var mail = str(site.contact_email);
      if (/^[^\s@]+@[^\s@]+$/.test(mail)) foot.appendChild(el('div', { style: 'margin-top:8px' }, [el('a', { href: 'mailto:' + mail, text: mail })]));
    }
  }
  function renderNotices(site) {
    var box = document.getElementById('notices'); if (!box) return;
    box.textContent = '';
    (site.announcements || []).forEach(function (a) {
      if (!a || a.show === false || !str(a.text)) return;
      var link = safeUrl(a.link);
      var n = el('p', { class: 'notice' }, [str(a.text)]);
      if (link) n.appendChild(el('a', isExternal(link) ? { href: link, target: '_blank', rel: 'noopener noreferrer', text: str(a.link_text) || 'More' } : { href: link, text: str(a.link_text) || 'More' }));
      box.appendChild(n);
    });
  }
  function fail(box, err) {
    console.error(err);
    if (!box) return;
    box.textContent = '';
    box.appendChild(el('p', { class: 'oops', text: 'The library could not load just now. Please refresh the page.' }));
  }

  // ---------- home page ----------
  function home(data) {
    var site = data.site, books = data.books;
    PRICE_NOTE = str(site.price_note);
    renderShared(site); renderNotices(site);
    setText('intro', site.intro);
    setText('library-intro', site.library_intro);
    setText('feedback-title', site.feedback_title);
    setText('feedback-text', site.feedback_text);
    if (str(site.site_title)) document.title = str(site.site_title) + ' — ' + (str(site.tagline) || 'Library');

    var grid = document.getElementById('books');
    grid.textContent = '';
    // same order as in the content file (drag to reorder in Pages CMS)
    var ordered = books.slice();

    // hero: the first three books as a fanned stack
    var feat = document.getElementById('featured');
    if (feat) {
      var top = ordered.slice(0, 3);
      if (top.length) {
        feat.textContent = '';
        feat.removeAttribute('aria-label');
        top.forEach(function (b, i) {
          feat.appendChild(el('a', { href: bookHref(b), 'aria-label': str(b.title) + ' — ' + str(b.pen_name) }, [
            el('img', { src: safeUrl(b.cover) || 'icons/icon-512.png', width: 360, height: 504, alt: '', fetchpriority: i === 1 ? 'high' : null, decoding: 'async' })
          ]));
        });
      } else { feat.hidden = true; }
    }
    var shop = document.getElementById('shop-link');
    if (shop && safeUrl(site.kofi_shop_url)) shop.href = safeUrl(site.kofi_shop_url);
    // The hero starts as a quiet "coming soon" note. Only when every book shown is on sale
    // does it become the "Visit the Ko-fi shop" link.
    if (shop && ordered.length && ordered.every(isSoon)) {
      var note = el('span', { class: 'btn btn-soon', id: 'shop-link', role: 'note' }, [
        el('span', { class: 'soon-star', 'aria-hidden': 'true', text: '✦' }),
        el('span', { text: 'Special editions coming soon to Ko-fi' })]);
      shop.parentNode.replaceChild(note, shop);
    } else if (shop && shop.tagName !== 'A' && ordered.length) {
      var link = el('a', { class: 'btn btn-gold', id: 'shop-link', href: safeUrl(site.kofi_shop_url) || 'https://ko-fi.com/langitmalamink/shop',
        target: '_blank', rel: 'noopener noreferrer' }, ['Visit the Ko-fi shop', el('span', { class: 'vh', text: ' (opens in a new tab)' })]);
      shop.parentNode.replaceChild(link, shop);
    }
    ordered.forEach(function (b, i) { grid.appendChild(card(b, i)); });
    if (!ordered.length) grid.appendChild(el('p', { class: 'oops', text: 'New books are on the way.' }));

    // filters
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.book'));
    var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
    var count = document.getElementById('count');
    var KEY = 'langitmalam_filter';
    function apply(f) {
      var n = 0;
      cards.forEach(function (c) { var s = f === 'all' || c.dataset.lang === f; c.hidden = !s; if (s) n++; });
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filter === f ? 'true' : 'false'); });
      count.textContent = n === 1 ? 'Showing 1 book' : 'Showing ' + n + ' books';
      try { localStorage.setItem(KEY, f); } catch (e) {}
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.dataset.filter); }); });
    var saved = 'all';
    try { saved = localStorage.getItem(KEY) || 'all'; } catch (e) {}
    if (saved === 'malay') saved = 'ms'; if (saved === 'english') saved = 'en';
    if (['all', 'ms', 'en'].indexOf(saved) < 0) saved = 'all';
    apply(saved);

    // echoes
    var ech = document.getElementById('echoes-list');
    ech.textContent = '';
    (site.echoes || []).forEach(function (e) {
      if (!e || !str(e.quote)) return;
      ech.appendChild(el('figure', { class: 'echo', lang: e.language === 'ms' ? 'ms' : 'en', style: 'margin:0' }, [
        el('blockquote', { text: '“' + str(e.quote) + '”' }),
        el('cite', { text: '— ' + (str(e.by) || 'Anonymous Reader') })
      ]));
    });
    document.getElementById('echoes').hidden = !ech.children.length;

    // feedback
    var form = safeUrl(site.feedback_form_url), fb = document.getElementById('feedback-links');
    fb.textContent = '';
    if (form) fb.appendChild(el('a', { class: 'btn btn-primary', href: form, target: '_blank', rel: 'noopener noreferrer' }, ['Leave a message', el('span', { class: 'vh', text: ' (opens in a new tab)' })]));
    var mail = str(site.contact_email);
    if (/^[^\s@]+@[^\s@]+$/.test(mail)) fb.appendChild(el('a', { class: 'btn btn-ghost', href: 'mailto:' + mail, text: 'Send an email' }));

    // about
    var about = document.getElementById('about-text');
    var ps = paras(site.about);
    if (ps.length) { about.textContent = ''; ps.forEach(function (p) { about.appendChild(el('p', { text: p })); }); }

    // jump to an anchor that only exists after rendering (e.g. index.html#gema-dosa)
    if (location.hash.length > 1) { var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
  }

  // ---------- book page ----------
  function bookPage(data) {
    var site = data.site, books = data.books;
    PRICE_NOTE = str(site.price_note);
    renderShared(site); renderNotices(site);
    var want = new URLSearchParams(location.search).get('b') || '';
    var b = books.filter(function (x) { return x.slug === want; })[0];
    var main = document.getElementById('detail');
    main.textContent = '';
    if (!b) {
      document.title = 'Book not found | ' + (str(site.site_title) || 'LANGITMALAM');
      main.appendChild(el('div', { class: 'oops', style: 'grid-column:1/-1' }, ['That book could not be found. ', el('a', { href: 'index.html#library', text: 'Back to the books' })]));
      return;
    }
    var l = langOf(b), L = LABELS[l];
    document.title = str(b.title) + ' — ' + str(b.pen_name) + ' | ' + (str(site.site_title) || 'LANGITMALAM');
    var md = document.querySelector('meta[name="description"]'); if (md && str(b.blurb)) md.setAttribute('content', str(b.blurb));
    main.appendChild(el('div', { class: 'cover' }, [coverImg(b, true)]));
    main.appendChild(el('div', { class: 'info', lang: l }, [
      tags(b),
      el('h1', { text: str(b.title) }),
      editionLine(b),
      el('p', { class: 'byline', text: L.by + ' ' + str(b.pen_name) }),
      str(b.genre) ? el('p', { class: 'genre', text: str(b.genre) }) : null,
      str(b.blurb) ? el('p', { class: 'blurb', text: str(b.blurb) }) : null,
      str(b.quote) ? el('blockquote', { class: 'hook' }, [el('p', { text: '“' + str(b.quote) + '”' })]) : null,
      priceBoth(b) ? el('p', { class: 'price', text: priceText(b, l) }) : null,
      priceBoth(b) ? priceNote() : null,
      actions(b, true),
      el('p', { class: 'why', text: isSoon(b)
        ? (l === 'ms'
          ? 'Sampel dibuka terus di sini, tanpa daftar akaun. Edisi istimewa akan datang di Ko-fi.'
          : 'The sample opens right here, no account needed. The special edition is coming soon on Ko-fi.')
        : (l === 'ms'
          ? 'Sampel dibuka terus di sini, tanpa daftar akaun. Buku penuh dijual di Ko-fi.'
          : 'The sample opens right here, no account needed. The full book is sold on Ko-fi.') })
    ]));
    // phones: keep the main buttons in reach at the bottom of the screen
    var main_btns = main.querySelectorAll('.actions .btn');
    if (main_btns.length) {
      var bar = el('div', { class: 'sticky-cta', lang: l });
      Array.prototype.forEach.call(main_btns, function (a) { if (!a.hasAttribute('download')) { var c = a.cloneNode(true); c.setAttribute('tabindex', '-1'); bar.appendChild(c); } });
      if (bar.children.length) { bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar); document.body.classList.add('has-cta'); }
    }
    var shelf = document.getElementById('shelf');
    var others = books.filter(function (x) { return x !== b; });
    others.sort(function (x, y) { return (langOf(y) === l) - (langOf(x) === l); });
    others.slice(0, 6).forEach(function (o) {
      shelf.appendChild(el('a', { href: bookHref(o), lang: langOf(o) }, [coverImg(o, false), tags(o), str(o.title)]));
    });
    document.getElementById('more').hidden = !shelf.children.length;
  }

  // ---------- Scroll reveal (once per element; off when reduced motion is on) ----------
  function reveals(root) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('reveal-ready');
    var items = [];
    function want(sel, stagger) {
      Array.prototype.forEach.call((root || document).querySelectorAll(sel), function (n, i) {
        if (n.classList.contains('reveal') || n.classList.contains('in')) return;
        n.classList.add('reveal');
        if (stagger) n.style.setProperty('--d', (i % 3) * 0.12 + 's');
        // already on screen at load: show right away (no fade on first paint)
        if (n.getBoundingClientRect().top < window.innerHeight * 0.92) n.classList.add('in');
        else items.push(n);
      });
    }
    want('.book', true);
    want('.section-head'); want('.filters'); want('.echo'); want('.panel-soft'); want('#about-text'); want('.shelf');
    if (!items.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }
  // shine layer on the ✦ dividers (decorative only)
  document.querySelectorAll('.orn').forEach(function (o) { if (!o.querySelector('.sheen')) o.appendChild(el('span', { class: 'sheen', 'aria-hidden': 'true' })); });

  // ---------- boot ----------
  var page = document.body.getAttribute('data-page');
  load().then(function (data) {
    if (page === 'home') home(data);
    else if (page === 'book') bookPage(data);
    reveals();
  }).catch(function (err) {
    fail(document.getElementById(page === 'book' ? 'detail' : 'books'), err);
  });
})();
