/* 화면 조립: 대메뉴, 언어, 좌우 비교, 사진 크게 보기 */
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var T = function (s) { if (s === undefined || s === null) return ''; var p = String(s).split('|'); return esc(p.length === 3 ? p[LANG] : p[0]); };
(function () {
  'use strict';
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var CODE = ['ko', 'mn', 'en'], opts = [], view = '', side = 0, fno = 3, main = $('#main');
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var map = function (a, f) { return a.map(f).join(''); };
  var flr = function (n) { return LANG === 2 ? 'Floor ' + n : n + T(UI.floor); };

  /* 조각 */
  function pic(n, cap, o) { // 눌러서 크게 보는 사진. o.mk: 배치도 표시
    o = o || {};
    return '<figure class="' + (o.c || '') + '"><button type="button" class="pic" data-n="' + n + '" data-cap="' + T(cap) + '"><img src="' + IMG(n) + '" width="' + DIM[n][0] + '" height="' + DIM[n][1] + '" alt="' + T(cap) + '"' + (o.eager ? '' : ' loading="lazy"') + '>' + (o.mk || '') + (o.tag ? '<b class="tag ' + o.tag + '">' + T(UI[o.tag]) + '</b>' : '') + '</button>' + (cap && !o.nocap ? '<figcaption>' + T(cap) + '</figcaption>' : '') + '</figure>';
  }
  function player(p) { opts.push(p); return playerHTML(p, opts.length - 1); }
  function mark(x, y, t, c) { return '<i class="mk ' + (c || '') + '" style="left:' + x * 100 + '%;top:' + y * 100 + '%">' + esc(t) + '</i>'; }
  function table(head, rows, c) { return '<div class="scroll"><table class="stack ' + (c || '') + '"><thead><tr>' + map(head, function (h) { return '<th>' + T(h) + '</th>'; }) + '</tr></thead><tbody>' + map(rows, function (r) { return '<tr>' + map(r, function (x, i) { return (i ? '<td' : '<th scope="row"') + ' data-l="' + T(head[i]) + '">' + (x && x.h ? x.h : T(x)) + (i ? '</td>' : '</th>'); }) + '</tr>'; }) + '</tbody></table></div>'; }
  function dl(rows) { return '<dl>' + map(rows, function (r) { return '<div><dt>' + T(r[0]) + '</dt><dd>' + T(r[1]) + '</dd></div>'; }) + '</dl>'; }
  function head(i) { var m = MENU[i]; return '<header class="vh"><div class="w"><b>' + (i + 1) + '</b><div><h1>' + T(m[2]) + '</h1><p>' + T(m[3]) + '</p></div></div></header>'; }
  function next(i) { var n = MENU[(i + 1) % 9]; return '<nav class="next"><a href="#' + (i === 8 ? 'home' : n[0]) + '"><span>' + (i === 8 ? T(UI.top) : T(UI.next) + ' ' + (i + 2)) + '</span><b>' + (i === 8 ? T(UI.doc) : T(n[2])) + '</b></a></nav>'; }
  function compare(c, eager) { return '<div class="cmp" style="--x:50%"><img src="' + IMG(c[1]) + '" alt="' + T(UI.A) + '"' + (eager ? '' : ' loading="lazy"') + '><img class="b" src="' + IMG(c[0]) + '" alt="' + T(UI.B) + '"' + (eager ? '' : ' loading="lazy"') + '><b class="tag before">BEFORE <span>' + T(UI.before) + '</span></b><b class="tag after">AFTER <span>' + T(UI.after) + '</span></b><span class="bar"><i></i></span><input type="range" min="0" max="100" value="50" aria-label="' + T(UI.drag) + '"></div>'; }
  var band = function (h, c) { return '<section class="' + (c || '') + '"><div class="w">' + h + '</div></section>'; };
  var h2 = function (t, l) { return '<h2>' + T(t) + '</h2>' + (l ? '<p class="lead">' + T(l) + '</p>' : ''); };

  /* 화면 */
  var V = {
    home: function () {
      return '<div class="hero">' + compare(FLOORS[2].cmp, 1) + '<div class="w"><p>' + T(UI.site) + '</p><h1>' + T(UI.doc) + '</h1><p class="sub">' + T(TH.t) + '</p></div></div>' +
        '<nav class="idx w">' + map(MENU, function (m, i) { return '<a href="#' + m[0] + '"' + (i === 3 ? ' class="hot"' : '') + '><img src="' + IMG(['s03_1', 's41_4', 's53_1', 's15_1', 's60_1', 's61_4', 's24_1', 's33_3', 's32_1'][i]) + '" alt="" loading="lazy"><b>' + (i + 1) + '</b><span>' + T(m[2]) + '</span></a>'; }) + '</nav><p class="w fine">' + T(UI.photo) + '</p>';
    },
    overview: function () {
      return head(0) + band('<div class="three">' + map(OV.photos, function (p) { return pic(p[0], p[1]); }) + '</div>' + dl(OV.facts)) +
        band(h2(OV.mt, OV.ms) + '<div class="meet">' + map(OV.meet, function (r) { return '<article><h3>' + T(r[0]) + '</h3><div><small>' + T(OV.mh[0]) + '</small><p>' + T(r[1]) + '</p></div><div><small>' + T(OV.mh[1]) + '</small><p>' + T(r[2]) + '</p></div><b class="st s' + r[4] + '">' + T(r[3]) + '</b></article>'; }) + '</div><p class="fine">' + T(OV.mn) + '</p>', 'tint') + next(0);
    },
    theme: function () {
      return head(1) + '<section class="big"><div class="w"><small>' + T(TH.tl) + '</small><h2>' + T(TH.t) + '</h2><div class="two">' + map(TH.two, function (x) { return '<div><h3>' + T(x[0]) + '</h3><p>' + T(x[1]) + '</p></div>'; }) + '</div></div></section>' +
        band(h2(TH.vh) + '<div class="vals">' + map(TH.v, function (v, i) { return '<article class="v' + (i + 1) + '"><h3>' + T(v[0]) + '</h3>' + pic(v[4], v[2], { nocap: 1 }) + '<p class="d">' + T(v[1]) + '</p><p class="em"><small>' + T(TH.where) + '</small><span>' + T(v[2]).replace(/(\D), /g, '$1</span><span>') + '</span></p><p class="ca"><small>' + T(TH.care) + '</small>' + T(v[3]) + '</p></article>'; }) + '</div>') +
        band(h2(TH.ph, TH.pl) + '<ol class="prin">' + map(TH.p, function (p) { return '<li><h3>' + T(p[0]) + '</h3><p>' + T(p[1]) + '</p></li>'; }) + '</ol>', 'tint') + next(1);
    },
    floors: function () {
      return head(2) + band('<div class="tower"><p class="up">' + T(FP.up) + '</p>' + map(FP.rows, function (r) { var t = r[0] === 1 ? 'lobby' : 'floor-' + r[0]; return '<a href="#' + t + '"><b>' + r[0] + '</b>' + (r[5] ? '<img src="' + IMG(r[5]) + '" alt="" loading="lazy">' : '<img src="' + IMG('s60_1') + '" alt="" loading="lazy">') + '<span class="n"><small>' + T(r[1]) + (r[6] ? '*' : '') + '</small><strong>' + T(r[2]) + '</strong></span><span class="md">' + T(r[3]) + '</span><span class="tm">' + T(r[4]) + '</span></a>'; }) + '</div><p class="fine">' + T(FP.note) + '</p>') +
        band(h2(FP.ct, FP.cs) + '<div class="bars">' + map(FP.dur, function (d) { return '<div><span>' + flr(d[0]) + '</span><i style="--d:' + d[1] / 7 + '"></i><b>' + d[1] + T(UI.min) + '</b></div>'; }) + '</div><p class="fine">' + T(FP.cn) + '</p>', 'tint') +
        band('<div class="two"><div>' + h2(FP.kt) + dl(FP.k.map(function (k) { return [k[0], k[1]]; })) + '</div><div>' + h2(FP.ot) + '<ul>' + map(FP.o, function (o) { return '<li>' + T(o) + '</li>'; }) + '</ul></div></div>') + next(2);
    },
    exhibits: function () {
      var at = FLOORS.map(function (f) { return f.f; }).indexOf(fno), f = FLOORS[at], pv = FLOORS[at - 1], nx = FLOORS[at + 1];
      return head(3).replace('class="vh"', 'class="vh slim"') + '<div class="tabs"><div class="w"><nav class="chips scroll" aria-label="' + T(UI.jump) + '">' + map(FLOORS, function (x) { return '<a href="#floor-' + x.f + '"' + (x === f ? ' aria-current="page"' : '') + '>' + (LANG === 2 ? x.f + 'F' : flr(x.f)) + '</a>'; }) + '</nav><div class="seg" role="tablist"><button type="button" role="tab" data-side="0"><b>BEFORE</b> <span>' + T(UI.before) + '</span></button><button type="button" role="tab" data-side="1"><b>AFTER</b> <span>' + T(UI.after) + '</span></button><i></i></div></div></div>' + floor(f) +
        '<nav class="next duo">' + (pv ? '<a class="pv" href="#floor-' + pv.f + '"><span>' + T(UI.prevf) + '</span><b>' + flr(pv.f) + ' ' + T(pv.title) + '</b></a>' : '<a class="pv" href="#floors"><span>' + T(UI.prev) + ' 3</span><b>' + T(MENU[2][2]) + '</b></a>') + (nx ? '<a href="#floor-' + nx.f + '"><span>' + T(UI.nextf) + '</span><b>' + flr(nx.f) + ' ' + T(nx.title) + '</b></a>' : '<a href="#' + MENU[4][0] + '"><span>' + T(UI.next) + ' 5</span><b>' + T(MENU[4][2]) + '</b></a>') + '</nav>';
    },
    lobby: function () {
      var l = LB, mk = '';
      for (var k in l.L) mk += mark(l.L[k][0], l.L[k][1], k, 'd'); mk += mark(l.ex[0], l.ex[1], T(UI.exit), 't') + mark(l.el[0], l.el[1], T(UI.lift), 't');
      return head(4) + band('<div class="blk"><h3><b>D1</b>' + T(l.a.n) + '</h3><p>' + T(l.a.t) + '</p></div>' + player({ s: 'start' })) +
        band('<div class="blk"><h3><b>D2</b>' + T(l.b.n) + '</h3><p>' + T(l.b.t) + '</p></div>' + player({ s: 'kids' }) + table(l.h, l.k), 'tint') +
        band(h2(UI.plan) + pic('s60_1', UI.noscale, { mk: mk, c: 'plan' })) + next(4);
    },
    records: function () {
      var r = FLOORS.map(function (f) { return [f, f.A.filter(function (a) { return a.k === 'r'; })[0]]; }).filter(function (x) { return x[1]; });
      return head(5) + band(player({ s: 'journey' })) + band('<div class="recs">' + map(r, function (x, i) { return '<article>' + pic('s61_' + (i + 1), RC.o[i]) + '<h3><b>' + flr(x[0].f) + '</b> ' + T(x[1].n) + '</h3><p>' + T(x[1].t) + '</p></article>'; }) + '</div>', 'tint') + band(dl(RC.r)) + next(5);
    },
    tech: function () {
      var X = TC.x, ph = ['s0', 's1', 's2'];
      var card = function (k) { var x = X[k]; return '<article class="tk"><h3><b class="ph' + x[0] + '">' + T(TC[ph[x[0]]]) + '</b>' + T(x[1]) + '</h3>' + player({ s: k, on: k === 'oled' ? 1 : undefined, room: k === 'oled' ? 's24_off' : undefined, full: k === 'oled' ? 1 : undefined }) + dl([[TC.fl, x[2]], [TC.use, x[3]], [x[0] === 2 ? TC.con : TC.ref, x[4]]]) + '</article>'; };
      return head(6) + band(h2(TC.map) + '<div class="mat">' + map(TC.m, function (m) { return '<div><b>' + T(m[0]) + '</b><p>' + map(m[1], function (k) { return '<span class="ph' + X[k][0] + '">' + T(X[k][1]) + '</span>'; }) + '</p></div>'; }) + '</div><p class="keys"><span class="ph1">' + T(TC.s1) + '</span><span class="ph2">' + T(TC.s2) + '</span><span class="ph0">' + T(TC.s0) + '</span></p><p class="fine">' + T(TC.note) + '</p>') +
        band(h2(TC.t1, TC.l1) + '<div class="tks">' + map(['wallet', 'guide', 'robot', 'holo', 'ar', 'oled'], card) + '</div>', 'tint') + band(h2(TC.t2, TC.l2) + '<div class="tks">' + map(['locate', 'crowd', 'scan', 'replica', 'mural', 'naked', 'storage'], card) + '</div>') + next(6);
    },
    moves: function () {
      return head(7) + band('<div class="mvs">' + map(FLOORS, function (f) {
        var r = MV.r.filter(function (x) { return x[0] === f.f; }); if (!r.length) return '';
        return '<article><div class="mvp">' + pic(f.P.img, flr(f.f) + ' ' + T(UI.plan).replace(/&amp;/g, '&'), { mk: map(r, function (x) { return mark(f.P.L[x[1]][0], f.P.L[x[1]][1], x[1], 'a'); }), nocap: 1 }) + '</div><div><h2>' + flr(f.f) + '</h2>' + map(r, function (x) { return '<div class="mv"><h3><b>' + x[1] + '</b>' + T(x[2]) + '</h3>' + dl([[MV.h[0], x[3]], [MV.h[1], x[4]], [MV.h[2], x[5]]]) + (x[6] ? '<p class="orig">' + T(MV.o) + '</p>' : '') + '</div>'; }) + '</div></article>';
      }) + '</div><p class="fine">' + T(MV.n) + '</p>') + next(7);
    },
    steps: function () {
      return head(8) + band('<ol class="flow">' + map(ST.s, function (s) { return '<li><h3>' + T(s[0]) + '</h3><p>' + T(s[1]) + '</p></li>'; }) + '</ol><p class="fine">' + T(ST.sn) + '</p>') +
        band(h2(ST.pt) + '<div class="three">' + map(ST.p, function (p) { return '<article>' + pic(p[3], p[1], { nocap: 1 }) + '<h3><b>' + flr(p[0]) + '</b> ' + T(p[1]) + '</h3><p>' + T(ST.ph[1]) + ': ' + T(p[2]) + '</p></article>'; }) + '</div>', 'tint') +
        band(h2(ST.ct, ST.cl) + table(['항목|Зүйл|Item', '시기|Үе шат|Stage'].concat(ST.ch), ST.c) + '<p class="fine">' + T(ST.cn) + '</p>') +
        band(h2(ST.qt, ST.ql) + '<ol class="ask">' + map(ST.q, function (q) { return '<li><h3>' + T(q[0]) + '</h3><p>' + T(q[1]) + '</p><b>' + (/^[\d, -]+$/.test(q[2]) ? (LANG === 2 ? 'Floors ' + q[2] : q[2] + T(UI.floor)) : T(q[2])) + '</b></li>'; }) + '</ol>', 'tint') + next(8);
    }
  };

  function planA(f) {
    var P = f.P, mk = '', k, e = {}; (P.est || []).forEach(function (n) { e[n] = 1; });
    for (k in P.L) mk += mark(P.L[k][0], P.L[k][1], k, /^D/.test(k) ? 'd' : /^[A-Z]/.test(k) ? 'a' : e[k] ? 'e' : '');
    if (P.ex) mk += mark(P.ex[0], P.ex[1], T(UI.exit), 't'); if (P.el) mk += mark(P.el[0], P.el[1], T(UI.lift), 't');
    return '<div class="pa"><h3 class="sec">' + T(UI.plan) + '</h3><p>' + T(P.lead) + '</p>' + pic(P.img, UI.plan, { mk: mk, c: 'plan', nocap: 1 }) +
      '<p class="keys"><span><i class="mk d">D</i>' + T(UI.cont) + '</span><span><i class="mk">1</i>' + T(UI.cur) + '</span><span><i class="mk e">1</i>' + T(UI.est) + '</span>' + (P.M && P.M.length ? '<span><i class="mk a">A</i>' + T(UI.mv) + '</span>' : '') + '</p>' +
      table([UI.no, UI.cont, UI.place, UI.rel], P.D) + '<div class="two"><div><h4>' + T(UI.items) + '</h4><ol class="it">' + map(P.I, function (x) { return '<li>' + T(x) + '</li>'; }) + '</ol></div><div>' + (P.M && P.M.length ? '<h4>' + T(UI.mv) + '</h4>' + dl(P.M) : '') + '<p class="fine">' + (P.n ? T(P.n) + '. ' : '') + T(UI.noscale) + '</p></div></div></div>';
  }
  function floor(f) {
    var B = f.B, one = {};
    return '<section class="floor" id="fl-' + f.f + '" data-f="' + f.f + '"><header><div class="w"><b class="no">' + f.f + '<small>' + (LANG === 2 ? 'F' : T(UI.floor)) + '</small></b><div class="ti"><p>' + T(f.hall) + (f.star ? ' *' : '') + '</p><h2>' + T(f.title) + '</h2><p>' + T(f.lead) + '</p></div>' +
      '<dl><div class="bb"><dt>BEFORE</dt><dd>' + T(f.bsum) + '</dd></div><div class="aa"><dt>AFTER</dt><dd>' + T(f.asum) + '</dd></div><div><dt>' + T(UI.value) + '</dt><dd>' + T(f.val) + '</dd></div></dl>' + (f.star ? '<p class="fine">* ' + T(UI.star) + '</p>' : '') + '</div></header>' +
      '<div class="w">' + compare(f.cmp) + '<p class="cap">' + T(f.cmp[2]) + '. ' + T(UI.drag) + '</p></div>' +
      '<div class="track"><div class="tin"><div class="pn b" role="tabpanel" aria-label="BEFORE"><div class="w"><h3 class="ph"><b class="tag before">BEFORE</b>' + T(UI.B) + '</h3><p>' + T(B.lead) + '</p><div class="bmap">' +
      pic(B.img, UI.planB, { mk: map(B.pts, function (p) { return mark(p[1], p[2], p[0], p[3] ? 'e' : 'g'); }), c: 'plan' }) + '<div class="pts">' + map(B.pts, function (p) { return '<div>' + pic(p[4], p[5], { nocap: 1 }) + '<h4><i class="mk ' + (p[3] ? 'e' : 'g') + '">' + p[0] + '</i>' + T(p[5]) + '</h4><p>' + T(p[6]) + '</p></div>'; }) + '</div></div>' + (B.note ? '<p class="fine">' + T(B.note) + '</p>' : '') +
      (B.gal && B.gal.length ? '<h3 class="sec">' + T(UI.gal) + '</h3><div class="gal">' + map(B.gal, function (g) { return pic(g[0], g[1]); }) + '</div>' : '') + '</div></div>' +
      '<div class="pn a" role="tabpanel" aria-label="AFTER"><div class="w"><h3 class="ph"><b class="tag after">AFTER</b>' + T(UI.A) + '</h3>' + (f.view ? pic(f.view[0], f.view[1], { c: 'view' }) : '') +
      '<ol class="ord" aria-label="' + T(UI.order) + '">' + map(f.order || [], function (o) { return '<li>' + T(o) + '</li>'; }) + '</ol>' + map(f.A, function (a) { return block(a); }) +
      (f.T && f.T.length ? '<h3 class="sec">' + T(UI.tech) + '</h3><div class="tks">' + map(f.T, function (k) { var x = TC.x[k]; return '<article class="tk"><h3><b class="ph' + x[0] + '">' + T(TC['s' + x[0]]) + '</b>' + T(x[1]) + '</h3>' + player({ s: k }) + '<p>' + T(x[3]) + '</p></article>'; }) + '</div>' : '') + planA(f) + '</div></div></div></div></section>';
  }
  function block(a) {
    return '<article class="blk k-' + a.k + '"><h3><b>' + a.d + '</b>' + T(a.n) + '<small>' + T(KIND[a.k]) + (a.m ? ' ' + a.m + T(UI.min) : '') + (a.add ? ', ' + T(UI.add) : '') + '</small></h3><p>' + T(a.t) + '</p>' + (a.p ? player(a.p) : '') +
      (a.steps ? '<ol class="flow">' + map(a.steps, function (s) { return '<li><h4>' + T(s[0]) + '</h4><p>' + T(s[1]) + '</p></li>'; }) + '</ol>' : '') +
      (a.ph && a.ph.length === 1 && a.r ? '<div class="pair">' + pic(a.ph[0][0], a.ph[0][1]) + dl(a.r) + '</div>' : (a.ph && a.ph.length ? '<div class="phs n' + a.ph.length + '">' + map(a.ph, function (p) { return pic(p[0], p[1]); }) + '</div>' : '') +
      (a.r ? dl(a.r) : '')) + (a.tb ? '<h4>' + T(a.tb.cap) + '</h4>' + (a.tb.sub ? '<p>' + T(a.tb.sub) + '</p>' : '') + table(a.tb.h, a.tb.b) + (a.tb.n ? '<p class="fine">' + T(a.tb.n) + '</p>' : '') : '') + '</article>';
  }

  /* 좌우 넘기기 */
  function fit(tr) { var p = tr.firstChild.children[side]; if (p) tr.style.height = p.offsetHeight + 'px'; }
  function setSide(n, still) {
    var secs = $$('.floor'); if (!secs.length) return; var bar = $('.tabs').getBoundingClientRect().bottom, cur = null, y = 0;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < bar + 200) cur = s; });
    if (cur) y = cur.getBoundingClientRect().top;
    var changed = n !== side; side = n;
    $$('.seg [data-side]').forEach(function (b, i) { b.setAttribute('aria-selected', i === n); }); $('.seg').dataset.on = n;
    if (!still) $$('.floor .cmp').forEach(function (c) { c.classList.add('ease'); c.style.setProperty('--x', n ? '0%' : '100%'); $('input', c).value = n ? 0 : 100; });
    secs.forEach(function (s) {
      var tr = $('.track', s); [].forEach.call(tr.firstChild.children, function (p, i) { p.inert = i !== n; }); fit(tr);
      tr.firstChild.style.transition = still || s !== cur ? 'none' : ''; tr.firstChild.style.transform = 'translateX(' + -100 * n + '%)';
    });
    if (cur && changed) { // 보던 층을 유지하고, 본문 깊은 곳이면 해당 면의 첫머리로
      var d = cur.getBoundingClientRect().top - y; if (d) window.scrollBy(0, d);
      var top = $('.track', cur).getBoundingClientRect().top; if (top < bar) window.scrollBy(0, top - bar);
    }
  }
  var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var t = e.target.closest('.track'); if (t && t.firstChild.children[side] === e.target) fit(t); }); });
  /* 그리기와 이동 */
  function chrome() {
    document.documentElement.lang = CODE[LANG]; document.title = T(UI.doc).replace(/&amp;/g, '&');
    $('#brand').innerHTML = '<b>' + T(UI.site) + '</b><span>' + T(UI.doc) + '</span>';
    $('#menu').innerHTML = map(MENU, function (m, i) { return '<a href="#' + m[0] + '"' + (m[0] === view ? ' aria-current="page"' : '') + '><b>' + (i + 1) + '</b>' + T(m[1]) + '</a>'; });
    $('#burger').textContent = T(UI.menu); $$('#lang button').forEach(function (b, i) { b.setAttribute('aria-pressed', i === LANG); });
    $('#foot').innerHTML = '<b>' + T(UI.site) + '</b><span>' + T(UI.doc) + ' · ' + T(UI.date) + '</span><span>' + T(UI.three) + '</span>';
  }
  function render(keep) {
    var y = scrollY, h = (location.hash || '#home').slice(1), fl = /^floor-(\d)$/.exec(h), v = fl ? 'exhibits' : V[h] ? h : 'home', frac = document.documentElement.scrollHeight;
    if (fl && FLOORS.some(function (f) { return f.f === +fl[1]; })) fno = +fl[1]; else if (h === 'exhibits') fno = 3;
    view = v; opts = []; closeModal(); chrome(); main.className = 'v-' + v; main.innerHTML = V[v](); mountPlayers(main, opts);
    if (v === 'exhibits') {
      ro.disconnect(); $$('.pn').forEach(function (p) { ro.observe(p); });
      $$('.track').forEach(function (tr) { // 손가락으로 좌우 넘기기
        var x = null, y = 0;
        tr.addEventListener('touchstart', function (e) { x = e.touches.length === 1 && !e.target.closest('input,.scroll') ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
        tr.addEventListener('touchend', function (e) { if (x === null) return; var d = e.changedTouches[0].clientX - x, v = Math.abs(e.changedTouches[0].clientY - y); x = null; if (Math.abs(d) > 70 && v < 50) { var n = d < 0 ? 1 : 0; if (n !== side) setSide(n); } });
      });
      setSide(side, 1);
    }
    if (keep) window.scrollTo(0, y / frac * document.documentElement.scrollHeight); else window.scrollTo(0, 0);
    var on = $('.chips [aria-current]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.clientWidth / 2 + 30;
  }

  /* 크게 보기 */
  var md = $('#modal'), box = $('#mbox'), list = [], at = 0, home = null, back = null;
  function show(i) { at = (i + list.length) % list.length; var b = list[at]; box.className = ''; box.innerHTML = '<div class="im">' + b.innerHTML.replace(/loading="lazy"/, '') + '</div>'; $('#mcap').textContent = b.dataset.cap; $$('#modal .nv').forEach(function (n) { n.hidden = list.length < 2; }); size(); }
  function size() { var w = $('.im', box); if (!w) return; var im = $('img', w), go = function () { var r = im.naturalWidth / im.naturalHeight; if (r) w.style.width = Math.min(box.clientWidth, box.clientHeight * r) + 'px'; }; im.complete ? go() : im.onload = go; }
  function open() { back = document.activeElement; md.hidden = false; document.documentElement.classList.add('lock'); $('#mclose').textContent = T(UI.close); $('#mprev').setAttribute('aria-label', T(UI.prev)); $('#mnext').setAttribute('aria-label', T(UI.next)); $('#mclose').focus(); }
  function closeModal() { if (md.hidden) return; if (home) { home[1].replaceWith(home[0]); home = null; } md.hidden = true; box.innerHTML = ''; document.documentElement.classList.remove('lock'); if (back && back.isConnected) back.focus({ preventScroll: true }); }
  window.openStage = function (st) { // 재생 화면을 그대로 옮겨 크게 본다
    if (home) return closeModal(); var pl = st.closest('.player'), ph = document.createElement('div'); ph.style.height = pl.offsetHeight + 'px'; list = []; open();
    home = [pl, ph]; pl.replaceWith(ph); box.className = 'live'; box.innerHTML = ''; box.append(pl); $('#mcap').textContent = ''; $$('#modal .nv').forEach(function (n) { n.hidden = true; });
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button,a'); if (!b) { if (e.target === md || e.target === box) closeModal(); return; }
    if (b.classList.contains('pic')) { var r = b.closest('.pn') || main; list = $$('.pic', r); open(); show(list.indexOf(b)); }
    else if (b.dataset.side) setSide(+b.dataset.side);
    else if (b.closest('#lang')) { LANG = +b.dataset.l; store.set('ckm-lang', LANG); render(1); }
    else if (b.id === 'burger') { var o = document.body.classList.toggle('nav'); b.setAttribute('aria-expanded', o); }
    else if (b.id === 'mclose') closeModal(); else if (b.id === 'mprev') show(at - 1); else if (b.id === 'mnext') show(at + 1);
    if (b.tagName === 'A') { document.body.classList.remove('nav'); $('#burger').setAttribute('aria-expanded', false); if (b.getAttribute('href') === location.hash) render(); }
  });
  document.addEventListener('input', function (e) { var c = e.target.closest('.cmp'); if (c) { c.classList.remove('ease'); c.style.setProperty('--x', e.target.value + '%'); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); document.body.classList.remove('nav'); }
    if (!md.hidden && list.length && e.key === 'ArrowLeft') show(at - 1); if (!md.hidden && list.length && e.key === 'ArrowRight') show(at + 1);
    if (!md.hidden && e.key === 'Tab') { var f = $$('button:not([hidden]),input', md), a = document.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  });
  var tx = null; box.addEventListener('touchstart', function (e) { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (tx === null || !list.length) return; var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) show(at + (d < 0 ? 1 : -1)); tx = null; });
  addEventListener('resize', size); addEventListener('hashchange', function () { render(); });
  var l = store.get('ckm-lang'); if (l && /^[012]$/.test(l)) LANG = +l;
  render(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { redrawAll(); });
})();
