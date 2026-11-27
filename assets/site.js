(function () {
  var root = document.documentElement;

  // ---- language ----
  function setLang(l) {
    root.lang = l === 'es' ? 'es' : 'en';
    try { localStorage.setItem('ss-lang', root.lang); } catch (e) {}
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.lang === root.lang ? 'true' : 'false');
    });
    if (window.__story) window.__story();
  }
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang); });
  });
  setLang(root.lang);

  // ---- mobile menu ----
  var mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // ---- story: one day with Smart Shade ----
  var story = document.getElementById('story');
  if (!story) return;
  var stage = document.getElementById('stage');
  var clock = document.getElementById('clock'), status = document.getElementById('status'), hint = document.getElementById('hint');
  var phases = story.querySelectorAll('.phase'), dots = story.querySelectorAll('.dots i');

  function smooth(t) { return t * t * (3 - 2 * t); }
  function pw(p, pts) {
    if (p <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      if (p <= pts[i][0]) {
        var a = pts[i - 1], b = pts[i], t = (p - a[0]) / ((b[0] - a[0]) || 1);
        return a[1] + (b[1] - a[1]) * smooth(t);
      }
    }
    return pts[pts.length - 1][1];
  }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function col(p, stops) {
    var i = 1;
    while (i < stops.length - 1 && p > stops[i][0]) i++;
    var a = stops[i - 1], b = stops[i], t = Math.max(0, Math.min(1, (p - a[0]) / ((b[0] - a[0]) || 1)));
    t = smooth(t);
    var x = hex(a[1]), y = hex(b[1]);
    return 'rgb(' + x.map(function (v, k) { return Math.round(v + (y[k] - v) * t); }).join(',') + ')';
  }
  var T = [0, 0.08, 0.27, 0.42, 0.62, 0.77, 0.93, 1];
  function stops(c) { return T.map(function (x, i) { return [x, c[i]]; }); }
  var SKY_T = stops(['#0A1430', '#0A1430', '#4B5C9A', '#2E9FD6', '#2E9FD6', '#3A2F6B', '#0A1430', '#0A1430']);
  var SKY_B = stops(['#1C2C55', '#1C2C55', '#F4A78A', '#BEE9F7', '#BEE9F7', '#F28C52', '#1C2C55', '#1C2C55']);
  var WALL = stops(['#16181C', '#16181C', '#4A4650', '#E4EAED', '#E4EAED', '#5A4A4E', '#16181C', '#16181C']);
  var FLOOR = stops(['#0E0F12', '#0E0F12', '#2E2B31', '#C9D3D8', '#C9D3D8', '#3A3034', '#0E0F12', '#0E0F12']);
  var TREE = stops(['#050913', '#050913', '#1E2A3A', '#2F5D46', '#2F5D46', '#2A2234', '#050913', '#050913']);

  var last = -1;
  function render(force) {
    var r = story.getBoundingClientRect();
    var hdr = 72, total = Math.max(1, r.height - stage.offsetHeight);
    var p = Math.max(0, Math.min(1, (hdr - r.top) / total));
    if (!force && Math.abs(p - last) < 0.0008) return;
    last = p;
    var es = root.lang === 'es', s = stage.style;
    s.setProperty('--skyT', col(p, SKY_T)); s.setProperty('--skyB', col(p, SKY_B));
    s.setProperty('--wall', col(p, WALL)); s.setProperty('--floor', col(p, FLOOR)); s.setProperty('--tree', col(p, TREE));
    var night = pw(p, [[0, 1], [0.1, 1], [0.3, 0.25], [0.42, 0], [0.62, 0], [0.78, 0.45], [0.92, 1], [1, 1]]);
    s.setProperty('--stars', Math.max(0, Math.min(1, (night - 0.35) / 0.65)).toFixed(3));
    s.setProperty('--moon', pw(p, [[0, 1], [0.12, 1], [0.2, 0], [0.84, 0], [0.92, 1], [1, 1]]).toFixed(3));
    var t = (p - 0.14) / 0.66, inSky = t > 0 && t < 1, alt = inSky ? Math.sin(Math.PI * t) : 0;
    s.setProperty('--sunX', (6 + 88 * Math.max(0, Math.min(1, t))).toFixed(2) + '%');
    s.setProperty('--sunY', (90 - 72 * alt).toFixed(2) + '%');
    s.setProperty('--sunO', inSky ? Math.min(1, Math.min(t, 1 - t) * 8).toFixed(3) : '0');
    s.setProperty('--sunC', col(alt, [[0, '#FF9A52'], [0.5, '#FFD27A'], [1, '#FFF1C2']]));
    s.setProperty('--sunG', alt > 0.5 ? 'rgba(255,236,170,.55)' : 'rgba(255,150,80,.55)');
    var cover = pw(p, [[0, 100], [0.16, 100], [0.3, 0], [0.47, 0], [0.56, 62], [0.7, 62], [0.8, 100], [1, 100]]);
    var blackO = pw(p, [[0, 1], [0.3, 1], [0.4, 0], [0.64, 0], [0.72, 1], [1, 1]]);
    s.setProperty('--cover', cover.toFixed(2) + '%');
    s.setProperty('--blackO', blackO.toFixed(3)); s.setProperty('--solarO', (1 - blackO).toFixed(3));
    var block = (cover / 100) * (blackO + (1 - blackO) * 0.55);
    s.setProperty('--beam', Math.max(0, (1 - night) * (1 - block) * 0.55).toFixed(3));

    var hours = pw(p, [[0, 23], [0.22, 30.5], [0.5, 38], [0.78, 43.75], [1, 47]]);
    var mins = ((Math.round(hours * 12) * 5) % 1440 + 1440) % 1440, hh = Math.floor(mins / 60), mm = mins % 60;
    clock.textContent = (((hh + 11) % 12) + 1) + ':' + (mm < 10 ? '0' : '') + mm + (hh < 12 ? ' AM' : ' PM');
    var solarMode = p > 0.55 && p < 0.7, moving = cover > 0.5 && cover < 99.5 && !solarMode, txt;
    if (cover >= 99.5) txt = es ? 'Persianas cerradas' : 'Shades closed';
    else if (cover <= 0.5) txt = es ? 'Persianas abiertas' : 'Shades open';
    else if (solarMode) txt = es ? 'Modo solar' : 'Solar mode';
    else if (p < 0.3) txt = es ? 'Abriendo…' : 'Opening…';
    else txt = es ? 'Cerrando…' : 'Closing…';
    status.textContent = txt;
    s.setProperty('--led', moving ? '#95EBF9' : '#25A5CC');

    var ph = p < 0.15 ? 0 : p < 0.39 ? 1 : p < 0.62 ? 2 : p < 0.84 ? 3 : 4;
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
