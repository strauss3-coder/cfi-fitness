/* Google reviews of CrossFit Indefinite, transcribed from the box's own
   listing and reproduced verbatim - the wording, punctuation and emoji are
   the reviewer's, not ours. Nothing here is invented or paraphrased.

   source is what appears under the name on the card, so it reads
   "Google review · July 2026" rather than the default "Member".

   date_text is a fixed month rather than the "a month ago" Google shows,
   because a relative date printed into a static page starts lying the
   moment it is built.

   sort_order decides the running order, and the homepage takes the first
   three - so the short, punchy ones lead and the long stories follow. The
   long ones sit in story rather than quote: both render, but the split
   keeps the intent readable.

   The typo in Annalie's review ("couches" for "coaches") is hers. A quote
   that has been silently corrected is no longer a quote, so it stands. */

const review = (id, name, rating, text, dateText, order, long) => ({
  id, name, subject:'', rating,
  quote: long ? '' : text,
  story: long ? text : '',
  result:'', photo:'', before_image:'', after_image:'', video:'',
  source:'Google review', date_text:dateText,
  featured: order < 3, active:true, sort_order:order
});

export const testimonials = [
  review('rev_venter','Willie Venter',5,
    'Best coaches I have ever worked with. Love the sense of community.',
    '2021',0),

  review('rev_smuts','Fanie Smuts',5,
    'Best CFI Family we could ask for, training is amazing and the "family" we get with is a bonus!',
    'July 2026',1),

  review('rev_vdmerwe','Brendan van der Merwe',5,
    'All round great experience. Good atmosphere and awesome coaches. Would highly recommend if you are looking at getting in shape fast.',
    '2025',2),

  review('rev_williams','Liteatia Williams',5,
    'I love training at Cfi, awesome people - awesome vibe! 😎',
    'July 2026',3),

  review('rev_coetzee','Alicia Coetzee',4,
    'Great place to crossfit. The people are really accepting and motivated.',
    '2021',4),

  review('rev_snoer','Michael Snoer',5,
    'Fantastic CrossFit box with an amazing atmosphere! The coaches are knowledgeable, supportive, and always push you to do your best while focusing on proper technique and safety. The community is welcoming, and every workout is challenging and enjoyable. Highly recommend to anyone looking to improve their fitness in a positive environment.',
    'July 2026',5,true),

  review('rev_jvrensburg','Annalie Janse van Rensburg',5,
    'CrossFit Indefinite is a place where people are continuously encouraged by knowledgeable couches to get stronger and fitter without compromising on form. The Box, where the action takes place, and the equipment are always very clean and smell fresh.',
    'July 2026',6,true),

  review('rev_benadie','Lemé Benadie',5,
    "Joining the HIIT classes at CFI has been one of the best decisions I've made. From day one, I felt welcomed and supported, no matter my fitness level.\n\nThe coaches are knowledgeable, motivating, and always make sure everyone understands the movements while encouraging you to push yourself safely. Every workout is different, which keeps things exciting and challenging, and I leave every class feeling stronger and more accomplished.\n\nWhat I appreciate most is the community. Everyone is friendly, encouraging, and genuinely wants to see each other succeed. It's a positive environment where you never feel judged, only supported and loved.\n\nIf you're looking for a place to improve your fitness, build confidence, and be part of an amazing community, I highly recommend the HIIT classes (or crossfit 😉) at CFI. I'm so grateful to be part of it!",
    'July 2026',7,true),

  review('rev_vaneeden','Marthinus Van Eeden',5,
    "I've been training at CFI in eMalahleni since 2018, and it's honestly one of the best decisions I've ever made.\n\nThe coaches, Deborah and Izell, are amazing. They're professional and know exactly what they're doing. They'll push you to be better, but always in a supportive and accommodating way. Thanks to them, I've reached a level of fitness I never thought I would.\n\nThe community here is what makes CFI special. Everyone is so welcoming, kind, and supportive. It doesn't feel like a fitness centre - it's a family. A fun house where you actually want to show up.\n\nAfter a tough day at work I'll walk into the Box exhausted, but I always leave feeling physically stronger and mentally recharged.\n\nI'm truly grateful for every single day I get to train here.",
    'July 2026',8,true),

  review('rev_pedro','Schane Pedro',5,
    "Some people think a HIIT/CrossFit box is just a place to sweat… but it's become so much more than that.\n\nA huge thank you to our incredible coaches, Deborah and Izell. Thank you for pushing us when we don't think we have anything left, for making us do just one more burpee (even when we dramatically complain 😅), for listening to our moaning, encouraging us, and believing in us on the days we don't believe in ourselves.\n\nMost of all, thank you for creating a space that feels safe, welcoming, and genuinely fun. As an introvert, finding a place where I feel comfortable, accepted, and part of a family is something I never expected from a gym. Yet that's exactly what you've built.\n\nThank you for celebrating our wins, supporting us through the tough workouts, and reminding us that fitness is about so much more than reps and times. It's about community, laughter, growth, and showing up for one another.\n\nI'm so grateful to be part of this amazing family. ❤️",
    'July 2026',9,true),

  /* Izell Erasmus is one of the coaches two other reviews name by first
     name. A staff review published as a member's is the kind of thing a
     reader spots, so it is loaded but switched off - one toggle in
     Testimonials turns it on if the box would rather show it. */
  Object.assign(review('rev_erasmus','Izell Erasmus',5,
    'Definitely the best in Witbank!\nIf you are looking for CrossFit Hyrox Hybrid Hiit workouts, then this is the place to be!\n#wherefriendsbecomefamily',
    'July 2026',10), { active:false })
];
