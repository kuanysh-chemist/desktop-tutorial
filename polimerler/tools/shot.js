/* Слайдтарды тексеру: әр слайдтың әр қадамының скриншоты, консоль қателері, тасып кету.
   Қолдану: node tools/shot.js [outdir] [from] [to] */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/shots';
  const from = parseInt(process.argv[3] || '1', 10), to = parseInt(process.argv[4] || '999', 10);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  const url = 'file://' + path.resolve(__dirname, '../index.html') + '#' + from;
  await page.goto(url);
  await page.waitForTimeout(600);
  const total = await page.evaluate(() => P.slides.length);
  const report = [];
  for (let i = from - 1; i < Math.min(total, to); i++) {
    await page.evaluate(i => P.deck.go(i), i);
    await page.waitForTimeout(450);
    let st = await page.evaluate(() => P.deck.state());
    const name = await page.evaluate(i => (P.slides[i].name || P.slides[i].title || P.slides[i].id).replace(/<[^>]+>/g, ''), i);
    for (let k = 0; k <= st.steps; k++) {
      if (k > 0) { await page.keyboard.press('ArrowRight'); }
      await page.waitForTimeout(k > 0 ? 2600 : 200);
      await page.screenshot({ path: `${out}/s${String(i + 1).padStart(2, '0')}-${k}.png` });
    }
    // тасып кету: сахнадан шыққан мәтін элементтері
    const over = await page.evaluate(() => {
      const r = [];
      const st = document.getElementById('stage').getBoundingClientRect();
      document.querySelectorAll('#slides *').forEach(el => {
        if (el.closest('svg') && el.tagName !== 'svg') return;
        if (el.closest('.badge')) return;
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) return;
        const cs = getComputedStyle(el);
        if (cs.opacity === '0' || cs.visibility === 'hidden') return;
        if (b.right > st.right + 2 || b.bottom > st.bottom + 2 || b.left < st.left - 2 || b.top < st.top - 2)
          r.push(el.tagName + '.' + el.className + ' ' + Math.round(b.left) + ',' + Math.round(b.top) + ',' + Math.round(b.right) + ',' + Math.round(b.bottom));
      });
      return r.slice(0, 5);
    });
    report.push(`${i + 1}. ${name} [${st.steps} қадам]` + (over.length ? '  ТАСЫП КЕТУ: ' + over.join(' | ') : ''));
  }
  // артқа жүру тексерісі
  await page.evaluate(() => P.deck.go(P.slides.length - 1));
  for (let i = 0; i < 400; i++) { await page.keyboard.press('ArrowLeft'); }
  const back = await page.evaluate(() => P.deck.state());
  report.push('Артқа жүру соңы: ' + JSON.stringify(back));
  console.log(report.join('\n'));
  console.log('ҚАТЕЛЕР:', errors.length ? '\n' + errors.join('\n') : 'жоқ');
  await browser.close();
})();
