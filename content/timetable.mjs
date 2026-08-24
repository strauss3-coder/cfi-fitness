/* The 2024 class schedule board, transcribed exactly.
   day: 0 = Sunday … 6 = Saturday, matching Date.getDay(). */
const CF   = { class_id:'cls_crossfit', class_name:'CrossFit',  duration:60, capacity:16 };
const HIIT = { class_id:'cls_hiit',     class_name:'HIIT',      duration:45, capacity:20 };
const KIDS = { class_id:'cls_kids',     class_name:'Kids & Teens Functional Fitness', duration:45, capacity:14 };
const OPEN = { class_id:'cls_open',     class_name:'Saturday Open Class', duration:60, capacity:24 };

const add = (mins, start) => {
  const [h,m] = start.split(':').map(Number);
  const t = h*60 + m + mins;
  return String(Math.floor(t/60)%24).padStart(2,'0') + ':' + String(t%60).padStart(2,'0');
};

/* [day, start, template, note] */
const rows = [
  [1,'05:00',CF],[1,'06:00',HIIT],[1,'07:00',CF],[1,'08:00',HIIT],
  [1,'15:00',KIDS],[1,'16:00',CF],[1,'17:00',CF],[1,'18:00',CF],

  [2,'05:00',CF],[2,'06:00',HIIT],[2,'07:00',CF],[2,'08:00',HIIT],
  [2,'16:00',CF],[2,'17:00',CF],[2,'18:00',CF],

  [3,'05:00',CF],[3,'06:00',HIIT],[3,'07:00',CF],[3,'08:00',HIIT],
  [3,'15:00',KIDS],[3,'16:00',CF],[3,'17:00',CF],[3,'18:00',CF],

  [4,'05:00',CF],[4,'06:00',HIIT],[4,'07:00',CF],[4,'08:00',HIIT],
  [4,'16:00',CF],[4,'17:00',CF],[4,'18:00',CF],

  [5,'05:00',CF],[5,'06:00',HIIT],[5,'07:00',CF],[5,'08:00',HIIT],[5,'16:30',CF],

  [6,'08:00',OPEN,'Free and open to everyone — no membership needed']
];

export const timetable = rows.map((r,i) => {
  const [day,start,t,note] = r;
  return {
    id:'tt_' + day + '_' + start.replace(':',''),
    day, start_time:start, end_time:add(t.duration,start),
    class_id:t.class_id, class_name:t.class_name,
    coach_id:'coach_deborah', coach_name:'Coach Deborah',
    capacity:t.capacity, booked:0, status:'scheduled',
    note:note||'', active:true, sort_order:i
  };
});
