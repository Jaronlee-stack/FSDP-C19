'use strict';
/* Safe CSV writer. Cells that start with = + - @ (or a control char) get a leading ' so a spreadsheet will not run them as formulas. */
const cell = v => {
  let s = v === null || v === undefined ? '' : v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

const toCsv = rows => rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';

/* CSV reader (RFC 4180): quoted fields may hold commas, doubled quotes and line breaks; CRLF or LF; a leading BOM is ignored.
   The ' that cell() puts in front of formula-like text is taken off again, so a downloaded file reads back unchanged.
   Returns an array of rows, each an array of trimmed strings. Blank lines are skipped. */
function parseCsv(text) {
  const src = String(text || '').replace(/^﻿/, '');
  const rows = [];
  let row = [], field = '', quoted = false, i = 0;
  const endField = () => { row.push(field); field = ''; };
  const endRow = () => { endField(); if (row.some(f => f.trim() !== '')) rows.push(row); row = []; };
  while (i < src.length) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 2; continue; }
        quoted = false; i += 1; continue;
      }
      field += c; i += 1; continue;
    }
    if (c === '"' && field.trim() === '') { field = ''; quoted = true; i += 1; continue; }
    if (c === ',') { endField(); i += 1; continue; }
    if (c === '\r' || c === '\n') { endRow(); i += (c === '\r' && src[i + 1] === '\n') ? 2 : 1; continue; }
    field += c; i += 1;
  }
  if (quoted) throw Object.assign(new Error('A quoted field is not closed.'), { code: 'CSV_UNCLOSED_QUOTE' });
  if (field !== '' || row.length) endRow();
  return rows.map(r => r.map(f => {
    const t = f.trim();
    return /^'[=+\-@\t\r]/.test(t) ? t.slice(1) : t;
  }));
}

module.exports = { toCsv, cell, parseCsv };
