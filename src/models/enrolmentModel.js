'use strict';
/* class_enrollment: the fixed roster of a weekly class at an external venue, and the dated bookings it stands for.
   An enrolment is turned into real bookings: one class_attendance row (Booked, booked_via 'roster') for every upcoming Scheduled
   session of the class. So rosters, capacity, No-Show marking, the venue CSV and QR check-in all work from class_attendance as usual. */
const { query } = require('../config/db');

/* "upcoming": a later day, or today and not started yet. $3 = today (date), $4 = now (HH:MM) */
const UPCOMING = `s.status = 'Scheduled' AND (s.session_date > $3::date OR (s.session_date = $3::date AND s.start_time > $4::time))`;

/* the weekly class, locked so two enrolments (or a CSV upload) cannot both take the last place */
const lockTemplate = (templateId, db) => query(
  `SELECT t.id, t.code, t.dojo_id, t.weekday, to_char(t.start_time, 'HH24:MI') AS start_time, to_char(t.end_time, 'HH24:MI') AS end_time,
          t.class_type, t.capacity, t.kids_only, t.is_private
     FROM class_template t WHERE t.id = $1 FOR UPDATE`, [templateId], db).then(r => r.rows[0] || null);

/* every weekly class of one venue, locked (CSV upload) */
const lockDojoTemplates = (dojoId, db) => query(`SELECT id FROM class_template WHERE dojo_id = $1 ORDER BY id FOR UPDATE`, [dojoId], db).then(r => r.rows);

const isEnrolled = (userId, templateId, db) => query(
  `SELECT 1 FROM class_enrollment WHERE user_id = $1 AND template_id = $2`, [userId, templateId], db).then(r => r.rowCount > 0);

/* true when the enrolment is new */
const enrol = (userId, templateId, db) => query(
  `INSERT INTO class_enrollment (user_id, template_id) VALUES ($1, $2) ON CONFLICT (user_id, template_id) DO NOTHING`, [userId, templateId], db).then(r => r.rowCount > 0);

/* true when there was an enrolment to remove */
const unenrol = (userId, templateId, db) => query(
  `DELETE FROM class_enrollment WHERE user_id = $1 AND template_id = $2`, [userId, templateId], db).then(r => r.rowCount > 0);

const countForTemplate = (templateId, db) => query(
  `SELECT count(*)::int AS n FROM class_enrollment WHERE template_id = $1`, [templateId], db).then(r => r.rows[0].n);

/* who is enrolled in one weekly class */
const listForTemplate = (templateId, db) => query(
  `SELECT e.user_id, e.enrolled_at, sp.member_no, sp.full_name, br.name AS rank_name
     FROM class_enrollment e JOIN student_profile sp ON sp.user_id = e.user_id LEFT JOIN belt_rank br ON br.id = sp.rank_id
    WHERE e.template_id = $1 ORDER BY sp.full_name, sp.member_no`, [templateId], db).then(r => r.rows);

/* every enrolment at one venue (CSV download and the CSV diff) */
const listForDojo = (dojoId, db) => query(
  `SELECT e.user_id, e.template_id, t.code, sp.member_no, sp.full_name
     FROM class_enrollment e JOIN class_template t ON t.id = e.template_id JOIN student_profile sp ON sp.user_id = e.user_id
    WHERE t.dojo_id = $1 ORDER BY t.weekday, t.start_time, t.code, sp.full_name, sp.member_no`, [dojoId], db).then(r => r.rows);

/* a venue's weekly classes with how many are enrolled, and whether this student is (pass null for staff views) */
const classesWithCounts = (dojoId, userId, db) => query(
  `SELECT t.id, t.code, t.dojo_id, t.weekday, to_char(t.start_time, 'HH24:MI') AS start_time, to_char(t.end_time, 'HH24:MI') AS end_time,
          t.class_type, t.capacity, t.kids_only, t.is_private, ip.full_name AS instructor_name,
          (SELECT count(*) FROM class_enrollment e WHERE e.template_id = t.id)::int AS enrolled,
          EXISTS (SELECT 1 FROM class_enrollment e WHERE e.template_id = t.id AND e.user_id = $2) AS mine
     FROM class_template t LEFT JOIN instructor_profile ip ON ip.user_id = t.instructor_id
    WHERE t.dojo_id = $1 ORDER BY t.weekday, t.start_time, t.code`, [dojoId, userId], db).then(r => r.rows);

/* book the student into every upcoming session of the class; a Cancelled row is revived. Returns how many sessions. */
const addRosterBookings = (userId, templateId, today, nowHm, at, db) => query(
  `INSERT INTO class_attendance (lesson_id, user_id, attendance_status, booked_at, booked_via)
   SELECT s.lesson_id, $1, 'Booked', $5, 'roster' FROM class_session s WHERE s.template_id = $2 AND ${UPCOMING}
   ON CONFLICT (lesson_id, user_id) DO UPDATE
      SET attendance_status = 'Booked', booked_at = EXCLUDED.booked_at, booked_via = 'roster', marked_by = NULL, marked_at = NULL
    WHERE class_attendance.attendance_status = 'Cancelled'`, [userId, templateId, today, nowHm, at], db).then(r => r.rowCount);

/* cancel the student's upcoming roster bookings of the class; past attendance is kept. Returns how many. */
const cancelFutureRosterBookings = (userId, templateId, today, nowHm, note, db) => query(
  `UPDATE class_attendance a SET attendance_status = 'Cancelled', remarks = $5
     FROM class_session s
    WHERE s.lesson_id = a.lesson_id AND a.user_id = $1 AND s.template_id = $2 AND a.attendance_status = 'Booked' AND a.booked_via = 'roster' AND ${UPCOMING}`,
  [userId, templateId, today, nowHm, note], db).then(r => r.rowCount);

/* newly generated sessions of a class get everyone already enrolled in it */
const addRosterBookingsForLessons = (templateId, lessonIds, at, db) => lessonIds.length ? query(
  `INSERT INTO class_attendance (lesson_id, user_id, attendance_status, booked_at, booked_via)
   SELECT s.lesson_id, e.user_id, 'Booked', $3, 'roster'
     FROM class_session s JOIN class_enrollment e ON e.template_id = s.template_id
    WHERE s.template_id = $1 AND s.lesson_id = ANY($2::text[]) AND s.status = 'Scheduled'
   ON CONFLICT (lesson_id, user_id) DO NOTHING`, [templateId, lessonIds, at], db).then(r => r.rowCount) : Promise.resolve(0);

module.exports = {
  lockTemplate, lockDojoTemplates, isEnrolled, enrol, unenrol, countForTemplate, listForTemplate, listForDojo, classesWithCounts,
  addRosterBookings, cancelFutureRosterBookings, addRosterBookingsForLessons
};
