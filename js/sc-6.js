/* 6층: 석인상의 옷, 역참 지도, 무안경 3D. 7층: 천 개의 손 */
(function (K) {
  'use strict';
  var sg = K.sg, cl = K.cl, mix = K.mix, tx = K.tx, box = K.box, glow = K.glow, dot = K.dot, ln = K.ln, tag = K.tag, rr = K.rr, TAU = K.TAU, GOLD = '#e8bd6a', spark = K.spark;

  /* ── 6층 석인상의 옷: 방 사진 속 석인상 위에 비단옷을 겹친다 ── */
  var PART = [[600, 150, '모자', 'Малгай', 'Hat'], [664, 236, '땋은 머리', 'Гэзэг', 'Braids'], [610, 306, '깃', 'Зах', 'Collar'], [662, 398, '델', 'Дээл', 'Deel'], [640, 476, '허리띠', 'Бүс', 'Belt'], [648, 545, '드리개', 'Унжлага', 'Pendant'], [622, 604, '주머니', 'Хавтага', 'Pouch'], [566, 372, '잔', 'Хундага', 'Cup'], [500, 668, '신발', 'Гутал', 'Boots'], [700, 640, '의자', 'Сандал', 'Folding chair']];
  var RX = 440, RY = 90, RW = 320, RH = 770, tmp;
  function robe(c, y, a) { // y까지 내려온 빛 아래의 옷
    var i = GX.img('robeon'); if (!i || a <= 0) return; var w = 480, h = 1155; tmp = tmp || K.off(w, h, function () { }); var g = tmp.getContext('2d'), k = y / RH; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.drawImage(i, 0, 0, w, h);
    if (k < 1.12) { g.globalCompositeOperation = 'destination-in'; var m = g.createLinearGradient(0, (k - .10) * h, 0, k * h); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); }
    c.save(); c.globalAlpha *= a; c.drawImage(tmp, RX, RY, RW, RH); c.restore();
  }
  function statue(c, y, a, t) { robe(c, y, a); var b = (t * .22) % 1.5; // 금실이 반짝이며 지나간다
    if (a > 0 && b < 1.1 && y > RH && GX.img('robeon')) { var i = GX.img('robeon'); c.save(); c.beginPath(); var X = RX - 200 + b * 620; c.moveTo(X, RY); c.lineTo(X + 70, RY); c.lineTo(X - 60, RY + RH); c.lineTo(X - 130, RY + RH); c.closePath(); c.clip(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .34 * a; c.drawImage(i, RX, RY, RW, RH); c.restore(); } }
  SC.robe = { w: 1672, h: 941, dur: 20, poster: 6, ch: [[0, ['돌', 'Чулуу', 'Stone']], [2, ['색 투사', 'Өнгө тусгах', 'Colour projected']], [8, ['세부 설명', 'Дэлгэрэнгүй', 'Details']], [18, ['돌로 복귀', 'Чулуу руугаа буцах', 'Back to stone']]],
    draw: function (c, t, s) {
      c.clearRect(0, 0, 1672, 941); GX.need('robeon'); var bg = K.im('s38_0'), on = s.on === undefined ? 1 : s.on, y = (RH + 110) * sg(t, 2, 6), a = on * (1 - sg(t, 18, 19.6)), i; if (a <= 0) return;
      var dim = a * sg(t, 1.2, 2.6); c.save(); c.globalAlpha = dim * .5; var v = c.createRadialGradient(610, 470, 330, 610, 470, 900); v.addColorStop(0, 'rgba(4,4,8,0)'); v.addColorStop(1, 'rgba(4,4,8,1)'); c.fillStyle = v; c.fillRect(0, 0, 1672, 941); c.restore();
      if (t > 1.6) { var bm = pulseBeam(t) * a, B = K.once('rbeam', 836, 470, function (g) { g.scale(.5, .5); g.filter = 'blur(14px)'; [[70, -60, 1], [1180, -60, -1]].forEach(function (p) { var q = g.createRadialGradient(p[0], p[1], 40, p[0], p[1], 900); q.addColorStop(0, 'rgba(170,205,255,.62)'); q.addColorStop(.55, 'rgba(170,205,255,.16)'); q.addColorStop(1, 'rgba(170,205,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(p[0] - 14, p[1]); g.lineTo(p[0] + 14, p[1]); g.lineTo(p[2] > 0 ? 760 : 470, 180); g.lineTo(p[2] > 0 ? 560 : 660, 840); g.closePath(); g.fill(); }); }); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * bm; c.drawImage(B, 0, 0, 1672, 941); c.restore(); }
      statue(c, y, a, t);
      if (y > 10 && y < RH + 40) { c.save(); c.globalCompositeOperation = 'lighter'; var L = c.createLinearGradient(RX - 30, 0, RX + RW + 30, 0); L.addColorStop(0, 'rgba(160,205,255,0)'); L.addColorStop(.5, 'rgba(225,240,255,' + .9 * a + ')'); L.addColorStop(1, 'rgba(160,205,255,0)'); c.fillStyle = L; c.fillRect(RX - 30, RY + y - 42, RW + 60, 3); c.globalAlpha = .5; c.fillRect(RX - 30, RY + y - 58, RW + 60, 34); var r = K.rng(4 + (t * 12 | 0)); for (i = 0; i < 16; i++) { c.globalAlpha = r() * a; c.drawImage(spark('#cfe4ff'), RX + r() * RW, RY + y - 56 - r() * 60, 12, 12); } c.restore(); }
      if (t > 8 && t < 18.6) { var n = Math.min(9, t - 8 | 0), u = t - 8 - n, al = a * (1 - sg(t, 18, 18.5)); c.save(); c.globalAlpha = al; marks(c, n, u); c.restore(); PART.forEach(function (p, j) { if (j > n) return; var on2 = j === n; dot(c, p[0], p[1], on2 ? 8 : 4, on2 ? '#ffd98a' : 'rgba(255,255,255,.8)', 'rgba(10,12,20,.8)', 2); });
        var p = PART[n], X = 1010, Y = 470, R = 210, k = sg(u, 0, .28); c.save(); c.globalAlpha = al; ln(c, [[p[0], p[1]], [mix(p[0], X - R + 10, k), mix(p[1], Y, k)]], GOLD, 2.5); dot(c, p[0], p[1], 34 * k, null, GOLD, 2.5); c.globalAlpha = al * k;
        c.save(); c.beginPath(); c.arc(X, Y, R * (.86 + .14 * k), 0, TAU); c.fillStyle = '#0c0a0a'; c.fill(); c.clip(); var z = 3.1 + .12 * u; c.translate(X, Y); c.scale(z, z); c.translate(-p[0], -p[1]); if (bg.complete && bg.naturalWidth) c.drawImage(bg, 0, 0, 1672, 941); robe(c, y, 1); marks(c, n, u); c.restore();
        dot(c, X, Y, R * (.86 + .14 * k), null, '#f3d79c', 5); dot(c, X, Y, R * (.86 + .14 * k) + 9, null, 'rgba(232,189,106,.4)', 2); tx(c, [p[2], p[3], p[4]], X, Y + R + 62, 54, '#fff', { al: 'center', b: 700, sh: '#000', sb: 18 }); tx(c, (n + 1) + ' / 10', X, Y + R + 116, 26, GOLD, { al: 'center', sh: '#000' }); c.restore(); }
    } };
  /* 돌에 새겨진 차림을 금빛 선으로 짚는다 */
  function marks(c, n, u) { var G = function (p, w, k) { ln(c, p, '#ffd98a', w || 2.4, k === undefined ? 1 : k); }; c.save(); c.shadowColor = '#ff9d2e'; c.shadowBlur = 8;
    for (var i = 1; i <= n; i++) { var k = i < n ? 1 : sg(u, .05, .5); c.globalAlpha = i < n ? .5 : 1; if (!k) continue;
      if (i === 1) [0, 1, 2].forEach(function (j) { c.save(); c.globalAlpha *= sg(k, j * .25, j * .25 + .4); c.beginPath(); c.ellipse(664 + j * 3, 226 + j * 13, 9, 11, .3, 0, TAU); c.strokeStyle = '#ffd98a'; c.lineWidth = 2.4; c.stroke(); c.restore(); });
      if (i === 2) G([[566, 296], [586, 316], [612, 334], [638, 318], [660, 288]], 2.6, k);
      if (i === 3) { G([[612, 334], [628, 380], [634, 440]], 2, k); }
      if (i === 4) { G([[500, 452], [540, 474], [590, 488], [640, 484], [690, 462]], 2.4, k); G([[500, 464], [540, 487], [590, 501], [640, 497], [690, 475]], 2.4, k); [540, 566, 592, 618, 644].forEach(function (x, j) { c.save(); c.globalAlpha *= sg(k, .3 + j * .1, .5 + j * .1); K.box(c, x - 6, 477 + Math.sin(j * .8) * 6, 12, 13, 2, null, '#ffd98a', 2); c.restore(); }); }
      if (i === 5) { G([[648, 497], [648, 532]], 2.2, k); c.save(); c.globalAlpha *= k; dot(c, 648, 545, 13, null, '#ffd98a', 2.6); dot(c, 648, 545, 5, null, '#ffd98a', 2); [-6, 0, 6].forEach(function (d) { ln(c, [[648 + d * .5, 558], [648 + d, 590]], '#ffd98a', 1.8); }); c.restore(); }
      if (i === 6) { G([[606, 500], [606, 584]], 2.2, k); c.save(); c.globalAlpha *= k; c.beginPath(); c.moveTo(592, 584); c.lineTo(620, 584); c.bezierCurveTo(634, 606, 632, 632, 606, 634); c.bezierCurveTo(580, 632, 578, 606, 592, 584); c.strokeStyle = '#ffd98a'; c.lineWidth = 2.6; c.stroke(); ln(c, [[585, 602], [606, 612], [628, 602]], '#ffd98a', 2); c.restore(); }
      if (i === 9) { G([[646, 520], [722, 700]], 3.4, k); G([[722, 520], [646, 716]], 3.4, k); G([[640, 520], [728, 512]], 3, k); dot(c, 685, 612, 5, '#ffd98a'); } }
    c.restore(); }
  function pulseBeam(t) { return sg(t, 1.6, 2.4) * (1 - sg(t, 6, 7.4) * .62); }

  /* ── 6층 역참 지도 ── */
  var CN = { k: ['하라호름', 'Хархорум', 'Karakorum'], d: ['대도', 'Дайду', 'Daidu'], s: ['사마르칸트', 'Самарканд', 'Samarkand'], a: ['알말리크', 'Алмалык', 'Almaliq'], t: ['타브리즈', 'Тебриз', 'Tabriz'], v: ['사라이', 'Сарай', 'Sarai'] };
  var GOODS = [['비단', 'Торго', 'Silk'], ['도자기', 'Шаазан', 'Porcelain'], ['편지', 'Захидал', 'Letter']];
  var KH = [['g', '금장 칸국', 'Алтан Ордны улс', 'Golden Horde'], ['c2', '차가타이 칸국', 'Цагаадайн улс', 'Chagatai Khanate'], ['i', '일 칸국', 'Ил хаант улс', 'Ilkhanate'], ['y', '원', 'Юань улс', 'Yuan']];
  function curve(p) { // 점들을 부드럽게 잇는 길
    var o = [], i, j; for (i = 0; i < p.length - 1; i++) { var a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; for (j = 0; j < 14; j++) { var u = j / 14, v = u * u, w = v * u; o.push([0, 1].map(function (q) { return .5 * (2 * b[q] + (d[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * v + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * w); })); } } o.push(p[p.length - 1]); return o; }
  var CV = GEO.way.map(curve);
  function at(p, k) { var f = cl(k) * (p.length - 1), i = Math.min(p.length - 2, f | 0), u = f - i; return [mix(p[i][0], p[i + 1][0], u), mix(p[i][1], p[i + 1][1], u)]; }
  function good(c, g, x, y, w, h) { // 물건 사진: 실제 소장 유물
    if (g === 0) { var i = GX.img('boqta'); if (i) c.drawImage(i, i.naturalWidth * .30, i.naturalHeight * .74, i.naturalWidth * .52, i.naturalWidth * .52 * h / w, x, y, w, h); } if (g === 1) K.ph(c, 'plate', x, y, w, h, 1.02, .5, .5); if (g === 2) K.ph(c, 'let', x, y, w, h, 1, .56, .5); }
  SC.yam = { w: 1280, h: 720, dur: 12, poster: 8, loop: true, ctl: [{ k: 'sel', type: 'opts', v: 0, items: GOODS }],
    draw: function (c, t, s) {
      c.fillStyle = '#0d1418'; c.fillRect(0, 0, 1280, 720); if (!GX.need('map', 'boqta', 'plate', 'let')) return; var z = 1.03 + .02 * Math.sin(t * TAU / 12), sel = s.sel | 0, i, k = cl((t - .5) / 8.6), p = CV[sel];
      c.save(); c.drawImage(GX.img('map'), 0, 0, 1280, 720); c.fillStyle = 'rgba(10,12,24,.34)'; c.fillRect(0, 0, 1280, 720); K.vig(c, 1280, 720, .62);
      KH.forEach(function (q) { var g = q[0] === 'c2' ? [748, 326] : GEO.reg[q[0]]; tx(c, [q[1], q[2], q[3]], g[0], g[1], 30, 'rgba(255,236,200,.62)', { al: 'center', b: 700, sh: 'rgba(0,0,0,.8)', sb: 10 }); });
      CV.forEach(function (w, j) { if (j !== sel) ln(c, w, 'rgba(255,226,170,.22)', 2.5); }); ln(c, p, 'rgba(255,214,140,.34)', 4);
      c.save(); c.shadowColor = '#ffb347'; c.shadowBlur = 22; var e = ln(c, p, '#ffd27a', 5, k); c.restore(); e = at(p, 0); var tot = 0, d = [], q; for (i = 1; i < p.length; i++) { d.push(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); tot += d[i - 1]; } var lf = k * tot; for (i = 1; i < p.length; i++) { if (lf <= d[i - 1]) { q = lf / d[i - 1]; e = [mix(p[i - 1][0], p[i][0], q), mix(p[i - 1][1], p[i][1], q)]; break; } lf -= d[i - 1]; e = p[i]; }
      /* 역참: 지나가면 불이 켜진다 */
      var run = 0, step = tot / 22, nx = step, S = spark('#ffc05a'); c.globalCompositeOperation = 'lighter'; for (i = 1; i < p.length; i++) { while (nx <= run + d[i - 1]) { q = (nx - run) / d[i - 1]; var x = mix(p[i - 1][0], p[i][0], q), y = mix(p[i - 1][1], p[i][1], q), lit = sg(k * tot, nx - 6, nx + 10), fl = 1 + 2.2 * Math.max(0, 1 - Math.abs(k * tot - nx) / 40); c.globalAlpha = .25 + .75 * lit; c.drawImage(S, x - 9 * fl, y - 9 * fl, 18 * fl, 18 * fl); nx += step; } run += d[i - 1]; } c.globalAlpha = 1;
      for (i = 0; i < 26; i++) { q = at2(p, d, k * tot - i * 4.2); if (!q) break; c.globalAlpha = (1 - i / 26) * .55; c.drawImage(S, q[0] - 13 + i * .25, q[1] - 13 + i * .25, 26 - i * .5, 26 - i * .5); } c.globalAlpha = 1; glow(c, e[0], e[1], 70 + 8 * Math.sin(t * 9), '#ffb347', .85); c.globalCompositeOperation = 'source-over'; dot(c, e[0], e[1], 7, '#fff6df');
      Object.keys(CN).forEach(function (n) { var g = GEO.city[n], up = n === 'a' || n === 'k' || n === 'v'; dot(c, g[0], g[1], 6, '#fff', '#b5531e', 3); tag(c, CN[n], g[0], g[1] + (up ? -32 : 34), 23, { al: 'center', f: 'rgba(12,14,24,.80)' }); });
      /* 물건 사진 */
      var W = 236, H = 176, X = cl(e[0] - W / 2, 20, 1040), Y = e[1] > 330 ? e[1] - H - 74 : e[1] + 66; Y = cl(Y, 18, 470); c.save(); c.globalAlpha = sg(t, 0, .6) * (1 - sg(t, 11.4, 12)); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 30; c.shadowOffsetY = 10; box(c, X, Y, W, H, 12, '#14110f'); c.shadowColor = 'transparent'; c.save(); rr(c, X, Y, W, H, 12); c.clip(); good(c, sel, X, Y, W, H); K.shade(c, Y + H - 70, 1280, 70, .85); c.restore(); box(c, X, Y, W, H, 12, null, GOLD, 2.5); tx(c, GOODS[sel], X + 18, Y + H - 24, 27, '#fff', { b: 700, sh: '#000' }); ln(c, [[e[0], e[1] + (Y > e[1] ? 14 : -14)], [cl(e[0], X + 20, X + W - 20), Y > e[1] ? Y : Y + H]], GOLD, 2); c.restore();
      tx(c, ['경로와 역참은 예시. 가설 구간은 따로 표시', 'Зам, өртөө нь жишээ. Таамгийн хэсгийг тусад нь тэмдэглэнэ', 'Routes and stations are examples; hypotheses are marked separately'], 24, 694, 22, 'rgba(255,255,255,.86)', { sh: '#000' }); c.restore();
    } };
  function at2(p, d, l) { if (l < 0) return null; for (var i = 0; i < d.length; i++) { if (l <= d[i]) return [mix(p[i][0], p[i + 1][0], l / d[i]), mix(p[i][1], p[i + 1][1], l / d[i])]; l -= d[i]; } return p[p.length - 1]; }

  /* ── 6층 무안경 3D: 화면 밖으로 나온 복타그 ── */
  SC.naked = { w: 1280, h: 720, dur: 8, poster: 1.1, loop: true, ctl: [{ k: 'ang', type: 'range', min: -45, max: 45, step: 1, v: -18, lab: ['보는 자리 옮기기', 'Харах байрлалаа өөрчлөх', 'Move your viewpoint'] }],
    draw: function (c, t, s) {
      var W = 1280, H = 720, a = (s.play ? Math.sin(t / 8 * TAU) * 38 : s.ang) * Math.PI / 180, sa = Math.sin(a), i, r = K.rng(12); GX.need('boqta', 'boqta_d');
      var bg = K.once('nk0', W, H, function (g) { var q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#100d10'); q.addColorStop(.72, '#1b1517'); q.addColorStop(.74, '#0e0b0c'); q.addColorStop(1, '#050405'); g.fillStyle = q; g.fillRect(0, 0, W, H); var l = g.createRadialGradient(600, 300, 60, 600, 300, 620); l.addColorStop(0, 'rgba(170,60,50,.36)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); }); c.drawImage(bg, 0, 0);
      /* 화면 틀: 보는 자리에 따라 원근이 바뀐다 */
      var cx = 600, hw = 300 * Math.cos(a * .55), e = sa * 34, P = [[cx - hw, 44 - e], [cx + hw, 44 + e], [cx + hw, 640 - e], [cx - hw, 640 + e]], O = P.map(function (p, j) { return [p[0] + (j === 0 || j === 3 ? -16 : 16), p[1] + (j < 2 ? -16 : 16)]; });
      K.poly(c, O, '#17181c'); ln(c, O.concat([O[0]]), '#54565e', 2); c.save(); K.poly(c, P); c.clip(); var g = c.createRadialGradient(cx - sa * 150, 300, 20, cx - sa * 150, 330, 460); g.addColorStop(0, '#5c1a22'); g.addColorStop(.5, '#2a0c14'); g.addColorStop(1, '#080307'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.globalAlpha = .20; for (i = 0; i < 9; i++) { var z = (i + t * .16) % 9 / 9, q = 1 - z, x0 = cx - sa * 240 * q, w = mix(300, 128, q), h = mix(298, 126, q); c.strokeStyle = '#ffb98a'; c.lineWidth = 2; c.strokeRect(x0 - w, 342 - h, w * 2, h * 2); } c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter'; for (i = 0; i < 60; i++) { var d = r(), X = cx + (r() - .5) * 560 - sa * 220 * d, Y = (r() * 640 - t * (6 + 10 * r()) + 640) % 640 + 20, m = 4 + 9 * (1 - d); c.globalAlpha = .25 + .5 * r(); c.drawImage(spark('#ffb070'), X, Y, m, m); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.restore();
      ln(c, P.concat([P[0]]), 'rgba(255,170,130,.35)', 2);
      /* 유물: 틀 앞으로 나온다 */
      var ox = cx + sa * 96; glow(c, ox, 340, 360, '#7a2a24', .7); c.save(); c.globalAlpha = .5; c.filter = 'blur(12px)'; c.fillStyle = '#000'; c.beginPath(); c.ellipse(cx + sa * 50, 652, 190, 20, 0, 0, TAU); c.fill(); c.restore();
      if (GX.begin(1200, 720)) { GX.relief({ n: 'boqta', x: ox, y: 344, s: 660, rx: -.04, ry: -a * .72, th: .52, L: [-.5 - sa, .7, .9], amb: .66, dif: .62, spec: .16, gloss: 20, bump: 1.3 }); GX.end(c, 0, 0, 1200, 720); } else K.cut(c, 'boqta', ox, 344, 660);
      c.save(); c.globalCompositeOperation = 'lighter'; for (i = 0; i < 22; i++) { d = .4 + r(); X = cx + (r() - .5) * 760 + sa * 300 * d; Y = (r() * 640 - t * (10 + 16 * r()) + 1280) % 640 + 30; m = 8 + 18 * d; c.globalAlpha = .22 + .4 * r(); c.drawImage(spark('#ffc98a'), X, Y, m, m); } c.restore();
      /* 위에서 본 보는 자리 */
      var bx = 1115, by = 250; box(c, 975, 78, 280, 330, 14, 'rgba(12,12,20,.72)', 'rgba(255,255,255,.16)', 1.5); tx(c, ['보는 자리', 'Харах байрлал', 'Viewpoint'], bx, 116, 25, '#fff', { al: 'center' }); ln(c, [[bx - 62, by - 78], [bx + 62, by - 78]], '#ff9f7a', 7); dot(c, bx, by - 62, 7, '#c23a3a'); c.save(); c.setLineDash([5, 7]); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by - 62, 136, Math.PI * .22, Math.PI * .78); c.stroke(); c.restore();
      var ex = bx + sa * 136, ey = by - 62 + Math.cos(a) * 136; c.save(); c.globalAlpha = .22; K.poly(c, [[ex, ey], [bx - 62, by - 78], [bx + 62, by - 78]], '#ffd9a0'); c.restore(); glow(c, ex, ey, 34, '#ffb86a', .8); dot(c, ex, ey, 9, '#fff1d6'); tx(c, (a >= 0 ? '+' : '−') + Math.abs(Math.round(a * 180 / Math.PI)) + '°', bx, 376, 30, GOLD, { al: 'center', b: 700 });
    } };

  /* ── 7층 천 개의 손: 진열장 사진의 불상 자리마다 빛을 준다 ── */
  SC.buddha = { w: 1870, h: 652, dur: 15, poster: 4, loop: true, ch: [0, 1, 2, 3, 4].map(function (i) { return [i * 3, ['손 모양 ' + (i + 1), (i + 1) + '-р мутрын хэлбэр', 'Hand gesture ' + (i + 1)]]; }),
    draw: function (c, t, s) {
      c.clearRect(0, 0, 1870, 652); var on = s.on === undefined ? 1 : s.on; if (on < .03) return; c.save(); c.translate(0, 80); var n = t / 3 | 0, u = t % 3, r = K.rng(17);
      var hole = K.once('bh', 96, 96, function (g) { g.translate(48, 48); g.scale(.78, 1); var q = g.createRadialGradient(0, 0, 8, 0, 0, 48); q.addColorStop(0, '#000'); q.addColorStop(.45, 'rgba(0,0,0,.92)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-60, -48, 120, 96); }), warm = K.once('bw', 96, 128, function (g) { var q = g.createRadialGradient(48, 52, 2, 48, 60, 46); q.addColorStop(0, 'rgba(255,206,120,.75)'); q.addColorStop(.4, 'rgba(230,150,60,.34)'); q.addColorStop(1, 'rgba(120,60,10,0)'); g.fillStyle = q; g.fillRect(0, 0, 96, 128); });
      c.fillStyle = 'rgba(6,5,8,' + .86 * on + ')'; c.beginPath(); [0, -76, 138, -77, 574, -62, 1072, -46, 1872, -21, 1872, 499, 1121, 515, 574, 534, 138, 564, 0, 569].forEach(function (v, i, a) { if (!(i % 2)) c.lineTo(v, a[i + 1]); }); c.fill(); var L = [];
      BUD.forEach(function (p, i) { var g = r() * 5 | 0, f = r(), k = 0, d = Math.hypot(p[0] - 180, p[1] - 260) / 1100; if (g === n) k = sg(u, .05 + d * 1.1, .4 + d * 1.1) * (1 - sg(u, 2.55 + f * .25, 3)); if (g === (n + 1) % 5) k = Math.max(k, .12 * sg(u, 2.2, 3)); if (k > .01) L.push([p[0], p[1], k * on, f]); });
      c.save(); c.globalCompositeOperation = 'destination-out'; L.forEach(function (q) { c.globalAlpha = q[2]; c.drawImage(hole, q[0] - 24, q[1] - 30, 48, 60); }); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; L.forEach(function (q) { c.globalAlpha = q[2] * (.62 + .10 * Math.sin(t * 5 + q[3] * 30)); c.drawImage(warm, q[0] - 25, q[1] - 32, 50, 66); }); c.restore(); c.restore();
    } };
})(window.K);
