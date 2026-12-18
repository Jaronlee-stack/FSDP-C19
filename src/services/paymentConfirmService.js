'use strict';
/* One place the Stripe webhook calls to confirm or fail a payment, whatever the
   stakeholder flow. It looks up the Processing payment by its Stripe intent id and,
   on success, marks it Paid; on failure, marks it Failed and undoes the thing the
   payment was holding (a package is retired, a grading application is withdrawn).
   Prices/records were already fixed when the intent was created, so nothing here
   trusts Stripe for amounts. */
const { withTx } = require('../config/db');
const clock = require('../utils/clock');
const paymentModel = require('../models/paymentModel');
const packageModel = require('../models/packageModel');
const gradingModel = require('../models/gradingModel');
const memberModel = require('../models/memberModel');
const equipmentModel = require('../models/equipmentModel');

/* run the post-payment effects of a confirmed charge (the things that used to happen
   synchronously when the payment was recorded Paid). */
async function applyPaidEffects(row, tx) {
  if (row.kind === 'Annual dues') {
    const today = clock.today();
    const st = (await memberModel.statsByIds([row.user_id], today, tx))[0];
    const base = st && st.membership_expiry && st.membership_expiry > today ? st.membership_expiry : today;
    await memberModel.renewMembership(row.user_id, clock.addMonths(base, 12), today, tx);
  }
  if (row.kind === 'Dogi') await equipmentModel.markUserDogiPaid(row.user_id, tx);
}

/* Confirm (succeeded=true) or fail (false) the payment behind a Stripe intent. Idempotent:
   a row already past Processing is left as-is so repeated webhook deliveries are safe. */
async function confirmByIntent(intentId, succeeded, note) {
  return withTx(async tx => {
    const row = await paymentModel.getByIntent(intentId, tx);
    if (!row) return { matched: false };
    if (row.status !== 'Processing') return { matched: true, alreadyFinal: row.status };

    if (succeeded) {
      await paymentModel.markPaidByIntent(intentId, clock.now(), tx);
      await applyPaidEffects(row, tx);
      return { matched: true, status: 'Paid', paymentId: row.id, kind: row.kind };
    }

    /* failure: a desk "collect" of an existing bill goes back to Outstanding so it can be retried;
       everything else becomes Failed and releases what it was holding. */
    if (row.channel === 'desk' && !row.student_package_id && row.kind !== 'Dogi' && row.kind !== 'Package') {
      await paymentModel.revertToOutstanding(intentId, tx);
      return { matched: true, status: 'Outstanding', paymentId: row.id, kind: row.kind };
    }
    await paymentModel.markFailedByIntent(intentId, note || 'Payment failed at Stripe', tx);
    if (row.student_package_id) await packageModel.retire(row.student_package_id, tx);
    if (row.kind === 'Grading fee') await gradingModel.withdrawByPayment(row.id, tx);
    return { matched: true, status: 'Failed', paymentId: row.id, kind: row.kind };
  });
}

module.exports = { confirmByIntent };
