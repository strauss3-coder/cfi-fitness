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

export const settings = {
  business, contact, hours, social, appearance, seoDefaults,
  pages, footer, nav,
  integrations:{
    instagramProfile:'',            /* VERIFY — the strip hides while blank */
    instagramNote:'Follow the day-to-day at the box.',
    itensityUrl:'',
    mapEmbed:contact.mapEmbed
  }
};

export const collections = {
  coaches, classes, timetable, memberships, ptPackages,
  events, announcements, gallery, posts, faqs, pageSections, seo,
  /* Seeded empty on purpose: reviews and member transformations belong to
     real members, and none may be invented. The portal module, the website
     section and the database table are all live and working — the first row
     the owner adds appears on the site immediately. */
  testimonials:[],
  enquiries:[], bookings:[]
};
