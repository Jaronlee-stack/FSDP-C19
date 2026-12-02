'use strict';
/* Thin wrapper around the Stripe SDK (test mode for this project).
   Stripe is OPTIONAL: when STRIPE_SECRET_KEY is not set, isEnabled() is false and
   the payment flows fall back to the original synchronous mock (insert as Paid).
   Amounts are always in cents and always decided server-side by the caller. */
const config = require('../config');

let client = null;
if (config.stripe && config.stripe.secretKey) {
  client = require('stripe')(config.stripe.secretKey);
}

const isEnabled = () => client !== null;
const publishableKey = () => (config.stripe ? config.stripe.publishableKey : null);

/* Create a PaymentIntent. `amountCents` is an integer; `metadata` ties it back
   to our payment row so the webhook can find it. automatic_payment_methods lets
   Stripe offer card + PayNow (SGD) in the Payment Element. */
async function createIntent({ amountCents, currency = 'sgd', description, metadata }) {
  if (!client) throw new Error('Stripe is not configured');
  return client.paymentIntents.create({
    amount: amountCents,
    currency,
    description,
    metadata: metadata || {},
    automatic_payment_methods: { enabled: true }
  });
}

const retrieveIntent = id => { if (!client) throw new Error('Stripe is not configured'); return client.paymentIntents.retrieve(id); };

/* Verify and parse a webhook event from the raw request body + signature header.
   Falls back to parsing without verification only when no webhook secret is set
   (handy for local dev), with a clear flag so the caller can log it. */
function parseEvent(rawBody, signature) {
  if (!client) throw new Error('Stripe is not configured');
  const secret = config.stripe.webhookSecret;
  if (secret) return { event: client.webhooks.constructEvent(rawBody, signature, secret), verified: true };
  return { event: JSON.parse(rawBody.toString('utf8')), verified: false };
}

module.exports = { isEnabled, publishableKey, createIntent, retrieveIntent, parseEvent };
