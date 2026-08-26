/* =========================================================================
   CrossFit Indefinite - the Google reviews

   Loads the eleven reviews from the box's Google listing into the
   testimonials table. Every one is transcribed verbatim: the wording,
   punctuation and emoji are the reviewer's. Nothing is invented.

   WHY THIS FILE EXISTS SEPARATELY
     supabase-seed-content.sql now carries these too, but re-running the
     whole seed would also overwrite classes, hours, prices and every
     other edit made in the portal since launch. This file touches the
     testimonials table and nothing else.

   HOW TO RUN
     Supabase dashboard -> SQL Editor -> New query -> paste all of this
     -> Run. Read the answer at the bottom.

   Safe to run more than once: each row is matched on its id and updated
   rather than duplicated.

   ONE ROW ARRIVES SWITCHED OFF
     Izell Erasmus is one of the coaches two of the other reviews name.
     A staff review published as a member's is the sort of thing a reader
     notices, so it loads with active = false and appears nowhere on the
     site. To publish it: Portal -> Testimonials -> Izell Erasmus -> set
     it active. To drop it instead, delete the row there.

   Every comment uses slash-star rather than a double dash so the file
   survives being pasted out of Notes, Word or Pages.
   ========================================================================= */

insert into public.testimonials (id, name, subject, rating, quote, story, result, photo, before_image, after_image, video, source, date_text, featured, active, sort_order) values
  ('rev_venter', 'Willie Venter', '', 5, 'Best coaches I have ever worked with. Love the sense of community.', '', '', '', '', '', '', 'Google review', '2021', true, true, 0),
  ('rev_smuts', 'Fanie Smuts', '', 5, 'Best CFI Family we could ask for, training is amazing and the "family" we get with is a bonus!', '', '', '', '', '', '', 'Google review', 'July 2026', true, true, 1),
  ('rev_vdmerwe', 'Brendan van der Merwe', '', 5, 'All round great experience. Good atmosphere and awesome coaches. Would highly recommend if you are looking at getting in shape fast.', '', '', '', '', '', '', 'Google review', '2025', true, true, 2),
  ('rev_williams', 'Liteatia Williams', '', 5, 'I love training at Cfi, awesome people - awesome vibe! 😎', '', '', '', '', '', '', 'Google review', 'July 2026', false, true, 3),
  ('rev_coetzee', 'Alicia Coetzee', '', 4, 'Great place to crossfit. The people are really accepting and motivated.', '', '', '', '', '', '', 'Google review', '2021', false, true, 4),
  ('rev_snoer', 'Michael Snoer', '', 5, '', 'Fantastic CrossFit box with an amazing atmosphere! The coaches are knowledgeable, supportive, and always push you to do your best while focusing on proper technique and safety. The community is welcoming, and every workout is challenging and enjoyable. Highly recommend to anyone looking to improve their fitness in a positive environment.', '', '', '', '', '', 'Google review', 'July 2026', false, true, 5),
  ('rev_jvrensburg', 'Annalie Janse van Rensburg', '', 5, '', 'CrossFit Indefinite is a place where people are continuously encouraged by knowledgeable couches to get stronger and fitter without compromising on form. The Box, where the action takes place, and the equipment are always very clean and smell fresh.', '', '', '', '', '', 'Google review', 'July 2026', false, true, 6),
  ('rev_benadie', 'Lemé Benadie', '', 5, '', 'Joining the HIIT classes at CFI has been one of the best decisions I''ve made. From day one, I felt welcomed and supported, no matter my fitness level.

The coaches are knowledgeable, motivating, and always make sure everyone understands the movements while encouraging you to push yourself safely. Every workout is different, which keeps things exciting and challenging, and I leave every class feeling stronger and more accomplished.

What I appreciate most is the community. Everyone is friendly, encouraging, and genuinely wants to see each other succeed. It''s a positive environment where you never feel judged, only supported and loved.

If you''re looking for a place to improve your fitness, build confidence, and be part of an amazing community, I highly recommend the HIIT classes (or crossfit 😉) at CFI. I''m so grateful to be part of it!', '', '', '', '', '', 'Google review', 'July 2026', false, true, 7),
  ('rev_vaneeden', 'Marthinus Van Eeden', '', 5, '', 'I''ve been training at CFI in eMalahleni since 2018, and it''s honestly one of the best decisions I''ve ever made.

The coaches, Deborah and Izell, are amazing. They''re professional and know exactly what they''re doing. They''ll push you to be better, but always in a supportive and accommodating way. Thanks to them, I''ve reached a level of fitness I never thought I would.

The community here is what makes CFI special. Everyone is so welcoming, kind, and supportive. It doesn''t feel like a fitness centre - it''s a family. A fun house where you actually want to show up.

After a tough day at work I''ll walk into the Box exhausted, but I always leave feeling physically stronger and mentally recharged.

I''m truly grateful for every single day I get to train here.', '', '', '', '', '', 'Google review', 'July 2026', false, true, 8),
  ('rev_pedro', 'Schane Pedro', '', 5, '', 'Some people think a HIIT/CrossFit box is just a place to sweat… but it''s become so much more than that.

A huge thank you to our incredible coaches, Deborah and Izell. Thank you for pushing us when we don''t think we have anything left, for making us do just one more burpee (even when we dramatically complain 😅), for listening to our moaning, encouraging us, and believing in us on the days we don''t believe in ourselves.

Most of all, thank you for creating a space that feels safe, welcoming, and genuinely fun. As an introvert, finding a place where I feel comfortable, accepted, and part of a family is something I never expected from a gym. Yet that''s exactly what you''ve built.

Thank you for celebrating our wins, supporting us through the tough workouts, and reminding us that fitness is about so much more than reps and times. It''s about community, laughter, growth, and showing up for one another.

I''m so grateful to be part of this amazing family. ❤️', '', '', '', '', '', 'Google review', 'July 2026', false, true, 9),
  ('rev_erasmus', 'Izell Erasmus', '', 5, 'Definitely the best in Witbank!
If you are looking for CrossFit Hyrox Hybrid Hiit workouts, then this is the place to be!
#wherefriendsbecomefamily', '', '', '', '', '', '', 'Google review', 'July 2026', false, false, 10)
on conflict (id) do update set name = excluded.name, subject = excluded.subject, rating = excluded.rating, quote = excluded.quote, story = excluded.story, result = excluded.result, photo = excluded.photo, before_image = excluded.before_image, after_image = excluded.after_image, video = excluded.video, source = excluded.source, date_text = excluded.date_text, featured = excluded.featured, active = excluded.active, sort_order = excluded.sort_order;

/* The answer. */
select
  count(*)                                          as reviews_loaded,
  count(*) filter (where active)                    as showing_on_the_site,
  count(*) filter (where not active)                as switched_off,
  round(avg(rating)::numeric, 2)                    as average_rating,
  case when count(*) = 11
    then 'DONE - open the website and look at Success Stories'
    else 'CHECK - expected 11 rows' end             as result
from public.testimonials;
