/* =========================================================================
   CrossFit Indefinite — canonical settings seed.

   This is the ONE place the launch content is authored. tools/build.mjs
   turns it into supabase-seed-content.sql (what the database is loaded
   with) and assets/js/cfi-data.js (the offline fallback the
   site paints before the database answers). After launch the database is
   the source of truth and the portal edits it directly; regenerate the
   fallback from the portal with Database, Export website fallback.

   Facts marked VERIFY are placeholders the owner must confirm — they are
   left blank rather than invented, and every block that reads them hides
   itself when they are empty.
   ========================================================================= */

export const business = {
  name:'CrossFit Indefinite',
  shortName:'CFI',
  legalName:'CFI Fitness',
  tagline:'Never Give Up',
  established:'2017',
  description:'A functional fitness box in eMalahleni built on coaching, community and consistency. CrossFit, HIIT and kids classes for every level of fitness.',
  logo:'assets/images/brand/cfi-mark.svg',
  logoWall:'assets/images/brand/logo-wall.jpg',
  favicon:'assets/images/brand/favicon.svg',
  website:'https://crossfitindefinite.co.za',   /* VERIFY domain */
  bookingApp:{ name:'Itensity', url:'', note:'All classes are booked on the Itensity app.' }
};

export const contact = {
  phone:'+27 82 834 9200',
  phoneLabel:'Coach Deborah',
  phone2:'',
  whatsapp:'+27 82 834 9200',

  /* The box has no email address. info@crossfitindefinite.co.za was a
     guess at one and was never real, so it is gone: the phone and
     WhatsApp are the way to reach them.

     Every place the site prints an address is already conditional on
     this field, so leaving it empty removes the footer line, the
     contact card, the mailto links and the email in the structured
     data - rather than printing an empty one. The contact form still
     asks visitors for theirs; that is how the box replies. */
  email:'',
  email2:'',
  addressLine1:'7 Corridor Hill Crossing',
  addressLine2:'Langa Crescent, Ben Fleur',
  city:'eMalahleni',
  province:'Mpumalanga',
  postalCode:'1035',
  country:'South Africa',
  mapEmbed:'https://www.google.com/maps?q=Langa%20Crescent%2C%20Ben%20Fleur%2C%20eMalahleni%2C%20Mpumalanga&output=embed',
  mapLink:'https://www.google.com/maps/search/?api=1&query=7+Corridor+Hill+Crossing,+Langa+Crescent,+Ben+Fleur,+eMalahleni',
  googleRating:'',            /* VERIFY — the rating strip hides while blank */
  googleReviewCount:'',
  googleReviewLink:'https://www.google.com/search?kgmid=/g/11h7f_pt0r',
  showRating:false
};

export const hours = [
  { day:'Monday',    open:'05:00', close:'19:00', closed:false, note:'First class 05:00 · last class 18:00' },
  { day:'Tuesday',   open:'05:00', close:'19:00', closed:false, note:'First class 05:00 · last class 18:00' },
  { day:'Wednesday', open:'05:00', close:'19:00', closed:false, note:'First class 05:00 · last class 18:00' },
  { day:'Thursday',  open:'05:00', close:'19:00', closed:false, note:'First class 05:00 · last class 18:00' },
  { day:'Friday',    open:'05:00', close:'17:30', closed:false, note:'Last class 16:30' },
  { day:'Saturday',  open:'08:00', close:'09:30', closed:false, note:'Free open class at 08:00' },
  { day:'Sunday',    open:'',      close:'',      closed:true,  note:'Rest day — we are closed' }
];

/* Left blank on purpose. Every icon hides until the owner pastes its link
   in Portal, Social Media — an icon that goes nowhere is worse than none. */
export const social = {
  facebook:'',
  instagram:'https://www.instagram.com/_cfi__/',
  tiktok:'',
  youtube:''
};

export const appearance = {
  accent:'#2f57f0',
  accentBright:'#5c86ff',
  ok:'#2fb37c',
  headingFont:'Barlow Condensed',
  displayFont:'Anton',
  bodyFont:'Inter',
  radius:22,
  showWhatsAppButton:true,
  showBookingBanner:true
};

export const seoDefaults = {
  siteName:'CrossFit Indefinite',
  titleTemplate:'%s | CrossFit Indefinite eMalahleni',
  description:'CrossFit Indefinite is a functional fitness box in Ben Fleur, eMalahleni. Coached CrossFit, HIIT and kids classes seven days a week — since 2017.',
  keywords:'CrossFit eMalahleni, gym Witbank, HIIT classes Witbank, functional fitness Mpumalanga, CrossFit Indefinite, kids fitness eMalahleni',
  ogImage:'assets/images/hero/hero-pull-up.jpg',
  twitterHandle:'',
  robots:'index, follow',
  locale:'en_ZA'
};
