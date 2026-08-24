/* =========================================================================
   CrossFit Indefinite - member accounts

   Adds a SECOND kind of login. There are now two, and they are not the
   same thing:

     OWNER    signs in at index.html, the CMS portal. Manages the website
              and sees every member's details.

     MEMBER   signs up and signs in at cfi-website/account.html. Sees
              their own membership and nothing else. Cannot touch a single
              thing on the website.

   Run this once in the Supabase SQL Editor, after supabase-schema-plain.sql.
   It is idempotent, so it is safe to run again.

   HOW A MEMBER IS KEPT OUT OF EVERYTHING ELSE
     A member signing in gets the same `authenticated` role the owner has,
     so the role is not what separates them. Two things are:

       1. is_owner() returns false for them, and every content table's
          write policy requires it. They cannot change the website.

       2. Every policy on the two tables below is scoped to
          auth.uid(), so a member reads their own row and no other. They
          cannot see another member, an enquiry, a booking or the
          activity log at all - those tables have no policy that admits
          them, so the database returns nothing rather than refusing.

     A member also cannot edit their own billing. Row level security is
     all-or-nothing on a row, so the columns a member may change are
     handled by member_update_profile() below, which touches only those.
     Their status, dates and amounts are the owner's to set.

   Every comment in this file uses slash-star rather than a double dash,
   so it survives being pasted out of Notes, Word or Pages.
   ========================================================================= */


/* =========================================================================
   1. TABLES
   ========================================================================= */

/* One row per member, keyed on their auth account so the link cannot
   drift and deleting the login deletes the record. */
create table if not exists public.members (
  id               uuid primary key references auth.users(id) on delete cascade,
  email            text not null default '',
  full_name        text not null default '',
  phone            text default '',
  emergency_name   text default '',
  emergency_phone  text default '',
  medical_notes    text default '',

  /* Set by the owner. A member cannot change any of these. */
  membership_id    text default '',
  membership_name  text default '',
  status           text not null default 'pending',
  started_at       date,
  next_payment_at  date,
  payment_amount   numeric not null default 0,
  payment_period   text default 'month',
  owner_notes      text default '',

  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

/* Payment history. The member sees their own; the owner records them. */
create table if not exists public.member_payments (
  id            text primary key,
  member_id     uuid not null references public.members(id) on delete cascade,
  amount        numeric not null default 0,
  paid_on       date,
  period_start  date,
  period_end    date,
  method        text default '',
  reference     text default '',
  note          text default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists members_status_idx   on public.members (status, next_payment_at);
create index if not exists members_email_idx    on public.members (lower(email));
create index if not exists payments_member_idx  on public.member_payments (member_id, paid_on desc);

do $$
declare t text;
begin
  foreach t in array array['members','member_payments']
  loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format(
      'create trigger touch_%1$s before update on public.%1$s
       for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;


/* =========================================================================
   2. ROW LEVEL SECURITY
   ========================================================================= */

alter table public.members         enable row level security;
alter table public.member_payments enable row level security;

do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('members','member_payments')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

/* A member reads their own row. The owner reads every row. Nobody else
   reads anything - anon has no policy here at all, so an unauthenticated
   request comes back empty. */
create policy "read own membership" on public.members
  for select to authenticated
  using (id = auth.uid() or public.is_owner());

create policy "owner manages members" on public.members
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

create policy "read own payments" on public.member_payments
  for select to authenticated
  using (member_id = auth.uid() or public.is_owner());

create policy "owner manages payments" on public.member_payments
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());


/* =========================================================================
   3. WHAT A MEMBER IS ALLOWED TO DO

   Both functions are security definer, so they run with the privileges of
   the account that owns them rather than the caller's. That is exactly
   why each one is pinned to auth.uid(): a member can only ever reach
   their own row through them, whatever they pass in.
   ========================================================================= */

/* Called after a member signs in. Creates their record if it is not there
   yet - which is the case the first time they sign in after signing up -
   and returns it either way.

   A new record is always `pending`. Nobody becomes an active member by
   filling in a form; the owner decides that. */
create or replace function public.member_ensure_profile(
  p_full_name text default '',
  p_phone     text default ''
)
returns public.members
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_id    uuid := auth.uid();
  v_email text;
  v_row   public.members;
begin
  if v_id is null then
    raise exception 'Not signed in.';
  end if;

  select email into v_email from auth.users where id = v_id;

  insert into public.members (id, email, full_name, phone, status)
  values (v_id, coalesce(v_email,''), coalesce(p_full_name,''),
          coalesce(p_phone,''), 'pending')
  on conflict (id) do update
    set email     = coalesce(v_email, public.members.email),
        full_name = case when public.members.full_name = ''
                         then coalesce(p_full_name,'') else public.members.full_name end,
        phone     = case when coalesce(public.members.phone,'') = ''
                         then coalesce(p_phone,'') else public.members.phone end
  returning * into v_row;

  return v_row;
end;
$fn$;

/* The only columns a member may change about themselves. Their status,
   package, dates and amounts are deliberately absent from this list. */
create or replace function public.member_update_profile(
  p_full_name       text default null,
  p_phone           text default null,
  p_emergency_name  text default null,
  p_emergency_phone text default null,
  p_medical_notes   text default null
)
returns public.members
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_id  uuid := auth.uid();
  v_row public.members;
begin
  if v_id is null then
    raise exception 'Not signed in.';
  end if;

  update public.members
     set full_name       = coalesce(p_full_name,       full_name),
         phone           = coalesce(p_phone,           phone),
         emergency_name  = coalesce(p_emergency_name,  emergency_name),
         emergency_phone = coalesce(p_emergency_phone, emergency_phone),
         medical_notes   = coalesce(p_medical_notes,   medical_notes)
   where id = v_id
  returning * into v_row;

  if v_row.id is null then
    raise exception 'No membership record for this account yet.';
  end if;

  return v_row;
end;
$fn$;

/* Tells the front end which of the two portals this account belongs to,
   without it having to guess from an empty result. */
create or replace function public.whoami()
returns jsonb
language sql
stable
security definer
set search_path = public
as $fn$
  select jsonb_build_object(
    'signed_in', auth.uid() is not null,
    'is_owner',  public.is_owner(),
    'is_member', exists (select 1 from public.members m where m.id = auth.uid()),
    'status',    (select m.status from public.members m where m.id = auth.uid())
  );
$fn$;

revoke all on function public.member_ensure_profile(text,text) from public, anon;
revoke all on function public.member_update_profile(text,text,text,text,text) from public, anon;
revoke all on function public.whoami() from public, anon;

grant execute on function public.member_ensure_profile(text,text) to authenticated;
grant execute on function public.member_update_profile(text,text,text,text,text) to authenticated;
grant execute on function public.whoami() to authenticated;


/* =========================================================================
   4. GRANTS

   anon gets nothing here. A member's name, number and payment history are
   not public, and the publishable key that ships in the website is anon.
   ========================================================================= */
grant select on public.members, public.member_payments to authenticated;
grant insert, update, delete on public.members, public.member_payments to authenticated;


/* =========================================================================
   5. THE ANSWER
   ========================================================================= */
select
  'DONE - member accounts are set up'                            as result,
  (select count(*) from public.members)                          as members,
  (select count(*) from public.member_payments)                  as payments,
  (select count(*) from pg_policies
    where schemaname='public' and tablename='members')           as member_policies,
  (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public'
      and p.proname in ('member_ensure_profile','member_update_profile','whoami')) as functions;
