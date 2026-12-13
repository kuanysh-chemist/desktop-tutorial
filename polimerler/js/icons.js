/* SVG суреттер кітапханасы (барлығы 100×100 координаталарда, қолдан салынған). */
(function () {
  var P = window.P;
  var K = '#14213d';
  var I = {};

  I.bag = '<path d="M20 30 L80 30 L86 92 L14 92 Z" fill="#cfe8ff" stroke="#2f6fed" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M20 30 L20 12 Q20 6 26 6 L34 6 Q40 6 40 12 L40 22 Q50 26 60 22 L60 12 Q60 6 66 6 L74 6 Q80 6 80 12 L80 30" fill="#cfe8ff" stroke="#2f6fed" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M30 46 Q50 56 70 46" fill="none" stroke="#2f6fed" stroke-width="3" opacity=".6"/>' +
    '<path d="M24 40 L22 80" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>';

  I.bottle = '<rect x="40" y="2" width="20" height="10" rx="2.5" fill="#2f6fed"/>' +
    '<path d="M42 12 L58 12 L58 20 Q58 25 64 30 Q72 37 72 50 L72 90 Q72 97 65 97 L35 97 Q28 97 28 90 L28 50 Q28 37 36 30 Q42 25 42 20 Z" fill="#d9f3ff" stroke="#1f7fbf" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<rect x="28" y="54" width="44" height="20" fill="#2f6fed" opacity=".9"/>' +
    '<path d="M34 40 L34 50 M34 80 L34 90" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
    '<text x="50" y="69" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">ПЭТ</text>';

  I.sneaker = '<path d="M6 76 L6 60 Q6 50 16 46 L36 36 Q42 33 46 39 L52 48 Q62 58 82 60 Q96 62 96 74 L96 78 Z" fill="#ffffff" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M4 76 L98 76 L98 82 Q98 88 92 88 L10 88 Q4 88 4 82 Z" fill="#f77f00" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M38 44 L48 52 M34 48 L44 56 M30 52 L40 60" stroke="#2f6fed" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M60 66 Q74 70 90 68" fill="none" stroke="#e63946" stroke-width="5" stroke-linecap="round"/>';

  I.pan = '<circle cx="40" cy="56" r="34" fill="#2b2d42"/><circle cx="40" cy="56" r="27" fill="#4a4e69"/>' +
    '<path d="M22 44 A22 22 0 0 1 40 34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>' +
    '<rect x="70" y="50" width="28" height="12" rx="6" fill="' + K + '"/>' +
    '<circle cx="34" cy="62" r="7" fill="#ffd166"/><circle cx="34" cy="62" r="3.5" fill="#f77f00"/>';

  I.jacket = '<path d="M30 14 L50 22 L70 14 L84 22 L96 62 L84 66 L78 48 L78 94 L22 94 L22 48 L16 66 L4 62 L16 22 Z" fill="#e63946" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M22 40 L78 40 M22 58 L78 58 M22 76 L78 76" stroke="' + K + '" stroke-width="2.5" opacity=".35"/>' +
    '<path d="M50 22 L50 94" stroke="' + K + '" stroke-width="3"/><path d="M30 14 Q50 30 70 14" fill="#c1121f" stroke="' + K + '" stroke-width="3"/>';

  I.gum = '<rect x="10" y="30" width="80" height="40" rx="8" fill="#ff8fab" stroke="' + K + '" stroke-width="3"/>' +
    '<rect x="10" y="42" width="80" height="16" fill="#fff" opacity=".7"/><text x="50" y="55" text-anchor="middle" font-size="13" font-weight="900" fill="#c9184a">САҒЫЗ</text>';

  I.glue = '<rect x="30" y="34" width="40" height="60" rx="8" fill="#fff" stroke="' + K + '" stroke-width="3.5"/>' +
    '<path d="M40 34 L44 14 L56 14 L60 34 Z" fill="#f77f00" stroke="' + K + '" stroke-width="3"/><rect x="46" y="4" width="8" height="11" rx="2" fill="#f77f00" stroke="' + K + '" stroke-width="2.5"/>' +
    '<text x="50" y="70" text-anchor="middle" font-size="15" font-weight="900" fill="#2f6fed">ПВА</text>';

  I.aquarium = '<rect x="8" y="22" width="84" height="64" rx="6" fill="#bde0fe" stroke="#2f6fed" stroke-width="3.5" opacity=".95"/>' +
    '<path d="M8 40 Q30 34 50 40 T92 40 L92 86 L8 86 Z" fill="#7cc6fe" opacity=".7"/>' +
    '<path d="M40 62 q10 -10 20 0 q-10 10 -20 0 z M60 62 l8 -6 l0 12 z" fill="#f77f00"/>' +
    '<path d="M20 86 q4 -16 0 -26 M26 86 q-4 -12 2 -20" stroke="#22a34a" stroke-width="3" fill="none"/>' +
    '<circle cx="72" cy="48" r="3" fill="#fff"/><circle cx="76" cy="38" r="2" fill="#fff"/>';

  I.tire = '<circle cx="50" cy="50" r="44" fill="#2b2d42"/><circle cx="50" cy="50" r="22" fill="#adb5bd" stroke="' + K + '" stroke-width="3"/>' +
    '<circle cx="50" cy="50" r="7" fill="#495057"/>' +
    '<g stroke="#4a4e69" stroke-width="5">' + [0, 30, 60, 90, 120, 150].map(function (a) { return '<line x1="50" y1="9" x2="50" y2="22" transform="rotate(' + a + ' 50 50)"/><line x1="50" y1="78" x2="50" y2="91" transform="rotate(' + a + ' 50 50)"/>'; }).join('') + '</g>';

  I.vest = '<path d="M28 8 L42 8 Q50 18 58 8 L72 8 L74 24 Q86 30 86 44 L86 92 L14 92 L14 44 Q14 30 26 24 Z" fill="#5c6b3c" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<rect x="22" y="48" width="22" height="16" rx="3" fill="#3f4a28"/><rect x="56" y="48" width="22" height="16" rx="3" fill="#3f4a28"/>' +
    '<path d="M50 24 L50 92" stroke="' + K + '" stroke-width="2.5" opacity=".5"/>';

  I.plane = '<path d="M50 6 Q56 6 56 18 L56 40 L94 58 L94 66 L56 56 L56 78 L68 88 L68 94 L50 89 L32 94 L32 88 L44 78 L44 56 L6 66 L6 58 L44 40 L44 18 Q44 6 50 6 Z" fill="#e9ecef" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M47 14 Q50 10 53 14 L53 24 L47 24 Z" fill="#7cc6fe"/>';

  I.rope = '<path d="M14 80 C 30 40, 60 90, 86 20" fill="none" stroke="#b08968" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M14 80 C 30 40, 60 90, 86 20" fill="none" stroke="#7f5539" stroke-width="12" stroke-dasharray="4 7" stroke-linecap="butt"/>';

  I.sock = '<path d="M34 6 L66 6 L66 56 Q66 64 72 68 L84 76 Q94 84 86 92 Q80 98 70 94 L40 78 Q34 74 34 66 Z" fill="#9d4edd" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<rect x="34" y="6" width="32" height="12" fill="#c77dff"/><path d="M34 30 L66 30 M34 42 L66 42" stroke="#c77dff" stroke-width="4"/>';

  I.net = '<rect x="10" y="10" width="80" height="80" rx="6" fill="none" stroke="#1f9d8b" stroke-width="3"/>' +
    '<g stroke="#1f9d8b" stroke-width="2.5">' + [26, 42, 58, 74].map(function (v) { return '<line x1="' + v + '" y1="10" x2="' + v + '" y2="90"/><line x1="10" y1="' + v + '" x2="90" y2="' + v + '"/>'; }).join('') + '</g>' +
    '<path d="M60 50 q10 -10 20 0 q-10 10 -20 0 z" fill="#f77f00"/>';

  I.cotton = '<path d="M50 96 L50 64" stroke="#6b4f2a" stroke-width="5"/><path d="M30 66 Q50 82 70 66 L60 60 L50 70 L40 60 Z" fill="#6b4f2a"/>' +
    '<circle cx="36" cy="44" r="17" fill="#fff" stroke="#c9ccd6" stroke-width="2.5"/><circle cx="64" cy="44" r="17" fill="#fff" stroke="#c9ccd6" stroke-width="2.5"/>' +
    '<circle cx="50" cy="28" r="18" fill="#fff" stroke="#c9ccd6" stroke-width="2.5"/><circle cx="50" cy="52" r="16" fill="#fff" stroke="#c9ccd6" stroke-width="2.5"/>';

  I.sheep = '<g fill="#fff" stroke="#c9ccd6" stroke-width="2.5"><circle cx="34" cy="46" r="15"/><circle cx="52" cy="40" r="16"/><circle cx="68" cy="48" r="14"/><circle cx="44" cy="60" r="15"/><circle cx="62" cy="62" r="14"/></g>' +
    '<rect x="38" y="70" width="6" height="20" rx="2" fill="' + K + '"/><rect x="60" y="70" width="6" height="20" rx="2" fill="' + K + '"/>' +
    '<ellipse cx="20" cy="46" rx="11" ry="13" fill="#3d405b"/><circle cx="17" cy="43" r="2.4" fill="#fff"/><ellipse cx="12" cy="38" rx="6" ry="3" fill="#3d405b" transform="rotate(-30 12 38)"/>';

  I.cocoon = '<ellipse cx="50" cy="54" rx="26" ry="38" fill="#fff8dc" stroke="#e9c46a" stroke-width="3"/>' +
    '<path d="M30 36 Q50 46 70 36 M26 52 Q50 62 74 52 M30 70 Q50 80 70 70" fill="none" stroke="#e9c46a" stroke-width="2.5"/>' +
    '<path d="M50 16 Q60 6 74 8" fill="none" stroke="#e9c46a" stroke-width="2.5"/>';

  I.flax = '<path d="M50 96 L50 30 M50 60 L36 40 M50 50 L64 30" stroke="#588157" stroke-width="4" fill="none"/>' +
    '<g fill="#6a8ee8"><circle cx="50" cy="22" r="8"/><circle cx="36" cy="34" r="7"/><circle cx="66" cy="24" r="7"/></g>' +
    '<g fill="#ffd166"><circle cx="50" cy="22" r="3"/><circle cx="36" cy="34" r="2.5"/><circle cx="66" cy="24" r="2.5"/></g>';

  I.fabric = '<path d="M10 20 Q30 10 50 20 T90 20 L90 82 Q70 92 50 82 T10 82 Z" fill="#90e0ef" stroke="#0077b6" stroke-width="3"/>' +
    '<g stroke="#0077b6" stroke-width="2" opacity=".45">' + [30, 42, 54, 66].map(function (y) { return '<path d="M10 ' + y + ' Q30 ' + (y - 10) + ' 50 ' + y + ' T90 ' + y + '" fill="none"/>'; }).join('') + '</g>';

  I.container = '<path d="M14 40 L86 40 L80 90 Q79 94 75 94 L25 94 Q21 94 20 90 Z" fill="#e9f5db" stroke="#22a34a" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<rect x="8" y="28" width="84" height="14" rx="5" fill="#22a34a"/><text x="50" y="76" text-anchor="middle" font-size="18" font-weight="900" fill="#22a34a">ПП</text>';

  I.window = '<rect x="12" y="8" width="76" height="86" rx="4" fill="#fff" stroke="' + K + '" stroke-width="4"/>' +
    '<rect x="20" y="16" width="27" height="70" fill="#bde0fe"/><rect x="53" y="16" width="27" height="70" fill="#bde0fe"/>' +
    '<path d="M24 30 L36 22 M24 44 L42 32" stroke="#fff" stroke-width="3"/>';

  I.foam = '<path d="M10 36 L60 20 L90 34 L90 74 L40 90 L10 76 Z" fill="#fff" stroke="#adb5bd" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M10 36 L40 50 L90 34 M40 50 L40 90" fill="none" stroke="#adb5bd" stroke-width="3"/>' +
    '<g fill="#dee2e6">' + [[20, 52], [28, 64], [18, 68], [52, 60], [64, 70], [74, 54], [58, 80], [80, 66], [30, 42], [52, 34], [66, 30], [44, 30]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"/>'; }).join('') + '</g>';

  I.cup = '<path d="M22 18 L78 18 L70 92 L30 92 Z" fill="#fff" stroke="#adb5bd" stroke-width="3.5" stroke-linejoin="round"/><rect x="18" y="12" width="64" height="8" rx="3" fill="#dee2e6"/>';

  I.helmet = '<path d="M10 64 Q10 18 50 18 Q90 18 90 64 L80 64 L80 70 L20 70 L20 64 Z" fill="#5c6b3c" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M24 46 Q50 34 76 46" stroke="#3f4a28" stroke-width="4" fill="none"/>';

  I.toothbrush = '<rect x="6" y="56" width="70" height="12" rx="6" fill="#2f6fed" transform="rotate(-12 40 62)"/>' +
    '<g transform="rotate(-12 40 62)"><rect x="70" y="50" width="24" height="10" rx="3" fill="#fff" stroke="#2f6fed" stroke-width="2"/>' +
    '<g stroke="#bde0fe" stroke-width="3">' + [73, 78, 83, 88].map(function (x) { return '<line x1="' + x + '" y1="50" x2="' + x + '" y2="36"/>'; }).join('') + '</g></g>';

  I.tshirt = '<path d="M34 10 Q50 20 66 10 L90 24 L82 42 L72 36 L72 92 L28 92 L28 36 L18 42 L10 24 Z" fill="#2f6fed" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>';

  I.socket = '<rect x="10" y="10" width="80" height="80" rx="18" fill="#f8f9fa" stroke="' + K + '" stroke-width="3.5"/>' +
    '<circle cx="50" cy="50" r="28" fill="#e9ecef" stroke="#adb5bd" stroke-width="3"/>' +
    '<circle cx="38" cy="50" r="5" fill="' + K + '"/><circle cx="62" cy="50" r="5" fill="' + K + '"/>';

  I.flame = '<path d="M50 6 Q72 34 70 58 Q68 86 50 94 Q32 86 30 58 Q30 44 40 34 Q42 48 50 50 Q44 28 50 6 Z" fill="#f77f00"/>' +
    '<path d="M50 44 Q62 60 60 74 Q58 88 50 90 Q42 88 40 74 Q40 62 50 44 Z" fill="#ffd166"/>';

  I.snow = '<g stroke="#2f6fed" stroke-width="7" stroke-linecap="round">' + [0, 60, 120].map(function (a) {
    return '<g transform="rotate(' + a + ' 50 50)"><line x1="50" y1="10" x2="50" y2="90"/><path d="M38 20 L50 30 L62 20 M38 80 L50 70 L62 80" fill="none"/></g>';
  }).join('') + '</g>';

  I.eye = '<path d="M4 50 Q50 0 96 50 Q50 100 4 50 Z" fill="#fff" stroke="' + K + '" stroke-width="3.5"/>' +
    '<circle cx="50" cy="50" r="22" fill="#4f9d69"/><circle cx="50" cy="50" r="10" fill="' + K + '"/><circle cx="44" cy="44" r="4" fill="#fff"/>';

  I.cylinder = '<rect x="28" y="22" width="44" height="74" rx="20" fill="#adb5bd" stroke="' + K + '" stroke-width="3.5"/>' +
    '<rect x="42" y="6" width="16" height="18" rx="3" fill="#6c757d" stroke="' + K + '" stroke-width="3"/><rect x="56" y="10" width="14" height="6" rx="2" fill="#6c757d" stroke="' + K + '" stroke-width="2.5"/>' +
    '<rect x="28" y="50" width="44" height="16" fill="#e63946"/><path d="M36 32 L36 86" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>';

  I.lego = '<path d="M8 46 L60 30 L92 44 L92 74 L40 90 L8 76 Z" fill="#e63946" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M8 46 L40 60 L92 44 M40 60 L40 90" fill="none" stroke="#9d0208" stroke-width="3"/>' +
    [[26, 42], [46, 36], [44, 52], [64, 46], [62, 32]].map(function (p) {
      return '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 6) + '" rx="8" ry="4" fill="#9d0208"/><rect x="' + (p[0] - 8) + '" y="' + p[1] + '" width="16" height="6" fill="#d00000"/><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="8" ry="4" fill="#ff4d6d"/>';
    }).join('');

  I.dandelion = '<path d="M50 96 Q48 70 50 40" stroke="#588157" stroke-width="4" fill="none"/>' +
    '<path d="M50 80 Q30 70 22 76 Q34 84 50 80 M50 70 Q70 60 78 66 Q66 74 50 70" fill="#6a994e"/>' +
    '<g fill="#ffd60a">' + Array.apply(null, Array(16)).map(function (_, i) { return '<ellipse cx="50" cy="20" rx="4" ry="12" transform="rotate(' + (i * 22.5) + ' 50 32)"/>'; }).join('') + '</g><circle cx="50" cy="32" r="8" fill="#ffc300"/>';

  I.fleece = '<path d="M30 14 L50 22 L70 14 L84 22 L96 62 L84 66 L78 48 L78 94 L22 94 L22 48 L16 66 L4 62 L16 22 Z" fill="#2a9d8f" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<g fill="#fff" opacity=".25">' + [[30, 40], [44, 52], [60, 38], [68, 60], [34, 66], [52, 76], [64, 84], [30, 84]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3"/>'; }).join('') + '</g>' +
    '<path d="M50 22 L50 94" stroke="' + K + '" stroke-width="3"/>';

  I.spool = '<rect x="20" y="10" width="60" height="10" rx="3" fill="#b08968" stroke="' + K + '" stroke-width="3"/><rect x="20" y="80" width="60" height="10" rx="3" fill="#b08968" stroke="' + K + '" stroke-width="3"/>' +
    '<rect x="28" y="20" width="44" height="60" fill="#48cae4"/><g stroke="#0096c7" stroke-width="2.5">' + [26, 34, 42, 50, 58, 66, 74].map(function (y) { return '<line x1="28" y1="' + y + '" x2="72" y2="' + (y + 4) + '"/>'; }).join('') + '</g>';

  I.flakes = '<g stroke="#1f7fbf" stroke-width="2.5" stroke-linejoin="round">' + [[20, 30, 0], [48, 22, 30], [72, 36, -20], [30, 60, 45], [60, 62, 10], [80, 74, -40], [44, 82, 70], [16, 82, -10]].map(function (p) {
    return '<path d="M-9 -5 L8 -8 L10 6 L-6 8 Z" fill="#d9f3ff" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"/>';
  }).join('') + '</g>';

  I.protein = '<path d="M8 60 C 20 20, 34 20, 40 50 S 60 80, 70 40 S 88 30, 94 50" fill="none" stroke="#e5007e" stroke-width="7" stroke-linecap="round"/>' +
    [[8, 60], [24, 31], [40, 50], [55, 70], [70, 40], [94, 50]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#ffafcc" stroke="#e5007e" stroke-width="3"/>'; }).join('');

  I.shield = '<path d="M50 6 L88 20 Q88 70 50 94 Q12 70 12 20 Z" fill="#ffd166" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M34 50 L46 62 L68 38" fill="none" stroke="' + K + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';

  I.gear = '<circle cx="50" cy="50" r="30" fill="#adb5bd" stroke="' + K + '" stroke-width="3.5"/><circle cx="50" cy="50" r="12" fill="#fff" stroke="' + K + '" stroke-width="3"/>' +
    '<g fill="#adb5bd" stroke="' + K + '" stroke-width="3">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<rect x="44" y="6" width="12" height="16" rx="2" transform="rotate(' + a + ' 50 50)"/>'; }).join('') + '</g>';

  P.ICONS = I;
  /* Пластмасса қоспалары мен таңбалау кодтарына */
  I.powder = '<path d="M8 90 Q22 52 40 44 Q50 36 60 44 Q78 52 92 90 Z" fill="#f1f3f5" stroke="#868e96" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<circle cx="36" cy="70" r="3.5" fill="#adb5bd"/><circle cx="52" cy="60" r="3.5" fill="#adb5bd"/><circle cx="64" cy="76" r="3.5" fill="#adb5bd"/>' +
    '<circle cx="46" cy="82" r="3" fill="#adb5bd"/><circle cx="74" cy="64" r="3" fill="#ced4da"/><circle cx="26" cy="84" r="3" fill="#ced4da"/>' +
    '<path d="M64 8 L86 30 L74 42 L52 20 Z" fill="#fff" stroke="#868e96" stroke-width="3" stroke-linejoin="round"/>';
  I.hose = '<path d="M12 84 C12 34 50 30 50 56 C50 82 88 78 88 22" fill="none" stroke="#1b7f3a" stroke-width="17" stroke-linecap="round"/>' +
    '<path d="M12 84 C12 34 50 30 50 56 C50 82 88 78 88 22" fill="none" stroke="#5cc27a" stroke-width="9" stroke-linecap="round"/>' +
    '<rect x="78" y="6" width="20" height="16" rx="3" fill="#fb8500" stroke="' + K + '" stroke-width="2.5"/>';
  I.palette = '<path d="M50 8 C78 8 94 26 94 46 C94 60 84 64 74 60 C64 56 56 64 60 74 C64 86 56 94 44 92 C20 88 6 72 6 50 C6 26 24 8 50 8 Z" fill="#fff3d6" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<circle cx="30" cy="32" r="8" fill="#e63946"/><circle cx="54" cy="24" r="8" fill="#2f6fed"/><circle cx="74" cy="36" r="8" fill="#ffb703"/>' +
    '<circle cx="22" cy="56" r="8" fill="#22a34a"/><circle cx="38" cy="76" r="7" fill="#fff" stroke="#adb5bd" stroke-width="2.5"/>';
  I.jug = '<rect x="26" y="4" width="22" height="10" rx="3" fill="#2f6fed"/>' +
    '<path d="M28 14 L46 14 L46 22 L76 22 Q88 22 88 34 L88 88 Q88 95 81 95 L19 95 Q12 95 12 88 L12 40 Q12 30 22 26 L28 22 Z" fill="#fff" stroke="#7a8699" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<rect x="56" y="30" width="22" height="16" rx="7" fill="#e9ecef" stroke="#7a8699" stroke-width="3"/>' +
    '<rect x="20" y="56" width="60" height="22" rx="3" fill="#cfe8ff"/>' +
    '<path d="M20 50 L20 88" stroke="#e9ecef" stroke-width="4" stroke-linecap="round"/>';

  P.icon = function (name) { return I[name] || ''; };
  P.iconG = function (name, x, y, size, attrs) {
    var s = (size || 100) / 100;
    return '<g ' + (attrs || '') + ' transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + I[name] + '</g>';
  };
  P.iconSvg = function (name, px, attrs) {
    return '<svg viewBox="0 0 100 100" width="' + px + '" height="' + px + '" ' + (attrs || '') + '>' + I[name] + '</svg>';
  };
})();
