/* =========================================================================
   CrossFit Indefinite - correct the contact details

   Sets the phone and WhatsApp to the box's real number, and removes the
   email address entirely.

     phone / whatsapp   +27 82 834 9200
     email              removed
     email2             removed

   WHY THE EMAIL IS REMOVED RATHER THAN CORRECTED
     info@crossfitindefinite.co.za was a guess at an address and was
     never real. An address that bounces is worse than none: an enquiry
     sent to it is simply lost, and nobody at the box ever knows it was
     sent.

     Every place the website prints an address is already conditional on
     this field, so clearing it removes the footer line, the contact
     card, every mailto link and the email in the structured data
     Google reads - rather than printing an empty one.

     The contact form is untouched. It still asks visitors for their own
     address, and those enquiries still arrive in the portal.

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
             || jsonb_build_object('email',    '')
             || jsonb_build_object('email2',   ''),
       updated_at = now()
 where key = 'contact';


/* The answer. */
select
  value ->> 'phone'      as phone,
  value ->> 'whatsapp'   as whatsapp,
  case when coalesce(value ->> 'email', '')  = '' then 'removed' else value ->> 'email'  end as email,
  case when coalesce(value ->> 'email2', '') = '' then 'removed' else value ->> 'email2' end as second_email,
  case
    when value ->> 'phone' = '+27 82 834 9200'
     and coalesce(value ->> 'email', '') = ''
    then 'DONE - hard refresh the website to see it'
    else 'CHECK - the update did not apply'
  end as result
from public.site_settings
where key = 'contact';
