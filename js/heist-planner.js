/* GTA 6 Heist Loadout & Cut Planner (heist-planner.html).
   Real data only: payout ranges, unlocks and tips come from Gatorline's Heists, Money and Profit/Hour pages
   (Checkpoint Guides, PC Gamer, ConquestCapped, Timesaver.gg, Nerdsnack); weapons come from data.js (GTA Town / Fextralife);
   vehicles from data.js and the speed ratings from js/hq-data.js (Leonipedia).
   Crew cut % and setup cost are Gatorline PLANNING ESTIMATES, not Rockstar rules.
   Everything runs in your browser. Settings and presets are saved on this device only under localStorage key gl-heist-planner-v1. */
(function () {
  'use strict';
  var KEY = 'gl-heist-planner-v1';
  var root = document.getElementById('hp-app');
  if (!root) return;
  var D = window.GTA_DATA, H = window.HQ;
  var $ = function (id) { return document.getElementById(id); };
  if (!D || !H || !D.weapons || !D.vehicles) {
    root.querySelector('.hp-js-note').textContent = 'The planner could not load its weapon and vehicle data. Please refresh the page.';
    return;
  }
  root.classList.add('ready');

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { n = Math.round(n); return (n < 0 ? '\u2212$' : '$') + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function clamp(v, a, b) { v = +v; if (!isFinite(v)) v = a; return Math.min(b, Math.max(a, v)); }

  /* ---------- Jobs (payouts exactly as reported on Gatorline) ---------- */
  var SRC = {
    cp: ['Checkpoint Guides', 'https://checkpointguides.com/gta-6-bank-robbery/'],
    pc: ['PC Gamer', 'https://www.pcgamer.com/games/grand-theft-auto/gta-6-how-to-make-money/'],
    cc: ['ConquestCapped', 'https://conquestcapped.com/guides/gta-6/rob-banks/'],
    ts: ['Timesaver.gg', 'https://timesaver.gg/blog/gta-6-bank-vaults'],
    ns: ['Nerdsnack', 'https://nerdsnack.com/gta-6-money-guide/'],
    pg: ['Polygon', 'https://www.polygon.com/gta-6-wanted-level-heat-how-to-lower-grand-theft-auto/']
  };
  var TIP_BANK = 'Empty both the cash drawer and the safe, or the job stays incomplete. Bring the Dye Pack Jammer from Credit Check or the marked bills are ruined.';
  var JOBS = [
    { id: 'vault-top', n: 'Top vaults', full: 'Top bank vaults (Lombank Downtown & Ocean Beach)', lo: 135000, hi: 205000, unlock: 'End of Ch. 4', heat: '4\u2605', est: true, srcs: ['cc', 'ts'], kind: 'vault',
      tip: 'Expect four stars at once. Follow an armored van and slip in while the vault is open. One person can\u2019t carry a full vault, so bring your partner.' },
    { id: 'vault-all', n: 'Any vault (8)', full: 'Bank vaults (any of the 8)', lo: 65000, hi: 205000, unlock: 'End of Ch. 4', heat: '4\u2605', est: false, srcs: ['cp'], kind: 'vault',
      tip: 'Expect four stars at once. Follow an armored van and slip in while the vault is open. One person can\u2019t carry a full vault, so bring your partner.' }
  ];
  // small banks: grouped by reported payout range straight from the banks database
  var tiers = {}, order = [];
  (H.banks || []).forEach(function (b) {
    var k = b.lo + '-' + b.hi;
    if (!tiers[k]) { tiers[k] = { lo: b.lo, hi: b.hi, names: [] }; order.push(k); }
    tiers[k].names.push(b.n);
  });
  order.sort(function (a, b) { return tiers[b].hi - tiers[a].hi || tiers[b].lo - tiers[a].lo; });
  var TN = ['Top-tier banks', 'Mid-tier banks', 'Lower-tier banks', 'Entry banks'], TW = ['top tier', 'mid tier', 'lower tier', 'entry tier'];
  order.forEach(function (k, i) {
    var t = tiers[k];
    JOBS.push({ id: 'bank-' + i, n: TN[i] || ('Small banks ' + (i + 1)), full: 'Small banks, ' + (TW[i] || 'tier ' + (i + 1)) + ' (' + t.names.join(', ') + ')', lo: t.lo, hi: t.hi,
      unlock: 'Ch. 3', heat: 'Varies', est: false, srcs: ['cp'], kind: 'bank', names: t.names, tip: TIP_BANK });
  });
  JOBS.push({ id: 'jewelry', n: 'Jewelry stores', full: 'Jewelry store smash-and-grabs', lo: 10000, hi: 25000, unlock: 'Ch. 3', heat: 'Varies', est: true, srcs: ['cc', 'ns'], kind: 'store',
    tip: 'Payouts for jewelry store smash-and-grabs are community estimates, not confirmed numbers.' });
  JOBS.push({ id: 'backdoor', n: 'Back-door robbery', full: 'Back-door store robberies (snap gun)', lo: 6000, hi: 15000, unlock: 'Ch. 3', heat: 'Varies', est: false, srcs: ['pc'], kind: 'back',
    tip: 'Pick the back door with the snap gun from Chapter 3, kill the alarm and cameras, then clear the safe.' });
  var JOB = {}; JOBS.forEach(function (j) { JOB[j.id] = j; });

  /* ---------- Weapons & vehicles ---------- */
  var PRIM = ['Assault Rifle', 'SMG', 'Shotgun', 'Machine Gun', 'Tactical Rifle', 'Sniper', 'Small Game Rifle'];
  var SECO = ['Pistol', 'Revolver', 'Melee'];
  var W = D.weapons.filter(function (w) { return w.how !== 'During a mission' && w.cls !== 'Story weapon'; });
  var WBY = {}; W.forEach(function (w) { WBY[w.name] = w; });
  function weaponOpts(classes, sel, none) {
    var h = '<option value="">' + none + '</option>';
    classes.forEach(function (c) {
      var list = W.filter(function (w) { return w.cls === c; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (!list.length) return;
      h += '<optgroup label="' + esc(c) + '">' + list.map(function (w) { return '<option value="' + esc(w.name) + '"' + (w.name === sel ? ' selected' : '') + '>' + esc(w.name) + '</option>'; }).join('') + '</optgroup>';
    });
    return h;
  }
  var RATED = {}; // "Brand Model" -> {s,a,c}
  (H.cars || []).forEach(function (c) { RATED[c.b + ' ' + c.n] = c; });
  var rated = Object.keys(RATED).sort(function (a, b) { return RATED[b].s - RATED[a].s; });
  var otherCars = D.vehicles.map(function (v) { return v.name; }).filter(function (n) { return !RATED[n]; }).sort();
  function rateOf(name) {
    if (RATED[name]) return RATED[name];
    var m = null;
    (H.cars || []).forEach(function (c) { if (!m && name.slice(-(c.n.length + 1)) === ' ' + c.n && name.indexOf(c.b) === 0) m = c; });
    return m;
  }
  function carOpts(sel) {
    var h = '<option value="">No vehicle picked</option>';
    h += '<optgroup label="Rated by speed (Leonipedia)">' + rated.map(function (n) { return '<option value="' + esc(n) + '"' + (n === sel ? ' selected' : '') + '>' + esc(n) + ' \u00b7 ' + RATED[n].s.toFixed(1) + '</option>'; }).join('') + '</optgroup>';
    h += '<optgroup label="Other database vehicles">' + otherCars.map(function (n) {
      var r = rateOf(n);
      return '<option value="' + esc(n) + '"' + (n === sel ? ' selected' : '') + '>' + esc(n) + (r ? ' \u00b7 ' + r.s.toFixed(1) : '') + '</option>';
    }).join('') + '</optgroup>';
    return h;
  }

  /* ---------- State ---------- */
  var DEF = { job: 'vault-top', pc: 'mid', who: 'both', crew: 10, setup: 1000, jp: '', js: '', lp: '', ls: '', car: '', jam: true, snap: true, swap: true };
  function firstOf(cls) { var l = W.filter(function (w) { return w.cls === cls; }).sort(function (a, b) { return a.name.localeCompare(b.name); }); return l.length ? l[0].name : ''; }
  DEF.jp = firstOf('Assault Rifle'); DEF.lp = firstOf('SMG'); DEF.js = firstOf('Pistol'); DEF.ls = firstOf('Revolver') || firstOf('Pistol');
  DEF.car = RATED['Bravado Gauntlet Hellfire'] ? 'Bravado Gauntlet Hellfire' : (rated[0] || '');
  var S = {}, presets = [];
  function sanitize(o) {
    var r = {}, k;
    for (k in DEF) r[k] = DEF[k];
    if (o && typeof o === 'object') for (k in DEF) if (o[k] !== undefined && o[k] !== null) r[k] = o[k];
    if (!JOB[r.job]) r.job = DEF.job;
    if (['low', 'mid', 'high'].indexOf(r.pc) < 0) r.pc = 'mid';
    if (['both', 'jason', 'lucia'].indexOf(r.who) < 0) r.who = 'both';
    r.crew = Math.round(clamp(r.crew, 0, 50) / 5) * 5;
    r.setup = Math.round(clamp(r.setup, 0, 20000) / 500) * 500;
    ['jp', 'lp'].forEach(function (k) { if (r[k] && !(WBY[r[k]] && PRIM.indexOf(WBY[r[k]].cls) > -1)) r[k] = ''; });
    ['js', 'ls'].forEach(function (k) { if (r[k] && !(WBY[r[k]] && SECO.indexOf(WBY[r[k]].cls) > -1)) r[k] = ''; });
    if (r.car && !D.vehicles.some(function (v) { return v.name === r.car; }) && !RATED[r.car]) r.car = '';
    r.jam = !!r.jam; r.snap = !!r.snap; r.swap = !!r.swap;
    return r;
  }
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') {
      S = sanitize(raw.cur);
      if (Array.isArray(raw.presets)) presets = raw.presets.filter(function (p) { return p && typeof p.name === 'string' && p.s; }).slice(0, 8).map(function (p) { return { name: String(p.name).slice(0, 28), s: sanitize(p.s) }; });
    } else S = sanitize(null);
  } catch (e) { S = sanitize(null); }
  var saveMsg = $('hp-save');
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, cur: S, presets: presets })); if (saveMsg) saveMsg.textContent = 'Saved on this device only.'; }
    catch (e) { if (saveMsg) saveMsg.textContent = 'Could not save here (private mode?).'; }
  }

  /* ---------- Math ---------- */
  function calc() {
    var j = JOB[S.job], gross = S.pc === 'low' ? j.lo : S.pc === 'high' ? j.hi : Math.round((j.lo + j.hi) / 2);
    var crewCut = Math.round(gross * S.crew / 100), cut = crewCut + S.setup;
    return { j: j, gross: gross, crewCut: crewCut, cut: cut, net: gross - cut };
  }
  function warnings() {
    var j = JOB[S.job], w = [];
    if (j.kind === 'vault' && S.who !== 'both') w.push('A full vault is too heavy for one person. Switch to Jason + Lucia.');
    if (j.kind === 'bank' && !S.jam) w.push('No Dye Pack Jammer: marked bills are ruined when you leave the area.');
    if (j.kind === 'back' && !S.snap) w.push('Back-door jobs need the snap gun you get in Chapter 3.');
    if (j.kind === 'vault' && !S.car) w.push('Vaults give four stars at once. Pick a getaway vehicle.');
    var c = calc(); if (c.net < 0) w.push('Setup costs are higher than the take. Lower the setup spend.');
    return w;
  }

  /* ---------- Render ---------- */
  function setTxt(id, t) { var e = $(id); if (e) e.textContent = t; }
  function pressed(btn, on) { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.classList.toggle('on', !!on); }
  var jobsEl = $('hp-jobs');
  jobsEl.innerHTML = JOBS.map(function (j) {
    return '<button type="button" class="hp-job" data-job="' + j.id + '" aria-pressed="false"><b>' + esc(j.n) + '</b><small>' + money(j.lo).replace(/,000$/, 'k') + '\u2013' + money(j.hi).replace(/,000$/, 'k') + '</small></button>';
  }).join('');
  $('hp-jp').innerHTML = weaponOpts(PRIM, S.jp, 'No primary');
  $('hp-lp').innerHTML = weaponOpts(PRIM, S.lp, 'No primary');
  $('hp-js').innerHTML = weaponOpts(SECO, S.js, 'No secondary');
  $('hp-ls').innerHTML = weaponOpts(SECO, S.ls, 'No secondary');
  $('hp-car').innerHTML = carOpts(S.car);

  function wHint(name) { var w = WBY[name]; return w ? w.cls + ' \u00b7 ' + w.area + ' \u00b7 ' + w.how : 'Nothing equipped'; }
  function render() {
    var c = calc(), j = c.j;
    Array.prototype.forEach.call(jobsEl.children, function (b) { pressed(b, b.getAttribute('data-job') === S.job); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-pc]'), function (b) { pressed(b, b.getAttribute('data-pc') === S.pc); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-who]'), function (b) { pressed(b, b.getAttribute('data-who') === S.who); });
    setTxt('hp-gross', money(c.gross));
    setTxt('hp-cut', '\u2212' + money(c.cut).replace('\u2212', ''));
    setTxt('hp-net', money(c.net));
    $('hp-net').classList.toggle('neg', c.net < 0);
    setTxt('hp-gross-s', (S.pc === 'low' ? 'Low end' : S.pc === 'high' ? 'High end' : 'Midpoint') + ' of range');
    setTxt('hp-cut-s', S.crew + '% + ' + money(S.setup) + ' setup');
    setTxt('hp-net-s', c.gross ? Math.round(c.net / c.gross * 100) + '% kept' : '');
    var meta = '<b title="' + esc(j.full) + '">' + esc(j.full) + '</b><span class="hp-bdg ' + (j.est ? 'est' : 'ver') + '">' + (j.est ? 'Community estimate' : 'Reported payout') + '</span><span class="hp-mm">' + money(j.lo) + '\u2013' + money(j.hi) + ' reported \u00b7 ' + esc(j.unlock) + ' \u00b7 Heat ' + esc(j.heat) + '</span>';
    $('hp-meta').innerHTML = meta;
    $('hp-tip').innerHTML = esc(j.tip) + ' <span class="hp-srcs">' + j.srcs.map(function (k) { return '<a href="' + SRC[k][1] + '" target="_blank" rel="noopener">' + SRC[k][0] + '</a>'; }).join(' \u00b7 ') + '</span>';
    $('hp-crew').value = S.crew; $('hp-setup').value = S.setup;
    setTxt('hp-crew-v', S.crew + '%'); setTxt('hp-setup-v', money(S.setup));
    $('hp-crew').style.setProperty('--p', (S.crew / 50 * 100) + '%'); $('hp-setup').style.setProperty('--p', (S.setup / 20000 * 100) + '%');
    $('hp-jp').value = S.jp; $('hp-js').value = S.js; $('hp-lp').value = S.lp; $('hp-ls').value = S.ls; $('hp-car').value = S.car;
    setTxt('hp-jp-h', wHint(S.jp)); setTxt('hp-js-h', wHint(S.js)); setTxt('hp-lp-h', wHint(S.lp)); setTxt('hp-ls-h', wHint(S.ls));
    $('hp-jcard').classList.toggle('off', S.who === 'lucia'); $('hp-lcard').classList.toggle('off', S.who === 'jason');
    var r = rateOf(S.car);
    $('hp-car-h').innerHTML = S.car ? (r ? 'Speed <b>' + r.s.toFixed(1) + '</b>' + (r.a != null ? ' \u00b7 Accel <b>' + r.a.toFixed(1) + '</b>' : '') + ' \u00b7 ' + esc(r.c) + (r.one ? ' \u00b7 single source' : '') : 'No speed rating yet for this vehicle') : 'Pick the vehicle you will run to';
    pressed($('hp-jam'), S.jam); pressed($('hp-snap'), S.snap); pressed($('hp-swap'), S.swap);
    var w = warnings();
    $('hp-warn').innerHTML = w.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('hp-warn').hidden = !w.length;
    renderPresets();
  }
  function renderPresets() {
    var el = $('hp-plist');
    el.innerHTML = presets.length ? presets.map(function (p, i) {
      return '<li><button type="button" class="hp-pl" data-load="' + i + '">' + esc(p.name) + '<small>' + esc(JOB[p.s.job].n) + '</small></button><button type="button" class="hp-px" data-del="' + i + '" aria-label="Delete preset ' + esc(p.name) + '">\u00d7</button></li>';
    }).join('') : '<li class="hp-none">No saved loadouts yet.</li>';
  }

  /* ---------- Summary text & PNG card ---------- */
  function summary() {
    var c = calc(), j = c.j, lines = [];
    lines.push('GTA 6 HEIST LOADOUT: ' + j.full);
    lines.push('Take: ' + money(c.gross) + ' (' + (S.pc === 'low' ? 'low' : S.pc === 'high' ? 'high' : 'mid') + ' of reported ' + money(j.lo) + '-' + money(j.hi) + ')');
    lines.push('Crew & setup cut: ' + money(c.cut) + ' (' + S.crew + '% crew + ' + money(S.setup) + ' setup, planning estimate)');
    lines.push('Net payout: ' + money(c.net));
    if (S.who !== 'lucia') lines.push('Jason: ' + (S.jp || 'no primary') + ' / ' + (S.js || 'no secondary'));
    if (S.who !== 'jason') lines.push('Lucia: ' + (S.lp || 'no primary') + ' / ' + (S.ls || 'no secondary'));
    lines.push('Getaway: ' + (S.car || 'not picked') + (S.swap ? ' (swap vehicles once out of sight)' : ''));
    var gear = []; if (S.jam) gear.push('Dye Pack Jammer'); if (S.snap) gear.push('Snap gun');
    if (gear.length) lines.push('Gear: ' + gear.join(', '));
    lines.push('Planned at gatorlinehq.com/heist-planner.html (payouts as reported; crew cut is an estimate)');
    return lines.join('\n');
  }
  function toast(msg) { var e = $('hp-msg'); e.textContent = msg; clearTimeout(toast.t); toast.t = setTimeout(function () { e.textContent = ''; }, 2600); }
  function copyText(t, btn) {
    function ok() { toast('Summary copied'); if (btn) { btn.classList.add('done'); setTimeout(function () { btn.classList.remove('done'); }, 1400); } }
    function fb() {
      var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? ok() : toast('Copy blocked. Select the text manually.'); } catch (e) { toast('Copy blocked. Select the text manually.'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
  }
  function fit(ctx, t, max) { if (ctx.measureText(t).width <= max) return t; while (t.length > 1 && ctx.measureText(t + '\u2026').width > max) t = t.slice(0, -1); return t + '\u2026'; }
  function drawCard() {
    var c = calc(), j = c.j, W_ = 1080, H_ = 1350, cv = document.createElement('canvas');
    cv.width = W_; cv.height = H_;
    var x = cv.getContext('2d'), DISP = '"Big Shoulders Display","Barlow Condensed",Impact,sans-serif', SANS = 'Manrope,system-ui,-apple-system,"Segoe UI",sans-serif';
    var GOLD = '#d8b878', GOLD2 = '#efd9a8', LINE = 'rgba(255,255,255,0.14)', MUT = '#a9a49a';
    x.fillStyle = '#08080a'; x.fillRect(0, 0, W_, H_);
    var g = x.createRadialGradient(W_ * 0.85, 0, 0, W_ * 0.85, 0, 900); g.addColorStop(0, 'rgba(216,184,120,0.16)'); g.addColorStop(1, 'rgba(216,184,120,0)');
    x.fillStyle = g; x.fillRect(0, 0, W_, H_);
    function rr(px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
    x.strokeStyle = 'rgba(216,184,120,0.5)'; x.lineWidth = 2; rr(36, 36, W_ - 72, H_ - 72, 28); x.stroke();
    var L = 84, R = W_ - 84, y = 120;
    x.textBaseline = 'alphabetic';
    x.fillStyle = GOLD; x.font = '700 26px ' + SANS; try { x.letterSpacing = '6px'; } catch (e) {}
    x.fillText('GATORLINE  \u00b7  HEIST LOADOUT', L, y);
    try { x.letterSpacing = '0px'; } catch (e) {}
    y += 92; x.fillStyle = '#fff'; x.font = '800 92px ' + DISP;
    x.fillText(fit(x, j.n.toUpperCase(), R - L), L, y);
    y += 44; x.fillStyle = MUT; x.font = '500 28px ' + SANS;
    x.fillText(fit(x, 'Reported ' + money(j.lo) + ' to ' + money(j.hi) + '  \u00b7  Unlocks ' + j.unlock + '  \u00b7  Heat ' + j.heat, R - L), L, y);
    // net
    y += 56; var boxY = y, boxH = 310;
    x.fillStyle = '#121215'; rr(L, boxY, R - L, boxH, 22); x.fill(); x.strokeStyle = 'rgba(216,184,120,0.55)'; x.lineWidth = 2; rr(L, boxY, R - L, boxH, 22); x.stroke();
    x.fillStyle = MUT; x.font = '700 24px ' + SANS; try { x.letterSpacing = '5px'; } catch (e) {}
    x.fillText('NET PAYOUT', L + 40, boxY + 62); try { x.letterSpacing = '0px'; } catch (e) {}
    x.fillStyle = c.net < 0 ? '#e9a0a0' : GOLD2; x.font = '800 150px ' + DISP; x.fillText(money(c.net), L + 40, boxY + 205);
    x.fillStyle = MUT; x.font = '500 26px ' + SANS;
    x.fillText('Gross ' + money(c.gross) + '  \u2212  Crew & setup ' + money(c.cut), L + 40, boxY + 262);
    y = boxY + boxH + 44;
    // players
    var colW = (R - L - 24) / 2;
    function player(px, name, p, s, off) {
      x.globalAlpha = off ? 0.35 : 1;
      x.fillStyle = '#121215'; rr(px, y, colW, 250, 20); x.fill(); x.strokeStyle = LINE; x.lineWidth = 2; rr(px, y, colW, 250, 20); x.stroke();
      x.fillStyle = GOLD; x.font = '700 22px ' + SANS; try { x.letterSpacing = '5px'; } catch (e) {}
      x.fillText(name.toUpperCase(), px + 30, y + 52); try { x.letterSpacing = '0px'; } catch (e) {}
      x.fillStyle = MUT; x.font = '600 20px ' + SANS; x.fillText('PRIMARY', px + 30, y + 100);
      x.fillStyle = '#fff'; x.font = '700 30px ' + SANS; x.fillText(fit(x, off ? 'Sitting out' : (p || 'None'), colW - 60), px + 30, y + 138);
      x.fillStyle = MUT; x.font = '600 20px ' + SANS; x.fillText('SECONDARY', px + 30, y + 184);
      x.fillStyle = '#fff'; x.font = '700 30px ' + SANS; x.fillText(fit(x, off ? '' : (s || 'None'), colW - 60), px + 30, y + 222);
      x.globalAlpha = 1;
    }
    player(L, 'Jason', S.jp, S.js, S.who === 'lucia');
    player(L + colW + 24, 'Lucia', S.lp, S.ls, S.who === 'jason');
    y += 250 + 28;
    // getaway
    x.fillStyle = '#121215'; rr(L, y, R - L, 160, 20); x.fill(); x.strokeStyle = LINE; x.lineWidth = 2; rr(L, y, R - L, 160, 20); x.stroke();
    x.fillStyle = GOLD; x.font = '700 22px ' + SANS; try { x.letterSpacing = '5px'; } catch (e) {} x.fillText('GETAWAY', L + 30, y + 52); try { x.letterSpacing = '0px'; } catch (e) {}
    var r = rateOf(S.car);
    x.fillStyle = '#fff'; x.font = '700 34px ' + SANS; x.fillText(fit(x, S.car || 'Not picked', R - L - 60), L + 30, y + 102);
    x.fillStyle = MUT; x.font = '500 22px ' + SANS;
    var gear = []; if (S.jam) gear.push('Dye Pack Jammer'); if (S.snap) gear.push('Snap gun'); if (S.swap) gear.push('Swap vehicle after escape');
    x.fillText(fit(x, (r ? 'Speed ' + r.s.toFixed(1) + '  \u00b7  ' : '') + gear.join('  \u00b7  '), R - L - 60), L + 30, y + 140);
    // footer
    x.fillStyle = MUT; x.font = '500 22px ' + SANS;
    x.fillText('Payouts as reported. ' + S.crew + '% crew cut and ' + money(S.setup) + ' setup are planning estimates.', L, H_ - 118);
    x.fillStyle = GOLD2; x.font = '700 26px ' + SANS; x.fillText('gatorlinehq.com/heist-planner.html', L, H_ - 76);
    return cv;
  }
  function downloadCard(btn) {
    var go = function () {
      var cv = drawCard();
      cv.toBlob(function (b) {
        if (!b) { toast('Could not make the card'); return; }
        var u = URL.createObjectURL(b), a = document.createElement('a');
        a.href = u; a.download = 'gatorline-heist-loadout.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000); toast('Card downloaded');
      }, 'image/png');
    };
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('800 92px "Big Shoulders Display"'), document.fonts.load('700 28px Manrope')]).then(go, go);
    } else go();
  }

  /* ---------- Events ---------- */
  function upd() { render(); save(); }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || !root.contains(t)) return;
    if (t.hasAttribute('data-job')) { S.job = t.getAttribute('data-job'); upd(); t.scrollIntoView && t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    else if (t.hasAttribute('data-pc')) { S.pc = t.getAttribute('data-pc'); upd(); }
    else if (t.hasAttribute('data-who')) { S.who = t.getAttribute('data-who'); upd(); }
    else if (t.id === 'hp-jam') { S.jam = !S.jam; upd(); }
    else if (t.id === 'hp-snap') { S.snap = !S.snap; upd(); }
    else if (t.id === 'hp-swap') { S.swap = !S.swap; upd(); }
    else if (t.id === 'hp-copy') copyText(summary(), t);
    else if (t.id === 'hp-png') downloadCard(t);
    else if (t.id === 'hp-reset') { S = sanitize(null); upd(); toast('Reset to defaults'); }
    else if (t.id === 'hp-psave') {
      var inp = $('hp-pname'), nm = (inp.value || '').trim().slice(0, 28) || (JOB[S.job].n + ' ' + (presets.length + 1));
      var ex = presets.filter(function (p) { return p.name.toLowerCase() === nm.toLowerCase(); })[0];
      if (ex) ex.s = sanitize(S); else if (presets.length >= 8) { toast('Up to 8 presets. Delete one first.'); return; } else presets.push({ name: nm, s: sanitize(S) });
      inp.value = ''; upd(); toast('Saved "' + nm + '"');
    }
    else if (t.hasAttribute('data-load')) { var p = presets[+t.getAttribute('data-load')]; if (p) { S = sanitize(p.s); upd(); toast('Loaded "' + p.name + '"'); } }
    else if (t.hasAttribute('data-del')) { presets.splice(+t.getAttribute('data-del'), 1); upd(); }
  });
  $('hp-pname').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('hp-psave').click(); } });
  root.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'hp-crew') S.crew = Math.round(clamp(e.target.value, 0, 50) / 5) * 5;
    else if (id === 'hp-setup') S.setup = Math.round(clamp(e.target.value, 0, 20000) / 500) * 500;
    else if (id === 'hp-jp') S.jp = e.target.value;
    else if (id === 'hp-js') S.js = e.target.value;
    else if (id === 'hp-lp') S.lp = e.target.value;
    else if (id === 'hp-ls') S.ls = e.target.value;
    else if (id === 'hp-car') S.car = e.target.value;
    else return;
    upd();
  });
  render();
})();
