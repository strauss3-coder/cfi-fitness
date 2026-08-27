/**
 * cfi-render.js — every piece of markup on the website, in one place.
 *
 * These are pure functions: content in, HTML string out. Nothing here
 * touches the DOM, reads the network or holds state, which is what lets
 * the same code run in two places:
 *
 *   • In the browser, cfi-app.js calls them on load and again whenever
 *     live data arrives from the CMS, so an edit in the portal shows up
 *     on the next page load with no rebuild.
 *
 *   • In Node, tools/build.mjs calls the identical functions to bake the
 *     static .html files that ship. That is why the site is complete for a
 *     crawler and readable with JavaScript switched off, without the
 *     markup being written out twice and drifting apart.
 *
 * Rule for anything added here: read every string through ctx.text() or a
 * record field. No copy is written into this file. If a value can appear
 * on the site, the owner must be able to change it in the portal.
 */
(function (root) {
  'use strict';

  /* ==================================================================
     ICONS — one registry, referenced by name from content rows.
     ================================================================== */
  var s = function (paths, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
           'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
           (extra || '') + '>' + paths + '</svg>';
  };

  var ICON = {
    arrow:    s('<path d="M5 12h14M13 5l7 7-7 7"/>'),
    arrowUp:  s('<path d="M12 19V5M5 12l7-7 7 7"/>'),
    check:    s('<path d="M20 6L9 17l-5-5"/>'),
    checkCircle: s('<circle cx="12" cy="12" r="9.5"/><path d="M8 12.4l2.7 2.6L16 9.5"/>'),
    close:    s('<path d="M18 6L6 18M6 6l12 12"/>'),
    plus:     s('<path d="M12 5v14M5 12h14"/>'),
    minus:    s('<path d="M5 12h14"/>'),
    menu:     s('<path d="M3 12h18M3 6h18M3 18h18"/>'),
    chevronL: s('<path d="M15 18l-6-6 6-6"/>'),
    chevronR: s('<path d="M9 18l6-6-6-6"/>'),
    play:     s('<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor" stroke="none"/>'),
    phone:    s('<path d="M22 16.9v3a2 2 0 01-2.2 2 19.5 19.5 0 01-8.5-3 19.2 19.2 0 01-5.9-5.9 19.5 19.5 0 01-3-8.6A2 2 0 014.4 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.5 9.8a15.7 15.7 0 005.7 5.7l1.2-1.2a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>'),
    mail:     s('<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="M2.6 6l8.3 6a2 2 0 002.2 0l8.3-6"/>'),
    pin:      s('<path d="M20 10.5c0 6-8 11.5-8 11.5s-8-5.5-8-11.5a8 8 0 1116 0z"/><circle cx="12" cy="10.5" r="2.6"/>'),
    clock:    s('<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5.3l3.4 2"/>'),
    calendar: s('<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>'),
    users:    s('<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/>'),
    info:     s('<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4.5M12 8h.01"/>'),
    warn:     s('<path d="M10.3 3.9L2.1 18a2 2 0 001.7 3h16.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
    star:     '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.4l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.9l6.1-.9L12 3.4z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 10-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0022 12z"/></svg>',
    instagram: s('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/>'),
    tiktok:   '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 2h-3v13.2a2.6 2.6 0 11-2.2-2.6v-3a5.6 5.6 0 105.2 5.6V9.4a7 7 0 003.8 1.2v-3a4 4 0 01-3.8-4z"/></svg>',
    youtube:  s('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10.5 9.2l5 2.8-5 2.8z" fill="currentColor" stroke="none"/>'),
    google:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 01-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0012 22z"/><path fill="#FBBC05" d="M6.4 14a6 6 0 010-3.8V7.6H3.1a10 10 0 000 8.8L6.4 14z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 003.1 7.6l3.3 2.6C7.2 7.8 9.4 5.9 12 5.9z"/></svg>',

    /* content icons, referenced by name from page_sections rows */
    whistle:  s('<circle cx="7.6" cy="13" r="5.2"/><circle cx="7.6" cy="13" r="1.6"/><path d="M12.6 11.4H21a1 1 0 011 1v.7a4.8 4.8 0 01-4.8 4.8h-2.5"/><path d="M11.4 8.4L13 5"/>'),
    scale:    s('<path d="M12 3v18M7 6h10"/><path d="M4 12l3-6 3 6a3 3 0 01-6 0z"/><path d="M14 15l3-6 3 6a3 3 0 01-6 0z"/>'),
    infinity: s('<path d="M12 12C10.4 8 3.5 8 3.5 12S10.4 16 12 12 20.5 8 20.5 12 13.6 16 12 12Z"/>'),
    flame:    s('<path d="M12 22a6 6 0 006-6c0-4-4-5-4-9 0 0-3 1.5-3 5 0 1.5-1.5 2-1.5.5C9.5 10 8 11.5 8 14a4 4 0 004 8z"/>'),
    heart:    s('<path d="M20.8 5.6a5 5 0 00-7.1 0L12 7.3l-1.7-1.7a5 5 0 00-7.1 7.1l1.7 1.7L12 21.5l7.1-7.1 1.7-1.7a5 5 0 000-7.1z"/>'),
    trophy:   s('<path d="M8 21h8M12 17v4M6 4h12v5a6 6 0 01-12 0V4z"/><path d="M6 6H4a2 2 0 000 4h2M18 6h2a2 2 0 010 4h-2"/>'),
    flag:     s('<path d="M5 22V4M5 4h11l-2 4 2 4H5"/>'),
    seed:     s('<path d="M12 22V11"/><path d="M12 11C12 6 8 3 4 3c0 5 3 8 8 8z"/><path d="M12 14c0-4 3-7 8-7 0 4-3 7-8 7z"/>'),
    card:     s('<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>'),
    chat:     s('<path d="M21 11.5a8.4 8.4 0 01-9 8.5 9 9 0 01-4-1L3 20l1.1-4.3A8.5 8.5 0 1121 11.5z"/>'),
    clipboard:s('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3a1 1 0 011-1h4a1 1 0 011 1v1"/><path d="M9 11h6M9 15h4"/>'),
    target:   s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>'),
    rig:      s('<path d="M4 21V3M20 21V3M2.5 3h19M4 8.4h16"/><path d="M9 8.4v3M15 8.4v3"/><circle cx="9" cy="13.2" r="1.7"/><circle cx="15" cy="13.2" r="1.7"/>'),
    barbell:  s('<path d="M2 12h2M20 12h2M6 8v8M18 8v8M9 10v4M15 10v4M9 12h6"/>'),
    bike:     s('<circle cx="6" cy="17" r="3.4"/><circle cx="18" cy="17" r="3.4"/><path d="M6 17l4-8h5l3 8M10 9l-1-3h3"/>'),
    kettlebell: s('<path d="M9 7a3 3 0 016 0"/><path d="M8.6 7h6.8c1.6 1.4 2.6 3.4 2.6 5.6a5.6 5.6 0 01-12 0c0-2.2 1-4.2 2.6-5.6z"/>'),
    board:    s('<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v4M8 21h8M6 8h8M6 12h5"/>'),
    dumbbell: s('<path d="M6 6v12M3 9v6M18 6v12M21 9v6M6 12h12"/>')
  };

  /* ==================================================================
     HELPERS
     ================================================================== */

  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  };

  /* Digits only, 0XX becomes 27XX. For tel: and wa.me links. */
  var digits = function (v) { return String(v || '').replace(/[^0-9]/g, '').replace(/^0/, '27'); };

  var money = function (v, prefix) {
    var num = Number(v) || 0;
    return (prefix === false ? '' : 'R') + num.toLocaleString('en-ZA', { maximumFractionDigits: 0 });
  };

  /* 24-hour "17:30" as it should read on the page. */
  var clock = function (t) {
    if (!t) return '';
    var parts = String(t).split(':');
    var h = Number(parts[0]);
    if (isNaN(h)) return esc(t);
    var m = parts[1] || '00';
    var suffix = h < 12 ? 'am' : 'pm';
    var display = h % 12 === 0 ? 12 : h % 12;
    return display + (m === '00' ? '' : ':' + m) + suffix;
  };

  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  var longDate = function (v) {
    if (!v) return '';
    var d = new Date(v);
    if (isNaN(d.getTime())) return esc(v);
    return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  /* Light markup for CMS body fields: blank-line paragraphs, ## headings,
     - list items and **bold**. Everything is escaped first, so a paragraph
     from the portal can never inject markup into the page. */
  function richText(value) {
    var raw = String(value || '').trim();
    if (!raw) return '';
    var blocks = raw.split(/\n\s*\n/);
    var html = '';
    blocks.forEach(function (block) {
      var lines = block.split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return;
      if (/^##\s+/.test(lines[0]) && lines.length === 1) {
        html += '<h2>' + inline(lines[0].replace(/^##\s+/, '')) + '</h2>';
        return;
      }
      if (/^###\s+/.test(lines[0]) && lines.length === 1) {
        html += '<h3>' + inline(lines[0].replace(/^###\s+/, '')) + '</h3>';
        return;
      }
      if (lines.every(function (l) { return /^[-•]\s+/.test(l); })) {
        html += '<ul>' + lines.map(function (l) {
          return '<li>' + inline(l.replace(/^[-•]\s+/, '')) + '</li>';
        }).join('') + '</ul>';
        return;
      }
      if (lines.every(function (l) { return /^\d+[.)]\s+/.test(l); })) {
        html += '<ol>' + lines.map(function (l) {
          return '<li>' + inline(l.replace(/^\d+[.)]\s+/, '')) + '</li>';
        }).join('') + '</ol>';
        return;
      }
      html += '<p>' + lines.map(inline).join('<br>') + '</p>';
    });
    return html;
  }

  function inline(text) {
    return esc(text)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  }

  /* A heading the owner has broken across lines keeps those breaks. */
  var lines = function (v) {
    return String(v || '').split(/\r?\n/).map(esc).join('<br>');
  };

  /* Media paths in content are relative to the site root. Uploads from the
     portal arrive absolute and pass straight through. */
  var media = function (url) {
    if (!url) return '';
    return /^(https?:|data:|blob:|\/\/)/i.test(url) ? url : url;
  };

  var stars = function (n) {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<span class="' + (i <= Number(n) ? '' : 'off') + '">' + ICON.star + '</span>';
    }
    return '<span class="stars" aria-label="' + Number(n) + ' out of 5">' + out + '</span>';
  };

  var levelDots = function (label) {
    var map = { 'Beginner friendly': 1, 'Youth': 1, 'All levels': 2, 'Everyone': 1, 'Intermediate': 3, 'Advanced': 4 };
    var n = map[label] || 2;
    var out = '';
    for (var i = 1; i <= 4; i++) out += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return '<span class="level">' + out + '<span>' + esc(label || '') + '</span></span>';
  };

  /* Buttons. A link that is blank falls back to the contact page rather
     than rendering an anchor that goes nowhere. */
  function button(btn, cls, icon, fallbackLink) {
    if (!btn || !btn.text) return '';
    var href = btn.link || fallbackLink || 'contact.html';
    var external = /^(https?:|tel:|mailto:)/i.test(href);
    return '<a class="btn ' + cls + '" href="' + esc(href) + '"' +
      (external ? ' target="_blank" rel="noopener"' : '') + '>' +
      esc(btn.text) + (icon ? icon : '') + '</a>';
  }

  function sectionHead(v, center) {
    if (!v) return '';
    if (!v.title && !v.eyebrow && !v.intro) return '';
    return '<div class="sec-head' + (center ? ' center' : '') + ' reveal">' +
      (v.eyebrow ? '<p class="eyebrow">' + esc(v.eyebrow) + '</p>' : '') +
      (v.title ? '<h2 class="sec-title">' + lines(v.title) + '</h2>' : '') +
      (v.intro ? '<p class="sec-intro">' + esc(v.intro) + '</p>' : '') +
      '</div>';
  }

  function emptyState(icon, title, text) {
    return '<div class="empty">' + (ICON[icon] || ICON.calendar) +
      '<b>' + esc(title) + '</b><p>' + esc(text) + '</p></div>';
  }

  function ctaBand(cta, ctx) {
    if (!cta || !cta.title) return '';
    var primary = cta.primary || {};
    /* An empty link on the primary button means "use WhatsApp", which is
       the one destination that is assembled rather than stored. */
    var link = primary.link || ctx.waLink();
    return '<section class="section"><div class="wrap"><div class="cta-band reveal">' +
      (cta.image ? '<div class="bg" style="background-image:url(' + esc(media(cta.image)) + ')"></div>' : '') +
      '<div class="cta-inner">' +
        '<h2>' + lines(cta.title) + '</h2>' +
        (cta.body ? '<p>' + esc(cta.body) + '</p>' : '') +
        '<div class="row">' +
          button({ text: primary.text, link: link }, 'btn-primary', ICON.arrow) +
          button(cta.secondary, 'btn-ghost') +
        '</div>' +
      '</div></div></div></section>';
  }

  function pageHero(hero, crumbs) {
    if (!hero) return '';
    return '<section class="page-hero">' +
      (hero.image ? '<div class="bg" style="background-image:url(' + esc(media(hero.image)) + ')"></div>' : '') +
      '<div class="wrap">' +
        (crumbs || '') +
        '<h1>' + lines(hero.title) + '</h1>' +
        (hero.intro ? '<p>' + esc(hero.intro) + '</p>' : '') +
      '</div></section>';
  }

  function crumbTrail(page, label) {
    return '<nav class="crumbs" aria-label="Breadcrumb">' +
      '<a href="index.html">Home</a><span>/</span><span>' + esc(label) + '</span></nav>';
  }

  root.CFIRender = {
    ICON: ICON,
    esc: esc, digits: digits, money: money, clock: clock, DAYS: DAYS,
    longDate: longDate, richText: richText, lines: lines, media: media,
    stars: stars, levelDots: levelDots, button: button,
    sectionHead: sectionHead, emptyState: emptyState, ctaBand: ctaBand,
    pageHero: pageHero, crumbTrail: crumbTrail
  };

})(typeof window !== 'undefined' ? window : globalThis);

/* ======================================================================
   CONTEXT + SHELL
   ctx wraps the content store so a renderer never reaches into it
   directly, and so the same renderer works against the browser's live
   store and against the build tool's seed object.
   ====================================================================== */
(function (root) {
  'use strict';
  var R = root.CFIRender;
  var esc = R.esc, ICON = R.ICON, media = R.media, digits = R.digits;

  /**
   * @param {Object} store  { settings:{…}, collections:{…} }
   * @param {String} page   filename without extension, e.g. 'memberships'
   */
  R.context = function (store, page) {
    var settings = store.settings || {};
    var collections = store.collections || {};

    var ctx = {
      page: page,
      settings: settings,
      business: settings.business || {},
      contact: settings.contact || {},
      hours: settings.hours || [],
      social: settings.social || {},
      appearance: settings.appearance || {},
      footer: settings.footer || {},
      nav: settings.nav || [],
      integrations: settings.integrations || {},

      list: function (key) { return collections[key] || []; },

      find: function (key, id) {
        var rows = ctx.list(key);
        for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return rows[i];
        return null;
      },

      /* Rows of one page_sections group, in order. */
      section: function (p, sec) {
        return ctx.list('pageSections').filter(function (r) {
          return r.page === p && r.section === sec;
        }).sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); });
      },

      /* Dotted read out of settings with a fallback. */
      text: function (path, fallback) {
        var parts = String(path).split('.');
        var node = settings;
        for (var i = 0; i < parts.length; i++) {
          if (node == null || typeof node !== 'object') return fallback === undefined ? '' : fallback;
          node = node[parts[i]];
        }
        if (node === null || node === undefined || node === '') return fallback === undefined ? '' : fallback;
        return node;
      },

      /* This page's copy block, e.g. pages.memberships */
      copy: function (key) { return (settings.pages || {})[key || page] || {}; },

      seo: function () {
        var rows = collections.seo || [];
        for (var i = 0; i < rows.length; i++) if (rows[i].page === page) return rows[i];
        return {};
      },

      /* Assembled destinations. Stored values win; these are the fallback. */
      telLink: function () {
        var p = ctx.contact.phone;
        return p ? 'tel:+' + digits(p) : '';
      },
      waLink: function (message) {
        var n = digits(ctx.contact.whatsapp || ctx.contact.phone);
        if (!n) return 'contact.html';
        var text = message || ('Hi ' + (ctx.business.name || 'there') + ', I would like to know more about training with you.');
        return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
      },
      mailLink: function () { return ctx.contact.email ? 'mailto:' + ctx.contact.email : ''; },

      addressLines: function () {
        var c = ctx.contact;
        return [c.addressLine1, c.addressLine2,
                [c.city, c.postalCode].filter(Boolean).join(', '),
                c.province, c.country].filter(Boolean);
      },
      addressOneLine: function () { return ctx.addressLines().join(', '); },

      /* Social links the owner has actually filled in. */
      socialLinks: function () {
        var order = ['facebook', 'instagram', 'tiktok', 'youtube'];
        var labels = { facebook:'Facebook', instagram:'Instagram', tiktok:'TikTok', youtube:'YouTube' };
        return order.filter(function (k) { return ctx.social[k]; })
                    .map(function (k) { return { key:k, url:ctx.social[k], label:labels[k] }; });
      },

      /* The banner shown at the top of every page, when one is running. */
      announcement: function () {
        var rows = ctx.list('announcements');
        return rows.length ? rows[0] : null;
      },

      classesById: function () {
        var map = {};
        ctx.list('classes').forEach(function (c) { map[c.id] = c; });
        return map;
      },
      coachesById: function () {
        var map = {};
        ctx.list('coaches').forEach(function (c) { map[c.id] = c; });
        return map;
      }
    };
    return ctx;
  };

  /* ---- <head> ---------------------------------------------------------- */
  R.head = function (ctx) {
    var seo = ctx.seo();
    var d = ctx.settings.seoDefaults || {};
    var b = ctx.business;
    var title = seo.title || (d.titleTemplate || '%s').replace('%s', b.name || '');
    var desc = seo.description || d.description || '';
    var ogImage = seo.og_image || d.ogImage || '';
    var site = String(b.website || '').replace(/\/+$/, '');
    var url = site + '/' + (ctx.page === 'index' ? '' : ctx.page + '.html');
    var canonical = seo.canonical || url;

    return {
      title: title,
      tags: [
        '<meta name="description" content="' + esc(desc) + '">',
        seo.keywords ? '<meta name="keywords" content="' + esc(seo.keywords) + '">' : '',
        '<meta name="robots" content="' + esc(seo.robots || d.robots || 'index, follow') + '">',
        '<link rel="canonical" href="' + esc(canonical) + '">',
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="' + esc(d.siteName || b.name || '') + '">',
        '<meta property="og:locale" content="' + esc(d.locale || 'en_ZA') + '">',
        '<meta property="og:title" content="' + esc(seo.og_title || title) + '">',
        '<meta property="og:description" content="' + esc(seo.og_description || desc) + '">',
        '<meta property="og:url" content="' + esc(url) + '">',
        ogImage ? '<meta property="og:image" content="' + esc(/^https?:/.test(ogImage) ? ogImage : site + '/' + ogImage) + '">' : '',
        '<meta name="twitter:card" content="summary_large_image">',
        d.twitterHandle ? '<meta name="twitter:site" content="' + esc(d.twitterHandle) + '">' : '',
        '<meta name="twitter:title" content="' + esc(seo.og_title || title) + '">',
        '<meta name="twitter:description" content="' + esc(seo.og_description || desc) + '">',
        ogImage ? '<meta name="twitter:image" content="' + esc(/^https?:/.test(ogImage) ? ogImage : site + '/' + ogImage) + '">' : '',
        '<meta name="theme-color" content="#06070b">'
      ].filter(Boolean).join('\n  ')
    };
  };

  /* ---- structured data -------------------------------------------------- */
  R.jsonLd = function (ctx) {
    var b = ctx.business, c = ctx.contact;
    var site = String(b.website || '').replace(/\/+$/, '');

    var openingHours = (ctx.hours || []).filter(function (h) { return !h.closed && h.open; })
      .map(function (h) {
        return {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: 'https://schema.org/' + h.day,
          opens: h.open, closes: h.close
        };
      });

    var gym = {
      '@context': 'https://schema.org',
      '@type': 'ExerciseGym',
      '@id': site + '/#gym',
      name: b.name,
      alternateName: b.legalName || undefined,
      description: b.description,
      url: site || undefined,
      telephone: c.phone || undefined,
      email: c.email || undefined,
      foundingDate: b.established || undefined,
      slogan: b.tagline || undefined,
      image: site ? site + '/assets/images/hero/hero-pull-up.jpg' : undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: [c.addressLine1, c.addressLine2].filter(Boolean).join(', '),
        addressLocality: c.city, addressRegion: c.province,
        postalCode: c.postalCode, addressCountry: 'ZA'
      },
      openingHoursSpecification: openingHours.length ? openingHours : undefined,
      sameAs: ctx.socialLinks().map(function (s) { return s.url; }),
      priceRange: 'R300 - R1400'
    };

    if (c.googleRating && c.googleReviewCount) {
      gym.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: String(c.googleRating),
        reviewCount: String(c.googleReviewCount)
      };
    }

    var blocks = [gym];

    if (ctx.page === 'faq') {
      var faqs = ctx.list('faqs');
      if (faqs.length) blocks.push({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: faqs.map(function (f) {
          return {
            '@type': 'Question', name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer }
          };
        })
      });
    }

    if (ctx.page === 'events') {
      ctx.list('events').filter(function (e) { return e.status === 'upcoming'; })
        .forEach(function (e) {
          blocks.push({
            '@context': 'https://schema.org', '@type': 'Event',
            name: e.title, description: e.description,
            startDate: e.starts_at || undefined,
            eventStatus: 'https://schema.org/EventScheduled',
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            location: { '@type': 'Place', name: b.name, address: ctx.addressOneLine() },
            image: e.image && site ? site + '/' + e.image : undefined,
            organizer: { '@type': 'Organization', name: b.name, url: site || undefined }
          });
        });
    }

    /* JSON inside a script block: the only sequence that can break out is
       "</", so it is the only one escaped. */
    return blocks.map(function (block) {
      return '<script type="application/ld+json">' +
        JSON.stringify(block).replace(/<\//g, '<\\/') + '</' + 'script>';
    }).join('\n');
  };

  /* ---- announcement banner --------------------------------------------- */
  R.banner = function (ctx) {
    var a = ctx.announcement();
    if (!a || !a.title) return '';
    return '<div class="banner" role="status">' +
      '<div class="wrap banner-in">' +
        '<b>' + esc(a.title) + '</b>' +
        (a.body ? '<span>' + esc(a.body) + '</span>' : '') +
        (a.link && a.link_text
          ? '<a href="' + esc(a.link) + '">' + esc(a.link_text) + ICON.arrow + '</a>' : '') +
      '</div></div>';
  };

  /* ---- navigation ------------------------------------------------------
     Twelve pages will not fit across a top bar and stay readable, so the
     nav array carries a `group` on every item: `main` sits in the bar,
     `more` collapses into one dropdown, `drawer` appears only on mobile.
     The owner moves a page between the two by changing that one value.
     --------------------------------------------------------------------- */
  R.nav = function (ctx) {
    var b = ctx.business;
    var items = ctx.nav.length ? ctx.nav : [];
    var here = ctx.page + '.html';
    var isHere = function (item) {
      return item.link === here || (ctx.page === 'index' && item.link === 'index.html');
    };

    var main = items.filter(function (i) { return (i.group || 'main') === 'main'; });
    var more = items.filter(function (i) { return i.group === 'more'; });
    /* If the current page lives in the dropdown, the dropdown itself is
       marked current — otherwise nothing in the bar is highlighted and the
       visitor loses their place. */
    var moreCurrent = more.some(isHere);

    var barItem = function (item) {
      return '<li><a href="' + esc(item.link) + '"' + (isHere(item) ? ' aria-current="page"' : '') +
        '>' + esc(item.text) + '</a></li>';
    };

    var dropdown = more.length
      ? '<li class="has-more">' +
          '<button type="button" class="more-btn' + (moreCurrent ? ' on' : '') + '" ' +
            'id="navMore" aria-expanded="false" aria-haspopup="true" aria-controls="navMoreMenu">' +
            'More' + ICON.chevronR + '</button>' +
          '<ul class="more-menu" id="navMoreMenu" aria-labelledby="navMore">' +
            more.map(function (item) {
              return '<li><a href="' + esc(item.link) + '"' + (isHere(item) ? ' aria-current="page"' : '') +
                '>' + esc(item.text) + '</a></li>';
            }).join('') +
          '</ul>' +
        '</li>'
      : '';

    var brand = '<a class="brand" href="index.html" aria-label="' + esc(b.name || 'Home') + ' home">' +
      (b.logo ? '<img src="' + esc(media(b.logo)) + '" alt="" width="42" height="42">' : '') +
      '<span class="brand-txt"><b>' + esc(b.shortName || b.name || '') + '</b>' +
      (b.name ? '<span>' + esc(b.name) + '</span>' : '') + '</span></a>';

    return '<header class="nav" id="siteNav"><div class="wrap nav-in">' +
        brand +
        '<nav aria-label="Main"><ul class="nav-links">' +
          main.map(barItem).join('') + dropdown +
        '</ul></nav>' +
        '<div class="nav-cta">' +
          '<a class="btn btn-primary btn-sm btn-desktop" href="contact.html">Book a class</a>' +
          '<button class="burger" id="navBurger" aria-label="Open menu" aria-expanded="false" aria-controls="navDrawer">' +
            ICON.menu + '</button>' +
        '</div>' +
      '</div></header>' +
      '<div class="drawer" id="navDrawer" hidden><div class="wrap">' +
        '<ul>' + items.map(function (item) {
          return '<li><a href="' + esc(item.link) + '"' + (isHere(item) ? ' aria-current="page"' : '') +
            '>' + esc(item.text) + ICON.arrow + '</a></li>';
        }).join('') + '</ul>' +
        '<div class="drawer-foot">' +
          '<a class="btn btn-primary btn-block" href="contact.html">Book a class</a>' +
          (ctx.contact.phone ? '<a class="btn btn-ghost btn-block" href="' + esc(ctx.telLink()) + '">' +
            ICON.phone + esc(ctx.contact.phone) + '</a>' : '') +
        '</div>' +
      '</div></div>';
  };

  /* ---- footer ---------------------------------------------------------- */
  R.footer = function (ctx) {
    var b = ctx.business, c = ctx.contact, f = ctx.footer;
    var year = new Date().getFullYear();

    var quick = ctx.nav.filter(function (i) { return (i.group || 'main') === 'main'; });
    var train = ctx.nav.filter(function (i) { return i.group === 'more'; });

    var hoursRows = (ctx.hours || []).map(function (h) {
      return '<div><span>' + esc(h.day) + '</span><b>' +
        (h.closed ? 'Closed' : esc(h.open) + ' – ' + esc(h.close)) + '</b></div>';
    }).join('');

    var socials = ctx.socialLinks().map(function (s) {
      return '<a class="social" href="' + esc(s.url) + '" target="_blank" rel="noopener" aria-label="' +
        esc(b.name + ' on ' + s.label) + '">' + (ICON[s.key] || ICON.arrow) + '</a>';
    }).join('');

    var legal = (f.legal || []).map(function (l) {
      return '<a href="' + esc(l.link) + '">' + esc(l.text) + '</a>';
    }).join('');

    return '<footer class="foot"><div class="wrap">' +
      '<div class="foot-grid">' +

        '<div class="foot-brand">' +
          '<a class="brand" href="index.html">' +
            (b.logo ? '<img src="' + esc(media(b.logo)) + '" alt="" width="40" height="40">' : '') +
            '<span class="brand-txt"><b>' + esc(b.shortName || b.name) + '</b>' +
            '<span>' + esc(b.name) + '</span></span></a>' +
          (f.about ? '<p>' + esc(f.about) + '</p>' : '') +
          (socials ? '<div class="socials mt-s">' + socials + '</div>' : '') +
        '</div>' +

        '<div><h4>' + esc(f.quickLinksTitle || 'Explore') + '</h4><ul>' +
          quick.map(function (i) {
            return '<li><a href="' + esc(i.link) + '">' + esc(i.text) + '</a></li>';
          }).join('') + '</ul></div>' +

        '<div><h4>' + esc(f.trainTitle || 'Train with us') + '</h4><ul>' +
          train.map(function (i) {
            return '<li><a href="' + esc(i.link) + '">' + esc(i.text) + '</a></li>';
          }).join('') + '</ul></div>' +

        '<div>' +
          '<h4>' + esc(f.contactTitle || 'Find us') + '</h4>' +
          '<address>' +
            (c.phone ? '<a href="' + esc(ctx.telLink()) + '">' + esc(c.phone) +
              (c.phoneLabel ? ' · ' + esc(c.phoneLabel) : '') + '</a>' : '') +
            (c.email ? '<a href="' + esc(ctx.mailLink()) + '">' + esc(c.email) + '</a>' : '') +
            (ctx.addressLines().length
              ? '<a href="' + esc(c.mapLink || '#') + '" target="_blank" rel="noopener">' +
                ctx.addressLines().map(esc).join('<br>') + '</a>' : '') +
          '</address>' +
          (hoursRows ? '<h4 class="mt-m">' + esc(f.hoursTitle || 'Trading hours') + '</h4>' +
            '<div class="foot-hours">' + hoursRows + '</div>' : '') +
        '</div>' +

      '</div>' +
      '<div class="foot-bar">' +
        '<span>© ' + year + ' ' + esc(f.copyright || b.name || '') + '</span>' +
        '<nav aria-label="Legal">' + legal + '</nav>' +
      '</div>' +
    '</div></footer>' +
    (ctx.appearance.showWhatsAppButton !== false && (c.whatsapp || c.phone)
      ? '<a class="wa-float" id="waFloat" href="' + esc(ctx.waLink()) + '" target="_blank" rel="noopener" ' +
        'aria-label="Message us on WhatsApp">' + ICON.whatsapp + '</a>' : '');
  };

})(typeof window !== 'undefined' ? window : globalThis);

/* ======================================================================
   SHARED CARDS
   ====================================================================== */
(function (root) {
  'use strict';
  var R = root.CFIRender;
  var esc = R.esc, ICON = R.ICON, media = R.media, money = R.money, clock = R.clock;

  R.cards = {

    classCard: function (c, ctx, i) {
      var coach = c.coach_id ? ctx.find('coaches', c.coach_id) : null;
      var link = c.booking_link || ('contact.html?interest=' + encodeURIComponent(c.name));
      return '<article class="card reveal' + (c.featured ? ' is-featured' : '') + '"' +
          ' data-class-id="' + esc(c.id) + '" data-category="' + esc(c.category) + '"' +
          (i != null ? ' style="--i:' + i + '"' : '') + '>' +
        '<div class="card-media">' +
          (c.image ? '<img src="' + esc(media(c.image)) + '" alt="' + esc(c.name) + ' class at ' +
            esc(ctx.business.name) + '" loading="lazy" decoding="async">' : '') +
          '<div class="card-tags">' +
            (c.category ? '<span class="chip chip-blue">' + esc(c.category) + '</span>' : '') +
            (c.featured ? '<span class="chip">Popular</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + esc(c.name) + '</h3>' +
          '<p>' + esc(c.description) + '</p>' +
          '<div class="card-meta">' +
            (c.duration_min ? '<span>' + ICON.clock + esc(c.duration_min) + ' min</span>' : '') +
            (c.max_members ? '<span>' + ICON.users + 'Max ' + esc(c.max_members) + '</span>' : '') +
            (coach ? '<span>' + ICON.whistle + esc(coach.name) + '</span>' : '') +
          '</div>' +
          (c.difficulty ? '<div class="mt-s">' + R.levelDots(c.difficulty) + '</div>' : '') +
        '</div>' +
        '<div class="card-foot">' +
          '<a class="btn btn-ghost btn-sm" href="' + esc(link) + '">Book this class' + ICON.arrow + '</a>' +
        '</div>' +
      '</article>';
    },

    classDetail: function (c, ctx) {
      var coach = c.coach_id ? ctx.find('coaches', c.coach_id) : null;
      var slots = ctx.list('timetable').filter(function (t) { return t.class_id === c.id; });
      var byDay = {};
      slots.forEach(function (t) { (byDay[t.day] = byDay[t.day] || []).push(t); });
      var link = c.booking_link || ('contact.html?interest=' + encodeURIComponent(c.name));

      var times = Object.keys(byDay).sort().map(function (d) {
        return '<div class="hours-row"><span>' + esc(R.DAYS[d]) + '</span><b>' +
          byDay[d].map(function (t) { return clock(t.start_time); }).join(' · ') + '</b></div>';
      }).join('');

      return '<article class="split reveal" id="' + esc(c.slug || c.id) + '">' +
        '<div class="split-media">' +
          (c.video
            ? '<video src="' + esc(media(c.video)) + '" poster="' + esc(media(c.image)) + '" controls playsinline preload="none"></video>'
            : c.image ? '<img src="' + esc(media(c.image)) + '" alt="' + esc(c.name) + ' class in progress" loading="lazy" decoding="async">' : '') +
          (c.duration_min ? '<div class="split-badge"><b>' + esc(c.duration_min) + '</b><span>minutes</span></div>' : '') +
        '</div>' +
        '<div>' +
          '<p class="eyebrow">' + esc(c.category || 'Class') + '</p>' +
          '<h2 class="sec-title">' + esc(c.name) + '</h2>' +
          '<p class="sec-intro">' + esc(c.description) + '</p>' +
          '<div class="row mt-m">' +
            R.levelDots(c.difficulty) +
            (c.max_members ? '<span class="chip">' + ICON.users + 'Max ' + esc(c.max_members) + '</span>' : '') +
            (coach ? '<span class="chip">' + ICON.whistle + esc(coach.name) + '</span>' : '') +
          '</div>' +
          ((c.benefits || []).length
            ? '<ul class="mt-m" style="list-style:none;padding:0;display:grid;gap:10px">' +
              c.benefits.map(function (bft) {
                return '<li style="display:flex;gap:10px;align-items:flex-start;color:var(--text-2);font-size:14.5px">' +
                  '<span style="color:var(--blue-bright);width:17px;flex-shrink:0;margin-top:2px">' + ICON.check + '</span>' +
                  esc(bft) + '</li>';
              }).join('') + '</ul>' : '') +
          (times ? '<div class="mt-m"><h3 style="font-family:var(--font-head);font-size:1rem;text-transform:uppercase;letter-spacing:.1em;color:var(--text-3);margin-bottom:10px">When it runs</h3>' +
            '<div class="hours-list">' + times + '</div></div>' : '') +
          '<div class="row mt-m">' +
            '<a class="btn btn-primary" href="' + esc(link) + '">Book ' + esc(c.name) + ICON.arrow + '</a>' +
            '<a class="btn btn-outline" href="timetable.html">See all times</a>' +
          '</div>' +
        '</div>' +
      '</article>';
    },

    coachCard: function (c) {
      return '<article class="coach reveal">' +
        '<div class="coach-photo">' +
          (c.photo ? '<img src="' + esc(media(c.photo)) + '" alt="' + esc(c.name) +
            (c.role ? ', ' + esc(c.role) : '') + '" loading="lazy" decoding="async">' : '') +
        '</div>' +
        '<div class="coach-body">' +
          '<b>' + esc(c.name) + '</b>' +
          (c.role ? '<span class="coach-role">' + esc(c.role) + '</span>' : '') +
          (c.bio ? '<p>' + esc(c.bio) + '</p>' : '') +
          ((c.specialties || []).length
            ? '<div class="coach-certs">' + c.specialties.map(function (t) {
                return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          ((c.certifications || []).length
            ? '<div class="coach-certs">' + c.certifications.map(function (t) {
                return '<span class="chip chip-blue">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        '</div>' +
      '</article>';
    },

    eventCard: function (e, ctx) {
      var past = e.status === 'past';
      var when = e.date_text || R.longDate(e.starts_at);
      var link = e.booking_link || ('contact.html?interest=' + encodeURIComponent(e.title));
      return '<article class="card reveal' + (e.featured && !past ? ' is-featured' : '') + '">' +
        '<div class="card-media">' +
          (e.image ? '<img src="' + esc(media(e.image)) + '" alt="' + esc(e.title) +
            ' at ' + esc(ctx.business.name) + '" loading="lazy" decoding="async">' : '') +
          '<div class="card-tags">' +
            (e.category ? '<span class="chip ' + (past ? '' : 'chip-blue') + '">' + esc(e.category) + '</span>' : '') +
            (e.status === 'cancelled' ? '<span class="chip chip-dan">Cancelled</span>' : '') +
            (past ? '<span class="chip">Archive</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + esc(e.title) + '</h3>' +
          '<p>' + esc(e.description) + '</p>' +
          '<div class="card-meta">' +
            (when ? '<span>' + ICON.calendar + esc(when) + '</span>' : '') +
            (e.time_text ? '<span>' + ICON.clock + esc(e.time_text) + '</span>' : '') +
            (e.location ? '<span>' + ICON.pin + esc(e.location) + '</span>' : '') +
            (Number(e.max_attendees) ? '<span>' + ICON.users + esc(e.max_attendees) + ' places</span>' : '') +
            (Number(e.price) ? '<span>' + ICON.card + money(e.price) + '</span>'
                             : (past ? '' : '<span>' + ICON.card + 'Free</span>')) +
          '</div>' +
        '</div>' +
        (past ? '' :
          '<div class="card-foot"><a class="btn btn-ghost btn-sm" href="' + esc(link) + '">' +
            (e.booking_link ? 'Book your place' : 'Register interest') + ICON.arrow + '</a></div>') +
      '</article>';
    },

    /* One event on its own in a three-column grid reads like a mistake.
       When a section has a single item this wide card is used instead. */
    featureEvent: function (e, ctx) {
      var past = e.status === 'past';
      var when = e.date_text || R.longDate(e.starts_at);
      var link = e.booking_link || ('contact.html?interest=' + encodeURIComponent(e.title));
      return '<article class="feature-card reveal' + (e.featured && !past ? ' is-featured' : '') + '">' +
        '<div class="feature-media">' +
          (e.image ? '<img src="' + esc(media(e.image)) + '" alt="' + esc(e.title) + '" loading="lazy" decoding="async">' : '') +
          '<div class="feature-tags">' +
            (e.category ? '<span class="chip chip-blue">' + esc(e.category) + '</span>' : '') +
            (past ? '<span class="chip">Archive</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="feature-body">' +
          '<h3>' + esc(e.title) + '</h3>' +
          '<p>' + esc(e.description) + '</p>' +
          '<div class="card-meta">' +
            (when ? '<span>' + ICON.calendar + esc(when) + '</span>' : '') +
            (e.time_text ? '<span>' + ICON.clock + esc(e.time_text) + '</span>' : '') +
            (e.location ? '<span>' + ICON.pin + esc(e.location) + '</span>' : '') +
            (Number(e.max_attendees) ? '<span>' + ICON.users + esc(e.max_attendees) + ' places</span>' : '') +
            (Number(e.price) ? '<span>' + ICON.card + money(e.price) + '</span>'
                             : (past ? '' : '<span>' + ICON.card + 'Free</span>')) +
          '</div>' +
          (past ? '' : '<div class="row mt-m">' +
            '<a class="btn btn-primary" href="' + esc(link) + '">' +
              (e.booking_link ? 'Book your place' : 'Register interest') + ICON.arrow + '</a>' +
            '<a class="btn btn-ghost" href="events.html">All events</a></div>') +
        '</div>' +
      '</article>';
    },

    planCard: function (m, ctx) {
      var tiers = (m.tiers || []).length
        ? '<div class="plan-tiers">' + m.tiers.map(function (t) {
            return '<div class="plan-tier"><span>' + esc(t.label) + '</span><b>' +
              money(t.price) + '<span style="color:var(--text-3);font-weight:400"> ' +
              esc(t.note || '') + '</span></b></div>';
          }).join('') + '</div>' : '';

      /* The photograph is optional: a package without one keeps the card
         it always had, so the grid never looks half-finished while the
         owner is still choosing pictures. alt is empty on purpose - the
         package name below it is the real label, and a screen reader
         reading "the main training floor" before the price would only
         get in the way. */
      var photo = m.image
        ? '<div class="plan-media"><img src="' + esc(media(m.image)) +
          '" alt="" loading="lazy"></div>'
        : '';

      return '<article class="plan reveal' + (m.featured ? ' is-featured' : '') +
        (m.image ? ' has-media' : '') + '">' +
        (m.featured ? '<span class="plan-flag">Most popular</span>' : '') +
        photo +
        '<h3>' + esc(m.name) + '</h3>' +
        (m.tagline ? '<p class="plan-sub">' + esc(m.tagline) + '</p>' : '') +
        '<div class="plan-price' + (Number(m.price) ? '' : ' quoted') + '"><b>' +
          (Number(m.price) ? money(m.price) : 'On request') + '</b>' +
          (Number(m.price) ? '<small>per ' + esc(m.period || 'month') + '</small>' : '') + '</div>' +
        (m.sessions_note ? '<p class="plan-note">' + esc(m.sessions_note) + '</p>' : '') +
        ((m.features || []).length
          ? '<ul>' + m.features.map(function (f) {
              return '<li>' + ICON.check + '<span>' + esc(f) + '</span></li>';
            }).join('') + '</ul>' : '') +
        tiers +
        '<a class="btn ' + (m.featured ? 'btn-primary' : 'btn-outline') + ' btn-block" href="' +
          esc(m.cta_link || 'contact.html') + '">' + esc(m.cta_text || 'Enquire') + '</a>' +
      '</article>';
    },

    ptCard: function (p) {
      return '<article class="plan reveal' + (p.featured ? ' is-featured' : '') + '">' +
        (p.featured ? '<span class="plan-flag">Most chosen</span>' : '') +
        '<h3>' + esc(p.name) + '</h3>' +
        '<div class="plan-price' + (Number(p.price) ? '' : ' quoted') + '"><b>' +
          (Number(p.price) ? money(p.price) : 'On request') + '</b>' +
          (Number(p.price) ? '<small>per ' + esc(p.period || 'session') + '</small>'
                           : '<small>' + esc(p.period || '') + '</small>') + '</div>' +
        (p.description ? '<p class="plan-note">' + esc(p.description) + '</p>' : '') +
        ((p.features || []).length
          ? '<ul>' + p.features.map(function (f) {
              return '<li>' + ICON.check + '<span>' + esc(f) + '</span></li>';
            }).join('') + '</ul>' : '') +
        '<a class="btn ' + (p.featured ? 'btn-primary' : 'btn-outline') + ' btn-block" ' +
          'href="contact.html?interest=' + encodeURIComponent('Personal Training — ' + p.name) + '">Request a quote</a>' +
      '</article>';
    },

    postCard: function (p) {
      return '<article class="card reveal">' +
        '<div class="card-media post-media">' +
          (p.image ? '<img src="' + esc(media(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">' : '') +
        '</div>' +
        '<div class="card-body">' +
          '<div class="post-meta">' +
            (p.category ? '<b>' + esc(p.category) + '</b>' : '') +
            (p.published_at ? '<span>' + esc(R.longDate(p.published_at)) + '</span>' : '') +
            (p.author ? '<span>' + esc(p.author) + '</span>' : '') +
          '</div>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p>' + esc(p.excerpt) + '</p>' +
          '<a class="read-more" href="blog.html?post=' + esc(p.slug || p.id) + '">Read the article' + ICON.arrow + '</a>' +
        '</div>' +
      '</article>';
    },

    quoteCard: function (t) {
      return '<article class="quote reveal">' +
        R.stars(t.rating) +
        '<p class="quote-body">' + esc(t.quote || t.story) + '</p>' +
        '<div class="quote-who">' +
          (t.photo ? '<img class="quote-av" src="' + esc(media(t.photo)) + '" alt="" loading="lazy">'
                   : '<span class="quote-av ph" aria-hidden="true">' +
                     esc(String(t.name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) {
                       return w[0] || ''; }).join('').toUpperCase()) + '</span>') +
          '<div><b>' + esc(t.name) + '</b><span>' +
            esc(t.subject || t.source || 'Member') +
            (t.date_text ? ' · ' + esc(t.date_text) : '') + '</span></div>' +
        '</div>' +
      '</article>';
    },

    transformCard: function (t) {
      var pics = (t.before_image || t.after_image)
        ? '<div class="transform-pics">' +
            (t.before_image ? '<figure><img src="' + esc(media(t.before_image)) + '" alt="' +
              esc(t.name) + ' before training at CFI" loading="lazy"><figcaption>Before</figcaption></figure>' : '') +
            (t.after_image ? '<figure><img src="' + esc(media(t.after_image)) + '" alt="' +
              esc(t.name) + ' after training at CFI" loading="lazy"><figcaption>After</figcaption></figure>' : '') +
          '</div>' : '';
      return '<article class="transform reveal">' + pics +
        '<div class="transform-body">' +
          R.stars(t.rating) +
          '<h3 style="font-family:var(--font-head);font-size:1.25rem;text-transform:uppercase;margin:12px 0 4px">' +
            esc(t.name) + '</h3>' +
          (t.result ? '<p class="chip chip-blue" style="margin-bottom:12px">' + esc(t.result) + '</p>' : '') +
          (t.story ? R.richText(t.story) : (t.quote ? '<p>' + esc(t.quote) + '</p>' : '')) +
          (t.video ? '<video class="mt-s" src="' + esc(media(t.video)) + '" controls playsinline preload="none" ' +
            'style="width:100%;border-radius:var(--r-md)"></video>' : '') +
        '</div>' +
      '</article>';
    },

    shot: function (g, index) {
      var label = g.title || g.caption || 'Photograph';
      return '<button type="button" class="shot reveal" data-lightbox="' + index + '" ' +
          'data-category="' + esc(g.category) + '" aria-label="Open ' + esc(label) + '">' +
        (g.type === 'video'
          ? '<img src="' + esc(media(g.poster || g.url)) + '" alt="' + esc(g.alt || label) + '" loading="lazy" decoding="async">' +
            '<span class="shot-play"><i>' + ICON.play + '</i></span>'
          : '<img src="' + esc(media(g.url)) + '" alt="' + esc(g.alt || label) + '" loading="lazy" decoding="async">') +
        (g.title || g.caption ? '<span class="shot-cap">' + esc(g.title || g.caption) + '</span>' : '') +
      '</button>';
    },

    tile: function (row, i) {
      return '<article class="tile reveal reveal-d' + ((i % 4) + 1) + '">' +
        (row.icon && ICON[row.icon] ? '<div class="tile-ic">' + ICON[row.icon] + '</div>' : '') +
        '<h3>' + esc(row.title) + '</h3>' +
        (row.body ? '<p>' + esc(row.body) + '</p>' : '') +
      '</article>';
    },

    step: function (row, i) {
      return '<article class="step reveal reveal-d' + ((i % 4) + 1) + '">' +
        '<span class="step-n">' + (i + 1) + '</span>' +
        '<div><h3>' + esc(row.title) + '</h3>' +
        (row.body ? '<p>' + esc(row.body) + '</p>' : '') + '</div>' +
      '</article>';
    },

    winCard: function (row) {
      return '<article class="card reveal">' +
        (row.image ? '<div class="card-media"><img src="' + esc(media(row.image)) + '" alt="' +
          esc(row.title) + '" loading="lazy" decoding="async"></div>' : '') +
        '<div class="card-body">' +
          (row.icon && ICON[row.icon] ? '<div class="tile-ic" style="margin-bottom:14px">' + ICON[row.icon] + '</div>' : '') +
          '<h3>' + esc(row.title) + '</h3>' +
          (row.body ? '<p>' + esc(row.body) + '</p>' : '') +
        '</div></article>';
    },

    faqItem: function (f, i) {
      return '<div class="acc" data-acc>' +
        '<h3 style="margin:0"><button class="acc-q" type="button" aria-expanded="false" ' +
          'aria-controls="faq-a-' + i + '" id="faq-q-' + i + '">' +
          '<span>' + esc(f.question) + '</span>' + ICON.plus + '</button></h3>' +
        '<div class="acc-a" id="faq-a-' + i + '" role="region" aria-labelledby="faq-q-' + i + '">' +
          '<div class="acc-a-in">' + R.richText(f.answer) + '</div>' +
        '</div></div>';
    },

    ratingStrip: function (ctx) {
      var c = ctx.contact;
      if (!c.showRating || !c.googleRating) return '';
      var inner = '<span class="g">' + ICON.google + '</span>' +
        '<div><b>' + esc(c.googleRating) + '</b> ' + R.stars(Math.round(Number(c.googleRating))) +
        '<small>' + (c.googleReviewCount ? esc(c.googleReviewCount) + ' Google reviews' : 'on Google') + '</small></div>';
      return c.googleReviewLink
        ? '<a class="rating" href="' + esc(c.googleReviewLink) + '" target="_blank" rel="noopener">' + inner + '</a>'
        : '<div class="rating">' + inner + '</div>';
    }
  };

})(typeof window !== 'undefined' ? window : globalThis);

/* ======================================================================
   PAGES
   One function per page. Each returns the complete contents of <main>.
   ====================================================================== */
(function (root) {
  'use strict';
  var R = root.CFIRender;
  var esc = R.esc, ICON = R.ICON, media = R.media, C = R.cards;
  var head = R.sectionHead, cta = R.ctaBand, hero = R.pageHero, crumb = R.crumbTrail;
  var empty = R.emptyState;

  var grid = function (cls, items) {
    return '<div class="grid ' + cls + '">' + items.join('') + '</div>';
  };

  var PAGES = R.pages = R.pages || {};

  /* ---------------------------------------------------------------- HOME */
  PAGES.index = function (ctx) {
    var p = ctx.copy('home');
    var h = p.hero || {};
    var sec = p.sections || {};
    var out = '';

    /* hero */
    var mediaEl = h.media && h.media.type === 'video' && h.media.video
      ? '<video src="' + esc(media(h.media.video)) + '" poster="' + esc(media(h.media.poster || h.media.image)) +
        '" autoplay muted loop playsinline preload="metadata"></video>'
      : (h.media && h.media.image
        ? '<img src="' + esc(media(h.media.image)) + '" alt="" fetchpriority="high" decoding="async">' : '');

    out += '<section class="hero">' +
      '<div class="hero-media">' + mediaEl + '</div>' +
      '<div class="wrap hero-in"><div class="hero-copy">' +
        (h.eyebrow ? '<p class="eyebrow rise">' + esc(h.eyebrow) + '</p>' : '') +
        '<h1 class="rise rise-d1">' + esc(h.title || '') +
          (h.titleAccent ? ' <em>' + esc(h.titleAccent) + '</em>' : '') +
          (h.titleAfter ? ' ' + esc(h.titleAfter) : '') + '</h1>' +
        (h.subtitle ? '<p class="hero-sub rise rise-d2">' + esc(h.subtitle) + '</p>' : '') +
        '<div class="hero-actions rise rise-d3">' +
          R.button(h.ctaPrimary, 'btn-primary btn-lg', ICON.arrow) +
          R.button(h.ctaSecondary, 'btn-ghost btn-lg') +
        '</div>' +
        (function () {
          var rating = C.ratingStrip(ctx);
          var phone = ctx.contact.phone
            ? '<a class="row" style="gap:9px;color:var(--text-2);font-size:14.5px" href="' + esc(ctx.telLink()) + '">' +
              '<span style="width:17px;color:var(--blue-bright)">' + ICON.phone + '</span>' + esc(ctx.contact.phone) + '</a>' : '';
          var addr = ctx.contact.city
            ? '<span class="row" style="gap:9px;color:var(--text-2);font-size:14.5px">' +
              '<span style="width:17px;color:var(--blue-bright)">' + ICON.pin + '</span>' +
              esc([ctx.contact.addressLine2, ctx.contact.city].filter(Boolean).join(', ')) + '</span>' : '';
          var bits = [rating, phone, addr].filter(Boolean).join('');
          return bits ? '<div class="hero-foot rise rise-d4">' + bits + '</div>' : '';
        })() +
      '</div></div>' +
      '<div class="hero-scroll" aria-hidden="true"><i></i></div>' +
    '</section>';

    /* marquee */
    if ((p.marquee || []).length) {
      var run = p.marquee.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
      out += '<div class="marquee" aria-hidden="true"><div class="marquee-track">' + run + run + '</div></div>';
    }

    /* statistics */
    if ((p.stats || []).length) {
      out += '<section class="stats">' + p.stats.map(function (st) {
        return '<div class="stat reveal"><b>' + esc(st.value) + '</b><span>' + esc(st.label) + '</span></div>';
      }).join('') + '</section>';
    }

    /* why train here */
    var why = ctx.section('home', 'why');
    if (why.length) {
      out += '<section class="section" id="why"><div class="wrap">' +
        head(sec.why) + grid('g4', why.map(C.tile)) + '</div></section>';
    }

    /* featured classes */
    var classes = ctx.list('classes');
    if (classes.length) {
      var featured = classes.filter(function (c) { return c.featured; });
      var show = (featured.length ? featured : classes).slice(0, 4);
      out += '<section class="section section-alt"><div class="wrap">' +
        head(sec.classes) +
        grid('g4', show.map(function (c, i) { return C.classCard(c, ctx, i); })) +
        '<div class="row mt-m"><a class="btn btn-outline" href="classes.html">All classes' + ICON.arrow + '</a>' +
        '<a class="btn btn-ghost" href="timetable.html">Class times</a></div>' +
      '</div></section>';
    }

    /* how to start */
    var steps = ctx.section('home', 'steps');
    if (steps.length) {
      out += '<section class="section"><div class="wrap">' +
        head(sec.steps) + grid('g3', steps.map(C.step)) + '</div></section>';
    }

    /* upcoming events */
    var upcoming = ctx.list('events').filter(function (e) { return e.status === 'upcoming'; });
    if (upcoming.length) {
      out += '<section class="section section-steel"><div class="wrap">' +
        head(sec.events) +
        (upcoming.length === 1
          ? C.featureEvent(upcoming[0], ctx)
          : grid(upcoming.length > 2 ? 'g3' : 'g2',
              upcoming.slice(0, 3).map(function (e) { return C.eventCard(e, ctx); }))) +
        '<div class="row mt-m"><a class="btn btn-outline" href="events.html">All events' + ICON.arrow + '</a></div>' +
      '</div></section>';
    }

    /* coaches */
    var coaches = ctx.list('coaches').filter(function (c) { return c.featured; });
    if (!coaches.length) coaches = ctx.list('coaches');
    if (coaches.length) {
      out += '<section class="section"><div class="wrap">' +
        head(sec.coaches) +
        grid(coaches.length >= 3 ? 'g3' : 'g2', coaches.slice(0, 3).map(C.coachCard)) +
        '<div class="row mt-m"><a class="btn btn-outline" href="about.html#team">Meet the team' + ICON.arrow + '</a></div>' +
      '</div></section>';
    }

    /* memberships */
    var plans = ctx.list('memberships');
    if (plans.length) {
      out += '<section class="section section-alt"><div class="wrap">' +
        head(sec.memberships) +
        grid(plans.length >= 3 ? 'g3' : 'g2', plans.slice(0, 3).map(function (m) { return C.planCard(m, ctx); })) +
        '<div class="row mt-m"><a class="btn btn-outline" href="memberships.html">Compare every package' + ICON.arrow + '</a></div>' +
      '</div></section>';
    }

    /* gallery preview */
    var shots = ctx.list('gallery').filter(function (g) { return g.featured; });
    if (!shots.length) shots = ctx.list('gallery');
    if (shots.length) {
      out += '<section class="section"><div class="wrap">' +
        head(sec.gallery) +
        '<div class="masonry" data-gallery>' + shots.slice(0, 9).map(function (g, i) {
          return C.shot(g, i); }).join('') + '</div>' +
        '<div class="row mt-m"><a class="btn btn-outline" href="gallery.html">Open the gallery' + ICON.arrow + '</a></div>' +
      '</div></section>';
    }

    /* reviews — hidden entirely until the owner adds the first one */
    var reviews = ctx.list('testimonials').filter(function (t) { return t.quote || t.story; });
    if (reviews.length) {
      out += '<section class="section section-steel"><div class="wrap">' +
        head(sec.reviews, true) +
        grid(reviews.length >= 3 ? 'g3' : 'g2', reviews.slice(0, 3).map(C.quoteCard)) +
        '<div class="row mt-m" style="justify-content:center"><a class="btn btn-outline" href="success-stories.html">Read the stories' + ICON.arrow + '</a></div>' +
      '</div></section>';
    }

    /* latest news */
    var posts = ctx.list('posts');
    if (posts.length) {
      out += '<section class="section"><div class="wrap">' +
        head(sec.news) +
        grid('g3', posts.slice(0, 3).map(C.postCard)) +
        '<div class="row mt-m"><a class="btn btn-outline" href="blog.html">All articles' + ICON.arrow + '</a></div>' +
      '</div></section>';
    }

    /* instagram — the strip only appears once a profile URL is set */
    var ig = ctx.integrations.instagramProfile || ctx.social.instagram;
    if (ig) {
      var igShots = ctx.list('gallery').filter(function (g) { return g.type === 'image'; }).slice(0, 6);
      out += '<section class="section section-alt"><div class="wrap">' +
        head(sec.instagram, true) +
        '<div class="ig-grid">' + igShots.map(function (g) {
          return '<a href="' + esc(ig) + '" target="_blank" rel="noopener" aria-label="Open our Instagram profile">' +
            '<img src="' + esc(media(g.url)) + '" alt="" loading="lazy" decoding="async"></a>';
        }).join('') + '</div>' +
        '<div class="row mt-m" style="justify-content:center">' +
          '<a class="btn btn-ghost" href="' + esc(ig) + '" target="_blank" rel="noopener">' +
          ICON.instagram + 'Follow us</a></div>' +
      '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* --------------------------------------------------------------- ABOUT */
  PAGES.about = function (ctx) {
    var p = ctx.copy('about');
    var sec = p.sections || {};
    var out = hero(p.hero, crumb('about', 'About'));

    var story = p.story || {};
    if (story.title || story.body) {
      out += '<section class="section"><div class="wrap"><div class="split">' +
        '<div class="split-stack">' +
          (story.image ? '<div class="split-media"><img src="' + esc(media(story.image)) +
            '" alt="Inside CrossFit Indefinite" loading="lazy" decoding="async"></div>' : '') +
          (story.image2 ? '<div class="split-media"><img src="' + esc(media(story.image2)) +
            '" alt="A coach briefing a class" loading="lazy" decoding="async"></div>' : '') +
        '</div>' +
        '<div class="reveal">' +
          (story.eyebrow ? '<p class="eyebrow">' + esc(story.eyebrow) + '</p>' : '') +
          '<h2 class="sec-title">' + R.lines(story.title) + '</h2>' +
          '<div class="prose mt-s">' + R.richText(story.body) + '</div>' +
        '</div>' +
      '</div></div></section>';
    }

    var m = p.mission || {}, v = p.vision || {};
    if (m.body || v.body) {
      out += '<section class="section section-steel"><div class="wrap"><div class="grid g2">' +
        (m.body ? '<article class="tile reveal"><div class="tile-ic">' + ICON.target + '</div>' +
          '<h3>' + esc(m.title) + '</h3><p>' + esc(m.body) + '</p></article>' : '') +
        (v.body ? '<article class="tile reveal reveal-d1"><div class="tile-ic">' + ICON.infinity + '</div>' +
          '<h3>' + esc(v.title) + '</h3><p>' + esc(v.body) + '</p></article>' : '') +
      '</div></div></section>';
    }

    var values = ctx.section('about', 'values');
    if (values.length) {
      out += '<section class="section"><div class="wrap">' +
        head(sec.values) + grid('g4', values.map(C.tile)) + '</div></section>';
    }

    var storyRows = ctx.section('about', 'story');
    if (storyRows.length) {
      out += '<section class="section section-alt"><div class="wrap">' +
        head(sec.story) + grid('g4', storyRows.map(C.step)) + '</div></section>';
    }

    var facility = ctx.section('about', 'facility');
    if (facility.length) {
      out += '<section class="section" id="facility"><div class="wrap">' +
        head(sec.facility) + grid(facility.length > 4 ? 'g3' : 'g4', facility.map(C.tile)) + '</div></section>';
    }

    var coaches = ctx.list('coaches');
    if (coaches.length) {
      out += '<section class="section section-steel" id="team"><div class="wrap">' +
        head(sec.team) + grid(coaches.length >= 3 ? 'g3' : 'g2', coaches.map(C.coachCard)) + '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* ------------------------------------------------------------- CLASSES */
  PAGES.classes = function (ctx) {
    var p = ctx.copy('classes');
    var sec = p.sections || {};
    var classes = ctx.list('classes');
    var out = hero(p.hero, crumb('classes', 'Classes'));

    if (!classes.length) {
      out += '<section class="section"><div class="wrap">' +
        empty('calendar', 'Classes are being updated', 'Our class list is being refreshed. Phone us and we will tell you exactly what is running.') +
        '</div></section>';
    } else {
      /* category filter, built from the classes themselves */
      var cats = [];
      classes.forEach(function (c) { if (c.category && cats.indexOf(c.category) < 0) cats.push(c.category); });

      out += '<section class="section"><div class="wrap">' +
        (cats.length > 1
          ? '<div class="filters" data-filter-group="class">' +
            '<button class="filter" type="button" aria-pressed="true" data-filter="all">All classes</button>' +
            cats.map(function (c) {
              return '<button class="filter" type="button" aria-pressed="false" data-filter="' + esc(c) + '">' +
                esc(c) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="grid g3" data-filter-target="class">' +
          classes.map(function (c, i) { return C.classCard(c, ctx, i); }).join('') +
        '</div>' +
      '</div></section>';

      var levels = ctx.section('classes', 'levels');
      if (levels.length) {
        out += '<section class="section section-steel"><div class="wrap">' +
          head(sec.levels) + grid('g3', levels.map(C.tile)) + '</div></section>';
      }

      out += '<section class="section"><div class="wrap"><div class="stack" style="gap:clamp(48px,7vw,92px)">' +
        classes.map(function (c) { return C.classDetail(c, ctx); }).join('') +
      '</div></div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* --------------------------------------------------- PERSONAL TRAINING */
  PAGES['personal-training'] = function (ctx) {
    var p = ctx.copy('pt');
    var out = hero(p.hero, crumb('personal-training', 'Personal Training'));

    var phil = ctx.section('pt', 'philosophy');
    if (phil.length) {
      out += '<section class="section"><div class="wrap">' +
        head(p.philosophyIntro) + grid('g3', phil.map(C.tile)) + '</div></section>';
    }

    var packages = ctx.list('ptPackages');
    if (packages.length) {
      out += '<section class="section section-alt" id="packages"><div class="wrap">' +
        head(p.packagesIntro) +
        grid(packages.length >= 3 ? 'g3' : 'g2', packages.map(C.ptCard)) +
      '</div></section>';
    }

    var coaches = ctx.list('coaches');
    if (coaches.length) {
      out += '<section class="section"><div class="wrap">' +
        head(p.trainersIntro) +
        grid(coaches.length >= 3 ? 'g3' : 'g2', coaches.map(C.coachCard)) +
      '</div></section>';
    }

    /* Transformations. Only members with a before or after photo appear. */
    var transforms = ctx.list('testimonials').filter(function (t) {
      return t.before_image || t.after_image || t.video;
    });
    if (transforms.length) {
      out += '<section class="section section-steel"><div class="wrap">' +
        head(p.transformIntro) +
        grid(transforms.length >= 3 ? 'g3' : 'g2', transforms.map(C.transformCard)) +
      '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* ----------------------------------------------------------- TIMETABLE */
  PAGES.timetable = function (ctx) {
    var p = ctx.copy('timetable');
    var slots = ctx.list('timetable');
    var out = hero(p.hero, crumb('timetable', 'Timetable'));

    var byDay = {};
    slots.forEach(function (t) { (byDay[t.day] = byDay[t.day] || []).push(t); });
    Object.keys(byDay).forEach(function (d) {
      byDay[d].sort(function (a, b) { return String(a.start_time).localeCompare(String(b.start_time)); });
    });

    /* Week runs Monday to Sunday, which is how the board in the box reads. */
    var order = [1, 2, 3, 4, 5, 6, 0];
    var today = new Date().getDay();
    var firstOpen = order.filter(function (d) { return (byDay[d] || []).length; })[0];
    var selected = (byDay[today] || []).length ? today : (firstOpen === undefined ? 1 : firstOpen);

    out += '<section class="section"><div class="wrap">' +
      (p.note ? '<div class="info-card reveal" style="margin-bottom:28px"><div class="info-ic">' + ICON.calendar +
        '</div><div><h3>Booking</h3><p>' + esc(p.note) + '</p></div></div>' : '') +

      '<div class="tt-days" role="tablist" aria-label="Day of the week">' +
        order.map(function (d) {
          var has = (byDay[d] || []).length;
          return '<button class="tt-day' + (has ? '' : ' closed') + '" role="tab" ' +
            'aria-selected="' + (d === selected ? 'true' : 'false') + '" ' +
            'data-day="' + d + '" id="tt-tab-' + d + '" aria-controls="tt-panel-' + d + '">' +
            esc(R.DAYS[d].slice(0, 3)) + (d === today ? ' · today' : '') + '</button>';
        }).join('') +
      '</div>' +

      order.map(function (d) {
        var rows = byDay[d] || [];
        return '<div class="tt-list" role="tabpanel" id="tt-panel-' + d + '" ' +
          'aria-labelledby="tt-tab-' + d + '" data-day-panel="' + d + '"' +
          (d === selected ? '' : ' hidden') + '>' +
          (rows.length ? rows.map(function (t) {
            var cls = t.class_id ? ctx.find('classes', t.class_id) : null;
            var free = Math.max(0, Number(t.capacity || 0) - Number(t.booked || 0));
            var full = t.status === 'full' || (Number(t.capacity) > 0 && free === 0);
            var cancelled = t.status === 'cancelled';
            var link = (cls && cls.booking_link) ||
              ('contact.html?interest=' + encodeURIComponent(t.class_name || 'Class') +
               '&slot=' + encodeURIComponent(R.DAYS[t.day] + ' ' + t.start_time));
            return '<article class="tt-slot">' +
              '<div class="tt-time">' + esc(R.clock(t.start_time)) +
                (t.end_time ? '<small>to ' + esc(R.clock(t.end_time)) + '</small>' : '') + '</div>' +
              '<div><div class="tt-name">' + esc(t.class_name) + '</div>' +
                '<div class="tt-coach">' + esc(t.coach_name || '') +
                (t.note ? ' · ' + esc(t.note) : '') + '</div></div>' +
              '<div class="tt-right">' +
                (cancelled ? '<span class="chip chip-dan">Cancelled</span>'
                  : full ? '<span class="chip chip-warn">Fully booked</span>'
                  : Number(t.capacity) ? '<span class="tt-spaces"><b>' + free + '</b> of ' +
                      esc(t.capacity) + '<br>spaces open</span>' : '') +
                (cancelled || full ? ''
                  : '<a class="btn btn-ghost btn-sm" href="' + esc(link) + '">Book</a>') +
              '</div>' +
            '</article>';
          }).join('')
          : '<div class="tt-empty">' + ICON.clock +
            '<p style="margin-top:10px">No classes on ' + esc(R.DAYS[d]) + '. We are closed.</p></div>') +
        '</div>';
      }).join('') +

    '</div></section>';

    out += cta(p.cta, ctx);
    return out;
  };

})(typeof window !== 'undefined' ? window : globalThis);

/* ======================================================================
   PAGES, continued
   ====================================================================== */
(function (root) {
  'use strict';
  var R = root.CFIRender;
  var esc = R.esc, ICON = R.ICON, media = R.media, C = R.cards, money = R.money;
  var head = R.sectionHead, cta = R.ctaBand, hero = R.pageHero, crumb = R.crumbTrail;
  var empty = R.emptyState;
  var PAGES = R.pages = R.pages || {};

  var grid = function (cls, items) {
    return '<div class="grid ' + cls + '">' + items.join('') + '</div>';
  };

  /* ------------------------------------------------------------- GALLERY */
  PAGES.gallery = function (ctx) {
    var p = ctx.copy('gallery');
    var items = ctx.list('gallery');
    var out = hero(p.hero, crumb('gallery', 'Gallery'));

    if (!items.length) {
      out += '<section class="section"><div class="wrap">' +
        empty('image', 'The gallery is being updated', 'New photographs are on their way. Follow us in the meantime.') +
        '</div></section>';
    } else {
      var cats = [];
      items.forEach(function (g) { if (g.category && cats.indexOf(g.category) < 0) cats.push(g.category); });

      out += '<section class="section"><div class="wrap">' +
        (cats.length > 1
          ? '<div class="filters" data-filter-group="gallery">' +
            '<button class="filter" type="button" aria-pressed="true" data-filter="all">Everything</button>' +
            cats.map(function (c) {
              return '<button class="filter" type="button" aria-pressed="false" data-filter="' + esc(c) + '">' +
                esc(c) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="masonry" data-gallery data-filter-target="gallery">' +
          items.map(function (g, i) { return C.shot(g, i); }).join('') +
        '</div>' +
      '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* --------------------------------------------------------- MEMBERSHIPS */
  PAGES.memberships = function (ctx) {
    var p = ctx.copy('memberships');
    var sec = p.sections || {};
    var plans = ctx.list('memberships');
    var out = hero(p.hero, crumb('memberships', 'Memberships'));

    if (!plans.length) {
      out += '<section class="section"><div class="wrap">' +
        empty('card', 'Pricing is being updated', 'Phone us and we will talk you through what is available today.') +
        '</div></section>';
    } else {
      out += '<section class="section"><div class="wrap">' +
        grid(plans.length >= 3 ? 'g3' : 'g2', plans.map(function (m) { return C.planCard(m, ctx); })) +
      '</div></section>';

      var included = ctx.section('memberships', 'included');
      if (included.length) {
        out += '<section class="section section-steel"><div class="wrap">' +
          head(sec.included) + grid('g4', included.map(C.tile)) + '</div></section>';
      }

      /* Comparison table. Built from each package's `compare` map rather
         than from its feature list: taking the union of free-text features
         produced a near-diagonal grid of ticks that compared nothing,
         because no two packages worded the same benefit the same way.
         The map gives every package the same rows, and a value may be a
         tick, a dash or a figure. */
      var attrs = [];
      plans.forEach(function (m) {
        Object.keys(m.compare || {}).forEach(function (k) {
          if (attrs.indexOf(k) < 0) attrs.push(k);
        });
      });

      if (attrs.length) {
        out += '<section class="section"><div class="wrap">' +
          head(p.compare) +
          '<div class="compare-wrap reveal"><table class="compare">' +
            '<caption class="sr-only">Membership packages compared</caption>' +
            '<thead><tr><th scope="col">Included</th>' +
              plans.map(function (m) {
                return '<th scope="col">' + esc(m.name) + '<br><span style="font-weight:400;color:var(--text-2)">' +
                  (Number(m.price) ? money(m.price) + ' / ' + esc(m.period) : 'On request') + '</span></th>';
              }).join('') + '</tr></thead>' +
            '<tbody>' + attrs.map(function (attr) {
              return '<tr><th scope="row">' + esc(attr) + '</th>' +
                plans.map(function (m) {
                  var v = (m.compare || {})[attr];
                  if (v === true) return '<td>' + ICON.check +
                    '<span class="sr-only">Included</span></td>';
                  if (v === false || v === undefined || v === '' || v === null)
                    return '<td class="no">' + ICON.minus +
                      '<span class="sr-only">Not included</span></td>';
                  return '<td>' + esc(v) + '</td>';
                }).join('') + '</tr>';
            }).join('') + '</tbody>' +
          '</table></div>' +
        '</div></section>';
      }

      if (p.terms) {
        out += '<section class="section section-alt"><div class="wrap wrap-narrow">' +
          '<h2 class="sec-title reveal">' + esc(p.termsTitle || 'Membership terms') + '</h2>' +
          '<div class="prose mt-m reveal">' + R.richText(p.terms) + '</div>' +
        '</div></section>';
      }
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* -------------------------------------------------------------- EVENTS */
  PAGES.events = function (ctx) {
    var p = ctx.copy('events');
    var all = ctx.list('events');
    var upcoming = all.filter(function (e) { return e.status === 'upcoming' || e.status === 'cancelled'; });
    var past = all.filter(function (e) { return e.status === 'past'; });
    var out = hero(p.hero, crumb('events', 'Events'));

    out += '<section class="section"><div class="wrap">' + head(p.upcoming) +
      (upcoming.length === 1
        ? C.featureEvent(upcoming[0], ctx)
        : upcoming.length
        ? grid(upcoming.length >= 3 ? 'g3' : 'g2', upcoming.map(function (e) { return C.eventCard(e, ctx); }))
        : empty('calendar', 'Nothing on the calendar right now',
            'The next competition or open day will be posted here. Our free Saturday open class runs every week regardless.')) +
    '</div></section>';

    if (past.length) {
      out += '<section class="section section-steel"><div class="wrap">' + head(p.past) +
        grid(past.length >= 3 ? 'g3' : 'g2', past.map(function (e) { return C.eventCard(e, ctx); })) +
      '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* ----------------------------------------------------- SUCCESS STORIES */
  PAGES['success-stories'] = function (ctx) {
    var p = ctx.copy('stories');
    var out = hero(p.hero, crumb('success-stories', 'Success Stories'));

    var wins = ctx.section('stories', 'wins');
    if (wins.length) {
      out += '<section class="section"><div class="wrap">' +
        head(p.wins) + grid(wins.length >= 3 ? 'g3' : 'g2', wins.map(C.winCard)) + '</div></section>';
    }

    var all = ctx.list('testimonials');
    var transforms = all.filter(function (t) { return t.before_image || t.after_image; });
    var quotes = all.filter(function (t) { return !(t.before_image || t.after_image); });

    out += '<section class="section section-steel"><div class="wrap">' + head(p.reviews);
    if (transforms.length) {
      out += grid(transforms.length >= 3 ? 'g3' : 'g2', transforms.map(C.transformCard));
    }
    if (quotes.length) {
      out += (transforms.length ? '<div class="mt-l"></div>' : '') +
        grid(quotes.length >= 3 ? 'g3' : 'g2', quotes.map(C.quoteCard));
    }
    if (!all.length) {
      out += empty('star', 'The first story goes here',
        'We are collecting them from members now. If training here has changed something for you, we would like to hear about it.');
    }
    out += '</div></section>';

    var share = p.share || {};
    if (share.title) {
      out += '<section class="section"><div class="wrap wrap-narrow center">' +
        '<h2 class="sec-title reveal">' + esc(share.title) + '</h2>' +
        (share.body ? '<p class="sec-intro reveal">' + esc(share.body) + '</p>' : '') +
        '<div class="row mt-m reveal" style="justify-content:center">' +
          R.button(share.primary, 'btn-primary', ICON.arrow) +
          R.button(share.secondary, 'btn-ghost') +
        '</div>' +
      '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* ---------------------------------------------------------------- BLOG */
  PAGES.blog = function (ctx) {
    var p = ctx.copy('blog');
    var posts = ctx.list('posts');
    var out = '';

    /* One page serves the index and every article: ?post=slug opens the
       article. That keeps the CMS to one blog module and the site to one
       file, and the URL is still shareable and crawlable. */
    var wanted = ctx.query && ctx.query.post;
    var single = wanted ? posts.filter(function (x) {
      return x.slug === wanted || x.id === wanted; })[0] : null;

    if (single) {
      out += '<section class="page-hero">' +
        (single.image ? '<div class="bg" style="background-image:url(' + esc(media(single.image)) + ')"></div>' : '') +
        '<div class="wrap wrap-narrow">' +
          '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span>' +
            '<a href="blog.html">Blog</a><span>/</span><span>' + esc(single.title) + '</span></nav>' +
          '<div class="post-meta">' +
            (single.category ? '<b>' + esc(single.category) + '</b>' : '') +
            (single.published_at ? '<span>' + esc(R.longDate(single.published_at)) + '</span>' : '') +
            (single.author ? '<span>' + esc(single.author) + '</span>' : '') +
          '</div>' +
          '<h1>' + esc(single.title) + '</h1>' +
          (single.excerpt ? '<p>' + esc(single.excerpt) + '</p>' : '') +
        '</div></section>' +

        '<section class="section"><div class="wrap wrap-narrow">' +
          (single.image ? '<img src="' + esc(media(single.image)) + '" alt="' + esc(single.title) +
            '" style="width:100%;border-radius:var(--r-lg);margin-bottom:34px" loading="lazy">' : '') +
          '<div class="prose">' + R.richText(single.body) + '</div>' +
          ((single.tags || []).length
            ? '<div class="row mt-l">' + single.tags.map(function (t) {
                return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          '<div class="row mt-l"><a class="btn btn-outline" href="blog.html">' + ICON.chevronL +
            'All articles</a>' +
            '<a class="btn btn-primary" href="contact.html">Book a class' + ICON.arrow + '</a></div>' +
        '</div></section>';

      var more = posts.filter(function (x) { return x.id !== single.id; }).slice(0, 3);
      if (more.length) {
        out += '<section class="section section-steel"><div class="wrap">' +
          head({ eyebrow: 'Keep reading', title: 'More from the box' }) +
          grid('g3', more.map(C.postCard)) + '</div></section>';
      }
      return out;
    }

    out += hero(p.hero, crumb('blog', 'Blog'));

    if (!posts.length) {
      out += '<section class="section"><div class="wrap">' +
        empty('board', 'Nothing published yet', 'Training notes and news from the box will appear here.') +
        '</div></section>';
    } else {
      var cats = [];
      posts.forEach(function (x) { if (x.category && cats.indexOf(x.category) < 0) cats.push(x.category); });
      out += '<section class="section"><div class="wrap">' +
        (cats.length > 1
          ? '<div class="filters" data-filter-group="post">' +
            '<button class="filter" type="button" aria-pressed="true" data-filter="all">All topics</button>' +
            cats.map(function (c) {
              return '<button class="filter" type="button" aria-pressed="false" data-filter="' + esc(c) + '">' +
                esc(c) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="grid g3" data-filter-target="post">' +
          posts.map(function (x) {
            return C.postCard(x).replace('<article class="card reveal"',
              '<article class="card reveal" data-category="' + esc(x.category || '') + '"');
          }).join('') +
        '</div>' +
      '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* ----------------------------------------------------------------- FAQ */
  PAGES.faq = function (ctx) {
    var p = ctx.copy('faq');
    var faqs = ctx.list('faqs');
    var out = hero(p.hero, crumb('faq', 'FAQ'));

    if (!faqs.length) {
      out += '<section class="section"><div class="wrap">' +
        empty('chat', 'No questions listed yet', 'Ask us anything on WhatsApp — we answer every message.') +
        '</div></section>';
    } else {
      var groups = [];
      faqs.forEach(function (f) {
        var g = groups.filter(function (x) { return x.name === (f.category || 'General'); })[0];
        if (!g) { g = { name: f.category || 'General', items: [] }; groups.push(g); }
        g.items.push(f);
      });

      var n = 0;
      out += '<section class="section"><div class="wrap wrap-narrow">' +
        groups.map(function (g) {
          return '<div class="mt-l" style="margin-top:0">' +
            '<h2 class="sec-title reveal" style="font-size:var(--t-h3);margin-bottom:18px">' +
              esc(g.name) + '</h2>' +
            g.items.map(function (f) { return C.faqItem(f, n++); }).join('') +
          '</div>';
        }).join('<div style="height:40px"></div>') +
      '</div></section>';
    }

    out += cta(p.cta, ctx);
    return out;
  };

  /* ------------------------------------------------------------- CONTACT */
  PAGES.contact = function (ctx) {
    var p = ctx.copy('contact');
    var c = ctx.contact;
    var labels = p.labels || {};
    var form = p.form || {};
    var out = hero(p.hero, crumb('contact', 'Contact'));

    var today = new Date().getDay();
    var hoursRows = (ctx.hours || []).map(function (h) {
      var isToday = R.DAYS.indexOf(h.day) === today;
      return '<div class="hours-row' + (isToday ? ' today' : '') + (h.closed ? ' shut' : '') + '">' +
        '<span>' + esc(h.day) + (isToday ? ' · today' : '') + '</span>' +
        '<b>' + (h.closed ? 'Closed' : esc(h.open) + ' – ' + esc(h.close)) + '</b></div>';
    }).join('');

    var socials = ctx.socialLinks().map(function (sl) {
      return '<a class="social" href="' + esc(sl.url) + '" target="_blank" rel="noopener" aria-label="' +
        esc(ctx.business.name + ' on ' + sl.label) + '">' + (ICON[sl.key] || ICON.arrow) + '</a>';
    }).join('');

    var cards = [];
    if (c.phone) cards.push('<div class="info-card reveal"><div class="info-ic">' + ICON.phone + '</div>' +
      '<div><h3>' + esc(labels.phone || 'Phone') + '</h3>' +
      '<a href="' + esc(ctx.telLink()) + '">' + esc(c.phone) + '</a>' +
      (c.phoneLabel ? '<p style="color:var(--text-3);font-size:13px">' + esc(c.phoneLabel) + '</p>' : '') +
      (c.phone2 ? '<a href="tel:+' + esc(R.digits(c.phone2)) + '">' + esc(c.phone2) + '</a>' : '') +
      '</div></div>');

    if (c.whatsapp || c.phone) cards.push('<div class="info-card reveal"><div class="info-ic">' + ICON.whatsapp + '</div>' +
      '<div><h3>' + esc(labels.whatsapp || 'WhatsApp') + '</h3>' +
      '<a href="' + esc(ctx.waLink()) + '" target="_blank" rel="noopener">' +
      esc(c.whatsapp || c.phone) + '</a>' +
      '<p style="color:var(--text-3);font-size:13px">Usually the fastest way to reach us.</p></div></div>');

    if (c.email) cards.push('<div class="info-card reveal"><div class="info-ic">' + ICON.mail + '</div>' +
      '<div><h3>' + esc(labels.email || 'Email') + '</h3>' +
      '<a href="' + esc(ctx.mailLink()) + '">' + esc(c.email) + '</a>' +
      (c.email2 ? '<a href="mailto:' + esc(c.email2) + '">' + esc(c.email2) + '</a>' : '') + '</div></div>');

    if (ctx.addressLines().length) cards.push('<div class="info-card reveal"><div class="info-ic">' + ICON.pin + '</div>' +
      '<div><h3>' + esc(labels.address || 'Find us') + '</h3>' +
      '<a href="' + esc(c.mapLink || '#') + '" target="_blank" rel="noopener">' +
      ctx.addressLines().map(esc).join('<br>') + '</a></div></div>');

    var booking = ctx.business.bookingApp || {};
    if (booking.name) cards.push('<div class="info-card reveal"><div class="info-ic">' + ICON.calendar + '</div>' +
      '<div><h3>' + esc(labels.booking || 'Class bookings') + '</h3>' +
      (booking.url
        ? '<a href="' + esc(booking.url) + '" target="_blank" rel="noopener">' + esc(booking.name) + '</a>'
        : '<p>' + esc(booking.name) + '</p>') +
      (booking.note ? '<p style="color:var(--text-3);font-size:13px">' + esc(booking.note) + '</p>' : '') +
      '</div></div>');

    if (socials) cards.push('<div class="info-card reveal"><div class="info-ic">' + ICON.instagram + '</div>' +
      '<div><h3>' + esc(labels.social || 'Follow us') + '</h3>' +
      '<div class="socials mt-s">' + socials + '</div></div></div>');

    var interests = (p.interests || []).map(function (i) {
      return '<option value="' + esc(i) + '">' + esc(i) + '</option>'; }).join('');

    out += '<section class="section"><div class="wrap"><div class="grid g2" style="align-items:start;gap:clamp(28px,5vw,64px)">' +

      '<div>' +
        head(form) +
        '<form class="form reveal" id="contactForm" novalidate>' +
          '<div class="grid g2">' +
            '<div class="field"><label for="cfName">Your name <span class="req">*</span></label>' +
              '<input class="input" type="text" id="cfName" name="name" autocomplete="name" required>' +
              '<span class="field-err">Please tell us your name.</span></div>' +
            '<div class="field"><label for="cfPhone">Phone <span class="req">*</span></label>' +
              '<input class="input" type="tel" id="cfPhone" name="phone" autocomplete="tel" required>' +
              '<span class="field-err">We need a number to call you back on.</span></div>' +
          '</div>' +
          '<div class="field"><label for="cfEmail">Email</label>' +
            '<input class="input" type="email" id="cfEmail" name="email" autocomplete="email">' +
            '<span class="field-err">That email address does not look right.</span></div>' +
          '<div class="field"><label for="cfInterest">What are you after?</label>' +
            '<select class="select" id="cfInterest" name="interest">' + interests + '</select></div>' +
          '<div class="field"><label for="cfMessage">Message <span class="req">*</span></label>' +
            '<textarea class="textarea" id="cfMessage" name="message" required ' +
              'placeholder="Tell us what you would like to know."></textarea>' +
            '<span class="field-err">Please write us a short message.</span></div>' +
          '<div class="hp" aria-hidden="true"><label for="cfWebsite">Leave this empty</label>' +
            '<input id="cfWebsite" name="website" type="text" tabindex="-1" autocomplete="off"></div>' +
          '<div class="form-status" id="cfStatus" role="status" aria-live="polite"></div>' +
          '<button class="btn btn-primary btn-lg" type="submit" id="cfSubmit">' +
            esc(form.submit || 'Send message') + ICON.arrow + '</button>' +
          '<p class="form-note">Or reach us straight away on ' +
            (c.phone ? '<a href="' + esc(ctx.telLink()) + '">' + esc(c.phone) + '</a>' : 'the number above') +
            '. We answer WhatsApp fastest.</p>' +
        '</form>' +
      '</div>' +

      '<div class="stack" style="gap:14px">' +
        cards.join('') +
        (hoursRows ? '<div class="info-card reveal" style="display:block">' +
          '<h3 style="font-family:var(--font-head);font-size:1.05rem;text-transform:uppercase;letter-spacing:.04em;margin-bottom:12px">' +
          esc(labels.hours || 'Trading hours') + '</h3>' +
          '<div class="hours-list">' + hoursRows + '</div></div>' : '') +
      '</div>' +

    '</div></div></section>';

    if (c.mapEmbed) {
      out += '<section class="section section-steel"><div class="wrap">' +
        head({ eyebrow: 'Directions', title: p.mapTitle || 'Where to find us' }) +
        '<div class="map-frame reveal"><iframe src="' + esc(c.mapEmbed) +
          '" title="Map showing ' + esc(ctx.business.name) + '" loading="lazy" ' +
          'referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>' +
        (c.mapLink ? '<div class="row mt-m"><a class="btn btn-outline" href="' + esc(c.mapLink) +
          '" target="_blank" rel="noopener">' + ICON.pin + 'Open in Google Maps</a></div>' : '') +
      '</div></section>';
    }

    return out;
  };

  /* ---------------------------------------------------- PRIVACY / TERMS */
  var legalPage = function (key) {
    return function (ctx) {
      var p = ctx.copy(key);
      var label = (p.hero && p.hero.title) || key;
      return hero(p.hero, crumb(key, label)) +
        '<section class="section"><div class="wrap wrap-narrow">' +
          (p.updated ? '<p class="chip reveal" style="margin-bottom:26px">Last updated ' +
            esc(R.longDate(p.updated)) + '</p>' : '') +
          '<div class="prose reveal">' + R.richText(p.body) + '</div>' +
        '</div></section>';
    };
  };
  PAGES.privacy = legalPage('privacy');
  PAGES.terms = legalPage('terms');

  /** Render one page. Unknown page names fall back to the homepage. */
  R.render = function (store, page, query) {
    var ctx = R.context(store, page);
    ctx.query = query || {};
    var fn = PAGES[page] || PAGES.index;
    return fn(ctx);
  };

})(typeof window !== 'undefined' ? window : globalThis);

/* ======================================================================
   THE MEMBER AREA

   The second of the site's two logins. A member signs up here, signs in
   here, and sees their own membership and nothing else.

   Every renderer below takes the member's own record and draws it. None
   of them can reach another member's data, because the database will not
   return it — see supabase-members.sql. This file is the part a curious
   visitor can read and rewrite, so nothing here is load-bearing for
   security.
   ====================================================================== */
(function (root) {
  'use strict';
  var R = root.CFIRender;
  var esc = R.esc, ICON = R.ICON, money = R.money;
  var PAGES = R.pages = R.pages || {};

  /* How many days until a date, or negative when it has gone by. */
  function daysUntil(date) {
    if (!date) return null;
    var then = new Date(date + 'T00:00:00');
    if (isNaN(then.getTime())) return null;
    var now = new Date(); now.setHours(0, 0, 0, 0);
    return Math.round((then - now) / 86400000);
  }

  var STATUS = {
    pending:   { label: 'Awaiting approval', tone: 'warn',
                 note: 'Your account is with us. A coach will activate it once your first payment is arranged.' },
    active:    { label: 'Active',    tone: 'ok',   note: '' },
    paused:    { label: 'Paused',    tone: 'warn',
                 note: 'Your membership is on hold. Speak to a coach when you are ready to start again.' },
    cancelled: { label: 'Cancelled', tone: 'dan',
                 note: 'This membership has ended. You are welcome back any time.' }
  };

  /* ---- the signed-out screen: sign in, sign up, forgot ---------------- */
  R.accountAuth = function (ctx, mode) {
    mode = mode || 'in';
    var b = ctx.business;

    var tab = function (key, label) {
      return '<button type="button" class="acc-tab' + (mode === key ? ' on' : '') +
        '" data-mode="' + key + '">' + label + '</button>';
    };

    var field = function (id, label, type, autocomplete, hint) {
      return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' +
        '<input class="input" id="' + id + '" type="' + type + '"' +
        (autocomplete ? ' autocomplete="' + autocomplete + '"' : '') + '>' +
        (hint ? '<span class="form-note">' + esc(hint) + '</span>' : '') +
        '<span class="field-err"></span></div>';
    };

    var forms =
      '<form class="form' + (mode === 'in' ? '' : ' hidden') + '" id="accSignIn" novalidate>' +
        field('siEmail', 'Email address', 'email', 'username') +
        field('siPass', 'Password', 'password', 'current-password') +
        '<div class="form-status" id="accStatus" role="status" aria-live="polite"></div>' +
        '<button class="btn btn-primary btn-lg btn-block" type="submit">Sign in</button>' +
        '<button class="btn btn-ghost btn-block" type="button" data-mode="forgot" ' +
          'style="font-size:13px">Forgot your password?</button>' +
      '</form>' +

      '<form class="form' + (mode === 'up' ? '' : ' hidden') + '" id="accSignUp" novalidate>' +
        field('suName', 'Your name', 'text', 'name') +
        field('suPhone', 'Phone number', 'tel', 'tel') +
        field('suEmail', 'Email address', 'email', 'username') +
        field('suPass', 'Choose a password', 'password', 'new-password', 'At least eight characters.') +
        '<div class="form-status" id="accStatusUp" role="status" aria-live="polite"></div>' +
        '<button class="btn btn-primary btn-lg btn-block" type="submit">Create my account</button>' +
        '<p class="form-note">Creating an account does not start a membership. ' +
          'A coach activates it once your first payment is arranged.</p>' +
      '</form>' +

      '<form class="form' + (mode === 'forgot' ? '' : ' hidden') + '" id="accForgot" novalidate>' +
        field('fgEmail', 'Email address', 'email', 'username',
              'We will send you a link to set a new password.') +
        '<div class="form-status" id="accStatusFg" role="status" aria-live="polite"></div>' +
        '<button class="btn btn-primary btn-lg btn-block" type="submit">Send the link</button>' +
        '<button class="btn btn-ghost btn-block" type="button" data-mode="in" ' +
          'style="font-size:13px">Back to signing in</button>' +
      '</form>';

    return '<section class="section"><div class="wrap">' +
      '<div class="acc-card reveal">' +
        '<div class="acc-head">' +
          (b.logo ? '<img src="' + esc(R.media(b.logo)) + '" alt="" width="52" height="52">' : '') +
          '<h2>Member area</h2>' +
          '<p>Your membership, your payment dates and your own details. ' +
             'This is not the same login as the one that runs the website.</p>' +
        '</div>' +
        '<div class="acc-tabs">' + tab('in', 'Sign in') + tab('up', 'Create an account') + '</div>' +
        forms +
        /* The other login. Members are the audience here, so it is a
           footnote rather than a second front door — but somebody who
           runs the box should not have to guess where their portal is. */
        '<p class="acc-other">This is the member area. ' +
          'The website itself is managed from the owner portal.</p>' +
      '</div>' +
    '</div></section>';
  };

  /* ---- the signed-in dashboard --------------------------------------- */
  R.accountDashboard = function (ctx, member, payments) {
    payments = payments || [];
    var st = STATUS[member.status] || STATUS.pending;
    var due = daysUntil(member.next_payment_at);
    var active = member.status === 'active';

    /* The next payment line is the thing a member opens this page for, so
       it says what it means rather than printing a bare date. */
    var dueText = '', dueTone = '';
    if (!active) {
      dueText = 'Nothing due while your membership is ' + st.label.toLowerCase() + '.';
    } else if (due === null) {
      dueText = 'No date set yet. A coach will confirm it.';
    } else if (due < 0) {
      dueText = Math.abs(due) + ' day' + (Math.abs(due) === 1 ? '' : 's') + ' overdue';
      dueTone = 'dan';
    } else if (due === 0) {
      dueText = 'Due today'; dueTone = 'warn';
    } else if (due <= 7) {
      dueText = 'Due in ' + due + ' day' + (due === 1 ? '' : 's'); dueTone = 'warn';
    } else {
      dueText = 'Due in ' + due + ' days';
    }

    var tile = function (label, value, sub, tone) {
      return '<div class="acc-tile' + (tone ? ' ' + tone : '') + '">' +
        '<span>' + esc(label) + '</span>' +
        '<b>' + esc(value) + '</b>' +
        (sub ? '<small>' + esc(sub) + '</small>' : '') +
      '</div>';
    };

    var row = function (label, value) {
      return '<div class="hours-row"><span>' + esc(label) + '</span><b>' + esc(value || '—') + '</b></div>';
    };

    var out = '<section class="section"><div class="wrap">' +

      '<div class="acc-top reveal">' +
        '<div>' +
          '<p class="eyebrow">Member area</p>' +
          '<h2 class="sec-title">' + esc(member.full_name || 'Welcome back') + '</h2>' +
          '<p class="sec-intro">' + esc(member.email) + '</p>' +
        '</div>' +
        '<div class="row">' +
          '<span class="chip chip-' + st.tone + '">' + esc(st.label) + '</span>' +
          '<button class="btn btn-ghost btn-sm" id="accSignOut">Sign out</button>' +
        '</div>' +
      '</div>';

    if (st.note) {
      out += '<div class="acc-note reveal">' + ICON.info + '<div>' + esc(st.note) + '</div></div>';
    }

    out += '<div class="acc-tiles reveal">' +
        tile('Your package', member.membership_name || 'Not set yet',
             member.payment_amount ? money(member.payment_amount) + ' per ' + (member.payment_period || 'month') : '') +
        tile('Member since', member.started_at ? R.longDate(member.started_at) : 'Not started yet', '') +
        tile('Next payment',
             active && member.next_payment_at ? R.longDate(member.next_payment_at) : '—',
             dueText, dueTone) +
        tile('Payments made', String(payments.length),
             payments.length ? 'Last on ' + R.longDate(payments[0].paid_on) : 'None recorded yet') +
      '</div>';

    /* payment history */
    out += '<div class="grid g2 mt-l" style="align-items:start">' +
      '<div class="card"><div class="card-body">' +
        '<h3 style="font-family:var(--font-head);text-transform:uppercase;margin-bottom:16px">Payment history</h3>' +
        (payments.length
          ? '<div class="compare-wrap"><table class="compare"><thead><tr>' +
              '<th scope="col">Paid</th><th scope="col">Amount</th><th scope="col">Covers</th>' +
            '</tr></thead><tbody>' +
            payments.map(function (p) {
              return '<tr><th scope="row">' + esc(R.longDate(p.paid_on)) + '</th>' +
                '<td>' + esc(money(p.amount)) + '</td>' +
                '<td>' + (p.period_start
                  ? esc(R.longDate(p.period_start)) + (p.period_end ? ' – ' + esc(R.longDate(p.period_end)) : '')
                  : '—') + '</td></tr>';
            }).join('') +
            '</tbody></table></div>'
          : '<p style="color:var(--text-3);font-size:14px;margin:0">Nothing recorded yet. ' +
            'Payments appear here as a coach records them.</p>') +
      '</div></div>' +

      '<div class="card"><div class="card-body">' +
        '<h3 style="font-family:var(--font-head);text-transform:uppercase;margin-bottom:16px">Your details</h3>' +
        '<form class="form" id="accProfile" novalidate>' +
          '<div class="field"><label for="pfName">Your name</label>' +
            '<input class="input" id="pfName" type="text" value="' + esc(member.full_name) + '"></div>' +
          '<div class="field"><label for="pfPhone">Phone</label>' +
            '<input class="input" id="pfPhone" type="tel" value="' + esc(member.phone) + '"></div>' +
          '<div class="grid g2">' +
            '<div class="field"><label for="pfEmName">Emergency contact</label>' +
              '<input class="input" id="pfEmName" type="text" value="' + esc(member.emergency_name) + '"></div>' +
            '<div class="field"><label for="pfEmPhone">Their number</label>' +
              '<input class="input" id="pfEmPhone" type="tel" value="' + esc(member.emergency_phone) + '"></div>' +
          '</div>' +
          '<div class="field"><label for="pfMed">Anything we should know</label>' +
            '<textarea class="textarea" id="pfMed" style="min-height:90px" ' +
              'placeholder="Injuries, conditions, anything a coach should scale around">' +
              esc(member.medical_notes) + '</textarea>' +
            '<span class="form-note">Only the coaches see this.</span></div>' +
          '<div class="form-status" id="accProfileStatus" role="status" aria-live="polite"></div>' +
          '<button class="btn btn-primary" type="submit">Save my details</button>' +
        '</form>' +
      '</div></div>' +
    '</div>';

    /* What a member cannot change here, said plainly rather than left to
       be discovered by trying. */
    out += '<div class="acc-note mt-l reveal">' + ICON.info + '<div>' +
      'Your package, dates and amounts are set by the box. If something above is wrong, ' +
      (ctx.contact.whatsapp || ctx.contact.phone
        ? 'message us on <a href="' + esc(ctx.waLink('Hi, I think something on my member account is wrong.')) +
          '" target="_blank" rel="noopener">WhatsApp</a>'
        : 'speak to a coach') +
      ' and we will correct it.</div></div>';

    out += '</div></section>';
    return out;
  };

  /* The page shell. cfi-app.js swaps in whichever of the two states
     applies once it knows whether anybody is signed in. */
  PAGES.account = function (ctx) {
    var p = ctx.copy('account');
    return R.pageHero(p.hero, R.crumbTrail('account', 'Member area')) +
      '<div id="accountRoot">' +
        '<section class="section"><div class="wrap">' +
          '<div class="acc-card"><div class="acc-head">' +
            '<h2>Member area</h2><p>Loading your membership…</p>' +
          '</div></div>' +
        '</div></section>' +
      '</div>';
  };

  R.accountStatusMap = STATUS;
  R.daysUntil = daysUntil;

})(typeof window !== 'undefined' ? window : globalThis);
