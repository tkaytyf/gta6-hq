// Money & Glitch Tracker (money-glitches.html). Runs in your browser; saves nothing on your device and sends nothing anywhere.
// Every item, status, patch and source is written into the page HTML. This script only filters, searches and shows the selected item.
(function () {
  var root = document.getElementById('mg-app'); if (!root) return;
  var main = document.getElementById('main'); main.classList.add('mg-js');
  var list = document.getElementById('mg-list'), panel = document.getElementById('mg-panel');
  var items = [].slice.call(list.querySelectorAll('.mg-item'));
  var q = document.getElementById('mg-q'), count = document.getElementById('mg-count'), empty = document.getElementById('mg-empty');
  var st = { s: 'all', c: 'all', q: '', sel: '' };
  var desk = window.matchMedia('(min-width:900px)');

  function setPills(id, key) {
    var g = document.getElementById(id);
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      st[key] = b.getAttribute('data-v'); mark(g, st[key]); apply();
    });
  }
  function mark(g, v) {
    [].forEach.call(g.querySelectorAll('button'), function (b) {
      var on = b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function vis() { return items.filter(function (li) { return !li.hidden; }); }
  function show(li) {
    items.forEach(function (x) { x.classList.remove('sel'); });
    if (!li) { panel.innerHTML = ''; return; }
    li.classList.add('sel'); st.sel = li.getAttribute('data-id');
    if (desk.matches) panel.innerHTML = li.querySelector('.mg-d').innerHTML;
  }
  function apply() {
    var t = st.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    items.forEach(function (li) {
      var ok = (st.s === 'all' || li.getAttribute('data-s') === st.s) && (st.c === 'all' || li.getAttribute('data-c') === st.c);
      if (ok && t.length) { var h = li.getAttribute('data-q'); ok = t.every(function (w) { return h.indexOf(w) > -1; }); }
      li.hidden = !ok;
      if (!ok) { li.classList.remove('open'); li.querySelector('.mg-row').setAttribute('aria-expanded', 'false'); }
    });
    var v = vis();
    count.textContent = 'Showing ' + v.length + ' of ' + items.length;
    empty.hidden = v.length > 0;
    var cur = v.filter(function (li) { return li.getAttribute('data-id') === st.sel; })[0];
    show(cur || v[0] || null);
  }
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.mg-row'); if (!b) return;
    var li = b.parentNode;
    if (desk.matches) { show(li); }
    else {
      var open = !li.classList.contains('open');
      li.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); st.sel = li.getAttribute('data-id');
    }
    try { history.replaceState(null, '', '#' + li.getAttribute('data-id')); } catch (x) {}
  });
  q.addEventListener('input', function () { st.q = q.value; apply(); });
  setPills('mg-st', 's'); setPills('mg-cat', 'c');
  (desk.addEventListener ? desk.addEventListener.bind(desk, 'change') : desk.addListener.bind(desk))(function () {
    var li = items.filter(function (x) { return x.getAttribute('data-id') === st.sel; })[0];
    items.forEach(function (x) { x.classList.remove('open'); x.querySelector('.mg-row').setAttribute('aria-expanded', 'false'); });
    if (desk.matches) show(li || vis()[0] || null);
  });
  var h = decodeURIComponent((location.hash || '').slice(1));
  var want = items.filter(function (x) { return x.getAttribute('data-id') === h; })[0];
  if (want) { st.sel = h; }
  apply();
  if (want && !desk.matches) { want.classList.add('open'); want.querySelector('.mg-row').setAttribute('aria-expanded', 'true'); want.scrollIntoView({ block: 'center' }); }
  else if (want) { want.scrollIntoView({ block: 'nearest' }); }
})();
