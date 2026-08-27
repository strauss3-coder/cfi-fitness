/* The photograph on each package is one of the box's own gallery shots,
   picked to match what the package actually is - the floor for
   Unlimited, a barbell for CrossFit Classes, a kettlebell for HIIT.

   Kids & Teens uses the coach briefing, because there is no photograph
   of a junior session in the gallery yet and putting an adult class on
   a children's package would be the wrong picture. Swap it in the
   portal the day the box shoots one.

   A package with no image renders the plain card it always had, so the
   grid never looks half-finished. */

/* Every price here is transcribed from the box's own membership poster.
   `tiers` carries the single / couple / student split where the poster
   lists one, and the card only renders the block when tiers exist. */
export const memberships = [
  {
    id:'mem_unlimited', name:'Unlimited', tagline:'Access to all classes',
    image:'assets/images/gallery/training-floor.jpg',
    price:750, period:'month', sessions_note:'Unlimited access to every group class',
    features:[
      'Unlimited access to all group classes',
      'CrossFit, HIIT and open classes included',
      'Coaching in every session',
      'Training programmes provided',
      'Free Saturday open class'
    ],
    tiers:[
      { label:'Single', price:750, note:'per month' },
      { label:'Couple', price:1400, note:'per month, two people' },
      { label:'Student', price:500, note:'per month, with student card' }
    ],
    compare:{
      'Classes per week':'Unlimited', 'Class types':'CrossFit, HIIT & open',
      'Coaching in every class':true, 'Training programme provided':true,
      'Free Saturday open class':true, 'Couple rate':'R1 400 / month',
      'Student rate':'R500 / month', 'Contract':'Month to month'
    },
    terms:'Month-to-month. No joining fee. Cancel with one calendar month’s notice.',
    cta_text:'Join unlimited', cta_link:'contact.html?plan=Unlimited',
    featured:true, active:true, sort_order:0
  },
  {
    id:'mem_crossfit', name:'CrossFit Classes', tagline:'Three times per week',
    image:'assets/images/gallery/barbell-clean.jpg',
    price:600, period:'month', sessions_note:'Three 60-minute coached sessions per week',
    features:[
      'Three 60-minute group sessions per week',
      'Coaching and programmes included',
      'Full CrossFit class access',
      'Scaled for your level every session',
      'Free Saturday open class'
    ],
    tiers:[
      { label:'Single', price:600, note:'per month' },
      { label:'Couple', price:1100, note:'per month, two people' },
      { label:'Student', price:400, note:'per month, with student card' }
    ],
    compare:{
      'Classes per week':'3', 'Class types':'CrossFit',
      'Coaching in every class':true, 'Training programme provided':true,
      'Free Saturday open class':true, 'Couple rate':'R1 100 / month',
      'Student rate':'R400 / month', 'Contract':'Month to month'
    },
    terms:'Month-to-month. Sessions do not carry over to the next month.',
    cta_text:'Join CrossFit', cta_link:'contact.html?plan=CrossFit%20Classes',
    featured:false, active:true, sort_order:1
  },
  {
    id:'mem_hiit', name:'HIIT Package', tagline:'Five sessions a week',
    image:'assets/images/gallery/kettlebell-swing.jpg',
    price:450, period:'month', sessions_note:'Five 45-minute group training sessions per week',
    features:[
      'Five 45-minute group sessions per week',
      'Training programmes provided',
      'Coaching in every class',
      'No barbell experience needed',
      'Free Saturday open class'
    ],
    tiers:[],
    compare:{
      'Classes per week':'5', 'Class types':'HIIT',
      'Coaching in every class':true, 'Training programme provided':true,
      'Free Saturday open class':true, 'Couple rate':false,
      'Student rate':false, 'Contract':'Month to month'
    },
    terms:'Month-to-month. HIIT class access only.',
    cta_text:'Join HIIT', cta_link:'contact.html?plan=HIIT%20Package',
    featured:false, active:true, sort_order:2
  },
  {
    id:'mem_kids', name:'Kids & Teens', tagline:'Functional fitness for young athletes',
    image:'assets/images/gallery/coach-briefing.jpg',
    price:300, period:'month', sessions_note:'Two 45-minute group fitness sessions per week',
    features:[
      'Two 45-minute sessions per week',
      'Development of physical fitness',
      'Support for school sport',
      'Sibling discount available',
      'Small, closely coached groups'
    ],
    tiers:[],
    compare:{
      'Classes per week':'2', 'Class types':'Kids & teens',
      'Coaching in every class':true, 'Training programme provided':true,
      'Free Saturday open class':true, 'Couple rate':false,
      'Student rate':'Sibling discount', 'Contract':'Month to month'
    },
    terms:'Month-to-month. Sibling discount applied on the second child onward.',
    cta_text:'Enquire for kids', cta_link:'contact.html?plan=Kids%20%26%20Teens',
    featured:false, active:true, sort_order:3
  },
  {
    id:'mem_dropin', name:'Drop-in', tagline:'One class, no commitment',
    image:'assets/images/gallery/pull-up-rig.jpg',
    price:50, period:'class', sessions_note:'A single class at any scheduled time',
    features:[
      'One class of your choice',
      'No contract, no sign-up',
      'Perfect for visitors and first-timers',
      'Coached exactly like every other class'
    ],
    tiers:[],
    compare:{
      'Classes per week':'One class', 'Class types':'Any scheduled class',
      'Coaching in every class':true, 'Training programme provided':false,
      'Free Saturday open class':true, 'Couple rate':false,
      'Student rate':false, 'Contract':'None'
    },
    terms:'Payable on the day. Please book your slot in advance so we hold you a spot.',
    cta_text:'Book a class', cta_link:'contact.html?plan=Drop-in',
    featured:false, active:true, sort_order:4
  }
];

/* Personal training. The box does not publish PT rates, so price is 0 and
   every card reads "Price on request" until the owner sets a figure in the
   portal. Nothing here is invented. */
export const ptPackages = [
  {
    id:'pt_single', name:'Single Session', description:'One hour, one-on-one, built entirely around what you want to fix — a lift, a movement, a target, or simply learning to train safely.',
    sessions:1, price:0, period:'session',
    features:['60 minutes one-on-one','Movement assessment','Technique coaching','Session plan to take away'],
    featured:false, active:true, sort_order:0
  },
  {
    id:'pt_block', name:'Coaching Block', description:'A block of private sessions with programming written between them, so the work continues when you are training on your own in class.',
    sessions:10, price:0, period:'block of 10',
    features:['Ten one-on-one sessions','Programming between sessions','Progress tracked session to session','Nutrition and recovery guidance'],
    featured:true, active:true, sort_order:1
  },
  {
    id:'pt_pair', name:'Partner Training', description:'The same private coaching, split between two people. Popular with couples, siblings and training partners who want the attention without the solo price.',
    sessions:1, price:0, period:'session, two people',
    features:['60 minutes for two','Shared programming','Same coaching attention','Ideal for couples and friends'],
    featured:false, active:true, sort_order:2
  }
];
