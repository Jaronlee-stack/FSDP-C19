'use strict';
/* enrolmentService.checkEnrol: who may join the weekly roster of a venue class. Pure, no database. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkEnrol } = require('../src/services/enrolmentService');

const T = { id: 'CT-23', code: 'BEDOK-TUE7-8424', dojo_id: 'bedok', class_type: 'Adults', capacity: 2, kids_only: false, is_private: false };
const P = { user_id: 'U1', member_no: 'M1', full_name: 'Alice Tan', dojo_id: 'bedok', account_status: 'Active', age_group: 'Adult', gender: 'Female', dob: '1990-01-01', rank_order: 2 };
const code = (p, t, o) => (checkEnrol(p, t, o) || { code: null }).code;

test('an active adult at their home venue with a free place may join', () => {
  assert.equal(checkEnrol(P, T, { count: 1 }), null);
});

test('home venue only, and never an HQ class', () => {
  assert.equal(code({ ...P, dojo_id: 'tampines' }, T), 'NOT_HOME_VENUE');
  assert.equal(code({ ...P, dojo_id: 'hq' }, { ...T, dojo_id: 'hq' }), 'NOT_HOME_VENUE');
});

test('membership must be active', () => {
  assert.equal(code({ ...P, account_status: 'Lapsed' }, T), 'MEMBERSHIP_INACTIVE');
});

test('class rules apply (children, private, grade)', () => {
  assert.equal(code(P, { ...T, kids_only: true }), 'NOT_ELIGIBLE');
  assert.equal(code(P, { ...T, is_private: true }), 'NOT_ELIGIBLE');
  assert.equal(code(P, { ...T, class_type: 'Advanced' }), 'NOT_ELIGIBLE');
});

test('already on the roster', () => {
  assert.equal(code(P, T, { enrolled: true }), 'ALREADY_ENROLLED');
});

test('full, unless a Business Admin overrides', () => {
  assert.equal(code(P, T, { count: 2 }), 'CLASS_FULL');
  assert.equal(checkEnrol(P, T, { count: 2, override: true }), null);
});

test('each refusal carries the Import issues label', () => {
  assert.equal(checkEnrol({ ...P, dojo_id: 'x' }, T).issueType, 'Not home venue');
  assert.equal(checkEnrol(P, T, { count: 9 }).issueType, 'Class full');
});
