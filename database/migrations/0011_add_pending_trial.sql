-- Guest trial / pass booking is pay-upfront via Stripe. Because a guest has no
-- real account to sign in with and the pass should only exist once paid, the
-- intent and the booking parameters are parked here until the webhook confirms
-- the charge; then the guest_pass (and any class booking) are created.
CREATE TABLE IF NOT EXISTS pending_trial (
  id                        VARCHAR(255) PRIMARY KEY,         -- PT-xx
  stripe_payment_intent_id  VARCHAR(255) UNIQUE NOT NULL,
  user_id                   VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pass_type                 VARCHAR(50)  NOT NULL,
  amount                    NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
  lesson_id                 VARCHAR(255) REFERENCES class_session(lesson_id),
  booking_date              DATE NOT NULL,
  valid_days                INTEGER NOT NULL,
  payment_status            VARCHAR(20) NOT NULL DEFAULT 'processing'
                              CHECK (payment_status IN ('processing', 'paid', 'failed')),
  guest_pass_id             VARCHAR(255),                     -- set once the pass is created
  created_at                TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
