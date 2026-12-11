/* Gatorline share cards: one-tap PNG build cards for the interactive tools.
   Client-side Canvas 2D only. 1200x675 (16:9) obsidian + gold card with 1px gold hairlines,
   a Gatorline badge and a subtle gatorlinehq.com footer watermark. No network, no dependencies.

   Drop-in for a new tool (5 lines):
     <button type="button" id="my-card">Download Build Card (PNG)</button>
     <script src="js/share-card.js" defer></script>
     GLShareCard.attach('my-card', function(){ return GLShareCard.spec.generic({
       kicker:'My tool', title:'My build', pills:[['Score','92']], bars:[{label:'Speed',a:{v:8,text:'8.0',pct:.8}}] }); }, 'my-build');

   Presets: renderWeaponCard, renderPropertyCard, renderHeistCard, renderGarageCard, renderGenericCard.
   Each takes the tool's plain data and returns a Promise<HTMLCanvasElement>.
   download(canvas, filename) saves the PNG; attach(btn, getCardPromiseOrCanvas, name) wires a button. */
(function (root) {
  'use strict';
  var W = 1200, H = 675;
  var C = { bg: '#08080a', bg2: '#0e0e11', surf: '#121215', line: 'rgba(255,255,255,.10)', gold: '#d8b878', gold2: '#efd9a8',
    goldLine: 'rgba(216,184,120,.55)', txt: '#f4f0e8', mut: '#a9a49a', dim: '#6f6b63', b: '#9fb4c9' };
  var DISP = '"Big Shoulders Display","Barlow Condensed","Arial Narrow",sans-serif';
  var SANS = 'Manrope,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

  function font(w, px, fam) { return w + ' ' + px + 'px ' + (fam || SANS); }
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('800 40px "Big Shoulders Display"', 'GATORLINE 0123'),
      document.fonts.load('600 16px Manrope', 'Gatorline 0123'),
      document.fonts.load('400 16px Manrope', 'Gatorline 0123')
    ]).catch(function () {});
  }
  function rr(x, c, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    x.beginPath(); x.moveTo(c + r, y); x.arcTo(c + w, y, c + w, y + h, r); x.arcTo(c + w, y + h, c, y + h, r);
    x.arcTo(c, y + h, c, y, r); x.arcTo(c, y, c + w, y, r); x.closePath();
  }
  function spaced(x, t, px, py, sp, align) {
    // letter-spaced text (canvas letterSpacing is not in every browser)
    var w = 0, i, ws = [];
    for (i = 0; i < t.length; i++) { ws[i] = x.measureText(t[i]).width; w += ws[i] + (i < t.length - 1 ? sp : 0); }
    var cx = align === 'right' ? px - w : align === 'center' ? px - w / 2 : px;
    x.textAlign = 'left';
    for (i = 0; i < t.length; i++) { x.fillText(t[i], cx, py); cx += ws[i] + sp; }
    return w;
  }
  function fit(x, t, maxW) {
    t = String(t == null ? '' : t);
    if (x.measureText(t).width <= maxW) return t;
    while (t.length > 1 && x.measureText(t + '\u2026').width > maxW) t = t.slice(0, -1);
    return t + '\u2026';
  }
  function fitFont(x, t, weight, start, min, maxW, fam) {
    var px = start; x.font = font(weight, px, fam);
    while (px > min && x.measureText(t).width > maxW) { px -= 2; x.font = font(weight, px, fam); }
    return px;
  }

  /* ---------- core renderer ----------
     spec = { kicker, title, subtitle, pills:[[label,value,'gold'?]], legend:[nameA,nameB],
              bars:[{label,sub,a:{text,pct,win},b:{text,pct,win}?}],
              list:[{rank,label,sub,value,note,pct,hl}], listTitle, footnote, accent } */
  function render(spec) {
    spec = spec || {};
    return loadFonts().then(function () {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var x = cv.getContext('2d'); x.textBaseline = 'alphabetic';
      // background
      x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
      var g = x.createRadialGradient(W - 120, -40, 20, W - 120, -40, 760);
      g.addColorStop(0, 'rgba(216,184,120,.16)'); g.addColorStop(1, 'rgba(216,184,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      var g2 = x.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, 'rgba(255,255,255,.02)'); g2.addColorStop(1, 'rgba(0,0,0,.35)');
      x.fillStyle = g2; x.fillRect(0, 0, W, H);
      // hairline frame
      x.lineWidth = 1; x.strokeStyle = C.goldLine; rr(x, 20.5, 20.5, W - 41, H - 41, 18); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.05)'; rr(x, 28.5, 28.5, W - 57, H - 57, 12); x.stroke();

      var L = 56, R = W - 56, CW = R - L;
      // badge
      x.strokeStyle = C.goldLine; x.fillStyle = 'rgba(216,184,120,.08)'; rr(x, L, 50, 152, 32, 16); x.fill(); x.stroke();
      x.fillStyle = C.gold; x.beginPath(); x.moveTo(L + 17, 62); x.lineTo(L + 23, 66); x.lineTo(L + 17, 70); x.lineTo(L + 11, 66); x.closePath(); x.fill();
      x.font = font(800, 15, DISP); x.fillStyle = C.gold2; spaced(x, 'GATORLINE', L + 34, 71, 2.6, 'left');
      // kicker
      if (spec.kicker) { x.font = font(700, 12, SANS); x.fillStyle = C.mut; spaced(x, String(spec.kicker).toUpperCase(), R, 71, 2.4, 'right'); }
      // title
      var title = String(spec.title || 'Gatorline').toUpperCase();
      var tp = fitFont(x, title, 800, 66, 34, CW, DISP);
      x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(title, L, 150 + (66 - tp) * .2);
      if (spec.subtitle) { x.font = font(600, 17, SANS); x.fillStyle = C.mut; x.fillText(fit(x, spec.subtitle, CW), L, 184); }

      // KPI pills
      var y = 206, bodyTop = y;
      var pills = (spec.pills || []).slice(0, 4);
      if (pills.length) {
        var gap = 12, pw = (CW - gap * (pills.length - 1)) / pills.length, ph = 70;
        pills.forEach(function (p, i) {
          var px0 = L + i * (pw + gap), gold = p[2] === 'gold';
          x.fillStyle = gold ? 'rgba(216,184,120,.07)' : 'rgba(255,255,255,.025)'; x.strokeStyle = gold ? C.goldLine : C.line;
          rr(x, px0 + .5, y + .5, pw - 1, ph - 1, 12); x.fill(); x.stroke();
          x.font = font(700, 11, SANS); x.fillStyle = C.mut; spaced(x, String(p[0]).toUpperCase(), px0 + 16, y + 24, 1.8, 'left');
          var vs = fitFont(x, String(p[1]), 800, 30, 16, pw - 32, SANS);
          x.fillStyle = gold ? C.gold2 : '#fff'; x.textAlign = 'left'; x.fillText(String(p[1]), px0 + 16, y + 55);
        });
        bodyTop = y + ph + 20;
      }
      var bodyBot = 604, bodyH = bodyBot - bodyTop;
      var hasB = spec.bars && spec.bars.length, hasL = spec.list && spec.list.length;
      var split = hasB && hasL, gapC = 28, colW = split ? (CW - gapC) / 2 : CW;
      if (hasB) drawBars(x, spec, L, bodyTop, colW, bodyH);
      if (hasL) drawList(x, spec, split ? L + colW + gapC : L, bodyTop, colW, bodyH);

      // footer
      x.strokeStyle = C.line; x.beginPath(); x.moveTo(L, 626.5); x.lineTo(R, 626.5); x.stroke();
      x.font = font(500, 12.5, SANS); x.fillStyle = C.dim; x.textAlign = 'left';
      x.fillText(fit(x, spec.footnote || 'Fan site, not affiliated with Rockstar Games or Take-Two Interactive.', CW - 220), L, 650);
      x.font = font(700, 13, SANS); x.fillStyle = 'rgba(216,184,120,.62)'; spaced(x, 'gatorlinehq.com', R, 650, 1.2, 'right');
      return cv;
    });
  }

  function drawBars(x, spec, X, Y, w, h) {
    var bars = spec.bars, hasB = bars.some(function (b) { return b.b; });
    var legH = spec.legend ? 26 : 0;
    if (spec.legend) {
      x.font = font(700, 12, SANS); x.textAlign = 'left';
      x.fillStyle = C.gold; x.fillRect(X, Y + 4, 10, 10); x.fillStyle = C.txt; x.fillText(fit(x, spec.legend[0], w / 2 - 30), X + 16, Y + 14);
      if (spec.legend[1]) { var lx = X + w / 2; x.fillStyle = C.b; x.fillRect(lx, Y + 4, 10, 10); x.fillStyle = C.txt; x.fillText(fit(x, spec.legend[1], w / 2 - 30), lx + 16, Y + 14); }
    }
    var rows = bars.length, rh = Math.min(hasB ? 56 : 44, (h - legH) / rows), labW = 150, valW = 64;
    var bx = X + labW, bw = w - labW - valW - (hasB ? 0 : 0);
    bars.forEach(function (b, i) {
      var ry = Y + legH + i * rh, mid = ry + rh / 2;
      x.font = font(700, 14, SANS); x.fillStyle = C.txt; x.textAlign = 'left'; x.fillText(fit(x, b.label, labW - 12), X, mid + (b.sub ? -1 : 5));
      if (b.sub) { x.font = font(500, 11, SANS); x.fillStyle = C.dim; x.fillText(fit(x, b.sub, labW - 12), X, mid + 13); }
      var th = hasB ? 8 : 10;
      [['a', hasB ? mid - th - 5 : mid - th / 2, C.gold], ['b', mid + 5, C.b]].forEach(function (s) {
        var d = b[s[0]]; if (!d) return;
        x.fillStyle = 'rgba(255,255,255,.07)'; rr(x, bx, s[1], bw, th, th / 2); x.fill();
        var fw = Math.max(th, bw * Math.max(0, Math.min(1, d.pct == null ? 0 : d.pct)));
        x.fillStyle = d.win === false ? 'rgba(255,255,255,.28)' : s[2]; if (d.win === false && s[0] === 'b') x.fillStyle = 'rgba(159,180,201,.45)'; if (d.win === false && s[0] === 'a') x.fillStyle = 'rgba(216,184,120,.45)';
        rr(x, bx, s[1], fw, th, th / 2); x.fill();
        x.font = font(800, 12.5, SANS); x.fillStyle = d.win ? (s[0] === 'a' ? C.gold2 : '#d4e2f0') : C.mut; x.textAlign = 'right';
        x.fillText(String(d.text), X + w, s[1] + th + (hasB ? 1 : 2));
      });
      if (i < rows - 1) { x.strokeStyle = 'rgba(255,255,255,.05)'; x.beginPath(); x.moveTo(X, ry + rh - .5); x.lineTo(X + w, ry + rh - .5); x.stroke(); }
    });
  }

  function drawList(x, spec, X, Y, w, h) {
    var items = spec.list, top = 0;
    if (spec.listTitle) { x.font = font(700, 11, SANS); x.fillStyle = C.mut; spaced(x, String(spec.listTitle).toUpperCase(), X, Y + 10, 1.8, 'left'); top = 22; }
    var rh = Math.min(54, (h - top) / items.length);
    items.forEach(function (it, i) {
      var ry = Y + top + i * rh, mid = ry + rh / 2;
      if (it.hl) { x.fillStyle = 'rgba(216,184,120,.07)'; x.strokeStyle = C.goldLine; rr(x, X + .5, ry + 2.5, w - 1, rh - 5, 10); x.fill(); x.stroke(); }
      var pad = 14, tx = X + pad;
      if (it.rank != null) { x.font = font(800, 14, SANS); x.fillStyle = C.gold; x.textAlign = 'left'; x.fillText(String(it.rank), tx, mid + 5); tx += 28; }
      var rightW = 150;
      x.font = font(700, 15, SANS); x.fillStyle = '#fff'; x.textAlign = 'left';
      x.fillText(fit(x, it.label, w - pad - (tx - X) - rightW - 8), tx, mid + (it.sub || it.pct != null ? -4 : 5));
      if (it.sub) { x.font = font(500, 11.5, SANS); x.fillStyle = C.mut; x.fillText(fit(x, it.sub, w - pad - (tx - X) - rightW - 8), tx, mid + 12); }
      x.font = font(800, 15, SANS); x.fillStyle = it.hl ? C.gold2 : '#fff'; x.textAlign = 'right'; x.fillText(String(it.value == null ? '' : it.value), X + w - pad, mid - (it.note ? 3 : -5));
      if (it.note) { x.font = font(500, 11.5, SANS); x.fillStyle = C.mut; x.fillText(fit(x, it.note, rightW), X + w - pad, mid + 13); }
      if (it.pct != null) {
        var bw = w - pad * 2 - (tx - X - pad); x.fillStyle = 'rgba(255,255,255,.07)'; rr(x, tx, ry + rh - 9, bw - rightW - 8, 3, 1.5); x.fill();
        x.fillStyle = C.gold; rr(x, tx, ry + rh - 9, Math.max(3, (bw - rightW - 8) * Math.max(0, Math.min(1, it.pct))), 3, 1.5); x.fill();
      }
      if (i < items.length - 1 && !it.hl) { x.strokeStyle = 'rgba(255,255,255,.05)'; x.beginPath(); x.moveTo(X, ry + rh - .5); x.lineTo(X + w, ry + rh - .5); x.stroke(); }
    });
  }

  /* ---------- presets: plain tool data in, spec out ---------- */
  var spec = {};
  spec.generic = function (o) { return o || {}; };
  spec.weapon = function (o) {
    // o: {a:{name,sub},b:{name,sub},bands:[{n,w:'A'|'B'|'tie',ta,tb}],bars:[{label,sub,va,vb,ta,tb,pa,pb,hi}],attA,attB,note}
    var nm = function (s) { return s.name + (s.att ? ' +' + s.att : ''); };
    return {
      kicker: 'Weapon comparator', title: o.a.name + ' vs ' + o.b.name,
      subtitle: [o.a.sub, o.b.sub].filter(Boolean).join('   |   '),
      pills: (o.bands || []).slice(0, 3).map(function (b) { return [b.n + ' range · est. TTK', b.w === 'tie' ? 'Tie' : (b.w === 'A' ? o.a.name : o.b.name), b.w === 'tie' ? '' : 'gold']; }),
      legend: [nm(o.a), nm(o.b)],
      bars: (o.bars || []).map(function (r) {
        var lead = Math.abs(r.va - r.vb) < 0.05 ? '' : ((r.hi ? r.va > r.vb : r.va < r.vb) ? 'a' : 'b');
        return { label: r.label, sub: r.sub, a: { text: r.ta, pct: r.pa, win: lead ? lead === 'a' : null }, b: { text: r.tb, pct: r.pb, win: lead ? lead === 'b' : null } };
      }),
      footnote: o.note || 'Attachment and TTK numbers are Gatorline planning estimates, not Rockstar values.'
    };
  };
  spec.property = function (o) {
    // o: {cash,hours,style,gold,next:{name,area,cost,payback,sub},rate,owned,total,items:[{rank,name,sub,cost,payback,pct,hl}]}
    return {
      kicker: 'Property & business payback', title: o.next ? o.next.name : 'All garages owned',
      subtitle: o.next ? o.next.area + (o.next.note ? '  |  ' + o.next.note : '') : 'Little Boxes trophy set complete',
      pills: [['Best next buy', o.next ? o.next.cost : 'Done', 'gold'], ['Payback', o.next ? o.next.payback : '-'], ['Est. $/hr', o.rate], ['Little Boxes', o.owned + ' / ' + o.total]],
      listTitle: 'Buy order · cash ' + o.cash + ' · ' + o.hours + ' h/week · ' + o.style,
      list: (o.items || []).map(function (i) { return { rank: i.rank, label: i.name, sub: i.sub, value: i.cost, note: i.payback, pct: i.pct, hl: i.hl }; }),
      footnote: o.note || 'No GTA 6 property pays income. Earn rates are Gatorline planning estimates.'
    };
  };
  spec.heist = function (o) {
    // o: {title,target,crew,pills:[[l,v]],cuts:[{name,role,pct,text}],tips:[..]}
    return {
      kicker: 'Heist loadout & cut planner', title: o.title || 'Heist plan', subtitle: [o.target, o.crew].filter(Boolean).join('  |  '),
      pills: o.pills || [], listTitle: 'Crew cuts',
      list: (o.cuts || []).map(function (c, i) { return { rank: i + 1, label: c.name, sub: c.role, value: c.text, pct: c.pct, hl: i === 0 }; }),
      footnote: o.note
    };
  };
  spec.garage = function (o) {
    // o: {title,subtitle,pills,cars:[{name,sub,value,note,pct}]}
    return {
      kicker: 'Garage planner', title: o.title || 'My garage', subtitle: o.subtitle, pills: o.pills || [], listTitle: 'Cars',
      list: (o.cars || []).map(function (c, i) { return { rank: i + 1, label: c.name, sub: c.sub, value: c.value, note: c.note, pct: c.pct, hl: i === 0 }; }),
      footnote: o.note
    };
  };

  /* ---------- output ---------- */
  function filename(n) { return String(n || 'gatorline-build-card').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'gatorline-build-card'; }
  function toBlob(cv) {
    return new Promise(function (res, rej) {
      if (cv.toBlob) cv.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, 'image/png');
      else { try { var d = cv.toDataURL('image/png').split(','), bin = atob(d[1]), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); res(new Blob([u], { type: 'image/png' })); } catch (e) { rej(e); } }
    });
  }
  function download(cv, name) {
    return toBlob(cv).then(function (blob) {
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = filename(name) + '.png'; a.rel = 'noopener'; document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 4000);
      return blob;
    });
  }
  // attach(button or id, getCard, filename, onDone): getCard returns a spec (or a Promise of a spec/canvas)
  function attach(btn, getCard, name, onDone) {
    if (typeof btn === 'string') btn = document.getElementById(btn);
    if (!btn) return;
    var lab = btn.querySelector('span') || btn, orig = lab.textContent, busy = false;
    btn.addEventListener('click', function () {
      if (busy) return; busy = true; btn.setAttribute('aria-busy', 'true'); lab.textContent = 'Building card\u2026';
      Promise.resolve().then(getCard).then(function (r) { return r && r.getContext ? r : render(r); })
        .then(function (cv) { return download(cv, typeof name === 'function' ? name() : name); })
        .then(function () { lab.textContent = 'Saved \u2713'; if (onDone) onDone(true); })
        .catch(function () { lab.textContent = 'Could not build card'; if (onDone) onDone(false); })
        .then(function () { setTimeout(function () { lab.textContent = orig; btn.removeAttribute('aria-busy'); busy = false; }, 1600); });
    });
  }

  root.GLShareCard = {
    W: W, H: H, render: render, download: download, attach: attach, spec: spec, toBlob: toBlob,
    renderGenericCard: function (o) { return render(spec.generic(o)); },
    renderWeaponCard: function (o) { return render(spec.weapon(o)); },
    renderPropertyCard: function (o) { return render(spec.property(o)); },
    renderHeistCard: function (o) { return render(spec.heist(o)); },
    renderGarageCard: function (o) { return render(spec.garage(o)); }
  };
})(window);
