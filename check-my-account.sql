/* =========================================================================
   CrossFit Indefinite - why will my account not sign in?

   Read only. This changes nothing. Run it in the Supabase SQL Editor and
   read the `verdict` column, which says what is wrong in plain words.

   The email address is on the one marked line below.

   THE MOST IMPORTANT COLUMN IS `password_matches`.
   It re-hashes the password and compares it against what is stored, which
   is exactly what Supabase does when you sign in. If it says false, the
   password is the problem. If it says true and you still cannot sign in,
   the problem is not the password - see the notes at the bottom.

   Every comment in this file uses slash-star rather than a double dash,
   so it survives being pasted out of Notes, Word or Pages.
   ========================================================================= */

do $$
declare

  /* ===================================================================
     THE ONLY LINE YOU EDIT.
     =================================================================== */
  v_email    text := 'straussaldo3@gmail.com';
  v_password text := 'THE-PASSWORD-YOU-ARE-TESTING';
  /* =================================================================== */

  v_pgcrypto text;
  v_matches  boolean;
begin

  select n.nspname into v_pgcrypto
  from pg_extension e join pg_namespace n on n.oid = e.extnamespace
  where e.extname = 'pgcrypto';

  if v_pgcrypto is not null then
    perform set_config('search_path', 'public, auth, ' || quote_ident(v_pgcrypto), true);
  end if;

  raise notice ' ';
  raise notice '=== ACCOUNT CHECK for % ===', v_email;

  if v_password in ('THE-PASSWORD-YOU-ARE-TESTING','') or v_password is null then
    raise notice 'No password filled in above, so the password itself is not being checked.';
    raise notice 'Everything else below is still checked.';
  end if;

  raise notice 'Accounts in this project, in total: %',
    (select count(*) from auth.users);
  raise notice 'Every address in this project: %',
    coalesce((select string_agg(email, ', ' order by email) from auth.users), 'none');

  if not exists (select 1 from auth.users where lower(email) = lower(v_email)) then
    raise notice ' ';
    raise notice 'VERDICT: there is no account with that address in THIS project.';
    raise notice 'Either the SQL was run against a different project than the';
    raise notice 'portal is pointed at, or the account was never created.';
    raise notice 'Compare the project URL in the portal under Database with the';
    raise notice 'URL of the project you are looking at right now.';
    return;
  end if;

  if v_pgcrypto is null then
    raise notice 'pgcrypto is not installed, so the password cannot be checked here.';
  elsif v_password in ('THE-PASSWORD-YOU-ARE-TESTING','') or v_password is null then
    null;
  else
    select (encrypted_password = crypt(v_password, encrypted_password))
      into v_matches
      from auth.users where lower(email) = lower(v_email);
    raise notice 'Password matches what is stored: %', coalesce(v_matches::text,'unknown');
  end if;

end $$;


/* -------------------------------------------------------------------------
   The full picture. Read `verdict`.
   ------------------------------------------------------------------------- */
select
  u.email                                            as account,
  u.email_confirmed_at is not null                   as confirmed,
  u.aud                                              as audience,
  u.role                                             as role,
  left(u.encrypted_password, 4)                      as hash_type,
  length(u.encrypted_password)                       as hash_length,
  (select count(*) from auth.identities i
    where i.user_id = u.id and i.provider = 'email') as email_identities,
  o.user_id is not null                              as on_allowlist,
  u.banned_until                                     as banned_until,
  coalesce(u.is_sso_user, false)                     as sso_user,
  case
    when u.encrypted_password is null or u.encrypted_password = '' then
      'NO PASSWORD SET. Set one under Authentication, Users, or re-run create-my-account.sql.'
    when left(u.encrypted_password, 2) <> '$2' then
      'THE PASSWORD IS NOT A BCRYPT HASH. It was stored as plain text or hashed the wrong way. Set the password under Authentication, Users.'
    when u.email_confirmed_at is null then
      'NOT CONFIRMED. Supabase refuses to sign in an unconfirmed account. Confirm it under Authentication, Users.'
    when u.banned_until is not null and u.banned_until > now() then
      'BANNED until ' || u.banned_until || '.'
    when u.aud is distinct from 'authenticated' or u.role is distinct from 'authenticated' then
      'WRONG AUDIENCE OR ROLE. Both must read authenticated. Easiest fix: delete this user under Authentication, Users, and add it there instead.'
    when (select count(*) from auth.identities i
          where i.user_id = u.id and i.provider = 'email') = 0 then
      'NO EMAIL IDENTITY. Password sign-in needs one. Delete this user under Authentication, Users, and add it there instead.'
    when o.user_id is null then
      'CAN SIGN IN, BUT CANNOT EDIT. Run add-me-as-owner.sql to put this account on the allowlist.'
    else
      'THIS ACCOUNT LOOKS CORRECT. If sign-in still fails, the portal is pointed at a different project, or its publishable key is wrong. Check both under Database.'
  end                                                as verdict
from auth.users u
left join public.portal_owners o on o.user_id = u.id
where lower(u.email) = lower('straussaldo3@gmail.com');


/* -------------------------------------------------------------------------
   IF `password_matches` SAID TRUE AND `verdict` SAID THE ACCOUNT LOOKS
   CORRECT, then the account is fine and the portal is not talking to this
   project. Two things to check, in this order:

   1. The project URL. In the portal, open Database and compare the URL
      there with the address of the project you are looking at now. It is
      easy to end up with two projects.

   2. The publishable key. Project Settings -> API -> the key labelled
      publishable or anon. Not the service_role key. Paste it into the
      portal under Database and save.

   THE RELIABLE FIX FOR A PASSWORD THAT WILL NOT TAKE
   Supabase's own dashboard always produces a hash Supabase accepts:

     Authentication -> Users -> find the account -> the three dots at the
     end of the row -> Reset password, or delete it and Add user again
     with "Auto Confirm User" ticked.

   Then run add-me-as-owner.sql so the account can edit.
   ------------------------------------------------------------------------- */
