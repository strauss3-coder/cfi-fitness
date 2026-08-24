/* Events. Every entry below is something the box actually ran and has
   photographs of. Where only the month is known, `date_text` carries the
   month and the site shows that rather than inventing a day. */
export const events = [
  {
    id:'evt_open_class', title:'Saturday Free Open Class', slug:'saturday-free-open-class',
    category:'Open Day',
    description:'Every Saturday at 08:00 the doors open to anyone who wants to try a session. It is free, it is scaled to whoever walks in, and you do not need a membership, kit or any experience. Bring a friend. This is how most of our members started.',
    image:'assets/images/gallery/training-floor.jpg', video:'',
    location:'CrossFit Indefinite, 7 Corridor Hill Crossing, Ben Fleur',
    starts_at:'', ends_at:'', date_text:'Every Saturday', time_text:'08:00 – 09:00',
    booking_link:'contact.html?event=Saturday%20Free%20Open%20Class',
    max_attendees:24, price:0, status:'upcoming', featured:true, active:true, sort_order:0
  },
  {
    id:'evt_winter_warmer', title:'Winter Warmer In-Box Competition', slug:'winter-warmer-competition',
    category:'Competition',
    description:'Our in-house winter competition. Teams of three, a full day of scored workouts on the whiteboard, and a R100 entry donation per team going straight to the Witbank SPCA. Members of every level entered — the scaling meant nobody sat it out.',
    image:'assets/images/gallery/winter-warmer-teams.jpg', video:'',
    location:'CrossFit Indefinite, Ben Fleur',
    starts_at:'2025-06-01', ends_at:'', date_text:'June 2025', time_text:'Full day',
    booking_link:'', max_attendees:0, price:100, status:'past', featured:true, active:true, sort_order:1
  },
  {
    id:'evt_crossfit_open', title:'The CrossFit Open', slug:'crossfit-open',
    category:'Competition',
    description:'The worldwide CrossFit Open, run here at the box. Three weeks, one workout a week, judged and scored in-house against everyone else who entered around the world. We run it as a Friday Night Lights style event — members judge each other, everyone stays to watch the last heat.',
    image:'assets/images/gallery/crossfit-open-2024.jpg', video:'',
    location:'CrossFit Indefinite, Ben Fleur',
    starts_at:'2024-02-29', ends_at:'', date_text:'2024 season', time_text:'Three weeks',
    booking_link:'', max_attendees:0, price:0, status:'past', featured:true, active:true, sort_order:2
  },
  {
    id:'evt_spca_drive', title:'Second Chance Club — Witbank SPCA Drive', slug:'witbank-spca-drive',
    category:'Community',
    description:'Our members filled the box with pet food and bedding and we delivered the lot to the Witbank SPCA Second Chance Club. It has become a fixture on the CFI calendar and it runs alongside the winter competition.',
    image:'assets/images/gallery/spca-donation.jpg', video:'',
    location:'Witbank SPCA',
    starts_at:'2025-06-15', ends_at:'', date_text:'June 2025', time_text:'',
    booking_link:'', max_attendees:0, price:0, status:'past', featured:false, active:true, sort_order:3
  },
  {
    id:'evt_food_drive', title:'Community Food Drive', slug:'community-food-drive',
    category:'Community',
    description:'A box-wide collection for families in eMalahleni. Members brought what they could, we photographed the pile, and it went out the same week. Fitness is the reason people come through the door — this is a large part of why they stay.',
    image:'assets/images/gallery/community-food-drive.jpg', video:'',
    location:'CrossFit Indefinite, Ben Fleur',
    starts_at:'2025-04-01', ends_at:'', date_text:'2025', time_text:'',
    booking_link:'', max_attendees:0, price:0, status:'past', featured:false, active:true, sort_order:4
  }
];

/* One standing announcement, shown on the dashboard and as the site banner. */
export const announcements = [
  {
    id:'ann_open_class', title:'Free open class every Saturday at 08:00',
    body:'No membership, no booking fee and no experience needed. Bring a friend.',
    tone:'blue', link:'events.html', link_text:'See the details',
    starts_at:'', ends_at:'', active:true, sort_order:0
  }
];
