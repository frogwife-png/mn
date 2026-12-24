// 동작 검사: 좌우 넘기기, 재생·정지, 켜고 끄기, 모달, 언어, 전 화면 오류
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const URL = process.argv[2] || 'file:///tmp/s/site/index.html';
(async () => {
  const b = await chromium.launch();
  const ok = (n, v, x) => console.log(v ? 'ok  ' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x));
  const mk = async (w, h, touch) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && p.errs.push(m.text())); return p; };
  const p = await mk(1366, 900);
  await p.goto(URL + '#floor-5'); await p.waitForTimeout(900);
  const pos = () => p.evaluate(() => { const s = document.querySelector('#fl-5'), t = s.querySelector('.tin').getBoundingClientRect(); return [Math.round(s.getBoundingClientRect().top), Math.round(t.left), s.querySelector('.track').offsetHeight === s.querySelector('.track').firstChild.children[+document.querySelector('.seg').dataset.on].offsetHeight]; });
  ok('floor page only', await p.evaluate(() => document.querySelectorAll('.floor').length === 1 && scrollY === 0 && document.querySelector('.chips [aria-current]').textContent.includes('5')), await pos()); const top0 = (await pos())[0];
  await p.click('[data-side="1"]'); await p.waitForTimeout(800); let q = await pos(); ok('slide to AFTER', q[1] === -1366 && q[2] && Math.abs(q[0] - top0) < 6, q);
  // 재생
  const pl = p.locator('#fl-5 .player').first(); await pl.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  const hash = l => l.locator('canvas.q').first().evaluate(k => { const d = document.createElement('canvas'); d.width = 40; d.height = 20; const c = d.getContext('2d'); c.drawImage(k, 0, 0, 40, 20); try { return d.toDataURL().length + ':' + d.toDataURL().slice(-60); } catch (e) { return 'taint'; } });
  const seek = l => l.locator('.seek').inputValue();
  await pl.locator('.play').click(); await p.waitForTimeout(1200); const s1 = +await seek(pl); await p.waitForTimeout(800); const s2 = +await seek(pl); ok('play advances', s2 > s1 && s1 > .5, [s1, s2, await pl.locator('.play').innerText()]);
  const pl2 = p.locator('#fl-5 .player').nth(1); await pl2.locator('.play').scrollIntoViewIfNeeded(); await pl2.locator('.play').click(); await p.waitForTimeout(600); ok('only one plays', await p.evaluate(() => PL.filter(x => x.s.play).length === 1));
  await pl2.locator('.stop').click(); await p.waitForTimeout(200); ok('stop', await p.evaluate(() => PL.every(x => !x.s.play)), await seek(pl2));
  await pl.locator('.hands button').nth(2).click(); ok('hands', await p.evaluate(() => PL.some(x => x.s.hands === 3)));
  // 전원
  await p.evaluate(() => { location.hash = '#floor-4'; }); await p.waitForTimeout(900); const pw = p.locator('#fl-4 .pw').first(); await pw.scrollIntoViewIfNeeded(); await pw.click(); await p.waitForTimeout(1200); ok('power off', (await pw.getAttribute('aria-checked')) === 'false' && await p.evaluate(() => PL.some(x => x.s.on === 0))); await p.locator('#fl-4 .stage.room').first().screenshot({ path: '/tmp/s/o_off.jpg' }); await pw.click();
  // 모달
  await p.locator('#fl-4 .pn.a .pic').first().click(); await p.waitForTimeout(400); ok('modal', await p.isVisible('#modal') && await p.isVisible('#mnext')); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/s/o_modal.jpg' }); await p.keyboard.press('Escape'); ok('modal closes', !(await p.isVisible('#modal')));
  await p.locator('#fl-4 .bigstage').first().click(); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/s/o_live.jpg' }); ok('live modal', await p.isVisible('#modal .player .play')); await p.click('#mclose'); ok('player back', await p.locator('#fl-4 .player').count() > 0);
  // 언어: 위치 유지
  const y0 = await p.evaluate(() => document.querySelector('#fl-4').getBoundingClientRect().top); await p.evaluate(() => document.querySelector('#lang [data-l="1"]').click()); await p.waitForTimeout(700);
  ok('language keeps floor', await p.evaluate(() => document.querySelector('.chips [aria-current]').getAttribute('href') === '#floor-4' && document.documentElement.lang === 'mn'), [y0, await p.evaluate(() => document.querySelector('#fl-4').getBoundingClientRect().top)]);
  // 층 넘기기와 용어
  await p.evaluate(() => document.querySelector('#lang [data-l="0"]').click()); await p.waitForTimeout(300); await p.click('.next.duo a:last-child'); await p.waitForTimeout(600); ok('next floor', await p.evaluate(() => location.hash === '#floor-5' && scrollY === 0 && document.querySelectorAll('.floor').length === 1));
  const tt = await p.evaluate(() => document.body.innerText); ok('terms', tt.includes('현장과 전시 구성안') && tt.includes('이 층에 적용하는 디지털 기술(안)') && !tt.includes('첨단기술(안)') && !tt.includes('현장과 전시안'));
  ok('no errors', !p.errs.length, p.errs.slice(0, 5));
  // 전 화면 × 언어 × 너비
  const V = ['home', 'overview', 'theme', 'floors', 'floor-3', 'floor-4', 'floor-5', 'floor-6', 'floor-7', 'floor-8', 'floor-9', 'lobby', 'records', 'tech', 'moves', 'steps'];
  await Promise.all([[1366, 0], [390, 0], [390, 1], [390, 2], [1100, 1], [768, 1], [1366, 2]].map(async ([w, l]) => {
    const m = await mk(w, 800, w < 800); await m.addInitScript(x => { try { localStorage.setItem('ckm-lang', x); } catch (e) { } }, String(l)); const bad = [];
    for (const v of V) {
      await m.goto(URL + '#' + v); await m.reload(); await m.waitForTimeout(500); if (v[5] === '-') { await m.click('[data-side="1"]'); await m.waitForTimeout(600); }
      const r = await m.evaluate(() => { const W = document.documentElement.clientWidth, o = []; if (document.documentElement.scrollWidth > W + 1) o.push('scroll' + document.documentElement.scrollWidth);
        document.querySelectorAll('h1,h2,h3,h4,p,button,a,td,dd,dt,b,span,li').forEach(e => { if (e.closest('.stage,[inert],#mbox,.mk,.cmp,.chips') || !e.offsetWidth || e.textContent.length < 2) return; const q = e.getBoundingClientRect(); if (q.right > W + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') o.push(e.tagName + '.' + e.className + ':' + e.textContent.slice(0, 24)); });
        if (/undefined|NaN|\|/.test(document.body.innerText)) o.push('text:' + (document.body.innerText.match(/.{0,20}(undefined|NaN|\|).{0,20}/) || [''])[0]);
        const ko = document.documentElement.lang !== 'ko' && document.querySelector('main').innerText.match(/[가-힣]+/g); if (ko) o.push('KO:' + ko.slice(0, 5)); return o.slice(0, 6); });
      if (r.length) bad.push([v, r]);
    }
    ok(`views ${w} ${l}`, !bad.length && !m.errs.length, bad.length || m.errs.length ? [bad, m.errs.slice(0, 3)] : undefined);
  }));
  await b.close();
})();
