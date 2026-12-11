// Property & Business Payback Calculator (property-roi.html).
// Runs in your browser. Cash, weekly hours, playstyle and owned garages are saved on this device only under localStorage key gl-property-roi-v1.
// The page is a dashboard: a KPI/command bar, a ranked list and an inspector for whichever row you pick (S.sel; null follows the best next buy).
// Every price comes from Gatorline's Properties & garages and Mansion locations pages. Earn rates reuse the Profit/Hour Calculator's
// payout ranges (named outlets) with Gatorline's run-time and crew estimates, so payback times are planning estimates, not Rockstar numbers.
// GTA 6 has no buyable houses or businesses and no property pays income (VGC, LootMapped), so garages show $0/hr and "payback" means play time to earn the price.
(function () {
  'use strict';
  var KEY = 'gl-property-roi-v1';
  var root = document.getElementById('pr-app');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };

  // Garages for sale (Gatorline Properties & garages). cost = price in the Vice City Real Estate app. alt = other price an outlet printed.
  var GARAGES = [
    { id: 'mitchell', name: 'Mitchell Auto Center', area: 'Kelly County, east of Port Gellhorn', cost: 4000, note: 'Buy first' },
    { id: 'persistence', name: 'Persistence Road Garage', area: 'Belville, Leonard County', cost: 7600, alt: '$9,500', note: 'Cheap second spot' },
    { id: '7th', name: '7th Avenue Garage', area: 'Salton, east of VCIA', cost: 12000, note: 'Handy off the highway' },
    { id: 'storenbolt', name: 'Store n\u2019 Bolt', area: 'Northern Ambrosia', cost: 16800, note: 'Only if you play up north' },
    { id: 'wyatt', name: 'Wyatt Motors', area: 'Central Ambrosia', cost: 21600, alt: '$21,500', note: 'Pricier Ambrosia option' },
    { id: 'velarota', name: 'Vela Rota Drive Garage', area: 'Capri', cost: 24000, alt: '$30,000', note: 'Situational' },
    { id: 'bonita', name: 'Bonita Court Garage', area: 'Bay Harbor, Washington Island', cost: 34000, note: 'Situational' },
    { id: 'atlantic', name: 'Atlantic Court Garage', area: 'Ocean Beach, opposite the Y Hotel', cost: 40000, note: 'Only for Ocean Beach' }
  ];
  // Places that are not for sale (Gatorline Mansion locations). st: 2 = reported by 2+ guides, 1 = single source, 0 = disputed.
  var PLACES = [
    { id: 'p-node', name: 'Andrew Node\u2019s mansion', area: 'Starfish Island (south side)', tag: 'Raid, not for sale', st: 2 },
    { id: 'p-dante', name: 'Dante Fresh\u2019s mansion', area: 'Starfish Island (west)', tag: 'Raid, not for sale', st: 2 },
    { id: 'p-alvino', name: 'Starfish Island mansion (Burnished Alvino bike)', area: 'Starfish Island, exact mansion unconfirmed', tag: 'Raid, not for sale', st: 0 },
    { id: 'p-vespucci', name: 'Vespucci Mansion', area: 'Vespucci Island, off Neptune Circle', tag: 'Raid, not for sale', st: 2 },
    { id: 'p-villa', name: 'Vespucci Island villa garage', area: 'Vespucci Island', tag: 'Raid, not for sale', st: 2 },
    { id: 'p-cream', name: 'Cream villa by the cove', area: 'Capri (west)', tag: 'Raid, not for sale', st: 2 },
    { id: 'p-polilla', name: 'La Polilla Negra safehouse', area: 'Watson Bay (north)', tag: 'Raid, not for sale', st: 2 },
    { id: 'p-watson', name: 'Watson Bay Safehouse (illegal operation)', area: 'Watson Bay, just east of town', tag: 'Raid, not for sale', st: 1 },
    { id: 's-jason', name: 'Jason\u2019s house', area: 'Key Lento', tag: 'Free story home, Ch. 1', st: 1, free: true },
    { id: 's-starlet', name: 'Starlet Motel room', area: 'Kelly County', tag: 'Free story home, Ch. 2', st: 1, free: true },
    { id: 's-apt', name: 'Apartment 201', area: 'Bayside, Vice City', tag: 'Free story home, Ch. 3', st: 1, free: true },
    { id: 's-y', name: 'The Y Hotel, Room 701', area: 'Ocean Beach, Vice City', tag: 'Free story home, Ch. 4', st: 1, free: true },
    { id: 's-pent', name: 'Penthouse', area: 'Tequesta Retreat, Vice City', tag: 'Free story home, Ch. 5', st: 1, free: true }
  ];
  // Repeatable money methods (Gatorline Profit/Hour Calculator). lo/hi = reported payout, mins = estimated run time, crew/t2/t4 = crew model.
  var METHODS = [
    { id: 'vault-top', name: 'Top bank vaults (Lombank Downtown & Ocean Beach)', un: 4.5, lo: 135000, hi: 205000, mins: 30, crew: 'team', t2: 0.75, t4: 0.65 },
    { id: 'vault-all', name: 'Bank vaults (any of the 8)', un: 4.5, lo: 65000, hi: 205000, mins: 35, crew: 'team', t2: 0.75, t4: 0.65 },
    { id: 'bank-a', name: 'Small banks, top tier', un: 3, lo: 15000, hi: 45000, mins: 20, crew: 'team', t2: 0.8, t4: 0.7 },
    { id: 'bank-b', name: 'Small banks, mid tier', un: 3, lo: 10000, hi: 30000, mins: 18, crew: 'team', t2: 0.8, t4: 0.7 },
    { id: 'bank-c', name: 'Small banks, lower tier', un: 3, lo: 5000, hi: 20000, mins: 16, crew: 'team', t2: 0.8, t4: 0.7 },
    { id: 'bank-d', name: 'Small banks, entry tier', un: 3, lo: 5000, hi: 15000, mins: 15, crew: 'team', t2: 0.8, t4: 0.7 },
    { id: 'jewelry', name: 'Jewelry store smash-and-grabs', un: 3, lo: 10000, hi: 25000, mins: 8, crew: 'team', t2: 0.85, t4: 0.75 },
    { id: 'backdoor', name: 'Back-door store robberies (snap gun)', un: 3, lo: 6000, hi: 15000, mins: 10, crew: 'team', t2: 0.85, t4: 0.75 },
    { id: 'pilot', name: 'Pilot Pete\u2019s drop runs', un: 4, lo: 10000, hi: 20000, mins: 15, crew: 'team', t2: 0.85, t4: 0.75 },
    { id: 'randy', name: 'Steal flashy cars for Randy', un: 3, lo: 1000, hi: 20000, mins: 12, crew: 'parallel', t2: 1, t4: 1 },
    { id: 'moses', name: 'Sell untracked cars to Moses', un: 2, lo: 1000, hi: 5000, mins: 10, crew: 'parallel', t2: 1, t4: 1 },
    { id: 'derby', name: 'Demolition Derby (Ambrosia Raceway)', un: 1, lo: 3800, hi: 6300, mins: 9, crew: 'none', t2: 1, t4: 1 },
    { id: 'robbers', name: 'Rob the robbers', un: 1, lo: 1000, hi: 15000, mins: 12, crew: 'team', t2: 0.8, t4: 0.7 }
  ];
  var UNLOCK = { 'vault-top': 'End of Ch. 4', 'vault-all': 'End of Ch. 4', 'derby': 'When available', 'robbers': 'Any time' };
  var CATS = { all: 'All', passive: 'Passive', active: 'Active', homes: 'Mansions & Safehouses', afford: 'Affordable Now' };
  var STYLES = { solo: 'Solo', crew: 'Co-op / Crew', passive: 'Passive Only' };
  var TOTAL = GARAGES.reduce(function (a, g) { return a + g.cost; }, 0);

  var DEF = { cash: 10000, hrs: 8, style: 'solo', cat: 'all', ch: 4, eff: 100, gold: false, owned: {}, sel: null };
  var S = JSON.parse(JSON.stringify(DEF));
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') Object.keys(DEF).forEach(function (k) { if (raw[k] !== undefined && raw[k] !== null) S[k] = raw[k]; });
  } catch (e) {}
  S.cash = Math.min(1e9, Math.max(0, Math.round(+S.cash || 0)));
  S.hrs = Math.min(60, Math.max(1, Math.round(+S.hrs || 8)));
  if (!STYLES[S.style]) S.style = 'solo';
  if (!CATS[S.cat]) S.cat = 'all';
  S.ch = [2, 3, 4, 5].indexOf(+S.ch) < 0 ? 4 : +S.ch;
  S.eff = [100, 85, 70].indexOf(+S.eff) < 0 ? 100 : +S.eff;
  S.gold = !!S.gold;
  if (!S.owned || typeof S.owned !== 'object') S.owned = {};
  if (typeof S.sel !== 'string') S.sel = null;

  var saveEl = $('pr-save');
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); if (saveEl) saveEl.textContent = 'Saved on this device only.'; }
    catch (e) { if (saveEl) saveEl.textContent = 'Could not save here (private mode?).'; }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function full(n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function money(n) {
    n = Math.round(n);
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2).replace(/0+$/, '').replace(/\.$/, '') + 'M';
    if (n >= 10000) return '$' + Math.round(n / 1000) + 'K';
    return full(n);
  }
  function dur(h) {
    var m = Math.round(h * 60);
    if (m < 1) return 'under 1 min';
    if (m < 60) return m + ' min';
    var hh = Math.floor(m / 60), mm = m % 60;
    if (hh >= 100) return hh + ' h';
    return hh + ' h' + (mm && hh < 10 ? ' ' + mm + ' min' : '');
  }
  function days(h) {
    var d = h / (S.hrs / 7);
    if (d < 1) return 'under a day';
    if (d < 14) { var r = d < 3 ? Math.round(d * 2) / 2 : Math.round(d); return '~' + r + (r === 1 ? ' day' : ' days'); }
    var w = Math.round(d / 7 * 2) / 2;
    return '~' + w + ' weeks';
  }

  // Earn rate: the same maths as the Profit/Hour Calculator (your share per hour at the midpoint payout).
  function calc(m) {
    var P = S.style === 'crew' ? 2 : 1;
    var pay = (m.lo + m.hi) / 2;
    var Pm = m.crew === 'none' ? 1 : P;
    var f = m.crew === 'team' ? (Pm === 1 ? 1 : m.t2) : 1;
    var t = m.mins * f;
    var pot = pay * S.eff / 100;
    var share = m.crew === 'team' ? pot / Pm : pot;
    return { m: m, hr: S.style === 'passive' ? 0 : (t > 0 ? share * 60 / t : 0), hr0: t > 0 ? share * 60 / t : 0 };
  }
  function methods() {
    return METHODS.filter(function (m) { return m.un <= S.ch + (S.ch >= 5 ? 0.5 : 0); }).map(calc).sort(function (a, b) { return b.hr0 - a.hr0; });
  }
  function price(g) { return S.gold ? Math.round(g.cost * 0.8) : g.cost; }

  var CARD = null, SUMMARY = '';
  var mqDesk = window.matchMedia ? window.matchMedia('(min-width:960px)') : { matches: true };
  function setText(id, t) { var el = $(id); if (el) el.textContent = t; }
  function cashShort(n) { return n >= 1e6 ? money(n) : full(n); }
  function row(l, v, cls) { return '<div><dt>' + l + '</dt><dd' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</dd></div>'; }

  function render() {
    var ms = methods();
    var best = ms[0];
    var rate = S.style === 'passive' ? 0 : (best ? best.hr0 : 0);
    var maxHr = best ? best.hr0 : 1;
    var cash = S.cash;
    var gs = GARAGES.map(function (g, i) { return { g: g, order: i + 1, cost: price(g), own: !!S.owned[g.id] }; });
    var todo = gs.filter(function (x) { return !x.own; });
    var left = todo.reduce(function (a, x) { return a + x.cost; }, 0);
    var next = todo[0];
    var ownN = gs.length - todo.length;

    function hoursFor(c) { var need = Math.max(0, c - cash); return need === 0 ? 0 : (rate > 0 ? need / rate : Infinity); }
    function pbText(c) { var h = hoursFor(c); return cash >= c ? 'Affordable' : (h === Infinity ? 'No payback' : dur(h)); }
    function pbSub(c) { var h = hoursFor(c); return cash >= c ? 'Your cash covers it now' : (h === Infinity ? 'No passive income exists' : days(h) + ' at ' + S.hrs + ' h/week'); }

    // ---- command bar (KPIs)
    var nextPay = next ? pbText(next.cost) : 'Done';
    setText('pr-k-name', next ? next.g.name : 'All 8 garages owned');
    setText('pr-k-area', next ? next.g.area + ' \u00b7 Buy order #' + next.order + ' of 8' : 'Little Boxes trophy should unlock');
    setText('pr-k-pay', nextPay);
    setText('pr-k-pays', next ? pbSub(next.cost) : 'Nothing else is for sale');
    $('pr-k-pay').className = next && cash >= next.cost ? 'is-ok' : '';
    setText('pr-k-rate', (rate > 0 ? money(rate) : '$0') + '/hr');
    setText('pr-k-rates', rate > 0 && best ? best.m.name : (S.style === 'passive' ? 'Passive only: no property pays income' : 'No method unlocked yet'));
    setText('pr-k-cash', cashShort(cash));
    setText('pr-k-cashs', S.hrs + ' h/week \u00b7 ' + STYLES[S.style] + (S.gold ? ' \u00b7 Gold' : ''));
    $('pr-k-name').title = $('pr-k-name').textContent;
    $('pr-k-name').classList.toggle('is-long', $('pr-k-name').textContent.length > 19);
    $('pr-k-rates').title = $('pr-k-rates').textContent;

    // ---- selection (null follows the best next buy)
    var selId = S.sel;
    var valid = function (id) {
      return GARAGES.some(function (g) { return g.id === id; }) || PLACES.some(function (p) { return p.id === id; }) || ms.some(function (r) { return r.m.id === id; });
    };
    if (!selId || !valid(selId)) selId = next ? next.g.id : (best ? best.m.id : GARAGES[0].id);

    // ---- rows
    var rows = gs.map(function (x) { return { k: 'g', x: x, aff: !x.own && cash >= x.cost, own: x.own }; });
    var mrows = ms.map(function (r, i) { return { k: 'm', r: r, rank: i + 1 }; });
    var prows = PLACES.map(function (p) { return { k: 'p', p: p }; });
    var counts = { all: gs.length + mrows.length + prows.length, passive: 0, active: mrows.length, homes: prows.length, afford: gs.filter(function (x) { return !x.own && cash >= x.cost; }).length };
    var out = [];
    var gUn = rows.filter(function (r) { return !r.own; }), gOwn = rows.filter(function (r) { return r.own; });
    if (S.cat === 'all') out = gUn.concat(mrows, prows, gOwn);
    else if (S.cat === 'active') out = mrows;
    else if (S.cat === 'homes') out = prows;
    else if (S.cat === 'afford') out = gUn.filter(function (r) { return r.aff; });

    var html = '';
    var rank = 0;
    out.forEach(function (o) {
      if (o.k === 'g') {
        var x = o.x, g = x.g, hh = hoursFor(x.cost);
        var pb, ps;
        if (x.own) { pb = 'Owned'; ps = 'in your garage list'; }
        else if (o.aff) { pb = 'Affordable'; ps = 'cash covers it'; }
        else if (hh === Infinity) { pb = 'No payback'; ps = 'no income'; }
        else { pb = dur(hh); ps = days(hh); }
        var pct = Math.min(100, x.cost > 0 ? cash / x.cost * 100 : 100);
        html += '<li class="pr-row' + (x.own ? ' is-own' : '') + (o.aff ? ' is-aff' : '') + (g.id === selId ? ' is-sel' : '') + '" data-id="' + g.id + '">' +
          '<span class="pr-rk">' + x.order + '</span>' +
          '<div class="pr-nm"><h3><button type="button" class="pr-pick" data-pick="' + g.id + '"' + (g.id === selId ? ' aria-current="true"' : '') + ' aria-label="Inspect ' + esc(g.name) + '">' + esc(g.name) + '</button></h3><p><span class="pr-ar">' + esc(g.area) + '</span><span class="pr-tg">' + esc(g.note) + (g.alt ? ' \u00b7 price differs by outlet' : '') + '</span></p></div>' +
          '<dl class="pr-st"><div><dt>Cost</dt><dd>' + full(x.cost) + '</dd></div><div><dt>Net/hr</dt><dd class="pr-z">$0</dd><small>garage income</small></div><div><dt>Payback</dt><dd class="' + (o.aff ? 'is-ok' : '') + '">' + esc(pb) + '</dd><small>' + esc(ps) + '</small></div></dl>' +
          '<div class="pr-pg" role="img" aria-label="' + Math.round(pct) + ' percent of the price in cash"><span class="pr-bar"><i style="width:' + pct.toFixed(1) + '%"></i></span></div>' +
          '<button type="button" class="pr-own" data-own="' + g.id + '" aria-pressed="' + x.own + '" aria-label="' + (x.own ? 'Unmark ' : 'Mark ') + esc(g.name) + ' as owned">' + (x.own ? 'Owned \u2713' : 'Own') + '</button></li>';
      } else if (o.k === 'm') {
        var r = o.r; rank++;
        var hf = left === 0 ? 0 : (S.style === 'passive' ? Infinity : Math.max(0, left - cash) / r.hr0);
        var w = maxHr > 0 ? Math.max(3, r.hr0 / maxHr * 100) : 0;
        html += '<li class="pr-row pr-m' + (r.m.id === selId ? ' is-sel' : '') + '" data-id="' + r.m.id + '">' +
          '<span class="pr-rk">' + rank + '</span>' +
          '<div class="pr-nm"><h3><button type="button" class="pr-pick" data-pick="' + r.m.id + '"' + (r.m.id === selId ? ' aria-current="true"' : '') + ' aria-label="Inspect ' + esc(r.m.name) + '">' + esc(r.m.name) + '</button></h3><p><span class="pr-ar">' + esc(UNLOCK[r.m.id] || ('Ch. ' + Math.floor(r.m.un))) + '</span><span class="pr-tg">How you earn the cash</span></p></div>' +
          '<dl class="pr-st"><div><dt>Cost</dt><dd>$0</dd><small>no setup</small></div><div><dt>Net/hr</dt><dd class="' + (S.style === 'passive' ? 'pr-z' : 'is-gold') + '">' + (S.style === 'passive' ? '$0' : money(r.hr0)) + '</dd><small>' + (S.style === 'passive' ? 'Passive Only' : 'your share') + '</small></div>' +
          '<div><dt>Payback</dt><dd>' + (left === 0 ? 'Set done' : (hf === Infinity ? 'No payback' : dur(hf))) + '</dd><small>' + (left === 0 ? '' : 'all garages left') + '</small></div></dl>' +
          '<div class="pr-pg" role="img" aria-label="' + (S.style === 'passive' ? 0 : Math.round(r.hr0 / maxHr * 100)) + ' percent of the best earn rate"><span class="pr-bar"><i style="width:' + (S.style === 'passive' ? 0 : w.toFixed(1)) + '%"></i></span></div><span class="pr-own-sp"></span></li>';
      } else {
        var p = o.p;
        var stl = p.st === 2 ? 'Reported by 2+ guides' : (p.st === 1 ? 'Single source' : 'Disputed');
        html += '<li class="pr-row pr-p' + (p.id === selId ? ' is-sel' : '') + '" data-id="' + p.id + '">' +
          '<span class="pr-rk">\u2013</span>' +
          '<div class="pr-nm"><h3><button type="button" class="pr-pick" data-pick="' + p.id + '"' + (p.id === selId ? ' aria-current="true"' : '') + ' aria-label="Inspect ' + esc(p.name) + '">' + esc(p.name) + '</button></h3><p><span class="pr-ar">' + esc(p.area) + '</span><span class="pr-tg">' + esc(stl) + '</span></p></div>' +
          '<dl class="pr-st"><div><dt>Cost</dt><dd class="' + (p.free ? 'is-ok' : 'pr-z') + '">' + (p.free ? 'Free' : 'Not for sale') + '</dd><small>' + esc(p.tag) + '</small></div><div><dt>Net/hr</dt><dd class="pr-z">$0</dd><small>no income</small></div><div><dt>Payback</dt><dd class="pr-z">\u2013</dd><small>' + (p.free ? 'comes with the story' : 'nothing to buy') + '</small></div></dl>' +
          '<span class="pr-own-sp"></span></li>';
      }
    });
    $('pr-list').innerHTML = html;
    var empty = $('pr-empty');
    empty.hidden = out.length > 0;
    if (!out.length) {
      empty.innerHTML = S.cat === 'passive'
        ? '<b>No passive income in GTA 6.</b> Video Games Chronicle and LootMapped report you cannot buy houses or businesses and no property pays income. Garages are a convenience, so check <a href="#" data-cat="active">Active</a> for how to earn the cash.'
        : (S.cat === 'afford' ? '<b>Nothing affordable yet.</b> The cheapest garage is ' + (next ? esc(next.g.name) + ' at ' + full(next.cost) : 'owned') + '. Raise your cash above or see <a href="#" data-cat="active">Active</a> methods.' : 'Nothing to show.');
    }
    $('pr-cols').hidden = !out.length;
    $('pr-list').hidden = !out.length;
    Array.prototype.forEach.call(document.querySelectorAll('#pr-cats button'), function (btn) {
      var v = btn.getAttribute('data-v');
      btn.setAttribute('aria-pressed', v === S.cat ? 'true' : 'false');
      btn.classList.toggle('on', v === S.cat);
      var sm = btn.querySelector('small'); if (sm) sm.textContent = counts[v];
    });
    $('pr-count').textContent = out.length + (out.length === 1 ? ' result' : ' results') + ' \u00b7 ' + ownN + '/8 garages owned';

    // ---- inspector (the picked row): breakdown, payback math, verdict, trophy progress, source notes
    var ins = '', kick, tag, nm, sub, tiles, math, vTitle, vText, vCls = '', vBtn = '', notes = [];
    var gx = null;
    gs.forEach(function (x) { if (x.g.id === selId) gx = x; });
    var mr = null, mrank = 0;
    ms.forEach(function (r, i) { if (r.m.id === selId) { mr = r; mrank = i + 1; } });
    var pl = null;
    PLACES.forEach(function (p) { if (p.id === selId) pl = p; });
    var tile = function (l, v, s, cls) { return '<div><dt>' + l + '</dt><dd' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</dd><small>' + s + '</small></div>'; };
    if (gx) {
      var g1 = gx.g, h1 = hoursFor(gx.cost), aff1 = cash >= gx.cost;
      kick = gx.g.id === (next && next.g.id) ? 'Best next buy' : 'Garage';
      tag = 'Buy order #' + gx.order + ' of 8';
      nm = g1.name; sub = g1.area + ' \u00b7 ' + g1.note;
      tiles = tile('Payback', esc(gx.own ? 'Owned' : pbText(gx.cost)), esc(gx.own ? 'in your garage list' : pbSub(gx.cost)), aff1 || gx.own ? 'is-ok' : '') +
        tile('Est. $/hr', rate > 0 ? money(rate) : '$0', rate > 0 ? 'your earn rate' : 'passive only') +
        tile('Cost', full(gx.cost), g1.alt ? 'outlets differ: ' + esc(g1.alt) : (S.gold ? '20% off applied' : 'garage pays $0/hr'));
      math = row('Price' + (S.gold ? ' (20% off)' : ''), full(gx.cost)) + row('Your cash', full(cash)) +
        row('Still to earn', full(Math.max(0, gx.cost - cash))) +
        row('Earn rate', rate > 0 && best ? money(rate) + '/hr' : '$0/hr') +
        row('Play time needed', gx.own ? 'Owned' : (aff1 ? 'None' : (h1 === Infinity ? 'No payback' : dur(h1)))) +
        row('At ' + S.hrs + ' h/week', gx.own ? '\u2013' : (aff1 ? 'Now' : (h1 === Infinity ? '\u2013' : days(h1)))) +
        row(aff1 && !gx.own ? 'Cash left after buying' : 'Cash funded', aff1 && !gx.own ? full(cash - gx.cost) : Math.round(Math.min(100, gx.cost > 0 ? cash / gx.cost * 100 : 100)) + '%');
      if (gx.own) { vTitle = 'Owned'; vText = 'You marked this garage as owned. Unmark it to plan it again.'; vCls = 'is-ok'; }
      else if (aff1) {
        vTitle = 'Buy now'; vCls = 'is-ok';
        vText = 'Your cash covers ' + full(gx.cost) + ' with ' + full(cash - gx.cost) + ' to spare.' + (next && next.g.id !== g1.id ? ' Gatorline\u2019s buy order puts ' + next.g.name + ' first.' : '');
      } else if (h1 === Infinity) { vTitle = 'No payback'; vText = 'Passive Only earns $0/hr, and no GTA 6 property pays income, so there is no timeline.'; vCls = 'is-na'; }
      else { vTitle = 'Save up'; vText = 'Earn ' + full(gx.cost - cash) + ' more first: about ' + dur(h1) + ' of play (' + days(h1) + ' at ' + S.hrs + ' h/week).'; }
      vBtn = '<button type="button" class="pr-own pr-own-b" data-own="' + g1.id + '" aria-pressed="' + gx.own + '">' + (gx.own ? 'Owned \u2713' : 'Mark owned') + '</button>';
      notes.push('Garages only store cars. No GTA 6 property pays income (Video Games Chronicle, LootMapped), so payback is play time to earn the price.');
      notes.push(g1.alt ? 'Outlets disagree on this price: one printed ' + g1.alt + '. Check the Vice City Real Estate app.' : 'Price follows Gatorline\u2019s Properties & garages page; check the in-game app before you buy.');
      if (S.gold) notes.push('BuckMe Gold 20% off is reported by Family Savings and GTA6.house.');
    } else if (mr) {
      var m1 = mr.m, hf1 = left === 0 ? 0 : (S.style === 'passive' ? Infinity : Math.max(0, left - cash) / mr.hr0);
      var Pm = S.style === 'crew' && m1.crew !== 'none' ? 2 : 1;
      var f1 = m1.crew === 'team' ? (Pm === 1 ? 1 : m1.t2) : 1;
      var runMin = m1.mins * f1, mid = (m1.lo + m1.hi) / 2, potm = mid * S.eff / 100;
      kick = 'Money method'; tag = mrank === 1 ? 'Best earner' : '#' + mrank + ' by $/hr';
      nm = m1.name; sub = (UNLOCK[m1.id] || ('Ch. ' + Math.floor(m1.un))) + ' \u00b7 How you earn the cash';
      tiles = tile('Net/hr', S.style === 'passive' ? '$0' : money(mr.hr0), S.style === 'passive' ? 'Passive Only' : 'your share', S.style === 'passive' ? '' : 'is-ok') +
        tile('Payout', money(m1.lo) + '\u2013' + money(m1.hi), 'reported range') +
        tile('Run time', Math.round(runMin) + ' min', 'Gatorline estimate');
      math = row('Midpoint payout', full(mid)) + row('Efficiency', S.eff + '%') + row('Pot after efficiency', full(potm)) +
        row('Your share per run', full(m1.crew === 'team' ? potm / Pm : potm)) + row('Run time', Math.round(runMin) + ' min' + (Pm === 2 && m1.crew === 'team' ? ' (2-player)' : '')) +
        row('Net/hr', S.style === 'passive' ? '$0' : money(mr.hr0) + '/hr') +
        row('All garages left', left === 0 ? 'Set done' : (hf1 === Infinity ? 'No payback' : dur(hf1)));
      vTitle = mrank === 1 ? 'Best earner' : '#' + mrank + ' earner'; vCls = mrank === 1 ? 'is-ok' : '';
      vText = left === 0 ? 'Every garage is owned, so there is nothing left to fund.' : (S.style === 'passive' ? 'Passive Only earns $0/hr, so there is no timeline.' : 'At this pace the ' + full(left) + ' of garages still to buy takes ' + dur(hf1) + ' of play' + (cash > 0 ? ' after your cash' : '') + '.');
      notes.push('Payouts come from named outlets listed on the Profit/Hour Calculator and Money pages.');
      notes.push('Run time and crew speed-ups are Gatorline planning estimates, not Rockstar numbers.');
    } else if (pl) {
      var stl2 = pl.st === 2 ? 'Reported by 2+ guides' : (pl.st === 1 ? 'Single source' : 'Disputed');
      kick = pl.free ? 'Free story home' : 'Raid, not for sale'; tag = stl2;
      nm = pl.name; sub = pl.area + ' \u00b7 ' + pl.tag;
      tiles = tile('Cost', pl.free ? 'Free' : 'Not for sale', esc(pl.tag), pl.free ? 'is-ok' : '') + tile('Net/hr', '$0', 'no income') + tile('Payback', '\u2013', pl.free ? 'comes with the story' : 'nothing to buy');
      math = row('Price', pl.free ? 'Free' : 'Not for sale') + row('Net/hr', '$0') + row('Reports', stl2) + row('Where', esc(pl.area));
      vTitle = pl.free ? 'Free' : 'Not for sale'; vCls = pl.free ? 'is-ok' : 'is-na';
      vText = pl.free ? 'This home comes with the story, so there is nothing to pay back.' : 'GTA 6 has no buyable houses or mansions. This spot is listed for raids and exploring, not for sale.';
      vBtn = '<a class="pr-own pr-own-b pr-lnk" href="mansion-locations.html">Mansion locations</a>';
      notes.push('Location comes from Gatorline\u2019s Mansion locations page; the status label shows how many guides report it' + (pl.st === 0 ? ' (this one is disputed).' : '.'));
      notes.push('You cannot buy houses or businesses in GTA 6 (Video Games Chronicle, LootMapped).');
    }
    var setLine = left === 0 ? 'done' : full(left) + ' to go';
    var lh = hoursFor(left);
    var setMsg = left > 0 ? (cash >= left ? 'Your cash covers every garage left.' : (lh === Infinity ? 'No income in Passive Only, so no timeline.' : 'Earn the rest in ' + dur(lh) + ' of play (' + days(lh) + ')')) : 'Every garage is owned.';
    ins = '<div class="pr-i-h"><div class="pr-i-top"><p class="pr-kick">' + esc(kick) + '</p><span class="pr-ord">' + esc(tag) + '</span></div>' +
      '<h2 class="pr-bn">' + esc(nm) + '</h2><p class="pr-bs">' + esc(sub) + '</p><dl class="pr-bt">' + tiles + '</dl></div>' +
      '<div class="pr-i-s"><h3 class="pr-k">Payback math</h3><dl class="pr-mx">' + math + '</dl></div>' +
      '<div class="pr-i-s pr-vd ' + vCls + '"><h3 class="pr-k">Buy now or save up</h3><div class="pr-v"><div><p class="pr-v1">' + esc(vTitle) + '</p><p class="pr-v2">' + esc(vText) + '</p></div>' + vBtn + '</div></div>' +
      '<div class="pr-i-s"><div class="pr-set1"><h3 class="pr-k">Little Boxes trophy</h3><span><b>' + ownN + ' / 8</b> garages \u00b7 ' + setLine + '</span></div>' +
      '<div class="pr-bar" role="img" aria-label="' + ownN + ' of 8 garages owned"><i style="width:' + (ownN / 8 * 100) + '%"></i></div><p class="pr-set2">' + esc(setMsg) + '</p></div>' +
      '<div class="pr-i-s pr-i-src"><h3 class="pr-k">Source notes</h3><ul class="pr-sn">' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
      '<a class="pr-srcl" href="#pr-more" data-more>All prices &amp; sources</a></div>';
    var insEl = $('pr-insp');
    if (insEl.getAttribute('data-sig') !== ins) { insEl.innerHTML = ins; insEl.setAttribute('data-sig', ins); }

    // ---- controls
    var cin = $('pr-cash'); if (document.activeElement !== cin) cin.value = cash.toLocaleString('en-US');
    $('pr-cash-r').value = Math.min(cash, +$('pr-cash-r').max);
    $('pr-hrs').value = S.hrs; $('pr-hrs-o').textContent = S.hrs + ' h';
    Array.prototype.forEach.call(document.querySelectorAll('#pr-style button'), function (btn) { btn.setAttribute('aria-pressed', btn.getAttribute('data-v') === S.style ? 'true' : 'false'); });
    $('pr-ch').value = S.ch; $('pr-eff').value = S.eff; $('pr-gold').checked = S.gold;
    // ---- share card data (js/share-card.js)
    CARD = {
      cash: full(cash), hours: S.hrs, style: STYLES[S.style] + (S.gold ? ' + Gold' : ''), rate: rate > 0 ? money(rate) : '$0',
      owned: ownN, total: gs.length,
      next: next ? { name: next.g.name, area: next.g.area, note: next.g.note, cost: full(next.cost), payback: pbText(next.cost) } : null,
      items: todo.slice(0, 5).map(function (x, i) {
        return { rank: x.order, name: x.g.name, sub: x.g.area, cost: full(x.cost), payback: pbText(x.cost), pct: x.cost > 0 ? Math.min(1, cash / x.cost) : 1, hl: i === 0 };
      })
    };
    SUMMARY = 'Gatorline Property Payback: ' + full(cash) + ' cash, ' + S.hrs + ' h/week, ' + STYLES[S.style] + (S.gold ? ' + BuckMe Gold' : '') + '. ' +
      (next ? 'Best next buy: ' + next.g.name + ' (' + full(next.cost) + '), payback ' + pbText(next.cost) + '. ' : 'All 8 garages owned. ') +
      'Earn rate ' + (rate > 0 ? money(rate) : '$0') + '/hr (planning estimate). Little Boxes: ' + ownN + '/8 garages' + (left > 0 ? ', ' + full(left) + ' to go' : '') + '. https://gatorlinehq.com/property-roi.html';
    $('pr-note').textContent = S.style === 'passive'
      ? 'Passive Only: no GTA 6 property or business pays income, so every payback reads $0/hr.'
      : 'Payback = play time to earn the price at ' + (best ? money(best.hr0) : '$0') + '/hr (' + STYLES[S.style] + ', Ch. ' + Math.min(S.ch, 5) + (S.ch >= 5 ? '+' : '') + ' methods). Planning estimate, not a Rockstar number.';
  }

  // ---- events
  function parseCash(v) { v = String(v).replace(/[^0-9]/g, ''); return Math.min(1e9, v === '' ? 0 : parseInt(v, 10)); }
  var cin = $('pr-cash');
  cin.addEventListener('input', function () { S.cash = parseCash(cin.value); save(); render(); });
  cin.addEventListener('blur', function () { cin.value = S.cash.toLocaleString('en-US'); });
  cin.addEventListener('focus', function () { try { cin.select(); } catch (e) {} });
  $('pr-cash-r').addEventListener('input', function (e) { S.cash = +e.target.value; cin.value = S.cash.toLocaleString('en-US'); save(); render(); });
  $('pr-hrs').addEventListener('input', function (e) { S.hrs = +e.target.value; save(); render(); });
  $('pr-style').addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b) return; S.style = b.getAttribute('data-v'); save(); render(); });
  $('pr-cats').addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b) return; S.cat = b.getAttribute('data-v'); save(); render(); });
  $('pr-ch').addEventListener('change', function (e) { S.ch = +e.target.value; save(); render(); });
  $('pr-eff').addEventListener('change', function (e) { S.eff = +e.target.value; save(); render(); });
  $('pr-gold').addEventListener('change', function (e) { S.gold = e.target.checked; save(); render(); });
  $('pr-reset').addEventListener('click', function () { S = JSON.parse(JSON.stringify(DEF)); save(); render(); flash('pr-reset', 'Reset \u2713', 'Planner reset to defaults.'); });
  var flashT = {};
  function flash(id, label, msg) {
    var b = $(id), lab = b && (b.querySelector('span') || b);
    if (!lab) return;
    if (!flashT[id]) flashT[id] = lab.textContent;
    lab.textContent = label; setText('pr-msg', msg || label);
    clearTimeout(flashT[id + 't']);
    flashT[id + 't'] = setTimeout(function () { lab.textContent = flashT[id]; delete flashT[id]; setText('pr-msg', ''); }, 1600);
  }
  $('pr-copy').addEventListener('click', function () {
    var txt = SUMMARY, done = function (ok) { flash('pr-copy', ok ? 'Copied \u2713' : 'Copy failed', ok ? 'Summary copied to clipboard.' : 'Could not copy the summary.'); };
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, fallback); else fallback();
  });
  function refocus(sel) { var el = root.querySelector(sel); if (el && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) {} } }
  root.addEventListener('click', function (e) {
    var o = e.target.closest('[data-own]');
    if (o) { var id = o.getAttribute('data-own'); if (S.owned[id]) delete S.owned[id]; else S.owned[id] = true; save(); render(); refocus('[data-own="' + id + '"]'); return; }
    var pk = e.target.closest('[data-pick]');
    if (pk) {
      S.sel = pk.getAttribute('data-pick'); save(); render(); refocus('[data-pick="' + S.sel + '"]');
      if (!mqDesk.matches) { var t = $('pr-insp'); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'start', behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
      return;
    }
    var mo = e.target.closest('a[data-more]');
    if (mo) { var d = $('pr-more'); if (d) d.open = true; return; }
    var c = e.target.closest('a[data-cat]');
    if (c) { e.preventDefault(); S.cat = c.getAttribute('data-cat'); save(); render(); }
  });
  // the Adjust panel sits open on desktop (three equal cells) and folds away on mobile
  var adj = $('pr-adj');
  function syncAdj() { if (adj && mqDesk.matches) adj.open = true; }
  syncAdj();
  if (mqDesk.addEventListener) mqDesk.addEventListener('change', syncAdj);
  render();
  if (window.GLShareCard && $('pr-card')) GLShareCard.attach('pr-card', function () { return GLShareCard.renderPropertyCard(CARD); }, 'gatorline-property-payback');
})();
