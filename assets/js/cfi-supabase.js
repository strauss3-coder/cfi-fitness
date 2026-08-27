/**
 * cfi-supabase.js
 * The one place the website talks to the database.
 *
 * HOW CONTENT REACHES THIS SITE
 * -----------------------------
 * The CMS portal is the source of truth. Nothing on any page carries its
 * own copy in the markup — every heading, price, class time, photograph and
 * paragraph is written in by cfi-render.js from the store this file builds.
 *
 * The store is built in two passes:
 *
 *   1. cfi-data.js is loaded first and seeds the store with the last
 *      generated snapshot. The page paints from it immediately, so a
 *      visitor never watches an empty layout fill in, and the whole site
 *      still works with the database switched off entirely.
 *
 *   2. This file then reads the live database. The moment it answers, the
 *      live rows replace the snapshot and every page repaints. Live data
 *      always wins.
 *
 * WHEN THE DATABASE IS AUTHORITATIVE
 * ----------------------------------
 * An empty table has two very different meanings: "the owner deleted
 * everything" and "the seed has not been run yet". Guessing wrong either
 * blanks a live site or ignores a real deletion. site_settings decides it:
 * if that table has rows the database is live and an empty collection is
 * honoured; if it does not, the whole snapshot stands.
 *
 * THE PUBLISHABLE KEY IS MEANT TO BE HERE
 * ---------------------------------------
 * It is designed to sit in public website source. Row level security is
 * what protects the data: a visitor may read published content and insert
 * one enquiry or booking, and nothing else. They cannot read enquiries
 * back, cannot see draft posts, and cannot write to any content table.
 * The service_role key must never appear in this file.
 */

(function (window) {
  'use strict';

  /* ------------------------------------------------------------------
     CONNECTING THIS SITE TO YOUR PORTAL — the only edit needed at launch.

     Paste your Supabase project URL and your PUBLISHABLE key below. Both
     are on Project Settings -> API in your Supabase dashboard.

     The publishable key is designed to sit in public website source. The
     service_role key is not, and must never appear here — it bypasses
     every security rule in the database.

     Until these are filled in the site runs entirely on cfi-data.js, which
     is a complete copy of the content, so nothing is broken in the
     meantime — the site simply stops following the portal.

     A deployment that would rather not edit this file can set
     window.CFI_CONFIG = { url, key } in a script tag before this one
     loads; anything set there wins.
     ------------------------------------------------------------------ */
  var CONFIG = window.CFI_CONFIG || {};

  var SUPABASE_URL = CONFIG.url || '';
  var SUPABASE_KEY = CONFIG.key || '';

  var TIMEOUT_MS = 7000;

  /* Every collection the site reads, and the view it comes from. Adding a
     content type to the site is one line here and one renderer. */
  var SOURCES = {
    coaches:       'website_coaches',
    classes:       'website_classes',
    timetable:     'website_timetable',
    memberships:   'website_memberships',
    ptPackages:    'website_pt',
    events:        'website_events',
    gallery:       'website_gallery',
    testimonials:  'website_testimonials',
    posts:         'website_posts',
    faqs:          'website_faqs',
    pageSections:  'website_sections',
    seo:           'website_seo',
    announcements: 'website_announcements'
  };

  var configured = function () { return Boolean(SUPABASE_URL && SUPABASE_KEY); };

  function request(path, options) {
    options = options || {};
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
    return fetch(SUPABASE_URL + '/rest/v1/' + path, {
      method: options.method || 'GET',
      headers: Object.assign({
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY
      }, options.headers || {}),
      body: options.body,
      signal: controller.signal
    }).finally(function () { clearTimeout(timer); });
  }

  /** Read a table or view. Returns null on any failure, never throws. */
  function select(path) {
    if (!configured()) return Promise.resolve(null);
    return request(path)
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (rows) { return Array.isArray(rows) ? rows : null; })
      .catch(function () { return null; });
  }

  /**
   * Insert one row. Used by the contact form and the booking form, which
   * are the only two things a visitor is allowed to write.
   * Resolves true when it was stored, false otherwise — it never throws,
   * because the visitor must still get a sensible outcome either way.
   */
  function insert(table, row) {
    if (!configured()) {
      console.info('[cfi] Not connected to a database yet; ' + table + ' not stored.', row);
      return Promise.resolve(false);
    }
    return request(table, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          console.error('[cfi] ' + table + ' rejected:', res.status, t);
          return false;
        });
      }
      return true;
    }).catch(function (err) {
      console.error('[cfi] ' + table + ' failed to send:', err);
      return false;
    });
  }

  /* ==================================================================
     MEMBER ACCOUNTS

     A second, entirely separate kind of login from the owner's CMS
     portal. A member signs up here, signs in here, and sees their own
     membership and nothing else.

     What stops a member seeing anything else is not this file - it is
     row level security in the database. Every policy on the member
     tables is scoped to auth.uid(), and every content table's write
     policy requires is_owner(), which is false for a member. This code
     could be rewritten by anyone with the browser console open and it
     would change nothing about what the database is willing to hand
     over.
     ================================================================== */

  var SESSION_KEY = 'cfi_member_session';
  var session = null;

  function loadSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      session = raw ? JSON.parse(raw) : null;
    } catch (e) { session = null; }
    return session;
  }

  function saveSession(s) {
    session = s;
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* a private window cannot store it; the tab still works */ }
  }

  loadSession();

  /** The key to send. A signed-in member's token, or the public one. */
  function bearer() {
    return (session && session.access_token) || SUPABASE_KEY;
  }

  function authFetch(path, options) {
    options = options || {};
    return fetch(SUPABASE_URL + path, {
      method: options.method || 'GET',
      headers: Object.assign({
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + bearer(),
        'Content-Type': 'application/json'
      }, options.headers || {}),
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  }

  /* Reads the reason out of whatever shape the error arrived in. GoTrue
     uses `msg`, PostgREST uses `message`, and a bare string happens too. */
  function reasonFrom(body, status) {
    try {
      var j = typeof body === 'string' ? JSON.parse(body) : body;
      return j.msg || j.message || j.error_description || j.error ||
             j.hint || ('Request failed with status ' + status);
    } catch (e) {
      return String(body || '').slice(0, 200) || ('Request failed with status ' + status);
    }
  }

  /* Access tokens last an hour. Renewing on a 401 keeps a member signed
     in across a long visit without them ever seeing it happen. */
  function refresh() {
    if (!session || !session.refresh_token) return Promise.resolve(false);
    return authFetch('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', body: { refresh_token: session.refresh_token }
    }).then(function (res) {
      if (!res.ok) { saveSession(null); return false; }
      return res.json().then(function (r) {
        saveSession({
          access_token: r.access_token, refresh_token: r.refresh_token,
          email: (r.user && r.user.email) || session.email, at: Date.now()
        });
        return true;
      });
    }).catch(function () { return false; });
  }

  /* Deliberately not called `request`. The anonymous reader higher up this
     file already owns that name, and a second function declaration with the
     same name silently replaces the first rather than clashing — which took
     every public read on the site with it the first time this was written.
     The two are genuinely different: that one prepends /rest/v1/ and gives
     up quietly, this one takes a full path and renews an expired token. */
  function authRequest(path, options, retried) {
    return authFetch(path, options).then(function (res) {
      if (res.status === 401 && session && !retried) {
        return refresh().then(function (ok) {
          if (!ok) throw new Error('Your session has expired. Please sign in again.');
          return authRequest(path, options, true);
        });
      }
      if (!res.ok) {
        return res.text().then(function (t) { throw new Error(reasonFrom(t, res.status)); });
      }
      if (res.status === 204) return null;
      return res.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }

  var Account = {
    /** The signed-in member's email, or '' when nobody is signed in. */
    get email() { return (session && session.email) || ''; },

    /** true when a member session is being held. */
    get signedIn() { return Boolean(session && session.access_token); },

    isConfigured: configured,

    /**
     * Create an account. Depending on the project's settings this either
     * signs them straight in or sends a confirmation email — the caller
     * is told which, because "did anything happen?" is the worst possible
     * outcome of pressing Sign up.
     */
    signUp: function (email, password, fullName, phone) {
      if (!configured()) return Promise.reject(new Error('This website is not connected to a database yet.'));
      return authFetch('/auth/v1/signup', {
        method: 'POST',
        body: { email: email, password: password, data: { full_name: fullName || '', phone: phone || '' } }
      }).then(function (res) {
        return res.text().then(function (t) {
          if (!res.ok) throw new Error(reasonFrom(t, res.status));
          var r = t ? JSON.parse(t) : {};
          if (r.access_token) {
            saveSession({ access_token: r.access_token, refresh_token: r.refresh_token,
                          email: (r.user && r.user.email) || email, at: Date.now() });
            return { signedIn: true };
          }
          return { signedIn: false, confirmEmail: true };
        });
      });
    },

    signIn: function (email, password) {
      if (!configured()) return Promise.reject(new Error('This website is not connected to a database yet.'));
      return authFetch('/auth/v1/token?grant_type=password', {
        method: 'POST', body: { email: email, password: password }
      }).then(function (res) {
        return res.text().then(function (t) {
          if (!res.ok) throw new Error(reasonFrom(t, res.status));
          var r = JSON.parse(t);
          saveSession({ access_token: r.access_token, refresh_token: r.refresh_token,
                        email: (r.user && r.user.email) || email, at: Date.now() });
          return true;
        });
      });
    },

    /* Turn whatever a recovery link carried into a real session.

       Two of the three shapes need a round trip. `token_hash` goes to the
       verify endpoint; a PKCE `code` goes to the token endpoint. Both are
       tried rather than guessed at, because which one a project sends
       depends on settings that are easy to change and easy to forget. */
    redeemLink: function (link) {
      var attempts = [];

      if (link.token_hash || link.token) {
        attempts.push(['/auth/v1/verify', {
          type: link.type || 'recovery',
          token_hash: link.token_hash || link.token
        }]);
      }
      if (link.code) {
        attempts.push(['/auth/v1/token?grant_type=pkce', {
          auth_code: link.code,
          code_verifier: (function () {
            try { return localStorage.getItem('cfi_pkce_verifier') || ''; }
            catch (e) { return ''; }
          })()
        }]);
      }
      if (!attempts.length) return Promise.reject(new Error('That link carried nothing to sign you in with.'));

      var lastError = null;
      var tryNext = function (i) {
        if (i >= attempts.length) {
          return Promise.reject(lastError || new Error('That link could not be used.'));
        }
        return authFetch(attempts[i][0], { method: 'POST', body: attempts[i][1] })
          .then(function (res) {
            return res.text().then(function (t) {
              if (!res.ok) { lastError = new Error(reasonFrom(t, res.status)); return tryNext(i + 1); }
              var r = JSON.parse(t || '{}');
              if (!r.access_token) { lastError = new Error('No session came back.'); return tryNext(i + 1); }
              saveSession({ access_token: r.access_token, refresh_token: r.refresh_token || '',
                            email: (r.user && r.user.email) || '', at: Date.now() });
              return true;
            });
          })
          .catch(function (e) { lastError = e; return tryNext(i + 1); });
      };
      return tryNext(0);
    },

    /* Adopt a session handed over in a URL — how Supabase returns from a
       password reset or a magic link. */
    adoptSession: function (s) {
      saveSession({ access_token: s.access_token, refresh_token: s.refresh_token || '',
                    email: s.email || '', at: Date.now() });
    },

    signOut: function () {
      var had = session;
      saveSession(null);
      if (!had) return Promise.resolve();
      return fetch(SUPABASE_URL + '/auth/v1/logout', {
        method: 'POST',
        headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + had.access_token }
      }).catch(function () { /* the local session is gone either way */ });
    },

    /* Say where the link should come back to rather than relying on the
       project's Site URL being right. Site URL ships as localhost:3000 on
       a new project, and a reset that lands there looks to the person
       clicking it exactly like a reset that failed. */
    resetPassword: function (email) {
      return authFetch('/auth/v1/recover', {
        method: 'POST',
        body: {
          email: email,
          redirect_to: location.origin + location.pathname
        }
      })
        .then(function (res) {
          if (!res.ok) return res.text().then(function (t) { throw new Error(reasonFrom(t, res.status)); });
          return true;
        });
    },

    changePassword: function (password) {
      return authRequest('/auth/v1/user', { method: 'PUT', body: { password: password } });
    },

    /** Which of the two portals this account belongs to. */
    whoami: function () {
      return authRequest('/rest/v1/rpc/whoami', { method: 'POST', body: {} });
    },

    /** Creates the member record on first sign-in, and returns it. */
    ensureProfile: function (fullName, phone) {
      return authRequest('/rest/v1/rpc/member_ensure_profile', {
        method: 'POST', body: { p_full_name: fullName || '', p_phone: phone || '' }
      });
    },

    /** The only fields a member may change about themselves. */
    updateProfile: function (patch) {
      return authRequest('/rest/v1/rpc/member_update_profile', {
        method: 'POST',
        body: {
          p_full_name: patch.full_name, p_phone: patch.phone,
          p_emergency_name: patch.emergency_name,
          p_emergency_phone: patch.emergency_phone,
          p_medical_notes: patch.medical_notes
        }
      });
    },

    /* Both of these are scoped by row level security, not by the filter
       written here — a member asking for every row still receives one. */
    membership: function () {
      return authRequest('/rest/v1/members?select=*').then(function (rows) {
        return (rows && rows[0]) || null;
      });
    },

    payments: function () {
      return authRequest('/rest/v1/member_payments?select=*&order=paid_on.desc');
    }
  };

    /* ---- the store ------------------------------------------------------ */

  var seed = window.CFI_DATA || {};
  var store = {
    live: false,
    settings: seed.settings || {},
    collections: {}
  };
  Object.keys(SOURCES).forEach(function (key) {
    store.collections[key] = Array.isArray(seed[key]) ? seed[key] : [];
  });
  store.collections.media = Array.isArray(seed.media) ? seed.media : [];

  var listeners = [];

  var CFI = {
    /** The merged content store. Renderers read from here and nowhere else. */
    data: store,

    /** A settings document: business, contact, hours, social, pages, … */
    settings: function (key) { return store.settings[key] || {}; },

    /** A collection, always an array. */
    list: function (key) { return store.collections[key] || []; },

    /** One record from a collection by id. */
    find: function (key, id) {
      var rows = CFI.list(key);
      for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return rows[i];
      return null;
    },

    /**
     * Dotted lookup into settings with a fallback, e.g.
     *   CFI.text('pages.home.hero.title', 'Train here')
     * Returns the fallback for anything missing or blank, so a key the
     * owner has cleared never renders as "undefined".
     */
    text: function (path, fallback) {
      var parts = String(path).split('.');
      var node = store.settings;
      for (var i = 0; i < parts.length; i++) {
        if (node == null || typeof node !== 'object') return fallback || '';
        node = node[parts[i]];
      }
      if (node === null || node === undefined || node === '') return fallback || '';
      return node;
    },

    /** Rows of one page_sections group, in order. */
    section: function (page, section) {
      return CFI.list('pageSections').filter(function (r) {
        return r.page === page && r.section === section;
      }).sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); });
    },

    /** The SEO row for a page name, or an empty object. */
    seoFor: function (page) {
      var rows = CFI.list('seo');
      for (var i = 0; i < rows.length; i++) if (rows[i].page === page) return rows[i];
      return {};
    },

    /** true once live database rows have replaced the snapshot. */
    isLive: function () { return store.live; },

    isConfigured: configured,

    /** Register a repaint. Called once now, and again if live data lands. */
    onData: function (fn) {
      listeners.push(fn);
      try { fn(); } catch (e) { console.error('[cfi] render failed', e); }
    },

    emit: function () {
      listeners.forEach(function (fn) {
        try { fn(); } catch (e) { console.error('[cfi] render failed', e); }
      });
    },

    /** Record a website enquiry. */
    sendEnquiry: function (payload) {
      return insert('enquiries', {
        id: 'enq_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name: payload.name || '',
        phone: payload.phone || '',
        email: payload.email || '',
        subject: payload.subject || '',
        interest: payload.interest || '',
        message: payload.message || '',
        source: payload.source || 'Website form',
        page: payload.page || (location.pathname.split('/').pop() || 'index.html'),
        status: 'unread'
      });
    },

    /** Record a class, event, trial or personal training booking request. */
    sendBooking: function (payload) {
      return insert('bookings', {
        id: 'bkg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name: payload.name || '',
        phone: payload.phone || '',
        email: payload.email || '',
        kind: payload.kind || 'class',
        reference_id: payload.referenceId || '',
        reference_title: payload.referenceTitle || '',
        date_text: payload.dateText || '',
        people: Number(payload.people) || 1,
        message: payload.message || '',
        status: 'new',
        source: 'Website'
      });
    },

    /** Exposed for the portal's connection test and for debugging. */
    refresh: load
  };

  /* ---- live load ------------------------------------------------------- */

  function load() {
    if (!configured()) return Promise.resolve(false);

    return select('site_settings?select=key,value').then(function (rows) {
      /* No settings rows means the database has never been seeded, or is
         unreachable. Either way the snapshot stands untouched. */
      if (!rows || !rows.length) return false;

      var next = {};
      rows.forEach(function (r) { next[r.key] = r.value; });
      /* Merge rather than replace: a settings key the owner has not saved
         yet keeps its snapshot value instead of disappearing. */
      Object.keys(next).forEach(function (k) { store.settings[k] = next[k]; });

      var keys = Object.keys(SOURCES);
      return Promise.all(keys.map(function (k) {
        return select(SOURCES[k] + '?select=*');
      })).then(function (results) {
        keys.forEach(function (k, i) {
          /* null means the request failed — keep what we have. An array,
             including an empty one, is the database's real answer. */
          if (results[i] !== null) store.collections[k] = results[i];
        });
        store.live = true;
        document.documentElement.setAttribute('data-cfi-source', 'live');
        CFI.emit();
        return true;
      });
    }).catch(function () { return false; });
  }

  CFI.account = Account;

  window.CFI = CFI;

  /* Kick the live read off immediately — it runs alongside the first paint
     rather than after it, so the two finish at roughly the same moment on
     a good connection. */
  if (configured()) load();
  else document.documentElement.setAttribute('data-cfi-source', 'snapshot');

})(window);
