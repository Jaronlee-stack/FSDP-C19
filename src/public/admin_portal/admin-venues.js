'use strict';
/* AIKIDO SHINJU-KAI — admin-venues.js  (office portal, Business Admin: external venues)
   The venue roster CSV round-trip (download, upload, preview, confirm), each weekly class's roster (add or remove one student) and the
   venue attendance export. The server checks every rule and works out the changes; this file reads the file and shows what came back.
   Loaded before admin-business.js, which calls vnInit. */

const vnMaxFile = 90 * 1000;
let vnPending = null;   // { dojo, fileName, data, baseHash } of the file being previewed

function vnVenues() {
  return (ASK.ref.dojos || []).filter(d => d.id !== 'hq');
}

function vnFillSelect(sel, withAll) {
  const opts = vnVenues().map(d => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('');
  sel.innerHTML = (withAll ? '<option value="all">All venues</option>' : '') + opts;
}

function vnInit() {
  vnFillSelect($('#vnDojo'), false);
  vnFillSelect($('#vnExportCentre'), true);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore' }).format(new Date());
  $('#vnTo').value = today;
  $('#vnFrom').value = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore' }).format(new Date(Date.now() - 30 * 86400000));
  $('#vnDojo').addEventListener('change', () => { vnClearPreview(); vnLoadClasses(); });
  $('#vnDownload').addEventListener('click', () => run(() => ASK.baRosterCsv($('#vnDojo').value)));
  $('#vnPreview').addEventListener('click', vnPreview);
  $('#vnFile').addEventListener('change', vnClearPreview);
  $('#vnClass').addEventListener('change', vnLoadRoster);
  $('#vnAdd').addEventListener('click', vnAdd);
  $('#vnRoster').addEventListener('click', e => { const b = e.target.closest('[data-remove]'); if (b) vnRemove(b.dataset.remove, b.dataset.name); });
  $('#vnResult').addEventListener('click', e => {
    if (e.target.closest('#vnConfirm')) vnConfirm();
    else if (e.target.closest('#vnCancel')) vnClearPreview();
  });
  $('#vnExport').addEventListener('click', vnExport);
  return vnLoadClasses();
}

/* ---------- roster CSV ---------- */
function vnClearPreview() {
  vnPending = null;
  $('#vnResult').hidden = true;
  $('#vnResult').innerHTML = '';
}

const vnReadText = file => new Promise((resolve, reject) => {
  const fr = new FileReader();
  fr.onload = () => resolve(String(fr.result || ''));
  fr.onerror = () => reject(new Error('The file could not be read.'));
  fr.readAsText(file);
});

async function vnPreview() {
  const file = $('#vnFile').files[0];
  if (!file) { toast('Choose the edited CSV file first.', 'bad'); return; }
  if (!/\.csv$/i.test(file.name)) { toast('Use a .csv file (in Excel: Save As, CSV UTF-8).', 'bad'); return; }
  if (file.size > vnMaxFile) { toast('That file is too large. Split the roster into smaller files.', 'bad'); return; }
  const data = await vnReadText(file).catch(e => { ASK.errToast(e); return null; });
  if (data === null) return;
  const dojo = $('#vnDojo').value;
  const r = await run(() => ASK.load.baRosterPreview(dojo, { fileName: file.name, data }));
  if (!r) return;
  vnPending = { dojo, fileName: file.name, data, baseHash: r.baseHash };
  vnShowPreview(r);
}

const vnRows = (list, fmt) => list.length ? `<div class="rows" style="margin-top:6px">${list.map(fmt).join('')}</div>` : '<p class="sub" style="margin:4px 0 0">None.</p>';

function vnShowPreview(r) {
  const c = r.counts;
  const person = x => `<div class="row"><div><b>${esc(x.name || x.memberNo)}</b> · ${esc(x.memberNo)}<br><span class="sub">${esc(x.code)}${x.rowNo ? ` · row ${esc(x.rowNo)}` : ''}</span></div></div>`;
  const prob = p => `<div class="row"><div><b>Row ${esc(p.rowNo)}</b> · ${esc(p.issueType)}${p.name ? ` · ${esc(p.name)}` : ''}<br><span class="sub">${esc(p.detail)}</span></div></div>`;
  const nothing = !c.add && !c.remove && !c.problems;
  $('#vnResult').innerHTML = `
    <div class="sub" style="margin-top:12px"><b>Preview for ${esc(r.venue.name)}</b> · ${esc(c.add)} to add · ${esc(c.remove)} to remove · ${esc(c.unchanged)} unchanged · ${esc(c.problems)} with problems</div>
    <h4 style="margin:12px 0 0">Add</h4>${vnRows(r.toAdd, person)}
    <h4 style="margin:12px 0 0">Remove</h4>${vnRows(r.toRemove, person)}
    <h4 style="margin:12px 0 0">Problems <span class="sub">(saved to Import issues on confirm)</span></h4>${vnRows(r.problems, prob)}
    ${r.largeRemoval ? `<label class="chk" style="margin-top:12px;display:flex;gap:8px;align-items:center"><input type="checkbox" id="vnBigOk"> This removes ${esc(c.remove)} of the venue's current enrolments. I meant to do that.</label>` : ''}
    <div class="acts" style="margin-top:12px;display:flex;gap:8px">
      ${nothing ? '<span class="sub">Nothing to change.</span>' : '<button class="btn btn-red" type="button" id="vnConfirm">Confirm changes</button>'}
      <button class="sbtn" type="button" id="vnCancel">Cancel</button>
    </div>`;
  $('#vnResult').hidden = false;
}

async function vnConfirm() {
  if (!vnPending) return;
  const big = $('#vnBigOk');
  if (big && !big.checked) { toast('Tick the box to confirm the large removal.', 'bad'); return; }
  const p = vnPending;
  let r;
  try { r = await ASK.act.baRosterApply(p.dojo, { fileName: p.fileName, data: p.data, baseHash: p.baseHash }); } catch (e) {
    if (e.code === 'STALE_PREVIEW') { vnClearPreview(); toast('The roster changed since your preview. Upload the file again.', 'bad'); return; }
    ASK.errToast(e); return;
  }
  vnClearPreview();
  $('#vnFile').value = '';
  const c = r.counts;
  toast(`${plural(c.add, 'student')} added, ${plural(c.remove, 'student')} removed${c.problems ? `, ${plural(c.problems, 'row')} on Import issues` : ''}.`, c.problems ? 'bad' : 'ok');
  if (c.problems) {
    $('#vnResult').innerHTML = `<div class="sub" style="margin-top:12px">${esc(plural(c.problems, 'row'))} could not be applied.</div>
      <button class="sbtn" type="button" data-page-link="imports" style="margin-top:10px">Open Import issues</button>`;
    $('#vnResult').hidden = false;
  }
  await vnLoadClasses();
}

/* ---------- one class's roster ---------- */
async function vnLoadClasses() {
  const dojo = $('#vnDojo').value;
  if (!dojo) return;
  const r = await run(() => ASK.load.venueClasses(dojo));
  if (!r) return;
  const keep = $('#vnClass').value;
  $('#vnClass').innerHTML = r.classes.length
    ? r.classes.map(c => `<option value="${esc(c.templateId)}">${esc(c.day.slice(0, 3))} ${esc(c.time)} · ${esc(c.type)} · ${esc(c.enrolled)}/${esc(c.cap)}</option>`).join('')
    : '<option value="">No weekly classes at this venue</option>';
  if (keep && r.classes.some(c => c.templateId === keep)) $('#vnClass').value = keep;
  return vnLoadRoster();
}

async function vnLoadRoster() {
  const id = $('#vnClass').value;
  if (!id) { $('#vnRoster').innerHTML = ''; return; }
  const r = await run(() => ASK.load.venueRoster(id));
  if (r) vnShowRoster(r);
}

function vnShowRoster(r) {
  const k = r.class;
  const rows = r.students.map(s => `<div class="row"><div><b>${esc(s.name)}</b> · ${esc(s.memberNo)}${s.rank ? ` · ${esc(s.rank)}` : ''}</div>
      <button class="sbtn" type="button" data-remove="${esc(s.userId)}" data-name="${esc(s.name)}">Remove</button></div>`).join('');
  $('#vnRoster').innerHTML = `<div class="sub">${esc(k.code)} · ${esc(k.day)} ${esc(k.time)}–${esc(k.end)} · ${esc(k.enrolled)} of ${esc(k.cap)} places taken</div>
    ${rows ? `<div class="rows" style="margin-top:8px">${rows}</div>` : '<p class="sub">Nobody is on this roster yet.</p>'}`;
}

async function vnAdd() {
  const id = $('#vnClass').value, memberNo = $('#vnAddNo').value.trim();
  if (!id) return;
  if (!memberNo) { toast('Type a member number.', 'bad'); return; }
  const r = await run(() => ASK.act.venueRosterAdd(id, memberNo));
  if (!r) return;
  $('#vnAddNo').value = '';
  toast(`Added to ${r.class.code}.`);
  await vnLoadClasses();
}

async function vnRemove(userId, name) {
  const id = $('#vnClass').value;
  const r = await run(() => ASK.act.venueRosterRemove(id, userId));
  if (!r) return;
  toast(`${name} removed. Their upcoming sessions are cancelled.`, 'info');
  await vnLoadClasses();
}

/* ---------- attendance export ---------- */
function vnExport() {
  const centre = $('#vnExportCentre').value;
  const from = $('#vnFrom').value, to = $('#vnTo').value;
  if (!from || !to) { toast('Choose the first and last day.', 'bad'); return; }
  run(() => ASK.baVenueCsv({ from, to, centre }));
}
