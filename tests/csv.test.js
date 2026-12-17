'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { toCsv, parseCsv } = require('../src/utils/csv');

test('plain rows, CRLF or LF, blank lines skipped', () => {
  assert.deepEqual(parseCsv('a,b\r\n1,2\n\n3,4\n'), [['a', 'b'], ['1', '2'], ['3', '4']]);
});

test('a leading BOM is ignored', () => {
  assert.deepEqual(parseCsv('﻿class_code,member_no\nX,Y'), [['class_code', 'member_no'], ['X', 'Y']]);
});

test('quoted fields keep commas, doubled quotes and line breaks', () => {
  assert.deepEqual(parseCsv('"Tan, Wei","say ""hi""","two\nlines"'), [['Tan, Wei', 'say "hi"', 'two\nlines']]);
});

test('cells are trimmed', () => {
  assert.deepEqual(parseCsv('  a ,  "b"  '), [['a', 'b']]);
});

test('what toCsv writes reads back unchanged, including the formula guard', () => {
  const rows = [['class_code', 'member_no', 'full_name'], ['BEDOK-TUE7-8424', 'ASK-2025-0001', '=cmd|calc'], ['X', '+65 9123', 'O\'Brien, "Jo"']];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});

test('an unclosed quote is an error, not a silent guess', () => {
  assert.throws(() => parseCsv('a,"b\n1,2'), { code: 'CSV_UNCLOSED_QUOTE' });
});
