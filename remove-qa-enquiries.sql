/* =========================================================================
   CrossFit Indefinite - remove the automated test enquiries

   The test suite used to submit the contact form for real, so every run
   dropped a row into Enquiries reading "Automated check" from
   qa@example.com. That has been fixed - the suite now inspects the
   submission and answers it itself, so it writes nothing - but the rows
   already in the inbox need clearing out.

   This deletes ONLY rows that match all three markers at once: the name
   "Automated check", the address qa@example.com, and a message
   beginning "QA check". A real enquiry cannot match all three.

   HOW TO RUN
     Supabase dashboard -> SQL Editor -> New query -> paste all of this
     -> Run. It shows you what it is about to delete, deletes it, then
     shows what is left.

   Safe to run more than once: a second run finds nothing and says so.
   ========================================================================= */

/* What is about to go. Read this before scrolling to the result. */
select id, name, email, left(message, 60) as message, created_at
from public.enquiries
where name = 'Automated check'
  and lower(email) = 'qa@example.com'
  and message like 'QA check%'
order by created_at;

delete from public.enquiries
where name = 'Automated check'
  and lower(email) = 'qa@example.com'
  and message like 'QA check%';

/* What is left. Anything listed here is a real message from the website. */
select
  count(*)                                  as enquiries_remaining,
  count(*) filter (where status = 'unread') as still_unread,
  case when count(*) = 0
    then 'Inbox is empty - every test row is gone'
    else 'These are real enquiries from the website' end as note
from public.enquiries;
