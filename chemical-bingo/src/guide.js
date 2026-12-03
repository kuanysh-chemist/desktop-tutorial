/* ===== Оқушыға нұсқаулық: қадамдардың суреттері (SVG, 320×220) ===== */

const GUIDE_CARD = ['Pb', 'F', 'C', 'K', 'Li', 'O', 'Hg', 'Ca', 'N', 'Fe', 'Zn', 'He', 'Ag', 'Mg', 'H', 'S'];
const CHIP = '#FF6B5B';

function gArt(inner, shadow = true) {
  return `<svg viewBox="0 0 320 220" aria-hidden="true" focusable="false" class="g-art">` +
    (shadow ? `<ellipse cx="160" cy="210" rx="128" ry="7" fill="${INK}" opacity=".1"/>` : '') +
    `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
}
/* SVG мәтін */
function gT(x, y, txt, size = 20, fill = INK, weight = 900, anchor = 'middle') {
  return `<text x="${x}" y="${y}" font-family="Rubik, Nunito, sans-serif" font-weight="${weight}" font-size="${size}" fill="${fill}" stroke="none" text-anchor="${anchor}" dominant-baseline="central">${esc2(txt)}</text>`;
}
function esc2(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
/* Кейіпкерді сурет ішіне кірістіру */
function gMascot(x, y, w, mood = 'happy') {
  return mascot(mood).replace(/class="mascot mascot--\w+"/, 'class="mascot"').replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w}" `);
}
/* Фишка */
function gChip(cx, cy, r, color = CHIP) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke-width="3"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" stroke="#fff" stroke-width="2.5" opacity=".75"/>` +
    `<path d="M${cx - r * 0.5} ${cy - r * 0.15}a${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.35}-${r * 0.35}" stroke="#fff" stroke-width="2.5"/>`;
}
/* Кішкентай бинго карточкасы.
   o.chips — фишка қойылған ұяшықтар, o.line — ұтыс сызығы [бас, соң], o.ring — белгіленген ұяшық, o.empty — таңбасыз. */
function gCard(x, y, w, o = {}) {
  const pad = w * 0.06, head = w * 0.17, gap = w * 0.025;
  const c = (w - 2 * pad - 3 * gap) / 4;
  const h = head + pad * 1.6 + 4 * c + 3 * gap + pad;
  const cell = i => [x + pad + (i % 4) * (c + gap), y + head + pad * 1.2 + Math.floor(i / 4) * (c + gap)];
  const center = i => { const [cx, cy] = cell(i); return [cx + c / 2, cy + c / 2]; };
  let s = `<rect x="${x + 5}" y="${y + 6}" width="${w}" height="${h}" rx="${w * 0.07}" fill="${INK}" stroke="none"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.07}" fill="#fff"/>` +
    `<rect x="${x + pad * 0.7}" y="${y + pad * 0.7}" width="${w - pad * 1.4}" height="${head}" rx="${head * 0.3}" fill="#7C5CFF" stroke-width="3"/>` +
    `<path d="M${x + pad * 1.8} ${y + pad * 0.7 + head / 2}h${w * 0.4}" stroke="#fff" stroke-width="${Math.max(3, w * 0.03)}" opacity=".9"/>` +
    `<rect x="${x + w - pad * 0.7 - head * 1.25}" y="${y + pad * 0.7 + head * 0.18}" width="${head * 1.05}" height="${head * 0.64}" rx="5" fill="#FFC83D" stroke-width="2.5"/>`;
  const chips = new Set(o.chips || []);
  (o.cells || GUIDE_CARD).forEach((sym, i) => {
    const [cx, cy] = cell(i);
    const win = o.win && o.win.includes(i);
    s += `<rect x="${cx}" y="${cy}" width="${c}" height="${c}" rx="${c * 0.18}" fill="${win ? '#BDF0DF' : '#fff'}" stroke-width="2.5"/>`;
    if (!o.empty) s += gT(cx + c / 2, cy + c / 2 + 1, sym, c * (sym.length > 1 ? 0.42 : 0.5));
    if (chips.has(i)) s += gChip(cx + c / 2, cy + c / 2, c * 0.36);
  });
  if (o.ring != null) { const [rx, ry] = center(o.ring); s += `<circle cx="${rx}" cy="${ry}" r="${c * 0.62}" stroke="#2BC9A8" stroke-width="4" stroke-dasharray="7 6"/>`; }
  if (o.line) {
    const [x1, y1] = center(o.line[0]), [x2, y2] = center(o.line[1]);
    s += `<path d="M${x1 - c * 0.45} ${y1}L${x2 + c * 0.45} ${y2}" stroke="${CHIP}" stroke-width="${c * 0.16}" opacity=".9"/>`;
  }
  return { svg: s, h, c, center };
}
/* 4×4 үлгі белгісі */
function gPat(x, y, size, on) {
  const set = new Set(on), g = size * 0.06, c = (size - 5 * g) / 4;
  let s = `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.14}" fill="#fff" stroke-width="3"/>`;
  for (let i = 0; i < 16; i++) {
    const cx = x + g + (i % 4) * (c + g), cy = y + g + Math.floor(i / 4) * (c + g);
    s += `<rect x="${cx}" y="${cy}" width="${c}" height="${c}" rx="2" fill="${set.has(i) ? CHIP : '#E8E2F7'}" stroke-width="${set.has(i) ? 1.8 : 1}"/>`;
  }
  return s;
}
/* Шар */
function gBall(cx, cy, r, label, color = '#fff', sub = '') {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>` +
    `<path d="M${cx - r * 0.62} ${cy - r * 0.2}a${r * 0.66} ${r * 0.66} 0 0 1 ${r * 0.42}-${r * 0.42}" stroke="#fff" stroke-width="${r * 0.13}" opacity=".85"/>` +
    gT(cx, cy + (sub ? -r * 0.12 : 1), label, r * (label.length > 1 ? 0.78 : 0.95), label === '?' ? '#7C5CFF' : INK) +
    (sub ? gT(cx, cy + r * 0.55, sub, r * 0.28, INK, 800) : '');
}
const gCheck = (cx, cy, r = 16) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1FB57E"/><path d="M${cx - r * 0.45} ${cy + 1}l${r * 0.3} ${r * 0.32} ${r * 0.6}-${r * 0.62}" stroke="#fff" stroke-width="${r * 0.24}"/>`;
const gCross = (cx, cy, r = 16) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${CHIP}"/><path d="M${cx - r * 0.38} ${cy - r * 0.38}l${r * 0.76} ${r * 0.76}M${cx + r * 0.38} ${cy - r * 0.38}l-${r * 0.76} ${r * 0.76}" stroke="#fff" stroke-width="${r * 0.22}"/>`;
const gSpark = (x, y, s = 1, fill = '#FFC83D') => `<path d="${starPath(x, y, 9 * s, 3.4 * s, 4)}" fill="${fill}" stroke-width="2.5"/>`;

/* L — тілдің мәтіндері (I18N[lang]) */
function guideArt(i, L, lang) {
  const fe = EL.Fe, feName = lang === 'kz' ? fe.kz : fe.ru;
  switch (i) {
    case 0: { /* Карточка мен фишка ал */
      const card = gCard(30, 26, 150, { empty: false });
      let s = `<g transform="rotate(-6 105 110)">${card.svg}</g>`;
      /* қарындаш және аты-жөні сызығы */
      s += `<path d="M38 ${32 + card.h + 10}h118" stroke-width="3" stroke-dasharray="6 6" opacity=".6"/>`;
      s += `<g transform="rotate(-38 150 186)"><rect x="96" y="178" width="96" height="16" rx="4" fill="#FFC83D"/><path d="M192 178l18 8-18 8Z" fill="#FFE0B8"/><path d="M204 183.4l6 2.6-6 2.6Z" fill="${INK}" stroke-width="2"/><rect x="88" y="178" width="12" height="16" rx="3" fill="#FF9EB8"/></g>`;
      /* фишкалар */
      const cols = [CHIP, '#2BC9A8', '#FFC83D', '#7C5CFF', CHIP, '#86BDFF'];
      [[236, 150], [270, 156], [252, 128], [290, 132], [224, 118], [268, 104]].forEach(([cx, cy], k) => { s += gChip(cx, cy, 17, cols[k]); });
      s += gSpark(292, 70, .9) + gSpark(214, 70, .6, '#fff');
      return gArt(s);
    }
    case 1: { /* Аппаратты бақыла */
      let s = `<path d="M78 156l-22 44M142 156l22 44" stroke-width="7"/><rect x="40" y="188" width="140" height="18" rx="9" fill="${CHIP}"/>`;
      s += `<circle cx="110" cy="96" r="66" fill="#E9F7FF"/>`;
      const balls = [[86, 128, '#FFC83D'], [110, 134, '#A6E35F'], [134, 126, '#FF8EC2'], [72, 110, '#86BDFF'], [98, 112, '#FF9A62'], [124, 110, '#BFA6FF'], [146, 104, '#4FD6C2'], [86, 92, '#FFD24A'], [112, 90, '#FF8EC2']];
      balls.forEach(([cx, cy, col]) => { s += `<circle cx="${cx}" cy="${cy}" r="11" fill="${col}" stroke-width="3"/>`; });
      s += `<path d="M110 30v132M48 80c30 10 94 10 124 0" stroke-width="2.5" opacity=".45"/>`;
      s += `<path d="M70 50a52 52 0 0 1 30-16" stroke="#fff" stroke-width="7"/>`;
      s += `<path d="M176 96h22" stroke-width="6"/><circle cx="176" cy="96" r="8" fill="#FFC83D" stroke-width="3"/><circle cx="204" cy="96" r="9" fill="${CHIP}" stroke-width="3"/>`;
      s += `<path d="M150 44C180 10 222 14 244 44" stroke-width="3" stroke-dasharray="3 9" opacity=".7"/>`;
      s += `<path d="M226 74l-10 10M240 86l-14 4M218 64l-4 14" stroke-width="3"/>`;
      s += gBall(262, 62, 32, '?') + gSpark(296, 24, .8) + gSpark(212, 30, .55, '#fff');
      return gArt(s);
    }
    case 2: { /* Сұрақты тыңда */
      let s = `<rect x="22" y="14" width="236" height="140" rx="16" fill="#fff"/><path d="M140 154v26M104 184h72" stroke-width="5"/>`;
      s += `<rect x="40" y="30" width="200" height="40" rx="10" fill="#FFF4CF" stroke-width="3"/>` + gT(140, 50, `«${feName}»`, 24);
      s += `<circle cx="140" cy="110" r="30" stroke="#E8E2F7" stroke-width="7"/><path d="M140 80a30 30 0 1 1-26 45" stroke="#2BC9A8" stroke-width="7"/>`;
      s += gBall(140, 110, 22, '?');
      s += `<circle cx="196" cy="94" r="14" fill="#fff" stroke-width="3"/>` + gT(196, 95, '5', 16);
      s += gMascot(230, 104, 92, 'think');
      s += `<path d="M268 92c8-6 14-6 20 0M272 80c12-9 22-9 30 0" stroke-width="3.5"/>`;
      return gArt(s);
    }
    case 3: { /* Таңбасын ізде */
      const card = gCard(24, 16, 160, { ring: 9 });
      let s = card.svg;
      const [fx, fy] = card.center(9);
      s += `<circle cx="${fx + 4}" cy="${fy + 2}" r="34" fill="#fff" opacity=".25"/><circle cx="${fx + 4}" cy="${fy + 2}" r="34" stroke-width="6"/>` +
        `<path d="M${fx + 30} ${fy + 28}l34 34" stroke-width="12"/><path d="M${fx + 30} ${fy + 28}l34 34" stroke="#FF9A62" stroke-width="6"/>`;
      s += `<path d="M222 30h82a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12h-36l-14 14v-14h-32a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12Z" fill="#fff" stroke-width="3.5"/>` +
        gT(263, 57, `${feName} = Fe`, feName.length > 5 ? 14 : 16);
      s += gMascot(228, 106, 92, 'think');
      return gArt(s);
    }
    case 4: { /* Фишка қой */
      const card = gCard(24, 16, 160, { chips: [14] });
      let s = card.svg;
      const [fx, fy] = card.center(9);
      s += `<ellipse cx="${fx}" cy="${fy + 4}" rx="${card.c * 0.36}" ry="${card.c * 0.22}" fill="${INK}" stroke="none" opacity=".22"/>`;
      s += gChip(fx + 10, fy - 18, card.c * 0.42);
      /* оң жақ: бар → фишка; жоқ → күт */
      s += `<rect x="214" y="34" width="94" height="58" rx="14" fill="#DFF8EC" stroke-width="3"/>` + gChip(240, 63, 13) + gCheck(284, 63, 13);
      s += `<rect x="214" y="110" width="94" height="58" rx="14" fill="#F1EEF9" stroke-width="3"/>` +
        `<circle cx="240" cy="139" r="13" stroke-width="3" stroke-dasharray="4 5"/><circle cx="284" cy="139" r="14" fill="#fff" stroke-width="3"/><path d="M284 131v8l6 4" stroke-width="3"/>`;
      return gArt(s);
    }
    case 5: { /* Жауапты тексер */
      let s = `<g transform="translate(28 34)"><circle cx="58" cy="60" r="58" fill="#86BDFF"/><path d="M22 34a46 46 0 0 1 24-18" stroke="#fff" stroke-width="7"/>` +
        gT(58, 52, 'Fe', 50) + gT(58, 92, feName, 15, INK, 800) + gT(88, 22, '26', 14, INK, 800) + `</g>`;
      s += gSpark(36, 30, .7) + gSpark(150, 160, .6, '#fff');
      /* дұрыс ұяшық */
      s += `<rect x="176" y="34" width="62" height="62" rx="12" fill="#BDF0DF" stroke-width="3"/>` + gT(207, 65, 'Fe', 26) + gChip(207, 65, 20) + gCheck(240, 34, 13);
      /* қате ұяшық: фишканы алып таста */
      s += `<rect x="176" y="122" width="62" height="62" rx="12" fill="#fff" stroke-width="3"/>` + gT(207, 153, 'F', 28);
      s += gChip(276, 120, 20) + `<path d="M236 150c16 0 26-6 32-18" stroke-width="3.5" stroke-dasharray="5 6"/><path d="M262 126l7-6 2 10" stroke-width="3.5"/>` + gCross(300, 160, 13);
      return gArt(s);
    }
    case 6: { /* Сызық жина */
      const card = gCard(24, 14, 164, { chips: [8, 9, 10, 11, 1, 6], win: [8, 9, 10, 11], line: [8, 11] });
      let s = card.svg;
      s += gPat(216, 18, 44, [4, 5, 6, 7]) + gPat(266, 18, 44, [1, 5, 9, 13]) + gPat(216, 70, 44, [0, 5, 10, 15]) + gPat(266, 70, 44, [3, 6, 9, 12]);
      s += `<rect x="226" y="134" width="74" height="74" rx="14" fill="#FFCBE1" stroke-width="3"/>` + gPat(240, 144, 46, [0, 3, 12, 15]);
      s += gT(263, 124, L.guideCorners, 12, INK, 800);
      return gArt(s);
    }
    case 7: { /* «БИНГО!» де */
      let s = `<path d="M118 120l-34-50M190 120l34-50" stroke-width="9"/><path d="M118 120l-34-50M190 120l34-50" stroke="#2BC9A8" stroke-width="3"/>` +
        `<circle cx="82" cy="66" r="9" fill="#2BC9A8" stroke-width="3.5"/><circle cx="226" cy="66" r="9" fill="#2BC9A8" stroke-width="3.5"/>`;
      s += gMascot(94, 60, 120, 'wow');
      s += `<path d="M22 22h112a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12H96l-12 16-4-16H22a12 12 0 0 1-12-12V34a12 12 0 0 1 12-12Z" fill="#FFC83D" stroke-width="4"/>` + gT(78, 46, L.guideBingo, 28);
      s += gSpark(252, 30, 1.1) + gSpark(290, 84, .8, '#FF8EC2') + gSpark(40, 130, .8, '#86BDFF') + gSpark(262, 150, .7, '#fff');
      [[180, 22, CHIP], [214, 40, '#7C5CFF'], [160, 40, '#2BC9A8'], [292, 36, '#86BDFF'], [30, 106, '#FF8EC2'], [282, 124, '#FFC83D']].forEach(([x, y, col], k) => {
        s += `<rect x="${x}" y="${y}" width="10" height="16" rx="2" fill="${col}" stroke-width="2.5" transform="rotate(${k * 37} ${x + 5} ${y + 8})"/>`;
      });
      return gArt(s);
    }
    case 8: { /* Мұғалім тексереді */
      const card = gCard(20, 20, 150, { chips: [8, 9, 10, 11], win: [8, 9, 10, 11], line: [8, 11] });
      let s = card.svg;
      s += `<circle cx="140" cy="76" r="32" fill="#fff" opacity=".3"/><circle cx="140" cy="76" r="32" stroke-width="6"/><path d="M164 100l28 28" stroke-width="12"/><path d="M164 100l28 28" stroke="#FF9A62" stroke-width="6"/>`;
      s += `<rect x="208" y="22" width="102" height="78" rx="16" fill="#DFF8EC" stroke-width="3.5"/>` + gCheck(236, 61, 17) + gT(282, 61, '+3', 28);
      s += `<rect x="208" y="118" width="102" height="78" rx="16" fill="#FFE4E0" stroke-width="3.5"/>` + gCross(236, 157, 17) +
        `<rect x="262" y="143" width="7" height="28" rx="2" fill="${INK}" stroke="none"/><rect x="276" y="143" width="7" height="28" rx="2" fill="${INK}" stroke="none"/>` + gT(298, 157, '2', 24);
      return gArt(s);
    }
    default: { /* Келесі раунд */
      const card = gCard(26, 30, 150, { chips: [] });
      let s = card.svg;
      s += gChip(196, 60, 15, CHIP) + gChip(214, 30, 12, '#2BC9A8') + gChip(186, 100, 11, '#FFC83D');
      s += `<path d="M150 80c12-8 22-14 32-18M150 96c10 0 22 0 26 2" stroke-width="3" stroke-dasharray="4 7" opacity=".7"/>`;
      /* раундтар шеңбері */
      const cx = 258, cy = 136, R = 46, cols = ['#FFE07A', '#BDF0DF', '#FFCBE1', '#CFDDFF'];
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" stroke-width="3.5" stroke-dasharray="8 8" opacity=".7"/>`;
      [0, 1, 2, 3].forEach(k => {
        const a = -Math.PI / 2 + k * Math.PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        s += `<circle cx="${x}" cy="${y}" r="17" fill="${cols[k]}" stroke-width="3.5"/>` + gT(x, y + 1, String(k + 1), 18);
      });
      s += `<path d="M${cx + 30} ${cy - 40}l10 6-2 11" stroke-width="3.5"/>`;
      s += `<path d="M${cx - 10} ${cy + 2}l7 7 14-16" stroke="#1FB57E" stroke-width="5"/>`;
      return gArt(s);
    }
  }
}
