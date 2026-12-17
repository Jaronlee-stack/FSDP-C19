'use strict';
/* The venue roster CSV diff. Pure: no database, no clock. Given the parsed file and what the database holds, it works out
   which enrolments to add, which to remove, which stay, and which rows cannot be applied (problems, saved to Import issues).

   File: one row per enrolled student, headings class_code, member_no, full_name (other columns such as day, time, class_type are ignored).
   A row with a class code and no member number and no name is a placeholder (an empty class) and is skipped.
   The file is the whole roster of the venue: an enrolment that is not in the file is removed, except for a student who has a row with a
   problem (a typo in the name, a move into a class they may not join, ...): all their enrolments at the venue are kept, so a mistake in the
   file never leaves someone on no class. The problem goes to Import issues. */
const crypto = require('node:crypto');
const rules = require('./venueRosterRules');

const MAX_ROWS = 2000;
const HEADERS = { classCode: 'class_code', memberNo: 'member_no', name: 'full_name' };

/* a stable fingerprint of the venue's current enrolments: preview and confirm must see the same roster */
const baseHashOf = current => crypto.createHash('sha256')
  .update(current.map(e => `${e.template_id}|${e.user_id}`).sort().join('\n')).digest('hex').slice(0, 32);

class CsvError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

/* rows: parseCsv output (header first). classes: the venue's class_template rows. students: studentModel profiles of the member numbers in
   the file. current: enrolmentModel.listForDojo rows. check(profile, template, { count, enrolled }): enrolmentService.checkEnrol. */
function diffRoster({ rows, classes, students, current, check }) {
  if (!rows.length) throw new CsvError('FILE_EMPTY', 'The file is empty.');
  const headers = rows[0];
  const col = {};
  const missing = [];
  for (const [k, h] of Object.entries(HEADERS)) {
    col[k] = rules.columnIndex(headers, h);
    if (col[k] < 0) missing.push(h);
  }
  if (missing.length) throw new CsvError('COLUMN_MISSING', `The file has no ${missing.join(', ')} column. Download the roster CSV and keep its headings.`);
  const body = rows.slice(1);
  if (body.length > MAX_ROWS) throw new CsvError('FILE_TOO_LARGE', `A roster file can have at most ${MAX_ROWS} rows.`);

  const classByCode = new Map(classes.map(c => [rules.normaliseCode(c.code), c]));
  const studentByNo = new Map(students.map(s => [rules.normaliseMemberNo(s.member_no), s]));
  const currentKey = new Set(current.map(e => `${e.template_id}|${e.user_id}`));
  const countOf = new Map();
  for (const e of current) countOf.set(e.template_id, (countOf.get(e.template_id) || 0) + 1);

  const problems = [];
  const keep = new Set();          // enrolments the file mentions
  const protect = new Set();       // students with a problem row: none of their enrolments is removed
  const wanted = [];               // valid rows that are not enrolled yet
  const seen = new Set();
  const problem = (rowNo, issueType, detail, extra = {}) => { problems.push({ rowNo, issueType, detail, ...extra }); if (extra.userId) protect.add(extra.userId); };

  body.forEach((cells, i) => {
    const rowNo = i + 2;           // spreadsheet row number (the header is row 1)
    const memberNo = rules.normaliseMemberNo(cells[col.memberNo]);
    const name = (cells[col.name] || '').trim();
    const classCode = rules.normaliseCode(cells[col.classCode]);
    if (!memberNo && !name) return;                                   // an empty class placeholder
    const student = memberNo ? studentByNo.get(memberNo) || null : null;
    const template = classCode ? classByCode.get(classCode) || null : null;
    const base = { personName: name, memberNo, classCode, userId: student ? student.user_id : null, templateId: template ? template.id : null };

    const verdict = rules.classify({ memberNo, name, classCode }, { student, classId: template ? template.id : null });
    const key = student && template ? `${template.id}|${student.user_id}` : null;
    if (key && seen.has(key)) { problem(rowNo, 'Duplicate row', `Member ${memberNo} is listed in ${classCode} more than once.`, base); return; }
    if (key) seen.add(key);
    if (verdict.action !== 'enrol') {
      problem(rowNo, verdict.issueType, verdict.detail, base);
      return;
    }
    if (currentKey.has(key)) { keep.add(key); return; }               // already enrolled: unchanged
    const why = check(student, template, { count: 0, enrolled: false });
    if (why && why.code !== 'CLASS_FULL') { problem(rowNo, why.issueType, why.message, base); return; }
    wanted.push({ rowNo, ...base, code: template.code, name: student.full_name, template, student });
  });

  const toRemove = current.filter(e => !keep.has(`${e.template_id}|${e.user_id}`) && !protect.has(e.user_id))
    .map(e => ({ userId: e.user_id, templateId: e.template_id, code: e.code, memberNo: e.member_no, name: e.full_name }));
  for (const r of toRemove) countOf.set(r.templateId, countOf.get(r.templateId) - 1);

  /* capacity is checked after each class's removals, in file order */
  const toAdd = [];
  for (const w of wanted) {
    const n = countOf.get(w.templateId) || 0;
    if (n >= w.template.capacity) {
      problem(w.rowNo, 'Class full', `${w.code} is full (${w.template.capacity} places).`, { personName: w.personName, memberNo: w.memberNo, classCode: w.classCode, userId: w.userId, templateId: w.templateId });
      continue;
    }
    countOf.set(w.templateId, n + 1);
    toAdd.push({ rowNo: w.rowNo, userId: w.userId, templateId: w.templateId, code: w.code, memberNo: w.memberNo, name: w.name });
  }

  problems.sort((a, b) => a.rowNo - b.rowNo);
  const unchanged = current.length - toRemove.length;
  return {
    toAdd, toRemove, unchanged, problems,
    baseHash: baseHashOf(current),
    largeRemoval: current.length > 0 && toRemove.length * 2 > current.length
  };
}

module.exports = { diffRoster, baseHashOf, CsvError, HEADERS, MAX_ROWS };
