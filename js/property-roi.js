// Property & Business Payback Calculator (property-roi.html).
// Runs in your browser. Cash, weekly hours, playstyle and owned garages are saved on this device only under localStorage key gl-property-roi-v1.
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

  var DEF = { cash: 10000, hrs: 8, style: 'solo', cat: 'all', ch: 4, eff: 100, gold: false, owned: {} };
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

  var CARD = null;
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

    function hoursFor(c) { var need = Math.max(0, c - cash); return need === 0 ? 0 : (rate > 0 ? need / rate : Infinity); }

    // ---- best next buy
    var b = $('pr-best');
    if (!next) {
      b.innerHTML = '<p class="pr-kick">Best next buy</p><h2 class="pr-bn">All 8 garages owned</h2><p class="pr-bs">That is every garage for sale, so the Little Boxes trophy should unlock. Nothing else in GTA 6 is for sale.</p>';
    } else {
      var h = hoursFor(next.cost), aff = cash >= next.cost;
      var ptxt = aff ? 'Affordable' : (h === Infinity ? 'No payback' : dur(h));
      var psub = aff ? 'Your cash covers it now' : (h === Infinity ? 'No passive income exists' : days(h) + ' at ' + S.hrs + ' h/week');
      var after = todo[1];
      b.innerHTML =
        '<div class="pr-b1"><p class="pr-kick">Best next buy</p><span class="pr-ord">Buy order #' + next.order + ' of 8</span></div>' +
        '<h2 class="pr-bn">' + esc(next.g.name) + '</h2>' +
        '<p class="pr-bs">' + esc(next.g.area) + ' \u00b7 ' + esc(next.g.note) + '</p>' +
        '<dl class="pr-bt">' +
        '<div><dt>Payback</dt><dd class="' + (aff ? 'is-ok' : '') + '">' + esc(ptxt) + '</dd><small>' + esc(psub) + '</small></div>' +
        '<div><dt>Est. $/hr</dt><dd>' + (rate > 0 ? money(rate) : '$0') + '</dd><small>' + (rate > 0 ? 'your earn rate' : 'passive only') + '</small></div>' +
        '<div><dt>Cost</dt><dd>' + full(next.cost) + '</dd><small>' + (next.g.alt ? 'outlets differ: ' + esc(next.g.alt) : (S.gold ? '20% off applied' : 'garage pays $0/hr')) + '</small></div>' +
        '</dl>' +
        '<div class="pr-bf"><p class="pr-bm">' + (rate > 0 && best ? 'Earning with <b>' + esc(best.m.name) + '</b> (planning estimate)' : (S.style === 'passive' ? 'No GTA 6 property pays income, so Passive Only earns $0/hr.' : 'No method unlocked yet.')) + '</p>' +
        '<button type="button" class="pr-own pr-own-b" data-own="' + next.g.id + '" aria-pressed="false">Mark owned</button></div>' +
        (after ? '<p class="pr-then">Then: ' + esc(after.g.name) + ' \u00b7 ' + full(after.cost) + '</p>' : '');
    }
    // ---- little boxes meter
    var ownN = gs.length - todo.length;
    var lh = hoursFor(left);
    $('pr-set').innerHTML = '<div class="pr-set1"><b>Little Boxes trophy</b><span>' + ownN + ' / 8 garages \u00b7 ' + (left === 0 ? 'done' : full(left) + ' to go') + '</span></div>' +
      '<div class="pr-bar" role="img" aria-label="' + ownN + ' of 8 garages owned"><i style="width:' + (ownN / 8 * 100) + '%"></i></div>' +
      (left > 0 ? '<p class="pr-set2">' + (cash >= left ? 'Your cash covers every garage left.' : (lh === Infinity ? 'No income in Passive Only, so no timeline.' : 'Earn the rest in ' + dur(lh) + ' of play (' + days(lh) + ')')) + '</p>' : '');

    // ---- rows
    var rows = [];
    gs.forEach(function (x) {
      var aff = !x.own && cash >= x.cost;
      rows.push({ k: 'g', x: x, aff: aff, own: x.own });
    });
    var mrows = ms.map(function (r) { return { k: 'm', r: r }; });
    var prows = PLACES.map(function (p) { return { k: 'p', p: p }; });
    var counts = { all: gs.length + mrows.length + prows.length, passive: 0, active: mrows.length, homes: prows.length, afford: gs.filter(function (x) { return !x.own && cash >= x.cost; }).length };
    var out = [];
    var gUn = rows.filter(function (r) { return !r.own; }), gOwn = rows.filter(function (r) { return r.own; });
    if (S.cat === 'all') out = gUn.concat(mrows, prows, gOwn);
    else if (S.cat === 'active') out = mrows;
    else if (S.cat === 'homes') out = prows;
    else if (S.cat === 'afford') out = gUn.filter(function (r) { return r.aff; });
    else out = [];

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
        html += '<li class="pr-row' + (x.own ? ' is-own' : '') + (o.aff ? ' is-aff' : '') + '" data-id="' + g.id + '">' +
          '<span class="pr-rk">' + x.order + '</span>' +
          '<div class="pr-nm"><h3>' + esc(g.name) + '</h3><p>' + esc(g.area) + '<span class="pr-tg">' + esc(g.note) + (g.alt ? ' \u00b7 price differs by outlet' : '') + '</span></p></div>' +
          '<dl class="pr-st"><div><dt>Cost</dt><dd>' + full(x.cost) + '</dd></div><div><dt>Net/hr</dt><dd class="pr-z">$0</dd><small>garage income</small></div><div><dt>Payback</dt><dd class="' + (o.aff ? 'is-ok' : '') + '">' + esc(pb) + '</dd><small>' + esc(ps) + '</small></div></dl>' +
          '<div class="pr-pg" role="img" aria-label="' + Math.round(pct) + ' percent of the price in cash"><span class="pr-bar"><i style="width:' + pct.toFixed(1) + '%"></i></span><em>' + Math.round(pct) + '%</em></div>' +
          '<button type="button" class="pr-own" data-own="' + g.id + '" aria-pressed="' + x.own + '" aria-label="' + (x.own ? 'Unmark ' : 'Mark ') + esc(g.name) + ' as owned">' + (x.own ? 'Owned \u2713' : 'Own') + '</button></li>';
      } else if (o.k === 'm') {
        var r = o.r; rank++;
        var hf = left === 0 ? 0 : (S.style === 'passive' ? Infinity : Math.max(0, left - cash) / r.hr0);
        var w = maxHr > 0 ? Math.max(3, r.hr0 / maxHr * 100) : 0;
        html += '<li class="pr-row pr-m" data-id="' + r.m.id + '">' +
          '<span class="pr-rk">' + rank + '</span>' +
          '<div class="pr-nm"><h3>' + esc(r.m.name) + '</h3><p>' + esc(UNLOCK[r.m.id] || ('Ch. ' + Math.floor(r.m.un))) + '<span class="pr-tg">How you earn the cash</span></p></div>' +
          '<dl class="pr-st"><div><dt>Cost</dt><dd>$0</dd><small>no setup</small></div><div><dt>Net/hr</dt><dd class="' + (S.style === 'passive' ? 'pr-z' : 'is-gold') + '">' + (S.style === 'passive' ? '$0' : money(r.hr0)) + '</dd><small>' + (S.style === 'passive' ? 'Passive Only' : 'your share') + '</small></div>' +
          '<div><dt>Payback</dt><dd>' + (left === 0 ? 'Set done' : (hf === Infinity ? 'No payback' : dur(hf))) + '</dd><small>' + (left === 0 ? '' : 'all garages left') + '</small></div></dl>' +
          '<div class="pr-pg"><span class="pr-bar"><i style="width:' + (S.style === 'passive' ? 0 : w.toFixed(1)) + '%"></i></span><em>' + (S.style === 'passive' ? '0%' : Math.round(r.hr0 / maxHr * 100) + '%') + '</em></div><span class="pr-own-sp"></span></li>';
      } else {
        var p = o.p;
        var stl = p.st === 2 ? 'Reported by 2+ guides' : (p.st === 1 ? 'Single source' : 'Disputed');
        html += '<li class="pr-row pr-p" data-id="' + p.id + '">' +
          '<span class="pr-rk">\u2013</span>' +
          '<div class="pr-nm"><h3><a href="mansion-locations.html">' + esc(p.name) + '</a></h3><p>' + esc(p.area) + '<span class="pr-tg">' + esc(stl) + '</span></p></div>' +
          '<dl class="pr-st"><div><dt>Cost</dt><dd class="' + (p.free ? 'is-ok' : 'pr-z') + '">' + (p.free ? 'Free' : 'Not for sale') + '</dd><small>' + esc(p.tag) + '</small></div><div><dt>Net/hr</dt><dd class="pr-z">$0</dd><small>no income</small></div><div><dt>Payback</dt><dd class="pr-z">\u2013</dd><small>' + (p.free ? 'comes with the story' : 'nothing to buy') + '</small></div></dl>' +
          '<div class="pr-pg pr-pg0"></div><span class="pr-own-sp"></span></li>';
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
    // pills + counts
    Array.prototype.forEach.call(document.querySelectorAll('#pr-cats button'), function (btn) {
      var v = btn.getAttribute('data-v');
      btn.setAttribute('aria-pressed', v === S.cat ? 'true' : 'false');
      btn.classList.toggle('on', v === S.cat);
      var sm = btn.querySelector('small'); if (sm) sm.textContent = counts[v];
    });
    $('pr-count').textContent = out.length + (out.length === 1 ? ' result' : ' results') + ' \u00b7 ' + ownN + '/8 garages owned';
    // controls
    var cin = $('pr-cash'); if (document.activeElement !== cin) cin.value = cash.toLocaleString('en-US');
    $('pr-cash-r').value = Math.min(cash, +$('pr-cash-r').max);
    $('pr-hrs').value = S.hrs; $('pr-hrs-o').textContent = S.hrs + ' h';
    Array.prototype.forEach.call(document.querySelectorAll('#pr-style button'), function (btn) { btn.setAttribute('aria-pressed', btn.getAttribute('data-v') === S.style ? 'true' : 'false'); });
    $('pr-ch').value = S.ch; $('pr-eff').value = S.eff; $('pr-gold').checked = S.gold;
    // ---- share card data (js/share-card.js)
    CARD = {
      cash: full(cash), hours: S.hrs, style: STYLES[S.style] + (S.gold ? ' + Gold' : ''), rate: rate > 0 ? money(rate) : '$0',
      owned: ownN, total: gs.length,
      next: next ? { name: next.g.name, area: next.g.area, note: next.g.note, cost: full(next.cost), payback: cash >= next.cost ? 'Affordable' : (hoursFor(next.cost) === Infinity ? 'No payback' : dur(hoursFor(next.cost))) } : null,
      items: todo.slice(0, 5).map(function (x, i) {
        var hh = hoursFor(x.cost);
        return { rank: x.order, name: x.g.name, sub: x.g.area, cost: full(x.cost), payback: cash >= x.cost ? 'Affordable' : (hh === Infinity ? 'No payback' : dur(hh)), pct: x.cost > 0 ? Math.min(1, cash / x.cost) : 1, hl: i === 0 };
      })
    };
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
  $('pr-reset').addEventListener('click', function () { S = JSON.parse(JSON.stringify(DEF)); save(); render(); });
  root.addEventListener('click', function (e) {
    var o = e.target.closest('[data-own]');
    if (o) { var id = o.getAttribute('data-own'); if (S.owned[id]) delete S.owned[id]; else S.owned[id] = true; save(); render(); return; }
    var c = e.target.closest('a[data-cat]');
    if (c) { e.preventDefault(); S.cat = c.getAttribute('data-cat'); save(); render(); }
  });
  render();
  if (window.GLShareCard && $('pr-card')) GLShareCard.attach('pr-card', function () { return GLShareCard.renderPropertyCard(CARD); }, 'gatorline-property-payback');
})();
