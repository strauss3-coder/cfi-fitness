/* =========================================================================
   CrossFit Indefinite - let signed-in members read the published content

   Run this once in the SQL Editor, after supabase-members.sql.

   WHAT WAS WRONG
     Every "public reads X" policy was written `to anon`. That is the role
     an unauthenticated visitor uses. A signed-in member is `authenticated`,
     which those policies do not name - and the only other policy on those
     tables requires is_owner(), which is false for a member.

     So a member fell between the two: not anon any more, not the owner,
     and no policy admitted them. The database returned zero rows, exactly
     as it was told to, and the timetable, classes, events and packages
     came up empty the moment somebody signed in.

   WHAT THIS CHANGES
     Those same policies now name `anon, authenticated`. Nothing else moves:
     the `active = true` test still applies, drafts are still hidden, and
     writing still requires is_owner(). It only stops signing in from taking
     away what a visitor could already see.

   Every comment uses slash-star, so pasting from Notes or Word cannot
   break it. Safe to run more than once.
   ========================================================================= */

do $$
declare
  t text;
  /* Table name -> the test that decides which rows are public. */
  rules jsonb := jsonb_build_object(
    'site_settings', 'true',
    'coaches',       'active = true',
    'classes',       'active = true',
    'timetable',     'active = true',
    'memberships',   'active = true',
    'pt_packages',   'active = true',
    'events',        'active = true',
    'gallery',       'active = true',
    'testimonials',  'active = true',
    'faqs',          'active = true',
    'page_sections', 'active = true',
    'seo',           'active = true',
    'media',         'true',
    'announcements', 'active = true'
  );
  k text;
begin
  for k in select jsonb_object_keys(rules)
  loop
    if to_regclass('public.' || k) is null then
      raise notice 'skipping %, it does not exist here', k;
      continue;
    end if;

    execute format('drop policy if exists "public reads %1$s" on public.%1$s', k);
    execute format(
      'create policy "public reads %1$s" on public.%1$s
         for select to anon, authenticated using (%2$s)',
      k, rules ->> k);
  end loop;

  /* Posts carry the scheduling test as well, so it is written out rather
     than squeezed into the table above. */
  if to_regclass('public.posts') is not null then
    drop policy if exists "public reads published posts" on public.posts;
    create policy "public reads published posts" on public.posts
      for select to anon, authenticated
      using (active = true and status = 'published'
             and (published_at is null or published_at <= current_date));
  end if;

  raise notice 'Signed-in members can now read the published content.';
end $$;


/* The answer. `member_readable` is what a signed-in member can see. */
select
  'DONE - members can read published content'                        as result,
  (select count(*) from pg_policies
    where schemaname = 'public'
      and policyname like 'public reads%'
      and 'authenticated' = any(roles))                              as member_readable,
  (select count(*) from pg_policies
    where schemaname = 'public'
      and policyname like 'public reads%')                           as public_policies;
