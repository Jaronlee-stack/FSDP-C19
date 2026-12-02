-- New-member registration is pay-upfront via Stripe: the application holds the
-- PaymentIntent id so the webhook can find it and activate the account once the
-- charge succeeds. (The account, and therefore its payment rows, only exist after
-- payment, so the intent is tracked on the application, not on a payment row.)
ALTER TABLE registration_application ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255);
ALTER TABLE registration_application ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) NOT NULL DEFAULT 'none'
  CHECK (payment_status IN ('none', 'processing', 'paid', 'failed'));
CREATE UNIQUE INDEX IF NOT EXISTS registration_stripe_pi_idx
  ON registration_application (stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;
