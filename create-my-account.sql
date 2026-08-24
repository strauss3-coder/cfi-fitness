/* =========================================================================
   CrossFit Indefinite - create the owner account

   Creates a Supabase login AND puts it on the portal owner allowlist, in
   one run. After this you can sign straight in to the portal.

   RUN ORDER
     1. supabase-schema-plain.sql   (creates the database)
     2. this file                   (creates your login)
     3. supabase-seed-content.sql   (loads your content)

   Running this before the schema used to fail halfway with
   'relation public.portal_owners does not exist'. It no longer can: the
   allowlist table is small and self-contained, so this file creates it
   itself if the schema has not been run yet. Running the schema
   afterwards leaves it exactly as it is.

   HOW TO RUN
     Supabase dashboard -> SQL Editor -> New query -> paste all of this
     -> Run. Read the answer at the bottom.

   Safe to run more than once. Run it again and it resets the password to
   whatever is set below rather than failing.

   THE EASIER WAY, IF YOU PREFER IT
     Authentication -> Users -> Add user, tick "Auto Confirm User", then
     run add-me-as-owner.sql. That does the same job through the dashboard
     and is the route Supabase supports officially. This file exists so
     the whole setup can be scripted.

   THE PASSWORD IS IN PLAIN TEXT IN THIS FILE
     Whatever you type below can be read by anyone who opens the file, so
     do not commit it anywhere public. This project's .gitignore does not
     cover this file, because the file itself is worth sharing - only the
     password in it is not.

     The safest way to use it: put a password in, run it, sign in, then
     change your password under Users in the portal and put the
     placeholder back before you commit.

   Every comment in this file uses slash-star rather than a double dash,
   so it survives being pasted out of Notes, Word or Pages - those quietly
   turn a double dash into a long dash and break the SQL.
   ========================================================================= */

/* -------------------------------------------------------------------------
   The owner allowlist.

   Normally supabase-schema-plain.sql creates this. A login with no
   allowlist row cannot change anything, so there is no sense creating one
   without the other - this file creates the table itself if the schema has
   not been run yet.

   Every definition below is copied from the schema exactly, and every
   statement is idempotent, so running the schema afterwards leaves all of
   it untouched.
   ------------------------------------------------------------------------- */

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


/* -------------------------------------------------------------------------
   The account itself.
   ------------------------------------------------------------------------- */

do $$
declare
  v_email     text := 'straussaldo3@gmail.com';
  v_password  text := 'CHOOSE-A-PASSWORD-HERE';
  v_id        uuid;
  v_created   boolean := false;
  v_pgcrypto  text;
  v_new_shape boolean;
begin

  /* Refuse to run with the placeholder still in place.

     This file resets the password of an account that already exists,
     which is what makes it safe to re-run - and exactly what makes it
     dangerous if the password above has not been filled in. Running it
     untouched used to set a working account's password to the literal
     words CHOOSE-A-PASSWORD-HERE and lock the owner out with no clue
     why. Now it stops. */
  if v_password in ('CHOOSE-A-PASSWORD-HERE','') or v_password is null then
    raise exception
      'Set a real password on the marked line near the top of this file first. It is still the placeholder, and running it as-is would set that placeholder as the password of any account with this address.';
  end if;

  if length(v_password) < 8 then
    raise exception 'That password is only % characters. Supabase requires at least 6, and eight is the sensible floor. Use a longer one.', length(v_password);
  end if;

  /* Say plainly which of the two things this run is about to do, before
     it does it. */
  if exists (select 1 from auth.users where lower(email) = lower(v_email)) then
    raise notice 'An account for % already exists. This run RESETS its password.', v_email;
  end if;

  /* pgcrypto supplies crypt() and gen_salt(), which is what hashes the
     password. Supabase puts it in the extensions schema; some projects
     have it in public. Find it rather than assuming. */
  select n.nspname into v_pgcrypto
  from pg_extension e
  join pg_namespace n on n.oid = e.extnamespace
  where e.extname = 'pgcrypto';

  if v_pgcrypto is null then
    raise exception
      'pgcrypto is not installed. Run: create extension if not exists pgcrypto with schema extensions;';
  end if;

  perform set_config('search_path', 'public, auth, ' || quote_ident(v_pgcrypto), true);

  select id into v_id from auth.users where lower(email) = lower(v_email);

  if v_id is null then
    v_id := gen_random_uuid();
    v_created := true;

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_id,
      'authenticated',
      'authenticated',
      lower(v_email),
      crypt(v_password, gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{}'::jsonb,
      now(), now(),
      '', '', '', ''
    );

  else
    /* The account already exists, so reset its password and make sure it
       is confirmed. An unconfirmed account cannot sign in. */
    update auth.users
       set encrypted_password = crypt(v_password, gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now()),
           updated_at         = now()
     where id = v_id;
  end if;

  /* Signing in with a password also needs a matching identity row. The
     shape of auth.identities changed part-way through Supabase's life:
     newer projects have a separate provider_id column, older ones put
     that value in id. Detect which, rather than guessing. */
  select exists (
    select 1 from information_schema.columns
    where table_schema = 'auth'
      and table_name   = 'identities'
      and column_name  = 'provider_id'
  ) into v_new_shape;

  if not exists (
    select 1 from auth.identities where user_id = v_id and provider = 'email'
  ) then
    if v_new_shape then
      insert into auth.identities (
        id, user_id, provider_id, identity_data, provider,
        last_sign_in_at, created_at, updated_at
      ) values (
        gen_random_uuid(), v_id, v_id::text,
        jsonb_build_object(
          'sub', v_id::text, 'email', lower(v_email),
          'email_verified', true, 'phone_verified', false),
        'email', now(), now(), now()
      );
    else
      insert into auth.identities (
        id, user_id, identity_data, provider,
        last_sign_in_at, created_at, updated_at
      ) values (
        v_id::text, v_id,
        jsonb_build_object(
          'sub', v_id::text, 'email', lower(v_email),
          'email_verified', true, 'phone_verified', false),
        'email', now(), now(), now()
      );
    end if;
  end if;

  /* The allowlist. Signing in is not enough to change anything on its
     own - every write also checks this table, which is why creating the
     login without this step leaves the portal looking empty. */
  insert into public.portal_owners (user_id, email, role)
  values (v_id, lower(v_email), 'owner')
  on conflict (user_id) do update
    set email = excluded.email,
        role  = 'owner';

  raise notice '%', case when v_created
    then 'Created a new account for ' || v_email
    else 'Account already existed - password reset for ' || v_email end;

  if to_regclass('public.classes') is null then
    raise notice 'The content tables are not there yet. Run supabase-schema-plain.sql next, then supabase-seed-content.sql.';
  end if;

end $$;


/* The answer. The block above stops the whole script on any failure, so
   reaching this means the account exists. It lists everybody who can edit
   the portal - no email address to keep in step down here. */
select
  u.email                                                         as account,
  u.email_confirmed_at is not null                                as confirmed,
  (select count(*) from auth.identities i where i.user_id = u.id) as identities,
  to_regclass('public.classes') is not null                       as schema_loaded,
  case
    when u.email_confirmed_at is null then
      'PART DONE - the login exists but is not confirmed. Confirm it under Authentication, Users.'
    when (select count(*) from auth.identities i where i.user_id = u.id) = 0 then
      'PART DONE - the login exists but has no sign-in identity. Delete it under Authentication, Users and create it there instead.'
    when to_regclass('public.classes') is null then
      'LOGIN READY - now run supabase-schema-plain.sql, then supabase-seed-content.sql'
    else
      'DONE - open the portal and sign in as ' || u.email
  end                                                             as result
from public.portal_owners o
join auth.users u on u.id = o.user_id
order by o.added_at desc;
