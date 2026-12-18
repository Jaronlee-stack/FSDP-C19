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
/* same, for a guest trial/pass booking */
ASK.waitForTrial = async (reference, tries = 20, gapMs = 1500) => {
  for (let i = 0; i < tries; i++) {
    const r = await ASK.get('/public/trial-bookings/' + encodeURIComponent(reference) + '/status', { noRedirect: true }).catch(() => null);
    if (r && r.done) return { status: 'done' };
    if (r && r.paymentStatus === 'failed') return { status: 'failed' };
    await new Promise(res => setTimeout(res, gapMs));
  }
  return { status: 'pending' };
};

/* Shared Stripe checkout overlay for the public pages. Returns the poll result, or null if cancelled.
   `wait(reference)` polls server status; a failed charge lets the visitor retry or cancel. */
ASK.publicStripeCheckout = async ({ clientSecret, publishableKey, amountLabel, reference, wait }) => {
  const Stripe = await ASK.loadStripeJs();
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(10,15,30,.55);display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = `<div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:24px;font:15px/1.5 system-ui,sans-serif;color:#16213B">
      <h3 style="margin:0 0 4px">Pay ${amountLabel}</h3>
      <p style="margin:0 0 16px;color:#6b7280;font-size:13px">Card or PayNow · Stripe test mode (card 4242 4242 4242 4242).</p>
      <div id="ps-el" style="min-height:40px;margin-bottom:16px"></div>
      <div style="display:flex;gap:10px"><button id="ps-pay" style="flex:1;padding:12px;border:0;border-radius:10px;background:#635bff;color:#fff;font-weight:700;cursor:pointer">Pay ${amountLabel}</button>
      <button id="ps-cancel" style="padding:12px 16px;border:1px solid #e3e6ef;border-radius:10px;background:#fff;cursor:pointer">Cancel</button></div>
      <div id="ps-msg" style="margin-top:12px;font-size:13px;color:#b42318"></div></div>`;
  document.body.appendChild(ov);
  const stripe = Stripe(publishableKey);
  const elements = stripe.elements({ clientSecret, appearance: { theme: 'stripe' } });
  elements.create('payment').mount('#ps-el');
  const msg = t => { ov.querySelector('#ps-msg').textContent = t || ''; };
  return new Promise(resolve => {
    ov.querySelector('#ps-cancel').addEventListener('click', () => { ov.remove(); resolve(null); });
    ov.querySelector('#ps-pay').addEventListener('click', async () => {
      const pay = ov.querySelector('#ps-pay'); pay.disabled = true; msg('');
      const { error } = await stripe.confirmPayment({ elements, confirmParams: { return_url: location.href }, redirect: 'if_required' });
      if (error) { pay.disabled = false; msg((error.message || 'Payment failed.') + ' Try another card or PayNow, or cancel.'); return; }
      msg('Confirming…'); pay.textContent = 'Please wait…';
      const res = await wait(reference);
      if (res.status === 'failed') { pay.disabled = false; pay.textContent = `Pay ${amountLabel}`; msg('That payment did not go through. Try another card or PayNow, or cancel.'); return; }
      ov.remove(); resolve(res);
    });
  });
};
