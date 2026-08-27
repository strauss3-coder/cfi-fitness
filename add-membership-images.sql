/* =========================================================================
   CrossFit Indefinite - photographs on the membership packages

   The Memberships cards in the portal have always shown "No image yet",
   and there was no way to change that: the memberships table had no
   image column at all, so the slot could never be filled. This adds the
   column, and puts a photograph from your own gallery on each of the
   five packages.

   The website pricing cards now carry that photograph too - on the
   memberships page and on the homepage - so the field does something
   real rather than sitting in the portal doing nothing.

   HOW TO RUN
     Supabase dashboard -> SQL Editor -> New query -> paste all of this
     -> Run. Read the answer at the bottom.

     Paste it into a NEW query tab, or select all and replace what is in
     the tab you already have. An earlier version of this file is what
     produced the 'cannot change name of view column' error, and it is
     easy to re-run the old text by mistake.

   Safe to run more than once. Adding the column is conditional, and each
   photograph is only set on a package that has not got one - so if you
   change a picture in the portal, running this again will not undo it.

   WHY IT IS ALL ONE do BLOCK
     Two earlier attempts failed for reasons worth designing out rather
     than working around.

     Postgres resolves the columns a statement names when that statement
     is analysed. Adding a column and then selecting it further down the
     same script leaves that resolution uncomfortably close to the change
     that makes it valid. Every statement that mentions image is
     therefore executed dynamically here: a string is not analysed until
     the moment it runs, by which point the column certainly exists.

     The view is dropped and recreated rather than replaced. create or
     replace view may append a column but never insert one, because a
     view's columns are positional to anything selecting from it - which
     is exactly what the first error was. Dropping first removes the
     constraint completely, and nothing else in this database selects
     from website_memberships, so there is nothing to break.

   Every comment uses slash-star rather than a double dash so the file
   survives being pasted out of Notes, Word or Pages.
   ========================================================================= */

do $mig$
declare
  v_added   int := 0;
  v_pics    constant text[][] := array[
    ['Unlimited',        'assets/images/gallery/training-floor.jpg'],
    ['CrossFit Classes', 'assets/images/gallery/barbell-clean.jpg'],
    ['HIIT Package',     'assets/images/gallery/kettlebell-swing.jpg'],
    ['Kids & Teens',     'assets/images/gallery/coach-briefing.jpg'],
    ['Drop-in',          'assets/images/gallery/pull-up-rig.jpg']
  ];
  v_row     int;
  v_hit     int;
begin

  if to_regclass('public.memberships') is null then
    raise exception
      'There is no memberships table in this project. Run supabase-schema-plain.sql first.';
  end if;

  /* 1. The column. */
  alter table public.memberships add column if not exists image text default '';

  /* 2. The view the website reads. Dropped and rebuilt so the new column
        can sit wherever it likes. */
  execute 'drop view if exists public.website_memberships';
  execute $v$
    create view public.website_memberships with (security_invoker = true) as
      select id, name, tagline, price, period, sessions_note, features, tiers,
             compare, terms, cta_text, cta_link, image, featured, sort_order
      from public.memberships
      where active = true
      order by sort_order, created_at
  $v$;
  execute 'grant select on public.website_memberships to anon, authenticated';

  /* 3. One photograph each, only where the owner has not chosen one. */
  for v_row in 1 .. array_length(v_pics, 1) loop
    execute
      'update public.memberships set image = $1
         where name = $2 and coalesce(image, '''') = '''''
      using v_pics[v_row][2], v_pics[v_row][1];
    get diagnostics v_hit = row_count;
    v_added := v_added + v_hit;
  end loop;

  raise notice 'Photographs set on % package(s).', v_added;

end
$mig$;


/* The answer. STILL EMPTY next to a package means that package was not
   found by name - rename it here or set the picture in the portal. */
select
  m.name,
  case when coalesce(m.image, '') = ''
       then 'STILL EMPTY'
       else regexp_replace(m.image, '^.*/', '') end as photograph
from public.memberships m
order by m.sort_order, m.name;
