/* Жұмыс парағы мен жауап кілтін (.docx) жасайды.
   Деректер слайдтармен ортақ: js/data.js. Суреттер: worksheet/img (tools/make-figs.js жасайды).
   Қолдану: npm i docx  (бір рет)  →  node tools/build-worksheet.js */
const path = require('path');
const fs = require('fs');

global.window = {};
require('../js/data.js');
const P = window.P, D = P.DATA;

const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, Tab,
  WidthType, BorderStyle, ShadingType, AlignmentType, HeightRule, VerticalAlign,
  TabStopType, LeaderType, TableLayoutType, LineRuleType
} = require('docx');

const FONT = 'Times New Roman';
const SZ = 24;                 // 12 pt
const MARGIN = 1080;           // 0,75 дюйм ≈ 1,9 см
const W = 11906 - 2 * MARGIN;  // мәтін ені (twip)
const IMG = path.resolve(__dirname, '../worksheet/img');
const OUT = path.resolve(__dirname, '../worksheet');
const figs = JSON.parse(fs.readFileSync(path.join(IMG, 'figs.json'), 'utf8'));

/* ---------- Көмекші функциялар ---------- */
// «CH2=CH2» → индекстер; js/util.js ішіндегі P.chem-мен бірдей ереже
const chem = s => String(s)
  .replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>')
  .replace(/\)n(?![A-Za-zА-Яа-яӘәҒғҚқҢңӨөҰұҮүІі])/g, ')<sub>n</sub>');
const Mr = 'M<sub>r</sub>';

// <b>, <i>, <sub> белгілері бар жолды TextRun тізіміне айналдырады
function R(html, o = {}) {
  const out = [];
  let b = false, i = false, sub = false;
  String(html).split(/(<\/?(?:b|i|sub)>)/).forEach(p => {
    if (p === '<b>') b = true; else if (p === '</b>') b = false;
    else if (p === '<i>') i = true; else if (p === '</i>') i = false;
    else if (p === '<sub>') sub = true; else if (p === '</sub>') sub = false;
    else if (p) out.push(new TextRun({ text: p, font: FONT, size: o.size || SZ, bold: b || o.bold, italics: i || o.italics, subScript: sub }));
  });
  return out;
}
const C = (s, o) => R(chem(s), o);                    // формула
const TAB = () => new TextRun({ children: [new Tab()], font: FONT, size: SZ });
const line = pos => ({ type: TabStopType.LEFT, position: pos, leader: LeaderType.UNDERSCORE });
const lineEnd = (w = W) => ({ type: TabStopType.RIGHT, position: w, leader: LeaderType.UNDERSCORE });

function para(children, o = {}) {
  return new Paragraph({
    children: [].concat(children),
    spacing: { before: o.before || 0, after: o.after != null ? o.after : 50, line: o.line || 252, lineRule: LineRuleType.AUTO },
    alignment: o.align, keepNext: o.keepNext, keepLines: true, indent: o.indent,
    tabStops: o.tabs, border: o.border, shading: o.shading, pageBreakBefore: o.pageBreak
  });
}
function img(name, scale = 1) {
  const m = figs[name];
  return new ImageRun({ type: 'png', data: fs.readFileSync(path.join(IMG, name + '.png')), transformation: { width: Math.round(m.w * scale), height: Math.round(m.h * scale) } });
}

const LINE = { style: BorderStyle.SINGLE, size: 6, color: '000000' };
const THICK = { style: BorderStyle.SINGLE, size: 18, color: '000000' };
const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const GRID = { top: LINE, bottom: LINE, left: LINE, right: LINE, insideHorizontal: LINE, insideVertical: LINE };
const NOGRID = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const GRAY = 'D9D9D9', LIGHT = 'F2F2F2';

function cell(children, w, o = {}) {
  return new TableCell({
    children: [].concat(children), width: { size: w, type: WidthType.DXA }, columnSpan: o.span,
    verticalAlign: o.va || VerticalAlign.TOP,
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
    margins: { top: o.mt != null ? o.mt : 50, bottom: o.mb != null ? o.mb : 50, left: o.ml != null ? o.ml : 100, right: o.mr != null ? o.mr : 100 },
    borders: o.borders
  });
}
const row = (cells, o = {}) => new TableRow({ children: cells, cantSplit: true, height: o.h ? { value: o.h, rule: HeightRule.ATLEAST } : undefined });
function table(rows, widths, o = {}) {
  return new Table({ rows, columnWidths: widths, width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, borders: o.borders || GRID, layout: TableLayoutType.FIXED, alignment: o.align });
}

// Тапсырма тақырыбы: сұр жолақ, қалың жиек, оң жақта «сабақта / үйде»
function head(title, where, o = {}) {
  return para([
    ...R('<b>' + title + '</b>', { size: 26 }),
    new TextRun({ children: [new Tab(), where], font: FONT, size: 22, italics: true, bold: true })
  ], {
    tabs: [{ type: TabStopType.RIGHT, position: W - 60 }], keepNext: true, before: o.before != null ? o.before : 100, after: 60, pageBreak: o.pageBreak,
    shading: { type: ShadingType.CLEAR, fill: GRAY, color: 'auto' },
    border: { top: { style: BorderStyle.SINGLE, size: 12, color: '000000' }, bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' } }
  });
}

/* ---------- ЖҰМЫС ПАРАҒЫ ---------- */
function worksheet() {
  const ch = [];
  // Тақырып пен аты-жөні
  ch.push(para([...R('<b>СИНТЕТИКАЛЫҚ ПОЛИМЕРЛЕР</b>', { size: 32 }), new TextRun({ children: [new Tab(), 'Жұмыс парағы · Химия · 11-сынып'], font: FONT, size: 22 })],
    { tabs: [{ type: TabStopType.RIGHT, position: W }], after: 120 }));
  ch.push(para([...R('Аты-жөні: '), TAB(), ...R('  Сыныбы: '), TAB(), ...R('  Күні: '), TAB()],
    { tabs: [line(5400), line(7300), lineEnd()], after: 60 }));
  ch.push(para(R('<i>1–5-тапсырмалар — сабақта (нөмірлері слайдтағыдай), 6-тапсырма (сұр жақтау) — үйге.</i>', { size: 22 }), { after: 20 }));

  // 1-тапсырма
  ch.push(head('1-тапсырма. Ұғымдар және жіктелу', 'сабақта'));
  const bank = ['полимерлену дәрежесі', 'мономер', 'M(құрылымдық буын)', 'макромолекула', 'құрылымдық буын'];
  ch.push(para(R('<b>1а)</b> Бос орындарды толтыр. <i>Сөздер: ' + bank.join(' · ') + '</i>'), { keepNext: true }));
  D.task1a.forEach((r, j) => {
    ch.push(para([...R((j + 1) + ') ' + r[0].replace('Mr', Mr) + ' '), TAB()], { tabs: [lineEnd()], indent: { left: 240 }, line: 264, after: 30, keepNext: j < 4 }));
  });
  ch.push(para(R('<b>1ә)</b> 1–3: құрылым түрін жаз (сызықтық, тармақталған, кеңістіктік); 4–5: полимер түрін жаз.'), { before: 60, keepNext: true }));
  const cw = Math.floor(W / 3);
  ch.push(table([
    row(['struct-linear', 'struct-branched', 'struct-network'].map(n => cell(para(img(n, 0.64), { align: AlignmentType.CENTER, after: 0 }), cw, { mb: 0, mt: 0 }))),
    row([1, 2, 3].map(k => cell(para([...R(k + ') '), TAB()], { tabs: [lineEnd(cw - 220)], after: 0 }), cw, { mt: 0 })))
  ], [cw, cw, W - 2 * cw], { borders: NOGRID }));
  D.task1b.thermo.forEach((t, j) => {
    ch.push(para([...R((j + 4) + ') ' + t[0] + ' — '), TAB()], { tabs: [lineEnd()], indent: { left: 240 }, line: 264, after: 30, before: j ? 0 : 60, keepNext: j === 0 }));
  });

  // 2-тапсырма
  ch.push(head('2-тапсырма. Полимерлену реакциясы', 'сабақта'));
  ch.push(para(R('<b>2а)</b> Мономер – полимер – қолданылуы: сәйкестендір, жауапты соңғы бағанға жаз.'), { keepNext: true }));
  const t2 = D.task2, w2 = [2950, 2500, 3200, W - 8650];
  const monoCell = m => {
    if (m.f === 'styrene') return [img('styrene-5', 0.92)];
    if (m.f === 'mma') return [...R(m.n + ') '), ...C('CH2=C(CH3)–COOCH3')];
    return [...R(m.n + ') '), ...C(m.f)];
  };
  const rows2 = [row(['Мономер', 'Полимер', 'Қолданылуы', 'Жауап'].map((h, k) => cell(para(R('<b>' + h + '</b>'), { align: AlignmentType.CENTER, after: 0 }), w2[k], { fill: GRAY, ml: 30, mr: 30 })))];
  t2.monomers.forEach((m, j) => {
    rows2.push(row([
      cell(para(monoCell(m), { after: 0 }), w2[0], { va: VerticalAlign.CENTER, mr: 40 }),
      cell(para(R(t2.polymers[j][0] + ') ' + t2.polymers[j][1]), { after: 0 }), w2[1], { va: VerticalAlign.CENTER, mr: 40 }),
      cell(para(R(t2.uses[j][0] + ') ' + t2.uses[j][1]), { after: 0 }), w2[2], { va: VerticalAlign.CENTER, mr: 40 }),
      cell(para(R('__ – __'), { after: 0, align: AlignmentType.CENTER }), w2[3], { va: VerticalAlign.CENTER, fill: LIGHT, ml: 30, mr: 30 })
    ], { h: 380 }));
  });
  ch.push(table(rows2, w2));
  ch.push(para(R('<b>2ә)</b> Полимерлену теңдеулерін аяқта:'), { before: 80, keepNext: true }));
  t2.eq.forEach((e, j) => {
    ch.push(para([...R((j + 1) + ')  '), ...C(e.left + ' → '), TAB()], { tabs: [lineEnd()], indent: { left: 240 }, line: 300, keepNext: j === 0, after: 30 }));
  });

  // 3-тапсырма
  ch.push(head('3-тапсырма. Полимерлену дәрежесін есепте', 'сабақта'));
  ch.push(para(R('<i>n = ' + Mr + '(полимер) : M(құрылымдық буын).   A<sub>r</sub>: H – 1; C – 12; N – 14; O – 16; F – 19; Cl – 35,5.</i>', { size: 22 }), { keepNext: true }));
  const w3 = Math.floor(W / 2);
  ch.push(table([row(D.task3.map((t, k) => cell([
    para(R('<b>3' + t.letter + ')</b> ' + t.gen + ' орташа салыстырмалы молекулалық массасы ' + P.num(t.Mr) + '. Полимерлену дәрежесін анықта.'), { after: 0 }),
    para([], { after: 0, line: 240 }), para([], { after: 0 }), para([], { after: 0 }),
    para([...R('Жауабы: n = '), TAB()], { tabs: [line(3000)], after: 0 })
  ], k ? W - w3 : w3)), { h: 1300 })], [w3, W - w3]));

  // ---------- 2-бет ----------
  ch.push(head('4-тапсырма. Поликонденсация және талшықтар', 'сабақта', { pageBreak: true, before: 0 }));
  const e4 = D.task4.eq;
  ch.push(para(R('<b>4а)</b> Капрон алу теңдеуін аяқта:'), { keepNext: true }));
  ch.push(para([...C(e4.left + ' → '), TAB(), ...R('  +  '), TAB()], { tabs: [line(7600), lineEnd()], indent: { left: 240 }, line: 360 }));
  ch.push(para(R('<b>4ә)</b> Талшықтарды кестеге жаз: <i>' + D.task4.fibers.join(', ') + '.</i>'), { before: 40, keepNext: true }));
  const w4 = Math.floor(W / 4), w4l = W - 3 * w4;
  ch.push(table([
    row([cell(para(R('<b>Табиғи</b>'), { align: AlignmentType.CENTER, after: 0 }), 2 * w4, { span: 2, fill: GRAY }),
      cell(para(R('<b>Химиялық</b>'), { align: AlignmentType.CENTER, after: 0 }), w4 + w4l, { span: 2, fill: GRAY })]),
    row(['өсімдік', 'жануар', 'жасанды', 'синтетикалық'].map((h, k) => cell(para(R('<b>' + h + '</b>'), { align: AlignmentType.CENTER, after: 0 }), k === 3 ? w4l : w4, { fill: LIGHT }))),
    row([0, 1, 2, 3].map(k => cell(para([], { after: 0 }), k === 3 ? w4l : w4)), { h: 620 })
  ], [w4, w4, w4, w4l]));

  // 5-тапсырма
  ch.push(head('5-тапсырма. ҰБТ форматындағы тест', 'сабақта'));
  ch.push(para(R('Әр сұрақта бір ғана дұрыс жауап бар. Дұрыс жауаптың әрпін дөңгелекке ал.'), { keepNext: true }));
  const LET = ['A', 'B', 'C', 'D', 'E'];
  D.test.forEach((t, j) => {
    ch.push(para(R('<b>' + (j + 1) + '.</b> ' + t.q), { keepNext: true, after: 0, before: j ? 50 : 0 }));
    // бағандардың ені жауаптың ұзындығына сай: әр нұсқа бір жолға сыйсын
    // ұзын нұсқалар бір жолға сыймаса — екі қатарға (A B C / D E)
    const lens = t.o.map(o => o.length + 6), tot = lens.reduce((a, b) => a + b, 0);
    let ws, rws;
    if (tot <= 84) {
      ws = lens.map(l => Math.floor((W - 200) * l / tot));
      ws[4] = W - 200 - ws[0] - ws[1] - ws[2] - ws[3];
      rws = [row(t.o.map((o, k) => cell(para(R(LET[k] + ') ' + o), { after: 0 }), ws[k], { mt: 0, mb: 0, ml: 40, mr: 20 })))];
    } else {
      ws = [3500, 3400, W - 200 - 6900];
      rws = [[0, 1, 2], [3, 4]].map(ix => row(ws.map((w, k) => cell(para(ix[k] != null ? R(LET[ix[k]] + ') ' + t.o[ix[k]]) : [], { after: 0 }), w, { mt: 0, mb: 0, ml: 40, mr: 20 }))));
    }
    ch.push(new Table({ rows: rws,
      columnWidths: ws, width: { size: W - 200, type: WidthType.DXA }, borders: NOGRID, layout: TableLayoutType.FIXED, indent: { size: 200, type: WidthType.DXA } }));
  });

  // 6-тапсырма (үйге) — сұр жақтау
  const inW = W - 240;
  const t6 = D.task6, w6 = [2500, 2800, inW - 5300];
  const home = [
    para([...R('<b>6-тапсырма. Үй тапсырмасы</b>', { size: 26 }), new TextRun({ children: [new Tab(), 'үйде'], font: FONT, size: 22, italics: true, bold: true })],
      { tabs: [{ type: TabStopType.RIGHT, position: inW - 60 }], after: 60 }),
    para(R('<b>а)</b> ' + t6.gen + ' полимерлену дәрежесі ' + P.num(t6.n) + '. Оның орташа салыстырмалы молекулалық массасын (' + Mr + ') есепте.'), { after: 20 }),
    para(TAB(), { tabs: [lineEnd(inW)], line: 330, after: 0 }),
    para([...R('Жауабы: ' + Mr + ' = '), TAB()], { tabs: [line(3600)], line: 330, after: 60 }),
    para(R('<b>ә)</b> Лавсан алу теңдеуін аяқта:'), { after: 20 }),
    para([img('lavsan-react', 1), TAB()], { tabs: [lineEnd(inW)], after: 40 }),
    para([TAB(), ...R('  +  '), TAB()], { tabs: [line(inW - 2000), lineEnd(inW)], line: 330, after: 60 }),
    para(R('<b>б)</b> Үйіңнен полимерден жасалған 3 бұйым тап, кестені толтыр.'), { after: 40 }),
    table([
      row(['Бұйым', 'Қандай полимер?', 'Термопласт па, термореактивті ме?'].map((h, k) => cell(para(R('<b>' + h + '</b>'), { align: AlignmentType.CENTER, after: 0 }), w6[k], { fill: GRAY })))
    ].concat([0, 1, 2].map(() => row(w6.map(w => cell(para([], { after: 0 }), w, { fill: 'FFFFFF' })), { h: 370 }))), w6)
  ];
  ch.push(para([], { after: 40 }));
  ch.push(table([row([cell(home.concat(para([], { after: 0 })), W, { fill: LIGHT, mt: 100, ml: 120, mr: 120 })])], [W],
    { borders: { top: THICK, bottom: THICK, left: THICK, right: THICK, insideHorizontal: NONE, insideVertical: NONE } }));

  // Рефлексия
  ch.push(head('Өзіңді бағала', 'сабақ соңында', { before: 120 }));
  ch.push(para([...R('Бүгін мен '), TAB(), ...R(' білдім.')], { tabs: [line(W - 1000)], line: 330, keepNext: true }));
  ch.push(para([...R('Маған '), TAB(), ...R(' қиын болды.')], { tabs: [line(W - 1800)], line: 330, keepNext: true }));
  ch.push(para(R('Сабақты түсінуім:      □  толық түсіндім      □  сұрағым бар      □  қайталау керек'), { line: 330 }));

  return new Document({
    creator: 'Химия мұғалімі', title: 'Синтетикалық полимерлер — жұмыс парағы',
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } }, children: ch }]
  });
}

/* ---------- ЖАУАП КІЛТІ ---------- */
function answerKey() {
  const ch = [];
  const LET = ['A', 'B', 'C', 'D', 'E'];
  const pts = { '1а': D.task1a.length, '1ә': 5, '2а': 6, '2ә': D.task2.eq.length, '3': D.task3.length, '4а': 2, '4ә': D.task4.fibers.length, '5': D.test.length };
  const total = Object.keys(pts).reduce((s, k) => s + pts[k], 0);
  const sub = (t, p) => para(R('<b>' + t + '</b>' + (p ? '   <i>(' + p + ' ұпай)</i>' : '')), { before: 60, keepNext: true });
  const li = (html, o = {}) => para(R(html), Object.assign({ indent: { left: 300 } }, o));

  ch.push(para([...R('<b>ЖАУАП КІЛТІ</b> (мұғалімге)', { size: 32 }), new TextRun({ children: [new Tab(), 'Синтетикалық полимерлер · 11-сынып'], font: FONT, size: 22 })],
    { tabs: [{ type: TabStopType.RIGHT, position: W }], after: 80 }));
  ch.push(para(R('<i>Ұсыныс: әр дұрыс жауап — 1 ұпай; сабақтағы 1–5-тапсырмалар барлығы ' + total + ' ұпай. Үй тапсырмасы бөлек бағаланады.</i>', { size: 22 }), { after: 60 }));

  ch.push(head('1-тапсырма', 'слайд 10–11'));
  ch.push(sub('1а)', pts['1а']));
  D.task1a.forEach((r, j) => ch.push(li((j + 1) + ') ' + r[0].replace('Mr', Mr) + ' <b>' + r[1] + '</b>')));
  ch.push(sub('1ә)', pts['1ә']));
  D.task1b.structure.forEach((s, j) => ch.push(li((j + 1) + ') <b>' + s[0] + '</b> — мысалы: ' + s[1])));
  D.task1b.thermo.forEach((t, j) => ch.push(li((j + 4) + ') ' + t[0] + ' — <b>' + t[1] + '</b>')));

  ch.push(head('2-тапсырма', 'слайд 22–23'));
  ch.push(sub('2а)', pts['2а']));
  const t2 = D.task2, w2 = [1500, 3600, 2200, W - 7300];
  const monoTxt = m => m.f === 'styrene' ? [img('styrene', 0.92)] : m.f === 'mma' ? C('CH2=C(CH3)–COOCH3') : C(m.f);
  const rows = [row(['Жауап', 'Мономер', 'Полимер', 'Қолданылуы'].map((h, k) => cell(para(R('<b>' + h + '</b>'), { after: 0 }), w2[k], { fill: GRAY })))];
  t2.monomers.forEach((m, j) => {
    const a = t2.answers[j].split(' – ');
    const pol = t2.polymers.filter(p => p[0] === a[1])[0][1], use = t2.uses.filter(u => u[0] === a[2])[0][1];
    rows.push(row([
      cell(para(R('<b>' + t2.answers[j] + '</b>'), { after: 0 }), w2[0], { va: VerticalAlign.CENTER }),
      cell(para(monoTxt(m).concat(R('  (' + m.name + ')')), { after: 0 }), w2[1], { va: VerticalAlign.CENTER }),
      cell(para(R(pol), { after: 0 }), w2[2], { va: VerticalAlign.CENTER }),
      cell(para(R(use), { after: 0 }), w2[3], { va: VerticalAlign.CENTER })
    ]));
  });
  ch.push(table(rows, w2));
  ch.push(sub('2ә)', pts['2ә']));
  t2.eq.forEach((e, j) => ch.push(para([...R((j + 1) + ')  '), ...C(e.left + ' → '), ...R('<b>'), ...C(e.right, { bold: true }), ...R('  (' + e.name + ')')], { indent: { left: 300 } })));

  ch.push(head('3-тапсырма', 'слайд 27–28'));
  ch.push(sub('Шешімдер', pts['3']));
  D.task3.forEach(t => ch.push(li('<b>3' + t.letter + ')</b> ' + t.polymer + ': M(' + chem(t.mono) + ') = ' + t.Mcalc + ' = ' + P.num(t.M) + ';  n = ' + P.num(t.Mr) + ' : ' + P.num(t.M) + ' = <b>' + P.num(t.n) + '</b>')));

  ch.push(head('4-тапсырма', 'слайд 39–40'));
  ch.push(sub('4а)', pts['4а']));
  const e4 = D.task4.eq;
  ch.push(para([...C(e4.left + ' → '), ...C(e4.right, { bold: true }), ...R(' + '), ...C(e4.by, { bold: true })], { indent: { left: 300 }, keepNext: true }));
  ch.push(li('<i>Әр буын түзілгенде бір молекула су бөлінеді, сондықтан n H<sub>2</sub>O. Буындар амидтік –CO–NH– байланыспен жалғанады.</i>', { after: 40 }));
  ch.push(sub('4ә)', pts['4ә']));
  const sc = D.task4.scheme, w4 = Math.floor(W / 4), w4l = W - 3 * w4;
  ch.push(table([
    row(['Табиғи · өсімдік', 'Табиғи · жануар', 'Химиялық · жасанды', 'Химиялық · синтетикалық'].map((h, k) => cell(para(R('<b>' + h + '</b>'), { align: AlignmentType.CENTER, after: 0 }), k === 3 ? w4l : w4, { fill: GRAY }))),
    row([sc.plant, sc.animal, sc.artificial, sc.synthetic].map((a, k) => cell(para(R(a.join(', ')), { align: AlignmentType.CENTER, after: 0 }), k === 3 ? w4l : w4)))
  ], [w4, w4, w4, w4l]));

  ch.push(head('5-тапсырма (тест)', 'слайд 42–43'));
  ch.push(sub('Дұрыс жауаптар: ' + D.test.map((t, j) => (j + 1) + ' – ' + LET[t.ok]).join(';  '), pts['5']));
  const why = [
    'пропиленде қос байланыс бар (CH<sub>2</sub>=CH–CH<sub>3</sub>); қалғандарында полимерленетін еселі байланыс жоқ.',
    'фенолформальдегид шайыры қыздырғанда қайтымсыз қатаяды; қалғандары — термопласттар.',
    'резеңкеде тізбектер көлденең көпірлермен (күкірт) торға жалғанған.',
    'капрон аминокапрон қышқылынан су бөліне отырып түзіледі.',
    'M(C<sub>3</sub>H<sub>6</sub>) = 42;  n = 84 000 : 42 = 2000.'
  ];
  D.test.forEach((t, j) => ch.push(li((j + 1) + ') <b>' + LET[t.ok] + ' — ' + t.o[t.ok] + '</b>: ' + why[j])));

  ch.push(head('6-тапсырма (үйге)', 'келесі сабақта тексеріледі'));
  const t6 = D.task6;
  ch.push(li('<b>а)</b> M(' + chem(t6.mono) + ') = ' + t6.Mcalc + ' = ' + P.num(t6.M) + ';  ' + Mr + ' = n · M = ' + P.num(t6.n) + ' · ' + P.num(t6.M) + ' = <b>' + P.num(t6.Mr) + '</b>'));
  ch.push(li('<b>ә)</b> Лавсан (терефтал қышқылы + этиленгликоль; бөлінетін су — 2n H<sub>2</sub>O):', { after: 20 }));
  ch.push(para([img('lavsan-react', 1)], { indent: { left: 600 }, after: 20 }));
  ch.push(para([img('lavsan-prod', 1)], { indent: { left: 600 } }));
  ch.push(li('<b>б)</b> Мысал жауаптар: пакет — полиэтилен — термопласт; су бөтелкесі — ПЭТ (лавсан) — термопласт; тамақ контейнері — полипропилен — термопласт; терезе рамасы — ПВХ — термопласт; табаның жабыны — тефлон — термопласт; розетка — фенолформальдегид шайыры — термореактивті; шина — резеңке — термореактивті (торлы).'));

  ch.push(head('Жиі кездесетін қателер', ''));
  [
    'Кевлар теңдеуін (терефтал қышқылы + п-фенилендиамин) «капрон» деп атау. Капрон аминокапрон қышқылынан H<sub>2</sub>N–(CH<sub>2</sub>)<sub>5</sub>–COOH алынады.',
    'Лавсан мен кевлар теңдеуінде судың коэффициентін n деп жазу: әр буын түзілгенде 2 молекула су бөлінеді, сондықтан 2n H<sub>2</sub>O.',
    'Оқ өтпейтін кеудеше мен ультражеңіл ұшақты лавсанға жатқызу — бұл кевлардың қолданылуы.',
    'Органикалық шыныдың мономерін акрил қышқылы деу. Дұрысы — метилметакрилат CH<sub>2</sub>=C(CH<sub>3</sub>)–COOCH<sub>3</sub>.',
    'Полимерленуде буынның массасы мономердің массасына тең; поликонденсацияда тең емес (су бөлінеді).'
  ].forEach(t => ch.push(li('• ' + t)));

  return new Document({
    creator: 'Химия мұғалімі', title: 'Синтетикалық полимерлер — жауап кілті',
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } }, children: ch }]
  });
}

(async () => {
  const out = [['Jumys-paragy.docx', worksheet()], ['Zhauap-kilti.docx', answerKey()]];
  for (const [name, doc] of out) {
    fs.writeFileSync(path.join(OUT, name), await Packer.toBuffer(doc));
    console.log('✓ worksheet/' + name);
  }
})();
