'use strict';
/* pending_trial: a guest trial/pass booking that is waiting for its Stripe charge to
   confirm. Once the webhook confirms, trialService turns it into a real guest_pass. */
const { query } = require('../config/db');

const insert = (p, db) => query(
  `INSERT INTO pending_trial (id, stripe_payment_intent_id, user_id, pass_type, amount, lesson_id, booking_date, valid_days)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
  [p.id, p.intentId, p.userId, p.passType, p.amount, p.lessonId || null, p.bookingDate, p.validDays], db);

const getByIntent = (intentId, db) => query(
  `SELECT * FROM pending_trial WHERE stripe_payment_intent_id = $1 FOR UPDATE`, [intentId], db).then(r => r.rows[0] || null);

const get = (id, db) => query(`SELECT * FROM pending_trial WHERE id = $1`, [id], db).then(r => r.rows[0] || null);

const markPaid = (id, guestPassId, db) => query(
  `UPDATE pending_trial SET payment_status = 'paid', guest_pass_id = $2 WHERE id = $1`, [id, guestPassId], db);
const markFailed = (id, db) => query(`UPDATE pending_trial SET payment_status = 'failed' WHERE id = $1`, [id], db);

module.exports = { insert, getByIntent, get, markPaid, markFailed };
