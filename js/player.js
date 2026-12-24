/* 재생기: 장면(SC)을 그리고, 전시실 사진 속 화면 자리에 맞추어 넣는다. */
(function () {
  'use strict';
  var all = [], active = null, raf = 0, last = 0;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* (0,0)-(w,h) 사각형을 네 꼭짓점(TL,TR,BR,BL)에 맞추는 matrix3d */
  function warp(w, h, q) {
    var x0 = q[0], y0 = q[1], x1 = q[2], y1 = q[3], x2 = q[4], y2 = q[5], x3 = q[6], y3 = q[7];
    var dx1 = x1 - x2, dy1 = y1 - y2, dx2 = x3 - x2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    var d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
    var a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, c = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    return 'matrix3d(' + [a / w, c / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',') + ')';
  }

  /* opt: {s 장면, room 사진, q 화면 자리, full, fg, glow, on, mode, cap} */
  window.playerHTML = function (opt, id) {
    var S = SC[opt.s], pw = opt.on !== undefined || opt.s === 'holo' || opt.s === 'ar', W = 1669, H = 941, h = '<div class="player" data-p="' + id + '">';
    if (opt.room) {
      if (opt.full) { W = S.w; H = S.h; }
      h += '<div class="stage room" style="aspect-ratio:' + W + '/' + H + '"><div class="in" data-w="' + W + '" style="width:' + W + 'px;height:' + H + 'px"><img src="' + IMG(opt.room) + '" alt="" style="width:' + W + 'px;height:' + H + 'px">';
      if (opt.full) h += '<canvas class="q" data-src="0,0,1,1" width="' + W + '" height="' + H + '"></canvas>';
      else opt.q.forEach(function (q) {
        var w = Math.round(S.w * q[1][2]), t = Math.round(S.h * q[1][3]);
        h += '<div class="scr ' + (q[2] === 'floor' ? 'ground' : q[2] || 'panel') + '" style="width:' + w + 'px;height:' + t + 'px;transform:' + warp(w, t, q[0].map(function (v, i) { return v * (i % 2 ? H : W) / 1000; })) + '"><canvas class="q" data-src="' + q[1].join() + '" width="' + w + '" height="' + t + '"></canvas></div>';
      });
      if (opt.glow) h += '<div class="glow" style="left:' + opt.glow[0] * W + 'px;top:' + opt.glow[1] * H + 'px;width:' + opt.glow[2] * W + 'px;height:' + opt.glow[2] * W * 1.5 + 'px"></div>';
      if (opt.fg) h += '<img class="fg" src="' + IMG(opt.fg) + '" alt="" style="width:' + W + 'px;height:' + H + 'px">';
      h += '</div><button class="bigstage" type="button">' + T(UI.big) + '</button></div>';
    }
    var close = !opt.room || !(opt.full || opt.s === 'buddha');
    h += '<div class="side"><div class="stage close"' + (close ? '' : ' hidden') + ' style="aspect-ratio:' + S.w + '/' + S.h + '"><canvas class="m" width="' + S.w + '" height="' + S.h + '"></canvas>' + '</div>';
    h += '<div class="ctl"><div class="btns"><button type="button" class="play">' + T(UI.play) + '</button><button type="button" class="stop">' + T(UI.stop) + '</button>';
    if (pw) h += '<button type="button" class="pw" role="switch" aria-checked="true"><i></i><span></span></button>';
    if (!opt.room) h += '<button type="button" class="bigstage in-row">' + T(UI.big) + '</button>';
    h += '</div><input class="seek" type="range" min="0" max="' + S.dur + '" step="0.05" value="0" aria-label="' + T(UI.play) + '">';
    if (S.ch) h += '<div class="chs">' + S.ch.map(function (c) { return '<button type="button" data-t="' + c[0] + '">' + esc(c[1][LANG]) + '</button>'; }).join('') + '</div>';
    (S.ctl || []).forEach(function (c) {
      if (c.type === 'opts') h += '<div class="opts" data-k="' + c.k + '">' + c.items.map(function (x, i) { return '<button type="button" data-v="' + i + '">' + esc(x[LANG]) + '</button>'; }).join('') + '</div>';
      if (c.type === 'range') h += '<label class="rng">' + esc(c.lab[LANG]) + '<input type="range" data-k="' + c.k + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.v + '"></label>';
      if (c.type === 'hands') h += '<div class="hands" data-k="' + c.k + '"><span>' + esc(c.lab[LANG]) + '</span>' + Array.apply(null, Array(c.n)).map(function (x, i) { return '<button type="button" data-v="' + (i + 1) + '" aria-label="' + esc(c.lab[LANG]) + ' ' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '</div>';
    });
    if (opt.mode !== undefined) h += '<div class="opts" data-k="mode"><button type="button" data-v="0">' + T(UI.modeDay) + '</button><button type="button" data-v="1">' + T(UI.modeShow) + '</button></div>';
    return h + '</div>' + (opt.cap ? '<p class="cap">' + T(opt.cap) + '</p>' : '') + '</div></div>';
  };

  function P(el, opt) {
    var S = SC[opt.s], me = this, s = { on: 1, play: 0, sel: 0, who: 0, lg: 0, hands: 0, rot: 40, ang: 0, dist: 0 };
    (S.ctl || []).forEach(function (c) { s[c.k] = c.v || 0; });
    if (opt.mode !== undefined) s.mode = opt.mode;
    this.el = el; this.S = S; this.s = s; this.opt = opt; this.t = S.poster; this.want = 1; this.stopped = true; this.vis = false; this.dirty = true;
    this.m = el.querySelector('canvas.m'); this.c = this.m.getContext('2d');
    this.qs = [].map.call(el.querySelectorAll('canvas.q'), function (k) { return { k: k, c: k.getContext('2d'), r: k.dataset.src.split(',').map(Number) }; });
    this.glow = el.querySelector('.glow');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('play')) me.toggle();
      else if (b.classList.contains('stop')) me.stop();
      else if (b.classList.contains('pw')) { me.want = me.want ? 0 : 1; if (calm) s.on = me.want; me.ui(); wake(); }
      else if (b.dataset.t) { me.seek(+b.dataset.t + .01); if (!s.play) { me.t = Math.min(S.dur, +b.dataset.t + 1.6); me.dirty = true; } me.ui(); wake(); }
      else if (b.dataset.v) {
        var k = b.parentNode.dataset.k, v = +b.dataset.v;
        if (k === 'hands') { v = s.hands >= v ? v - 1 : v; if (v && !s.play) { me.t = Math.min(me.t, 8.6); } }
        else if (k !== 'mode' && k !== 'who' && s.play) me.pause();
        s[k] = v; if (k === 'mode' && !s.play) me.t = S.poster;
        me.dirty = true; me.ui(); wake();
      } else if (b.classList.contains('bigstage')) openStage(b.parentNode);
    });
    el.addEventListener('input', function (e) {
      var i = e.target; if (i.classList.contains('seek')) me.seek(+i.value); else if (i.dataset.k) { if (s.play && i.dataset.k !== 'dist') me.pause(); s[i.dataset.k] = +i.value; me.dirty = true; } wake();
    });
    this.ui();
  }
  P.prototype = {
    seek: function (t) { this.t = Math.min(this.S.dur, t); this.stopped = false; this.dirty = true; },
    toggle: function () { this.s.play ? this.pause() : this.play(); },
    play: function () { if (active && active !== this) active.pause(); active = this; if (this.stopped || this.t >= this.S.dur) this.t = 0; this.stopped = false; this.s.play = 1; this.want = 1; last = 0; this.ui(); wake(); },
    pause: function () { var s = this.s; s.play = 0; if (s.selNow !== undefined && 'sel' in s && this.S.ctl && this.S.ctl.some(function (c) { return c.k === 'sel' && c.type === 'opts' && s.selNow < c.items.length; })) s.sel = s.selNow; if (active === this) active = null; this.dirty = true; this.ui(); wake(); },
    stop: function () { this.s.play = 0; if (active === this) active = null; this.t = this.S.poster; this.stopped = true; this.dirty = true; this.ui(); wake(); },
    ui: function () {
      var e = this.el, s = this.s, b = e.querySelector('.play'), w = e.querySelector('.pw'), me = this;
      b.textContent = T(s.play ? UI.pause : UI.play); b.classList.toggle('is', !!s.play);
      if (w) { w.setAttribute('aria-checked', this.want ? 'true' : 'false'); w.lastChild.textContent = this.want ? 'ON' : 'OFF'; w.setAttribute('aria-label', T(UI.on) + ' / ' + T(UI.off)); }
      e.querySelectorAll('.opts,.hands').forEach(function (g) { var v = s[g.dataset.k]; g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', g.className === 'hands' ? +x.dataset.v <= v : +x.dataset.v === v); }); });
      this.bar();
    },
    bar: function () {
      var e = this.el, t = this.t, k = -1; e.querySelector('.seek').value = t;
      if (this.S.ch) { this.S.ch.forEach(function (c, i) { if (t >= c[0]) k = i; }); if (k !== this.ck) { this.ck = k; e.querySelectorAll('.chs button').forEach(function (b, i) { b.classList.toggle('now', i === k); }); } }
    },
    draw: function () {
      var S = this.S, s = this.s, c = this.c, m = this.m;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, m.width, m.height); c.save(); S.draw(c, this.t, s); c.restore();
      this.qs.forEach(function (q) { q.c.clearRect(0, 0, q.k.width, q.k.height); q.c.drawImage(m, q.r[0] * m.width, q.r[1] * m.height, q.r[2] * m.width, q.r[3] * m.height, 0, 0, q.k.width, q.k.height); });
      this.el.style.setProperty('--on', s.on);
      if (this.glow && S.light) { var l = S.light(this.t, s); this.glow.style.background = 'radial-gradient(closest-side,' + l[0] + ',transparent)'; this.glow.style.opacity = l[1]; }
      this.dirty = false;
    }
  };
  function step(now) {
    raf = 0; var dt = last ? Math.min(.1, (now - last) / 1000) : 0, more = false; last = now;
    all.forEach(function (p) {
      var s = p.s;
      if (s.play) {
        if (!p.vis) { p.pause(); return; }
        p.t += dt; if (p.t >= p.S.dur) { if (p.S.loop) p.t = 0; else { p.t = p.S.dur; p.pause(); } } p.dirty = true; more = more || !!s.play; p.bar();
      }
      if (s.on !== p.want) { s.on += Math.sign(p.want - s.on) * Math.min(Math.abs(p.want - s.on), (dt || .016) * 1.8); p.dirty = true; more = true; }
      if (p.dirty && p.vis) p.draw();
    });
    if (more) { if (dt) GX.pace(dt * 1000); raf = requestAnimationFrame(step); } else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(step); }
  window.redrawAll = function () { all.forEach(function (p) { p.dirty = true; }); wake(); };
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var p = e.target._p; if (p) p.vis = e.isIntersecting; }); wake(); }, { rootMargin: '200px 0px' });
  var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var i = e.target.querySelector('.in'); if (i) i.style.transform = 'scale(' + e.contentRect.width / i.dataset.w + ')'; }); });
  window.mountPlayers = function (root, opts) {
    all.forEach(function (p) { io.unobserve(p.el); }); ro.disconnect(); active = null;
    all = [].map.call(root.querySelectorAll('.player'), function (el) { var p = el._p = new P(el, opts[el.dataset.p]); io.observe(el); el.querySelectorAll('.stage.room').forEach(function (r) { ro.observe(r); }); return p; });
    window.PL = all; wake();
  };
})();
