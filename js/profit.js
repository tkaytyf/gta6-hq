// GTA 6 Money & Profit/Hour Calculator (profit-calculator.html).
// Everything runs in your browser. Inputs are saved on this device only under localStorage key gl-profit-calc-v1.
// Payout ranges are what named outlets report; run times and crew speed-ups are Gatorline estimates you can edit.
(function () {
  'use strict';
  var KEY = 'gl-profit-calc-v1';
  var METHODS = [{"id":"vault-top","cat":"heist","name":"Top bank vaults (Lombank Downtown & Ocean Beach)","unlock":"End of Ch. 4","un":4.5,"lo":135000,"hi":205000,"mins":30,"diff":5,"badge":"c","crew":"team","t2":0.75,"t4":0.65},{"id":"vault-all","cat":"heist","name":"Bank vaults (any of the 8)","unlock":"End of Ch. 4","un":4.5,"lo":65000,"hi":205000,"mins":35,"diff":5,"badge":"v","crew":"team","t2":0.75,"t4":0.65},{"id":"bank-a","cat":"heist","name":"Small banks, top tier (Lombank Bayside, Lombank Ocean Beach, Druthers State)","unlock":"Ch. 3","un":3,"lo":15000,"hi":45000,"mins":20,"diff":3,"badge":"v","crew":"team","t2":0.8,"t4":0.7},{"id":"bank-b","cat":"heist","name":"Small banks, mid tier (Gibson Brothers, Fleeca Washington Beach)","unlock":"Ch. 3","un":3,"lo":10000,"hi":30000,"mins":18,"diff":3,"badge":"v","crew":"team","t2":0.8,"t4":0.7},{"id":"bank-c","cat":"heist","name":"Small banks, lower tier (five branches, from Fleeca Key Lento to Shorefront Rockridge)","unlock":"Ch. 3","un":3,"lo":5000,"hi":20000,"mins":16,"diff":2,"badge":"v","crew":"team","t2":0.8,"t4":0.7},{"id":"bank-d","cat":"heist","name":"Small banks, entry tier (Shorefront Downtown, Ocean Beach and Ambrosia, Fleeca Ocean Beach)","unlock":"Ch. 3","un":3,"lo":5000,"hi":15000,"mins":15,"diff":2,"badge":"v","crew":"team","t2":0.8,"t4":0.7},{"id":"jewelry","cat":"side","name":"Jewelry store smash-and-grabs","unlock":"Ch. 3","un":3,"lo":10000,"hi":25000,"mins":8,"diff":3,"badge":"c","crew":"team","t2":0.85,"t4":0.75},{"id":"backdoor","cat":"side","name":"Back-door store robberies (snap gun)","unlock":"Ch. 3","un":3,"lo":6000,"hi":15000,"mins":10,"diff":3,"badge":"v","crew":"team","t2":0.85,"t4":0.75},{"id":"pilot","cat":"side","name":"Pilot Pete&rsquo;s drop runs","unlock":"Ch. 4","un":4,"lo":10000,"hi":20000,"mins":15,"diff":3,"badge":"v","crew":"team","t2":0.85,"t4":0.75},{"id":"randy","cat":"side","name":"Steal flashy cars for Randy","unlock":"Ch. 3","un":3,"lo":1000,"hi":20000,"mins":12,"diff":3,"badge":"v","crew":"parallel","t2":1,"t4":1},{"id":"moses","cat":"side","name":"Sell untracked cars to Moses","unlock":"Ch. 2","un":2,"lo":1000,"hi":5000,"mins":10,"diff":2,"badge":"v","crew":"parallel","t2":1,"t4":1},{"id":"derby","cat":"side","name":"Demolition Derby (Ambrosia Raceway)","unlock":"When available","un":1,"lo":3800,"hi":6300,"mins":9,"diff":3,"badge":"v","crew":"none","t2":1,"t4":1},{"id":"robbers","cat":"side","name":"Rob the robbers","unlock":"Any time","un":1,"lo":1000,"hi":15000,"mins":12,"diff":2,"badge":"v","crew":"team","t2":0.8,"t4":0.7},{"id":"finale3","cat":"story","name":"Chapter 3 finale story payout","unlock":"End of Ch. 3","un":3,"lo":120000,"hi":120000,"mins":0,"diff":1,"badge":"c","crew":"none","t2":1,"t4":1,"once":true},{"id":"savings","cat":"story","name":"Family Savings carry-over (Ch. 1 to 2)","unlock":"Before Tourist Trap","un":1,"lo":5000,"hi":5000,"mins":0,"diff":1,"badge":"v","crew":"none","t2":1,"t4":1,"once":true}];
  var GOALS = [{"id":"garage","label":"Cheapest garage","v":4000,"kind":"v","note":"Mitchell Auto Center, $4,000 (Gatorline Properties)"},{"id":"gold","label":"BuckMe Gold","v":100000,"kind":"v","note":"Family Savings goal, $100,000 saved (Gatorline Money)"},{"id":"allgar","label":"All 8 garages","v":160000,"kind":"v","note":"Little Boxes trophy, about $160,000 (Gatorline Properties)"},{"id":"sports","label":"Sports car fund","v":500000,"kind":"r","note":"Round-number target, not a Rockstar price"},{"id":"rich","label":"Rich as Buck","v":1000000,"kind":"v","note":"Family Savings goal, $1,000,000 saved (Gatorline Money)"},{"id":"hyper","label":"Hypercar fund","v":2500000,"kind":"r","note":"Round-number target, not a Rockstar price"},{"id":"stash","label":"Luxury stash","v":5000000,"kind":"r","note":"Round-number target. You cannot buy mansions in GTA 6"},{"id":"fleet","label":"Full fleet fund","v":10000000,"kind":"r","note":"Round-number target, not a Rockstar price"}];
  var CATS = { all: 'All', heist: 'Heists', biz: 'Businesses', side: 'Side Hustles', story: 'Story / One-Time' };
  var CASES = { low: 'Low end', mid: 'Midpoint', high: 'High end' };
  var SORTS = { hr: '$/Hour', run: 'Payout per Run', setup: 'Setup Cost', pay: 'Payback Time', diff: 'Difficulty' };
  var PNAMES = { 1: 'Solo', 2: '2-Player Crew', 4: '4-Player Crew' };

  var root = document.getElementById('pf-app');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };

  var DEF = { p: 1, mins: 180, goal: 'sports', custom: 750000, cat: 'all', ch: 0, sort: 'hr', pc: 'mid', eff: 100, over: {}, mine: null };
  var S = JSON.parse(JSON.stringify(DEF));
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') {
      Object.keys(DEF).forEach(function (k) { if (raw[k] !== undefined && raw[k] !== null) S[k] = raw[k]; });
      if (raw.mine === null) S.mine = null;
    }
  } catch (e) {}
  // sanitise
  S.p = [1, 2, 4].indexOf(+S.p) < 0 ? 1 : +S.p;
  S.mins = Math.min(360, Math.max(30, Math.round((+S.mins || 180) / 15) * 15));
  S.custom = Math.min(1e9, Math.max(1, Math.round(+S.custom || 750000)));
  if (!CATS[S.cat]) S.cat = 'all';
  if (!SORTS[S.sort]) S.sort = 'hr';
  if (!CASES[S.pc]) S.pc = 'mid';
  S.eff = [100, 85, 70].indexOf(+S.eff) < 0 ? 100 : +S.eff;
  S.ch = [0, 1, 2, 3, 4, 5].indexOf(+S.ch) < 0 ? 0 : +S.ch;
  if (!S.over || typeof S.over !== 'object') S.over = {};
  if (S.goal !== 'custom' && !GOALS.some(function (g) { return g.id === S.goal; })) S.goal = 'sports';

  var saveEl = $('pf-save'), lastPlan = '';
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); if (saveEl) saveEl.textContent = 'Saved on this device only.'; }
    catch (e) { if (saveEl) saveEl.textContent = 'Could not save here (private mode?).'; }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
  function money(n) {
    n = Math.round(n);
    if (n >= 1e7) return '$' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + 'M';
    return '$' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function short(n) { n = Math.round(n); if (n >= 1e6) return '$' + (n / 1e6).toFixed(2).replace(/0+$/, '').replace(/\.$/, '') + 'M'; if (n >= 1000) return '$' + (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K'; return '$' + n; }
  function full(n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dur(h) {
    var m = Math.round(h * 60);
    if (m < 1) return 'under 1 min';
    if (m < 60) return m + ' min';
    var hh = Math.floor(m / 60), mm = m % 60;
    if (hh >= 100) return hh + ' h';
    return hh + ' h' + (mm ? ' ' + mm + ' min' : '');
  }
  function sessLabel(m) { var h = Math.floor(m / 60), mm = m % 60; return (h ? h + ' h' : '') + (h && mm ? ' ' : '') + (mm ? mm + ' min' : ''); }

  function all() {
    var list = METHODS.slice();
    if (S.mine && S.mine.name) {
      list.push({ id: 'mine', cat: 'side', name: S.mine.name, unlock: 'Your call', un: 0, lo: S.mine.pay, hi: S.mine.pay, mins: S.mine.min, diff: 3, badge: 'u', src: [], crew: 'team', t2: 0.8, t4: 0.7, mine: true, note: 'Your own method. Edit it below.' });
    }
    return list;
  }
  function goalVal() {
    if (S.goal === 'custom') return S.custom;
    for (var i = 0; i < GOALS.length; i++) if (GOALS[i].id === S.goal) return GOALS[i].v;
    return 500000;
  }
  function goalLabel() {
    if (S.goal === 'custom') return 'Custom goal';
    for (var i = 0; i < GOALS.length; i++) if (GOALS[i].id === S.goal) return GOALS[i].label;
    return 'Goal';
  }

  function calc(m) {
    var o = S.over[m.id] || {};
    var pay = o.pay != null ? o.pay : (S.pc === 'low' ? m.lo : S.pc === 'high' ? m.hi : (m.lo + m.hi) / 2);
    var base = o.min != null ? o.min : m.mins;
    var setup = o.setup != null ? o.setup : (m.setup || 0);
    var P = m.crew === 'none' ? 1 : S.p;
    var f = m.crew === 'team' ? (P === 1 ? 1 : P === 2 ? m.t2 : m.t4) : 1;
    var t = base * f;
    var eff = S.eff / 100;
    var pot = pay * eff;
    var share = m.crew === 'team' ? pot / P : pot;
    var r = { m: m, P: P, pay: pay, pot: pot, share: share, t: t, setup: setup, edited: o.pay != null || o.min != null || o.setup != null, once: !!m.once };
    if (m.once) { r.hr = -1; r.crewHr = -1; return r; }
    var runsHr = t > 0 ? 60 / t : 0;
    r.hr = share * runsHr;
    r.crewHr = m.crew === 'team' ? pot * runsHr : r.hr * P;
    r.payback = setup > 0 && r.hr > 0 ? setup / r.hr : 0;
    return r;
  }
  function goalFor(r, G) {
    if (r.once) return { once: true, pct: Math.min(100, r.share / G * 100) };
    if (!(r.share > 0) || !(r.t > 0)) return { runs: Infinity, hours: Infinity };
    var runs = Math.ceil(G / r.share);
    return { runs: runs, hours: runs * r.t / 60 };
  }

  function visible() {
    return all().filter(function (m) {
      if (S.cat !== 'all' && m.cat !== S.cat) return false;
      if (S.ch && m.un > S.ch) return false;
      return true;
    });
  }
  function ranked() {
    var rows = visible().map(calc);
    rows.sort(function (a, b) {
      if (a.once !== b.once) return a.once ? 1 : -1;
      var c = 0;
      if (S.sort === 'hr') c = b.hr - a.hr;
      else if (S.sort === 'run') c = b.share - a.share;
      else if (S.sort === 'setup') c = a.setup - b.setup;
      else if (S.sort === 'pay') c = (a.once ? 1e12 : a.payback) - (b.once ? 1e12 : b.payback);
      else if (S.sort === 'diff') c = a.m.diff - b.m.diff;
      if (c === 0) c = b.hr - a.hr;
      return c;
    });
    return rows;
  }

  function badge(r) {
    var b = r.m.badge;
    if (r.edited || b === 'u') return '<span class="pf-b pf-b-you" title="Uses numbers you typed in">Your numbers</span>';
    if (b === 'v') return '<span class="pf-b pf-b-ok" title="Payout range reported by a named outlet and listed on Gatorline&rsquo;s Money or Banks pages. Not an official Rockstar number.">Verified Payout</span>';
    return '<span class="pf-b pf-b-est" title="Payout reported by outlets not yet on Gatorline&rsquo;s own pages, or a single-source figure. Treat as a rough guide.">Community Estimate</span>';
  }
  function dots(n) { var s = ''; for (var i = 1; i <= 5; i++) s += i <= n ? '\u25CF' : '\u25CB'; return '<span class="pf-dots" role="img" aria-label="Difficulty ' + n + ' of 5">' + s + '</span>'; }

  var tbody = $('pf-body');
  function render() {
    var G = goalVal();
    var rows = ranked();
    var maxHr = 0;
    rows.forEach(function (r) { if (r.hr > maxHr) maxHr = r.hr; });
    var html = '';
    rows.forEach(function (r, i) {
      var m = r.m, g = goalFor(r, G);
      var sess = r.once ? null : r.hr * S.mins / 60;
      var crewNote = '';
      if (S.p > 1) {
        if (m.crew === 'none') crewNote = '<small class="pf-sub">Solo only, crew does not help</small>';
        else if (m.crew === 'parallel') crewNote = '<small class="pf-sub">Each player earns their own. Crew total ' + money(r.crewHr) + '/h</small>';
        else if (!r.once) crewNote = '<small class="pf-sub">Your share. Crew total ' + money(r.crewHr) + '/h</small>';
      }
      var rank = r.once ? '\u2013' : (S.sort === 'hr' ? (i + 1) : '');
      html += '<tr data-id="' + esc(m.id) + '">' +
        '<td data-l="Rank" class="pf-rk">' + rank + '</td>' +
        '<th scope="row" data-l="Method"><span class="pf-nm">' + (m.mine ? esc(m.name) : m.name) + '</span><span class="pf-meta">' + badge(r) + '<span class="pf-un">' + esc(m.unlock) + '</span></span></th>' +
        '<td data-l="$/Hour" class="pf-n">' + (r.once ? '<b class="pf-once">One-time</b>' : '<b>' + money(r.hr) + '</b><span class="pf-bar" aria-hidden="true"><i style="width:' + (maxHr > 0 ? Math.max(3, r.hr / maxHr * 100) : 0).toFixed(1) + '%"></i></span>' + crewNote) + '</td>' +
        '<td data-l="Per run" class="pf-n"><b>' + money(r.share) + '</b><small class="pf-sub">' + (r.once ? 'once' : (m.lo === m.hi || r.edited ? 'about ' + Math.round(r.t) + ' min' : short(m.lo * S.eff / 100 / (m.crew === 'team' ? r.P : 1)) + ' to ' + short(m.hi * S.eff / 100 / (m.crew === 'team' ? r.P : 1)) + ' &middot; ' + Math.round(r.t) + ' min')) + '</small></td>' +
        '<td data-l="This session" class="pf-n">' + (r.once ? '\u2013' : '<b>' + money(sess) + '</b>') + '</td>' +
        '<td data-l="To reach goal" class="pf-n">' + (g.once ? '<b>' + Math.round(g.pct) + '%</b><small class="pf-sub">of your goal, one time</small>' : (g.runs === Infinity ? '\u2013' : '<b>' + g.runs.toLocaleString('en-US') + ' run' + (g.runs === 1 ? '' : 's') + '</b><small class="pf-sub">' + dur(g.hours) + '</small>')) + '</td>' +
        '<td data-l="Setup / payback" class="pf-n">' + (r.setup > 0 ? '<b>' + money(r.setup) + '</b><small class="pf-sub">' + (r.once ? '' : 'back in ' + dur(r.payback)) + '</small>' : '<b>$0</b><small class="pf-sub">pays back at once</small>') + '</td>' +
        '<td data-l="Difficulty">' + dots(m.diff) + '</td>' +
        '<td data-l="Edit" class="pf-edc"><button type="button" class="pf-mini" data-edit="' + esc(m.id) + '" aria-label="Edit numbers for ' + esc(String(m.name).replace(/&[a-z]+;/g, "'")) + '">Edit</button></td>' +
        '</tr>';
    });
    tbody.innerHTML = html;
    $('pf-empty').hidden = rows.length > 0;
    $('pf-biz').hidden = !(S.cat === 'biz');
    $('pf-table').hidden = rows.length === 0;
    $('pf-count').textContent = 'Showing ' + rows.length + ' of ' + all().length + ' methods';
    stats(rows, G);
    lastPlan = plan(rows, G);
  }

  function stats(rows, G) {
    var best = null;
    for (var i = 0; i < rows.length; i++) { if (!rows[i].once) { best = rows[i]; break; } }
    if (S.sort !== 'hr') { rows.forEach(function (r) { if (!r.once && (!best || r.hr > best.hr)) best = r; }); }
    var nm = $('pf-s-name'), hr = $('pf-s-hr'), tn = $('pf-s-tn'), gh = $('pf-s-goal'), gn = $('pf-s-gn'), tl = $('pf-s-tl'), hl = $('pf-s-hl');
    $('pf-s-gl').textContent = goalLabel() + ' (' + money(G) + ')';
    $('pf-s-sl').textContent = 'In ' + sessLabel(S.mins);
    if (!best) { nm.textContent = 'No repeatable method here'; hr.textContent = '\u2013'; tn.textContent = '\u2013'; gh.textContent = '\u2013'; gn.textContent = ''; $('pf-s-crew').textContent = ''; return; }
    var g = goalFor(best, G);
    nm.innerHTML = best.m.mine ? esc(best.m.name) : best.m.name;
    hr.textContent = money(best.hr);
    tn.textContent = money(best.hr * S.mins / 60);
    gh.textContent = dur(g.hours);
    gn.textContent = g.runs.toLocaleString('en-US') + ' runs with this method';
    $('pf-s-crew').textContent = S.p > 1 && best.m.crew !== 'none' ? 'Crew total ' + money(best.crewHr) + '/h, ' + money(best.crewHr * S.mins / 60) + ' this session' : (S.p > 1 ? 'Solo only: crew does not add money here' : 'Per hour, just you');
  }

  function plan(rows, G) {
    var rep = rows.filter(function (r) { return !r.once; });
    var best = rep[0];
    var L = [];
    L.push('GTA 6 session plan (Gatorline Profit/Hour Calculator)');
    L.push('Playstyle: ' + PNAMES[S.p] + ' | Session: ' + sessLabel(S.mins) + ' | Payout case: ' + CASES[S.pc] + ' | Efficiency: ' + S.eff + '%' + (S.ch ? ' | Chapter ' + S.ch + ' methods' : ''));
    L.push('Goal: ' + goalLabel() + ' ' + full(G));
    if (best) {
      var g = goalFor(best, G);
      L.push('');
      L.push('Best pick: ' + plain(best.m.name) + ' at about ' + full(best.hr) + '/hour' + (S.p > 1 && best.m.crew !== 'none' ? ' each (crew total ' + full(best.crewHr) + '/hour)' : ''));
      L.push('Projected this session: ' + full(best.hr * S.mins / 60) + (S.p > 1 && best.m.crew !== 'none' ? ' each' : ''));
      L.push('To hit the goal: ' + g.runs.toLocaleString('en-US') + ' runs, about ' + dur(g.hours) + ' (' + (g.hours * 60 / S.mins).toFixed(1) + ' sessions)');
      L.push('');
      L.push('Top methods for this setup:');
      rep.slice(0, 3).forEach(function (r, i) {
        var gg = goalFor(r, G);
        L.push((i + 1) + '. ' + plain(r.m.name) + ' (' + r.m.unlock + '): ' + full(r.hr) + '/hour, ' + full(r.share) + ' per run, goal in ' + gg.runs.toLocaleString('en-US') + ' runs / ' + dur(gg.hours));
      });
    } else {
      L.push('No repeatable method matches these filters.');
    }
    L.push('');
    L.push('Ranges come from named outlets and run times are estimates, not official Rockstar numbers.');
    L.push('https://gatorlinehq.com/profit-calculator.html');
    return L.join('\n');
  }
  function plain(s) { return String(s).replace(/&rsquo;/g, "'").replace(/&amp;/g, '&'); }

  // ---- controls ----
  function pills(groupId, attr, cur, cb) {
    var g = $(groupId); if (!g) return;
    function mark() {
      Array.prototype.forEach.call(g.querySelectorAll('button'), function (b) {
        var on = String(b.getAttribute(attr)) === String(cur());
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !g.contains(b)) return;
      cb(b.getAttribute(attr)); mark(); save(); render();
    });
    mark();
    g._mark = mark;
  }
  pills('pf-p', 'data-v', function () { return S.p; }, function (v) { S.p = +v; });
  pills('pf-pc', 'data-v', function () { return S.pc; }, function (v) { S.pc = v; });
  pills('pf-cat', 'data-v', function () { return S.cat; }, function (v) { S.cat = v; });
  pills('pf-sort', 'data-v', function () { return S.sort; }, function (v) { S.sort = v; });
  pills('pf-goal', 'data-v', function () { return S.goal; }, function (v) { S.goal = v; var c = $('pf-custom'); c.hidden = v !== 'custom'; syncGoalNote(); });

  var hrs = $('pf-hrs'), hrsV = $('pf-hrs-v');
  hrs.value = S.mins; hrsV.textContent = sessLabel(S.mins);
  hrs.addEventListener('input', function () { S.mins = +hrs.value; hrsV.textContent = sessLabel(S.mins); hrs.setAttribute('aria-valuetext', sessLabel(S.mins)); save(); render(); });
  hrs.setAttribute('aria-valuetext', sessLabel(S.mins));

  var eff = $('pf-eff'); eff.value = String(S.eff);
  eff.addEventListener('change', function () { S.eff = +eff.value; save(); render(); });
  var ch = $('pf-ch'); ch.value = String(S.ch);
  ch.addEventListener('change', function () { S.ch = +ch.value; save(); render(); });

  var cust = $('pf-custom'), custIn = $('pf-goal-in');
  cust.hidden = S.goal !== 'custom';
  custIn.value = S.custom;
  custIn.addEventListener('input', function () {
    var v = Math.round(num(custIn.value, 0));
    if (v >= 1) { S.custom = Math.min(1e9, v); save(); render(); syncGoalNote(); }
  });
  function syncGoalNote() {
    var n = $('pf-goal-note'), t = '';
    if (S.goal === 'custom') t = 'Your own target: ' + full(S.custom) + '.';
    else GOALS.forEach(function (g) { if (g.id === S.goal) t = g.label + ' ' + full(g.v) + ': ' + g.note + '.'; });
    n.textContent = t;
  }
  syncGoalNote();

  // ---- editor (override any method, or add one of your own) ----
  var edSel = $('pf-ed-m'), edPay = $('pf-ed-pay'), edMin = $('pf-ed-min'), edSetup = $('pf-ed-setup'), edName = $('pf-ed-name'), edNameWrap = $('pf-ed-namewrap'), edMsg = $('pf-ed-msg');
  function fillSelect() {
    var h = '<option value="mine">+ My own method</option>';
    METHODS.forEach(function (m) { h += '<option value="' + m.id + '">' + plain(m.name) + '</option>'; });
    edSel.innerHTML = h;
  }
  function loadEd(id) {
    var m = id === 'mine' ? null : METHODS.filter(function (x) { return x.id === id; })[0];
    edSel.value = id;
    edNameWrap.hidden = id !== 'mine';
    if (id === 'mine') {
      var mi = S.mine || { name: '', pay: 25000, min: 15, setup: 0 };
      edName.value = mi.name; edPay.value = mi.pay; edMin.value = mi.min; edSetup.value = S.over.mine && S.over.mine.setup != null ? S.over.mine.setup : (mi.setup || 0);
    } else {
      var o = S.over[id] || {};
      edPay.value = Math.round(o.pay != null ? o.pay : (m.lo + m.hi) / 2);
      edMin.value = o.min != null ? o.min : m.mins;
      edSetup.value = o.setup != null ? o.setup : 0;
    }
    edMin.disabled = !!(m && m.once); if (m && m.once) edMin.value = 0;
    edMsg.textContent = '';
  }
  fillSelect(); loadEd('mine'); if (!S.mine) { edName.value = ''; }
  edSel.addEventListener('change', function () { loadEd(edSel.value); });
  $('pf-ed-save').addEventListener('click', function () {
    var id = edSel.value, pay = Math.max(0, Math.round(num(edPay.value, 0))), mn = Math.max(1, num(edMin.value, 10)), su = Math.max(0, Math.round(num(edSetup.value, 0)));
    if (id === 'mine') {
      var nm = (edName.value || '').trim().slice(0, 60);
      if (!nm) { edMsg.textContent = 'Give your method a name first.'; edName.focus(); return; }
      S.mine = { name: nm, pay: pay, min: mn, setup: su };
      S.over.mine = { setup: su };
      edMsg.textContent = 'Added. It shows under Side Hustles.';
    } else {
      var m = METHODS.filter(function (x) { return x.id === id; })[0];
      var o = {}; if (m.once) { o.pay = pay; } else { o.pay = pay; o.min = mn; }
      if (su) o.setup = su;
      S.over[id] = o;
      edMsg.textContent = 'Saved. That row now uses your numbers.';
    }
    save(); render(); $('pf-ed-reset-wrap').hidden = false;
  });
  $('pf-ed-reset').addEventListener('click', function () {
    var id = edSel.value;
    if (id === 'mine') { S.mine = null; delete S.over.mine; edName.value = ''; edMsg.textContent = 'Your method was removed.'; }
    else { delete S.over[id]; edMsg.textContent = 'Back to the reported range for this method.'; loadEd(id); edMsg.textContent = 'Back to the reported range for this method.'; }
    save(); render();
  });
  tbody.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-edit]'); if (!b) return;
    loadEd(b.getAttribute('data-edit'));
    var d = $('pf-editor'); d.open = true;
    d.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    edPay.focus({ preventScroll: true });
  });

  // ---- reset, copy ----
  $('pf-reset').addEventListener('click', function () {
    S = JSON.parse(JSON.stringify(DEF));
    hrs.value = S.mins; hrsV.textContent = sessLabel(S.mins); eff.value = '100'; ch.value = '0'; custIn.value = S.custom; cust.hidden = true;
    ['pf-p', 'pf-pc', 'pf-cat', 'pf-sort', 'pf-goal'].forEach(function (id) { var g = $(id); if (g && g._mark) g._mark(); });
    syncGoalNote(); loadEd('mine'); edName.value = '';
    save(); render();
    $('pf-copy-msg').textContent = 'Calculator reset.';
  });
  var msgEl = $('pf-copy-msg');
  function done(ok) { msgEl.textContent = ok ? 'Session plan copied. Paste it into Discord, Notes or a message.' : 'Could not copy automatically. Select the plan below and copy it.'; if (!ok) showBox(); }
  function showBox() { var t = $('pf-plan'); t.hidden = false; t.value = lastPlan; t.focus(); t.select(); }
  $('pf-copy').addEventListener('click', function () {
    render();
    var text = lastPlan;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(text); });
    } else fallback(text);
  });
  function fallback(text) {
    var ta = $('pf-plan'); ta.hidden = false; ta.value = text; ta.focus(); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    if (ok) ta.hidden = true;
    msgEl.textContent = ok ? 'Session plan copied. Paste it into Discord, Notes or a message.' : 'Could not copy automatically. Select the plan below and copy it.';
  }

  save();
  render();
  root.classList.add('is-ready');
})();
