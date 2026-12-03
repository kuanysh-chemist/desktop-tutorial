/* ===== Суреттер: әр элементке мультфильм стиліндегі иллюстрация ===== */
const INK = '#2B1F4A';

function starPath(cx, cy, R, r, n) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = (Math.PI / n) * i - Math.PI / 2;
    d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}
const sparkle = (x, y, s = 1) =>
  `<path d="${starPath(x, y, 7 * s, 2.6 * s, 4)}" fill="#fff" stroke-width="2.5"/>`;

function art(inner, shadow = true) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">` +
    (shadow ? `<ellipse cx="60" cy="111" rx="38" ry="5" fill="${INK}" opacity=".13"/>` : '') +
    `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
}
const hl = (d, w = 4) => `<path d="${d}" stroke="#fff" stroke-width="${w}" opacity=".85"/>`;

const ART = {
  /* Сутек — Күн */
  H: art(
    [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="60" y1="10" x2="60" y2="20" transform="rotate(${a} 60 56)"/>`).join('') +
    `<circle cx="60" cy="56" r="30" fill="#FFC83D"/>` +
    `<circle cx="60" cy="56" r="20" fill="#FFE07A" stroke="none"/>` +
    hl('M40 46a22 22 0 0 1 12-12')
  ),
  /* Гелий — әуе шары */
  He: art(
    `<path d="M60 84C54 92 68 98 60 106" stroke-width="3"/>` +
    `<path d="M55 79L60 85L65 79Z" fill="#FF7EB6" stroke-width="3"/>` +
    `<ellipse cx="60" cy="46" rx="28" ry="33" fill="#FF7EB6"/>` +
    hl('M42 36a22 24 0 0 1 10-14') + `<circle cx="44" cy="48" r="2.5" fill="#fff" stroke="none"/>`
  ),
  /* Литий — аккумулятор */
  Li: art(
    `<rect x="50" y="18" width="20" height="10" rx="3" fill="#D7DEE8"/>` +
    `<rect x="34" y="27" width="52" height="76" rx="11" fill="#2BC9A8"/>` +
    `<path d="M65 40L50 67H61L55 90L73 59H62L68 40Z" fill="#FFC83D" stroke-width="3.5"/>` +
    hl('M43 38V64')
  ),
  /* Бериллий — изумруд */
  Be: art(
    `<path d="M40 28H80L95 44V80L80 96H40L25 80V44Z" fill="#22C27E"/>` +
    `<path d="M47 41H73L82 50V74L73 83H47L38 74V50Z" fill="#6BE3A8" stroke-width="3"/>` +
    `<path d="M40 28L47 41M80 28L73 41M95 44L82 50M95 80L82 74M80 96L73 83M40 96L47 83M25 80L38 74M25 44L38 50" stroke-width="3"/>` +
    hl('M50 48H66', 3.5) + sparkle(100, 22, 1.1) + sparkle(18, 100, .8)
  ),
  /* Бор — ыстыққа төзімді шыны стақан */
  B: art(
    `<path d="M38 22H82V92A10 10 0 0 1 72 102H48A10 10 0 0 1 38 92Z" fill="#EEF7FF" stroke="none"/>` +
    `<path d="M40 60H80V92A9 9 0 0 1 71 101H49A9 9 0 0 1 40 92Z" fill="#86BDFF" stroke="none"/>` +
    `<path d="M40 60H80" stroke-width="3"/>` +
    `<path d="M32 22H86M38 22V92A10 10 0 0 0 48 102H72A10 10 0 0 0 82 92V22"/>` +
    `<path d="M82 36H72M82 48H76M82 60H72M82 72H76" stroke-width="3"/>` +
    `<circle cx="52" cy="84" r="3.5" fill="#fff" stroke-width="2.5"/><circle cx="62" cy="74" r="2.5" fill="#fff" stroke-width="2.5"/><circle cx="58" cy="92" r="2.5" fill="#fff" stroke-width="2.5"/>` +
    hl('M46 30V52', 3.5)
  ),
  /* Көміртек — алмаз */
  C: art(
    `<path d="M28 46L43 27H77L92 46L60 99Z" fill="#BFE9FF"/>` +
    `<path d="M43 27L51 46H28Z" fill="#fff" stroke="none" opacity=".8"/>` +
    `<path d="M28 46H92M43 27L51 46L60 99M77 27L69 46L60 99M51 46L60 27L69 46" stroke-width="3"/>` +
    sparkle(98, 26) + sparkle(22, 26, .8) + sparkle(94, 86, .7)
  ),
  /* Азот — бұлт, ауаның 78%-ы */
  N: art(
    `<path d="M34 84A16 16 0 0 1 32 52A22 22 0 0 1 72 40A18 18 0 0 1 100 58A14 14 0 0 1 96 84Z" fill="#E4F3FF"/>` +
    `<text x="64" y="76" text-anchor="middle" font-family="Rubik, Nunito, sans-serif" font-weight="800" font-size="22" fill="${INK}" stroke="none">78%</text>` +
    `<path d="M22 98H54M64 98H94M30 106H46" stroke-width="3.5"/>` +
    hl('M40 58a12 12 0 0 1 8-8', 3.5)
  ),
  /* Оттек — O₂ көпіршіктері */
  O: art(
    `<circle cx="52" cy="64" r="28" fill="#86D8FF"/>` +
    `<circle cx="88" cy="38" r="13" fill="#CDEFFF"/><circle cx="92" cy="76" r="8" fill="#CDEFFF"/><circle cx="34" cy="26" r="8" fill="#CDEFFF"/>` +
    `<text x="52" y="73" text-anchor="middle" font-family="Rubik, Nunito, sans-serif" font-weight="800" font-size="26" fill="${INK}" stroke="none">O₂</text>` +
    hl('M34 54a20 20 0 0 1 10-12') + hl('M82 32a7 7 0 0 1 4-3', 3)
  ),
  /* Фтор — тіс пастасы */
  F: art(
    `<rect x="36" y="16" width="48" height="10" rx="3" fill="#fff"/>` +
    `<path d="M38 26H82L72 88H48Z" fill="#fff"/>` +
    `<path d="M41.2 44H78.8L76.6 58H43.4Z" fill="#2BC9A8" stroke="none"/>` +
    `<path d="M41.2 44H78.8M43.4 58H76.6" stroke-width="3"/>` +
    `<rect x="49" y="88" width="22" height="16" rx="4" fill="#FF6B5B"/>` +
    `<path d="M50 70H70" stroke-width="3"/>` + sparkle(98, 34) + sparkle(22, 70, .8)
  ),
  /* Неон — жарнама жазуы */
  Ne: art(
    `<path d="M38 34L48 14M82 34L72 14" stroke-width="3"/>` +
    `<rect x="14" y="34" width="92" height="54" rx="12" fill="#3A2E6B"/>` +
    `<text x="60" y="71" text-anchor="middle" font-family="Rubik, Nunito, sans-serif" font-weight="800" font-size="26" fill="none" stroke="#FF6B5B" stroke-width="7" opacity=".45">NEON</text>` +
    `<text x="60" y="71" text-anchor="middle" font-family="Rubik, Nunito, sans-serif" font-weight="800" font-size="26" fill="none" stroke="#FFD2C4" stroke-width="2">NEON</text>` +
    `<circle cx="26" cy="46" r="2.5" fill="#fff" stroke="none"/>`
  ),
  /* Натрий — тұз сауыты */
  Na: art(
    `<path d="M40 46H80L84 100A4 4 0 0 1 80 104H40A4 4 0 0 1 36 100Z" fill="#EEF7FF"/>` +
    `<path d="M38.6 68H81.4L84 100A3 3 0 0 1 81 103H39A3 3 0 0 1 36 100Z" fill="#fff" stroke="none"/>` +
    `<path d="M38.6 68H81.4" stroke-width="2.5" stroke-dasharray="2 5"/>` +
    `<path d="M40 46V38A20 12 0 0 1 80 38V46Z" fill="#B9C4D6"/>` +
    `<circle cx="51" cy="36" r="2" fill="${INK}" stroke="none"/><circle cx="60" cy="32" r="2" fill="${INK}" stroke="none"/><circle cx="69" cy="36" r="2" fill="${INK}" stroke="none"/>` +
    `<rect x="26" y="16" width="5" height="5" fill="#fff" stroke-width="2" transform="rotate(20 28 18)"/><rect x="40" y="8" width="5" height="5" fill="#fff" stroke-width="2"/><rect x="20" y="30" width="4" height="4" fill="#fff" stroke-width="2"/>` +
    hl('M46 56V94', 3.5)
  ),
  /* Магний — жарқылдақ */
  Mg: art(
    `<path d="M28 106L62 56" stroke-width="9"/><path d="M28 106L62 56" stroke="#A9B1C2" stroke-width="4"/>` +
    `<path d="${starPath(66, 48, 30, 12, 8)}" fill="#FFF1A6"/>` +
    `<circle cx="66" cy="48" r="9" fill="#fff" stroke-width="3"/>` +
    `<path d="M100 20l6-6M104 44h8M96 76l6 6M30 22l-6-6M40 12l-2-8" stroke-width="3.5"/>`
  ),
  /* Алюминий — сусын банкасы */
  Al: art(
    `<rect x="36" y="26" width="48" height="76" rx="9" fill="#D7DEE8"/>` +
    `<rect x="36" y="50" width="48" height="28" fill="#FF6B5B" stroke="none"/>` +
    `<path d="M36 50H84M36 78H84" stroke-width="3"/>` +
    `<ellipse cx="60" cy="28" rx="24" ry="6" fill="#EEF2F7" stroke-width="3.5"/>` +
    `<path d="M56 27h10" stroke-width="4"/>` +
    hl('M45 34V94') + `<path d="${starPath(62, 64, 8, 3.5, 5)}" fill="#fff" stroke="none"/>`
  ),
  /* Кремний — компьютер чипі */
  Si: art(
    [38, 50, 62, 74].map(x => `<rect x="${x}" y="16" width="8" height="14" rx="2" fill="#D7DEE8" stroke-width="3"/><rect x="${x}" y="90" width="8" height="14" rx="2" fill="#D7DEE8" stroke-width="3"/><rect x="16" y="${x}" width="14" height="8" rx="2" fill="#D7DEE8" stroke-width="3"/><rect x="90" y="${x}" width="14" height="8" rx="2" fill="#D7DEE8" stroke-width="3"/>`).join('') +
    `<rect x="28" y="28" width="64" height="64" rx="9" fill="#4A4370"/>` +
    `<rect x="44" y="44" width="32" height="32" rx="5" fill="#7C6BD6" stroke-width="3"/>` +
    `<circle cx="38" cy="38" r="3" fill="#FFC83D" stroke="none"/>` + hl('M50 52h10', 3)
  ),
  /* Фосфор — сіріңке */
  P: art(
    `<g transform="rotate(35 60 70)"><rect x="55" y="40" width="10" height="66" rx="3" fill="#F2C27B"/><ellipse cx="60" cy="40" rx="10" ry="13" fill="#FF5A4E"/></g>` +
    `<path d="M80 8C93 23 93 34 80 41C67 34 67 23 80 8Z" fill="#FFC83D"/>` +
    `<path d="M80 21C86 29 85 35 80 38C75 35 74 29 80 21Z" fill="#FF8A3D" stroke="none"/>` +
    hl('M66 50a6 6 0 0 1 4-3', 3)
  ),
  /* Күкірт — жанартау */
  S: art(
    `<circle cx="50" cy="26" r="9" fill="#EDEAF5"/><circle cx="66" cy="16" r="11" fill="#EDEAF5"/><circle cx="82" cy="24" r="8" fill="#EDEAF5"/>` +
    `<path d="M12 102L46 40H74L108 102Z" fill="#C98B5E"/>` +
    `<path d="M46 40L53 58L59 49L65 63L69 48L74 40Z" fill="#FFD93D" stroke-width="3"/>` +
    `<path d="M32 86l6-8M86 84l-5-9M58 92h8" stroke-width="3"/>`
  ),
  /* Хлор — бассейн */
  Cl: art(
    `<rect x="12" y="56" width="96" height="48" rx="12" fill="#7FD8F0"/>` +
    `<path d="M22 70q8-6 16 0t16 0t16 0t16 0t14 0M22 86q8-6 16 0t16 0t16 0" stroke="#fff" stroke-width="4"/>` +
    `<path d="M76 86V34q0-10-10-10M94 86V34q0-10-10-10M76 46H94M76 62H94" stroke-width="4.5"/>` +
    sparkle(30, 34, .9)
  ),
  /* Аргон — электр шамы */
  Ar: art(
    `<path d="M22 30l-8-6M98 30l8-6M18 52H8M102 52h10M60 4V0" stroke-width="3.5"/>` +
    `<path d="M60 14A30 30 0 0 1 78 68C74 72 72 76 72 80H48C48 76 46 72 42 68A30 30 0 0 1 60 14Z" fill="#FFE680"/>` +
    `<path d="M52 72V58l4-6 4 6 4-6 4 6v14" stroke-width="3"/>` +
    `<rect x="46" y="80" width="28" height="18" rx="3" fill="#B9C4D6"/>` +
    `<path d="M46 86H74M46 92H74" stroke-width="3"/>` +
    `<path d="M54 98h12l-3 6h-6Z" fill="${INK}"/>` + hl('M44 34a20 20 0 0 1 10-8')
  ),
  /* Калий — банан */
  K: art(
    `<path d="M24 46C32 80 62 98 98 82C101 78 99 73 94 73C66 82 45 70 35 43Z" fill="#FFD93D"/>` +
    `<path d="M24 46L19 37L27 34L35 43" fill="#8B5E34" stroke-width="3.5"/>` +
    `<circle cx="99" cy="78" r="3" fill="#6B4A2B" stroke="none"/>` +
    `<path d="M33 52C43 72 62 84 88 80" stroke-width="2.5" opacity=".45"/>` +
    hl('M44 74c8 7 18 11 28 12', 3.5)
  ),
  /* Кальций — сүйек */
  Ca: art(
    `<g transform="rotate(-22 60 60)">` +
    `<circle cx="31" cy="49" r="12" fill="#FFF6E0"/><circle cx="31" cy="71" r="12" fill="#FFF6E0"/>` +
    `<circle cx="89" cy="49" r="12" fill="#FFF6E0"/><circle cx="89" cy="71" r="12" fill="#FFF6E0"/>` +
    `<rect x="30" y="50" width="60" height="20" fill="#FFF6E0" stroke="none"/>` +
    `<path d="M37 50H83M37 70H83"/>` + hl('M42 56H74', 3.5) + `</g>`
  ),
  /* Марганец — күлгін ерітінді колбада */
  Mn: art(
    `<path d="M52 20V48L28 94A6 6 0 0 0 33 103H87A6 6 0 0 0 92 94L68 48V20Z" fill="#F4F1FF" stroke="none"/>` +
    `<path d="M38.4 74H81.6L92 94A6 6 0 0 1 87 103H33A6 6 0 0 1 28 94Z" fill="#9B4DCA" stroke="none"/>` +
    `<path d="M38.4 74H81.6" stroke-width="3"/>` +
    `<path d="M46 20H74M52 20V48L28 94A6 6 0 0 0 33 103H87A6 6 0 0 0 92 94L68 48V20"/>` +
    `<circle cx="54" cy="88" r="3.5" fill="#fff" stroke-width="2.5"/><circle cx="66" cy="82" r="2.5" fill="#fff" stroke-width="2.5"/><circle cx="60" cy="60" r="2.5" fill="#fff" stroke-width="2.5"/><circle cx="62" cy="36" r="2" fill="#fff" stroke-width="2"/>` +
    hl('M57 28V46', 3)
  ),
  /* Темір — магнит */
  Fe: art(
    `<path d="M36 12Q60-4 84 12" stroke-width="3" stroke-dasharray="4 7"/>` +
    `<path d="M30 34V64A30 30 0 0 0 90 64V34H72V64A12 12 0 0 1 48 64V34Z" fill="#FF5A4E"/>` +
    `<rect x="30" y="18" width="18" height="16" rx="2" fill="#E3E8EF"/><rect x="72" y="18" width="18" height="16" rx="2" fill="#E3E8EF"/>` +
    hl('M37 44V64a23 23 0 0 0 8 17')
  ),
  /* Мыс — сым орамы */
  Cu: art(
    `<path d="M24 60C10 62 12 90 26 98M96 60C110 58 108 30 94 22" stroke-width="10"/>` +
    `<path d="M24 60C10 62 12 90 26 98M96 60C110 58 108 30 94 22" stroke="#E07B39" stroke-width="5"/>` +
    [34, 47, 60, 73, 86].map(x => `<ellipse cx="${x}" cy="60" rx="10" ry="25" stroke-width="10"/><ellipse cx="${x}" cy="60" rx="10" ry="25" stroke="#E98A4A" stroke-width="5"/>`).join('') +
    `<path d="M26 98l4 4M94 22l-4-4" stroke-width="6" stroke="#FFC83D"/>`
  ),
  /* Мырыш — мырышталған шелек */
  Zn: art(
    `<path d="M30 40C30 4 90 4 90 40"/>` +
    `<path d="M28 40H92L84 102H36Z" fill="#C9D3E0"/>` +
    `<path d="M30.2 56H89.8M32.6 74H87.4M34.8 90H85.2" stroke-width="3"/>` +
    `<path d="M22 40H98" stroke-width="7"/>` + hl('M42 48L46 96')
  ),
  /* Бром — қызыл-қоңыр сұйықтық */
  Br: art(
    `<path d="M52 26c-7-6 4-10-2-17M68 24c7-6-4-10 2-17" stroke="#D9734E" stroke-width="4"/>` +
    `<path d="M40 52H80V98A6 6 0 0 1 74 104H46A6 6 0 0 1 40 98Z" fill="#F6F0EA" stroke="none"/>` +
    `<path d="M40 70H80V98A6 6 0 0 1 74 104H46A6 6 0 0 1 40 98Z" fill="#B5462E" stroke="none"/>` +
    `<path d="M40 70H80" stroke-width="3"/>` +
    `<path d="M50 52V40H70V52H80V98A6 6 0 0 1 74 104H46A6 6 0 0 1 40 98V52Z"/>` +
    `<path d="M47 40H73V33A13 8 0 0 0 47 33Z" fill="#3A2E6B"/>` + hl('M47 60V94', 3.5)
  ),
  /* Күміс — күміс медаль */
  Ag: art(
    `<path d="M40 8L54 50L64 46L52 8Z" fill="#4F8CFF"/><path d="M80 8L66 50L56 46L68 8Z" fill="#FF6B5B"/>` +
    `<circle cx="60" cy="76" r="27" fill="#D7DEE8"/><circle cx="60" cy="76" r="18" fill="#EEF2F7" stroke-width="3"/>` +
    `<path d="${starPath(60, 77, 11, 4.6, 5)}" fill="#B9C4D6" stroke-width="3"/>` + hl('M41 66a20 20 0 0 1 9-11')
  ),
  /* Йод — йод тұнбасы және кристалдар */
  I: art(
    `<rect x="48" y="18" width="24" height="13" rx="3" fill="#3A2E6B"/>` +
    `<rect x="52" y="31" width="16" height="12" fill="#8A4B2A"/>` +
    `<path d="M42 43H78V96A8 8 0 0 1 70 104H50A8 8 0 0 1 42 96Z" fill="#8A4B2A"/>` +
    `<rect x="47" y="58" width="26" height="26" rx="4" fill="#fff" stroke-width="3"/>` +
    `<path d="M60 64V78M53 71H67" stroke="#7C5CFF" stroke-width="4"/>` +
    `<path d="M88 96l6-9 6 9-6 9Z" fill="#6A3FA0" stroke-width="3"/><path d="M100 104l4-6 4 6-4 5Z" fill="#6A3FA0" stroke-width="2.5"/>` +
    hl('M46 48V92', 3)
  ),
  /* Алтын — құймалар */
  Au: art(
    [[12, 102], [64, 102], [38, 80]].map(([x, y]) =>
      `<path d="M${x} ${y}H${x + 44}L${x + 38} ${y - 16}H${x + 6}Z" fill="#FFC83D"/>` +
      `<path d="M${x + 6} ${y - 16}H${x + 38}L${x + 33} ${y - 22}H${x + 11}Z" fill="#FFE68A"/>` +
      `<path d="M${x + 10} ${y - 5}H${x + 22}" stroke="#fff" stroke-width="3.5" opacity=".9"/>`).join('') +
    sparkle(92, 40) + sparkle(24, 48, .8)
  ),
  /* Сынап — термометр */
  Hg: art(
    `<rect x="50" y="10" width="20" height="76" rx="10" fill="#fff"/>` +
    `<circle cx="60" cy="92" r="16" fill="#B9C4D6"/>` +
    `<rect x="56" y="40" width="8" height="46" fill="#9AA6B8" stroke="none"/>` +
    `<path d="M56 40H64" stroke-width="3"/>` +
    `<path d="M72 22H80M72 34H77M72 46H80M72 58H77M72 70H80" stroke-width="3"/>` +
    hl('M50 88a10 10 0 0 1 5-7', 3)
  ),
  /* Қорғасын — ауыр гір */
  Pb: art(
    `<path d="M47 50A13 13 0 1 1 73 50" stroke-width="7"/>` +
    `<path d="M28 102L40 48H80L92 102Z" fill="#7A8296"/>` +
    `<path d="M18 104l-8 4M102 104l8 4M14 96l-8-1M106 96l8-1" stroke-width="3"/>` +
    hl('M46 58L40 92')
  )
};

/* Кейіпкер: бет-әлпеті бар колба. mood: happy | sad | think | wow */
function mascot(mood = 'happy') {
  const mouths = {
    happy: `<path d="M48 82Q60 96 72 82Z" fill="${INK}"/><path d="M53 87Q60 92 67 87" stroke="#FF7E9E" stroke-width="3"/>`,
    sad: `<path d="M50 90Q60 80 70 90"/>`,
    think: `<circle cx="60" cy="87" r="4" fill="${INK}"/>`,
    wow: `<ellipse cx="60" cy="87" rx="6" ry="8" fill="${INK}"/>`
  };
  const eyes = mood === 'sad'
    ? `<path d="M44 70q4-4 8 0M68 70q4-4 8 0"/>`
    : `<circle cx="48" cy="72" r="4.5" fill="${INK}" stroke="none"/><circle cx="72" cy="72" r="4.5" fill="${INK}" stroke="none"/><circle cx="49.5" cy="70.5" r="1.5" fill="#fff" stroke="none"/><circle cx="73.5" cy="70.5" r="1.5" fill="#fff" stroke="none"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true" class="mascot mascot--${mood}">` +
    `<ellipse cx="60" cy="112" rx="34" ry="5" fill="${INK}" opacity=".13"/>` +
    `<g class="mascot-bubbles" fill="#fff" stroke="${INK}" stroke-width="3"><circle cx="66" cy="14" r="5"/><circle cx="54" cy="6" r="3"/></g>` +
    `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M50 22V46L22 94A7 7 0 0 0 28 104H92A7 7 0 0 0 98 94L70 46V22Z" fill="#F3FBFF" stroke="none"/>` +
    `<path d="M36.6 70H83.4L98 94A7 7 0 0 1 92 104H28A7 7 0 0 1 22 94Z" fill="#2BC9A8" stroke="none"/>` +
    `<path d="M36.6 70H83.4" stroke-width="3"/>` +
    `<path d="M44 22H76M50 22V46L22 94A7 7 0 0 0 28 104H92A7 7 0 0 0 98 94L70 46V22"/>` +
    `<ellipse cx="38" cy="84" rx="6" ry="3.5" fill="#FF9EB8" stroke="none" opacity=".85"/><ellipse cx="82" cy="84" rx="6" ry="3.5" fill="#FF9EB8" stroke="none" opacity=".85"/>` +
    eyes + mouths[mood] +
    `<path d="M55 30V44" stroke="#fff" stroke-width="3.5" opacity=".9"/>` +
    `</g></svg>`;
}

/* Логотип: атом */
const LOGO_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="3.5">` +
  `<ellipse cx="32" cy="32" rx="27" ry="11" class="orbit o1"/><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(60 32 32)" class="orbit o2"/><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(-60 32 32)" class="orbit o3"/>` +
  `</g><circle cx="32" cy="32" r="8" fill="#FF6B5B" stroke="${INK}" stroke-width="3.5"/><circle cx="29.5" cy="29.5" r="2.2" fill="#fff"/>` +
  `<circle r="4" fill="#FFC83D" stroke="${INK}" stroke-width="2.5" class="electron"><animateMotion dur="3.2s" repeatCount="indefinite" path="M59 32a27 11 0 1 1-54 0a27 11 0 1 1 54 0"/></circle></svg>`;

/* Интерфейс белгішелері (24×24, түсі currentColor) */
const UI = (() => {
  const s = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="ui-ico"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</g></svg>`;
  return {
    soundOn: s('<path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor" stroke-width="1.6"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    soundOff: s('<path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor" stroke-width="1.6"/><path d="M17 9l5 6M22 9l-5 6"/>'),
    gear: s('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3"/><circle cx="12" cy="12" r="7"/>'),
    expand: s('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    play: s('<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>'),
    pause: s('<path d="M8 5v14M16 5v14" stroke-width="3.2"/>'),
    reset: s('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>'),
    eye: s('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: s('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 3.9M6.4 6.4A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.4-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    table: s('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16"/>'),
    check: s('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>'),
    close: s('<path d="M6 6l12 12M18 6 6 18" stroke-width="2.8"/>'),
    trophy: s('<path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9.5 18h5"/>'),
    arrow: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    printer: s('<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7Z"/>'),
    spin: s('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4.5h-4.5"/>'),
    flag: s('<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>'),
    timer: s('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2.5h6"/>'),
    book: s('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19V5M8 7h7"/>'),
    cards: s('<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/><path d="M6.5 11h6M6.5 15h6"/>'),
    flask: s('<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>'),
    guide: s('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h1M12 8h4M8 12h1M12 12h4M8 16h1M12 16h4"/>'),
    bulb: s('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3Z"/>'),
    bolt: s('<path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6Z" fill="currentColor" stroke-width="1.6"/>'),
    star: s('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z" fill="currentColor"/>'),
    minus: s('<path d="M6 12h12"/>'),
    gamepad: s('<path d="M6 8h12a4 4 0 0 1 4 4v1.5a3.5 3.5 0 0 1-6.3 2.1L14.5 14h-5l-1.2 1.6A3.5 3.5 0 0 1 2 13.5V12a4 4 0 0 1 4-4Z"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16.5" cy="11.5" r=".8" fill="currentColor"/><circle cx="18" cy="13.5" r=".8" fill="currentColor"/>')
  };
})();

/* Ұтыс үлгісінің кішкентай суреті (4×4 тор) */
function patternIcon(kind, size = 44) {
  const sets = {
    row: [4, 5, 6, 7], col: [1, 5, 9, 13], diag: [0, 5, 10, 15], anti: [3, 6, 9, 12],
    corners: [0, 3, 12, 15], full: Array.from({ length: 16 }, (_, i) => i), rows: [8, 9, 10, 11], lines: [0, 5, 10, 15]
  };
  const on = new Set(sets[kind] || []);
  let cells = '';
  for (let i = 0; i < 16; i++) {
    const x = 4 + (i % 4) * 10, y = 4 + Math.floor(i / 4) * 10;
    cells += `<rect x="${x}" y="${y}" width="8" height="8" rx="2" fill="${on.has(i) ? 'var(--coral)' : 'var(--cell-off)'}" stroke="${INK}" stroke-width="${on.has(i) ? 1.6 : 1}"/>`;
  }
  return `<svg viewBox="0 0 46 46" width="${size}" height="${size}" aria-hidden="true" class="pattern-ico">${cells}</svg>`;
}

/* Автордың белгісі: kuanysh.chemist */
function brandMark(cls = '') {
  return `<span class="kc-mark ${cls}"><span class="kc-ico"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <path d="M12.5 4h7M13.5 4v8L6.6 23.6A3 3 0 0 0 9.2 28h13.6a3 3 0 0 0 2.6-4.4L18.5 12V4" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M9.6 19h12.8l2.4 4.6a1.8 1.8 0 0 1-1.6 2.6H8.8a1.8 1.8 0 0 1-1.6-2.6Z" fill="#2BC9A8"/>
    <circle cx="13.5" cy="23" r="1.6" fill="#fff"/><circle cx="18" cy="21.6" r="1.1" fill="#fff"/>
    <circle cx="23.5" cy="7" r="2" fill="#FFC83D" stroke="${INK}" stroke-width="1.4"/><circle cx="26.5" cy="12" r="1.3" fill="#FF7EB6" stroke="${INK}" stroke-width="1.2"/>
  </svg></span><span class="kc-text">kuanysh<b>.chemist</b></span></span>`;
}
