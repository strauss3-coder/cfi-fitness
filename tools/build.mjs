#!/usr/bin/env node
/* =========================================================================
   Turns content/ into the two artefacts that ship:

     supabase-seed-content.sql             loads the database
     cfi-website/assets/js/cfi-data.js     the offline fallback the site
                                           paints before the database answers

   Run:  node tools/build.mjs
   Safe to run any number of times. Every SQL row is an upsert keyed on a
   stable id, so re-running never duplicates anything.
   ========================================================================= */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { settings, collections } from '../content/index.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* The website is the repository root, and the portal sits in portal/.

   It used to be the other way round - the portal at the root, the site
   a folder below it - which made the public address the longer and
   stranger of the two, and meant that pointing the real domain at this
   host would have landed visitors on the staff portal. The root is what
   a domain resolves to, so the root has to be the website. */
const SITE   = ROOT;
const PORTAL = join(ROOT, 'portal');

/* ---- SQL helpers ------------------------------------------------------- */
const q = v => v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`;
const j = v => `'${JSON.stringify(v ?? []).replace(/'/g, "''")}'::jsonb`;
const n = v => Number(v) || 0;
const b = v => v ? 'true' : 'false';
const d = v => (v === '' || v == null) ? 'null' : q(v);

function upsert(table, cols, rows, render){
  if(!rows.length) return `-- ${table}: nothing to seed\n`;
  const values = rows.map((r,i) => '  (' + render(r,i).join(', ') + ')').join(',\n');
  const updates = cols.filter(c => c !== 'id')
                      .map(c => `${c} = excluded.${c}`).join(', ');
  return `insert into public.${table} (${cols.join(', ')}) values\n${values}\n` +
         `on conflict (id) do update set ${updates};\n\n`;
}

/* ---- media library, scanned from the folder that actually ships -------- */
/* Reads the JPEG/PNG header for real dimensions so the Media Library shows
   true figures rather than zeros. Anything it cannot parse reports 0, which
   the portal renders as an em dash. */
function dimensions(file){
  try{
    const buf = readFileSync(file);
    if(buf[0] === 0x89 && buf[1] === 0x50)               // PNG
      return { w:buf.readUInt32BE(16), h:buf.readUInt32BE(20) };
    if(buf[0] === 0xFF && buf[1] === 0xD8){              // JPEG
      let i = 2;
      while(i < buf.length){
        if(buf[i] !== 0xFF){ i++; continue; }
        const marker = buf[i+1];
        if(marker >= 0xC0 && marker <= 0xCF &&
           marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC)
          return { h:buf.readUInt16BE(i+5), w:buf.readUInt16BE(i+7) };
        i += 2 + buf.readUInt16BE(i+2);
      }
    }
  }catch(e){}
  return { w:0, h:0 };
}

const MIME = { '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png',
               '.webp':'image/webp', '.svg':'image/svg+xml', '.mp4':'video/mp4', '.webm':'video/webm' };
const FOLDER = { gallery:'Gallery', hero:'Hero images', brand:'Branding',
                 coaches:'Coaches', classes:'Classes', events:'Events' };

function scanMedia(){
  const out = [];
  const base = join(SITE, 'assets', 'images');
  for(const folder of readdirSync(base)){
    const dir = join(base, folder);
    if(!statSync(dir).isDirectory()) continue;
    for(const file of readdirSync(dir).sort()){
      const full = join(dir, file);
      if(!statSync(full).isFile()) continue;
      const ext = extname(file).toLowerCase();
      if(!MIME[ext]) continue;
      const url = `assets/images/${folder}/${file}`;
      const known = collections.gallery.find(g => g.url === url);
      const { w, h } = dimensions(full);
      out.push({
        id:'med_' + folder + '_' + basename(file, ext).replace(/[^a-z0-9]+/gi,'_').toLowerCase(),
        name:known ? known.title : basename(file, ext).replace(/[-_]+/g,' ').replace(/\b\w/g, c=>c.toUpperCase()),
        url, type:/mp4|webm/.test(ext) ? 'video' : 'image',
        mime:MIME[ext], size_kb:Math.round(statSync(full).size / 1024),
        width:w, height:h, folder:FOLDER[folder] || folder,
        alt:known ? known.alt : '', caption:known ? known.caption : '',
        tags:known ? known.tags : [], sort_order:out.length
      });
    }
  }
  return out;
}

const media = scanMedia();

/* ---- SQL seed ---------------------------------------------------------- */
let sql = `-- =========================================================================
-- CrossFit Indefinite — launch content
--
-- GENERATED FILE. Do not edit by hand: run node tools/build.mjs instead,
-- or export a fresh copy from the portal under Database.
--
-- Run this after supabase-schema.sql. Safe to run more than once — every
-- row is an upsert keyed on a stable id, so nothing is ever duplicated.
--
-- Generated ${new Date().toISOString().slice(0,10)}
-- =========================================================================

`;

/* settings documents, one row per key */
sql += 'insert into public.site_settings (key, value) values\n' +
  Object.entries(settings).map(([k,v]) => `  (${q(k)}, ${j(v)})`).join(',\n') +
  '\non conflict (key) do update set value = excluded.value, updated_at = now();\n\n';

sql += upsert('coaches',
  ['id','name','role','bio','photo','certifications','specialties','email','phone','instagram','featured','active','sort_order'],
  collections.coaches,
  (r,i) => [q(r.id),q(r.name),q(r.role),q(r.bio),q(r.photo),j(r.certifications),j(r.specialties),q(r.email),q(r.phone),q(r.instagram),b(r.featured),b(r.active),i]);

sql += upsert('classes',
  ['id','name','slug','category','description','benefits','difficulty','duration_min','coach_id','max_members','image','video','booking_link','featured','active','sort_order'],
  collections.classes,
  (r,i) => [q(r.id),q(r.name),q(r.slug),q(r.category),q(r.description),j(r.benefits),q(r.difficulty),n(r.duration_min),q(r.coach_id),n(r.max_members),q(r.image),q(r.video),q(r.booking_link),b(r.featured),b(r.active),i]);

sql += upsert('timetable',
  ['id','day','start_time','end_time','class_id','class_name','coach_id','coach_name','capacity','booked','status','note','active','sort_order'],
  collections.timetable,
  (r,i) => [q(r.id),n(r.day),q(r.start_time),q(r.end_time),q(r.class_id),q(r.class_name),q(r.coach_id),q(r.coach_name),n(r.capacity),n(r.booked),q(r.status),q(r.note),b(r.active),i]);

sql += upsert('memberships',
  ['id','name','tagline','price','period','sessions_note','features','tiers','compare','terms','cta_text','cta_link','image','featured','active','sort_order'],
  collections.memberships,
  (r,i) => [q(r.id),q(r.name),q(r.tagline),n(r.price),q(r.period),q(r.sessions_note),j(r.features),j(r.tiers),j(r.compare||{}),q(r.terms),q(r.cta_text),q(r.cta_link),q(r.image),b(r.featured),b(r.active),i]);

sql += upsert('pt_packages',
  ['id','name','description','sessions','price','period','features','featured','active','sort_order'],
  collections.ptPackages,
  (r,i) => [q(r.id),q(r.name),q(r.description),n(r.sessions),n(r.price),q(r.period),j(r.features),b(r.featured),b(r.active),i]);

sql += upsert('events',
  ['id','title','slug','category','description','image','video','location','starts_at','ends_at','date_text','time_text','booking_link','max_attendees','price','status','featured','active','sort_order'],
  collections.events,
  (r,i) => [q(r.id),q(r.title),q(r.slug),q(r.category),q(r.description),q(r.image),q(r.video),q(r.location),d(r.starts_at),d(r.ends_at),q(r.date_text),q(r.time_text),q(r.booking_link),n(r.max_attendees),n(r.price),q(r.status),b(r.featured),b(r.active),i]);

sql += upsert('gallery',
  ['id','type','url','poster','title','caption','alt','category','tags','album','featured','active','sort_order'],
  collections.gallery,
  (r,i) => [q(r.id),q(r.type),q(r.url),q(r.poster),q(r.title),q(r.caption),q(r.alt),q(r.category),j(r.tags),q(r.album),b(r.featured),b(r.active),i]);

sql += upsert('posts',
  ['id','title','slug','excerpt','body','category','author','image','tags','status','published_at','seo_title','seo_description','featured','active','sort_order'],
  collections.posts,
  (r,i) => [q(r.id),q(r.title),q(r.slug),q(r.excerpt),q(r.body),q(r.category),q(r.author),q(r.image),j(r.tags),q(r.status),d(r.published_at),q(r.seo_title),q(r.seo_description),b(r.featured),b(r.active),i]);

sql += upsert('faqs',
  ['id','question','answer','category','featured','active','sort_order'],
  collections.faqs,
  (r,i) => [q(r.id),q(r.question),q(r.answer),q(r.category),b(r.featured),b(r.active),i]);

sql += upsert('page_sections',
  ['id','page','section','title','body','icon','image','active','sort_order'],
  collections.pageSections,
  (r,i) => [q(r.id),q(r.page),q(r.section),q(r.title),q(r.body),q(r.icon),q(r.image),b(r.active),i]);

sql += upsert('seo',
  ['id','page','title','description','keywords','og_title','og_description','og_image','canonical','robots','active','sort_order'],
  collections.seo,
  (r,i) => [q(r.id),q(r.page),q(r.title),q(r.description),q(r.keywords),q(r.og_title),q(r.og_description),q(r.og_image),q(r.canonical),q(r.robots),b(r.active),i]);

sql += upsert('announcements',
  ['id','title','body','tone','link','link_text','starts_at','ends_at','active','sort_order'],
  collections.announcements,
  (r,i) => [q(r.id),q(r.title),q(r.body),q(r.tone),q(r.link),q(r.link_text),d(r.starts_at),d(r.ends_at),b(r.active),i]);

sql += upsert('media',
  ['id','name','url','type','mime','size_kb','width','height','folder','alt','caption','tags','sort_order'],
  media,
  (r,i) => [q(r.id),q(r.name),q(r.url),q(r.type),q(r.mime),n(r.size_kb),n(r.width),n(r.height),q(r.folder),q(r.alt),q(r.caption),j(r.tags),i]);

sql += upsert('testimonials',
  ['id','name','subject','rating','quote','story','result','photo','before_image',
   'after_image','video','source','date_text','featured','active','sort_order'],
  collections.testimonials,
  (r,i) => [q(r.id),q(r.name),q(r.subject),n(r.rating),q(r.quote),q(r.story),q(r.result),
            q(r.photo),q(r.before_image),q(r.after_image),q(r.video),q(r.source),
            q(r.date_text),b(r.featured),b(r.active),i]);

sql += `-- enquiries and bookings are deliberately not seeded: both arrive
-- from the website. The testimonials above are real Google reviews,
-- transcribed verbatim - none is invented. Member transformations stay
-- empty because those photographs belong to members.

select 'Seed loaded' as result,
       (select count(*) from public.classes)      as classes,
       (select count(*) from public.timetable)    as timetable_slots,
       (select count(*) from public.memberships)  as memberships,
       (select count(*) from public.events)       as events,
       (select count(*) from public.gallery)      as gallery,
       (select count(*) from public.posts)        as posts,
       (select count(*) from public.faqs)         as faqs,
       (select count(*) from public.media)        as media;
`;

writeFileSync(join(ROOT, 'supabase-seed-content.sql'), sql);

/* ---- website fallback -------------------------------------------------- */

/* The snapshot has to hide exactly what the website_* views hide.

   Live pages read those views, which drop anything switched off; the
   snapshot was spreading the collections raw. A row the owner had turned
   off therefore painted in the first frame before live data replaced it,
   and stayed on the page for good if the database was unreachable. The
   filters below are copied from the view definitions in the schema - if
   one changes there, change it here too. */
const asAt = new Date().toISOString().slice(0,10);
const onOrBefore = v => !v || String(v).slice(0,10) <= asAt;
const onOrAfter  = v => !v || String(v).slice(0,10) >= asAt;

const visible = {
  posts: r => r.active !== false && r.status === 'published' && onOrBefore(r.published_at),
  announcements: r => r.active !== false && onOrBefore(r.starts_at) && onOrAfter(r.ends_at)
};

const published = Object.fromEntries(Object.entries(collections).map(([key,rows]) => {
  if(!Array.isArray(rows)) return [key,rows];
  const test = visible[key] || (r => r.active !== false);
  return [key, rows.filter(test)];
}));

const data = {
  generated:new Date().toISOString(),
  settings,
  ...published,
  media
};

const fallback = `/**
 * cfi-data.js — offline fallback content
 *
 * GENERATED FILE. Do not edit by hand.
 *   node tools/build.mjs
 * or export a fresh copy from the portal: Database -> Export website fallback.
 *
 * WHAT THIS IS FOR. The CMS portal is the source of truth: every page on
 * this site reads its content from Supabase at load. This file is the copy
 * the page paints first, so a visitor never sees an empty layout while the
 * database is answering — and still sees a complete website if the database
 * is unreachable entirely. Live data always wins the moment it arrives.
 *
 * Generated ${data.generated}
 */
window.CFI_DATA = ${JSON.stringify(data, null, 1)};
`;

writeFileSync(join(SITE, 'assets', 'js', 'cfi-data.js'), fallback);

/* ---- report ------------------------------------------------------------ */
const kb = f => (statSync(f).size / 1024).toFixed(0) + ' KB';
console.log('supabase-seed-content.sql          ', kb(join(ROOT,'supabase-seed-content.sql')));
console.log('cfi-website/assets/js/cfi-data.js  ', kb(join(SITE,'assets','js','cfi-data.js')));
console.log('');
Object.entries(collections).forEach(([k,v]) => console.log('  ' + k.padEnd(16), v.length));
console.log('  ' + 'media'.padEnd(16), media.length);

/* =========================================================================
   STATIC PAGES

   The same cfi-render.js the browser uses is executed here to bake each
   page's markup into a real .html file. That is what makes the site
   complete for a crawler and readable with JavaScript switched off,
   without the markup being written twice and drifting apart.

   At runtime cfi-app.js re-renders the same regions from live CMS data, so
   these files are a snapshot, never the source of truth.
   ========================================================================= */

/* cfi-render.js is a classic script that attaches itself to globalThis. */
const renderSource = readFileSync(join(SITE, 'assets', 'js', 'cfi-render.js'), 'utf8');
(0, eval)(renderSource);
const R = globalThis.CFIRender;

/* The rendered pages get the same filtered set as the snapshot, for the
   same reason: a switched-off row must not reach the public HTML either.
   The SQL seed and the portal seed above still get everything - the
   database has to hold the row, and the owner has to be able to see it
   to switch it back on. */
const store = { settings, collections: Object.assign({}, published, { media }) };

const PAGE_FILES = [
  'index', 'about', 'classes', 'personal-training', 'timetable',
  'gallery', 'memberships', 'events', 'success-stories', 'blog',
  'faq', 'contact', 'account', 'privacy', 'terms'
];

const FONTS = 'https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap';

const STYLES = ['variables', 'styles', 'components', 'home', 'animations', 'responsive'];

function html(page){
  const ctx  = R.context(store, page);
  ctx.query  = {};
  const meta   = R.head(ctx);
  const banner = R.banner(ctx);
  const fav    = settings.business.favicon || 'assets/images/brand/favicon.svg';

  return `<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${R.esc(meta.title)}</title>
  ${meta.tags}

  <link rel="icon" href="${R.esc(fav)}" type="image/svg+xml">
  <link rel="apple-touch-icon" href="assets/images/brand/cfi-mark.svg">
  <link rel="manifest" href="manifest.json">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="${FONTS}">
  <link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="${FONTS}"></noscript>

${STYLES.map(s => `  <link rel="stylesheet" href="assets/css/${s}.css">`).join('\n')}

  <!-- .reveal starts at opacity 0 and is faded in by script as it scrolls
       into view. With scripting off nothing ever fades it in, so the whole
       page below the hero stays invisible - which defeats the point of
       baking this HTML in the first place. This turns the effect off
       entirely when there is no script to run it. -->
  <noscript><style>
    .reveal{opacity:1 !important;transform:none !important}
    .rise{animation:none !important;opacity:1 !important}
  </style></noscript>

${R.jsonLd(ctx).split('\n').map(l => '  ' + l).join('\n')}
</head>
<body data-page="${page}"${banner ? ' class="has-banner"' : ''}>

  <a class="skip" href="#main">Skip to content</a>

  <div id="siteBanner">${banner}</div>
  <div id="siteHeader">${R.nav(ctx)}</div>

  <main id="main">
${R.render(store, page, {})}
  </main>

  <div id="siteFooter">${R.footer(ctx)}</div>

  <!-- Order matters: your keys, then the snapshot, then the live
       connection, then the renderers, then the glue that puts them
       together. All deferred, so they run in this order after the
       document has parsed. -->
  <script src="assets/js/cfi-config.js" defer></script>
  <script src="assets/js/cfi-data.js" defer></script>
  <script src="assets/js/cfi-supabase.js" defer></script>
  <script src="assets/js/cfi-render.js" defer></script>
  <script src="assets/js/cfi-app.js" defer></script>
</body>
</html>
`;
}

PAGE_FILES.forEach(page => writeFileSync(join(SITE, page + '.html'), html(page)));

/* ---- robots, sitemap, manifest ----------------------------------------- */
const site = String(settings.business.website || '').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

writeFileSync(join(SITE, 'robots.txt'),
/* This is now the robots.txt a domain actually resolves to, which the
   old one at the repository root never was - only a file at the host
   root is honoured, and that root belonged to github.io. That old file
   said Disallow: /, so the day the real domain was pointed here it
   would have taken the whole site out of search.

   The portal is disallowed instead. It is a staff tool behind a login
   and has no business in anybody's search results, and neither has
   overview.html - the handover document written for the owner and their
   client, which would otherwise turn up in searches for the gym. Both
   stay reachable by anyone holding the link; they simply are not
   advertised to crawlers. */
`User-agent: *
Allow: /
Disallow: /portal/
Disallow: /overview.html

Sitemap: ${site}/sitemap.xml
`);

writeFileSync(join(SITE, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGE_FILES.filter(p => p !== 'account').map(p => {
  const loc = site + '/' + (p === 'index' ? '' : p + '.html');
  const priority = p === 'index' ? '1.0'
    : ['classes','memberships','timetable','contact'].includes(p) ? '0.9'
    : ['privacy','terms'].includes(p) ? '0.3' : '0.7';
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${['privacy','terms'].includes(p) ? 'yearly' : 'weekly'}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}).join('\n')}
${published.posts.map(p =>
`  <url>
    <loc>${site}/blog.html?post=${p.slug}</loc>
    <lastmod>${p.published_at || today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`).join('\n')}
</urlset>
`);

writeFileSync(join(SITE, 'manifest.json'), JSON.stringify({
  name: settings.business.name,
  short_name: settings.business.shortName,
  description: settings.business.description,
  start_url: '/index.html',
  display: 'standalone',
  background_color: '#06070b',
  theme_color: '#06070b',
  icons: [
    { src: 'assets/images/brand/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    { src: 'assets/images/brand/cfi-mark.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' }
  ]
}, null, 2) + '\n');

console.log('');
console.log('  pages           ', PAGE_FILES.length, '(+ robots.txt, sitemap.xml, manifest.json)');

/* =========================================================================
   PORTAL SEED

   The portal opens with the same content the database is seeded with, so
   it is never an empty shell before its first sync. This writes that seed
   straight into index.html between the two markers below — the portal
   stays one file, and there is still only one place the content is
   authored.
   ========================================================================= */

/* Database column names -> the field names the portal's records use.
   MAP.from in the portal does the same job at runtime; this mirrors it for
   the seed so the two never disagree. */
const toPortal = {
  classes: r => ({ id:r.id, name:r.name, slug:r.slug, category:r.category, description:r.description,
    benefits:r.benefits, difficulty:r.difficulty, duration:r.duration_min, coachId:r.coach_id,
    maxMembers:r.max_members, image:r.image, video:r.video, bookingLink:r.booking_link,
    featured:r.featured, active:r.active }),
  timetable: r => ({ id:r.id, day:r.day, start:r.start_time, end:r.end_time, classId:r.class_id,
    className:r.class_name, coachId:r.coach_id, coachName:r.coach_name, capacity:r.capacity,
    booked:r.booked, status:r.status, note:r.note, active:r.active }),
  memberships: r => ({ id:r.id, name:r.name, tagline:r.tagline, price:r.price, period:r.period,
    sessionsNote:r.sessions_note, features:r.features, tiers:r.tiers, compare:r.compare,
    terms:r.terms, ctaText:r.cta_text, ctaLink:r.cta_link, image:r.image, featured:r.featured, active:r.active }),
  ptPackages: r => ({ id:r.id, name:r.name, description:r.description, sessions:r.sessions,
    price:r.price, period:r.period, features:r.features, featured:r.featured, active:r.active }),
  events: r => ({ id:r.id, title:r.title, slug:r.slug, category:r.category, description:r.description,
    image:r.image, video:r.video, location:r.location, startsAt:r.starts_at, endsAt:r.ends_at,
    dateText:r.date_text, timeText:r.time_text, bookingLink:r.booking_link,
    maxAttendees:r.max_attendees, price:r.price, status:r.status, featured:r.featured, active:r.active }),
  posts: r => ({ id:r.id, title:r.title, slug:r.slug, excerpt:r.excerpt, body:r.body,
    category:r.category, author:r.author, image:r.image, tags:r.tags, status:r.status,
    publishedAt:r.published_at, seoTitle:r.seo_title, seoDescription:r.seo_description,
    featured:r.featured, active:r.active }),
  seo: r => ({ id:r.id, page:r.page, title:r.title, description:r.description, keywords:r.keywords,
    ogTitle:r.og_title, ogDescription:r.og_description, ogImage:r.og_image, canonical:r.canonical,
    robots:r.robots, active:r.active }),
  media: r => ({ id:r.id, name:r.name, url:r.url, type:r.type, mime:r.mime, sizeKb:r.size_kb,
    width:r.width, height:r.height, folder:r.folder, alt:r.alt, caption:r.caption, tags:r.tags }),
  announcements: r => ({ id:r.id, title:r.title, body:r.body, tone:r.tone, link:r.link,
    linkText:r.link_text, startsAt:r.starts_at, endsAt:r.ends_at, active:r.active }),
  testimonials: r => ({ id:r.id, name:r.name, subject:r.subject, rating:r.rating, quote:r.quote,
    story:r.story, result:r.result, photo:r.photo, beforeImage:r.before_image,
    afterImage:r.after_image, video:r.video, source:r.source, dateText:r.date_text,
    featured:r.featured, active:r.active })
};

/* No timestamp here: a build that differs from the last one only by the
   millisecond it ran makes every rebuild look like a change. The Store
   stamps meta.lastSaved at runtime, which is the figure that matters. */
const portalSeed = { ...settings, meta:{ version:1 } };
[...COLLECTION_KEYS()].forEach(key => {
  const rows = key === 'media' ? media : (collections[key] || []);
  const fn = toPortal[key];
  portalSeed[key] = rows.map(r => fn ? fn(r) : r);
});
portalSeed.enquiries = [];
portalSeed.bookings  = [];
portalSeed.activity  = [];

function COLLECTION_KEYS(){
  return ['coaches','classes','timetable','memberships','ptPackages','events','gallery',
          'testimonials','posts','faqs','pageSections','seo','media','announcements'];
}

const portalPath = join(PORTAL, 'index.html');
let portal = readFileSync(portalPath, 'utf8');
const OPEN  = '/* @@SEED-START@@ */';
const CLOSE = '/* @@SEED-END@@ */';
if (portal.includes(OPEN) && portal.includes(CLOSE)) {
  const before = portal.slice(0, portal.indexOf(OPEN) + OPEN.length);
  const after  = portal.slice(portal.indexOf(CLOSE));
  const body = '\n' + JSON.stringify(portalSeed, null, 1) + '\n';
  writeFileSync(portalPath, before + body + after);
  console.log('  portal seed     ', Object.keys(portalSeed).length, 'keys written into index.html');
} else {
  console.log('  portal seed      SKIPPED — markers not found in index.html');
}

/* =========================================================================
   ICON CHECK

   Icons are looked up by name, from code and from content rows alike, and
   a name that does not exist resolves to undefined. Concatenated into a
   template string that becomes the literal word "undefined" on the page —
   which is exactly how ICON.info shipped to the member area unnoticed.

   Cheap to check, so it is checked on every build rather than trusted.
   ========================================================================= */
{
  const iconNames = new Set(Object.keys(R.ICON));
  const problems = [];

  const renderSrc = readFileSync(join(SITE, 'assets', 'js', 'cfi-render.js'), 'utf8');
  for (const m of renderSrc.matchAll(/\bICON\.([a-zA-Z_][a-zA-Z0-9_]*)/g)) {
    if (!iconNames.has(m[1])) problems.push(`cfi-render.js references ICON.${m[1]}, which does not exist`);
  }

  /* Content rows name an icon as a string. A typo there is silent too —
     the block simply renders without one. */
  for (const row of collections.pageSections) {
    if (row.icon && !iconNames.has(row.icon))
      problems.push(`page section "${row.title}" asks for icon "${row.icon}", which does not exist`);
  }

  if (problems.length) {
    console.error('\n  ICON PROBLEMS');
    problems.forEach(p => console.error('   ! ' + p));
    process.exitCode = 1;
  } else {
    console.log('  icons           ', iconNames.size, 'defined, every reference resolves');
  }
}

/* =========================================================================
   ONE CONNECTION, BOTH APPS

   The website reads its Supabase details from cfi-config.js. The portal
   used to want them typed in separately, per browser, and kept them in
   localStorage — so connecting the portal on a laptop did nothing for the
   same portal on a phone, and nothing at all for the website.

   That is one setting living in two places, which is the shape of every
   "why is this not connected?" so far. cfi-config.js is now the single
   source: whatever is in it is baked into the portal here, so filling in
   one file connects both, everywhere, with nothing to repeat.

   The portal still lets you override it on its Database page — a saved
   connection wins — so a spare project is still one paste away.
   ========================================================================= */
{
  const configPath = join(SITE, 'assets', 'js', 'cfi-config.js');
  const cfg = readFileSync(configPath, 'utf8');
  const url = (cfg.match(/url:\s*'([^']*)'/) || [])[1] || '';
  const key = (cfg.match(/key:\s*'([^']*)'/) || [])[1] || '';

  /* Checked before anything is written. A service_role key baked into a
     public file is not a warning to read afterwards — it is a build that
     must not produce output at all. */
  const looksLikeSecret = /service_role/.test(key) ||
    (/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(key) && (() => {
      try { return JSON.parse(atob(key.split('.')[1])).role === 'service_role'; }
      catch (e) { return false; }
    })());

  if (looksLikeSecret) {
    console.error('\n  REFUSED TO BUILD');
    console.error('   ! The key in cfi-config.js is a service_role key.');
    console.error('     It bypasses every security rule in your database and must never');
    console.error('     ship in public source. Replace it with the publishable / anon key');
    console.error('     from Project Settings, API, then build again.');
    console.error('     Nothing was written.\n');
    process.exit(1);
  }

  let portalSrc = readFileSync(portalPath, 'utf8');
  const slot = /(supabase:\{ url:')[^']*(', key:')[^']*('\s*\},)/;

  /* Whether the write landed is a question about the pattern matching, not
     about the text changing. A second build with the same values produces
     an identical file, which is success, and reporting it as a failure sent
     me looking for a bug that was not there. */
  if (!slot.test(portalSrc)) {
    console.error('  connection       ! the supabase block in index.html is not in the shape this expects');
    process.exitCode = 1;
  } else {
    writeFileSync(portalPath, portalSrc.replace(slot, `$1${url}$2${key}$3`));
    console.log('  connection      ',
      url ? url + ' baked into the portal and the website'
          : 'not set — fill in cfi-website/assets/js/cfi-config.js');
  }
}
