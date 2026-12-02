'use strict';
/* AIKIDO SHINJU-KAI — student.js  (member portal pages) */


const stu = { week: 0, slots: [], agDay: null, tt: null };

/* every student page first loads the student's home data (passes, bookings, attendance, grade, notes) from the API */
const stuReady = ALLOWED && !GATED ? ASK.load.home() : Promise.resolve();
const stuPage = fn => async () => { try { await stuReady; await fn(); } catch (e) { ASK.errToast(e); } };

/* "?" buttons: [data-help="panelId"] shows or hides that panel and keeps aria-expanded in sync */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-help]'); if (!b) return;
  const p = document.getElementById(b.dataset.help); if (!p) return;
  const open = p.hidden; p.hidden = !open; b.setAttribute('aria-expanded', String(open));
});

/* credits: lessons are taken from the active pack that expires first */
const activePasses = () => MY_PASSES.filter(p => p.left > 0 && p.expires >= TODAY).sort((a, b) => a.expires - b.expires);
const totalCredits = () => activePasses().reduce((a, p) => a + p.left, 0);
const unlimitedOn = (d = TODAY) => !!DB.unlimited && DB.unlimited.until >= startOfDay(d);
const activeCount = () => activePasses().length + (unlimitedOn() ? 1 : 0);
const passFor = date => activePasses().find(p => p.expires >= startOfDay(date));

/* bookings are stored by date + start time, so they survive page changes */
const bookKey = (date, c) => `${isoDate(date)}|${c.time}`;
const isBooked = key => BOOKINGS.some(b => b.key === key);

function classDate(weekOffset, day) { return addDays(mondayOf(TODAY), weekOffset * 7 + day); }

function classStart(date, c) { const s = new Date(date); s.setHours(+c.time.slice(0, 2), 0, 0, 0); return s; }

function classEnd(date, c) { const s = classStart(date, c); s.setHours(s.getHours() + 1); return s; }

/* ---------- lesson packages + expiry ---------- */
function passRow(p, first) {
  const days = daysBetween(TODAY, p.expires), soon = days <= 30;
  const pct = Math.round(p.left / p.total * 100);
  return `<div class="passrow">
    <div class="pr-top"><div><b>${esc(p.name)}</b>${first ? ' <span class="pill navy plain" style="height:20px;font-size:11px">Used first</span>' : ''}<span class="d">Bought ${fmtDate(p.bought)}</span></div><div class="pr-left"><b class="num">${p.left}</b><span>of ${p.total} left</span></div></div>
    <div class="bar${soon ? ' red' : ''}"><i style="width:${pct}%"></i></div>
    <div class="pr-exp">${icon('clock')}<span><b>${p.left}</b> ${p.left === 1 ? 'lesson expires' : 'lessons expire'} on <b>${fmtDate(p.expires)}</b>${days >= 0 ? ` · ${plural(days, 'day')} left` : ''}</span>${soon ? '<span class="pill warn">Expiring soon</span>' : ''}</div>
  </div>`;
}

/* fills whichever lesson/expiry widgets exist on this page */
function renderPassViews() {
  const act = activePasses(), tot = totalCredits(), unl = unlimitedOn(), U = DB.unlimited;
  const set = (sel, fn) => { const el = $(sel); if (el) fn(el); };
  set('#hsLessons', el => el.textContent = unl ? '∞' : tot.toLocaleString('en-SG'));
  set('#hsLessonsL', el => el.textContent = unl ? 'Unlimited' : tot === 1 ? 'lesson left' : tot ? 'lessons left' : 'Top up');
  set('#hsLessonsLink', el => el.classList.toggle('warn', !unl && tot === 0));
  set('#homePasses', el => el.innerHTML = (unl ? `<div class="row"><span class="av navy">${icon('box')}</span><div class="grow"><div class="t">Unlimited</div><div class="d">Renews ${fmtDate(U.until)} · book as many classes as you like</div></div><span class="pill ok">Active</span></div>` : '') +
    (act.length ? act.map(p => { const d = daysBetween(TODAY, p.expires); return `<div class="row"><span class="av">${icon('box')}</span><div class="grow"><div class="t">${plural(p.left, 'lesson')} · ${esc(p.name)}</div><div class="d">Expire ${fmtDate(p.expires)}</div></div><span class="pill ${d <= 30 ? 'warn' : 'plain'}">${plural(d, 'day')}</span></div>`; }).join('')
      : (unl ? '' : '<p style="color:var(--muted);font-size:14px;padding:8px 0">No lessons left. Top up to keep booking.</p>')));

  set('#myPasses', el => el.innerHTML = (unl ? `<div class="passrow"><div class="pr-top"><div><b>Unlimited</b><span class="d">Started ${fmtDate(U.since)}</span></div><div class="pr-left"><b>∞</b><span>classes</span></div></div><div class="pr-exp">${icon('clock')}<span>Renews on <b>${fmtDate(U.until)}</b> · 3-month minimum</span><span class="pill ok">Active</span></div></div>` : '') +
    (act.map((p, i) => passRow(p, i === 0 && act.length > 1)).join('') || (unl ? '' : '<p style="color:var(--muted);font-size:14px">You have no active packages.</p>')));
  set('#passCapNote', el => el.textContent = `${activeCount()} of ${MAX_PACKAGES} packages held · you can hold up to ${MAX_PACKAGES} at a time`);
}

function renderShop() {
  const list = PKG[ME.group];
  $('#pkgShopH').textContent = ME.group === 'kids' ? 'Children packages' : 'Adult packages';
  $('#pkgShop').innerHTML = list.map(p => `<article class="pkg${p.best ? ' best' : ''}"><span class="t">${p.t}</span><span class="amt">${money(p.amt)} <small>${p.unit || ''}</small></span><span class="d">${p.d}</span><span class="per">${p.per}</span><span class="d" style="font-size:12px">${p.lessons === Infinity ? p.valid : `${p.valid} · until ${fmtDate(expiryFor(p))}`}</span><button class="sbtn${p.best ? '' : ' dark'}" data-buy="${p.id}">${p.lessons === Infinity ? 'Subscribe' : 'Buy'}</button></article>`).join('');
}

function renderUpcoming() {
  const el = $('#upcoming'); if (!el) return;
  const list = BOOKINGS.slice().sort((a, b) => a.date - b.date);
  el.innerHTML = list.length ? list.map(u => {
    const p = MY_PASSES.find(x => x.id === u.passId);
    return `<div class="sess"><div class="date"><span>${DAY[u.date.getDay()]}</span><b>${u.date.getDate()}</b></div><div><div class="t">${u.c.type} · ${timeLabel(u.c.time)}</div><div class="d">HQ Dojo · ${u.c.ins}${p ? ` · 1 lesson from ${esc(p.name)}` : u.unlimited ? ' · Unlimited' : ''}</div></div><button class="sbtn" data-cancel="${u.key}">Cancel</button></div>`;
  }).join('') : '<p style="color:var(--muted);font-size:14px">No classes booked yet. <a href="book.html" style="color:var(--red);font-weight:600">Book one</a></p>';
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cancel]'); if (b) confirmCancel(b.dataset.cancel); });

function confirmCancel(key) {
  const u = BOOKINGS.find(b => b.key === key); if (!u) return;
  const hrs = (classStart(u.date, u.c) - NOW()) / 36e5, refund = hrs >= DB.policies.booking.cancelHours;
  openModal(`<h3 id="modalTitle">Cancel this class?</h3><p class="sub">${u.c.type} · ${dayName(u.date)} ${fmtDate(u.date)} · ${timeLabel(u.c.time)}</p><div class="note${refund ? '' : ' warn'}" style="margin-top:18px"><svg class="ic"><use href="#i-info"/></svg><span>${u.unlimited ? 'This class is on your Unlimited plan, so nothing is deducted.' : refund ? 'You\'re cancelling more than 4 hours before class, so the lesson goes back to its package with the same expiry date.' : 'This class starts in less than 4 hours, so the lesson won\'t be returned.'}</span></div><div class="acts"><button class="sbtn red" id="doCancel">Cancel class</button><button class="sbtn" data-close>Keep it</button></div>`);
  $('#doCancel').addEventListener('click', async () => {
    try {
      const r = await ASK.act.cancel(u.lessonId);
      closeModal();
      await refreshAfterBooking();
      toast(r.refunded ? 'Class cancelled. 1 lesson returned.' : 'Class cancelled.');
    } catch (e) { closeModal(); ASK.errToast(e); }
  });
}

/* re-load what a booking or cancellation changes: passes and bookings (home data) and the week on screen */
async function refreshAfterBooking() {
  stu.tt = null;
  await ASK.load.home();
  if ($('#bookGrid')) await loadWeek();
  renderPassViews(); renderUpcoming();
  if ($('#nextClass')) renderNextClass();
  if ($('#bookGrid')) renderBook();
}

/* the lessons of the week on screen come from the server, which also says whether each one can be booked and why not */
async function loadWeek() {
  stu.tt = await ASK.load.timetable(isoDate(classDate(stu.week, 0)));
}

function slotInfo(s) {
  const idx = stu.slots.push({ s }) - 1;
  const cls = [];
  let sub;
  if (s.kids) cls.push('kids');
  if (s.state === 'booked') { cls.push('booked'); sub = 'Booked'; }
  else if (s.state === 'blocked') { cls.push('full', 'nope'); sub = s.whyNot; }
  else if (s.state === 'closed') { cls.push('full', 'nope'); sub = 'HQ closed'; }
  else if (s.state === 'cancelled') { cls.push('full', 'nope'); sub = 'Cancelled'; }
  else if (s.state === 'tooSoon') { cls.push('full'); sub = 'Closed for booking'; }
  else if (s.state === 'tooLate') { cls.push('full'); sub = 'Opens later'; }
  else if (s.state === 'full') { cls.push('full'); sub = 'Full'; }
  else sub = `${s.left} spot${s.left > 1 ? 's' : ''} left`;
  return { idx, cls: cls.join(' '), sub, booked: s.state === 'booked' };
}

function renderBook() {
  if (!$('#bookGrid')) return;
  const mon = classDate(stu.week, 0), sun = addDays(mon, 6);
  $('#wkLabel').textContent = `${mon.getDate()} ${MON[mon.getMonth()]} – ${sun.getDate()} ${MON[sun.getMonth()]}`;
  $('#wkPrev').disabled = stu.week === 0; $('#wkNext').disabled = stu.week === 4;
  stu.slots = [];
  const sessions = stu.tt ? stu.tt.sessions : [];
  const on = (dt, t) => sessions.filter(s => s.date === isoDate(dt) && s.time === t);
  const times = [...new Set([...TIMES, ...sessions.map(s => s.time)])].sort();

  // desktop: week grid
  let html = '<div class="hd"></div>';
  for (let d = 0; d < 7; d++) { const dt = addDays(mon, d); html += `<div class="hd${+dt === +TODAY ? ' today' : ''}">${DAY[dt.getDay()]}<b>${dt.getDate()}</b></div>`; }
  times.forEach(t => {
    html += `<div class="tm">${timeLabel(t)}</div>`;
    for (let d = 0; d < 7; d++) {
      const dt = addDays(mon, d);
      html += '<div class="cell">' + on(dt, t).map(c => {
        const s = slotInfo(c);
        return `<button class="slotb ${s.cls}" data-i="${s.idx}"><b>${c.type}</b><span>${s.booked ? c.ins.replace(' Sensei', '') : s.sub}</span></button>`;
      }).join('') + '</div>';
    }
  });
  $('#bookGrid').innerHTML = html;

  // phones: day chips + list
  if (stu.agDay === null) {
    const tm = daysBetween(mon, addDays(TODAY, 1));
    stu.agDay = tm >= 0 && tm < 7 ? tm : 0;
  }
  const chips = [...Array(7)].map((_, d) => {
    const dt = addDays(mon, d);
    return `<button type="button" class="ag-day${d === stu.agDay ? ' on' : ''}${+dt === +TODAY ? ' today' : ''}" data-ag="${d}" aria-pressed="${d === stu.agDay}"><span>${DAY[dt.getDay()]}</span><b>${dt.getDate()}</b></button>`;
  }).join('');
  const dt = addDays(mon, stu.agDay);
  const items = sessions.filter(c => c.date === isoDate(dt)).sort((a, b) => a.time.localeCompare(b.time)).map(c => {
    const s = slotInfo(c);
    return `<button type="button" class="ag-item ${s.cls}" data-i="${s.idx}"><span class="ag-time">${timeLabel(c.time)}<small>60 min</small></span><span class="ag-main"><b>${c.type}</b><span>${c.ins}</span></span><span class="ag-st">${s.sub}</span></button>`;
  }).join('');
  $('#bookAgenda').innerHTML = `<div class="ag-days">${chips}</div><div class="ag-head">${dayName(dt)} ${fmtDate(dt)} · HQ Dojo</div><div class="ag-list">${items || '<p class="ag-empty">No classes at HQ this day.</p>'}</div>`;
}

function openBooking(i) {
  const slot = stu.slots[+i]; if (!slot) return;
  const c = slot.s, dt = ASK.d(c.date), key = stuKey(dt, c.time);
  if (c.state === 'booked') { confirmCancel(key); return; }
  if (c.state === 'blocked') { toast(`${c.type} is for ${c.whyNot.toLowerCase()}.`, 'info'); return; }
  const notes = { closed: 'HQ is closed on that day.', cancelled: 'That class is cancelled.', tooSoon: 'Booking for this class has closed.', tooLate: 'This class opens for booking later.', full: 'This class is full.' };
  if (notes[c.state]) { toast(notes[c.state], 'info'); return; }
  const left = c.left;
  const unl = unlimitedOn(dt), pass = unl ? null : passFor(dt);
  const after = unl ? 'Unlimited' : pass ? `${pass.left - 1} left in ${esc(pass.name)}` : '—';
  openModal(`<h3 id="modalTitle">${c.type}</h3><p class="sub">${dayName(dt)} ${fmtDate(dt)} · ${timeLabel(c.time)} – ${timeLabel(c.end)}</p>
    <div class="kv"><div><span>Dojo</span><span>HQ Dojo · Thomson V One</span></div><div><span>Instructor</span><span>${esc(c.ins)}</span></div><div><span>Spots left</span><span>${left} of ${c.cap}</span></div>
    <div><span>Paid with</span><span>${unl ? `Unlimited (until ${fmtShort(DB.unlimited.until)})` : pass ? `1 lesson · ${esc(pass.name)}` : 'No valid lessons'}</span></div>
    ${pass ? `<div><span>Lesson expires</span><span>${fmtDate(pass.expires)}</span></div>` : ''}
    <div><span>Balance after</span><span>${after}</span></div></div>
    ${!unl && !pass ? `<div class="note warn"><svg class="ic"><use href="#i-info"/></svg><span>${totalCredits() ? 'Your lessons expire before this date. Pick an earlier class or top up.' : 'You have no lessons left. Top up first.'}</span></div>` : ''}
    ${unl || pass ? `<ul class="rules" aria-label="Booking rules">
      <li><span class="ri">${icon('box')}</span><span>${unl ? 'Booking is covered by your Unlimited plan.' : '<b>1 lesson is used now</b>, when you book.'}</span></li>
      <li><span class="ri ok">${icon('check')}</span><span><b>Attend and get +1 session</b> toward ${esc(GRADE.target)} once your instructor marks you present.</span></li>
      <li><span class="ri warn">${icon('x')}</span><span><b>Miss it and the lesson stays used.</b> No refund, and it doesn't count toward grading. There are no make-up classes.</span></li>
      <li><span class="ri">${icon('clock')}</span><span>Can't make it? <b>Cancel at least 4 hours before</b> to get the lesson back.</span></li>
    </ul>` : ''}
    <div class="acts">${!unl && !pass ? `<a class="btn btn-dark arrow" href="packages.html">Top up<span class="dot">${icon('arrow')}</span></a>` : `<button class="btn btn-dark arrow" id="doBook" autofocus>Confirm booking<span class="dot">${icon('arrow')}</span></button>`}</div>`);
  const btn = $('#doBook'); if (!btn) return;
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      await ASK.act.book(c.lessonId);
      closeModal();
      await refreshAfterBooking();
      toast('Booked. Confirmation sent to your email.');
    } catch (e) { closeModal(); ASK.errToast(e); await refreshAfterBooking().catch(() => {}); }
  });
}

function openBuy(id) {
  const p = PKG.adult.concat(PKG.kids).find(x => x.id === id);
  if (activeCount() >= MAX_PACKAGES) {
    openModal(`<h3 id="modalTitle">You already hold ${MAX_PACKAGES} packages</h3><p class="sub">Members can hold up to ${MAX_PACKAGES} packages at a time. You can buy another once one runs out or expires.</p>
      <div class="kv">${unlimitedOn() ? `<div><span>Unlimited</span><span>until ${fmtShort(DB.unlimited.until)}</span></div>` : ''}${activePasses().map(a => `<div><span>${esc(a.name)}</span><span>${a.left} left · expires ${fmtShort(a.expires)}</span></div>`).join('')}</div>
      <div class="acts"><button class="sbtn dark" data-close>OK</button></div>`);
    return;
  }
  if (p.lessons === Infinity && unlimitedOn()) { toast('Your Unlimited plan is already active.', 'info'); return; }
  const exp = expiryFor(p);
  openModal(`<h3 id="modalTitle">${p.t}</h3><p class="sub">${p.d}</p>
    <div class="kv"><div><span>Package</span><span>${p.t}</span></div><div><span>Price</span><span>${money(p.amt)} ${p.unit || ''}</span></div>
    ${p.lessons === Infinity ? `<div><span>Renews</span><span>${fmtDate(exp)}, then every 2 weeks</span></div><div><span>Note</span><span>Lesson packs aren't used while it runs</span></div>`
      : `<div><span>Lessons expire</span><span>${fmtDate(exp)}</span></div><div><span>New balance</span><span>${totalCredits() + p.lessons} lessons</span></div>`}
    <div><span>Pay with</span><span>Visa •••• 4242</span></div></div>
    <div class="slide" id="buySlide"><div class="fill"></div><div class="lbl"><em>Slide to pay ${money(p.amt)}</em></div><div class="knob" role="slider" tabindex="0" aria-label="Slide to pay" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${icon('arrow')}</div></div>`);
  slideCommit($('#buySlide'), async () => {
    try {
      const res = await ASK.act.buy(p.id, 'Stripe');
      if (res && res.requiresPayment) { await payWithStripe(res, p); return; }
      // fallback mock (Stripe off): package is already Paid
      await ASK.load.packages(); renderPassViews();
      setTimeout(() => { closeModal(); toast(`${p.t} added. Receipt sent by email.`); }, 500);
    } catch (e) { closeModal(); ASK.errToast(e); await ASK.load.packages().then(renderPassViews).catch(() => {}); }
  });
}

/* Shared Stripe checkout step: swap the modal to a Payment Element (card + PayNow),
   confirm, then wait for the webhook to settle the payment. Callers pass the amount
   and what to do on each outcome. */
async function stripeCheckout(res, { amount, onPaid, onNotPaid }) {
  const Stripe = await ASK.loadStripeJs();
  openModal(`<h3 id="modalTitle">Pay ${money(amount)}</h3><p class="sub">Card or PayNow — Stripe test mode, use card 4242 4242 4242 4242.</p>
    <div id="pay-el" style="margin:16px 0;min-height:40px"></div>
    <div class="acts"><button class="sbtn dark arrow" id="payNow" type="button">Pay ${money(amount)}</button><button class="sbtn ghost" data-close type="button">Cancel</button></div>
    <div id="payMsg" class="sub" style="margin-top:10px"></div>`);
  const stripe = Stripe(res.publishableKey);
  const elements = stripe.elements({ clientSecret: res.clientSecret, appearance: { theme: 'stripe' } });
  elements.create('payment').mount('#pay-el');
  const msg = t => { const m = $('#payMsg'); if (m) m.textContent = t; };
  $('#payNow').addEventListener('click', async () => {
    const btn = $('#payNow'); btn.disabled = true; msg('Processing…');
    const { error } = await stripe.confirmPayment({ elements, confirmParams: { return_url: location.href }, redirect: 'if_required' });
    if (error) { btn.disabled = false; msg(error.message || 'Payment failed.'); return; }
    msg('Confirming with the dojo…');
    const status = await ASK.waitForPayment(res.payment.id);
    if (status === 'Paid') { closeModal(); await onPaid(); }
    else if (status === 'Failed') { closeModal(); toast('That payment did not go through. Please try again.', 'bad'); await onNotPaid(); }
    else { closeModal(); toast('Payment is still processing. It will update shortly.', 'info'); await onNotPaid(); }
  });
}

/* package buy uses the shared checkout */
async function payWithStripe(res, p) {
  await stripeCheckout(res, {
    amount: p.amt,
    onPaid: async () => { await ASK.load.packages(); renderPassViews(); toast(`${p.t} added. Receipt sent by email.`); },
    onNotPaid: async () => { await ASK.load.packages().then(renderPassViews).catch(() => {}); }
  });
}

/* ---------- package extensions: MC or Compassion Guaranteed (sent to HQ for approval) ---------- */
const isCompassionPass = p => !!(p && (PKG.kids.find(k => k.name === p.name) || {}).compassion);
const isoToDate = v => { if (!v) return null; const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
const mcStatus = { pending: ['warn', 'Waiting for HQ'], approved: ['ok', 'Approved'], rejected: ['bad', 'Not approved'] };

function mcState() {
  const pass = activePasses().find(p => p.id === $('#mc-pass').value);
  const kind = radio('mcKind') || 'mc';
  const from = isoToDate($('#mc-from').dataset.iso), to = isoToDate($('#mc-to').dataset.iso);
  const days = kind === 'compassion' ? +$('#mc-days').value : (from && to && to >= from ? daysBetween(from, to) + 1 : 0);
  return { pass, kind, from, to, days };
}

function renderMCForm() {
  const { pass, kind, days } = mcState();
  const comp = isCompassionPass(pass);
  const compIn = $('#mcCompWrap input');
  compIn.disabled = !comp; $('#mcCompWrap').classList.toggle('off', !comp);
  if (!comp && compIn.checked) { $('input[name="mcKind"][value="mc"]').checked = true; return renderMCForm(); }
  $$('#mcForm .mc-only').forEach(el => el.hidden = kind !== 'mc');
  $$('#mcForm .comp-only').forEach(el => el.hidden = kind !== 'compassion');
  $('#mcSum').innerHTML = pass && days
    ? `<div class="note">${icon('clock')}<span>Your <b>${esc(pass.name)}</b> would move from <b>${fmtDate(pass.expires)}</b> to <b>${fmtDate(addDays(pass.expires, days))}</b> (+${plural(days, 'day')}) once HQ approves.</span></div>`
    : '';
}

function renderMCList() {
  const list = MC_REQS.filter(r => r.no === ME.no);
  $('#mcListWrap').hidden = !list.length;
  const pending = list.filter(r => r.status === 'pending').length;
  $('#mcCount').hidden = !pending; $('#mcCount').textContent = `${pending} waiting`;
  $('#mcList').innerHTML = list.map(r => {
    const [cls, lbl] = mcStatus[r.status];
    const when = r.kind === 'mc' ? 'Medical certificate' : 'Compassion Guaranteed';
    return `<div class="row"><span class="av${r.status === 'approved' ? ' navy' : ''}">${icon(r.kind === 'mc' ? 'doc' : 'gift')}</span><div class="grow"><div class="t">+${plural(r.days, 'day')} · ${esc(r.passName)}</div><div class="d">${when} · sent ${fmtShort(new Date(r.date))}${r.status === 'approved' && r.newExp ? ` · now expires ${fmtDate(new Date(r.newExp))}` : ''}${r.status === 'rejected' && r.reason ? ` · ${esc(r.reason)}` : ''}</div></div><div class="acts"><span class="pill ${cls}">${lbl}</span>${r.status === 'pending' ? `<button type="button" class="sbtn ghost" data-mc-withdraw="${esc(r.id)}">Withdraw</button>` : ''}</div></div>`;
  }).join('');
}

function initMC() {
  const act = activePasses();
  $('#mc-pass').innerHTML = act.length ? act.map(p => `<option value="${p.id}">${esc(p.name)} · ${plural(p.left, 'lesson')} left · expires ${fmtShort(p.expires)}</option>`).join('') : '<option value="">No active lesson package</option>';
  if (!act.length) { $('#mcSubmit').disabled = true; $('#mcSum').innerHTML = `<div class="note warn">${icon('info')}<span>You have no active lesson package to extend. Unlimited plans renew every 2 weeks and don't need extending.</span></div>`; }
  $('#mcForm').addEventListener('change', renderMCForm);
  $('#mcForm').addEventListener('input', renderMCForm);
  $('#mcForm').addEventListener('submit', async e => {
    e.preventDefault();
    const st = mcState();
    if (!st.pass) { toast('Choose a package to extend.', 'bad'); return; }
    if (MC_REQS.some(r => r.passId === st.pass.id && r.status === 'pending')) { toast('You already have a request waiting for this package.', 'info'); return; }
    let ok = true;
    if (st.kind === 'mc') {
      const f = $('#mc-file').files[0];
      const fileErr = !f ? 'Upload your medical certificate.' : !/^image\/|^application\/pdf$/.test(f.type) ? 'Use a photo (JPG, PNG) or a PDF.' : f.size > 10 * 1024 * 1024 ? 'File is over 10 MB. Try a smaller one.' : '';
      $('#mcFileErr').textContent = fileErr || 'Upload your medical certificate.';
      ok = mark(fldOf($('#mc-file')), !!fileErr) && ok;
      ok = mark(fldOf($('#mc-from')), !st.from) && ok;
      const toBad = !st.to || (st.from && st.to < st.from);
      $('#mcToErr').textContent = st.to && st.from && st.to < st.from ? 'The last day can\'t be before the first day.' : 'Enter the last day on your MC.';
      ok = mark(fldOf($('#mc-to')), toBad) && ok;
      if (!ok) { toast('Check the highlighted fields.', 'bad'); return; }
    }
    const f = $('#mc-file').files[0];
    try {
      /* file uploads are not built yet: only the file name is sent as the document reference */
      await ASK.act.extension(st.pass.id, st.kind === 'mc' ? { kind: 'MC', days: st.days, documentRef: f.name } : { kind: 'Compassion', days: st.days });
      await ASK.load.packages();
    } catch (err) { ASK.errToast(err); return; }
    $('#mcForm').reset(); $$('#mcForm input[data-dp]').forEach(i => i.dpSet && i.dpSet(null)); $$('#mcForm .fld').forEach(x => x.classList.remove('invalid'));
    renderMCForm(); renderMCList();
    toast('Request sent. HQ usually replies within 2 working days.');
  });
  document.addEventListener('click', async e => {
    const w = e.target.closest('[data-mc-withdraw]'); if (!w) return;
    try { await ASK.act.withdrawExtension(w.dataset.mcWithdraw); await ASK.load.packages(); renderMCList(); toast('Request withdrawn.', 'info'); } catch (err) { ASK.errToast(err); }
  });
  renderMCForm(); renderMCList();
  if (location.hash === '#mc') setTimeout(() => $('#mc').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 300);
}

/* ---------- class rating: a pop-up once a class has ended ---------- */
const RATE_TAGS = ['Clear explanations', 'Good pace', 'Felt safe', 'Learned something new', 'Fun partner work'];
function agoText(end) {
  const m = Math.round((NOW() - end) / 60000);
  if (m < 60) return `ended ${Math.max(1, m)} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `ended ${plural(h, 'hour')} ago`;
  return `ended ${plural(Math.round(h / 24), 'day')} ago`;
}
/* The rating queue (attended classes not rated yet) comes from the server with the home data.
   pop up the first rating the student hasn't been asked about in this visit */
function promptRating() {
  syncNotifDot(); renderUpcoming();
  if ($('#attList')) { renderNextClass(); renderAttendance(); }
  const i = DB.rateQueue.findIndex(r => !DB.prompted.includes(r.key));
  if (i < 0 || $('#modal').classList.contains('open')) return;
  if ($('#levelCards') && gameView() && DB.levelUps.length) return;   // don't cover the level-up moment; ask on a later visit
  DB.prompted.push(DB.rateQueue[i].key);
  openRating(i);
}
function openRating(i) {
  const r = DB.rateQueue[i]; if (!r) return;
  openModal(`<div class="rate-sheet">
    <span class="eyebrow">Class ${agoText(r.end)}</span>
    <h3 id="modalTitle">How was ${esc(r.c.type)}?</h3>
    <p class="sub">${dayName(r.date)} ${fmtShort(r.date)} · ${timeLabel(r.c.time)} · ${esc(r.c.ins)}</p>
    <div class="peek" id="rsPeek"></div>
    <div class="rate-tags" id="rsTags" aria-label="What went well">${RATE_TAGS.map(t => `<button type="button" class="rtag" aria-pressed="false">${t}</button>`).join('')}</div>
    <div class="fld"><label for="rsNote">Anything to tell ${esc(r.c.ins)}?<span class="opt">Optional</span></label><textarea id="rsNote" placeholder="What worked, what to slow down on"></textarea></div>
    <div class="acts"><button type="button" class="sbtn dark" id="rsSend" disabled>Send feedback</button><button type="button" class="sbtn ghost" id="rsLater">Remind me later</button></div>
    <p class="fine-print">Only your instructor and the HQ office see ratings.</p></div>`);
  let rating = 0;
  peekRating($('#rsPeek'), v => { rating = v; $('#rsSend').disabled = !v; });
  $('#rsTags').addEventListener('click', e => { const b = e.target.closest('.rtag'); if (b) b.setAttribute('aria-pressed', b.classList.toggle('on')); });
  $('#rsSend').addEventListener('click', async () => {
    const note = $('#rsNote').value.trim();
    try {
      await ASK.act.rate({ lessonId: r.lessonId, rating, tags: $$('#rsTags .rtag.on').map(b => b.textContent), ...(note ? { note } : {}) });
    } catch (e) { closeModal(); ASK.errToast(e); return; }
    const at = DB.rateQueue.indexOf(r); if (at > -1) DB.rateQueue.splice(at, 1);
    syncNotifDot(); closeModal();
    toast(`Thanks. Your feedback went to ${r.c.ins}.`);
  });
  $('#rsLater').addEventListener('click', () => { closeModal(); toast('Saved for later. Find it under notifications.', 'info'); });
}

/* ---------- payments ---------- */
function renderPays() {
  if (!$('#payRows')) return;
  $('#payRows').innerHTML = PAYS.map((p, i) => `<tr><td><b>${esc(p.item)}</b></td><td>${p.date}</td><td>${p.method}</td><td class="num">${money(p.amt)}</td><td><span class="pill ok">${p.st}</span></td><td><div style="display:flex;gap:6px;justify-content:flex-end"><button class="sbtn" data-rcpt="${i}">${icon('receipt')}Receipt</button><button class="sbtn ghost" data-pdf="${i}" aria-label="Download PDF receipt ${p.inv}">${icon('download')}</button></div></td></tr>`).join('');
}

function downloadReceipt(i) {
  const p = PAYS[i]; if (!p) return;
  const NAVY = '0.086 0.129 0.231 rg', RED = '0.757 0.153 0.176 rg', GREY = '0.365 0.376 0.412 rg';
  const blob = makePDF([
    { text: 'AIKIDO SHINJU-KAI', size: 18, bold: true, color: NAVY, gap: 0 },
    { text: 'Thomson V One, 9 Sin Ming Road, #B1-02, Singapore 575630', size: 9, color: GREY, gap: 18 },
    { text: 'hq@aikidoshinjukai.com.sg  |  +65 6513 1588', size: 9, color: GREY, gap: 13 },
    { text: 'RECEIPT', size: 12, bold: true, color: RED, gap: 42 },
    { rule: true, gap: 12 },
    { text: 'Receipt no.', value: p.inv, color: GREY, gap: 22 },
    { text: 'Date', value: p.date, color: GREY },
    { text: 'Member', value: `${ME.name} (${ME.no})`, color: GREY },
    { text: 'Paid by', value: `${p.method} (Stripe)`, color: GREY },
    { text: 'Status', value: p.st, color: GREY },
    { rule: true, gap: 16 },
    { text: 'Item', value: 'Amount', vx: 460, bold: true, size: 10, gap: 22 },
    { text: p.item, value: money(p.amt), vx: 460, gap: 20 },
    { rule: true, gap: 14 },
    { text: 'Total paid', value: money(p.amt), vx: 460, bold: true, size: 13, gap: 24 },
    { text: 'Registration and membership fees are non-refundable. Thank you for training with Shinju-Kai.', size: 9, color: GREY, gap: 48 }
  ]);
  saveBlob(`shinjukai-receipt-${p.inv}.pdf`, blob);
  toast(`Receipt ${p.inv} downloaded`);
}

/* ---------- grading (SSP-12 / SSP-13) ---------- */
const gradeChecks = () => [
  ['Member for at least 3 months', `${GRADE.memberMonths} months`, GRADE.memberMonths >= 3],
  [`${GRADE.needMonths} months at current grade`, `${GRADE.monthsInRank} months`, GRADE.monthsInRank >= GRADE.needMonths],
  [`${GRADE.needSessions} sessions at current grade`, `${GRADE.sessions} / ${GRADE.needSessions}`, GRADE.sessions >= GRADE.needSessions],
  ['No outstanding membership fees', GRADE.feesPaid ? 'Paid' : 'Overdue', GRADE.feesPaid]
];

const gradeEligible = () => gradeChecks().every(c => c[2]);

/* the fee comes from the server (grading fee of the target rank, plus the late fee after the close date) */
function gradeFee() {
  const f = GRADE.fee || { base: 0, late: 0 };
  const lines = [[`Grading fee · ${GRADE.target}`, GRADE.date ? `Adult grading · ${fmtDate(GRADE.date)}` : 'No grading is scheduled yet', f.base]];
  if (f.late) lines.push(['Late submission charge', `Applications closed ${fmtDate(GRADE.close)}`, f.late]);
  return { lines, total: lines.reduce((a, l) => a + l[2], 0) };
}

const feeHTML = ({ lines, total }) => lines.map(([t, s, a]) => `<div><span>${esc(t)}<small>${esc(s)}</small></span><span>${money(a)}</span></div>`).join('') + `<div class="total"><span>Total due</span><span>${money(total)}</span></div>`;

function renderStuGrading() {
  const ok = gradeEligible(), sub = GRADE.submitted;
  $('#gaChecks').innerHTML = gradeChecks().map(([t, v, met]) => `<div><span class="cb${met ? '' : ' no'}">${icon(met ? 'check' : 'clock')}</span><span class="t">${t}</span><span class="v">${v}</span></div>`).join('');
  const st = $('#gaStatus');
  st.className = 'pill ' + (sub ? 'navy' : ok ? 'ok' : 'warn');
  st.textContent = sub ? 'Application submitted' : ok ? 'Eligible' : 'Not yet eligible';
  const lock = $('#gaLock');
  lock.className = 'pill ' + (ok || sub ? 'ok' : 'plain');
  lock.innerHTML = sub ? `Submitted · ${sub.ref}` : ok ? 'Open' : '<svg class="ic" style="width:13px;height:13px"><use href="#i-lock"/></svg>Locked';
  $('#gaSub').textContent = sub ? `Paid ${money(sub.total)} on ${sub.date}. HQ will email your grading slot.` : ok ? 'All requirements met. Upload your membership book and pay the grading fee.' : 'Unlocks when every item on the checklist is met';
  $('#ga-book').disabled = !ok || !!sub;
  $('#gaSubmit').disabled = !ok || !!sub;
  $('#gaFees').innerHTML = feeHTML(gradeFee());
  $('#gaTitle').textContent = `Checklist · ${GRADE.target}`;
  $('#gaWhen').textContent = GRADE.date ? `Adult grading · ${fmtDate(GRADE.date)}` : 'No grading is scheduled yet';
  $('#ga-cur').value = `${GRADE.currentRank || ME.grade}${GRADE.passedOn ? ' · ' + fmtDate(GRADE.passedOn) : ''}`;
  $('#ga-target').innerHTML = `<option>${esc(GRADE.targetLabel)}</option>`;
}

function initGradingApp() {
  $('#ga-book').addEventListener('change', () => fldOf($('#ga-book')).classList.remove('invalid'));
  $('#gradeForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!gradeEligible() || GRADE.submitted) return;
    const f = $('#ga-book').files[0];
    const err = !f ? 'Upload a photo of your stamp pages.' : !/^image\//.test(f.type) ? 'Use a photo (JPG or PNG) of your membership book.' : f.size > 10 * 1024 * 1024 ? 'Photo is over 10 MB. Try a smaller one.' : '';
    $('#gaBookErr').textContent = err || 'Upload a photo of your stamp pages.';
    fldOf($('#ga-book')).classList.toggle('invalid', !!err);
    if (err) { toast(err, 'bad'); return; }
    const fee = gradeFee();
    openModal(`<h3 id="modalTitle">Pay grading fee</h3><p class="sub">${GRADE.targetLabel} · Adult grading · ${fmtDate(GRADE.date)}</p>
      <div class="kv"><div><span>Principal dojo</span><span>${esc(dojoName(ME.dojo))}</span></div><div><span>Membership book</span><span>${esc(f.name)}</span></div><div><span>Pay with</span><span>Visa •••• 4242</span></div></div>
      <div class="fees" style="margin-bottom:18px">${feeHTML(fee)}</div>
      <div class="slide" id="gaSlide"><div class="fill"></div><div class="lbl"><em>Slide to pay ${money(fee.total)}</em></div><div class="knob" role="slider" tabindex="0" aria-label="Slide to pay" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${icon('arrow')}</div></div>`);
    slideCommit($('#gaSlide'), async () => {
      try {
        /* the membership book photo is not uploaded yet: only its file name is sent */
        const res = await ASK.act.applyGrading({ sessionId: GRADE.sessionId, bookFile: f.name, method: 'Stripe' });
        if (res && res.requiresPayment) {
          await stripeCheckout(res, {
            amount: fee.total,
            onPaid: async () => { await ASK.load.grading(); renderStuGrading(); toast('Grading application submitted. Confirmation sent by email.'); },
            onNotPaid: async () => { await ASK.load.grading().then(renderStuGrading).catch(() => {}); }
          });
          return;
        }
        await ASK.load.grading(); renderStuGrading();
        setTimeout(() => { closeModal(); toast('Grading application submitted. Confirmation sent by email.'); }, 500);
      } catch (e) { closeModal(); ASK.errToast(e); await ASK.load.grading().then(renderStuGrading).catch(() => {}); }
    });
  });
  renderStuGrading();
}

/* ---------- curriculum tree (SSP-03) ---------- */
function initCurriculum() {
  const count = n => Array.isArray(n) ? 1 : n.kids.reduce((a, k) => a + count(k), 0);
  const node = (n, path, depth) => {
    if (Array.isArray(n)) return `<button type="button" class="ct-leaf" data-ct="${path}"><span class="play">${icon('play')}</span><span class="nm">${esc(n[0])}</span>${n[1] ? '' : '<span class="soon">Video soon</span>'}</button>`;
    const open = depth === 0 && path === '0';
    return `<div class="ct-node${open ? ' open' : ''}"><button type="button" class="ct-h" aria-expanded="${open}"><span class="ct-chev">${icon('chev')}</span><span class="ct-tt"><b>${esc(n.t)}</b><small>${esc(n.s)}</small></span><span class="pill plain">${count(n)}</span></button><div class="ct-kids"><div>${n.kids.map((k, i) => node(k, `${path}.${i}`, depth + 1)).join('')}</div></div></div>`;
  };
  $('#ctree').innerHTML = CURRICULUM.groups.map((g, i) => node(g, String(i), 0)).join('');
  const sync = () => {
    $$('#ctree .ct-node').forEach(n => $('.ct-h', n).setAttribute('aria-expanded', n.classList.contains('open')));
    const all = $$('#ctree .ct-node').every(n => n.classList.contains('open'));
    $('#ctToggle').textContent = all ? 'Collapse all' : 'Expand all';
  };
  $('#ctree').addEventListener('click', e => {
    const h = e.target.closest('.ct-h');
    if (h) { h.parentElement.classList.toggle('open'); sync(); return; }
    const leaf = e.target.closest('.ct-leaf');
    if (leaf) openTechnique(leaf.dataset.ct);
  });
  $('#ctToggle').addEventListener('click', () => {
    const all = $$('#ctree .ct-node').every(n => n.classList.contains('open'));
    $$('#ctree .ct-node').forEach(n => n.classList.toggle('open', !all));
    sync();
  });
  sync();
}

function openTechnique(path) {
  const idx = path.split('.').map(Number);
  const group = CURRICULUM.groups[idx[0]];
  const attack = idx.length === 3 ? group.kids[idx[1]] : null;
  const [name, vid] = attack ? attack.kids[idx[2]] : group.kids[idx[1]];
  const title = attack ? `${attack.t} ${name}` : name;
  const sub = `${group.t} · ${attack ? attack.s + ' · ' : ''}${CURRICULUM.rank}`;
  openModal(`<h3 id="modalTitle">${esc(title)}</h3><p class="sub">${esc(sub)}</p>
    <div class="ct-video">${vid
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?rel=0" title="${esc(title)} demonstration" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`
      : `<div class="ct-novid">${icon('play')}<b>Demonstration coming soon</b><span>HQ is recording this technique for the syllabus library.</span></div>`}</div>
    <div class="acts"><button type="button" class="sbtn" data-curriculum>${icon('left')}Back to curriculum</button>${vid ? '' : `<a class="sbtn" href="https://www.youtube.com/results?search_query=${encodeURIComponent('aikido ' + title)}" target="_blank" rel="noopener">${icon('ur')}Find demonstrations</a>`}</div>`, true);
}

/* the curriculum tree opens from the progression tree buttons on Home (Next belt card, path card) */
function openCurriculum() {
  openModal(`<h3 id="modalTitle">Curriculum · ${esc(CURRICULUM.rank)}</h3><p class="sub">Techniques for your next grading. Tap one to watch the demonstration.</p>
    <div class="acts" style="margin-top:12px"><button type="button" class="sbtn" id="ctToggle">Expand all</button></div>
    <div class="ctree" id="ctree" style="margin-top:12px"></div>`, true);
  initCurriculum();
}
document.addEventListener('click', e => { if (e.target.closest('[data-curriculum]')) openCurriculum(); });

/* ---------- check-in: the QR code or NFC tag at the dojo opens checkin.html?qr=<code> (see runCheckIn at the end of this file) ---------- */
/* the fallback for a phone that cannot scan: type the code printed under the QR code */
function openCheckIn() {
  openModal(`<h3 id="modalTitle">Check in</h3><p class="sub">Scan the QR code or tap the NFC tag at your dojo. If your phone can't scan, type the code printed under the QR code.</p>
    <form id="ciForm" novalidate>
      <div class="fld"><label for="ciCode">Code</label><input id="ciCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ASK-QR-HQ-7F3A"><span class="err">Enter the code from the poster.</span></div>
      <div class="acts"><button type="submit" class="sbtn dark">${icon('scan')}Check in</button></div>
    </form>`);
  $('#ciForm').addEventListener('submit', e => {
    e.preventDefault();
    const code = $('#ciCode').value.trim();
    fldOf($('#ciCode')).classList.toggle('invalid', !code);
    if (code) location.href = url('student_portal/checkin.html') + '?qr=' + encodeURIComponent(code);
  });
}

/* check in = open the camera and scan the QR code the instructor is showing */
const openScanner = () => { location.href = url('student_portal/scan.html'); };

/* =====================================================================
   HOME — one number per idea, plus the gamified path
   ===================================================================== */
const VIEW_KEY = 'ask-home-view', SOUND_KEY = 'ask-sound';
const pref = (k, d) => { try { return localStorage.getItem(k) || d; } catch (_) { return d; } };
const setPref = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
const soundOn = () => pref(SOUND_KEY, 'on') === 'on';
const gameView = () => pref(VIEW_KEY, 'game') === 'game';
const MILESTONE = 6;   // a reward chest every 6 sessions

/* membership card (shown on Profile, and when the belt badge on Home is tapped) */
function memberCardHTML(id = 'memberCard') {
  return `<div class="pcard" id="${id}"><div class="pcard-body"><div class="pcard-tile"><span class="pcard-holo"></span>
    <div class="pcard-top"><span class="pcard-org"><img src="https://aikidoshinjukai.com.sg/images/logo.png" alt="">SHINJU-KAI</span><span class="pcard-kanji">合気道</span></div>
    <div class="pcard-mid"><span class="pcard-av">${initials(ME.name)}</span><div><div class="pcard-name">${esc(ME.name)}</div><div class="pcard-rank" style="--belt:${beltOf(ME.grade)}"><i></i>${esc(ME.grade)}</div></div></div>
    <div class="pcard-bot"><span>MEMBER NO.<b>${esc(ME.no)}</b></span><span style="text-align:right">PRINCIPAL DOJO<b>${esc(DOJOS.find(d => d.id === ME.dojo).short)}</b></span></div>
    <span class="pcard-glare"></span></div>
    <div class="pcard-foot"><span class="st">${esc(ME.status || 'Active')}${ME.expiry ? ` · Expires ${MON[ME.expiry.getMonth()]} ${ME.expiry.getFullYear()}` : ''}</span><button type="button" data-qr>${icon('scan')}Scan to check in</button></div></div></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-scan]')) openScanner(); });

/* weeks in a row (this week or last, backwards) with at least one class attended */
function streakWeeks() {
  const weeks = new Set(ATTENDANCE.filter(a => a.status === 'present').map(a => +mondayOf(a.date)));
  let w = mondayOf(TODAY), n = 0;
  if (!weeks.has(+w)) w = addDays(w, -7);
  while (weeks.has(+w)) { n++; w = addDays(w, -7); }
  return n;
}

/* --- sound: a short chime made with the Web Audio API (no audio files). Only ever called from a tap. --- */
let actx = null;
function chime(big) {
  if (!soundOn()) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    actx = actx || new AC();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime + 0.01;
    const notes = big ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [880, 1318.5];
    notes.forEach((f, i) => {
      const t = t0 + i * (big ? 0.1 : 0.085), len = big ? (i === notes.length - 1 ? 1.1 : 0.5) : 0.45;
      [['sine', 1, 0.2], ['triangle', 2, 0.04]].forEach(([type, mult, vol]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f * mult;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + len + 0.05);
      });
    });
  } catch (_) {}
}

/* --- confetti for the big moments (transform + opacity only, skipped with reduced motion) --- */
function confetti() {
  if (reduce || !document.body.animate) return;
  const layer = document.createElement('div'); layer.className = 'confetti'; layer.setAttribute('aria-hidden', 'true');
  const cols = ['#C1272D', '#16213B', '#E9C84A', '#1F7A4D', '#F2B8BA', '#8B5A2B'];
  const W = innerWidth, H = innerHeight;
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i');
    p.style.background = cols[i % cols.length];
    p.style.left = (W / 2 + (Math.random() - 0.5) * 120) + 'px'; p.style.top = (H * 0.42) + 'px';
    if (i % 3 === 0) p.style.borderRadius = '50%';
    layer.appendChild(p);
    const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * Math.min(W, 520) * 0.6;
    const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist * 0.7 - 120, fall = H * 0.5 + Math.random() * 160;
    const rot = (Math.random() - 0.5) * 1080, dur = 1300 + Math.random() * 700;
    p.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(${rot / 2}deg) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${dx * 1.15}px,${dy + fall}px) rotate(${rot}deg) scale(.8)`, opacity: 0 }
    ], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 2200);
}

const home = { shown: 0 };   // sessions currently drawn on the path (gamified view)
const pendingSessions = () => DB.levelUps.filter(l => l.kind === 'session').length;

function renderHomeTop() {
  const h = NOW().getHours();
  $('#greet').textContent = `Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}, ${ME.name.split(' ')[0]}`;
  const n = streakWeeks();
  $('#hsStreakN').textContent = n;
  $('#hsStreak').classList.toggle('cold', !n);
  $('#hsStreak').querySelector('small').textContent = n === 1 ? 'week streak' : 'week streak';
  $('#hsBelt').textContent = ME.grade;
  $('#hsBeltSwatch').style.setProperty('--belt', beltOf(ME.grade));
  const game = gameView();
  $$('#homeView button').forEach(b => { const on = (b.dataset.v === 'game') === game; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const snd = $('#soundBtn'); snd.hidden = !game;
  snd.setAttribute('aria-pressed', soundOn()); snd.setAttribute('aria-label', soundOn() ? 'Sound on. Tap to mute' : 'Sound off. Tap to turn on');
  snd.innerHTML = icon(soundOn() ? 'sound' : 'mute');
}

function renderNextBelt(count) {
  const need = GRADE.needSessions, pct = Math.min(1, count / need), left = Math.max(0, need - count);
  const monthsMet = GRADE.monthsInRank >= GRADE.needMonths;
  $('#nextBelt').innerHTML = `
    <div class="nb-head">
      <span class="nb-belt" style="--belt:${beltOf(GRADE.target)}" aria-hidden="true"></span>
      <div class="nb-title"><span>Next belt</span><h2>${esc(GRADE.targetLabel)}</h2></div>
      <div class="nb-count"><b class="num" id="nbCount">${count}</b><span>/ ${need} sessions</span></div>
      <button type="button" class="icon-btn nb-tree" data-curriculum aria-label="View ${esc(GRADE.targetLabel)} curriculum" title="Curriculum">${icon('tree')}</button>
    </div>
    <div class="pbar" role="progressbar" aria-label="Sessions toward ${esc(GRADE.target)}" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${count}"><i id="nbFill" style="transform:scaleX(${pct})"></i></div>
    <p class="nb-sub" id="nbSub">${left ? `<b>${plural(left, 'more session')}</b> to be ready for grading.` : `<b>Sessions done.</b> You're ready to apply.`} ${GRADE.date ? `Next grading ${fmtShort(GRADE.date)}, apply by ${fmtShort(GRADE.close)}.` : 'No grading is scheduled yet.'}</p>
    <p class="nb-months ${monthsMet ? 'ok' : ''}">${icon(monthsMet ? 'check' : 'clock')}<span>${GRADE.monthsInRank} of ${GRADE.needMonths} months at ${esc(ME.grade)}${monthsMet ? ' · met' : ''}</span></p>`;
}

/* =====================================================================
   GAMIFIED PATH — an illustrated dojo-garden trail.
   One stop per session; every 6th stop unlocks an aikido item; the trail
   ends at the dojo with your next belt. Aiko (the dojo girl) stands on the
   stop you're up to and hops forward each time a session is claimed.
   ===================================================================== */
const REWARDS = [
  { id: 'bokken', name: 'Bokken', d: 'Wooden sword' },
  { id: 'jo', name: 'Jo', d: 'Wooden staff' },
  { id: 'tanto', name: 'Tanto', d: 'Wooden knife' },
  { id: 'hakama', name: 'Hakama', d: 'Pleated trousers' },
  { id: 'tessen', name: 'Tessen', d: 'Iron fan' },
  { id: 'zori', name: 'Zori', d: 'Dojo sandals' }
];
const rewardFor = n => REWARDS[(Math.floor(n / MILESTONE) - 1 + REWARDS.length * 9) % REWARDS.length];

/* small inline illustrations (viewBox 0 0 64 64) */
const ITEM_ART = {
  bokken: '<g transform="rotate(-38 32 32)"><path d="M30 3c2.5 0 3.6 1.5 3.6 4l.4 33h-5l-.4-33c0-2.5.6-4 1.4-4z" fill="#D9A866" stroke="#7A5328" stroke-width="1.4"/><ellipse cx="31.8" cy="41" rx="8.5" ry="2.6" fill="#2B2B30"/><rect x="29.3" y="42.5" width="5" height="17" rx="2.2" fill="#4A2E18"/><path d="M29.6 46h4.4M29.6 50h4.4M29.6 54h4.4" stroke="#C9A06A" stroke-width="1.1"/></g>',
  jo: '<g transform="rotate(42 32 32)"><rect x="29.5" y="1" width="5" height="62" rx="2.5" fill="#DDB077" stroke="#8A5A2B" stroke-width="1.4"/><path d="M29.5 14h5M29.5 50h5" stroke="#8A5A2B" stroke-width="1.4"/></g>',
  tanto: '<g transform="rotate(-30 32 32)"><path d="M30 10c3 0 4 2 4 4v20h-6V14c0-2 1-4 2-4z" fill="#E9DCC4" stroke="#8A7556" stroke-width="1.4"/><rect x="24" y="34" width="16" height="4" rx="2" fill="#2B2B30"/><rect x="28.5" y="38" width="7" height="15" rx="3" fill="#7B2A26"/></g>',
  hakama: '<path d="M18 14h28l5 40H36l-4-22-4 22H13z" fill="#1E2233" stroke="#0B0E18" stroke-width="1.4" stroke-linejoin="round"/><path d="M18 14h28v6H18z" fill="#2F3550"/><path d="M24 22l-3 30M40 22l3 30M28 22l-1 10M36 22l1 10" stroke="#3B4262" stroke-width="1.4"/><path d="M27 17h10" stroke="#F4EFE6" stroke-width="2" stroke-linecap="round"/>',
  tessen: '<path d="M32 54 8 26a32 32 0 0 1 48 0z" fill="#C1272D" stroke="#7E151A" stroke-width="1.4" stroke-linejoin="round"/><path d="M32 54 14 22M32 54 22 16M32 54V14M32 54l10-38M32 54l18-32" stroke="#F2B8BA" stroke-width="1.2"/><circle cx="32" cy="54" r="3.4" fill="#2B2B30"/><circle cx="32" cy="33" r="5" fill="#fff" opacity=".9"/>',
  zori: '<ellipse cx="22" cy="34" rx="9" ry="19" fill="#E6D3A8" stroke="#8A6D3A" stroke-width="1.4"/><ellipse cx="42" cy="30" rx="9" ry="19" fill="#E6D3A8" stroke="#8A6D3A" stroke-width="1.4"/><path d="M22 22l-6 9M22 22l6 9M42 18l-6 9M42 18l6 9" stroke="#C1272D" stroke-width="2.6" stroke-linecap="round"/>'
};
const itemSVG = id => `<svg viewBox="0 0 64 64" aria-hidden="true">${ITEM_ART[id] || ''}</svg>`;
const beltSVG = col => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 26h52v10H6z" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width="1.4"/><path d="M24 31 14 56l8-2 4 6 8-26M40 31l10 25-8-2-4 6-8-26" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width="1.4" stroke-linejoin="round"/><rect x="25" y="22" width="14" height="18" rx="4" fill="${col}" stroke="rgba(0,0,0,.45)" stroke-width="1.6"/></svg>`;

/* scenery (sized by the wrapper; viewBox 0 0 100 100) */
const DECOR = {
  tree: '<ellipse cx="50" cy="94" rx="26" ry="5" fill="rgba(0,0,0,.12)"/><path d="M45 94V64h10v30z" fill="#8A5A2B"/><circle cx="34" cy="50" r="22" fill="#3E9A3C"/><circle cx="66" cy="50" r="22" fill="#3E9A3C"/><circle cx="50" cy="32" r="26" fill="#4FB24A"/><circle cx="40" cy="26" r="9" fill="#7ED36E" opacity=".7"/><circle cx="62" cy="44" r="6" fill="#7ED36E" opacity=".55"/>',
  sakura: '<ellipse cx="50" cy="94" rx="26" ry="5" fill="rgba(0,0,0,.12)"/><path d="M46 94V60l-12-12 4-3 10 9 10-12 4 3-10 14v35z" fill="#7A4A2A"/><circle cx="30" cy="42" r="18" fill="#F6B6C8"/><circle cx="70" cy="40" r="18" fill="#F6B6C8"/><circle cx="50" cy="26" r="22" fill="#F9C9D6"/><circle cx="50" cy="48" r="14" fill="#F2A3BA"/><circle cx="40" cy="20" r="6" fill="#fff" opacity=".6"/><circle cx="66" cy="34" r="3" fill="#fff" opacity=".7"/><circle cx="28" cy="46" r="3" fill="#fff" opacity=".6"/>',
  pine: '<ellipse cx="50" cy="94" rx="20" ry="4.5" fill="rgba(0,0,0,.12)"/><rect x="46" y="76" width="8" height="18" fill="#7A4A2A"/><path d="M50 6 74 46H26z" fill="#2F7D3A"/><path d="M50 26l28 40H22z" fill="#2B7034"/><path d="M50 46l30 34H20z" fill="#256330"/><path d="M50 10 58 26H44z" fill="#4E9E52" opacity=".6"/>',
  lantern: '<ellipse cx="50" cy="95" rx="20" ry="4" fill="rgba(0,0,0,.14)"/><rect x="34" y="84" width="32" height="10" rx="2" fill="#9A9A96"/><rect x="44" y="58" width="12" height="27" fill="#B1B1AC"/><rect x="32" y="50" width="36" height="9" rx="2" fill="#9A9A96"/><rect x="36" y="34" width="28" height="17" rx="2" fill="#C2C2BC"/><rect x="43" y="38" width="14" height="10" rx="1.5" fill="#FFD36B"/><path d="M26 34 50 18l24 16z" fill="#8C8C88"/><circle cx="50" cy="15" r="4" fill="#8C8C88"/>',
  bush: '<ellipse cx="50" cy="92" rx="30" ry="5" fill="rgba(0,0,0,.1)"/><circle cx="32" cy="74" r="16" fill="#45A443"/><circle cx="66" cy="74" r="16" fill="#45A443"/><circle cx="50" cy="64" r="20" fill="#56B852"/><circle cx="38" cy="66" r="3" fill="#fff"/><circle cx="60" cy="58" r="3" fill="#FFD36B"/><circle cx="68" cy="72" r="3" fill="#fff"/><circle cx="46" cy="78" r="3" fill="#F6B6C8"/>',
  rock: '<ellipse cx="50" cy="90" rx="30" ry="5" fill="rgba(0,0,0,.12)"/><path d="M22 88c-4-14 6-28 22-30 14-2 30 6 34 18 3 8-2 12-8 12z" fill="#A9A7A1"/><path d="M34 64c8-4 18-4 26 0-6 2-16 2-26 0z" fill="#C9C7C1"/>',
  rack: '<ellipse cx="50" cy="95" rx="26" ry="4" fill="rgba(0,0,0,.12)"/><rect x="22" y="30" width="6" height="64" rx="2" fill="#6B4425"/><rect x="72" y="30" width="6" height="64" rx="2" fill="#6B4425"/><rect x="18" y="40" width="64" height="5" rx="2" fill="#7E5230"/><rect x="18" y="62" width="64" height="5" rx="2" fill="#7E5230"/><path d="M14 37l72 4M14 59l72 4" stroke="#D9A866" stroke-width="3.4" stroke-linecap="round"/><path d="M14 37l10 .6M14 59l10 .6" stroke="#2B2B30" stroke-width="3.6" stroke-linecap="round"/>'
};
const TORII = '<svg viewBox="0 0 200 130" aria-hidden="true"><ellipse cx="100" cy="124" rx="80" ry="6" fill="rgba(0,0,0,.12)"/><rect x="44" y="34" width="12" height="90" fill="#C1272D"/><rect x="144" y="34" width="12" height="90" fill="#C1272D"/><rect x="40" y="112" width="20" height="10" fill="#2B2B30"/><rect x="140" y="112" width="20" height="10" fill="#2B2B30"/><rect x="34" y="40" width="132" height="10" fill="#C1272D"/><path d="M14 18c40 8 132 8 172 0l-4 14c-40 6-124 6-164 0z" fill="#2B2B30"/><path d="M20 26c40 6 120 6 160 0v8c-40 5-120 5-160 0z" fill="#C1272D"/><rect x="92" y="34" width="16" height="16" fill="#2B2B30"/><rect x="95" y="37" width="10" height="10" fill="#F4E9D2"/></svg>';
const DOJO_ART = '<svg viewBox="0 0 260 170" aria-hidden="true"><ellipse cx="130" cy="164" rx="120" ry="7" fill="rgba(0,0,0,.14)"/><rect x="28" y="150" width="204" height="12" rx="3" fill="#A79F92"/><rect x="40" y="76" width="180" height="76" fill="#F6F0E4"/><path d="M40 76h180" stroke="#6B4425" stroke-width="5"/><rect x="40" y="76" width="8" height="76" fill="#6B4425"/><rect x="212" y="76" width="8" height="76" fill="#6B4425"/><rect x="104" y="96" width="52" height="56" fill="#6B4425"/><rect x="108" y="100" width="21" height="52" fill="#E9DCC4"/><rect x="131" y="100" width="21" height="52" fill="#E9DCC4"/><path d="M58 98h30v34H58zM172 98h30v34h-30z" fill="#E9DCC4" stroke="#6B4425" stroke-width="3"/><path d="M73 98v34M58 115h30M187 98v34M172 115h30" stroke="#6B4425" stroke-width="2"/><path d="M6 80c40-10 60-36 74-52h100c14 16 34 42 74 52z" fill="#22283B"/><path d="M6 80c40-10 60-36 74-52h100c14 16 34 42 74 52l-6 6c-40-8-62-30-74-46H86C74 56 52 78 12 86z" fill="#2F3650"/><path d="M60 28c20-14 120-14 140 0l-6 6H66z" fill="#22283B"/><rect x="112" y="40" width="36" height="18" rx="2" fill="#F6F0E4"/><text x="130" y="54" text-anchor="middle" font-family="Shippori Mincho, serif" font-size="13" fill="#22283B">道場</text><circle cx="130" cy="18" r="6" fill="#C1272D"/></svg>';

const GP = { w: 0, count: 0, avatar: null, ro: null };
function seeded(seed) { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; }

function renderPath(count, anim) {
  const box = $('#gpath'); if (!box) return;
  const w = Math.round(box.clientWidth); if (!w) return;   // hidden (Standard view)
  if (!GP.ro && 'ResizeObserver' in window) {
    GP.ro = new ResizeObserver(() => { const nw = Math.round(box.clientWidth); if (nw && Math.abs(nw - GP.w) > 4) renderPath(GP.count, false); });
    GP.ro.observe(box);
  }
  GP.w = w; GP.count = count;
  const need = GRADE.needSessions, nxt = BOOKINGS.slice().sort((a, b) => a.date - b.date)[0];
  const first = Math.max(1, Math.min(count - 1, need - 8));
  const lastReg = Math.min(need - 1, Math.max(count + 5, first + 7));
  const items = [];
  if (first > 1) items.push({ kind: 'cap', text: `Sessions 1–${first - 1}` });
  for (let n = first; n <= lastReg; n++) items.push({ kind: n % MILESTONE === 0 ? 'chest' : 'step', n });
  if (lastReg < need - 1) items.push({ kind: 'gap', text: plural(need - 1 - lastReg, 'more session') });
  items.push({ kind: 'trophy', n: need });

  const narrow = w < 460, STEP = narrow ? 104 : 116, TOP = 158, BOT = 250, AMP = narrow ? 0.21 : 0.25;
  const roadW = Math.max(30, Math.min(46, w * 0.085));
  const H = TOP + (items.length - 1) * STEP + BOT;
  const pts = items.map((it, k) => ({ x: w * (0.5 + AMP * Math.sin(k * 0.95 + 0.7)), y: TOP + k * STEP }));
  const start = { x: w * 0.5, y: 70 }, end = { x: w * 0.5, y: H - 92 };
  const L = [start, ...pts, end];
  // road x at any height (straight-line between stops is close enough for placing scenery)
  const roadX = y => { for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (y >= a.y && y <= b.y) return a.x + (b.x - a.x) * ((y - a.y) / (b.y - a.y || 1)); } return w / 2; };
  let d = `M${start.x.toFixed(1)} ${start.y}`;
  for (let i = 0; i < L.length - 1; i++) {
    const p0 = L[i - 1] || L[i], p1 = L[i], p2 = L[i + 1], p3 = L[i + 2] || p2;
    d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  // river + bridge between two stops about 60% of the way down
  let river = '', bridge = '', riverY = -999;
  if (items.length >= 6) {
    const kr = Math.min(items.length - 2, Math.round(items.length * 0.58));
    riverY = (pts[kr].y + pts[kr + 1].y) / 2;
    const top = [], bot = [];
    for (let x = 0; x <= w + 20; x += 20) { top.push(`${x} ${(riverY - 24 + Math.sin(x / 38) * 4).toFixed(1)}`); bot.push(`${x} ${(riverY + 24 + Math.sin(x / 44 + 1.3) * 4).toFixed(1)}`); }
    river = `<path d="M${top.join(' L')} L${bot.reverse().join(' L')} Z" fill="#5DB7E6"/><path d="M${top.join(' L').split(' L').map(q => q.split(' ').map((v, i) => i ? (+v + 3).toFixed(1) : v).join(' ')).join(' L')}" fill="none" stroke="#8FD0F2" stroke-width="3" opacity=".8"/>`
      + [0.18, 0.5, 0.8].map((f, i) => `<path d="M${w * f - 22} ${riverY + (i - 1) * 6} q11 -5 22 0 t22 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`).join('');
    const bx = (pts[kr].x + pts[kr + 1].x) / 2, ang = -Math.atan2(pts[kr + 1].x - pts[kr].x, STEP) * 180 / Math.PI;
    const bw = roadW + 18, bh = 82;
    bridge = `<g transform="translate(${bx.toFixed(1)} ${riverY.toFixed(1)}) rotate(${ang.toFixed(1)})"><rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="4" fill="#9A6234"/>${[...Array(9)].map((_, i) => `<rect x="${-bw / 2 + 2}" y="${-bh / 2 + 3 + i * 8.6}" width="${bw - 4}" height="6.4" rx="1.5" fill="#B87A45"/>`).join('')}<rect x="${-bw / 2 - 5}" y="${-bh / 2 - 6}" width="9" height="12" rx="2" fill="#6E4223"/><rect x="${bw / 2 - 4}" y="${-bh / 2 - 6}" width="9" height="12" rx="2" fill="#6E4223"/><rect x="${-bw / 2 - 5}" y="${bh / 2 - 6}" width="9" height="12" rx="2" fill="#6E4223"/><rect x="${bw / 2 - 4}" y="${bh / 2 - 6}" width="9" height="12" rx="2" fill="#6E4223"/></g>`;
  }

  // scenery on the side of the trail away from the road, plus grass tufts and flowers
  const rnd = seeded(11 + items.length), order = ['tree', 'sakura', 'lantern', 'pine', 'bush', 'rack', 'sakura', 'rock', 'tree'];
  const nearRiver = y => Math.abs(y - riverY) < 58;
  const deco = [];
  pts.forEach((p, k) => {
    const left = p.x > w / 2;
    const x = left ? w * (0.07 + rnd() * 0.13) : w * (0.8 + rnd() * 0.13);
    const y = p.y + (rnd() - 0.5) * 36;
    if (nearRiver(y) || y > H - 210) return;
    const type = order[(k + Math.floor(rnd() * 2)) % order.length];
    const sz = t => (t === 'rock' || t === 'bush' ? 58 : t === 'lantern' || t === 'rack' ? 64 : 104) * (narrow ? 0.8 : 1.15);
    deco.push({ x, y, type, size: sz(type) });
    // wide screens: a second, smaller piece of scenery fills the open side
    if (!narrow && k % 2 === 0) {
      const x2 = left ? w * (0.27 + rnd() * 0.06) : w * (0.67 + rnd() * 0.06), y2 = y + 46;
      const t2 = ['bush', 'rock', 'lantern', 'bush'][k % 4];
      if (!nearRiver(y2) && Math.abs(x2 - roadX(y2)) > roadW * 2.2) deco.push({ x: x2, y: y2, type: t2, size: sz(t2) * 0.85 });
    }
  });
  for (let i = 0; i < items.length * 4; i++) {
    const x = rnd() * w, y = 120 + rnd() * (H - 360);
    if (nearRiver(y) || Math.abs(x - roadX(y)) < roadW * 1.25 || deco.some(o => Math.abs(o.x - x) < 34 && Math.abs(o.y - y) < 40)) continue;
    deco.push({ x, y, type: i % 3 ? 'tuft' : 'flower', size: 18 });
  }
  deco.sort((a, b) => a.y - b.y);
  const decoHTML = deco.map(o => o.type === 'tuft'
    ? `<span class="gp-tuft" style="left:${o.x.toFixed(0)}px;top:${o.y.toFixed(0)}px"></span>`
    : o.type === 'flower' ? `<span class="gp-flower" style="left:${o.x.toFixed(0)}px;top:${o.y.toFixed(0)}px"></span>`
      : `<svg class="gp-deco" viewBox="0 0 100 100" style="left:${o.x.toFixed(0)}px;top:${o.y.toFixed(0)}px;width:${o.size}px;height:${o.size}px" aria-hidden="true">${DECOR[o.type]}</svg>`).join('');

  // stops
  const nowN = Math.min(count + 1, need), done = count >= need;
  let nowPt = null;
  const nodeHTML = items.map((it, k) => {
    const p = pts[k], pos = `left:${p.x.toFixed(1)}px;top:${p.y}px`;
    if (it.kind === 'cap') return `<div class="gp-sign" style="${pos}"><span>${icon('check')}${esc(it.text)}</span></div>`;
    if (it.kind === 'gap') return `<div class="gp-sign dashed" style="${pos}"><span>${esc(it.text)}</span></div>`;
    const st = it.n <= count ? 'done' : it.n === count + 1 ? 'now' : 'locked';
    if (st === 'now' || (done && it.kind === 'trophy')) nowPt = p;
    if (it.kind === 'trophy') {
      return `<button type="button" class="gp-node trophy ${done ? 'done' : st}" style="${pos}" data-gp="trophy" aria-label="Session ${it.n}: ready for ${esc(GRADE.target)}${done ? ', reached' : ''}"><span class="gp-disc">${beltSVG(beltOf(GRADE.target))}</span><span class="gp-lbl">${esc(GRADE.target)}</span></button>`;
    }
    if (it.kind === 'chest') {
      const r = rewardFor(it.n);
      return `<button type="button" class="gp-node chest ${st}" style="${pos}" data-gp="chest" data-n="${it.n}" aria-label="Session ${it.n} milestone: ${r.name}, ${st === 'done' ? 'unlocked' : 'locked'}"><span class="gp-disc">${itemSVG(r.id)}${st === 'done' ? '' : `<i class="gp-lock">${icon('lock')}</i>`}</span><span class="gp-lbl">${st === 'done' ? icon('check') : ''}${esc(r.name)}</span></button>`;
    }
    return `<button type="button" class="gp-node step ${st}" style="${pos}" data-gp="${st}" data-n="${it.n}" aria-label="Session ${it.n}, ${st === 'done' ? 'completed' : st === 'now' ? 'up next' : 'locked'}"><span class="gp-disc">${icon(st === 'done' ? 'check' : st === 'locked' ? 'lock' : 'star')}</span><span class="gp-lbl">${st === 'done' ? icon('check') : st === 'locked' ? icon('lock') : ''}${it.n}</span></button>`;
  }).join('');

  // Aiko + the "up next" card
  const nextChest = Math.ceil(nowN / MILESTONE) * MILESTONE;
  const tease = !done && nextChest < need ? `<span class="gp-tease">${itemSVG(rewardFor(nextChest).id)}<span>Unlocks <b>${esc(rewardFor(nextChest).name)}</b> in ${plural(nextChest - count, 'session')}</span></span>` : '';
  const pct = Math.min(100, Math.round(count / need * 100));
  let av = '';
  if (nowPt) {
    const right = nowPt.x < w / 2;
    av = `<div class="gp-av" style="left:${nowPt.x.toFixed(1)}px;top:${nowPt.y}px"><img src="${url('img/aiko-avatar.png')}" alt="" draggable="false"><span class="gp-av-shadow"></span></div>
      <div class="gp-card ${right ? 'r' : 'l'}" style="left:${nowPt.x.toFixed(1)}px;top:${nowPt.y}px">
        <b>${done ? 'Path complete!' : `Up next · Session ${nowN}`}</b>
        <span class="gp-when">${done ? `Ask your instructor about ${esc(GRADE.target)} grading` : nxt ? `${dayName(nxt.date)} ${fmtShort(nxt.date)} · ${timeLabel(nxt.c.time)} ${esc(nxt.c.type)}` : 'No class booked yet'}</span>
        <span class="gp-bar"><i style="width:${pct}%"></i><em>${count}/${need}</em></span>
        ${tease}
        <button type="button" class="more-link" data-curriculum>${icon('tree')}See curriculum</button>
        ${!done && !nxt ? '<button type="button" class="sbtn dark gp-book" data-page-link="book">Book a class</button>' : ''}
      </div>`;
  }

  box.style.height = H + 'px';
  box.style.setProperty('--river', riverY > 0 ? riverY + 'px' : '-999px');
  box.style.setProperty('--court', (H - 230) + 'px');
  box.innerHTML = `<svg class="gp-svg" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" aria-hidden="true">
      ${river}
      <path d="${d}" fill="none" stroke="#C99A5B" stroke-width="${roadW + 8}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#EDCC92" stroke-width="${roadW}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#F7E3B9" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 16"/>
      ${bridge}
    </svg>
    <div class="gp-torii" style="left:${w / 2}px">${TORII}</div>
    ${decoHTML}
    <div class="gp-dojo" style="left:${w / 2}px;top:${H - 182}px">${DOJO_ART}</div>
    ${nodeHTML}${av}`;

  $('#pathSub').textContent = done ? 'Path complete. Time to prepare for grading.' : 'Every class you attend moves you one step. No-shows don\'t.';

  // Aiko hops from where she stood to her new stop
  const avEl = $('.gp-av', box);
  if (avEl && anim && !reduce && GP.avatar && avEl.animate) {
    const dx = GP.avatar.x - nowPt.x, dy = GP.avatar.y - nowPt.y;
    avEl.animate([
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: `translate(${dx / 2}px, ${dy / 2 - 70}px)`, offset: 0.5 },
      { transform: 'translate(0, 0)', offset: 0.85 },
      { transform: 'translate(0, -8px)', offset: 0.93 },
      { transform: 'translate(0, 0)' }
    ], { duration: 780, easing: 'cubic-bezier(.3,.7,.3,1)' });
    const doneDot = $(`.gp-node[data-n="${count}"] .gp-disc`, box);
    doneDot && doneDot.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.18)', offset: .5 }, { transform: 'scale(1)' }], { duration: 560, delay: 300, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  if (nowPt) GP.avatar = { x: nowPt.x, y: nowPt.y };
}

/* tapping a stop explains it */
document.addEventListener('click', e => {
  const n = e.target.closest('[data-gp]'); if (!n) return;
  const k = n.dataset.gp, num = +n.dataset.n, need = GRADE.needSessions, cnt = GP.count;
  if (k === 'chest') { const r = rewardFor(num); toast(num <= cnt ? `${r.name} (${r.d.toLowerCase()}) unlocked at session ${num}.` : `Attend ${plural(num - cnt, 'more class', )} to unlock the ${r.name} (${r.d.toLowerCase()}).`, 'info'); return; }
  if (k === 'trophy') { toast(cnt >= need ? `All ${need} sessions done. You're ready to apply for ${GRADE.target} grading.` : `${plural(need - cnt, 'more session')} until you're ready for ${GRADE.target} grading.`, 'info'); return; }
  if (k === 'done') toast(`Session ${num} · completed`, 'info');
  else if (k === 'locked') toast(`Session ${num} unlocks after ${plural(num - cnt - 1, 'more class')}.`, 'info');
  else if (k === 'now') toast('Attend your next class and get marked present to step forward.', 'info');
});

function renderLevelCards() {
  const box = $('#levelCards');
  const promo = DB.levelUps.find(l => l.kind === 'promotion'), n = pendingSessions();
  const cards = [];
  if (promo) cards.push(`<button type="button" class="lvl-card promo" data-claim="promotion"><span class="lvl-ic">${icon('award')}</span><span class="lvl-t"><b>Promoted to ${esc(promo.to)}</b><small>Tap to celebrate</small></span><span class="lvl-go">${icon('arrow')}</span></button>`);
  if (n) {
    const l = DB.levelUps.find(x => x.kind === 'session');
    cards.push(`<button type="button" class="lvl-card" data-claim="session"><span class="lvl-plus num">+1</span><span class="lvl-t"><b>Session counted</b><small>${esc(l.type)} · ${dayName(new Date(l.date))} ${fmtShort(new Date(l.date))} · marked present.${n > 1 ? ` ${n} waiting.` : ''} Tap to move forward.</small></span><span class="lvl-go">${icon('arrow')}</span></button>`);
  }
  box.innerHTML = cards.join('');
  box.hidden = !cards.length;
}

function renderNextClass() {
  const list = BOOKINGS.slice().sort((a, b) => a.date - b.date), el = $('#nextClass');
  if (!list.length) { el.innerHTML = `<div class="empty-mini">${icon('cal')}<p><b>No class booked</b><span>Book a class at HQ to keep your streak going.</span></p><button class="sbtn dark" data-page-link="book">Book a class</button></div>`; return; }
  const u = list[0], cutoff = new Date(classStart(u.date, u.c) - 4 * 36e5);
  el.innerHTML = `<div class="sess"><div class="date"><span>${DAY[u.date.getDay()]}</span><b>${u.date.getDate()}</b></div><div><div class="t">${esc(u.c.type)} · ${timeLabel(u.c.time)}</div><div class="d">HQ Dojo · ${esc(u.c.ins)}</div><div class="d">${u.unlimited ? 'Unlimited plan' : '1 lesson used'} · free cancel until ${dayName(cutoff)} ${timeLabelAt(cutoff)}</div></div><button class="sbtn" data-cancel="${u.key}">Cancel</button></div>
    ${list.length > 1 ? `<button type="button" class="more-link" data-page-link="book">${plural(list.length - 1, 'more class')} booked</button>` : ''}`;
}
const timeLabelAt = d => `${d.getHours() % 12 || 12}${d.getMinutes() ? ':' + String(d.getMinutes()).padStart(2, '0') : ''} ${d.getHours() < 12 ? 'AM' : 'PM'}`;

function renderAttendance() {
  const list = ATTENDANCE.slice().sort((a, b) => b.date - a.date || b.time.localeCompare(a.time)).slice(0, 6);
  $('#attList').innerHTML = list.length ? list.map(a => {
    const d = new Date(a.date);
    const pill = a.status === 'present' ? '<span class="att-st ok">Attended <b>+1</b></span>'
      : a.status === 'noshow' ? '<span class="att-st warn">No-show<small>Lesson used, not counted</small></span>'
      : '<span class="att-st">Awaiting instructor</span>';
    return `<div class="att-row ${a.status}"><span class="att-date"><b>${d.getDate()}</b>${MON[d.getMonth()]}</span><span class="att-main"><b>${esc(a.type)} · ${timeLabel(a.time)}</b><small>${dayName(d)} · ${esc(a.ins)}</small></span>${pill}</div>`;
  }).join('') : `<div class="empty-mini">${icon('clock')}<p><b>No classes yet</b><span>Classes you attend show here, each with +1 toward your next grade.</span></p></div>`;
}

/* on phones/tablets the three stats sit inside the "Your path" card (gamified view);
   on desktop, or in Standard view, they go back to the side column under the card */
const narrowMQ = window.matchMedia('(max-width: 1100px)');
function placeStats() {
  const st = $('#hStats'), path = $('#pathCard'), hc = $('#homeCard');
  if (!st || !path || !hc) return;
  if (narrowMQ.matches && gameView()) { const h = path.querySelector('.card-h'); if (h.nextElementSibling !== st) h.after(st); }
  else if (hc.nextElementSibling !== st) hc.after(st);
}
if (narrowMQ.addEventListener) narrowMQ.addEventListener('change', placeStats); else narrowMQ.addListener(placeStats);

/* notes from instructors: the three newest on the home page, the full history in a drawer */
const NOTE_KIND = { class: ['Class note', 'k-class'], student: ['For you', 'k-student'] };   // grading notes are for instructors and examiners only
const noteRow = r => `<article class="note-row"><div class="note-top"><span class="note-kind ${NOTE_KIND[r.kind][1]}">${NOTE_KIND[r.kind][0]}</span><span>${esc(r.label)}</span><span>${esc(r.by)}</span></div><p>${esc(r.text)}</p></article>`;
function renderNotes() {
  const list = $('#notesList'); if (!list) return;
  const all = remarksForStudent(ME.name);
  list.innerHTML = all.length ? all.slice(0, 3).map(noteRow).join('')
    : `<div class="empty-mini">${icon('doc')}<p><b>No notes yet</b><span>After a class, your instructor can leave a note here about what you learnt and what to work on.</span></p></div>`;
  $('#notesAll').hidden = all.length <= 3;
}

function renderHome(anim) {
  const game = gameView();
  const hc = $('#homeCard');
  if (hc && !hc.firstChild) { hc.innerHTML = memberCardHTML('homeMemberCard'); profileCard($('#homeMemberCard')); }
  if (!game) DB.levelUps = DB.levelUps.filter(l => l.kind !== 'session');   // Standard view: no claiming, just the real count
  home.shown = game ? GRADE.sessions - pendingSessions() : GRADE.sessions;
  document.body.classList.toggle('home-std', !game);
  document.body.classList.toggle('home-game', game);
  renderHomeTop(); renderPassViews();
  renderNextBelt(home.shown);
  if (game) { renderLevelCards(); renderPath(home.shown, anim); } else { const promo = DB.levelUps.find(l => l.kind === 'promotion'); $('#levelCards').hidden = !promo; $('#levelCards').innerHTML = promo ? `<div class="note"><svg class="ic"><use href="#i-award"/></svg><span><b>Promoted to ${esc(promo.to)}.</b> Congratulations.</span><button class="sbtn ghost" data-claim="promotion">Dismiss</button></div>` : ''; }
  renderNextClass(); renderAttendance(); renderNotes();
  placeStats();
}

/* the level-up moment: one tap = one counted session joins the path */
let claiming = false;   // one tap at a time while the server saves it
async function claim(kind, btn) {
  if (claiming) return;
  const item = DB.levelUps.find(l => l.kind === kind); if (!item) return;
  claiming = true;
  try { await ASK.act.ackLevelUp(kind, item.ref); }   // saved on the server first, so it stays done on every page and after sign-in
  catch (e) { ASK.errToast(e); return; }              // keep the prompt so the student can tap again
  finally { claiming = false; }
  if (kind === 'promotion') {
    DB.levelUps = DB.levelUps.filter(l => l !== item);
    if (gameView()) { chime(true); confetti(); toast('Congratulations on your new grade.'); }
    renderHome(false); return;
  }
  const i = DB.levelUps.indexOf(item); if (i < 0) return;
  DB.levelUps.splice(i, 1);
  const before = home.shown, after = before + 1, need = GRADE.needSessions, big = after >= need && before < need;
  chime(big);
  const go = () => {
    home.shown = after;
    renderLevelCards();
    renderNextBelt(before);                     // draw at the old value, then let the bar fill to the new one
    const fill = $('#nbFill');
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.transform = `scaleX(${Math.min(1, after / need)})`; }));
    const c = $('#nbCount'); c.textContent = after; c.closest('.nb-count').classList.add('bump');
    $('.pbar').setAttribute('aria-valuenow', after);
    renderPath(after, true);
    const now = $('#gpath .gp-av') || $('#gpath .gp-node.trophy');
    if (now) now.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    if (big) { confetti(); setTimeout(() => toast(`${after} of ${need} sessions. You're ready to apply for ${GRADE.target} grading.`), 400); }
    else toast(`+1 session · ${after} of ${need}`);
    setTimeout(() => renderNextBelt(after), 700);
  };
  if (btn && !reduce && btn.animate) btn.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.96)', opacity: 0 }], { duration: 180, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' }).onfinish = go;
  else go();
}

function openMemberCard() {
  openModal(`<h3 id="modalTitle">Membership card</h3><p class="sub">${esc(ME.grade)} · ${esc(dojoName(ME.dojo))}</p><div style="margin-top:16px">${memberCardHTML('modalMemberCard')}</div>`);
  profileCard($('#modalMemberCard'));
}

/* grading feedback the student sees (instructor writes it in the grading form) */
function renderFeedback() {
  const el = $('#fbList'); if (!el) return;
  el.innerHTML = GRADE_FB.length ? GRADE_FB.map(f => {
    const pass = /^Pass/.test(f.result), d = new Date(f.date);
    return `<details class="fb-fold">
      <summary>
        <span class="fb-sum-date">${fmtDate(d)}</span>
        <span class="fb-rank"><span class="belt" style="--belt:${beltOf(f.from)}"><i></i>${esc(f.from)}</span>${icon('arrow')}<span class="belt" style="--belt:${beltOf(f.to)}"><i></i>${esc(f.to)}</span></span>
        <span class="pill ${pass ? 'ok' : f.result === 'Fail' ? 'bad' : 'warn'}">${esc(f.result)}${f.status ? ` · ${esc(f.status)}` : ''}</span>
        <svg class="ic chev" aria-hidden="true"><use href="#i-chev"/></svg>
      </summary>
      <div class="fb-body">
        <p class="fb-meta">Examiner ${esc(f.by)}</p>
        <div class="fb-notes">
          <div class="fb-note well"><h4>${icon('check')}What went well</h4><p>${esc(f.well)}</p></div>
          <div class="fb-note next"><h4>${icon('arrow')}What to work on next</h4><p>${esc(f.next)}</p></div>
        </div>
      </div>
    </details>`;
  }).join('') : `<div class="empty-mini">${icon('award')}<p><b>No feedback yet</b><span>After your first grading, your examiner's notes on what went well and what to work on next will appear here.</span></p></div>`;
}

/* ---------- pages ---------- */
runPage({
  home: stuPage(() => {
    renderHome(false);
    $('#homeView').addEventListener('click', e => {
      const b = e.target.closest('[data-v]'); if (!b || (b.dataset.v === 'game') === gameView()) return;
      setPref(VIEW_KEY, b.dataset.v); renderHome(false);
    });
    $('#soundBtn').addEventListener('click', () => { setPref(SOUND_KEY, soundOn() ? 'off' : 'on'); renderHomeTop(); if (soundOn()) chime(false); });
    $('#beltBadge').addEventListener('click', openMemberCard);
    $('#notesAll').addEventListener('click', () => openDrawer('Notes from your instructors', `<div class="notes-list">${remarksForStudent(ME.name).map(noteRow).join('')}</div>`));
    $('.page').addEventListener('click', e => {
      const c = e.target.closest('[data-claim]'); if (c) claim(c.dataset.claim, c.closest('.lvl-card'));
    });
  }),
  book: stuPage(async () => {
    const go = async step => {
      const week = Math.max(0, Math.min(4, stu.week + step));
      try { stu.week = week; stu.agDay = null; await loadWeek(); } catch (e) { ASK.errToast(e); }
      renderBook();
    };
    $('#wkPrev').addEventListener('click', () => go(-1));
    $('#wkNext').addEventListener('click', () => go(1));
    $('.page').addEventListener('click', e => {
      const d = e.target.closest('[data-ag]'); if (d) { stu.agDay = +d.dataset.ag; renderBook(); return; }
      const b = e.target.closest('[data-i]'); if (b) openBooking(b.dataset.i);
    });
    await loadWeek();
    renderBook();
  }),
  packages: stuPage(async () => {
    await ASK.load.packages();
    renderPassViews();
    document.addEventListener('click', e => { const b = e.target.closest('[data-buy]'); if (b) openBuy(b.dataset.buy); });
    renderShop();
    initMC();
  }),
  grading: stuPage(async () => { await ASK.load.grading(); initGradingApp(); renderFeedback(); }),
  payments: stuPage(async () => {
    await ASK.load.payments();
    renderPays();
    $('#payRows').addEventListener('click', e => {
      const b = e.target.closest('[data-rcpt]'); if (!b) return;
      const i = +b.dataset.rcpt, p = PAYS[i];
      openModal(`<h3 id="modalTitle">Receipt</h3><p class="sub">${esc(p.item)}</p><div class="kv"><div><span>Receipt no.</span><span class="num">${p.inv}</span></div><div><span>Date</span><span>${p.date}</span></div><div><span>Member</span><span>${ME.name} · ${ME.no}</span></div><div><span>Paid by</span><span>${p.method}</span></div><div><span>Amount</span><span>${money(p.amt)}</span></div></div><div class="acts"><button class="sbtn dark" data-pdf="${i}" data-close>${icon('download')}Save PDF</button></div>`);
    });
    document.addEventListener('click', e => { const b = e.target.closest('[data-pdf]'); if (b) downloadReceipt(+b.dataset.pdf); });
  }),
  profile: stuPage(async () => {
    const pf = await ASK.load.profile();
    $('#profileCard').innerHTML = memberCardHTML(); profileCard($('#memberCard'));
    const fill = p => {
      $('#p-name').value = p.name; $('#p-email').value = p.email; $('#p-phone').value = p.contactNo; $('#p-ec').value = p.emergencyContact;
      $('#pfJoined').textContent = fmtDate(ASK.d(p.joinedOn));
      $('#pfDues').textContent = p.lastRenewedAt ? `Paid ${fmtDate(ASK.d(p.lastRenewedAt))}` : 'Not paid yet';
      $('#pfStatus').textContent = p.status; $('#pfStatus').className = 'pill ' + (p.status === 'Active' ? 'ok' : 'warn');
    };
    fill(pf);
    $('#profileForm').addEventListener('submit', async e => {
      e.preventDefault();
      const email = $('#p-email').value.trim(), phone = $('#p-phone').value.trim();
      if (!emailOk(email) || !phoneOk(phone)) { toast('Check your email and mobile number.', 'bad'); return; }
      try {
        fill(await ASK.act.updateProfile({ email, contactNo: phone, emergencyContact: $('#p-ec').value.trim() }));
        toast('Profile saved');
      } catch (err) { ASK.errToast(err); }
    });
    if (location.hash === '#terms') { const d = $('#terms details'); if (d) { d.open = true; $('#terms').scrollIntoView(); } }
    $('#pwBtn').addEventListener('click', () => ASK.openChangePassword());
  }),
  checkin: stuPage(() => runCheckIn()),
  scan: stuPage(() => startScanner())
});

/* ---------- the page a QR code or NFC tag opens: checkin.html?qr=<code> ----------
   The server decides (POST /student/check-in). It marks the student present only when the code belongs to their principal dojo and
   they have a class booked there within 15 minutes of its start. Anything else records nothing: a dialog says why, then home. */
async function runCheckIn() {
  const home = () => location.replace(url('student_portal/index.html'));
  const qr = new URLSearchParams(location.search).get('qr');
  if (!qr) { home(); return; }                                    // nothing was scanned
  let r;
  try { r = await ASK.post('/student/check-in', { qr }); }
  catch (e) { ASK.errToast(e); setTimeout(home, 1800); return; }
  history.replaceState(null, '', location.pathname);              // a refresh must not scan again
  if (r.status === 'none') { explainNoCheckIn(r, home); return; }
  renderCheckedIn(r);
}

/* why a scan recorded nothing, in words the student can act on. Closing the dialog (button, X, Escape or the backdrop) goes home. */
function explainNoCheckIn(r, home) {
  const dojoName = id => (DOJOS.find(d => d.id === id) || {}).name;
  const here = r.venue ? esc(r.venue) : 'this dojo', mine = esc(dojoName(ME.dojo) || 'your home dojo');
  const hm = (s, add) => { const [h, m] = s.split(':').map(Number), t = new Date(2000, 0, 1, h, m + add); return timeLabel(`${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`); };
  let title, body, extra = '';
  switch (r.reason) {
    case 'WRONG_DOJO':
      title = 'You’re not a member at this dojo';
      body = `This check-in tag is for <b>${here}</b>. Your home dojo is <b>${mine}</b>, so you can only check in there. If you’ve moved dojo, ask the front desk to update your record.`;
      break;
    case 'NO_BOOKING':
      title = 'No class to check in to';
      body = r.venue && ME.dojo === 'hq'
        ? `You don’t have a class booked at <b>${here}</b> today. Book a class first, then scan again when it starts.`
        : `You’re not on the roster for a class at <b>${here}</b> today. If you think you should be, ask your instructor or the front desk.`;
      if (ME.dojo === 'hq') extra = `<a class="sbtn" href="${url('student_portal/book.html')}">Book a class</a>`;
      break;
    case 'OUTSIDE_WINDOW': {
      const l = r.lesson, w = r.windowMin || 15;
      title = 'Check-in isn’t open right now';
      body = l
        ? `Your <b>${esc(l.type)}</b> class at ${here} starts at <b>${timeLabel(l.start)}</b>. You can check in from ${hm(l.start, -w)} to ${hm(l.start, w)}.`
        : `You can check in from ${w} minutes before your class starts until ${w} minutes after.`;
      break;
    }
    default:
      title = 'That code isn’t a Shinju-Kai check-in';
      body = 'This tag or QR code doesn’t belong to any of our dojos. Try scanning the one at the front desk.';
  }
  openModal(`<h3 id="modalTitle">${title}</h3><div class="note warn" style="margin-top:14px"><svg class="ic"><use href="#i-info"/></svg><span>${body}</span></div>
    <p class="sub" style="margin-top:12px">Nothing was recorded.</p>
    <div class="acts"><button class="sbtn red" data-close autofocus>Back to home</button>${extra}</div>`);
  const watch = new MutationObserver(() => { if (!$('#modal').classList.contains('open')) { watch.disconnect(); home(); } });
  watch.observe($('#modal'), { attributes: true, attributeFilter: ['class'] });
}

function renderCheckedIn(r) {
  const l = r.lesson, d = ASK.d(l.date), at = r.at ? ASK.ts(r.at) : null;
  const fmtTime = x => `${x.getHours() % 12 || 12}:${String(x.getMinutes()).padStart(2, '0')} ${x.getHours() < 12 ? 'AM' : 'PM'}`;
  $('#ciMember').textContent = ME.name;
  $('#ciNo').textContent = ME.no;
  $('#ciTime').textContent = at ? `${fmtTime(at)} · ${fmtDate(at)}` : 'Already recorded';
  $('#ciSub').textContent = r.status === 'already' ? 'You were already checked in for this class.' : 'Your booked class is confirmed. Attendance recorded. Enjoy the mat.';
  $('#ciDetail').innerHTML = `
    <div class="ci-class">
      <span class="ci-date"><span>${DAY[d.getDay()]}</span><b>${d.getDate()}</b></span>
      <div class="ci-class-body">
        <div class="ci-class-name">${esc(l.type)}</div>
        <div class="ci-class-row">${icon('clock')}<span>${timeLabel(l.start)} – ${timeLabel(l.end)}</span></div>
        <div class="ci-class-row">${icon('user')}<span>${esc(l.instructor)}</span></div>
        <div class="ci-class-row">${icon('pin')}<span>${esc(l.venue)}</span></div>
      </div>
      <span class="ci-ok" aria-label="Checked in">${icon('check')}</span>
    </div>`;
  $('#ciWrap').style.display = '';
}

/* on every student page: refresh the lesson widgets, and ask about any attended class that is not rated yet */
if (ALLOWED && !GATED) {
  stuReady.then(() => { renderPassViews(); syncNotifDot(); if (PAGE !== 'scan') setTimeout(promptRating, 1200); }).catch(() => {});
}

/* ---------- the camera scanner on scan.html (the Scan tab): reads the instructor's QR code, then opens checkin.html?qr=<code> ---------- */
function goCheckIn(code) { location.href = url('student_portal/checkin.html') + '?qr=' + encodeURIComponent(code); }

function startScanner() {
  const video = $('#scanVideo'), hint = $('#scanHint'), frame = $('#scanFrame'), torchBtn = $('#scanTorch');
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
  let stream = null, detector = null, raf = 0, last = 0, busy = false, done = false, lastBad = 0, torch = false;

  if (new URLSearchParams(location.search).has('bad')) toast("That code isn't a Shinju-Kai class. Try scanning again.", 'bad');

  const stop = () => { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
  const showMsg = (t, p, retry) => {
    stop();
    $('#scanMid').hidden = true; $('#scanMsg').hidden = false;
    $('#scanMsgT').textContent = t; $('#scanMsgP').textContent = p; $('#scanRetry').hidden = !retry;
    torchBtn.hidden = true;
  };
  const hideMsg = () => { $('#scanMid').hidden = false; $('#scanMsg').hidden = true; };

  // something was read: is it one of our session codes?
  const found = text => {
    if (done) return;
    const code = codeFromScan(text);
    if (!findSession(code)) {
      if (Date.now() - lastBad > 2500) { lastBad = Date.now(); toast("That QR code isn't a Shinju-Kai class. Scan the one your instructor is showing.", 'bad'); }
      return;
    }
    done = true;
    frame.classList.add('ok'); hint.textContent = 'Got it. Checking you in…';
    if (navigator.vibrate) navigator.vibrate(60);
    setTimeout(() => { stop(); goCheckIn(code); }, reduce ? 150 : 550);
  };

  const tick = async t => {
    raf = requestAnimationFrame(tick);
    if (busy || done || t - last < 140 || video.readyState < 2 || !video.videoWidth) return;
    last = t; busy = true;
    try {
      if (detector) {
        const r = await detector.detect(video);
        if (r.length) found(r[0].rawValue);
      } else if (window.jsQR) {
        const w = video.videoWidth, h = video.videoHeight, sc = Math.min(1, 720 / Math.max(w, h));
        canvas.width = Math.round(w * sc); canvas.height = Math.round(h * sc);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const r = jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
        if (r && r.data) found(r.data);
      }
    } catch (_) { /* a frame that couldn't be read; try the next one */ }
    busy = false;
  };

  async function start() {
    hideMsg(); done = false; frame.classList.remove('ok');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showMsg('Camera not available', window.isSecureContext
        ? "This browser can't open the camera. Enter the session code shown under the QR instead."
        : 'The camera only works on a secure (https://) link. Open the portal over https, or enter the session code shown under the QR instead.', false);
      return;
    }
    hint.textContent = 'Starting camera…';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    } catch (e) {
      const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      showMsg(denied ? 'Allow camera access' : 'No camera found', denied
        ? 'Camera access was blocked. Allow the camera for this site in your browser settings, then tap Try again.'
        : "We couldn't open a camera on this device. Enter the session code shown under the QR instead.", true);
      return;
    }
    video.srcObject = stream;
    try { await video.play(); } catch (_) {}
    hint.textContent = 'Point your camera at the QR code your instructor is showing';
    const track = stream.getVideoTracks()[0], caps = track && track.getCapabilities ? track.getCapabilities() : {};
    torchBtn.hidden = !caps.torch; torch = false; torchBtn.setAttribute('aria-pressed', 'false');
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }

  torchBtn.addEventListener('click', async () => {
    const track = stream && stream.getVideoTracks()[0]; if (!track) return;
    try { torch = !torch; await track.applyConstraints({ advanced: [{ torch }] }); } catch (_) { torch = false; }
    torchBtn.setAttribute('aria-pressed', String(torch)); torchBtn.setAttribute('aria-label', torch ? 'Turn off flashlight' : 'Turn on flashlight');
  });
  $('#scanRetry').addEventListener('click', start);
  $('#scanClose').addEventListener('click', e => {
    stop();
    if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
  });

  // no camera to hand: type the code printed under the QR
  $('#scanManual').addEventListener('click', () => {
    openModal(`<h3 id="modalTitle">Enter session code</h3><p class="sub">It's printed under the QR code your instructor is showing.</p>
      <form id="codeForm" style="display:grid;gap:14px;margin-top:18px" novalidate>
        <div class="fld"><label for="sessCode">Session code</label><input id="sessCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. HQ-MON7-5958" autofocus><span class="err">We couldn't find that code. Check it with your instructor.</span></div>
        <button class="sbtn dark" type="submit" style="justify-self:start">${icon('check')}Check in</button>
      </form>`);
    $('#sessCode').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase(); fldOf(e.target).classList.remove('invalid'); });
    $('#codeForm').addEventListener('submit', e => {
      e.preventDefault();
      const code = codeFromScan($('#sessCode').value);
      if (!findSession(code)) { fldOf($('#sessCode')).classList.add('invalid'); return; }
      done = true; closeModal(); stop(); goCheckIn(code);
    });
  });

  // let the camera go when the page is hidden; start again when it's back
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (!done && !stream && $('#scanMsg').hidden) start(); });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', e => { if (e.persisted && !stream) { done = false; start(); } });   // came back with the Back button

  const go = () => start();
  if ('BarcodeDetector' in window && BarcodeDetector.getSupportedFormats) {
    BarcodeDetector.getSupportedFormats()
      .then(f => { if (f.includes('qr_code')) detector = new BarcodeDetector({ formats: ['qr_code'] }); })
      .catch(() => {}).finally(go);
  } else go();
}

/* the confirmation page, opened by a scan (?s=<session code>).
   Without a valid code there's nothing to confirm, so it goes back to the scanner. */
