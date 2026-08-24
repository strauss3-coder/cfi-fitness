/* Classes — exactly the four the box runs, taken from the 2024 class
   schedule board and the membership poster. */
export const classes = [
  {
    id:'cls_crossfit', name:'CrossFit', slug:'crossfit', category:'Group Training',
    description:'Constantly varied functional movement at high intensity, coached from start to finish. Every session has a warm-up, a strength or skill piece and a workout of the day scaled to whoever is in the room — first-timer or five-year member.',
    benefits:['Full-body strength and conditioning','Barbell, gymnastics and machine work','Coached scaling for every level','Whiteboard briefing before every session','Times posted so you can chase your own numbers'],
    difficulty:'All levels', duration_min:60, coach_id:'coach_deborah', max_members:16,
    image:'assets/images/gallery/barbell-clean.jpg', video:'',
    booking_link:'', featured:true, active:true, sort_order:0
  },
  {
    id:'cls_hiit', name:'HIIT', slug:'hiit', category:'Group Training',
    description:'Forty-five minutes of high intensity interval training built around bodyweight, dumbbell and machine work. Less technical than CrossFit, just as hard, and the fastest way back into shape if you have been away from training for a while.',
    benefits:['45 minutes, start to finish','Low technical barrier — no barbell required','Conditioning and fat loss focus','Runs five mornings a week','Pairs well with two CrossFit sessions'],
    difficulty:'Beginner friendly', duration_min:45, coach_id:'coach_deborah', max_members:20,
    image:'assets/images/gallery/kettlebell-swing.jpg', video:'',
    booking_link:'', featured:true, active:true, sort_order:1
  },
  {
    id:'cls_kids', name:'Kids & Teens Functional Fitness', slug:'kids-teens', category:'Youth',
    description:'A 45-minute class built for young athletes: movement skills, coordination, strength and the confidence that comes with both. It runs twice a week in the afternoon and supports whatever sport they already play.',
    benefits:['Development of physical fitness','Support for school sport','Coordination, agility and body awareness','Sibling discount available','Small groups, close coaching'],
    difficulty:'Youth', duration_min:45, coach_id:'coach_deborah', max_members:14,
    image:'assets/images/gallery/box-family-photo.jpg', video:'',
    booking_link:'', featured:true, active:true, sort_order:2
  },
  {
    id:'cls_open', name:'Saturday Open Class', slug:'saturday-open-class', category:'Community',
    description:'Free, every Saturday at 08:00, open to anyone. Bring a friend, bring your partner, bring someone who has never set foot in a gym. It is the easiest possible way to find out whether this suits you — and it costs nothing.',
    benefits:['Free to attend','No membership needed','Scaled for complete beginners','Bring a friend or family member','The best first session to try'],
    difficulty:'Everyone', duration_min:60, coach_id:'coach_deborah', max_members:24,
    image:'assets/images/gallery/training-floor.jpg', video:'',
    booking_link:'', featured:true, active:true, sort_order:3
  }
];
