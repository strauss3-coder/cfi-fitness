/**
 * cfi-app.js — the browser half of the website.
 *
 * cfi-render.js produces the markup; this file puts it on the page and
 * makes it behave. It runs twice on a normal load: once immediately from
 * the snapshot in cfi-data.js, and again if live CMS content arrives.
 * Everything interactive is therefore re-armed on every paint rather than
 * bound once at startup — a handler attached to a node that a repaint has
 * already replaced is the classic way this kind of page silently breaks.
 */
(function (window, document) {
  'use strict';

  var R = window.CFIRender;
  var CFI = window.CFI;
  if (!R || !CFI) return;

  var page = document.body.getAttribute('data-page') || 'index';
  var query = (function () {
    var out = {};
    (location.search || '').replace(/^\?/, '').split('&').filter(Boolean).forEach(function (pair) {
      var bits = pair.split('=');
      out[decodeURIComponent(bits[0])] = decodeURIComponent((bits[1] || '').replace(/\+/g, ' '));
    });
    return out;
  })();

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* ==================================================================
     PAINT
     ================================================================== */
  function paint() {
    var store = CFI.data;
    var ctx = R.context(store, page);
    ctx.query = query;

    /* head — title and metadata follow the CMS too, so an SEO change in
       the portal reaches a live page without the file being rebuilt. */
    var meta = R.head(ctx);
    if (meta.title) document.title = meta.title;
    applyMeta('description', ctx.seo().description ||
      (ctx.settings.seoDefaults || {}).description);
    applyTheme(ctx);

    /* banner */
    var bannerHost = $('#siteBanner');
    if (bannerHost) {
      bannerHost.innerHTML = R.banner(ctx);
      document.body.classList.toggle('has-banner', bannerHost.innerHTML.trim() !== '');
    }

    var navHost = $('#siteHeader');
    if (navHost) navHost.innerHTML = R.nav(ctx);

    var main = $('#main');
    if (main) main.innerHTML = R.render(store, page, query);

    var footHost = $('#siteFooter');
    if (footHost) footHost.innerHTML = R.footer(ctx);

    wire(ctx);
  }

  function applyMeta(name, content) {
    if (!content) return;
    var tag = document.querySelector('meta[name="' + name + '"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', name);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  }

  /* Brand colours set in the portal are written over the CSS tokens, so
     rebranding the site is a colour picker rather than a code change. */
  function applyTheme(ctx) {
    var a = ctx.appearance || {};
    var css = document.documentElement.style;
    if (a.accent) {
      css.setProperty('--blue', a.accent);
      css.setProperty('--blue-soft', hexAlpha(a.accent, .15));
    }
    if (a.accentBright) {
      css.setProperty('--blue-bright', a.accentBright);
      css.setProperty('--blue-glow', hexAlpha(a.accentBright, .45));
    }
    if (a.ok) css.setProperty('--ok', a.ok);
    if (a.radius) css.setProperty('--r-lg', a.radius + 'px');
  }

  function hexAlpha(hex, alpha) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex).trim());
    if (!m) return hex;
    return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' +
           parseInt(m[3], 16) + ',' + alpha + ')';
  }

  /* ==================================================================
     WIRING — everything below re-runs after every paint
     ================================================================== */
  function wire(ctx) {
    wireNav();
    wireReveal();
    wireAccordion();
    wireTimetable();
    wireFilters();
    wireLightbox(ctx);
    wireForm(ctx);
    wireAccount(ctx);
    wireFloat();
    wirePrefill(ctx);
    wireSmoothAnchors();
  }

  /* ---- navigation ---------------------------------------------------- */
  function wireNav() {
    var nav = $('#siteNav');
    var burger = $('#navBurger');
    var drawer = $('#navDrawer');
    if (!nav) return;

    var onScroll = function () { nav.classList.toggle('stuck', window.scrollY > 12); };
    onScroll();
    window.removeEventListener('scroll', window.__cfiNavScroll);
    window.__cfiNavScroll = onScroll;
    window.addEventListener('scroll', onScroll, { passive: true });

    /* "More" dropdown. Closes on outside click, on Escape and on resize,
       and returns focus to its button so keyboard use is not a dead end. */
    var moreBtn = $('#navMore');
    var moreMenu = $('#navMoreMenu');
    if (moreBtn && moreMenu) {
      var closeMore = function () {
        moreMenu.classList.remove('on');
        moreBtn.setAttribute('aria-expanded', 'false');
      };
      moreBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = moreMenu.classList.toggle('on');
        moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function (e) {
        if (!moreMenu.contains(e.target) && e.target !== moreBtn) closeMore();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && moreMenu.classList.contains('on')) { closeMore(); moreBtn.focus(); }
      });
      moreMenu.addEventListener('keydown', function (e) {
        if (e.key === 'Tab' && !e.shiftKey) {
          var links = $$('a', moreMenu);
          if (e.target === links[links.length - 1]) closeMore();
        }
      });
    }

    if (!burger || !drawer) return;

    var close = function () {
      drawer.classList.remove('on');
      drawer.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    };
    var open = function () {
      drawer.hidden = false;
      drawer.classList.add('on');
      burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
      var first = $('a', drawer);
      if (first) first.focus();
    };

    burger.addEventListener('click', function () {
      drawer.classList.contains('on') ? close() : open();
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('on')) { close(); burger.focus(); }
    });
    /* A drawer left open while the viewport grows past the breakpoint
       would otherwise cover a perfectly usable desktop nav. */
    window.addEventListener('resize', function () {
      if (window.innerWidth > 940 && drawer.classList.contains('on')) close();
    });
  }

  /* ---- reveal on scroll ---------------------------------------------- */
  var observer = null;
  function wireReveal() {
    var nodes = $$('.reveal:not(.in)');
    if (!nodes.length) return;

    if (!('IntersectionObserver' in window)) {
      /* No observer: show everything. Content must never be hidden by a
         capability the browser lacks. */
      nodes.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    nodes.forEach(function (n) {
      /* Anything already on screen at paint time is shown at once rather
         than waiting for a scroll that may never come. */
      var box = n.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.92) n.classList.add('in');
      else observer.observe(n);
    });
  }

  /* ---- FAQ accordion -------------------------------------------------- */
  function wireAccordion() {
    $$('[data-acc]').forEach(function (acc) {
      var btn = $('.acc-q', acc);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var open = acc.classList.toggle('on');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        var icon = $('svg', btn);
        if (icon) icon.innerHTML = open
          ? '<path d="M5 12h14"/>'
          : '<path d="M12 5v14M5 12h14"/>';
      });
    });
  }

  /* ---- timetable day tabs --------------------------------------------- */
  function wireTimetable() {
    var tabs = $$('.tt-day');
    if (!tabs.length) return;

    var show = function (day) {
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', t.dataset.day === String(day) ? 'true' : 'false');
      });
      $$('[data-day-panel]').forEach(function (p) {
        p.hidden = p.dataset.dayPanel !== String(day);
      });
      try { localStorage.setItem('cfi_timetable_day', String(day)); } catch (e) {}
    };

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { show(tab.dataset.day); });
      tab.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(tab);
        var next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (next < 0 || next >= tabs.length) return;
        e.preventDefault();
        tabs[next].focus();
        show(tabs[next].dataset.day);
      });
    });

    /* Remembering the last day looked at is a per-visitor convenience, so
       a browser that blocks storage simply keeps today's default. */
    try {
      var saved = localStorage.getItem('cfi_timetable_day');
      if (saved !== null && tabs.some(function (t) { return t.dataset.day === saved; })) show(saved);
    } catch (e) {}
  }

  /* ---- category filters ------------------------------------------------ */
  function wireFilters() {
    $$('[data-filter-group]').forEach(function (group) {
      var name = group.dataset.filterGroup;
      var target = $('[data-filter-target="' + name + '"]');
      if (!target) return;
      var buttons = $$('.filter', group);

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var value = btn.dataset.filter;
          buttons.forEach(function (b) {
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          $$('[data-category]', target).forEach(function (card) {
            var match = value === 'all' || card.dataset.category === value;
            card.style.display = match ? '' : 'none';
          });
        });
      });
    });
  }

  /* ---- lightbox -------------------------------------------------------- */
  function wireLightbox(ctx) {
    var triggers = $$('[data-lightbox]');
    if (!triggers.length) return;

    /* The gallery on screen is the source of order, so the preview always
       matches what was clicked even when a filter is applied. */
    var items = ctx.list('gallery');
    var box = $('#lightbox');
    if (!box) {
      box = document.createElement('div');
      box.className = 'lb';
      box.id = 'lightbox';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', 'Photo preview');
      document.body.appendChild(box);
    }

    var index = 0;
    var lastFocus = null;

    var visible = function () {
      return triggers.filter(function (t) {
        return t.offsetParent !== null;
      }).map(function (t) { return Number(t.dataset.lightbox); });
    };

    function draw() {
      var item = items[index];
      if (!item) return;
      var order = visible();
      var pos = order.indexOf(index) + 1;
      box.innerHTML =
        '<button class="lb-btn lb-close" type="button" aria-label="Close preview">' + R.ICON.close + '</button>' +
        (order.length > 1 ? '<button class="lb-btn lb-prev" type="button" aria-label="Previous">' + R.ICON.chevronL + '</button>' +
          '<button class="lb-btn lb-next" type="button" aria-label="Next">' + R.ICON.chevronR + '</button>' : '') +
        '<figure>' +
          (item.type === 'video'
            ? '<video src="' + R.esc(item.url) + '" poster="' + R.esc(item.poster || '') + '" controls autoplay playsinline></video>'
            : '<img src="' + R.esc(item.url) + '" alt="' + R.esc(item.alt || item.title || '') + '">') +
          (item.title || item.caption
            ? '<figcaption><b>' + R.esc(item.title || '') + '</b>' +
              (item.caption ? ' — ' + R.esc(item.caption) : '') + '</figcaption>' : '') +
        '</figure>' +
        (order.length > 1 ? '<span class="lb-count">' + pos + ' of ' + order.length + '</span>' : '');

      $('.lb-close', box).addEventListener('click', close);
      var prev = $('.lb-prev', box), next = $('.lb-next', box);
      if (prev) prev.addEventListener('click', function () { step(-1); });
      if (next) next.addEventListener('click', function () { step(1); });
      var focusTarget = $('.lb-close', box);
      if (focusTarget) focusTarget.focus();
    }

    function step(delta) {
      var order = visible();
      if (!order.length) return;
      var at = order.indexOf(index);
      index = order[(at + delta + order.length) % order.length];
      draw();
    }

    function open(i) {
      index = i;
      lastFocus = document.activeElement;
      box.classList.add('on');
      document.body.classList.add('no-scroll');
      draw();
    }

    function close() {
      box.classList.remove('on');
      box.innerHTML = '';
      document.body.classList.remove('no-scroll');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    triggers.forEach(function (t) {
      t.addEventListener('click', function () { open(Number(t.dataset.lightbox)); });
    });

    box.addEventListener('click', function (e) { if (e.target === box) close(); });

    document.removeEventListener('keydown', window.__cfiLbKeys);
    window.__cfiLbKeys = function (e) {
      if (!box.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', window.__cfiLbKeys);
  }

  /* ---- the member area -------------------------------------------------
     Only runs on account.html. Everything it shows comes back from the
     database already scoped to the signed-in account, so there is no
     filtering to get wrong here. */
  function wireAccount(ctx) {
    var root = $('#accountRoot');
    if (!root) return;
    var Account = CFI.account;

    if (!Account || !Account.isConfigured()) {
      root.innerHTML = '<section class="section"><div class="wrap"><div class="acc-card">' +
        '<div class="acc-head"><h2>Not available yet</h2>' +
        '<p>Member accounts need this website connected to its database. ' +
        'Phone us and we will look up your membership.</p></div></div></div></section>';
      return;
    }

    var mode = 'in';

    /* A password reset link from Supabase comes back to the site with the
       session in the URL hash, not as a normal sign-in:

         #access_token=...&refresh_token=...&type=recovery

       Nothing was reading that, so every reset link — a member's and the
       owner's alike — landed on a page that looked blank because it had
       no idea a reset was in progress. This reads it, adopts the session
       the link carries, and asks for the new password. */
    /* Supabase hands a recovery link back in one of three shapes, and which
       one depends on settings nobody thinks about until a reset lands on a
       page that does nothing:

         #access_token=…&type=recovery    the implicit flow
         ?token_hash=…&type=recovery      the verify flow, needs exchanging
         ?code=…                          PKCE, needs exchanging

       Errors arrive in either the hash or the query too. Reading only the
       hash meant a link in any other shape fell through to the sign-in
       form, which looks exactly like the link having done nothing. */
    function linkParams() {
      var out = {};
      var read = function (raw) {
        (raw || '').replace(/^[#?]/, '').split('&').filter(Boolean).forEach(function (pair) {
          var bits = pair.split('=');
          if (!bits[0]) return;
          out[decodeURIComponent(bits[0])] = decodeURIComponent((bits[1] || '').replace(/\+/g, ' '));
        });
      };
      read(location.search);
      read(location.hash);
      return out;
    }

    /* Take the token out of the address bar. It stays in history and in any
       screenshot otherwise, and it is a live credential until it is used. */
    function clearLink() {
      try { history.replaceState(null, '', location.pathname); }
      catch (e) { location.hash = ''; }
    }

    function paintRecovery(hash) {
      root.innerHTML =
        '<section class="section"><div class="wrap"><div class="acc-card">' +
          '<div class="acc-head"><h2>Choose a new password</h2>' +
            '<p>You followed a reset link. Set a new password and you are back in.</p></div>' +
          '<form class="form" id="accReset" novalidate>' +
            '<div class="field"><label for="rsPass">New password</label>' +
              '<input class="input" id="rsPass" type="password" autocomplete="new-password">' +
              '<span class="form-note">At least eight characters.</span></div>' +
            '<div class="field"><label for="rsPass2">Type it again</label>' +
              '<input class="input" id="rsPass2" type="password" autocomplete="new-password"></div>' +
            '<div class="form-status" id="rsStatus" role="status" aria-live="polite"></div>' +
            '<button class="btn btn-primary btn-lg btn-block" type="submit">Save the new password</button>' +
          '</form>' +
        '</div></div></section>';
      wireReveal();

      var form = $('#accReset', root);
      var box = $('#rsStatus', root);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var a = $('#rsPass').value, bb = $('#rsPass2').value;
        var say = function (t, tone) { box.className = 'form-status on ' + tone; box.textContent = t; };
        if (a.length < 8) return say('Use at least eight characters.', 'err');
        if (a !== bb) return say('Those two do not match.', 'err');
        var btn = $('button[type=submit]', form);
        btn.disabled = true; btn.textContent = 'Saving…';
        Account.changePassword(a).then(function () {
          clearLink();
          say('Saved. Signing you in…', 'ok');
          setTimeout(load, 700);
        }).catch(function (err) {
          btn.disabled = false; btn.textContent = 'Save the new password';
          say(friendly(err.message), 'err');
        });
      });
    }

    /* An expired or already-used link arrives with the reason in the hash
       rather than as a failed request. */
    function recoveryError(hash) {
      root.innerHTML =
        '<section class="section"><div class="wrap"><div class="acc-card">' +
          '<div class="acc-head"><h2>That link has expired</h2>' +
            '<p>' + R.esc(hash.error_description || 'Reset links are only good for a short while.') +
            ' Ask for a new one and use it straight away.</p></div>' +
          '<button class="btn btn-primary btn-lg btn-block" id="rsAgain">Back to signing in</button>' +
        '</div></div></section>';
      $('#rsAgain', root).addEventListener('click', function () { clearLink(); mode = 'forgot'; paintAuth(); });
    }



    function paintAuth(message, tone) {
      root.innerHTML = R.accountAuth(ctx, mode);
      wireReveal();
      if (message) {
        var box = $('#accStatus') || $('#accStatusUp');
        if (box) { box.className = 'form-status on ' + (tone || 'err'); box.textContent = message; }
      }

      $$('[data-mode]', root).forEach(function (b) {
        b.addEventListener('click', function () { mode = b.dataset.mode; paintAuth(); });
      });

      var say = function (id, text, tone) {
        var box = $(id, root);
        if (!box) return;
        box.className = 'form-status on ' + tone;
        box.innerHTML = text;
      };
      var busy = function (form, on, label) {
        var btn = $('button[type="submit"]', form);
        btn.disabled = on;
        btn.textContent = on ? 'Please wait…' : label;
      };

      var signIn = $('#accSignIn', root);
      if (signIn) signIn.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = $('#siEmail').value.trim(), pass = $('#siPass').value;
        if (!email || !pass) return say('#accStatus', 'Fill in both fields.', 'err');
        busy(signIn, true);
        Account.signIn(email, pass)
          .then(function () { return load(); })
          .catch(function (err) {
            busy(signIn, false, 'Sign in');
            say('#accStatus', friendly(err.message), 'err');
          });
      });

      var signUp = $('#accSignUp', root);
      if (signUp) signUp.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = $('#suName').value.trim(), phone = $('#suPhone').value.trim();
        var email = $('#suEmail').value.trim(), pass = $('#suPass').value;
        if (!name)  return say('#accStatusUp', 'Tell us your name.', 'err');
        if (!email) return say('#accStatusUp', 'We need an email address.', 'err');
        if (pass.length < 8) return say('#accStatusUp', 'Use at least eight characters.', 'err');
        busy(signUp, true);
        Account.signUp(email, pass, name, phone)
          .then(function (r) {
            if (r.signedIn) return Account.ensureProfile(name, phone).then(load);
            busy(signUp, false, 'Create my account');
            say('#accStatusUp',
              'Account created. Check ' + R.esc(email) + ' for a confirmation link, then come back and sign in.',
              'ok');
          })
          .catch(function (err) {
            busy(signUp, false, 'Create my account');
            say('#accStatusUp', friendly(err.message), 'err');
          });
      });

      var forgot = $('#accForgot', root);
      if (forgot) forgot.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = $('#fgEmail').value.trim();
        if (!email) return say('#accStatusFg', 'Enter your email address.', 'err');
        busy(forgot, true);
        Account.resetPassword(email)
          .then(function () {
            busy(forgot, false, 'Send the link');
            /* Told plainly what to do when the email does not arrive or
               arrives empty, because the alternative is sitting there
               refreshing an inbox. */
            say('#accStatusFg',
              'If that address has an account, a link is on its way to it. ' +
              'It can take a minute, and it may land in spam.' +
              (ctx.contact.whatsapp || ctx.contact.phone
                ? '<br><br>Nothing arrived, or the email is empty? ' +
                  '<a href="' + R.esc(ctx.waLink('Hi, I cannot reset my member password.')) +
                  '" target="_blank" rel="noopener">Message us</a> and a coach will sort it out.'
                : ''),
              'ok');
          })
          .catch(function (err) {
            busy(forgot, false, 'Send the link');
            say('#accStatusFg', friendly(err.message), 'err');
          });
      });
    }

    /* GoTrue's wording is for developers. This is for members. */
    function friendly(msg) {
      msg = String(msg || '');
      if (/already registered|already exists/i.test(msg))
        return 'There is already an account with that address. Try signing in, or reset your password.';
      if (/invalid login credentials|invalid_grant/i.test(msg))
        return 'That email and password do not match an account.';
      if (/not confirmed/i.test(msg))
        return 'Check your inbox and click the confirmation link first.';
      if (/password/i.test(msg) && /short|least|weak/i.test(msg))
        return 'That password is too short. Use at least eight characters.';
      /* Two different rate limits arrive here and they mean opposite
         things to whoever is reading. One is "you are typing too fast";
         the other is the project's email quota, which is nothing the
         person signing up did and nothing waiting will fix on a busy day. */
      if (/email_send_rate_limit|email rate limit/i.test(msg))
        return 'We could not send the confirmation email just now — our email allowance is used up. ' +
               'Phone or WhatsApp us and we will set your account up by hand.';
      if (/rate|too many/i.test(msg))
        return 'Too many attempts. Wait a minute and try again.';
      if (/expired/i.test(msg))
        return 'Your session has expired. Please sign in again.';
      return msg;
    }

    function paintDashboard(member, payments) {
      root.innerHTML = R.accountDashboard(ctx, member, payments);
      wireReveal();

      $('#accSignOut', root).addEventListener('click', function () {
        Account.signOut().then(function () { mode = 'in'; paintAuth(); });
      });

      var form = $('#accProfile', root);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('button[type="submit"]', form);
        var box = $('#accProfileStatus', root);
        btn.disabled = true; btn.textContent = 'Saving…';
        Account.updateProfile({
          full_name: $('#pfName').value.trim(),
          phone: $('#pfPhone').value.trim(),
          emergency_name: $('#pfEmName').value.trim(),
          emergency_phone: $('#pfEmPhone').value.trim(),
          medical_notes: $('#pfMed').value.trim()
        }).then(function () {
          btn.disabled = false; btn.textContent = 'Save my details';
          box.className = 'form-status on ok';
          box.textContent = 'Saved.';
        }).catch(function (err) {
          btn.disabled = false; btn.textContent = 'Save my details';
          box.className = 'form-status on err';
          box.textContent = friendly(err.message);
        });
      });
    }

    function load() {
      var link = linkParams();

      if (link.error || link.error_description) return recoveryError(link);

      /* Shape one: the session is already in the link. */
      if (link.type === 'recovery' && link.access_token) {
        Account.adoptSession({
          access_token: link.access_token,
          refresh_token: link.refresh_token || '',
          email: ''
        });
        return paintRecovery(link);
      }

      /* Shapes two and three: the link carries something that has to be
         exchanged for a session first. */
      var pending = (link.type === 'recovery' && (link.token_hash || link.token)) || link.code;
      if (pending) {
        root.innerHTML =
          '<section class="section"><div class="wrap"><div class="acc-card">' +
            '<div class="acc-head"><h2>Checking your link</h2>' +
            '<p>One moment.</p></div></div></div></section>';
        return Account.redeemLink(link).then(function () {
          paintRecovery(link);
        }).catch(function (err) {
          recoveryError({ error_description: friendly(err.message) });
        });
      }

      if (!Account.signedIn) return paintAuth();
      return Account.whoami().then(function (who) {
        /* An owner landing here is not an error, but this is not their
           screen — say so rather than showing them an empty membership. */
        if (who && who.is_owner && !who.is_member) {
          root.innerHTML = '<section class="section"><div class="wrap"><div class="acc-card">' +
            '<div class="acc-head"><h2>You are signed in as the owner</h2>' +
            '<p>This page is the member area. The website is managed from the ' +
            'portal, not from here.</p></div>' +
            '<button class="btn btn-ghost btn-block" id="accSignOut">Sign out</button></div></div></section>';
          $('#accSignOut', root).addEventListener('click', function () {
            Account.signOut().then(function () { mode = 'in'; paintAuth(); });
          });
          return;
        }
        return Account.ensureProfile().then(function () {
          return Promise.all([Account.membership(), Account.payments()]);
        }).then(function (r) {
          var member = r[0];
          if (!member) return paintAuth('We could not load your membership. Please sign in again.', 'err');
          paintDashboard(member, r[1] || []);
        });
      }).catch(function (err) {
        /* A dead session must not strand somebody on a spinner. */
        Account.signOut().then(function () {
          paintAuth(friendly(err.message), 'err');
        });
      });
    }

    load();
  }

  /* ---- contact form ---------------------------------------------------- */
  function wireForm(ctx) {
    var form = $('#contactForm');
    if (!form) return;

    var status = $('#cfStatus', form);
    var submit = $('#cfSubmit', form);
    var copy = (ctx.copy('contact').form) || {};

    var setError = function (field, on) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('invalid', on);
    };

    var validate = function () {
      var ok = true;
      ['cfName', 'cfPhone', 'cfMessage'].forEach(function (id) {
        var el = $('#' + id, form);
        var bad = !el.value.trim();
        setError(el, bad);
        if (bad && ok) { el.focus(); ok = false; }
      });
      var email = $('#cfEmail', form);
      if (email.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) {
        setError(email, true);
        if (ok) { email.focus(); ok = false; }
      } else setError(email, false);
      return ok;
    };

    $$('.input, .textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { setError(el, false); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status';
      status.textContent = '';

      /* Honeypot. A real visitor never sees this field, so anything in it
         is a bot — answered with the success message and dropped. */
      if ($('#cfWebsite', form).value) {
        status.className = 'form-status on ok';
        status.textContent = copy.success || 'Thank you.';
        form.reset();
        return;
      }

      if (!validate()) return;

      submit.disabled = true;
      var label = submit.innerHTML;
      submit.textContent = 'Sending…';

      var payload = {
        name: $('#cfName', form).value.trim(),
        phone: $('#cfPhone', form).value.trim(),
        email: $('#cfEmail', form).value.trim(),
        interest: $('#cfInterest', form).value,
        subject: $('#cfInterest', form).value,
        message: $('#cfMessage', form).value.trim(),
        source: 'Website contact form',
        page: page + '.html'
      };

      CFI.sendEnquiry(payload).then(function (stored) {
        submit.disabled = false;
        submit.innerHTML = label;

        if (stored) {
          status.className = 'form-status on ok';
          status.textContent = copy.success || 'Thank you — your message is with us.';
          form.reset();
          return;
        }

        /* Not stored. Rather than a dead end, hand the same message to
           WhatsApp so the visitor still reaches us. */
        status.className = 'form-status on err';
        status.innerHTML = R.esc(copy.error || 'We could not send that just now.') +
          ' <a href="' + R.esc(ctx.waLink(
            'Hi ' + (ctx.business.name || '') + ', ' + payload.name + ' here. ' + payload.message
          )) + '" target="_blank" rel="noopener">Send it on WhatsApp instead</a>.';
      });
    });
  }

  /* Prefill the enquiry form from ?interest= / ?plan= / ?event= / ?slot=,
     which is what every Book and Enquire button across the site links to. */
  function wirePrefill(ctx) {
    var select = $('#cfInterest');
    var message = $('#cfMessage');
    var want = query.interest || query.plan || query.event;
    if (!want) return;

    if (select) {
      var matched = Array.prototype.slice.call(select.options).some(function (o) {
        if (o.value.toLowerCase() === want.toLowerCase()) { select.value = o.value; return true; }
        return false;
      });
      if (!matched) {
        var opt = document.createElement('option');
        opt.value = want;
        opt.textContent = want;
        select.insertBefore(opt, select.firstChild);
        select.value = want;
      }
    }

    if (message && !message.value) {
      message.value = query.slot
        ? 'I would like to book ' + want + ' on ' + query.slot + '.'
        : 'I would like to know more about ' + want + '.';
    }

    var form = $('#contactForm');
    if (form) {
      /* Land the visitor on the form they were sent to, not the top of
         the page they have already read. */
      setTimeout(function () {
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var name = $('#cfName');
        if (name) name.focus({ preventScroll: true });
      }, 260);
    }
  }

  /* ---- floating WhatsApp ----------------------------------------------- */
  function wireFloat() {
    var float = $('#waFloat');
    if (!float) return;
    var toggle = function () { float.classList.toggle('on', window.scrollY > 420); };
    toggle();
    window.removeEventListener('scroll', window.__cfiFloat);
    window.__cfiFloat = toggle;
    window.addEventListener('scroll', toggle, { passive: true });
  }

  /* ---- in-page anchors -------------------------------------------------- */
  function wireSmoothAnchors() {
    document.removeEventListener('click', window.__cfiAnchor);
    window.__cfiAnchor = function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + id);
    };
    document.addEventListener('click', window.__cfiAnchor);
  }

  /* ==================================================================
     BOOT
     ================================================================== */
  /* onData paints immediately with whatever the store holds, and again
     the moment live CMS content replaces it. */
  CFI.onData(paint);

  /* An anchor in the URL cannot be honoured until the page it points at
     has been painted. */
  if (location.hash) {
    setTimeout(function () {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 320);
  }

})(window, document);
