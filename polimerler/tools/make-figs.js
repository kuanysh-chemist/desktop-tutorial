/* Жұмыс парағының PNG суреттерін жасайды (ақ-қара, жоғары DPI).
   Қолдану: node tools/make-figs.js  → worksheet/img/*.png және worksheet/img/figs.json */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = path.resolve(__dirname, '../worksheet/img');
const SCALE = 5; // 96 dpi × 5 ≈ 480 dpi

// [атауы, HTML құратын JS өрнегі, қаріп өлшемі (px; 16px ≈ 12 pt)]
const FIGS = [
  ['struct-linear', "P.structSvg('linear',{w:190,h:130,color:'#fff',ink:'#000',link:'#777',bw:true,r:12})", 16],
  ['struct-branched', "P.structSvg('branched',{w:190,h:130,color:'#fff',ink:'#000',link:'#777',bw:true,r:12})", 16],
  ['struct-network', "P.structSvg('network',{w:190,h:130,color:'#fff',ink:'#000',link:'#777',bw:true,r:12})", 16],
  ['styrene', "P.fx(['CH2=CH–',{ring:'h'}])", 16],
  ['styrene-5', "P.fx(['5) CH2=CH–',{ring:'h'}])", 16],
  ['lavsan-react', "P.fx(['n HOOC–',{ring:'h'},'–COOH + n HO–CH2–CH2–OH → '])", 16],
  ['lavsan-prod', "P.fx(['(–CO–',{ring:'h'},'–CO–O–CH2–CH2–O–)n + 2n H2O'])", 16]
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: SCALE, viewport: { width: 900, height: 400 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, 'figs.html'));
  await page.evaluate(() => document.fonts.ready);
  const meta = {};
  for (const [name, expr, fs_] of FIGS) {
    const box = await page.evaluate(([expr, fs_]) => {
      const f = document.getElementById('f');
      f.style.fontSize = fs_ + 'px';
      f.innerHTML = eval(expr);
      // SVG құрылымдарындағы сызықтар қалыңдау болсын (басылымда анық көріну үшін)
      f.querySelectorAll('svg.struct line').forEach(l => l.setAttribute('stroke-width', '5'));
      // құрылым суреттерінің бос жиегін қиып тастаймыз
      f.querySelectorAll('svg.struct').forEach(sv => { sv.setAttribute('viewBox', '10 45 420 220'); sv.setAttribute('height', String(Math.round(sv.getAttribute('width') * 220 / 420))); });
      const b = f.getBoundingClientRect();
      return { w: Math.ceil(b.width), h: Math.ceil(b.height) };
    }, [expr, fs_]);
    await page.locator('#f').screenshot({ path: path.join(OUT, name + '.png'), omitBackground: true });
    meta[name] = box;
  }
  fs.writeFileSync(path.join(OUT, 'figs.json'), JSON.stringify(meta, null, 2));
  console.log(JSON.stringify(meta));
  console.log('Қателер:', errors.length ? errors.join('\n') : 'жоқ');
  await browser.close();
})();
