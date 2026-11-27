(function () {
  var root = document.documentElement;
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // ---- language ----
  function setLang(l) {
    root.lang = l === 'es' ? 'es' : 'en';
    try { localStorage.setItem('ss-lang', root.lang); } catch (e) {}
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === root.lang ? 'true' : 'false'); });
    if (window.__story) window.__story();
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });
  setLang(root.lang);

  // ---- menu + dropdowns ----
  var mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('.dd-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var dd = b.parentNode, open = !dd.classList.contains('open');
      $$('.dd.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
      dd.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.dd')) $$('.dd.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') $$('.dd.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); o.firstElementChild.focus(); });
  });

  // ---- tabs helper ----
  function tabs(container, tabSel, attr, onSelect) {
    $$(tabSel, container).forEach(function (tab) {
      tab.addEventListener('click', function () {
        $$(tabSel, container).forEach(function (x) { x.setAttribute('aria-selected', x === tab ? 'true' : 'false'); });
        onSelect(tab.getAttribute(attr));
      });
    });
  }

  // ---- shade explorer ----
  $$('.explorer').forEach(function (ex) {
    var win = ex.querySelector('.ex-window'), range = ex.querySelector('.ex-range input');
    function apply() { win.style.setProperty('--v', (range.value / 100).toFixed(3)); }
    range.addEventListener('input', apply); apply();
    tabs(ex, '.ex-tab', 'data-type', function (type) {
      ex.setAttribute('data-type', type);
      $$('.ex-info', ex).forEach(function (p) { p.hidden = p.getAttribute('data-type') !== type; });
    });
  });

  // ---- wall panel visualizer ----
  $$('.viz').forEach(function (viz) {
    var room = viz.querySelector('.viz-room'), panel = viz.querySelector('.viz-panel'), range = viz.querySelector('.viz-range'), name = viz.querySelector('#vizName');
    function reveal() { room.style.setProperty('--reveal', range.value + '%'); room.style.setProperty('--reveal-n', (range.value / 100).toFixed(3)); }
    range.addEventListener('input', reveal); reveal();
    var photo = viz.querySelector('#vizPhoto'), pname = viz.querySelector('#vizPhotoName');
    $$('.sw', viz).forEach(function (sw) {
      sw.addEventListener('click', function () {
        $$('.sw', viz).forEach(function (x) { x.setAttribute('aria-pressed', x === sw ? 'true' : 'false'); });
        panel.style.background = sw.dataset.bg;
        if (name) name.textContent = sw.dataset.name;
        if (photo) { photo.parentNode.classList.remove('missing'); photo.src = sw.dataset.img; photo.alt = sw.dataset.name + ' wall panels installed'; }
        if (pname) pname.textContent = sw.dataset.name;
        if (+range.value < 30) { range.value = 70; reveal(); }
      });
    });
  });

  // ---- catalog tabs ----
  $$('#catalog').forEach(function (cat) {
    tabs(cat, '.cat-tab', 'data-cat', function (i) {
      $$('.cat-grid', cat).forEach(function (g) { g.hidden = g.getAttribute('data-cat') !== i; });
    });
  });

  // ---- hero: one day with Smart Shade ----
  var story = document.getElementById('story');
  if (!story) return;
  var stage = document.getElementById('stage');
  var clock = document.getElementById('clock'), status = document.getElementById('status'), hint = document.getElementById('hint');
  var phases = $$('.phase', story), dots = $$('.dots i', story), panes = $$('.pane', story);

  function smooth(t) { return t * t * (3 - 2 * t); }
  function pw(p, pts) {
    if (p <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      if (p <= pts[i][0]) { var a = pts[i - 1], b = pts[i], t = (p - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * smooth(t); }
    }
    return pts[pts.length - 1][1];
  }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, k) { return Math.round(v + (y[k] - v) * t); }).join(',') + ')'; }
  function col(p, stops) {
    var i = 1;
    while (i < stops.length - 1 && p > stops[i][0]) i++;
    var a = stops[i - 1], b = stops[i], t = Math.max(0, Math.min(1, (p - a[0]) / ((b[0] - a[0]) || 1)));
    return mix(a[1], b[1], smooth(t));
  }
  var T = [0, 0.12, 0.3, 0.6, 0.74, 0.88, 1];
  function stops(c) { return T.map(function (x, i) { return [x, c[i]]; }); }
  var SKY_T = stops(['#6F86C4', '#5BA9DC', '#2E9FD6', '#2E9FD6', '#3A2F6B', '#0A1430', '#0A1430']);
  var SKY_B = stops(['#F6B08E', '#CDEBF6', '#BEE9F7', '#BEE9F7', '#F28C52', '#1C2C55', '#1C2C55']);
  var FAR = stops(['#56607F', '#5E8A9A', '#5E8A9A', '#5E8A9A', '#5A3F5C', '#0B1222', '#0B1222']);
  var TREE = stops(['#2A3445', '#2F5D46', '#2F5D46', '#2F5D46', '#2A2234', '#050913', '#050913']);
  var COVER = [[0, 100], [0.06, 100], [0.22, 0], [0.4, 0], [0.48, 62], [0.62, 62], [0.72, 100], [1, 100]];
  var BLACK = [[0, 0], [0.62, 0], [0.7, 1], [1, 1]];

  var last = -1;
  function render(force) {
    var r = story.getBoundingClientRect();
    var hdr = 72, total = Math.max(1, r.height - stage.offsetHeight);
    var p = Math.max(0, Math.min(1, (hdr - r.top) / total));
    if (!force && Math.abs(p - last) < 0.0008) return;
    last = p;
    var es = root.lang === 'es', s = stage.style;
    var night = pw(p, [[0, 0.15], [0.12, 0], [0.6, 0], [0.76, 0.45], [0.88, 1], [1, 1]]);
    var day = 1 - night;
    s.setProperty('--skyT', col(p, SKY_T)); s.setProperty('--skyB', col(p, SKY_B));
    s.setProperty('--far', col(p, FAR)); s.setProperty('--tree', col(p, TREE));
    s.setProperty('--stars', Math.max(0, Math.min(1, (night - 0.35) / 0.65)).toFixed(3));
    s.setProperty('--moon', pw(p, [[0, 0], [0.84, 0], [0.92, 1], [1, 1]]).toFixed(3));
    s.setProperty('--day', day.toFixed(3));
    var t = (p + 0.05) / 0.79, inSky = t > 0 && t < 1, alt = inSky ? Math.sin(Math.PI * t) : 0, tc = Math.max(0, Math.min(1, t));
    s.setProperty('--sunX', (4 + 92 * tc).toFixed(2) + '%');
    s.setProperty('--sunY', (78 - 62 * alt).toFixed(2) + '%');
    s.setProperty('--sunO', inSky ? Math.min(1, Math.min(t, 1 - t) * 8).toFixed(3) : '0');
    s.setProperty('--sunC', col(alt, [[0, '#FF9A52'], [0.5, '#FFD27A'], [1, '#FFF1C2']]));
    s.setProperty('--sunG', alt > 0.5 ? 'rgba(255,236,170,.55)' : 'rgba(255,150,80,.55)');
    s.setProperty('--skew', ((0.5 - tc) * 40).toFixed(1) + 'deg');

    // each pane runs a moment after the previous one
    var blockSum = 0, cover0 = 0, black0 = 1;
    panes.forEach(function (pane, i) {
      var q = p - i * 0.014;
      var cover = pw(q, COVER), blackO = pw(q, BLACK);
      if (i === 0) { cover0 = cover; black0 = blackO; }
      pane.style.setProperty('--cover', cover.toFixed(2) + '%');
      pane.style.setProperty('--blackO', blackO.toFixed(3));
      pane.style.setProperty('--solarO', (1 - blackO).toFixed(3));
      var block = (cover / 100) * (blackO + (1 - blackO) * 0.55);
      blockSum += block;
      s.setProperty('--lp' + i, Math.max(0, day * (1 - block) * 0.6).toFixed(3));
    });
    // the room only gets the light the shades let in
    var inLight = Math.max(0, Math.min(1, day * (1 - blockSum / panes.length * 0.85)));
    var nightWall = '#17181C', dayWall = '#E6EBEE';
    s.setProperty('--wall', mix(nightWall, dayWall, inLight));
    s.setProperty('--floor', mix('#0F1013', '#CBD4D8', inLight));
    s.setProperty('--floor2', mix('#0A0B0D', '#AEB9BE', inLight));
    s.setProperty('--frame', mix('#202226', '#2E3034', inLight));
    s.setProperty('--glow', (inLight * 0.25).toFixed(3));

    var hours = pw(p, [[0, 6.5], [0.22, 8.5], [0.45, 15], [0.72, 19.75], [0.9, 22], [1, 23]]);
    var mins = ((Math.round(hours * 12) * 5) % 1440 + 1440) % 1440, hh = Math.floor(mins / 60), mm = mins % 60;
    clock.textContent = (((hh + 11) % 12) + 1) + ':' + (mm < 10 ? '0' : '') + mm + (hh < 12 ? ' AM' : ' PM');
    var solarMode = p > 0.46 && p < 0.62, moving = cover0 > 0.5 && cover0 < 99.5 && !solarMode, txt;
    if (cover0 >= 99.5) txt = es ? 'Persianas cerradas' : 'Shades closed';
    else if (cover0 <= 0.5) txt = es ? 'Persianas abiertas' : 'Shades open';
    else if (solarMode) txt = es ? 'Modo solar' : 'Solar mode';
    else if (p < 0.35) txt = es ? 'Abriendo…' : 'Opening…';
    else txt = es ? 'Cerrando…' : 'Closing…';
    status.textContent = txt;
    s.setProperty('--led', moving ? '#95EBF9' : '#25A5CC');

    var ph = p < 0.07 ? 0 : p < 0.32 ? 1 : p < 0.64 ? 2 : p < 0.84 ? 3 : 4;
    phases.forEach(function (el, i) { el.classList.toggle('on', i === ph); el.classList.toggle('past', i < ph); });
    dots.forEach(function (d, i) { d.classList.toggle('on', i <= ph); });
    if (hint) hint.style.opacity = ph === 0 ? '1' : '0';
  }
  var raf = 0;
  function onScroll() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; render(false); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { render(true); });
  window.__story = function () { render(true); };
  render(true);
})();
