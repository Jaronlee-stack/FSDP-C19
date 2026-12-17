'use strict';
/* Lookups for venue roster CSV rows (a venue's weekly classes by code) and the Import issues a roster file raises. */
const { query } = require('../config/db');

const TEMPLATE_COLS = `t.id, t.code, t.dojo_id, t.weekday, to_char(t.start_time, 'HH24:MI') AS start_time, to_char(t.end_time, 'HH24:MI') AS end_time,
  t.class_type, t.capacity, t.kids_only, t.is_private, t.instructor_id`;

/* every weekly class of one venue, keyed later by code (BEDOK-TUE7-8424) */
const classesOfDojo = (dojoId, db) => query(
  `SELECT ${TEMPLATE_COLS} FROM class_template t WHERE t.dojo_id = $1 ORDER BY t.weekday, t.start_time, t.code`, [dojoId], db).then(r => r.rows);

const addIssue = (i, db) => query(
  `INSERT INTO import_issue (id, file_name, row_no, issue_type, person_name, detail, status, matched_user_id, template_id)
   VALUES ($1, $2, $3, $4, $5, $6, 'open', $7, $8)`,
  [i.id, i.fileName, i.rowNo, i.issueType, i.personName || null, i.detail, i.matchedUserId || null, i.templateId || null], db);

module.exports = { classesOfDojo, addIssue };
