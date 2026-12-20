/**
 * Retired duplicate posts → the one article kept for that search query.
 *
 * The autopilot used to write the same handful of topics over and over, so
 * the blog had ~90 posts chasing ~40 queries and they competed with each
 * other in Google. Each group below keeps its oldest URL (indexed longest)
 * and sends every other version there with a permanent redirect. Retired
 * posts stay in the database (and in the autopilot's "don't repeat" list),
 * but are hidden from /blog, the sitemap and their own URL.
 *
 * To bring one back, delete its line here and redeploy.
 */
export const BLOG_REDIRECTS: Record<string, string> = {
  // Med spa answering service — choosing / vetting one
  "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a--2": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",
  "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a--3": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",
  "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a--4": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",
  "judge-a-med-spa-answering-service-by-its-paper-trail-not-its-demo": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",
  "mystery-shop-your-own-phone-a-two-week-test-for-any-med-spa-answering-service": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",
  "stress-testing-a-med-spa-answering-service-before-you-sign": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",
  "the-five-calls-that-separate-a-good-med-spa-answering-service-from-a-bad-one": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",
  "buying-a-med-spa-answering-service-the-contract-details-and-questions-that-expos": "what-to-look-for-in-a-med-spa-answering-service-and-the-questions-that-expose-a-",

  // Med spa scheduling software features
  "med-spa-scheduling-software-the-features-that-matter-and-the-ones-that-are-demo--2": "med-spa-scheduling-software-the-features-that-matter-and-the-ones-that-are-demo-",
  "med-spa-scheduling-software-the-features-that-matter-and-the-ones-that-are-demo--3": "med-spa-scheduling-software-the-features-that-matter-and-the-ones-that-are-demo-",

  // Med spa receptionist cost
  "what-a-med-spa-receptionist-actually-costs-in-2026-salary-benefits-turnover-and--2": "what-a-med-spa-receptionist-actually-costs-in-2026-salary-benefits-turnover-and-",
  "what-a-med-spa-receptionist-actually-costs-in-2026-salary-benefits-turnover-and--3": "what-a-med-spa-receptionist-actually-costs-in-2026-salary-benefits-turnover-and-",

  // Med spa software: EMR vs booking vs CRM
  "med-spa-software-in-2026-emr-booking-and-crm-are-three-different-jobs-2": "med-spa-software-in-2026-emr-booking-and-crm-are-three-different-jobs",
  "med-spa-software-in-2026-emr-booking-and-crm-are-three-different-jobs-3": "med-spa-software-in-2026-emr-booking-and-crm-are-three-different-jobs",
  "one-patient-four-records-deciding-which-med-spa-system-owns-what": "med-spa-software-in-2026-emr-booking-and-crm-are-three-different-jobs",

  // Switching med spa software / migrating client history
  "switching-med-spa-software-without-losing-your-client-history-2": "switching-med-spa-software-without-losing-your-client-history",
  "the-parts-of-your-client-history-that-dont-actually-migrate": "switching-med-spa-software-without-losing-your-client-history",

  // Med spa marketing without an agency
  "med-spa-marketing-ideas-that-work-without-an-agency-retainer-2": "med-spa-marketing-ideas-that-work-without-an-agency-retainer",

  // Med spa no-shows without a deposit
  "cutting-med-spa-no-shows-without-charging-a-deposit-2": "cutting-med-spa-no-shows-without-charging-a-deposit",
  "no-show-fixes-for-med-spas-that-dont-require-a-card-on-file": "cutting-med-spa-no-shows-without-charging-a-deposit",

  // Missed call text back message
  "missed-call-text-back-for-med-spas-what-the-first-message-should-actually-say-2": "missed-call-text-back-for-med-spas-what-the-first-message-should-actually-say",
  "writing-the-missed-call-text-a-line-by-line-template-for-aesthetics-clinics": "missed-call-text-back-for-med-spas-what-the-first-message-should-actually-say",

  // Front desk scripts for price shoppers
  "front-desk-scripts-for-med-spas-handling-price-shoppers-without-discounting-2": "front-desk-scripts-for-med-spas-handling-price-shoppers-without-discounting",

  // Two-location call routing
  "one-phone-number-two-locations-how-to-route-calls-so-neither-front-desk-ends-up--2": "one-phone-number-two-locations-how-to-route-calls-so-neither-front-desk-ends-up-",
  "one-phone-number-two-locations-how-to-route-calls-so-neither-front-desk-ends-up--3": "one-phone-number-two-locations-how-to-route-calls-so-neither-front-desk-ends-up-",
  "stop-routing-by-location-sort-two-clinic-calls-by-what-the-caller-actually-needs": "one-phone-number-two-locations-how-to-route-calls-so-neither-front-desk-ends-up-",

  // Package clients who stop showing up
  "clients-who-stop-showing-up-halfway-through-a-package-how-to-find-them-and-get-t-2": "clients-who-stop-showing-up-halfway-through-a-package-how-to-find-them-and-get-t",

  // Tox rebooking reminders
  "why-your-tox-clients-drift-from-3-months-to-6-building-a-rebooking-reminder-that-2": "why-your-tox-clients-drift-from-3-months-to-6-building-a-rebooking-reminder-that",
  "the-tox-recall-list-nobody-runs-make-rebooking-a-weekly-habit-not-a-message": "why-your-tox-clients-drift-from-3-months-to-6-building-a-rebooking-reminder-that",

  // Consultation follow-up in the first 48 hours
  "the-48-hour-window-why-aesthetic-consultations-go-cold-and-what-to-send-before-t-2": "the-48-hour-window-why-aesthetic-consultations-go-cold-and-what-to-send-before-t",
  "the-48-hour-window-after-a-consult-what-to-send-before-the-lead-goes-quiet": "the-48-hour-window-why-aesthetic-consultations-go-cold-and-what-to-send-before-t",

  // Full calendar, flat revenue
  "your-calendar-looks-full-but-revenue-is-flat-do-you-need-another-injector-or-bet-2": "your-calendar-looks-full-but-revenue-is-flat-do-you-need-another-injector-or-bet",

  // Call volume by hour
  "when-do-med-spa-calls-actually-come-in-map-your-call-volume-by-hour-before-you-d": "when-do-med-spa-calls-actually-come-in-map-your-call-volume-by-hour-first",

  // Weekly metrics
  "what-a-med-spa-owner-should-track-weekly-and-whats-just-noise": "the-weekly-numbers-worth-checking-at-a-med-spa-and-the-ones-that-waste-your-mond",

  // Calls that come in during treatment
  "the-med-spa-front-desk-problem-nobody-budgets-for-calls-that-come-in-while-youre": "the-treatment-block-blind-spot-building-phone-coverage-around-the-hours-you-phys",
  "answering-the-phone-mid-treatment-costs-more-than-missing-the-call": "the-treatment-block-blind-spot-building-phone-coverage-around-the-hours-you-phys",

  // AI receptionist that sounds human
  "can-an-ai-receptionist-book-aesthetic-consultations-without-sounding-like-a-robo": "sounding-human-is-a-script-problem-not-a-voice-problem",

  // Intake forms before the appointment
  "intake-forms-arent-paperwork-theyre-a-scheduling-constraint": "stop-chasing-intake-forms-on-appointment-morning-get-paperwork-back-before-clien",

  // Realtors: open-house follow-up
  "your-open-house-sign-in-sheet-is-a-perishable-asset": "following-up-with-open-house-visitors-before-they-lose-interest",
  "open-house-follow-up-sort-first-then-send": "following-up-with-open-house-visitors-before-they-lose-interest",
  "the-two-weeks-after-an-open-house-building-a-follow-up-cadence-that-runs-itself": "following-up-with-open-house-visitors-before-they-lose-interest",

  // Realtors: home valuation request → listing appointment
  "the-48-hours-after-a-home-valuation-request": "turning-a-home-valuation-request-into-a-listing-appointment",
  "from-whats-my-home-worth-to-a-date-on-the-calendar": "turning-a-home-valuation-request-into-a-listing-appointment",

  // Realtors: routing listing inquiries
  "who-gets-the-lead-writing-listing-inquiry-routing-rules-your-team-will-actually-": "routing-new-listing-inquiries-to-the-right-agent-without-losing-them-first",
  "sort-the-inquiry-before-you-assign-the-agent": "routing-new-listing-inquiries-to-the-right-agent-without-losing-them-first",

  // Contractors: estimate follow-up
  "the-homeowner-update-schedule-what-to-send-between-the-estimate-and-the-final-wa": "why-your-estimates-go-quiet-and-the-follow-up-system-that-fixes-it",
  "sort-your-open-estimates-by-why-theyre-stalled-not-by-how-old-they-are": "why-your-estimates-go-quiet-and-the-follow-up-system-that-fixes-it",
  "give-homeowners-something-new-to-read-every-time-you-follow-up": "why-your-estimates-go-quiet-and-the-follow-up-system-that-fixes-it",

  // Contractors: qualifying job inquiries
  "screening-job-inquiries-when-youre-already-elbow-deep-in-a-service-call": "qualifying-new-job-inquiries-while-the-crew-is-on-site",
  "the-qualification-rules-that-run-your-phone-when-the-whole-crew-is-on-a-roof": "qualifying-new-job-inquiries-while-the-crew-is-on-site",

  // Contractors: local landing page for quote requests
  "the-service-area-page-that-earns-a-quote-request-instead-of-a-bounce": "building-a-landing-page-that-turns-local-searches-into-quote-requests",
};

export const RETIRED_SLUGS = Object.keys(BLOG_REDIRECTS);
export const isRetiredSlug = (slug: string) => Object.hasOwn(BLOG_REDIRECTS, slug);
