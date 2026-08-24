/* Repeated card lists across the site. One table rather than nine, keyed by
   page and section, so a new card anywhere is one row in the portal. */
let n = 0;
const s = (page,section,title,body,icon,image) =>
  ({ id:'sec_'+page+'_'+section+'_'+(++n), page, section, title, body, icon, image:image||'', active:true, sort_order:n });

export const pageSections = [
  /* --- Home: why train here --- */
  s('home','why','Coached, every single session',
    'A coach briefs the workout, scales it for the people in the room and watches every lift. You are never handed a programme and left to work it out alone.','whistle'),
  s('home','why','Scaled to whoever walks in',
    'One workout, adjusted in load, volume and movement so a first-timer and a five-year member get the same session and the same effect.','scale'),
  s('home','why','Small enough to be noticed',
    'CrossFit caps at 16, HIIT at 20. If you miss a Tuesday, somebody asks where you were. That is the whole retention strategy.','users'),
  s('home','why','A box, not a gym floor',
    'Open since 2017 with the same coach on the floor. Competitions, food drives and a dog. You are joining something, not renting equipment.','infinity'),

  /* --- Home: how to start --- */
  s('home','steps','Come to a free Saturday class',
    'Every Saturday at 08:00 the open class is free and needs no booking, no membership and no experience. Bring a friend.','calendar'),
  s('home','steps','Talk to the coach',
    'Tell us what you have done before, what hurts and what you want. Ten minutes before your first class is enough to plan around all three.','chat'),
  s('home','steps','Pick the package that fits your week',
    'Three days, five days or unlimited. Month to month, no joining fee, and you can change it whenever your week changes.','card'),

  /* --- About: values --- */
  s('about','values','Never give up',
    'It is written on our own schedule board for a reason. The last person finishing a workout gets more noise than the first, every time.','flame'),
  s('about','values','Everyone scales',
    'Scaling is not the beginner option. Experienced members scale constantly — around injuries, sleep, work and life. It is a permanent tool.','scale'),
  s('about','values','Coaching over equipment',
    'Rigs and barbells are easy to buy. A coach who knows your shoulder history and adjusts the workout for it is the thing you are actually paying for.','whistle'),
  s('about','values','The box gives back',
    'Our winter competition entry fee goes to the Witbank SPCA. Our members fill the corner of the box with food drives. That is not marketing, it is a fixture.','heart'),

  /* --- About: the facility --- */
  s('about','facility','Full competition rig',
    'Pull-up stations, rings and enough space to run a class of sixteen without anybody queueing for a bar.','rig'),
  s('about','facility','Barbells and bumper plates',
    'Full sets of Olympic bars, bumper plates and racks, with lighter technique bars for anybody learning the lifts.','barbell'),
  s('about','facility','Conditioning machines',
    'Rowers, bikes and the rest of the engine-building equipment a mixed-modal programme needs.','bike'),
  s('about','facility','Kettlebells, dumbbells, boxes',
    'The full accessory range, in enough increments that scaling load is a real option and not a rounding exercise.','kettlebell'),
  s('about','facility','Whiteboard and clock',
    'Every workout goes on the board with the times next to it. Your score is yours to chase, not anybody else’s to beat.','board'),

  /* --- About: the story so far --- */
  s('about','story','2017 — the doors open',
    'CrossFit Indefinite opens in Ben Fleur, eMalahleni, with a rig, a whiteboard and a coach who intended to know every member by name.','flag'),
  s('about','story','The schedule fills out',
    'Classes grow from a handful of morning sessions to a full board — 05:00 through 08:00 in the mornings and 15:00 through 18:00 in the afternoons, five days a week.','calendar'),
  s('about','story','Kids and teens join the board',
    'A dedicated youth class lands at 15:00 twice a week, built for coordination, strength and confidence rather than as a smaller adult session.','users'),
  s('about','story','Competition and community',
    'The in-box Winter Warmer competition and the Witbank SPCA drives become annual fixtures, and CFI members take on the worldwide CrossFit Open together.','trophy'),

  /* --- Classes: what the levels mean --- */
  s('classes','levels','Beginner friendly',
    'You have not trained in a while, or ever. Everything is scaled, nothing is timed against anybody else, and the coach stays close.','seed'),
  s('classes','levels','All levels',
    'The standard class. One workout, three or four scaling options, and a coach making the call with you rather than for you.','scale'),
  s('classes','levels','Youth',
    'School-age children and teenagers, grouped by ability rather than age, with a coach-to-athlete ratio that keeps it safe.','users'),

  /* --- Personal training: philosophy --- */
  s('pt','philosophy','Assess before you programme',
    'The first session is spent finding out how you move, what hurts and what you actually want. Everything afterwards is built on that, not on a template.','clipboard'),
  s('pt','philosophy','Technique is the fastest route',
    'A cleaner lift moves more weight than a harder effort at the same technique. Most of the early gains in private coaching come from position, not from load.','target'),
  s('pt','philosophy','It has to survive class',
    'Private sessions work best alongside group classes, not instead of them. We write the private work so it holds up when you are back on the floor with everyone else.','infinity'),

  /* --- Memberships: what every package includes --- */
  s('memberships','included','Coaching in every class',
    'Not a supervised floor. A coach briefing, scaling and correcting every session you attend, on every package.','whistle'),
  s('memberships','included','Programming written for you',
    'The workouts are programmed and progressed. You are not choosing between machines and hoping it adds up.','board'),
  s('memberships','included','Free Saturday open class',
    'The 08:00 Saturday session is free on every package — and free to the friend you bring with you.','calendar'),
  s('memberships','included','Month to month, no joining fee',
    'No contract, no sign-up cost, one calendar month’s notice. Change or pause your package as your week changes.','card'),

  /* --- Success stories: documented community wins --- */
  s('stories','wins','Winter Warmer, teams of three',
    'Our in-box winter competition puts first-year members on teams with people who have trained here since 2017. Every workout is scaled so nobody sits out, and the R100 team entry goes to the Witbank SPCA.',
    'trophy','assets/images/gallery/winter-warmer-podium.jpg'),
  s('stories','wins','CFI at the CrossFit Open',
    'Members take on the worldwide CrossFit Open here at the box, judged by each other over three weeks. Scaled and RX divisions both, and the last heat always has a crowd.',
    'flame','assets/images/gallery/crossfit-open-2024.jpg'),
  s('stories','wins','Filling the box for the SPCA',
    'Pet food and bedding piled in the corner of the box until the cars are loaded and it goes to the Witbank SPCA Second Chance Club. It happens every winter.',
    'heart','assets/images/gallery/spca-donation.jpg')
];
