/* 7층 불타고 남은 조각: 화재 → 달빛 아래 남은 조각 → 빛 입자가 제자리를 찾음 → 되살아난 사원 */
(function (K) {
  'use strict';
  var sg = K.sg, cl = K.cl, mix = K.mix, tx = K.tx, box = K.box, glow = K.glow;
  var FS = 'uniform sampler2D F,Q,Y,C,M,D;uniform float t,ty;varying vec2 uv;\n' +
    'void main(){float zm=1.015+.055*smoothstep(0.,20.,t);vec2 ce=vec2(.48,.55);vec2 u=ce+(uv-ce)/zm;float dp=texture2D(D,u).r;u-=vec2(sin(t*.22)*.016,0.)*(dp-.45);\n' +
    'vec3 m=texture2D(M,u).rgb;float in_=smoothstep(.75,.98,m.r)*smoothstep(.02,.07,m.g);vec3 col=vec3(0.);float gr=h1(uv*731.+fract(t))-.5;\n' +
    'if(t<4.9){float gw=smoothstep(-.6,1.6,t)*(1.-.75*smoothstep(3.4,4.8,t));vec2 hz=(vec2(ns(u*vec2(70.,34.)-vec2(0.,t*7.)),ns(u*vec2(60.,30.)+vec2(9.,-t*8.)))-.5)*.007*m.b*gw;\n' +
    ' vec3 f=texture2D(F,u+hz).rgb;f*=.86+.22*ns(vec2(t*8.,3.));f=f*f*(3.-2.*f)*.4+f*.72;\n' +
    ' vec2 fu=vec2(u.x*34.,u.y*10.+t*3.3);float w=fbm(fu*.42+vec2(0.,t*.9));float n=fbm(fu+vec2(w*2.6,w*1.4));float q=m.b*1.22+(n-.5)*1.75-.60-(1.-gw)*.9;q*=mix(1.,.62+.55*ns(u*vec2(16.,9.)+t*.5),step(.985,m.b));q*=smoothstep(0.,.10,m.b);\n' +
    ' float sm=fbm(u*vec2(5.5,4.2)+vec2(-t*.16,t*.55)+fbm(u*vec2(9.,7.)+vec2(0.,t*.9))*.8);float sr=exp(-pow((u.x-.47+(.42-u.y)*-.16)/.24,2.))*smoothstep(.62,.12,u.y);vec3 sc=mix(vec3(.05,.035,.04),vec3(.62,.22,.06),smoothstep(.02,.5,u.y)*.8);f=mix(f,sc,sat(sm*1.7-.35)*sr*.88*gw);\n' +
    ' f+=vec3(.95,.30,.06)*pow(m.b,1.5)*.30*gw;float a=smoothstep(.0,.62,q);vec3 fl=mix(vec3(.55,.06,.01),vec3(1.,.42,.05),smoothstep(.05,.45,q));fl=mix(fl,vec3(1.,.86,.46),smoothstep(.42,.95,q));f=mix(f,fl*1.35,a*.93);\n' +
    ' float k=smoothstep(2.7,4.7,t),b=fbm(u*vec2(17.,10.))*.62+(1.-m.g)*.42*in_+(1.-in_)*.35;float e=k*1.28-b;vec3 r=texture2D(Q,u).rgb;float em=smoothstep(.52,.8,fbm(u*vec2(60.,34.)+t*.12))*smoothstep(.62,.95,m.b)*smoothstep(.50,.60,u.y);r=r*.62+vec3(1.,.30,.05)*em*1.1;col=mix(f,r,smoothstep(0.,.07,e));col+=vec3(1.,.42,.10)*exp(-abs(e-.02)*34.)*step(.001,k)*(.25+.95*in_);}\n' +
    'else{float dk=smoothstep(4.9,6.2,t);vec3 r=mix(texture2D(Q,u).rgb,texture2D(Q,u,3.2).rgb,dk*.85);float em=smoothstep(.52,.8,fbm(u*vec2(60.,34.)+t*.12))*smoothstep(.62,.95,m.b)*smoothstep(.50,.60,u.y)*(1.-smoothstep(6.,10.,t)*.8);r=r*mix(.62,.34,dk)+vec3(1.,.30,.05)*em*(1.1-.55*dk);\n' +
    ' float fg=fbm(vec2(u.x*3.6-t*.05,u.y*7.+t*.02));r+=vec3(.16,.21,.32)*smoothstep(.45,.85,fg)*.40*smoothstep(.1,.5,u.y);r+=vec3(.55,.34,.12)*.34*smoothstep(9.5,14.,t)*exp(-length((u-vec2(.48,.55))*vec2(1.6,2.1))*2.6);col=r;\n' +
    ' if(ty>-.1){float n=fbm(u*vec2(24.,13.))*.11;float p=in_>.5?ty-(m.g*.80+n):ty-(length((u-vec2(.47,.62))*vec2(1.5,1.25))*.62+.10+n);float cs=smoothstep(0.,.035,p),cc=smoothstep(.13,.30,p);\n' +
    '  vec3 clay=texture2D(C,u).rgb;float ok=smoothstep(.30,.24,m.g);vec3 tn=mix(vec3(.34,.72,1.),vec3(1.,.70,.28),ok);clay=clay*clay*mix(vec3(.62,.74,.9),tn*1.12,in_*.62)*.95;vec3 day=texture2D(Y,u).rgb;\n' +
    '  float pu=in_*smoothstep(17.9,18.3,t)*(1.-smoothstep(19.4,20.,t));day=mix(day,day*tn*1.05+tn*.10,pu*.62);col=mix(col,clay,cs);col=mix(col,day,cc);col+=mix(vec3(.45,.80,1.),vec3(1.,.72,.30),in_>.5?ok:.7)*exp(-abs(p)*46.)*.85*(1.-smoothstep(1.25,1.5,ty));\n' +
    '  col+=vec3(1.,.90,.70)*smoothstep(17.,19.,t)*.10*smoothstep(.75,0.,length((u-vec2(.02,.0))*vec2(1.,1.3)));}}\n' +
    'vec2 v=uv-.5;col*=1.-dot(v,v)*mix(.95,.35,smoothstep(16.,18.,t));col+=gr*.030;gl_FragColor=vec4(col,1.);}';
  /* 불티: 위로 흩어지는 작은 불씨 */
  var SV = 'attribute vec4 a;uniform float t,g,pq;uniform vec2 res;varying float k;varying float hot;void main(){float sp=.10+a.z*.22,l=fract(t*sp+a.w);float x=.30+a.x*.36,y=.86-a.y*.62;x+=(sin(t*1.7+a.w*40.)*.012+sin(t*.8+a.x*30.)*.03)*l+l*l*(a.z-.2)*.16;y-=l*(.35+a.z*.55);k=smoothstep(0.,.08,l)*pow(1.-l,1.3)*g*(.5+.5*sin(t*14.+a.w*90.));hot=1.-l;gl_Position=vec4(x*2.-1.,1.-y*2.,0.,1.);gl_PointSize=(1.6+a.z*a.z*6.5)*pq;}';
  var SF = 'varying float k;varying float hot;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.7)*k;vec3 c=mix(vec3(1.,.22,.03),vec3(1.,.78,.35),hot);gl_FragColor=vec4(c*a*1.5,0.);}';
  /* 빛 입자: 소용돌이 → 사원의 제자리. a=(u,v,높이,난수) b=난수3 */
  var PV = 'attribute vec4 a;attribute vec3 b;uniform sampler2D C,D;uniform float t,ty,zm,pq;uniform vec2 res;varying vec4 c;void main(){\n' +
    'float st=9.3+a.z*3.1+a.w*1.5;float k=clamp((t-st)/(1.35+b.x*.7),0.,1.);float e=1.-pow(1.-k,3.);\n' +
    'float an=a.w*6.2832+t*(.42+b.y*.5)+(1.-e)*b.x*2.;float R=mix(.10,.62,b.x*b.x*.6+b.y*.4)*(1.-.25*smoothstep(8.,12.,t));vec3 cl=vec3(cos(an)*R,(b.z-.5)*.75*(.5+R)-.05+sin(an*2.+b.x*9.)*.05,sin(an)*R);float ps=1./(1.45-cl.z*.9);vec2 s0=vec2(.48,.52)+vec2(cl.x*.95,cl.y*1.15)*ps*1.25;\n' +
    'vec2 g0=vec2(.33+b.x*.32,.60+b.y*.22);s0=mix(g0,s0,smoothstep(7.9+b.z*.9,10.4+b.z*.9,t));vec2 tg=vec2(.48,.55)+(a.xy-vec2(.48,.55))*zm;vec2 p=mix(s0,tg,e);p+=vec2(sin(t*2.+b.x*50.),cos(t*1.7+b.y*50.))*.0012*(1.-e);p.x+=sin(e*3.14159)*(b.z-.5)*.14;\n' +
    'float ok=smoothstep(.30,.24,a.z);vec3 tn=mix(vec3(.42,.78,1.),vec3(1.,.68,.26),ok);vec3 cc=texture2D(C,a.xy).rgb;float lum=dot(cc,vec3(.33));vec3 col=mix(vec3(1.,.56,.18)*(.55+.9*max(ps-.45,0.)),tn*(.16+1.05*lum*lum),e);\n' +
    'float al=smoothstep(7.9+b.z*.9,9.0+b.z*.9,t)*mix(.50+.5*sin(t*3.+a.w*60.)*.6,.92,e);al*=1.-smoothstep(-.01,.05,ty-a.z*.80-.05);float fl=exp(-pow((t-st-1.35)*3.2,2.));col+=vec3(1.,.9,.7)*fl*.7;c=vec4(col*al,0.);\n' +
    'gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);gl_PointSize=(mix(1.3+2.9*ps*b.y,2.05,e)+fl*1.6)*pq;if(al<.01)gl_Position=vec4(3.);}';
  var PF = 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.25,d);gl_FragColor=vec4(c.rgb*a,0.);}';
  var NP = 90000;
  function seeds() { // 사원 그림에서 입자의 제자리를 고름. 윤곽과 처마가 또렷해지도록 밝기 변화가 큰 곳을 더 고른다
    var w = 800, h = 320, k = document.createElement('canvas'), r = K.rng(7), i, n = 0, v = new Float32Array(NP * 7); k.width = w; k.height = h; var c = k.getContext('2d', { willReadFrequently: true });
    c.drawImage(GX.img('t_map'), 0, 0, w, h); var m = c.getImageData(0, 0, w, h).data; c.drawImage(GX.img('t_clay'), 0, 0, w, h); var q = c.getImageData(0, 0, w, h).data;
    for (i = 0; i < 4e6 && n < NP; i++) { var x = 1 + r() * (w - 3) | 0, y = 1 + r() * (h - 3) | 0, o = (y * w + x) * 4; if (m[o] < 200 || m[o + 1] < 6) continue; var g = Math.abs(q[o] - q[o + 4]) + Math.abs(q[o] - q[o + w * 4]); if (r() > .10 + g / 60) continue;
      var j = n * 7; v[j] = (x + r()) / w; v[j + 1] = (y + r()) / h; v[j + 2] = m[o + 1] / 255; v[j + 3] = r(); v[j + 4] = r(); v[j + 5] = r(); v[j + 6] = r(); n++; }
    return v;
  }
  /* 실제 유물 조각 [이름, x, y, 높이, 돌아갈 자리 x, y, 기울기] */
  var FR = [['tile2', 176, 250, 150, 690, 250, .2], ['beastL', 372, 330, 190, 560, 322, 0], ['vaj1', 566, 226, 168, 800, 118, -.15], ['face', 742, 330, 214, 770, 430, 0], ['dem1', 936, 220, 150, 660, 214, 0], ['beastR', 1112, 336, 196, 1010, 330, 0], ['curl', 1290, 236, 150, 900, 350, .2], ['monk', 1450, 336, 206, 880, 440, 0]];
  function frags(t, w) {
    FR.forEach(function (f, i) {
      var a0 = 5 + i * .26, a = sg(t, a0, a0 + .9), m = K.ez(cl((t - 9 - i * .16) / 1.6)), o = 1 - sg(t, 10 + i * .16, 10.7 + i * .16); if (a <= 0 || o <= 0) return;
      var up = (1 - a) * 130, x = mix(f[1], f[4], m), y = mix(f[2] + up + Math.sin(t * 1.1 + i) * 6, f[5], m) - Math.sin(m * Math.PI) * 70, sp = Math.sin(t * .75 + i * 1.3) * .42 + (1 - a) * 1.2 + m * 2.0, L = [Math.sin(t * .9 + i * .8) * .9, .75, .75];
      GX.relief({ n: f[0], x: x, y: y, s: f[3] * mix(1, .16, m) * (.8 + .2 * a), ry: sp, rx: -.08 + Math.sin(t * .6 + i) * .08, rz: f[6] * (1 - m), th: .55, L: L, amb: mix(.30, .7, m), dif: .95, spec: .35, bump: 2.2, tint: [1.08, .98, .86], a: a * o });
    });
  }
  var W = 1600, H = 640;
  SC.temple = { w: W, h: H, dur: 20, poster: 16.25, ch: [[0, ['1688년 화재', '1688 оны гал түймэр', 'Fire, 1688']], [4.7, ['남은 조각', 'Үлдсэн хэлтэрхий', 'Surviving fragments']], [9, ['제자리 찾기', 'Байрандаа эргэн ирэх', 'Finding their place']], [15, ['되살아난 사원', 'Сэргэсэн хийд', 'The monastery restored']]],
    draw: function (c, t) {
      var ready = GX.need('t_fire', 't_ruin', 't_day', 't_clay', 't_map', 't_day_d'), fr = GX.need.apply(null, FR.reduce(function (a, f) { return a.concat(f[0], f[0] + '_d'); }, []));
      c.fillStyle = '#07080c'; c.fillRect(0, 0, W, H); if (!ready) return;
      if (GX.begin(W, H)) {
        var X = GX.tex, ty = t < 14.6 ? -1 : mix(-.05, 1.5, Math.pow(cl((t - 14.6) / 3), 1.15)), zm = 1.015 + .055 * K.ez(t / 20), g = GX.gl();
        GX.fill('temple', FS, { F: X('t_fire'), Q: X('t_ruin'), Y: X('t_day'), C: X('t_clay'), M: X('t_map'), D: X('t_day_d'), t: t, ty: ty });
        if (fr && t > 4.9 && t < 12.4) { frags(t); }
        GX.add(true);
        if (t < 7.5) { var p = GX.prog('spark', SV, SF); g.useProgram(p); GX.noattr(); GX.buf('spark', function () { var r = K.rng(5), v = new Float32Array(1400 * 4); for (var i = 0; i < v.length; i++) v[i] = r(); return v; }); GX.attr(p, 'a', 4, g.FLOAT, false, 0, 0); GX.uni(p, { t: t, g: sg(t, -.4, 1.2) * (1 - .97 * sg(t, 3.6, 7.4)), res: [W, H] }); g.drawArrays(g.POINTS, 0, 1400); }
        if (t > 7.8 && t < 17.6) { var q = GX.prog('swarm', PV, PF); g.useProgram(q); GX.noattr(); GX.buf('swarm', seeds); GX.attr(q, 'a', 4, g.FLOAT, false, 28, 0); GX.attr(q, 'b', 3, g.FLOAT, false, 28, 16); GX.uni(q, { C: X('t_clay'), D: X('t_day_d'), t: t, ty: ty, zm: zm, res: [W, H] }); g.drawArrays(g.POINTS, 0, NP); }
        GX.add(false); GX.end(c, 0, 0, W, H);
      } else { c.drawImage(GX.img(t < 4.5 ? 't_fire' : t < 14.6 ? 't_ruin' : 't_day'), 0, 0, W, H); if (fr && t > 5 && t < 14) FR.forEach(function (f) { var i = GX.img(f[0]), h = f[3], w = h * i.naturalWidth / i.naturalHeight; c.drawImage(i, f[1] - w / 2, f[2] - h / 2, w, h); }); }
      var a = K.pulse(t, .5, 4.2, .6); if (a > 0) { tx(c, '1688', 64, 540, 76, '#ffe2b8', { b: 700, a: a, sh: '#000' }); tx(c, ['사원이 불길에 휩싸이다', 'Хийд галд автав', 'The monastery is lost to fire'], 66, 596, 30, '#ffe2b8', { a: a, sh: '#000' }); }
      a = K.pulse(t, 5.6, 9.3, .6); if (a > 0) { var e = c.createLinearGradient(0, 470, 0, 640); e.addColorStop(0, 'rgba(4,6,12,0)'); e.addColorStop(1, 'rgba(4,6,12,' + .75 * a + ')'); c.fillStyle = e; c.fillRect(0, 470, W, 170); tx(c, ['잿더미에서 찾아낸 조각', 'Үнсэн дундаас олдсон хэлтэрхий', 'Fragments recovered from the ashes'], 64, 552, 40, '#fff', { b: 700, a: a, sh: '#000' }); tx(c, ['7층에 전시된 17세기 유물 사진(예시)', '7 давхарт дэлгээтэй XVII зууны олдворын гэрэл зураг (жишээ)', 'Photographs of 17th-century finds on display on Floor 7 (examples)'], 66, 600, 24, '#c9d3e6', { a: a, sh: '#000' }); }
      a = K.pulse(t, 10, 14.8, .6); if (a > 0) tx(c, ['조각 하나하나가 제자리를 찾아간다', 'Хэлтэрхий бүр байрандаа эргэн ирнэ', 'Every fragment finds its place'], 64, 592, 34, '#ffe9c8', { b: 700, a: a, sh: '#000' });
      a = sg(t, 15.4, 16.2); if (a > 0) { c.save(); c.globalAlpha = a; box(c, 48, 40, [330, 420, 440][LANG], 112, 14, 'rgba(9,14,26,.74)'); c.fillStyle = '#ffb347'; c.beginPath(); c.arc(82, 74, 11, 0, 7); c.fill(); c.fillStyle = '#6fc3ff'; c.beginPath(); c.arc(82, 118, 11, 0, 7); c.fill(); c.restore(); tx(c, ['발굴로 확인', 'Малтлагаар батлагдсан', 'Confirmed by excavation'], 108, 75, 27, '#fff', { a: a }); tx(c, ['추정 복원', 'Таамаглан сэргээсэн', 'Conjectural reconstruction'], 108, 119, 27, '#fff', { a: a }); }
    } };
})(K);
