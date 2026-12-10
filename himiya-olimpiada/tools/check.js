#!/usr/bin/env node
/* Беттерді автоматты тексеру (мұғалімге керек емес — әзірлеуге арналған).
   Іске қосу:  node tools/check.js [--shots ПАПКА] [--only kristallogidrattar/1] [--views land,port,laptop]
   Керек: Node.js және Playwright (require('playwright')).

   Әр дайын мысал үшін, әр экран өлшемінде:
     1) консольдегі қателер жиналады;
     2) әр қадамға лезде секіріп, көрінетін күйдің «қолтаңбасы» алынады;
     3) алға анимациямен жүргенде әр қадамның соңы — секіргендегімен бірдей болуы керек;
     4) артқа (←) қайтқанда да күйлер бірдей болуы керек;
     5) мәтін өз аймағынан шықпауы, жазулар бір-бірінің үстіне түспеуі керек.
   --shots берілсе, әр қадамның скриншоты сақталады. */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const shotsDir = opt('shots', null);
const only = opt('only', null);
const VIEWS = {
  land: { width: 1920, height: 1080 },
  laptop: { width: 1366, height: 768 },
  port: { width: 390, height: 844, isMobile: true, hasTouch: true }
};
const views = opt('views', 'land,port,laptop').split(',');

function loadCatalog() {
  const box = { window: {} };
  vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/catalog.js'), 'utf8'), box);
  return box.window.Chem.CATALOG;
}

/* Беттің ішінде орындалатын геометриялық тексеру */
function layoutProblems() {
  const out = [];
  const vis = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) return false;
    }
    return true;
  };
  const R = (el) => el.getBoundingClientRect();
  const inside = (a, b, tol) => a.left >= b.left - tol && a.right <= b.right + tol && a.top >= b.top - tol && a.bottom <= b.bottom + tol;
  const name = (el) => (el.className && el.className.baseVal != null ? el.tagName : el.className || el.tagName) + ' «' + (el.textContent || '').trim().slice(0, 40) + '»';
  const stage = document.querySelector('.stage');
  const s = stage.getBoundingClientRect().width / parseFloat(stage.style.width);
  const tol = 2 * s;
  const cardOpen = [...document.querySelectorAll('.card')].some(vis);
  // дәптер
  const nb = document.querySelector('.notes-box');
  if (!cardOpen) {
    document.querySelectorAll('.nb-line, .nb-answer').forEach((el) => {
      if (vis(el) && !inside(R(el), R(nb), tol)) out.push('дәптерден шықты: ' + name(el));
    });
  }
  // шарт
  const cond = document.querySelector('.r-cond');
  if (cond.scrollHeight > cond.clientHeight + 2) out.push('шарт сыймады');
  // карточкалар
  document.querySelectorAll('.card').forEach((c) => {
    if (vis(c) && c.scrollHeight > c.clientHeight + 2) out.push('карточка сыймады: ' + name(c.querySelector('.card-title')));
  });
  // «Берілгені»
  const gb = document.querySelector('.given-box');
  if (gb) gb.querySelectorAll('.g-item').forEach((el) => { if (vis(el) && !inside(R(el), R(gb), tol)) out.push('«Берілгеніден» шықты: ' + name(el)); });
  // модель: жазулар аймақта, бір-бірінің үстіне түспейді
  const mb = document.querySelector('.model-box');
  const texts = [...mb.querySelectorAll('text, .mlabel')].filter(vis);
  texts.forEach((el) => { if (!inside(R(el), R(mb), 6 * s)) out.push('модельден шықты: ' + name(el)); });
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = R(texts[i]), b = R(texts[j]);
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 3 * s && oy > 3 * s) out.push('жазулар қабаттасты: ' + name(texts[i]) + ' ↔ ' + name(texts[j]));
    }
  }
  return out;
}

(async () => {
  const cat = loadCatalog();
  const browser = await chromium.launch();
  let failures = 0;
  for (const topic of cat.topics) {
    for (const ex of topic.examples) {
      if (!ex.ready) continue;
      const id = topic.id + '/' + ex.n;
      if (only && only !== id) continue;
      for (const v of views) {
        for (const lang of ['kk', 'ru']) {
          const ctx = await browser.newContext({ viewport: { width: VIEWS[v].width, height: VIEWS[v].height }, deviceScaleFactor: 1, isMobile: !!VIEWS[v].isMobile, hasTouch: !!VIEWS[v].hasTouch });
          const page = await ctx.newPage();
          const errors = [];
          page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
          page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
          const url = 'file://' + path.join(ROOT, 'topics', topic.id, 'example-' + ex.n + '.html') + '?lang=' + lang;
          await page.goto(url);
          await page.waitForFunction(() => window.Lesson && window.Lesson.isReady());
          const n = await page.evaluate(() => window.Lesson.count());
          const tag = `${id} [${v}, ${lang}]`;
          const problems = [];
          // 1) лезде секіру
          const jump = [];
          for (let k = 0; k <= n; k++) {
            await page.evaluate((kk) => window.Lesson.go(kk), k);
            jump.push(await page.evaluate(() => window.Lesson.signature()));
            const lp = await page.evaluate(layoutProblems);
            lp.forEach((p) => problems.push(`қадам ${k}: ${p}`));
            if (shotsDir && lang === 'kk') {
              fs.mkdirSync(path.join(shotsDir, topic.id + '-' + ex.n, v), { recursive: true });
              await page.screenshot({ path: path.join(shotsDir, topic.id + '-' + ex.n, v, String(k).padStart(2, '0') + '.png') });
            }
          }
          // 2) алға — анимациямен (8 есе жылдам)
          await page.evaluate(() => { window.Lesson.go(0); gsap.globalTimeline.timeScale(8); });
          for (let k = 1; k <= n; k++) {
            await page.evaluate(() => window.Lesson.next());
            await page.waitForFunction(() => !window.Lesson.isPlaying(), null, { timeout: 15000 });
            const sig = await page.evaluate(() => window.Lesson.signature());
            if (sig !== jump[k]) problems.push(`алға жүргенде ${k}-қадамның соңғы күйі сәйкес емес`);
          }
          // 3) артқа
          for (let k = n - 1; k >= 0; k--) {
            await page.evaluate(() => window.Lesson.prev());
            const sig = await page.evaluate(() => window.Lesson.signature());
            if (sig !== jump[k]) {
              const a = sig.split('\n'), b = jump[k].split('\n');
              let d = 0; while (d < a.length && a[d] === b[d]) d++;
              problems.push(`артқа қайтқанда ${k}-қадам сәйкес емес: «${(a[d] || '').slice(0, 140)}» ≠ «${(b[d] || '').slice(0, 140)}»`);
            }
          }
          // 4) R (қайта ойнату) және ойнап жатқанда → басу
          await page.evaluate(() => { window.Lesson.go(5); window.Lesson.replay(); });
          await page.waitForFunction(() => !window.Lesson.isPlaying(), null, { timeout: 15000 });
          if (await page.evaluate(() => window.Lesson.signature()) !== jump[Math.min(5, n)]) problems.push('R-ден кейінгі күй сәйкес емес');
          await page.evaluate(() => { window.Lesson.go(2); window.Lesson.next(); window.Lesson.next(); });
          if (await page.evaluate(() => window.Lesson.cur()) !== Math.min(3, n) || await page.evaluate(() => window.Lesson.signature()) !== jump[Math.min(3, n)]) problems.push('ойнап жатқанда → басу қадамды дұрыс аяқтамады');
          await ctx.close();
          const all = errors.concat(problems);
          if (all.length) { failures += all.length; console.log('✗ ' + tag + ' — ' + n + ' қадам'); all.forEach((p) => console.log('   · ' + p)); }
          else console.log('✓ ' + tag + ' — ' + n + ' қадам, ақау жоқ');
        }
      }
    }
  }
  await browser.close();
  process.exit(failures ? 1 : 0);
})();
