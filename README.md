# CrossFit Indefinite

**Live now**

| | |
|---|---|
| Portal | https://strauss3-coder.github.io/cfi-fitness/ |
| Website | https://strauss3-coder.github.io/cfi-fitness/cfi-website/ |
| Member area | https://strauss3-coder.github.io/cfi-fitness/cfi-website/account.html |

Served by GitHub Pages from `main`. Push to `main` and it redeploys in a
minute or two. The website URL is a staging address — every page's canonical
link still points at the real domain, so this copy will not be indexed as a
duplicate of it.

---

Two applications and two kinds of login, sharing one database.

| | |
|---|---|
| **`index.html`** | The CMS portal. One file. Double-click it to open. |
| **`cfi-website/`** | The public website. Fifteen pages. |

**Two logins, and they are not interchangeable.**

| | Signs in at | Sees |
|---|---|---|
| **Owner** | `index.html` | Everything. The whole website, and every member's details. |
| **Member** | `cfi-website/account.html` | Their own membership. Nothing else, at all. |

Members sign themselves up. A new account arrives as *waiting for approval* and
stays there until you activate it in **Members** — nobody becomes a member by
filling in a form. A member signing in at the owner portal by mistake is turned
away and pointed at the right page.

The portal is the **only** place website content is managed. Change something
there and the website follows on its next load — there is no rebuild, no
deploy step and no second copy of the content to keep in step.

---

## What is in this folder

| File or folder | What it is |
|---|---|
| `index.html` | The portal itself. This is the whole application. |
| `cfi-website/` | The public website, ready to upload to any host. |
| `supabase-schema-plain.sql` | **Run this one.** Creates your database. |
| `supabase-schema.sql` | The same SQL with explanations, for reading. |
| `create-my-account.sql` | Creates your login **and** gives it permission, in one run. |
| `add-me-as-owner.sql` | Gives an existing account permission to edit. Only needed if you made the login by hand. |
| `check-my-account.sql` | Read-only. Run it when sign-in fails and it tells you why. |
| `supabase-members.sql` | Adds member accounts. Run once, after the schema. |
| `supabase-member-read.sql` | Optional tidy-up. Not needed — see below. |
| `supabase-seed-content.sql` | Loads your classes, timetable, packages, events, photographs, articles and questions. Run once. |
| `content/` | Where the launch content was written. See *Regenerating* below. |
| `tools/build.mjs` | Turns `content/` into the SQL seed, the website pages and the portal's starting content. |
| `robots.txt` | Keeps the portal out of Google. |

---

## Setting it up — about twenty minutes, once

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), sign up, and create a project.
Choose a region close to South Africa and wait for it to finish building.

Open **Project Settings → API** and copy two things:

- the **Project URL** — `https://something.supabase.co`
- the **publishable / anon key** — a long string starting `sb_publishable_` or `eyJ`

> Copy the **publishable** key, never the **service_role** key. The publishable
> key is designed to sit in public website code. The service_role key bypasses
> every security rule and must never leave the Supabase dashboard.

### 2. Create the database

In Supabase, open **SQL Editor → New query**. Open `supabase-schema-plain.sql`
in a plain text editor, copy all of it, paste it in, and click **Run**.

It should say *Success*.

> Use `supabase-schema-plain.sql`, not `supabase-schema.sql`. Notes, Word and
> Pages all silently turn a double dash into a long dash, which breaks the
> commented version. The plain file has no comments for exactly that reason.
> It is safe to run more than once.

### 3. Create your login and give it permission

Run `create-my-account.sql` in the SQL Editor. It creates the account and puts
it on the owner allowlist in one go, and answers `DONE` when you can sign in.

The email address and password are set at the top of that file. Change them
there before running it if you want something different.

> **Change the password once you are in.** It sits in plain text in that file,
> so anyone who opens the file can read it. Sign in, open **Users** in the
> portal, and use **Change my password**. Then delete the file, or keep it out
> of any repository you share.

**If you would rather use the dashboard**, which is the route Supabase supports
officially:

1. **Authentication → Users → Add user.** Enter an email and password, and tick
   **Auto Confirm User** so you do not have to click a confirmation email.
2. Open `add-me-as-owner.sql` and put that address on the one marked line near
   the top — there is only one, and it is the only thing to change. Run it. It
   prints everybody who can edit the portal, and stops with a plain-English
   error if the account does not exist yet.

Step 2 is the one people forget, and the portal looks empty until it is done.

> **Why this exists.** Signing in is not enough to change anything. The
> publishable key is public, so "are you signed in?" is a weak test. Every
> write also checks that your account is on an allowlist that can only be
> edited here in the SQL Editor. Nobody can add themselves through the portal
> or through the website.

You can skip this file if you prefer: sign in to the portal and, when it tells
you the account is not on the allowlist, it offers the same SQL with your own
address already filled in.

### 5. Load your content

Run `supabase-seed-content.sql` in the SQL Editor. This loads 4 classes, 36
timetable slots, 5 membership packages, 3 personal training packages, 5 events,
23 photographs, 5 articles, 16 questions, 33 page cards, 14 SEO records and 30
media files.

> Safe to run more than once — every row is keyed on a stable id, so it
> updates rather than duplicates.

### 6. Connect the portal

Once step 8 is done the portal connects itself and there is nothing to do here
— it is built with the same details the website uses.

Before then, or to point it at a different project, open `index.html` and
paste your project URL and publishable key on the sign-in screen. A connection
entered there is kept on that device and overrides the built-in one.

### 7. Turn on member accounts

Run `supabase-members.sql` in the SQL Editor. It adds the two member tables,
locks them down and adds the three functions the member area uses. Skip this
and everything else still works — there is simply no member area.

`supabase-member-read.sql` is optional. Every "public reads X" policy names
the `anon` role, and a signed-in member is `authenticated`, so a member
reading those tables with their own token gets nothing. The portal sidesteps
it by fetching public content with the publishable key — the same key the
website uses, for the same rows a logged-out visitor already sees — and using
the member's token only for their own record. Running that file widens the
policies so both routes work; nothing depends on it.

### 8. Connect the website

Open `cfi-website/assets/js/cfi-config.js` and fill in the two blanks. **This
is the only place these two values are set** — `node tools/build.mjs` copies
them into the portal too, so one file connects both apps on every device, with
nothing to type into a browser.

```js
window.CFI_CONFIG = {
  url: 'https://yourproject.supabase.co',
  key: 'sb_publishable_...'
};
```

The portal will hand you that file ready-made: **Database → Connect your
website to this database → Download the whole file**. Drop it in, run
`node tools/build.mjs`, and push.

The build refuses to run if that key is a `service_role` key, and writes
nothing when it refuses.

**Until you do this, three things do not work:** the website does not follow
your portal, the contact form does not reach your inbox, and the member area
cannot sign anybody in. Everything else works — the site shows its built-in
copy of the content.

---

## How the website gets its content

Every page is a real HTML file with the content already in it, so it loads
instantly, reads correctly with JavaScript switched off and is complete for a
search engine.

Then, on every load, the page asks the database what the content is now. The
moment it answers, the page repaints with whatever the portal says. Live data
always wins.

That gives three things at once:

- **Nothing ever blanks.** If the database is slow, unreachable or has never
  been set up, the built-in copy stands.
- **The portal is the source of truth.** An edit shows up on the next page
  load, with no rebuild.
- **No duplicate content to maintain.** The built-in copy is generated from
  the same place the database seed is.

The built-in copy is `cfi-website/assets/js/cfi-data.js`. It is a snapshot, not
a second source of truth. After a large content change, download a fresh one
from **Database → Website fallback file** and replace that file.

---

## Using the portal day to day

**Everything saves as you type.** There is no Save button on the editors. Type
in a box, wait half a second, and it is stored — locally first, then mirrored
to the database. A dropped signal at the box never loses an edit; the change
waits in a queue and goes up when the connection returns. The pill in the top
right tells you which of those is happening.

| Page | What it controls |
|---|---|
| Dashboard | Today's classes, enquiries, bookings, what still needs setting up |
| Homepage | Every word, photograph and button on your front page |
| About | Your story, mission, values, facility and coaching team |
| Classes | The classes you run and how each is described |
| Coaches | Coach profiles, used on About, Personal Training and every class |
| Personal Training | Philosophy, private coaching packages, transformations |
| Timetable | The weekly board — add, move, cancel or copy a whole day |
| Memberships | Packages, rate tiers, the comparison table and your terms |
| Events | Competitions, open days, community drives and the past archive |
| Gallery | Photographs and videos, with drag ordering and categories |
| Testimonials | Member reviews and before-and-after transformations |
| Blog & News | Articles, with drafts and date-based scheduling |
| FAQ | Questions, grouped into the headings on your FAQ page |
| Media Library | Every file you own, with alt text, folders and replace |
| Business Information | Name, logo, brand colours, booking app |
| Contact Details | Numbers, address, map, Google rating |
| Trading Hours | Opening times, checked against your timetable |
| Social Media | Your links and the Instagram strip |
| SEO | Title and description per page, with a Google preview |
| Website Settings | Menu, footer, announcement banner, legal pages |
| Users | Who can edit, and how to add or remove somebody |
| Members | Everybody with a member account, their package, dates and payments |
| Enquiries | Every message from your contact form |
| Bookings | Requests from the Book buttons across the site |
| Database | Connection, sync, health check, backups |
| Activity Log | Every change, in order |

### How member accounts work

A member signs up at `account.html`, choosing their own password — you never
see it and cannot set it. They arrive in **Members** as *waiting for approval*.

You set their package, start date, next payment date and amount. **None of it
can be changed from their side.** The only things a member may edit about
themselves are their name, phone number, emergency contact and medical notes.

Recording a payment moves their next payment date forward by one billing
period automatically, and you can turn that off for a one-off.

What a member cannot reach, no matter what they try: another member's record,
an enquiry, a booking, the activity log, or anything to do with the website.
That is enforced by the database rather than by the page, so it holds even for
somebody typing into the browser console. `supabase-members.sql` explains
exactly how.

Removing a member deletes their record and payment history but not their
login. Delete that under **Authentication → Users** in Supabase if you want it
gone entirely.

### Things worth knowing

- **A block with nothing in it hides itself.** No reviews means no reviews
  section. No social link means no icon. Nothing on the site invents content
  to fill a gap.
- **Turning something off is not deleting it.** Every record has a *Show on
  the website* switch. Use it for a class you are pausing.
- **Drafts and scheduling are real.** A draft article is invisible to the
  public — the database refuses to serve it, not just the page. An article
  dated in the future publishes itself on the day.
- **Deleting a file warns you where it is used.** The Media Library names the
  exact pages first.
- **Replacing a file updates every page that uses it** in one step.

---

## Regenerating

`content/` holds the launch content as plain JavaScript files. `tools/build.mjs`
turns them into everything else:

```
node tools/build.mjs
```

This writes `supabase-seed-content.sql`, the fourteen pages in `cfi-website/`,
`robots.txt`, `sitemap.xml`, `manifest.json`, the website's fallback snapshot
and the portal's starting content.

**Once the site is live, the database is the source of truth, not `content/`.**
The build tool is for setting a project up, changing the site's structure, or
regenerating pages after a design change. Day-to-day content is edited in the
portal.

---

## Putting the website online

`cfi-website/` is a folder of static files. It needs no server, no build step
and no Node. Upload it to any host — Netlify, Vercel, Cloudflare Pages, GitHub
Pages or ordinary shared hosting.

Two things to do once it is up:

1. Set the real address in the portal under **Business Information → Website
   address**. Every canonical link, share card and sitemap entry uses it.
2. Re-run `node tools/build.mjs` so `sitemap.xml` and the canonical links carry
   that address, and upload again.

**The portal is on the public web.** That is deliberate — it is how you open it
from a phone. It carries `noindex, nofollow` so it stays out of search, and
anyone who finds the address sees a sign-in screen and nothing else: the
project URL and key are not in the file, and every write checks the owner
allowlist inside the database. Someone who found it could not read a single
row, let alone change one.

If you would rather it were not reachable at all, make the repository private
(`gh repo edit --visibility private`) and open `index.html` from your desktop
instead. It works exactly the same either way.

---

## Troubleshooting

**"That is a member account, not an owner account."** You are signing in to the
CMS with a member login. Members go to `account.html` on the website. If it
should be an owner account, run `add-me-as-owner.sql` for that address.

**The portal is empty after signing in.** Your account is not on the owner
allowlist. Run `add-me-as-owner.sql` with your email address, then sign out and
back in. The portal offers you the exact SQL when this happens.

**Sign-in fails, but the SQL all ran successfully.** Open the portal, try to
sign in once, then click **Why can I not sign in?** underneath the form. It
checks the project address, the publishable key, whether the database has been
set up and what the project actually said, then tells you which of those is
wrong. The project URL it is talking to is shown at the top — compare it with
the project you ran the SQL in, because having two is the usual cause.

For the database side of the same question, run
`check-my-account.sql`. It changes nothing and prints a `verdict` column
saying what is actually wrong — no password, an unconfirmed account, a missing
identity row, a missing allowlist entry, or an account that is fine and a
portal pointed at the wrong project.

The two causes that look identical from the sign-in screen are a wrong password
and a **wrong project or publishable key**. `check-my-account.sql` tells them
apart: it lists every account in the project it is run against, so if your
address is not in that list, the SQL and the portal are looking at two
different projects.

**A password reset link opens a blank page.** Supabase sends reset links to the
**Site URL** set on the project, and it has to be a page that exists. Set it in
Supabase under **Authentication → URL Configuration → Site URL**:

```
https://strauss3-coder.github.io/cfi-fitness/cfi-website/account.html
```

and add the same address under **Redirect URLs**. That page now handles reset
links: it reads the token out of the URL, asks for a new password, and signs
the person in. Until Site URL is set, every reset link — yours and every
member's — lands nowhere.

**You cannot get in at all and the reset link is broken.** Skip email
entirely. Put a real password on the marked line in `create-my-account.sql`
and run it. It resets the password of an account that already exists, needs no
email, and tells you which of the two things it did.

**The reliable fix for a password that will not take.** Supabase's own
dashboard always produces a hash it accepts: **Authentication → Users →** the
three dots at the end of the row **→ Reset password**, or delete the user and
**Add user** again with *Auto Confirm User* ticked. Then run
`add-me-as-owner.sql`.

**`pgcrypto is not installed`.** Run this once, then run the file again:
`create extension if not exists pgcrypto with schema extensions;`

**`relation "public.portal_owners" does not exist`.** You are on an older copy
of the script, from before it created that table itself. Both
`create-my-account.sql` and `add-me-as-owner.sql` now do. Nothing is ever
half-created when one of them fails — each runs in a single transaction, so a
failure anywhere rolls all of it back.

**`syntax error at or near "@"`.** An email address ended up somewhere that is
not expecting one — usually a column list, or a quote mark went missing.
Neither script needs editing in more than one place any more: in
`add-me-as-owner.sql` it is the single line marked *THE ONLY LINE YOU EDIT*,
and `create-my-account.sql` needs no editing at all. Keep the quotes.

**The website is not showing my changes.** Check step 7 — the two values in
`cfi-website/assets/js/cfi-supabase.js`. Then check **Database → What your
website can see**, which asks the database directly rather than trusting what
the portal has cached.

**"Offline, changes queued".** Your edits are safe on that device and go up on
their own when the connection returns. **Database → Sync now** forces it.

**A photograph shows in the portal but not on the site.** It was saved on that
device only, which happens when an upload fails. Open it in the Media Library
and replace the file.

**The SQL failed to run.** Use `supabase-schema-plain.sql`, not the commented
one, and paste it into the SQL Editor from a plain text editor rather than
from Notes, Word or Pages.

---

## Still to fill in

These were left blank rather than invented, and every one of them is a field in
the portal. Each block that reads one hides itself until it has a real value.

| What | Where in the portal |
|---|---|
| Email address and domain — confirm both | Business Information, Contact Details |
| Facebook, Instagram and TikTok links | Social Media |
| Google rating and review count | Contact Details |
| Itensity booking link | Business Information |
| Coach names, photographs and certifications | Coaches |
| Member reviews and transformations | Testimonials |
