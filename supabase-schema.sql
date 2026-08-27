-- =========================================================================
-- CrossFit Indefinite — database schema
--
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again; every statement is idempotent.
--
-- If your editor turns a double dash into a long dash (Notes, Word and
-- Pages all do), run supabase-schema-plain.sql instead. It is the same
-- SQL with every comment stripped out for exactly that reason.
--
-- Layout
--   1. Tables            content the portal owns
--   2. Indexes           the lookups the website actually makes
--   3. Triggers          updated_at maintenance
--   4. Owner allowlist   who is allowed to write
--   5. Row level security
--   6. Storage buckets
--   7. Public views      the shape the website reads
--   8. Grants
-- =========================================================================


-- =========================================================================
-- 1. TABLES
-- =========================================================================

-- Settings documents. One row per key: business, contact, hours, social,
-- appearance, pages, seoDefaults, footer, nav, integrations.
create table if not exists public.site_settings (
  key         text primary key,
  value       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- Coaches. Referenced by classes and timetable slots.
create table if not exists public.coaches (
  id              text primary key,
  name            text not null default '',
  role            text default '',
  bio             text default '',
  photo           text default '',
  certifications  jsonb not null default '[]'::jsonb,
  specialties     jsonb not null default '[]'::jsonb,
  email           text default '',
  phone           text default '',
  instagram       text default '',
  featured        boolean not null default false,
  active          boolean not null default true,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Classes. Unlimited rows; the classes page renders every active one.
create table if not exists public.classes (
  id            text primary key,
  name          text not null default '',
  slug          text default '',
  category      text default 'Group Training',
  description   text default '',
  benefits      jsonb not null default '[]'::jsonb,
  difficulty    text default 'All levels',
  duration_min  int not null default 60,
  coach_id      text default '',
  max_members   int not null default 0,
  image         text default '',
  video         text default '',
  booking_link  text default '',
  featured      boolean not null default false,
  active        boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- The weekly timetable. day: 0 = Sunday through 6 = Saturday, matching
-- JavaScript's Date.getDay() so the website needs no translation.
create table if not exists public.timetable (
  id          text primary key,
  day         int not null default 1 check (day between 0 and 6),
  start_time  text not null default '',
  end_time    text default '',
  class_id    text default '',
  class_name  text default '',
  coach_id    text default '',
  coach_name  text default '',
  capacity    int not null default 0,
  booked      int not null default 0,
  status      text not null default 'scheduled',
  note        text default '',
  active      boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Membership packages, with the single / couple / student split in tiers.
create table if not exists public.memberships (
  id             text primary key,
  name           text not null default '',
  tagline        text default '',
  price          numeric not null default 0,
  period         text default 'month',
  sessions_note  text default '',
  features       jsonb not null default '[]'::jsonb,
  tiers          jsonb not null default '[]'::jsonb,
  compare        jsonb not null default '{}'::jsonb,
  terms          text default '',
  cta_text       text default 'Enquire',
  cta_link       text default 'contact.html',
  image          text default '',
  featured       boolean not null default false,
  active         boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Personal training packages. price 0 renders as "Price on request".
create table if not exists public.pt_packages (
  id           text primary key,
  name         text not null default '',
  description  text default '',
  sessions     int not null default 1,
  price        numeric not null default 0,
  period       text default 'session',
  features     jsonb not null default '[]'::jsonb,
  featured     boolean not null default false,
  active       boolean not null default true,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Events. status is upcoming, past or cancelled; the events page splits on it.
create table if not exists public.events (
  id             text primary key,
  title          text not null default '',
  slug           text default '',
  category       text default 'Event',
  description    text default '',
  image          text default '',
  video          text default '',
  location       text default '',
  starts_at      date,
  ends_at        date,
  date_text      text default '',
  time_text      text default '',
  booking_link   text default '',
  max_attendees  int not null default 0,
  price          numeric not null default 0,
  status         text not null default 'upcoming',
  featured       boolean not null default false,
  active         boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Gallery items. type is image or video.
create table if not exists public.gallery (
  id          text primary key,
  type        text not null default 'image',
  url         text not null default '',
  poster      text default '',
  title       text default '',
  caption     text default '',
  alt         text default '',
  category    text default 'Training',
  tags        jsonb not null default '[]'::jsonb,
  album       text default '',
  featured    boolean not null default false,
  active      boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Success stories: reviews, ratings, transformations and video stories.
create table if not exists public.testimonials (
  id            text primary key,
  name          text not null default '',
  subject       text default '',
  rating        int not null default 5 check (rating between 1 and 5),
  quote         text default '',
  story         text default '',
  result        text default '',
  photo         text default '',
  before_image  text default '',
  after_image   text default '',
  video         text default '',
  source        text default 'Member',
  date_text     text default '',
  featured      boolean not null default false,
  active        boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Blog. status is draft, scheduled or published. The website shows a post
-- only when status is published AND published_at is not in the future, so
-- scheduling needs nothing beyond a date.
create table if not exists public.posts (
  id               text primary key,
  title            text not null default '',
  slug             text default '',
  excerpt          text default '',
  body             text default '',
  category         text default 'News',
  author           text default '',
  image            text default '',
  tags             jsonb not null default '[]'::jsonb,
  status           text not null default 'draft',
  published_at     date,
  seo_title        text default '',
  seo_description  text default '',
  featured         boolean not null default false,
  active           boolean not null default true,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists public.faqs (
  id          text primary key,
  question    text not null default '',
  answer      text default '',
  category    text default 'General',
  featured    boolean not null default false,
  active      boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Repeated card lists across the site, keyed by page and section.
create table if not exists public.page_sections (
  id          text primary key,
  page        text not null default '',
  section     text not null default '',
  title       text not null default '',
  body        text default '',
  icon        text default '',
  image       text default '',
  active      boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Per-page SEO. page matches the HTML filename without its extension.
create table if not exists public.seo (
  id              text primary key,
  page            text not null default '',
  title           text default '',
  description     text default '',
  keywords        text default '',
  og_title        text default '',
  og_description  text default '',
  og_image        text default '',
  canonical       text default '',
  robots          text default 'index, follow',
  active          boolean not null default true,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Media library. Every uploaded file, with its folder, alt text and caption.
create table if not exists public.media (
  id          text primary key,
  name        text not null default '',
  url         text not null default '',
  type        text default 'image',
  mime        text default '',
  size_kb     int not null default 0,
  width       int not null default 0,
  height      int not null default 0,
  folder      text default 'General',
  alt         text default '',
  caption     text default '',
  tags        jsonb not null default '[]'::jsonb,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Site banner and dashboard announcements.
create table if not exists public.announcements (
  id          text primary key,
  title       text not null default '',
  body        text default '',
  tone        text default 'blue',
  link        text default '',
  link_text   text default '',
  starts_at   date,
  ends_at     date,
  active      boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Enquiries from the website contact form.
create table if not exists public.enquiries (
  id          text primary key,
  name        text not null default '',
  phone       text default '',
  email       text default '',
  subject     text default '',
  interest    text default '',
  message     text default '',
  source      text default 'Website form',
  page        text default '',
  status      text not null default 'unread',
  notes       text default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Class, event, trial and personal training booking requests.
create table if not exists public.bookings (
  id               text primary key,
  name             text not null default '',
  phone            text default '',
  email            text default '',
  kind             text not null default 'class',
  reference_id     text default '',
  reference_title  text default '',
  date_text        text default '',
  people           int not null default 1,
  message          text default '',
  status           text not null default 'new',
  source           text default 'Website',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists public.activity_log (
  id      text primary key,
  title   text default '',
  detail  text default '',
  icon    text default 'activity',
  tone    text default '',
  at      timestamptz not null default now()
);


-- =========================================================================
-- 2. INDEXES
-- =========================================================================
alter table public.memberships add column if not exists compare jsonb not null default '{}'::jsonb;

create index if not exists classes_active_idx      on public.classes (active, sort_order);
create index if not exists timetable_day_idx       on public.timetable (day, active, start_time);
create index if not exists memberships_active_idx  on public.memberships (active, sort_order);
create index if not exists events_status_idx       on public.events (status, active, starts_at desc);
create index if not exists gallery_cat_idx         on public.gallery (category, active, sort_order);
create index if not exists posts_pub_idx           on public.posts (status, published_at desc);
create index if not exists faqs_cat_idx            on public.faqs (category, active, sort_order);
create index if not exists sections_page_idx       on public.page_sections (page, section, active, sort_order);
create index if not exists seo_page_idx            on public.seo (page, active);
create index if not exists media_folder_idx        on public.media (folder, sort_order);
create index if not exists enquiries_status_idx    on public.enquiries (status, created_at desc);
create index if not exists bookings_status_idx     on public.bookings (status, created_at desc);
create index if not exists testimonials_active_idx on public.testimonials (active, sort_order);


-- =========================================================================
-- 3. TRIGGERS
-- =========================================================================
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','coaches','classes','timetable','memberships','pt_packages',
    'events','gallery','testimonials','posts','faqs','page_sections','seo',
    'media','announcements','enquiries','bookings']
  loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format(
      'create trigger touch_%1$s before update on public.%1$s
       for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;


-- =========================================================================
-- 4. OWNER ALLOWLIST
--
-- Signing in is not enough to change anything. The publishable key is
-- public by design, so "are you signed in?" is a weak test. Every write
-- also checks that the account is on this allowlist, which can only be
-- edited here in the SQL Editor. Nobody can add themselves through the
-- portal or the website.
-- =========================================================================
create table if not exists public.portal_owners (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  email     text,
  role      text not null default 'owner',
  added_at  timestamptz not null default now()
);

alter table public.portal_owners enable row level security;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.portal_owners where user_id = auth.uid());
$$;

revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;


-- =========================================================================
-- 5. ROW LEVEL SECURITY
--
-- anon may: read published content, insert one enquiry, insert one booking.
-- anon may NOT: read enquiries or bookings back, read drafts, read the
-- activity log, or write to any content table.
-- =========================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','coaches','classes','timetable','memberships','pt_packages',
    'events','gallery','testimonials','posts','faqs','page_sections','seo',
    'media','announcements','enquiries','bookings','activity_log']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

do $$
declare r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('site_settings','coaches','classes','timetable','memberships',
                        'pt_packages','events','gallery','testimonials','posts','faqs',
                        'page_sections','seo','media','announcements','enquiries',
                        'bookings','activity_log','portal_owners')
  loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

create policy "owner reads own membership" on public.portal_owners
  for select to authenticated using (user_id = auth.uid());

-- public reads
create policy "public reads settings"      on public.site_settings for select to anon, authenticated using (true);
create policy "public reads coaches"       on public.coaches       for select to anon, authenticated using (active = true);
create policy "public reads classes"       on public.classes       for select to anon, authenticated using (active = true);
create policy "public reads timetable"     on public.timetable     for select to anon, authenticated using (active = true);
create policy "public reads memberships"   on public.memberships   for select to anon, authenticated using (active = true);
create policy "public reads pt"            on public.pt_packages   for select to anon, authenticated using (active = true);
create policy "public reads events"        on public.events        for select to anon, authenticated using (active = true);
create policy "public reads gallery"       on public.gallery       for select to anon, authenticated using (active = true);
create policy "public reads testimonials"  on public.testimonials  for select to anon, authenticated using (active = true);
create policy "public reads faqs"          on public.faqs          for select to anon, authenticated using (active = true);
create policy "public reads sections"      on public.page_sections for select to anon, authenticated using (active = true);
create policy "public reads seo"           on public.seo           for select to anon, authenticated using (active = true);
create policy "public reads media"         on public.media         for select to anon, authenticated using (true);
create policy "public reads announcements" on public.announcements for select to anon, authenticated using (active = true);

-- Drafts and future-dated posts stay invisible to the public. This is the
-- policy that makes scheduling real rather than cosmetic.
create policy "public reads published posts" on public.posts for select to anon, authenticated
  using (active = true and status = 'published'
         and (published_at is null or published_at <= current_date));

-- the two things a visitor may write
create policy "public submits enquiry" on public.enquiries for insert to anon with check (true);
create policy "public submits booking" on public.bookings  for insert to anon with check (true);

-- owner full control
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','coaches','classes','timetable','memberships','pt_packages',
    'events','gallery','testimonials','posts','faqs','page_sections','seo',
    'media','announcements','enquiries','bookings','activity_log']
  loop
    execute format(
      'create policy "owner manages %1$s" on public.%1$s for all to authenticated
       using (public.is_owner()) with check (public.is_owner())', t);
  end loop;
end $$;


-- =========================================================================
-- 6. STORAGE
-- =========================================================================
insert into storage.buckets (id, name, public)
values ('media','media',true),
       ('branding','branding',true)
on conflict (id) do update set public = true;

do $$
declare r record;
begin
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname like 'cfi %'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

create policy "cfi public read" on storage.objects for select to anon, authenticated
  using (bucket_id in ('media','branding'));
create policy "cfi owner insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('media','branding') and public.is_owner());
create policy "cfi owner update" on storage.objects for update to authenticated
  using (bucket_id in ('media','branding') and public.is_owner());
create policy "cfi owner delete" on storage.objects for delete to authenticated
  using (bucket_id in ('media','branding') and public.is_owner());


-- =========================================================================
-- 7. PUBLIC VIEWS
--
-- The exact shape the website reads. security_invoker keeps each view
-- subject to the caller's own row level security, so a view can never
-- widen what anon is allowed to see.
-- =========================================================================
create or replace view public.website_coaches with (security_invoker = true) as
  select id, name, role, bio, photo, certifications, specialties, instagram, featured, sort_order
  from public.coaches where active = true order by sort_order, created_at;

create or replace view public.website_classes with (security_invoker = true) as
  select id, name, slug, category, description, benefits, difficulty, duration_min,
         coach_id, max_members, image, video, booking_link, featured, sort_order
  from public.classes where active = true order by sort_order, created_at;

create or replace view public.website_timetable with (security_invoker = true) as
  select id, day, start_time, end_time, class_id, class_name, coach_id, coach_name,
         capacity, booked, status, note, sort_order
  from public.timetable where active = true order by day, start_time;

create or replace view public.website_memberships with (security_invoker = true) as
  select id, name, tagline, price, period, sessions_note, features, tiers, compare,
         terms, cta_text, cta_link, featured, sort_order, image
  from public.memberships where active = true order by sort_order, created_at;

create or replace view public.website_pt with (security_invoker = true) as
  select id, name, description, sessions, price, period, features, featured, sort_order
  from public.pt_packages where active = true order by sort_order, created_at;

create or replace view public.website_events with (security_invoker = true) as
  select id, title, slug, category, description, image, video, location, starts_at,
         ends_at, date_text, time_text, booking_link, max_attendees, price, status,
         featured, sort_order
  from public.events where active = true order by sort_order, starts_at desc;

create or replace view public.website_gallery with (security_invoker = true) as
  select id, type, url, poster, title, caption, alt, category, tags, album, featured, sort_order
  from public.gallery where active = true order by sort_order, created_at;

create or replace view public.website_testimonials with (security_invoker = true) as
  select id, name, subject, rating, quote, story, result, photo, before_image,
         after_image, video, source, date_text, featured, sort_order
  from public.testimonials where active = true order by sort_order, created_at;

create or replace view public.website_posts with (security_invoker = true) as
  select id, title, slug, excerpt, body, category, author, image, tags,
         published_at, seo_title, seo_description, featured, sort_order
  from public.posts
  where active = true and status = 'published'
    and (published_at is null or published_at <= current_date)
  order by published_at desc nulls last, sort_order;

create or replace view public.website_faqs with (security_invoker = true) as
  select id, question, answer, category, featured, sort_order
  from public.faqs where active = true order by sort_order, created_at;

create or replace view public.website_sections with (security_invoker = true) as
  select id, page, section, title, body, icon, image, sort_order
  from public.page_sections where active = true order by page, section, sort_order;

create or replace view public.website_seo with (security_invoker = true) as
  select id, page, title, description, keywords, og_title, og_description,
         og_image, canonical, robots
  from public.seo where active = true;

create or replace view public.website_announcements with (security_invoker = true) as
  select id, title, body, tone, link, link_text, starts_at, ends_at, sort_order
  from public.announcements
  where active = true
    and (starts_at is null or starts_at <= current_date)
    and (ends_at   is null or ends_at   >= current_date)
  order by sort_order;


-- =========================================================================
-- 8. GRANTS
-- =========================================================================
grant usage on schema public to anon, authenticated;

grant select on
  public.site_settings, public.coaches, public.classes, public.timetable,
  public.memberships, public.pt_packages, public.events, public.gallery,
  public.testimonials, public.posts, public.faqs, public.page_sections,
  public.seo, public.media, public.announcements,
  public.website_coaches, public.website_classes, public.website_timetable,
  public.website_memberships, public.website_pt, public.website_events,
  public.website_gallery, public.website_testimonials, public.website_posts,
  public.website_faqs, public.website_sections, public.website_seo,
  public.website_announcements
to anon;

grant insert on public.enquiries, public.bookings to anon;

grant select, insert, update, delete on
  public.site_settings, public.coaches, public.classes, public.timetable,
  public.memberships, public.pt_packages, public.events, public.gallery,
  public.testimonials, public.posts, public.faqs, public.page_sections,
  public.seo, public.media, public.announcements, public.enquiries,
  public.bookings, public.activity_log
to authenticated;

grant select on
  public.website_coaches, public.website_classes, public.website_timetable,
  public.website_memberships, public.website_pt, public.website_events,
  public.website_gallery, public.website_testimonials, public.website_posts,
  public.website_faqs, public.website_sections, public.website_seo,
  public.website_announcements, public.portal_owners
to authenticated;
