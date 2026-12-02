'use strict';
/* =====================================================================
   Stripe MOCK / TEST-MODE payment demo  (standalone, self-contained)
   ---------------------------------------------------------------------
   This is a throwaway dev-testing sandbox. It talks to Stripe in TEST
   MODE only: no real money ever moves. Use the test card 4242 4242 4242
   4242 (any future expiry, any CVC, any postal code), or pick PayNow to
   see the QR simulation.

   It does NOT touch the main ASK app, its routes, or PostgreSQL.
   Run:  node stripe-demo/server.js   (from the repo root)
   Then open http://localhost:4242
   ===================================================================== */

const path = require('path');
const express = require('express');

// Load env from stripe-demo/.env (git-ignored). Falls back to process env.
require('dotenv').config({ path: path.join(__dirname, '.env') });

const SECRET = process.env.STRIPE_SECRET_KEY || '';
const PUBLISHABLE = process.env.STRIPE_PUBLISHABLE_KEY || '';
const PORT = process.env.DEMO_PORT || 4242;

if (!SECRET || !PUBLISHABLE) {
  console.error('\n[stripe-demo] Missing keys. Copy stripe-demo/.env.example to stripe-demo/.env');
  console.error('              and paste your Stripe TEST keys (pk_test_... and sk_test_...).\n');
  process.exit(1);
}
if (!SECRET.startsWith('sk_test_') || !PUBLISHABLE.startsWith('pk_test_')) {
  console.error('\n[stripe-demo] Refusing to start: keys are not TEST keys.');
  console.error('              Use pk_test_... and sk_test_... only. Never live keys here.\n');
  process.exit(1);
}

const stripe = require('stripe')(SECRET);
const app = express();
app.use(express.json());
app.use(express.static(__dirname));

/* A tiny fake "catalogue" so the demo has something to buy. Prices are in
   cents and decided HERE on the server — never trusted from the browser. */
const CATALOGUE = {
  'pkg-adult-10': { name: 'Adult 10-lesson package', amount: 18000 }, // S$180.00
  'pkg-kids-10':  { name: 'Kids 10-lesson package',  amount: 15000 }, // S$150.00
  'dues-annual':  { name: 'Annual membership dues',  amount: 6000  }, // S$60.00
};

// Expose the publishable key + catalogue to the page.
app.get('/config', (_req, res) => {
  res.json({
    publishableKey: PUBLISHABLE,
    items: Object.entries(CATALOGUE).map(([id, v]) => ({ id, name: v.name, amount: v.amount })),
  });
});

/* Create a PaymentIntent. The browser sends only an item id; the server
   looks up the real price, so the amount can never be tampered with.
   automatic_payment_methods lets Stripe show card + PayNow (SGD) etc. */
app.post('/create-payment-intent', async (req, res) => {
  try {
    const item = CATALOGUE[req.body && req.body.itemId];
    if (!item) return res.status(400).json({ error: 'Unknown item' });

    const intent = await stripe.paymentIntents.create({
      amount: item.amount,
      currency: 'sgd',
      description: item.name,
      automatic_payment_methods: { enabled: true },
      metadata: { itemId: req.body.itemId, demo: 'ask-stripe-mock' },
    });

    res.json({ clientSecret: intent.client_secret, amount: item.amount, name: item.name });
  } catch (e) {
    console.error('[stripe-demo] create-payment-intent failed:', e.message);
    res.status(500).json({ error: e.message });
  }
});

/* Read back a PaymentIntent's status (used by the success page after the
   PayNow/redirect flow returns). */
app.get('/intent/:id', async (req, res) => {
  try {
    const intent = await stripe.paymentIntents.retrieve(req.params.id);
    res.json({ status: intent.status, amount: intent.amount, description: intent.description });
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log('\n  Stripe MOCK payment demo (TEST MODE — no real charges)');
  console.log(`  Open:  http://localhost:${PORT}`);
  console.log('  Test card: 4242 4242 4242 4242 | any future expiry | any CVC\n');
});
