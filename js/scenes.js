/* 전시 연출 애니메이션. 외부 라이브러리 없이 canvas 2D로 그린다.
   SC[이름] = {w,h,dur(초),poster(정지 화면 시각),ch:[[시각,이름]],ctl:[조작],draw(c,t,s)}
   s.on: 0~1 전원 상태, 그 밖의 값은 ctl에서 바뀐다. */
var LANG = 0;
var SC = {};
(function () {
  'use strict';
  var F = 'Pretendard, "Malgun Gothic", "Segoe UI", sans-serif', TAU = Math.PI * 2;
  var L = function (a) { return typeof a === 'string' ? a : a[LANG]; };
  var cl = function (v, a, b) { return v < (a || 0) ? (a || 0) : v > (b === undefined ? 1 : b) ? (b === undefined ? 1 : b) : v; };
  var ez = function (v) { v = cl(v); return v * v * (3 - 2 * v); };
  var sg = function (t, a, b) { return ez((t - a) / (b - a)); };       // a~b 사이 0→1
  var pulse = function (t, a, b, f) { f = f || .6; return Math.min(sg(t, a, a + f), 1 - sg(t, b - f, b)); };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var pics = {};
  function im(n) { if (!pics[n]) { pics[n] = new Image(); pics[n].src = IMG(n); pics[n].onload = function () { if (window.redrawAll) redrawAll(); }; } return pics[n]; }
  function pic(c, n, x, y, w, h, sx, sy, sw, sh) {
    var i = im(n); if (!i.complete || !i.naturalWidth) return false;
    if (sx === undefined) { // cover
      var r = Math.max(w / i.naturalWidth, h / i.naturalHeight), a = w / r, b = h / r;
      c.drawImage(i, (i.naturalWidth - a) / 2, (i.naturalHeight - b) / 2, a, b, x, y, w, h);
    } else c.drawImage(i, sx * i.naturalWidth, sy * i.naturalHeight, sw * i.naturalWidth, sh * i.naturalHeight, x, y, w, h);
    return true;
  }
  function wrap(c, s, w) {
    var out = [], ln = '';
    s.split(' ').forEach(function (p) { var n = ln ? ln + ' ' + p : p; if (c.measureText(n).width > w && ln) { out.push(ln); ln = p; } else ln = n; });
    if (ln) out.push(ln); return out;
  }
  function tx(c, s, x, y, z, col, o) {
    o = o || {}; s = L(s); c.save(); if (o.a !== undefined) c.globalAlpha *= o.a;
    c.font = (o.b || 600) + ' ' + z + 'px ' + F; c.textAlign = o.al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col || '#fff';
    if (o.sh) { c.shadowColor = o.sh; c.shadowBlur = o.sb || 12; }
    var ls = o.w ? wrap(c, s, o.w) : [s];
    ls.forEach(function (l, i) { c.fillText(l, x, y + i * z * 1.35); }); c.restore(); return ls.length;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function box(c, x, y, w, h, r, f, st, lw) { rr(c, x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw || 2; c.stroke(); } }
  function ln(c, p, col, w, k, close) { // k: 그려진 비율
    c.beginPath(); var tot = 0, i, d = []; for (i = 1; i < p.length; i++) { d.push(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); tot += d[i - 1]; }
    var left = (k === undefined ? 1 : k) * tot, end = p[0]; c.moveTo(p[0][0], p[0][1]);
    for (i = 1; i < p.length && left > 0; i++) { var f = Math.min(1, left / d[i - 1]); end = [mix(p[i - 1][0], p[i][0], f), mix(p[i - 1][1], p[i][1], f)]; c.lineTo(end[0], end[1]); left -= d[i - 1]; }
    if (close && (k === undefined || k >= 1)) c.closePath(); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); return end;
  }
  function poly(c, p, f) { c.beginPath(); p.forEach(function (q, i) { i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } }
  function dot(c, x, y, r, f, st, w) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = w || 2; c.stroke(); } }
  function glow(c, x, y, r, col, a) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a === undefined ? 1 : a; var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function grad(c, y0, y1, a) { var g = c.createLinearGradient(0, y0, 0, y1); a.forEach(function (s, i) { g.addColorStop(i / (a.length - 1), s); }); return g; }
  function off(w, h, fn) { var k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), w, h); return k; }
  var cache = {}; function once(k, w, h, fn) { return cache[k] || (cache[k] = off(w, h, fn)); }
  function tag(c, s, x, y, z, o) { // 이름표
    o = o || {}; s = L(s); c.save(); c.font = '600 ' + z + 'px ' + F; var w = c.measureText(s).width + z * 1.1, h = z * 1.75; if (o.a !== undefined) c.globalAlpha *= o.a;
    x = o.al === 'center' ? x - w / 2 : o.al === 'right' ? x - w : x; box(c, x, y - h / 2, w, h, h * .22, o.f || 'rgba(12,20,38,.86)'); tx(c, s, x + z * .55, y + 1, z, o.c || '#fff'); c.restore(); return w;
  }
  function person(c, x, y, h, f) { dot(c, x, y - h * .9, h * .09, f); c.fillStyle = f; rr(c, x - h * .13, y - h * .79, h * .26, h * .42, h * .08); c.fill(); c.fillRect(x - h * .1, y - h * .4, h * .085, h * .4); c.fillRect(x + h * .015, y - h * .4, h * .085, h * .4); }
  function horse(c, x, y, s, col, ph, rider) { // 옆모습. y는 발 위치
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
    [[-34, 0], [-24, 1.6], [24, 3.1], [34, 4.7]].forEach(function (l) { var a = Math.sin(ph + l[1]) * .5; c.lineWidth = 7; c.beginPath(); c.moveTo(l[0], -48); var kx = l[0] + Math.sin(a) * 22, ky = -26; c.lineTo(kx, ky); c.lineTo(kx + Math.sin(a - .35) * 20, -2 - Math.max(0, Math.sin(ph + l[1] + 1)) * 8); c.stroke(); });
    c.beginPath(); c.moveTo(-44, -62); c.bezierCurveTo(-30, -84, 20, -76, 34, -80); c.bezierCurveTo(44, -92, 50, -104, 58, -112); c.lineTo(62, -120); c.lineTo(67, -111); c.lineTo(86, -92); c.lineTo(80, -84); c.lineTo(64, -92); c.bezierCurveTo(58, -78, 50, -62, 42, -50); c.bezierCurveTo(20, -38, -20, -40, -38, -44); c.closePath(); c.fill();
    c.lineWidth = 8; c.beginPath(); c.moveTo(-42, -62); c.quadraticCurveTo(-60, -58, -62 - Math.sin(ph) * 5, -28); c.stroke();
    if (rider) { c.fillStyle = rider; rr(c, -12, -112, 24, 44, 8); c.fill(); dot(c, 1, -122, 9, rider); c.fillRect(-9, -134, 20, 7); c.lineWidth = 8; c.strokeStyle = rider; c.beginPath(); c.moveTo(0, -76); c.lineTo(8, -46); c.stroke(); }
    c.restore();
  }
  function ger(c, x, y, s, k) { c.save(); c.globalAlpha *= k === undefined ? 1 : k; c.fillStyle = '#efe8da'; c.fillRect(x - 34 * s, y - 26 * s, 68 * s, 26 * s); poly(c, [[x - 38 * s, y - 25 * s], [x - 9 * s, y - 46 * s], [x + 9 * s, y - 46 * s], [x + 38 * s, y - 25 * s]], '#fbf7ee'); c.fillStyle = '#b4472c'; c.fillRect(x - 7 * s, y - 20 * s, 14 * s, 20 * s); c.fillStyle = '#c9bda5'; c.fillRect(x - 34 * s, y - 27 * s, 68 * s, 3 * s); c.restore(); }
  function phone(c, x, y, w, h) { box(c, x - 10, y - 10, w + 20, h + 20, 34, '#0a0f1c', '#53627f', 2); box(c, x, y, w, h, 26, '#f7f9fc'); }
  function floorPlan(c, x, y, w, h, f) { box(c, x, y, w, h, 10, f || '#22304d', '#4b5d82', 3); }
  function qr(c, x, y, s, seed, col) { var r = rng(seed || 7), n = 15, u = s / n; c.fillStyle = col || '#14233d'; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var e = (i < 5 && j < 5) || (i < 5 && j > 9) || (i > 9 && j < 5); if (!e && r() > .52) c.fillRect(x + i * u, y + j * u, u + .5, u + .5); }
    [[0, 0], [10, 0], [0, 10]].forEach(function (p) { c.fillRect(x + p[0] * u, y + p[1] * u, 5 * u, 5 * u); c.fillStyle = '#fff'; c.fillRect(x + (p[0] + 1) * u, y + (p[1] + 1) * u, 3 * u, 3 * u); c.fillStyle = col || '#14233d'; c.fillRect(x + (p[0] + 1.6) * u, y + (p[1] + 1.6) * u, 1.8 * u, 1.8 * u); }); }
  window.K = { F: F, TAU: TAU, L: L, cl: cl, ez: ez, sg: sg, pulse: pulse, mix: mix, rng: rng, im: im, pic: pic, wrap: wrap, tx: tx, rr: rr, box: box, ln: ln, poly: poly, dot: dot, glow: glow, grad: grad, off: off, once: once, tag: tag, qr: qr, phone: phone };
  window.REC = [['s61_1', 3, '후이스 톨고이 비문', 'Хүйс толгойн бичээс', 'Khüis Tolgoi inscription'], ['s61_2', 4, '위구르 비문', 'Уйгурын бичээс', 'Uyghur inscription'], ['s61_3', 5, '구유크 칸 인장', 'Гүюг хааны тамга', 'Seal of Güyük Khaan'], ['s61_4', 6, '쿠빌라이 칸 비문', 'Хубилай хааны бичээс', 'Khubilai Khaan inscription'], ['s61_5', 7, '보그드 칸 인장', 'Богд хааны тамга', 'Seal of the Bogd Khaan'], ['s61_6', 8, '거북 비석 받침', 'Яст мэлхийн суурь', 'Tortoise stele base']];
})();
