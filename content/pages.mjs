/* Every heading, intro line and button label on the website, by page.
   Nothing in the markup carries copy of its own — cfi-render.js writes all
   of it from here, and the portal edits the same keys. */

const btn = (text,link) => ({ text, link });

export const pages = {
  home:{
    hero:{
      eyebrow:'eMalahleni · Est. 2017',
      title:'Strong is a',
      titleAccent:'decision',
      titleAfter:'you make daily',
      subtitle:'Coached CrossFit, HIIT and kids classes in Ben Fleur. Scaled to whoever walks through the door — whether that is your first session in a decade or your thousandth.',
      ctaPrimary:btn('Book a free class','contact.html?interest=Free%20Saturday%20class'),
      ctaSecondary:btn('See the timetable','timetable.html'),
      media:{ type:'image', image:'assets/images/hero/hero-pull-up.jpg', video:'', poster:'' }
    },
    marquee:['CrossFit','HIIT','Kids & Teens','Olympic Lifting','Gymnastics','Conditioning','Coached Classes','Never Give Up'],
    stats:[
      { value:'2017', label:'Training here since' },
      { value:'36', label:'Classes every week' },
      { value:'4', label:'Class types' },
      { value:'Free', label:'Saturday open class' }
    ],
    sections:{
      why:{ eyebrow:'Why CFI', title:'Why people train here', intro:'Four reasons members give when we ask them why they stayed.' },
      steps:{ eyebrow:'Getting started', title:'Three steps in', intro:'There is no sign-up process to get through before you can train. This is the whole thing.' },
      classes:{ eyebrow:'Classes', title:'What we run', intro:'Four classes, coached from the whiteboard to the cool-down, and every one of them scaled to the people in the room.' },
      events:{ eyebrow:'On the calendar', title:'What is coming up', intro:'Open days, competitions and community events at the box.' },
      coaches:{ eyebrow:'The team', title:'Who coaches you', intro:'The people on the floor, briefing the workout and watching your lifts.' },
      memberships:{ eyebrow:'Memberships', title:'Pick your week', intro:'Month to month, no joining fee, and the Saturday open class is free on every package.' },
      gallery:{ eyebrow:'The box', title:'Inside CFI', intro:'Training, competitions and the community that comes with them.' },
      reviews:{ eyebrow:'Members', title:'What members say', intro:'Reviews from the people who train here.' },
      news:{ eyebrow:'From the box', title:'Latest from CFI', intro:'Training notes, guidance for beginners and what is happening at the box.' },
      instagram:{ eyebrow:'Follow along', title:'@CrossFit Indefinite', intro:'The day-to-day at the box — workouts, members and the occasional dog.' }
    },
    cta:{
      title:'Your first class is on Saturday at 08:00',
      body:'It is free, it is scaled to complete beginners, and you do not need to book, join or bring anything but shoes and water.',
      primary:btn('Message us on WhatsApp',''),
      secondary:btn('See all class times','timetable.html'),
      image:'assets/images/hero/hero-floor.jpg'
    }
  },

  about:{
    hero:{ title:'A box built on coaching, not equipment',
      intro:'CrossFit Indefinite opened in Ben Fleur in 2017 with a rig, a whiteboard and one intention: that nobody who trains here should ever be an anonymous face at the back of a class.',
      image:'assets/images/gallery/box-family-photo.jpg' },
    story:{
      eyebrow:'Our story', title:'Since 2017',
      body:`CrossFit Indefinite started in Ben Fleur, eMalahleni, with a small class list and a coach who knew everyone in the room by name. That has not changed, and it was never going to — it is the entire reason the box exists.

What has changed is the board. The schedule now runs from 05:00 for the people who train before work, through the morning, and again from 15:00 to 18:00 for everyone who does not. A dedicated kids and teens class sits in the middle of the afternoon. Saturday is one free open class, and Sunday is a rest day, properly.

The people who train here are not athletes who found a gym. They are shift workers, parents, students and retirees who found a room where the workout gets adjusted to them rather than the other way round. Some of them compete. Most of them do not. Both are the point.`,
      image:'assets/images/gallery/training-floor.jpg',
      image2:'assets/images/gallery/coach-briefing.jpg'
    },
    mission:{ title:'Our mission',
      body:'To coach every person who walks through our door properly — scaling the work to them, watching every lift, and building the kind of fitness that still works when they are sixty. Nobody trains unsupervised and nobody gets left behind in a workout.' },
    vision:{ title:'Our vision',
      body:'To be the box in eMalahleni that people stay at for years rather than months, because the coaching is worth coming back for and the community is worth belonging to.' },
    sections:{
      values:{ eyebrow:'What we stand for', title:'Core values', intro:'The four things we will not compromise on.' },
      facility:{ eyebrow:'The facility', title:'What is on the floor', intro:'Everything a mixed-modal programme needs, and enough of it that a full class never queues.' },
      story:{ eyebrow:'The road here', title:'How CFI grew', intro:'' },
      team:{ eyebrow:'The coaches', title:'Meet the team', intro:'Coaching is what you are paying for. These are the people doing it.' }
    },
    cta:{ title:'Come and see the place', body:'The Saturday 08:00 open class is free and open to anyone. No booking, no membership, no pressure.',
      primary:btn('Get in touch','contact.html'), secondary:btn('View the timetable','timetable.html'),
      image:'assets/images/hero/hero-rig.jpg' }
  },

  classes:{
    hero:{ title:'Classes', intro:'Four classes, every one of them coached from the whiteboard briefing to the cool-down, and every one of them scaled to whoever is in the room.',
      image:'assets/images/hero/hero-push-jerk.jpg' },
    sections:{ levels:{ eyebrow:'Difficulty', title:'What the levels mean', intro:'Every class is scaled. These labels describe the technical demand, not who is allowed in.' } },
    cta:{ title:'Not sure which class to start with?', body:'Come to the free Saturday open class at 08:00, or message us and we will point you at the right one for where you are now.',
      primary:btn('Ask a coach','contact.html'), secondary:btn('See class times','timetable.html'),
      image:'assets/images/hero/hero-floor.jpg' }
  },

  pt:{
    hero:{ title:'Personal Training', intro:'One-on-one coaching for the things a group class cannot give you the time for — a lift you want to fix, an injury you are working around, or a target with a date on it.',
      image:'assets/images/gallery/coach-briefing.jpg' },
    philosophyIntro:{ eyebrow:'How we coach', title:'Training philosophy', intro:'Three principles that decide what your private sessions actually look like.' },
    packagesIntro:{ eyebrow:'Packages', title:'How private coaching works', intro:'Rates depend on what you are after and how often, so every package below is quoted rather than fixed. Message us and we will give you a number the same day.' },
    trainersIntro:{ eyebrow:'Your coach', title:'Who you will be working with', intro:'' },
    transformIntro:{ eyebrow:'Results', title:'Member transformations', intro:'Progress from members who have agreed to share it.' },
    cta:{ title:'Tell us what you are working towards', body:'Send us a message with what you want to fix or reach, and we will come back with a plan and a price.',
      primary:btn('Request a quote','contact.html?interest=Personal%20Training'), secondary:btn('See group classes','classes.html'),
      image:'assets/images/hero/hero-rig.jpg' }
  },

  timetable:{
    hero:{ title:'Timetable', intro:'The same board that hangs in the box. Classes run Monday to Saturday — we are closed on Sundays.',
      image:'assets/images/hero/hero-floor.jpg' },
    note:'All classes are booked on the Itensity app. If you are not set up on it yet, message us on 082 834 9200 and we will sort it out.',
    cta:{ title:'Book your spot', body:'Classes are booked on the Itensity app. New to the box? Message us and we will get you on it — or just come to the free Saturday session.',
      primary:btn('Message us','contact.html'), secondary:btn('See membership options','memberships.html'),
      image:'assets/images/hero/hero-pull-up.jpg' }
  },

  gallery:{
    hero:{ title:'Gallery', intro:'Training, competitions, community days and the inside of the box.',
      image:'assets/images/hero/hero-rig.jpg' },
    cta:{ title:'See it in person', body:'Photographs only get you so far. The Saturday open class at 08:00 is free.',
      primary:btn('Come and train','contact.html'), secondary:btn('View the timetable','timetable.html'),
      image:'assets/images/hero/hero-floor.jpg' }
  },

  memberships:{
    hero:{ title:'Memberships', intro:'Month to month. No joining fee. No contract. Pick the package that fits the week you actually have.',
      image:'assets/images/hero/hero-push-jerk.jpg' },
    sections:{ included:{ eyebrow:'Every package', title:'What you always get', intro:'Regardless of which package you are on.' } },
    compare:{ eyebrow:'Side by side', title:'Compare the packages', intro:'What each package includes, at a glance.' },
    termsTitle:'Membership terms',
    terms:`All packages run month to month with no joining fee and no fixed term.

- Cancellation requires one calendar month’s written notice.
- Couple packages cover two named people on one membership.
- Student rates require a valid student card, shown at sign-up.
- The sibling discount applies from the second child onward on kids and teens memberships.
- Sessions on limited packages do not carry over into the following month.
- The free Saturday open class is available on every package, and to guests.
- Drop-in classes are payable on the day. Please book your spot in advance.

Membership does not include the Itensity app booking fee where one applies. Speak to us if your circumstances change — we would rather pause a membership than lose a member.`,
    cta:{ title:'Still deciding?', body:'Try a class first. Saturday at 08:00 is free, or a single drop-in during the week is R50.',
      primary:btn('Book a class','contact.html'), secondary:btn('Read the FAQs','faq.html'),
      image:'assets/images/hero/hero-floor.jpg' }
  },

  events:{
    hero:{ title:'Events', intro:'Open days, in-box competitions, challenges and the community drives that come with them.',
      image:'assets/images/gallery/winter-warmer-teams.jpg' },
    upcoming:{ eyebrow:'Coming up', title:'Upcoming events', intro:'What is on the calendar right now.' },
    past:{ eyebrow:'The archive', title:'Past events', intro:'What we have run before — and what comes round again.' },
    cta:{ title:'Want in on the next one?', body:'Competitions are open to members and the friends they bring. Ask a coach or message us and we will add you to the list.',
      primary:btn('Get in touch','contact.html'), secondary:btn('See the gallery','gallery.html'),
      image:'assets/images/gallery/winter-warmer-podium.jpg' }
  },

  stories:{
    hero:{ title:'Success Stories', intro:'What members have done here — the competitions, the milestones and the change that shows up months after the first class.',
      image:'assets/images/gallery/winter-warmer-podium.jpg' },
    wins:{ eyebrow:'Community wins', title:'What the box has done together', intro:'' },
    reviews:{ eyebrow:'In their words', title:'Member stories', intro:'Reviews and transformations from members who have agreed to share them.' },
    share:{ title:'Share your story',
      body:'If CFI has changed something for you, we would like to put it here. Send us a few lines and a photograph if you have one — nothing gets published without your say-so.',
      primary:btn('Send us your story','contact.html?interest=My%20success%20story'), secondary:btn('See the gallery','gallery.html') },
    cta:{ title:'Start your own', body:'Every story on this page began with somebody walking in for a free Saturday class.',
      primary:btn('Book a free class','contact.html'), secondary:btn('See memberships','memberships.html'),
      image:'assets/images/hero/hero-pull-up.jpg' }
  },

  blog:{
    hero:{ title:'News & Training Notes', intro:'Guidance for beginners, training notes from the coach and what is happening at the box.',
      image:'assets/images/gallery/coach-briefing.jpg' },
    cta:{ title:'Questions we have not answered?', body:'The FAQ covers most of them. If yours is not there, message us — we will answer it and probably write it up.',
      primary:btn('Read the FAQs','faq.html'), secondary:btn('Contact us','contact.html'),
      image:'assets/images/hero/hero-floor.jpg' }
  },

  faq:{
    hero:{ title:'Frequently Asked Questions', intro:'Everything people ask before their first class — and a few things they ask after it.',
      image:'assets/images/hero/hero-rig.jpg' },
    closing:'Still have a question?',
    cta:{ title:'Ask us directly', body:'If it is not answered here, message us on WhatsApp. Somebody who actually coaches at the box will answer you.',
      primary:btn('Contact us','contact.html'), secondary:btn('See the timetable','timetable.html'),
      image:'assets/images/hero/hero-floor.jpg' }
  },

  contact:{
    hero:{ title:'Contact', intro:'Phone, WhatsApp, email or simply arrive on a Saturday morning at 08:00. All four work.',
      image:'assets/images/hero/hero-floor.jpg' },
    form:{ eyebrow:'Send a message', title:'Get in touch', intro:'Tell us what you are after and we will come back to you. Nothing you send here goes anywhere but our inbox.',
      submit:'Send message', success:'Thank you — your message is with us. We will come back to you as soon as we can.',
      error:'We could not send that just now. Please phone or WhatsApp us on 082 834 9200 instead.' },
    labels:{ phone:'Phone', whatsapp:'WhatsApp', email:'Email', address:'Find us', hours:'Trading hours', social:'Follow us', booking:'Class bookings' },
    interests:['Free Saturday class','Membership enquiry','Drop-in class','Personal Training','Kids & Teens classes','Corporate or group booking','Events & competitions','Something else'],
    mapTitle:'Where to find us'
  },

  account:{
    hero:{ title:'Member Area', intro:'Your membership, your payment dates and your own details. This is a separate login from the one that runs the website.',
      image:'assets/images/hero/hero-floor.jpg' }
  },

  privacy:{
    hero:{ title:'Privacy Policy', intro:'How CrossFit Indefinite handles the information you give us.' },
    updated:'2026-08-23',
    body:`## Who we are

CrossFit Indefinite ("CFI", "we", "us") operates a fitness facility at 7 Corridor Hill Crossing, Langa Crescent, Ben Fleur, eMalahleni, Mpumalanga, South Africa, and the website you are reading. We are the responsible party for the personal information described below, as that term is used in the Protection of Personal Information Act, 2013 (POPIA).

## What we collect

We collect only what you give us and what we need to answer you.

- **Enquiry and booking forms.** Your name, phone number, email address, the class or package you are asking about and the message you write.
- **Membership records.** If you join, we keep the contact details and payment reference needed to administer your membership.
- **Photographs.** We photograph classes, competitions and community events. If you would prefer not to appear in a photograph on this website or our social media, tell any coach and we will honour it without discussion.

We do not use advertising trackers, we do not build profiles of visitors, and we do not sell or rent your information to anybody.

## Why we hold it

- To answer your enquiry.
- To administer your membership and class bookings.
- To tell you about changes to class times, closures and events at the box.

## Who else sees it

Enquiries submitted through this website are stored in our content management system, which runs on Supabase. Class bookings are handled through the Itensity app, which operates under its own privacy terms. Neither uses your information for any purpose beyond providing that service to us.

## How long we keep it

Enquiries are kept for as long as they are useful and then deleted. Membership records are kept for as long as you are a member and for five years afterwards, which is the period South African tax and accounting rules require.

## Your rights

Under POPIA you may ask us what personal information we hold about you, ask us to correct it, ask us to delete it, and object to us using it. Contact us on the details below and we will act on it.

## Cookies

This website sets no advertising or tracking cookies. Your browser may store a small amount of information locally so the site remembers your preferences, such as which day of the timetable you last looked at. That information never leaves your device.

## Changes

If this policy changes we will update the date at the top of this page.

## Contact

Questions about this policy, or a request about your own information, can go to the phone number, WhatsApp or email address on our contact page.`
  },

  terms:{
    hero:{ title:'Terms & Conditions', intro:'The terms that apply to membership, class bookings and use of this website.' },
    updated:'2026-08-23',
    body:`## 1. Who these terms are with

These terms are between you and CrossFit Indefinite, a fitness facility at 7 Corridor Hill Crossing, Langa Crescent, Ben Fleur, eMalahleni, Mpumalanga. By training with us or using this website you accept them.

## 2. Membership

- All memberships run month to month. There is no joining fee and no fixed term.
- Cancellation requires one calendar month's written notice. A message to the number on our contact page is sufficient.
- Membership fees are payable monthly in advance.
- Couple packages cover two named people. Student rates require a valid student card.
- Sessions on limited packages do not carry over into the following month.
- We may suspend a membership where fees remain unpaid, after telling you first.

## 3. Classes and bookings

- Classes are booked through the Itensity app. Class sizes are capped so that every person can be coached.
- Please cancel a booking you cannot attend so that the spot goes to somebody else.
- We may change class times or cancel a class — for example over public holidays or during a competition. We will give as much notice as we reasonably can, on this website and on our social media.
- The free Saturday open class is offered at our discretion and is open to members and guests alike.

## 4. Health, safety and your own responsibility

- Exercise carries risk. By training with us you confirm that you are medically fit to take part, and that you have told us about any injury, illness, pregnancy or condition that affects your training.
- You must follow the coach's instructions, including instructions to scale, stop or reduce load.
- You use the equipment at your own risk and must return it to where it belongs.
- We are not liable for injury, loss or damage except where the law does not allow us to exclude it — in particular, nothing here limits liability for death or personal injury caused by our negligence, or any right you have under the Consumer Protection Act, 2008.

## 5. Behaviour at the box

We ask for very little: arrive on time, look after the equipment, pick up after yourself, and treat every person in the room the way you would want to be treated. We reserve the right to end a membership where this is not met, and we will refund any unused portion if we do.

## 6. Children

Children in the kids and teens classes remain the responsibility of the parent or guardian who brought them, before and after the class. Children may not be on the training floor during adult classes.

## 7. Photography

We photograph classes and events for use on this website and our social media. Tell any coach if you would rather not appear and we will exclude you.

## 8. This website

- The content of this site is provided in good faith and kept up to date through our own content management system. Class times and prices can change; the schedule shown here is the schedule as we last updated it.
- Text, photographs and the CrossFit Indefinite name and mark on this site belong to us and may not be reproduced without permission.
- "CrossFit" is a registered trademark of CrossFit, LLC and is used here in that context.

## 9. Enquiries submitted online

An enquiry sent through this website is a request to be contacted. It is not a booking and does not create a membership until we confirm it with you.

## 10. Governing law

These terms are governed by the law of the Republic of South Africa.

## 11. Changes

We may update these terms. The date at the top of this page shows when they last changed.`
  }
};

export const footer = {
  about:'A functional fitness box in Ben Fleur, eMalahleni. Coached CrossFit, HIIT and kids classes since 2017 — scaled to whoever walks in.',
  quickLinksTitle:'Explore',
  trainTitle:'Train with us',
  contactTitle:'Find us',
  hoursTitle:'Trading hours',
  copyright:'CrossFit Indefinite. All rights reserved.',
  credit:'',
  legal:[ { text:'Member area', link:'account.html' },
          { text:'Privacy Policy', link:'privacy.html' },
          { text:'Terms & Conditions', link:'terms.html' } ]
};

export const nav = [
  { text:'Home',              link:'index.html',             group:'drawer' },
  { text:'About',             link:'about.html',             group:'main' },
  { text:'Classes',           link:'classes.html',           group:'main' },
  { text:'Personal Training', link:'personal-training.html', group:'main' },
  { text:'Timetable',         link:'timetable.html',         group:'main' },
  { text:'Memberships',       link:'memberships.html',       group:'main' },
  { text:'Contact',           link:'contact.html',           group:'main' },
  { text:'Gallery',           link:'gallery.html',           group:'more' },
  { text:'Events',            link:'events.html',            group:'more' },
  { text:'Success Stories',   link:'success-stories.html',   group:'more' },
  { text:'Blog & News',       link:'blog.html',              group:'more' },
  { text:'FAQ',               link:'faq.html',               group:'more' },
  { text:'Member login',      link:'account.html',           group:'more' }
];
