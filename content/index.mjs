/* The whole launch dataset, assembled. tools/build.mjs is the only consumer. */
import { business, contact, hours, social, appearance, seoDefaults } from './settings.mjs';
import { coaches }       from './coaches.mjs';
import { classes }       from './classes.mjs';
import { timetable }     from './timetable.mjs';
import { memberships, ptPackages } from './memberships.mjs';
import { events, announcements }   from './events.mjs';
import { gallery }       from './gallery.mjs';
import { posts }         from './posts.mjs';
import { faqs }          from './faqs.mjs';
import { pageSections }  from './sections.mjs';
import { seo }           from './seo.mjs';
import { pages, footer, nav } from './pages.mjs';
import { testimonials }  from './testimonials.mjs';

export const settings = {
  business, contact, hours, social, appearance, seoDefaults,
  pages, footer, nav,
  integrations:{
    instagramProfile:'https://www.instagram.com/_cfi__/',
    instagramNote:'Follow the day-to-day at the box.',
    itensityUrl:'',
    mapEmbed:contact.mapEmbed
  }
};

export const collections = {
  coaches, classes, timetable, memberships, ptPackages,
  events, announcements, gallery, posts, faqs, pageSections, seo,
  /* Real Google reviews, transcribed from the box's listing. Nothing here
     is invented - see the note at the top of testimonials.mjs. Member
     transformations (the before/after cards) are still empty for the same
     reason they always were: those photographs belong to members and only
     they can supply them. */
  testimonials,
  enquiries:[], bookings:[]
};
