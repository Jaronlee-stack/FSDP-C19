-- Stripe (test-mode) integration: a payment row can be backed by a Stripe
-- PaymentIntent. The id lets the webhook match Stripe's event back to the row.
-- Rows paid the old (desk/manual) way simply leave this NULL.
ALTER TABLE payment ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255);
CREATE UNIQUE INDEX IF NOT EXISTS payment_stripe_pi_idx
  ON payment (stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;
