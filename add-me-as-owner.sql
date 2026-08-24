/* =========================================================================
   Give an account permission to edit the CrossFit Indefinite portal.

   YOU ONLY NEED THIS FILE IF you created the login by hand under
   Authentication -> Users -> Add user. If you ran create-my-account.sql,
   that already did this job and you can ignore this file entirely.

   HOW TO RUN
     1. Change the email address on the ONE marked line below.
        There is only one. Keep the quotes around it.
     2. Paste the whole file into Supabase SQL Editor and click Run.
     3. Read the answer at the bottom.

   Safe to run more than once.

   WHY THIS STEP EXISTS
     Signing in is not enough on its own. The publishable key that the
     portal and the website carry is public by design, so every write also
     checks this allowlist. It can only be edited here in the SQL Editor -
     nobody can add themselves through the portal or the website.

   Every comment in this file uses slash-star rather than a double dash,
   so it survives being pasted out of Notes, Word or Pages - those quietly
   turn a double dash into a long dash and break the SQL.
   ========================================================================= */


/* The allowlist table, in case the schema has not been run yet. Copied
   from supabase-schema-plain.sql exactly, and idempotent, so running the
   schema afterwards leaves all of it untouched. */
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
as $fn$
  select exists (select 1 from public.portal_owners where user_id = auth.uid());
$fn$;

revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;
grant select on public.portal_owners to authenticated;

drop policy if exists "owner reads own membership" on public.portal_owners;
create policy "owner reads own membership" on public.portal_owners
  for select to authenticated using (user_id = auth.uid());


do $$
declare

  /* ===================================================================
     THE ONLY LINE YOU EDIT. Put the email address between the quotes.
     =================================================================== */
  v_email text := 'straussaldo3@gmail.com';
  /* =================================================================== */

  v_id uuid;
begin

  select id into v_id
  from auth.users
  where lower(email) = lower(v_email);

  if v_id is null then
    raise exception
      'No account exists for %. Create it under Authentication, Users, Add user (tick Auto Confirm User), then run this file again. Or run create-my-account.sql, which creates the login and does this step in one go.',
      v_email;
  end if;

  insert into public.portal_owners (user_id, email, role)
  values (v_id, lower(v_email), 'owner')
  on conflict (user_id) do update
    set email = excluded.email,
        role  = 'owner';

  raise notice 'Added % to the owner allowlist.', v_email;

end $$;


/* The answer. The block above raises an exception and stops the whole
   script if anything went wrong, so reaching this means it worked. It
   lists everybody who can edit, which is worth seeing anyway. No email
   address to change here - there is only ever the one, above. */
select
  u.email                                                  as account,
  o.role                                                   as role,
  u.email_confirmed_at is not null                         as confirmed,
  o.added_at                                               as allowlisted_at,
  case
    when u.email_confirmed_at is null then
      'PART DONE - allowlisted, but this login is not confirmed. Confirm it under Authentication, Users.'
    when to_regclass('public.classes') is null then
      'ALLOWLISTED - now run supabase-schema-plain.sql, then supabase-seed-content.sql'
    else
      'DONE - sign out of the portal and sign back in'
  end                                                      as result
from public.portal_owners o
join auth.users u on u.id = o.user_id
order by o.added_at desc;
