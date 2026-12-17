'use strict';
/* Venue roster CSV round-trip (Business Admin): download a venue's weekly class rosters as CSV, edit it in a spreadsheet, upload it back.
   The upload is previewed first (nothing saved); confirm applies the adds and removals in one transaction and saves the rows that could
   not be applied to Import issues. Confirm is refused when the roster changed since the preview (baseHash). */
const { withTx } = require('../config/db');
const clock = require('../utils/clock');
const { toCsv, parseCsv } = require('../utils/csv');
const { badRequest, AppError } = require('../utils/errors');
const { nextId } = require('../models/ids');
const studentModel = require('../models/studentModel');
const enrolmentModel = require('../models/enrolmentModel');
const venueRosterModel = require('../models/venueRosterModel');
const enrolmentService = require('./enrolmentService');
const auditService = require('./auditService');
const rules = require('./venueRosterRules');
const { diffRoster, CsvError, HEADERS } = require('./venueRosterDiff');

const COLUMNS = [HEADERS.classCode, 'day', 'time', 'class_type', HEADERS.memberNo, HEADERS.name];

async function download(dojoId) {
  const dojo = await enrolmentService.venueOf(dojoId);
  const [classes, enrolments] = await Promise.all([venueRosterModel.classesOfDojo(dojo.id), enrolmentModel.listForDojo(dojo.id)]);
  const byClass = new Map(classes.map(c => [c.id, []]));
  for (const e of enrolments) if (byClass.has(e.template_id)) byClass.get(e.template_id).push(e);
  const rows = [COLUMNS];
  for (const c of classes) {
    const info = [c.code, enrolmentService.DAY_NAME[c.weekday], `${c.start_time}-${c.end_time}`, c.class_type];
    const list = byClass.get(c.id);
    if (!list.length) rows.push([...info, '', '']);                      // an empty class, so every code is in the file
    for (const e of list) rows.push([...info, e.member_no, e.full_name]);
  }
  return { filename: `roster-${dojo.id}-${clock.today()}.csv`, csv: toCsv(rows) };
}

/* parse the file and diff it against the database (inside tx when applying) */
async function diff(dojoId, data, db) {
  let rows;
  try { rows = parseCsv(data); } catch (e) { throw badRequest('That file could not be read as CSV. ' + e.message, 'FILE_UNREADABLE'); }
  const col = rows.length ? rules.columnIndex(rows[0], HEADERS.memberNo) : -1;
  const memberNos = col < 0 ? [] : [...new Set(rows.slice(1).map(r => rules.normaliseMemberNo(r[col])).filter(Boolean))];
  const [classes, students, current] = await Promise.all([
    venueRosterModel.classesOfDojo(dojoId, db),
    memberNos.length ? studentModel.findManyByMemberNos(memberNos, db) : [],
    enrolmentModel.listForDojo(dojoId, db)
  ]);
  try {
    return diffRoster({ rows, classes, students, current, check: enrolmentService.checkEnrol });
  } catch (e) {
    if (e instanceof CsvError) throw badRequest(e.message, e.code);
    throw e;
  }
}

const shapeDiff = d => ({
  toAdd: d.toAdd, toRemove: d.toRemove, unchanged: d.unchanged,
  problems: d.problems.map(p => ({ rowNo: p.rowNo, issueType: p.issueType, detail: p.detail, name: p.personName || '', memberNo: p.memberNo || '', classCode: p.classCode || '' })),
  counts: { add: d.toAdd.length, remove: d.toRemove.length, unchanged: d.unchanged, problems: d.problems.length },
  largeRemoval: d.largeRemoval, baseHash: d.baseHash
});

async function preview(user, dojoId, { data }) {
  const dojo = await enrolmentService.venueOf(dojoId);
  return { venue: { id: dojo.id, name: dojo.name }, ...shapeDiff(await diff(dojo.id, data)) };
}

async function apply(user, dojoId, { fileName, data, baseHash }) {
  const dojo = await enrolmentService.venueOf(dojoId);
  return withTx(async tx => {
    await enrolmentModel.lockDojoTemplates(dojo.id, tx);             // no sign-up or other upload can change this venue meanwhile
    const d = await diff(dojo.id, data, tx);
    if (d.baseHash !== baseHash) throw new AppError(409, 'STALE_PREVIEW', 'The roster changed since your preview. Upload the file again.');
    const templates = new Map();
    const templateOf = async id => {
      if (!templates.has(id)) templates.set(id, await enrolmentModel.lockTemplate(id, tx));
      return templates.get(id);
    };
    let sessionsAdded = 0, sessionsCancelled = 0;
    for (const r of d.toRemove) sessionsCancelled += (await enrolmentService.removeStudent(tx, r.userId, await templateOf(r.templateId), `Removed from the weekly roster (${fileName})`)).sessions;
    for (const a of d.toAdd) sessionsAdded += (await enrolmentService.enrolStudent(tx, a.userId, await templateOf(a.templateId))).sessions;
    const issueIds = [];
    for (const p of d.problems) {
      const id = await nextId(tx, 'import_issue', 'id', 'I-', 2);
      await venueRosterModel.addIssue({ id, fileName, rowNo: p.rowNo, issueType: p.issueType, personName: p.personName, detail: p.detail, templateId: p.templateId }, tx);
      issueIds.push(id);
    }
    const counts = { add: d.toAdd.length, remove: d.toRemove.length, unchanged: d.unchanged, problems: d.problems.length };
    await auditService.record(tx, user, { action: 'venue.roster_csv_imported', entityType: 'venue', entityId: dojo.id,
      summary: `Imported ${fileName} for ${dojo.name}: ${counts.add} added, ${counts.remove} removed, ${counts.problems} to Import issues`,
      details: { fileName, ...counts, sessionsAdded, sessionsCancelled, issueIds } });
    return { venue: { id: dojo.id, name: dojo.name }, counts, issueIds };
  });
}

module.exports = { download, preview, apply, COLUMNS };
