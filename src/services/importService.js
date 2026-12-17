'use strict';
/* Import issues (Business Admin): spreadsheet rows that need a decision. A row is matched to a member (fixed) or dismissed, once.
   A venue roster CSV row names a weekly class: fixing it with a member number also puts that member on the class's roster. */
const { withTx } = require('../config/db');
const clock = require('../utils/clock');
const { notFound, conflict, badRequest, AppError } = require('../utils/errors');
const importModel = require('../models/importModel');
const memberModel = require('../models/memberModel');
const auditService = require('./auditService');
const studentModel = require('../models/studentModel');
const enrolmentModel = require('../models/enrolmentModel');
const enrolmentService = require('./enrolmentService');

const shape = i => ({
  id: i.id, file: i.file_name, row: i.row_no, issue: i.issue_type, name: i.person_name || '', detail: i.detail, status: i.status,
  matchedNo: i.matched_no || null, matchedName: i.matched_name || null, classCode: i.class_code || null
});

async function list({ status }) {
  const [issues, counts] = await Promise.all([importModel.list(status || null), importModel.counts()]);
  return { issues: issues.map(shape), counts };
}

async function decide(user, id, { status, memberNo }) {
  return withTx(async tx => {
    const cur = await importModel.get(id, tx, true);
    if (!cur) throw notFound('That import row does not exist.', 'IMPORT_NOT_FOUND');
    if (cur.status !== 'open') throw conflict('That row was already decided.', 'ALREADY_DECIDED');
    let userId = null;
    if (memberNo) {
      if (status !== 'fixed') throw badRequest('Only a fixed row can be matched to a member.', 'VALIDATION_ERROR');
      const m = await memberModel.findByMemberNo(memberNo, clock.today(), tx);
      if (!m) throw notFound('No student has that member number.', 'MEMBER_NOT_FOUND');
      userId = m.user_id;
    }
    let enrolled = null;
    if (userId && cur.template_id) {
      const template = await enrolmentModel.lockTemplate(cur.template_id, tx);
      if (template) {
        await studentModel.lock(userId, tx);
        const profile = await studentModel.getProfile(userId, tx);
        const [count, already] = await Promise.all([enrolmentModel.countForTemplate(template.id, tx), enrolmentModel.isEnrolled(userId, template.id, tx)]);
        const why = enrolmentService.checkEnrol(profile, template, { count, enrolled: already, override: true });
        if (why && why.code !== 'ALREADY_ENROLLED') throw new AppError(why.status, why.code, why.message);
        if (!why) await enrolmentService.enrolStudent(tx, userId, template);
        enrolled = template.code;
      }
    }
    await importModel.decide(id, status, userId, tx);
    await auditService.record(tx, user, { action: 'import.decided', entityType: 'import', entityId: id, summary: `Marked import row ${id} as ${status}`, details: { status, issue: cur.issue_type, matchedMemberNo: memberNo || null, enrolledIn: enrolled } });
    return { issue: shape(await importModel.get(id, tx)), counts: await importModel.counts(tx) };
  });
}
module.exports = { list, decide };
