/* 입체 표현 도구. 외부 라이브러리 없이 WebGL로 그린 뒤 2D 화면에 옮긴다.
   그림 자료는 js/tx/묶음.js 에 들어 있고 처음 쓸 때 한 번만 불러온다(TXM: 그림 이름 → 묶음 이름). */
var TXD = window.TXD || {}, GX = (function () {
  'use strict';
  var W = 1600, H = 900, imgs = {}, texs = {}, asked = {}, progs = {}, bufs = {}, cv, gl = null, tried = false, cw = 0, ch = 0, q = 1, slow = 0;

  function bundle(b, fn) {
    if (window.TXB && TXB[b]) return fn && fn();
    var a = asked[b]; if (a) { if (fn) a.push(fn); return; }
    a = asked[b] = fn ? [fn] : [];
    var s = document.createElement('script'), e = document.getElementById('tx-' + b), done = function () { a.forEach(function (f) { f(); }); };
    if (e) { s.textContent = e.textContent; document.head.appendChild(s); e.remove(); setTimeout(done, 0); return; } // 오프라인 파일: 문서 안에 들어 있다
    s.src = 'js/tx/' + b + '.js'; s.onload = done; s.onerror = function () { delete asked[b]; }; document.head.appendChild(s);
  }
  function idle() { var k; for (k in asked) if (!(window.TXB && TXB[k])) return false; for (k in imgs) if (imgs[k] instanceof Image && !imgs[k].ok) return false; return true; }
  function redraw() { if (window.redrawAll) redrawAll(); }
  /* 다 불러온 Image를 돌려준다. 아직이면 null */
  function img(n) {
    var i = imgs[n]; if (i) return i.ok ? i : null;
    if (!TXD[n]) { if (window.TXM && TXM[n]) bundle(TXM[n], function () { img(n); }); return null; }
    i = imgs[n] = new Image(); i.onload = function () { i.ok = true; redraw(); }; i.src = TXD[n]; return null;
  }
  function raw(n) { // 점 자료 등 이진 자료
    if (imgs[n]) return imgs[n]; if (!TXD[n]) { if (window.TXM && TXM[n]) bundle(TXM[n], redraw); return null; }
    var s = atob(TXD[n]), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return imgs[n] = u.buffer;
  }
  function need() { var ok = true, i; for (i = 0; i < arguments.length; i++) if (!img(arguments[i])) ok = false; return ok; }

  function start() {
    if (tried) return gl; tried = true;
    cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var o = { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    try { gl = cv.getContext('webgl2', o) || cv.getContext('webgl', o); } catch (e) { gl = null; }
    if (gl && !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) gl = null;
    if (!gl) return null;
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); texs = {}; progs = {}; bufs = {}; gl = null; });
    cv.addEventListener('webglcontextrestored', function () { tried = false; redraw(); });
    return gl;
  }
  function tex(n) {
    if (texs[n]) return texs[n]; var i = img(n); if (!i) return null;
    var t = gl.createTexture(), g2 = window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (g2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    t.w = i.naturalWidth; t.h = i.naturalHeight; return texs[n] = t;
  }
  var HEAD = 'precision highp float;\nfloat h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n' +
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\n' +
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}\nfloat sat(float x){return clamp(x,0.,1.);}\n';
  var QV = 'attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}';
  function prog(k, vs, fs) {
    if (progs[k]) return progs[k];
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs || QV], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, HEAD + x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('shader ' + k + ': ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.linkProgram(p); p.u = {}; p.at = {}; return progs[k] = p;
  }
  function uni(p, o) {
    var unit = 0; o.pq = q; for (var k in o) { var v = o[k]; if (p.u[k] === undefined) p.u[k] = gl.getUniformLocation(p, k); var l = p.u[k]; if (l === null) continue;
      if (typeof v === 'number') gl.uniform1f(l, v); else if (v instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unit++); }
      else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else if (v.length === 9) gl.uniformMatrix3fv(l, false, v); }
  }
  function attr(p, n, size, type, norm, stride, offs) { var l = p.at[n]; if (l === undefined) l = p.at[n] = gl.getAttribLocation(p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type, norm, stride, offs); }
  function noattr() { for (var i = 0; i < 6; i++) gl.disableVertexAttribArray(i); }
  function buf(k, data, kind) { if (!bufs[k]) { bufs[k] = gl.createBuffer(); gl.bindBuffer(kind || gl.ARRAY_BUFFER, bufs[k]); gl.bufferData(kind || gl.ARRAY_BUFFER, data(), gl.STATIC_DRAW); } gl.bindBuffer(kind || gl.ARRAY_BUFFER, bufs[k]); }

  /* w×h 크기로 새 그림을 시작 */
  function begin(w, h) { if (!start()) return false; cw = Math.min(W, w | 0); ch = Math.min(H, h | 0); gl.viewport(0, 0, cw * q, ch * q); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, cw * q, ch * q); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); return true; }
  function end(c, x, y, w, h, op) { c.save(); if (op) c.globalCompositeOperation = op; c.drawImage(cv, 0, H - ch * q, cw * q, ch * q, x, y, w, h); c.restore(); }
  /* 느린 기기에서는 입체 화면의 해상도를 낮춘다. ms: 앞 장면과의 간격 */
  function pace(ms) { if (q < 1 || ms > 400) return; slow = ms > 48 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24) q = .6; }
  function add(on) { gl.blendFunc(gl.ONE, on ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); }
  /* 화면 전체에 셰이더 하나 */
  function fill(k, fs, o) { var p = prog(k, null, fs); gl.useProgram(p); noattr(); buf('quad', function () { return new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]); }); attr(p, 'a', 2, gl.FLOAT, false, 0, 0); o.res = [cw, ch]; uni(p, o); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  /* 사진을 깊이 지도로 부풀려 입체로 돌린다. o: {n 이름, x,y 중심(px), s 높이(px), rx,ry,rz, th 두께, L 빛 방향, amb,dif,spec, bump, a 투명도, holo, tint, t} */
  var N = 110, RV = 'attribute vec2 a;uniform sampler2D D;uniform vec2 res,pos;uniform float s,asp,th;uniform mat3 R;varying vec2 uv;varying float dz;void main(){uv=a;dz=texture2D(D,a).r;vec3 p=vec3((a.x-.5)*asp,.5-a.y,(dz-.35)*th);p=R*p;float w=1.-p.z*.32;vec2 q=pos/res*2.-1.;q.y=-q.y;gl_Position=vec4(q*w+p.xy*s*2./res,-p.z*.5*w,w);}';
  var RF = 'uniform sampler2D T,D;uniform mat3 R;uniform vec3 L,tint;uniform vec2 px,dpx;uniform float asp,th,amb,dif,spec,bump,al,holo,t,gloss,cut;varying vec2 uv;varying float dz;\n' +
    'float lm(vec2 u){return dot(texture2D(T,u).rgb,vec3(.33,.5,.17));}\nvoid main(){vec4 c=texture2D(T,uv);float a=cut>0.?smoothstep(.30,.62,c.a):c.a;if(a<.02)discard;vec3 col=c.rgb/max(c.a,.01);\n' +
    'float zx=(texture2D(D,uv+vec2(dpx.x,0.)).r-texture2D(D,uv-vec2(dpx.x,0.)).r)*th/(2.*dpx.x*asp),zy=(texture2D(D,uv+vec2(0.,dpx.y)).r-texture2D(D,uv-vec2(0.,dpx.y)).r)*th/(2.*dpx.y);\n' +
    'float bx=lm(uv+vec2(px.x,0.))-lm(uv-vec2(px.x,0.)),by=lm(uv+vec2(0.,px.y))-lm(uv-vec2(0.,px.y));vec3 n=normalize(vec3(-zx*.8-bx*bump,zy*.8+by*bump,1.));n=normalize(R*n);\n' +
    'float d=max(dot(n,normalize(L)),0.);vec3 hv=normalize(normalize(L)+vec3(0.,0.,1.));float sp=pow(max(dot(n,hv),0.),gloss)*spec;vec3 o=col*(amb+dif*d)*tint+sp*mix(vec3(1.,.96,.88),col*1.6,.45);\n' +
    'if(holo>0.){float g=dot(col,vec3(.3,.55,.15)),rim=pow(1.-abs(n.z),1.6),y=gl_FragCoord.y;float sl=.62+.38*sin(y*1.5-t*7.),band=smoothstep(.0,.05,abs(fract(uv.y*.7+t*.16)-.5)-.44);float fl=.93+.07*sin(t*41.)*sin(t*17.);\n' +
    'vec3 h=mix(vec3(.05,.34,.75),vec3(.72,1.,1.),smoothstep(.06,.75,g))*(.28+1.15*g)+col*.22*holo+vec3(.25,.8,1.)*rim*.9+vec3(.5,.95,1.)*band*.35;o=h*sl*fl*tint;a*=.92;}\n' +
    'gl_FragColor=vec4(o*a*al,a*al*(holo>0.?.55:1.));}';
  function rot(rx, ry, rz) { var a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz || 0), f = Math.sin(rz || 0); // 열 우선
    return [c * e + d * b * f, a * f, -d * e + c * b * f, -c * f + d * b * e, a * e, d * f + c * b * e, d * a, -b, c * a]; }
  function relief(o) {
    var T = tex(o.n), D = tex(o.n + '_d'); if (!T || !D) return false;
    var p = prog('relief', RV, RF); gl.useProgram(p); noattr(); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    buf('grid', function () { var v = new Float32Array((N + 1) * (N + 1) * 2), k = 0; for (var j = 0; j <= N; j++) for (var i = 0; i <= N; i++) { v[k++] = i / N; v[k++] = j / N; } return v; }); attr(p, 'a', 2, gl.FLOAT, false, 0, 0);
    buf('gridi', function () { var v = new Uint16Array(N * N * 6), k = 0; for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var a = j * (N + 1) + i; v[k++] = a; v[k++] = a + N + 1; v[k++] = a + 1; v[k++] = a + 1; v[k++] = a + N + 1; v[k++] = a + N + 2; } return v; }, gl.ELEMENT_ARRAY_BUFFER);
    var d = function (v, z) { return v === undefined ? z : v; };
    uni(p, { T: T, D: D, res: [cw, ch], pos: [o.x, o.y], s: o.s, asp: T.w / T.h, th: d(o.th, .4), R: rot(o.rx || 0, o.ry || 0, o.rz || 0), L: o.L || [-.5, .6, .8], tint: o.tint || [1, 1, 1], px: [1.2 * (o.blur || 1) / T.w, 1.2 * (o.blur || 1) / T.h], dpx: [1.5 / D.w, 1.5 / D.h], amb: d(o.amb, .62), dif: d(o.dif, .55), spec: d(o.spec, .12), gloss: d(o.gloss, 24), bump: d(o.bump, 1.2), al: d(o.a, 1), holo: o.holo || 0, t: o.t || 0, cut: d(o.cut, 1) });
    gl.drawElements(gl.TRIANGLES, N * N * 6, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST); return true;
  }
  /* 사진 한 장과 깊이 지도로 시점을 조금 옮긴다. o: {n, d 깊이 이름, x,y 이동(-1~1), z 다가가기, cx,cy 다가가는 점, k 세기, b 밝기} */
  var PF = 'uniform sampler2D T,D;uniform vec2 mv,ce;uniform float zoom,k,br,cz;varying vec2 uv;void main(){vec2 u=ce+(uv-ce)/zoom,q=u;for(int i=0;i<14;i++){float d=texture2D(D,q).r;vec2 s=u-(mv*k*(d-.45))-(u-ce)*(zoom-1.)*(d-.5)*cz;q=mix(q,s,.6);}gl_FragColor=vec4(texture2D(T,q).rgb*br,1.);}';
  function para(o) { var T = tex(o.n), D = tex(o.d || o.n + '_d'); if (!T || !D) return false; fill('para', PF, { T: T, D: D, mv: [o.x || 0, o.y || 0], ce: [o.cx === undefined ? .5 : o.cx, o.cy === undefined ? .5 : o.cy], zoom: 1 + (o.z || 0), k: o.k || .03, cz: o.dz === undefined ? .55 : o.dz, br: o.b === undefined ? 1 : o.b }); return true; }

  return { idle: idle, pace: pace, img: img, raw: raw, need: need, bundle: bundle, start: start, tex: tex, prog: prog, uni: uni, attr: attr, noattr: noattr, buf: buf, begin: begin, end: end, add: add, fill: fill, relief: relief, para: para, rot: rot, gl: function () { return gl; }, W: W, H: H };
})();
