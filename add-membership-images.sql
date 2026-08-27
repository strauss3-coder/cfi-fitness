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

   Safe to run more than once. Adding the column is conditional, and each
   photograph is only set on a package that has not got one - so if you
   change a picture in the portal, running this again will not undo it.
   ========================================================================= */

alter table public.memberships
  add column if not exists image text default '';

/* The view the website reads has to hand the new column through, or the
   pages will never see it.

   image goes LAST, which looks untidy next to the table but is the only
   thing that works: create or replace view may append a column to a
   view, never insert one into the middle. Putting it before featured
   reads to Postgres as renaming the thirteenth column, and it refuses
   with 'cannot change name of view column "featured" to "image"'. The
   website reads these rows by name, so the order is nobody's business
   but Postgres's. */
create or replace view public.website_memberships with (security_invoker = true) as
  select id, name, tagline, price, period, sessions_note, features, tiers,
         compare, terms, cta_text, cta_link, featured, sort_order, image
  from public.memberships where active = true order by sort_order, created_at;

/* One photograph each, chosen to match what the package actually is.
   coalesce(image,'') = '' means a package you have already given a
   picture to in the portal keeps it. */
update public.memberships set image = 'assets/images/gallery/training-floor.jpg'
  where name = 'Unlimited'         and coalesce(image,'') = '';

update public.memberships set image = 'assets/images/gallery/barbell-clean.jpg'
  where name = 'CrossFit Classes'  and coalesce(image,'') = '';

update public.memberships set image = 'assets/images/gallery/kettlebell-swing.jpg'
  where name = 'HIIT Package'      and coalesce(image,'') = '';

update public.memberships set image = 'assets/images/gallery/coach-briefing.jpg'
  where name = 'Kids & Teens'      and coalesce(image,'') = '';

update public.memberships set image = 'assets/images/gallery/pull-up-rig.jpg'
  where name = 'Drop-in'           and coalesce(image,'') = '';

/* The answer. */
select
  name,
  case when coalesce(image,'') = '' then 'STILL EMPTY' else split_part(image,'/',4) end as photograph
from public.memberships
order by sort_order, name;
