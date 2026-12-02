# Stripe mock payment demo (test mode)

A standalone, throwaway sandbox to see and test the Stripe payment flow
(card + PayNow QR) **in test mode**. No real money moves. It does **not**
touch the main ASK app or need PostgreSQL.

## 1. Get free Stripe test keys
1. Sign up / log in at https://dashboard.stripe.com (no business or bank needed for test mode).
2. Make sure the dashboard is in **Test mode** (toggle, top-right).
3. Developers → API keys. Copy the **Publishable key** (`pk_test_…`) and **Secret key** (`sk_test_…`).

## 2. Add your keys
```powershell
Copy-Item stripe-demo/.env.example stripe-demo/.env
```
Open `stripe-demo/.env` and paste your `pk_test_…` and `sk_test_…` keys.
(`stripe-demo/.env` is git-ignored — never commit real keys.)

## 3. Run it (from the repo root)
```powershell
node stripe-demo/server.js
```
Open http://localhost:4242

## 4. Test
- **Card success:** `4242 4242 4242 4242`, any future expiry, any CVC, any postal code.
- **Card decline:** `4000 0000 0000 0002`.
- **PayNow:** choose PayNow to see the QR simulation (test mode auto-approves).

Every successful payment appears in your Stripe Dashboard → **Payments** (test data).

## What this proves
Server creates a PaymentIntent (price decided server-side, never trusted from
the browser) → Stripe.js renders the Payment Element (card / PayNow) → the
payment confirms in test mode. This is the same mechanism that will later plug
into `packageService.buy()`, `registrationService.activate()` and a webhook in
the real app.
