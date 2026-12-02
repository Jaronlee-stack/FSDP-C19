'use strict';
/* Stripe webhook: Stripe calls this directly (server-to-server) when a PaymentIntent
   succeeds or fails. This is the reliable confirmation for async methods like PayNow,
   independent of whether the browser made it back. The route is mounted with a raw body
   parser (not express.json) so the signature can be verified. */
const stripeService = require('../services/stripeService');
const paymentConfirmService = require('../services/paymentConfirmService');

async function handle(req, res) {
  if (!stripeService.isEnabled()) return res.status(503).json({ error: { code: 'STRIPE_OFF', message: 'Stripe is not configured.' } });

  let event, verified;
  try {
    ({ event, verified } = stripeService.parseEvent(req.body, req.headers['stripe-signature']));
  } catch (e) {
    console.error('[stripe] webhook signature check failed:', e.message);
    return res.status(400).send(`Webhook Error: ${e.message}`);
  }
  if (!verified) console.warn('[stripe] webhook processed WITHOUT signature verification (set STRIPE_WEBHOOK_SECRET).');

  try {
    if (event.type === 'payment_intent.succeeded') {
      const r = await paymentConfirmService.confirmByIntent(event.data.object.id, true);
      console.log('[stripe] payment_intent.succeeded ->', JSON.stringify(r));
    } else if (event.type === 'payment_intent.payment_failed') {
      const pi = event.data.object;
      const note = (pi.last_payment_error && pi.last_payment_error.message) || 'Payment failed';
      const r = await paymentConfirmService.confirmByIntent(pi.id, false, note);
      console.log('[stripe] payment_intent.payment_failed ->', JSON.stringify(r));
    }
    // other event types are acknowledged and ignored
  } catch (e) {
    console.error('[stripe] webhook handler error:', e.message);
    return res.status(500).send('handler error');   // Stripe will retry
  }
  res.json({ received: true });
}

module.exports = { handle };
