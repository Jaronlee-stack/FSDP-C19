'use strict';
/* AIKIDO SHINJU-KAI — public-data.js
   The public forms talk to the API: the HQ classes of a day, trial / guest-pass booking, and membership registration.
   The server works out every price; the pages only show what they are told. */

/* HQ group classes a visitor can join on one day ('YYYY-MM-DD'): [{ lessonId, time, end, type, ins, cap, left, kids }] */
ASK.load.sessions = async day => (await ASK.get('/public/sessions?date=' + encodeURIComponent(day))).sessions;

ASK.act.trial = body => ASK.post('/public/trial-bookings', body);
ASK.act.register = body => ASK.post('/public/registrations', body);

/* ---------- Stripe (test mode) for the public join form ---------- */
ASK.stripeJs = ASK.stripeJs || null;
ASK.loadStripeJs = ASK.loadStripeJs || (() => (ASK.stripeJs = ASK.stripeJs || new Promise((resolve, reject) => {
  if (window.Stripe) return resolve(window.Stripe);
  const s = document.createElement('script');
  s.src = 'https://js.stripe.com/v3/'; s.onload = () => resolve(window.Stripe); s.onerror = () => reject(new Error('Could not load Stripe.js'));
  document.head.appendChild(s);
})));
/* poll the public status endpoint until the webhook activates the account (or payment fails) */
ASK.waitForRegistration = async (applicationId, tries = 20, gapMs = 1500) => {
  for (let i = 0; i < tries; i++) {
    const r = await ASK.get('/public/registrations/' + encodeURIComponent(applicationId) + '/status', { noRedirect: true }).catch(() => null);
    if (r && r.activated) return { status: 'activated', memberNo: r.memberNo };
    if (r && r.paymentStatus === 'failed') return { status: 'failed' };
    await new Promise(res => setTimeout(res, gapMs));
  }
  return { status: 'pending' };
};
