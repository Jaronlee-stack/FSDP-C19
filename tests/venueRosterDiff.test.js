'use strict';
/* The venue roster CSV comparison: adds, removals, moves, problems, capacity and the stale-preview fingerprint. Pure, no database. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { diffRoster, baseHashOf } = require('../src/services/venueRosterDiff');
const { checkEnrol } = require('../src/services/enrolmentService');

const T1 = { id: 'CT-23', code: 'BEDOK-TUE7-8424', dojo_id: 'bedok', class_type: 'Adults', capacity: 3, kids_only: false, is_private: false };
const T2 = { id: 'CT-24', code: 'BEDOK-SAT10-8561', dojo_id: 'bedok', class_type: 'Adults', capacity: 2, kids_only: false, is_private: false };
const adult = (no, name, over = {}) => ({ user_id: 'U-' + no, member_no: no, full_name: name, dojo_id: 'bedok', account_status: 'Active', age_group: 'Adult', gender: 'Male', dob: '1990-01-01', rank_order: 2, ...over });
const A = adult('M1', 'Alice Tan'), B = adult('M2', 'Bob Lim'), C = adult('M3', 'Chen Wei'), D = adult('M4', 'Dina Ong');
const E = adult('M5', 'Eve Koh', { dojo_id: 'tampines' }), F = adult('M6', 'Farah Ali', { account_status: 'Lapsed' });
const STUDENTS = [A, B, C, D, E, F];
const enrolled = (s, t) => ({ user_id: s.user_id, template_id: t.id, code: t.code, member_no: s.member_no, full_name: s.full_name });

const HEAD = 'class_code,day,time,class_type,member_no,full_name';
const line = (t, s, name = s.full_name) => `${t.code},Tue,19:00-20:00,Adults,${s.member_no},${name}`;
const run = (lines, current) => diffRoster({ rows: require('../src/utils/csv').parseCsv([HEAD, ...lines].join('\n')), classes: [T1, T2], students: STUDENTS, current, check: checkEnrol });

test('the downloaded file uploaded unchanged changes nothing', () => {
  const current = [enrolled(A, T1), enrolled(B, T1)];
  const d = run([line(T1, A), line(T1, B), `${T2.code},Sat,10:00-11:00,Adults,,`], current);
  assert.deepEqual([d.toAdd.length, d.toRemove.length, d.unchanged, d.problems.length], [0, 0, 2, 0]);
});

test('a new row adds, a deleted row removes, a changed class code moves', () => {
  const current = [enrolled(A, T1), enrolled(B, T1)];
  const d = run([line(T2, A), line(T1, C)], current);           // A moved T1 -> T2, B deleted, C added
  assert.deepEqual(d.toAdd.map(a => `${a.memberNo}>${a.code}`).sort(), ['M1>BEDOK-SAT10-8561', 'M3>BEDOK-TUE7-8424']);
  assert.deepEqual(d.toRemove.map(r => `${r.memberNo}<${r.code}`).sort(), ['M1<BEDOK-TUE7-8424', 'M2<BEDOK-TUE7-8424']);
  assert.equal(d.problems.length, 0);
});

test('a misspelt name is a problem and does NOT unenrol the student', () => {
  const current = [enrolled(A, T1)];
  const d = run([line(T1, A, 'Alise Tan')], current);
  assert.equal(d.toRemove.length, 0);
  assert.equal(d.problems[0].issueType, 'Name mismatch');
  assert.equal(d.problems[0].rowNo, 2);
});

test('a move into a class the student may not join keeps their old class (never left on no class)', () => {
  const child = adult('M7', 'Kid Lee', { age_group: 'Child' });
  const MIXED = { ...T2, id: 'CT-25', code: 'BEDOK-SUN9-0001', class_type: 'Mixed', capacity: 9 };
  const d = diffRoster({ rows: require('../src/utils/csv').parseCsv([HEAD, `${T1.code},,,,M7,Kid Lee`].join('\n')), classes: [T1, MIXED],
    students: [child], current: [enrolled(child, MIXED)], check: checkEnrol });
  assert.equal(d.toRemove.length, 0);
  assert.equal(d.problems[0].issueType, 'Not eligible');
});

test('unknown member, unknown class and duplicate rows are problems', () => {
  const d = run([
    'BEDOK-TUE7-8424,,,,M99,Nobody',
    'NOPE-CODE,,,,M3,Chen Wei',
    line(T1, C), line(T1, C)
  ], []);
  assert.deepEqual(d.problems.map(p => p.issueType), ['Unknown member', 'Unknown class', 'Duplicate row']);
  assert.equal(d.toAdd.length, 1);
});

test('another venue\'s member and an inactive membership are problems', () => {
  const d = run([line(T1, E), line(T1, F)], []);
  assert.deepEqual(d.problems.map(p => p.issueType), ['Not home venue', 'Membership inactive']);
  assert.equal(d.toAdd.length, 0);
});

test('capacity is checked after removals: a freed place can be taken in the same file', () => {
  const current = [enrolled(A, T2), enrolled(B, T2)];               // T2 is full (2)
  const d = run([line(T2, A), line(T2, C)], current);              // B removed, C takes the place
  assert.deepEqual(d.toAdd.map(a => a.memberNo), ['M3']);
  assert.deepEqual(d.toRemove.map(r => r.memberNo), ['M2']);
  assert.equal(d.problems.length, 0);
});

test('adds over capacity become Class full problems, in file order', () => {
  const d = run([line(T2, A), line(T2, B), line(T2, C)], []);
  assert.deepEqual(d.toAdd.map(a => a.memberNo), ['M1', 'M2']);
  assert.deepEqual(d.problems.map(p => [p.issueType, p.rowNo]), [['Class full', 4]]);
});

test('removing more than half the venue is flagged for a second confirmation', () => {
  const current = [enrolled(A, T1), enrolled(B, T1), enrolled(C, T1)];
  assert.equal(run([line(T1, A)], current).largeRemoval, true);
  assert.equal(run([line(T1, A), line(T1, B)], current).largeRemoval, false);
});

test('missing headings reject the whole file', () => {
  assert.throws(() => diffRoster({ rows: [['class', 'member']], classes: [], students: [], current: [], check: checkEnrol }), { code: 'COLUMN_MISSING' });
});

test('the fingerprint changes when the roster changes, not when the order does', () => {
  const a = [enrolled(A, T1), enrolled(B, T1)];
  assert.equal(baseHashOf(a), baseHashOf([...a].reverse()));
  assert.notEqual(baseHashOf(a), baseHashOf([...a, enrolled(C, T1)]));
});
