'use strict';
/* Weekly class rosters at external venues. A student joins the fixed roster of a weekly class at their home venue; joining books them
   into every upcoming session of it (class_attendance, booked_via 'roster') and leaving cancels those bookings (past attendance stays).
   Three ways in, all through checkEnrol: the student signs up, staff add one student, or a Business Admin uploads the venue roster CSV.
   There is no payment step. */
const { withTx } = require('../config/db');
const clock = require('../utils/clock');
const { notFound, conflict, forbidden, AppError } = require('../utils/errors');
const studentModel = require('../models/studentModel');
const enrolmentModel = require('../models/enrolmentModel');
const referenceModel = require('../models/referenceModel');
const classRules = require('./classRules');
const auditService = require('./auditService');
const { ageOn } = require('./accountService');

const DAY_NAME = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const isBA = user => !!user && user.adminType === 'business';

/* why a student may not join a weekly class: null when they may. code is the API error, issueType the Import issues label. */
const REASONS = {
  MEMBERSHIP_INACTIVE: { status: 403, issueType: 'Membership inactive' },
  NOT_HOME_VENUE: { status: 403, issueType: 'Not home venue' },
  NOT_ELIGIBLE: { status: 403, issueType: 'Not eligible' },
  ALREADY_ENROLLED: { status: 409, issueType: 'Duplicate row' },
  CLASS_FULL: { status: 409, issueType: 'Class full' }
};
const reason = (code, message) => ({ code, message, ...REASONS[code] });

/* profile: studentModel row (dojo_id, account_status, age_group, gender, dob, rank_order). template: class_template row.
   count: how many are enrolled now. enrolled: is this student already. override: a Business Admin may go over capacity. */
function checkEnrol(profile, template, { count = 0, enrolled = false, override = false, day = clock.today() } = {}) {
  const name = profile.full_name || profile.member_no || 'This student';
  if (profile.account_status !== 'Active') return reason('MEMBERSHIP_INACTIVE', `${name}'s membership is not active.`);
  if (template.dojo_id === 'hq') return reason('NOT_HOME_VENUE', 'HQ classes are booked lesson by lesson, not through a weekly roster.');
  if (profile.dojo_id !== template.dojo_id) return reason('NOT_HOME_VENUE', `${name} can only join weekly classes at their home venue.`);
  if (template.is_private) return reason('NOT_ELIGIBLE', 'Private classes cannot be joined.');
  const why = classRules.whyNot({ ageGroup: profile.age_group, gender: profile.gender, ageOnDay: ageOn(profile.dob, day), rankOrder: profile.rank_order }, template);
  if (why) return reason('NOT_ELIGIBLE', `${template.class_type} is for ${why.toLowerCase()}.`);
  if (enrolled) return reason('ALREADY_ENROLLED', `${name} is already on this class's roster.`);
  if (count >= template.capacity && !override) return reason('CLASS_FULL', 'This class is full.');
  return null;
}
const toError = r => new AppError(r.status, r.code, r.message);

/* the two writes every path ends in. tx must already hold the template lock. */
async function enrolStudent(tx, userId, template) {
  const added = await enrolmentModel.enrol(userId, template.id, tx);
  const sessions = await enrolmentModel.addRosterBookings(userId, template.id, clock.today(), clock.hhmm(), clock.now(), tx);
  return { added, sessions };
}
async function removeStudent(tx, userId, template, note) {
  const removed = await enrolmentModel.unenrol(userId, template.id, tx);
  const sessions = removed ? await enrolmentModel.cancelFutureRosterBookings(userId, template.id, clock.today(), clock.hhmm(), note, tx) : 0;
  return { removed, sessions };
}

const classShape = c => ({
  templateId: c.id, code: c.code, weekday: c.weekday, day: DAY_NAME[c.weekday], time: c.start_time, end: c.end_time, type: c.class_type,
  instructor: c.instructor_name || null, cap: c.capacity, enrolled: c.enrolled, left: Math.max(0, c.capacity - c.enrolled), kids: !!c.kids_only
});

async function venueOf(dojoId) {
  const dojo = (await referenceModel.listDojos()).find(d => d.id === dojoId);
  if (!dojo) throw notFound('That venue does not exist.', 'INVALID_DOJO');
  if (dojo.id === 'hq') throw forbidden('HQ classes are booked lesson by lesson, not through a weekly roster.', 'INVALID_DOJO');
  return dojo;
}

/* ---------- student ---------- */
async function venueClasses(user) {
  const profile = await studentModel.getProfile(user.id);
  if (!profile) throw notFound('Your profile was not found.', 'PROFILE_NOT_FOUND');
  if (profile.dojo_id === 'hq') return { venue: null, classes: [] };
  const dojo = (await referenceModel.listDojos()).find(d => d.id === profile.dojo_id) || { id: profile.dojo_id, name: profile.dojo_id };
  const rows = (await enrolmentModel.classesWithCounts(profile.dojo_id, user.id)).filter(c => !c.is_private);
  const today = clock.today();
  return {
    venue: { id: dojo.id, name: dojo.name },
    active: profile.account_status === 'Active',
    classes: rows.map(c => {
      const why = classRules.whyNot({ ageGroup: profile.age_group, gender: profile.gender, ageOnDay: ageOn(profile.dob, today), rankOrder: profile.rank_order }, c);
      return { ...classShape(c), mine: !!c.mine, whyNot: why || '' };
    })
  };
}

async function enrol(user, templateId) {
  return withTx(async tx => {
    await studentModel.lock(user.id, tx);
    const profile = await studentModel.getProfile(user.id, tx);
    const template = await enrolmentModel.lockTemplate(templateId, tx);
    if (!profile || !template) throw notFound('That class does not exist.', 'CLASS_NOT_FOUND');
    const [count, enrolled] = await Promise.all([enrolmentModel.countForTemplate(template.id, tx), enrolmentModel.isEnrolled(user.id, template.id, tx)]);
    const why = checkEnrol(profile, template, { count, enrolled });
    if (why) throw toError(why);
    const { sessions } = await enrolStudent(tx, user.id, template);
    await auditService.record(tx, user, { action: 'venue.enrolled', entityType: 'class', entityId: template.id,
      summary: `Joined the weekly roster of ${template.code}`, details: { templateId: template.id, dojoId: template.dojo_id, by: 'student', sessions } });
    return { templateId: template.id, code: template.code, sessions };
  });
}

async function leave(user, templateId) {
  return withTx(async tx => {
    await studentModel.lock(user.id, tx);
    const template = await enrolmentModel.lockTemplate(templateId, tx);
    if (!template) throw notFound('That class does not exist.', 'CLASS_NOT_FOUND');
    const { removed, sessions } = await removeStudent(tx, user.id, template, 'Left the weekly roster');
    if (!removed) throw notFound('You are not on this class\'s roster.', 'NOT_ENROLLED');
    await auditService.record(tx, user, { action: 'venue.unenrolled', entityType: 'class', entityId: template.id,
      summary: `Left the weekly roster of ${template.code}`, details: { templateId: template.id, dojoId: template.dojo_id, by: 'student', sessions } });
    return { templateId: template.id, code: template.code, sessions };
  });
}

/* ---------- staff (front desk and Business Admin) ---------- */
async function staffClasses(dojoId) {
  const dojo = await venueOf(dojoId);
  const rows = await enrolmentModel.classesWithCounts(dojo.id, null);
  return { venue: { id: dojo.id, name: dojo.name }, classes: rows.map(classShape) };
}

async function roster(templateId, db) {
  const template = await enrolmentModel.lockTemplate(templateId, db);
  if (!template || template.dojo_id === 'hq') throw notFound('That weekly venue class was not found.', 'CLASS_NOT_FOUND');
  const rows = await enrolmentModel.listForTemplate(template.id, db);
  return {
    class: { templateId: template.id, code: template.code, dojoId: template.dojo_id, day: DAY_NAME[template.weekday], time: template.start_time, end: template.end_time,
      type: template.class_type, cap: template.capacity, enrolled: rows.length, left: Math.max(0, template.capacity - rows.length) },
    students: rows.map(r => ({ userId: r.user_id, memberNo: r.member_no, name: r.full_name, rank: r.rank_name || null, since: r.enrolled_at }))
  };
}
/* read-only: the template lock is only taken inside a transaction */
const rosterView = templateId => withTx(tx => roster(templateId, tx));

async function staffAdd(user, templateId, memberNo) {
  return withTx(async tx => {
    const found = await studentModel.findByMemberNo(memberNo, tx);
    if (!found) throw notFound('No student has that member number.', 'MEMBER_NOT_FOUND');
    await studentModel.lock(found.user_id, tx);
    const profile = await studentModel.getProfile(found.user_id, tx);
    const template = await enrolmentModel.lockTemplate(templateId, tx);
    if (!template) throw notFound('That class does not exist.', 'CLASS_NOT_FOUND');
    const [count, enrolled] = await Promise.all([enrolmentModel.countForTemplate(template.id, tx), enrolmentModel.isEnrolled(profile.user_id, template.id, tx)]);
    const why = checkEnrol(profile, template, { count, enrolled, override: isBA(user) });
    if (why) throw toError(why);
    const { sessions } = await enrolStudent(tx, profile.user_id, template);
    await auditService.record(tx, user, { action: 'venue.enrolled', entityType: 'class', entityId: template.id,
      summary: `Added ${profile.member_no} to the weekly roster of ${template.code}`,
      details: { templateId: template.id, dojoId: template.dojo_id, memberNo: profile.member_no, by: 'staff', overCapacity: count >= template.capacity, sessions } });
    return roster(template.id, tx);
  });
}

async function staffRemove(user, templateId, userId) {
  return withTx(async tx => {
    const template = await enrolmentModel.lockTemplate(templateId, tx);
    if (!template) throw notFound('That class does not exist.', 'CLASS_NOT_FOUND');
    const { removed, sessions } = await removeStudent(tx, userId, template, 'Removed from the weekly roster by staff');
    if (!removed) throw notFound('That student is not on this class\'s roster.', 'NOT_ENROLLED');
    await auditService.record(tx, user, { action: 'venue.unenrolled', entityType: 'class', entityId: template.id,
      summary: `Removed a student from the weekly roster of ${template.code}`, details: { templateId: template.id, dojoId: template.dojo_id, userId, by: 'staff', sessions } });
    return roster(template.id, tx);
  });
}

module.exports = {
  DAY_NAME, REASONS, checkEnrol, enrolStudent, removeStudent, venueOf,
  venueClasses, enrol, leave, staffClasses, roster: rosterView, staffAdd, staffRemove
};
