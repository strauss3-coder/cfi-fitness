/* =========================================================================
   CrossFit Indefinite - correct the contact details

   Sets the phone, WhatsApp and email to the box's real details.

     phone / whatsapp   +27 82 834 9200
     email              crossfitindefinite@gmail.com
     email2             cleared

   The address that was here before, info@crossfitindefinite.co.za, was
   a guess and was never real. An address that bounces is worse than
   none: an enquiry sent to it is simply lost, and nobody at the box
   ever knows it was sent.

   Once this has run, the address appears in the footer, on the contact
   page, behind every mailto link and in the structured data Google
   reads. The contact form is untouched - it still asks visitors for
   their own address, and those enquiries still arrive in the portal.

   HOW TO RUN
     Supabase dashboard -> SQL Editor -> New query -> paste all of this
     -> Run. Read the answer at the bottom.

   Safe to run more than once.

   Every comment uses slash-star rather than a double dash so the file
   survives being pasted out of Notes, Word or Pages.
   ========================================================================= */

update public.site_settings
   set value = value
             || jsonb_build_object('phone',    '+27 82 834 9200')
             || jsonb_build_object('whatsapp', '+27 82 834 9200')
             || jsonb_build_object('email',    'crossfitindefinite@gmail.com')
             || jsonb_build_object('email2',   ''),
       updated_at = now()
 where key = 'contact';


/* The answer. */
select
  value ->> 'phone'      as phone,
  value ->> 'whatsapp'   as whatsapp,
  value ->> 'email'                                                                    as email,
  case when coalesce(value ->> 'email2', '') = '' then 'removed' else value ->> 'email2' end as second_email,
  case
    when value ->> 'phone' = '+27 82 834 9200'
     and value ->> 'email' = 'crossfitindefinite@gmail.com'
    then 'DONE - hard refresh the website to see it'
    else 'CHECK - the update did not apply'
  end as result
from public.site_settings
where key = 'contact';
