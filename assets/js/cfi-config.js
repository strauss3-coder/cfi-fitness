/**
 * cfi-config.js — the one file that connects this website to your portal.
 *
 * WHAT TO DO
 *   Paste your Supabase project URL and PUBLISHABLE key between the quotes
 *   below, save, and upload. That is the whole job.
 *
 *   Both values are in your Supabase dashboard under
 *   Project Settings -> API. Your portal also has them ready to copy:
 *   Database -> Connect your website to this database.
 *
 * WHICH KEY
 *   The one labelled publishable or anon. It is designed to sit in public
 *   website source — row level security is what protects your data, not
 *   hiding this. The service_role key bypasses every rule in the database
 *   and must never go in this file.
 *
 * WHAT HAPPENS UNTIL YOU DO
 *   The website works perfectly and shows its built-in copy of the
 *   content. What it cannot do is follow your portal, take enquiries, or
 *   run the member area. Those three need this.
 *
 * This file is separate from cfi-supabase.js on purpose: that one is
 * library code that gets replaced when the site is rebuilt, and your keys
 * should not live in something that can be overwritten.
 */
(function (w) {
  var settings = {

    url: 'https://gqadpjeibnylocrylsyp.supabase.co',
    key: 'sb_publishable_4WJXTVbJ0puUBBwdotL9bg_WTS2bs19'

  };

  /* Filled in, this file is the answer and wins. Left blank, it steps
     aside for anything a host has already set — otherwise an empty file
     would silently switch off a site that was configured some other way,
     which is a horrible way to find out. */
  if (settings.url && settings.key) w.CFI_CONFIG = settings;
  else w.CFI_CONFIG = w.CFI_CONFIG || settings;
})(window);
