/* 1-мысал. Мыс купоросындағы су (жеңіл).
   Шешім (мұғалімнің шешімі, өзгертілмеген):
     1-қадам. M(CuSO4·5H2O) = 64 + 32 + 4·16 + 5·18 = 250 г/моль
     2-қадам. 1 моль гидраттағы судың массасы: 5·18 = 90 г
     3-қадам. ω(H2O) = 90 : 250 = 0,36 = 36%
   Модель не түсіндіреді:
     · «·5H2O» — бір CuSO4 бөлшегіне 5 су молекуласы бекітілген (лупа ішінде санаймыз);
       су қосылғанда ақ ұнтақ көк кристалға айналады (шынайы факт).
     · Молярлық масса — жолақ: әр атомның массасы жолақтың бір бөлігі, барлығы 250.
     · Массалық үлес — бүтін жолақтың (250 = 100%) су боялған бөлігі (90 = 36%). */
Lesson.run({
  topic: 'kristallogidrattar',
  n: 1,
  build: function (S) {
    var C = S.C, V = S.V, t = S.t;

    /* ---------- 1. Шарт ---------- */
    var cond = S.condition();
    var cF = S.q(cond, 'f'), cFs = S.q(cond, 'fs'), cFw = S.q(cond, 'fw'), cFind = S.q(cond, 'find');

    /* ---------- 2. Берілгені / Табу керек ---------- */
    var G = S.given({ given: ['{salt|CuSO4}{water|·5H2O}'], find: ['ω({water|H2O}) — {unk|?}'] });

    /* ---------- 3. Модель ---------- */
    var M = S.model(), W = M.w, svg = M.svg;
    var H = M.h, L;
    if (S.portrait) {
      // Тігінен: жолақтар төменде, лупа мен ұяшықтар жоғарыда — биіктікке қарай масштабталады
      var barY = H - 150, pctY = barY - 132, capY = pctY - 84;
      var zr = Math.min(140, (capY - 44) / 2), ch = Math.min(116, (capY - 40) / 2 - 8);
      L = {
        k: zr / 140, zoom: { x: 30 + zr, y: 12 + zr, r: zr }, mac: { x: 2 * zr + 150, y: zr + 40, w: 170 }, macLbl: zr + 100,
        cap: { x: zr + 110, y: capY }, cellHdr: { x: 800, y: 14 },
        cell: { w: 150, h: ch, xs: [715, 885, 715, 885], ys: [34 + ch / 2, 34 + ch / 2, 46 + 1.5 * ch, 46 + 1.5 * ch] },
        pctY: pctY, barY: barY
      };
    } else {
      L = {
        k: 1, zoom: { x: 200, y: 158, r: 140 }, mac: { x: 505, y: 192, w: 180 }, macLbl: 252, cap: { x: 230, y: 332 },
        cellHdr: { x: W / 2, y: 374 }, cell: { w: 106, h: 112, xs: [], ys: [454, 454, 454, 454] },
        pctY: 438, barY: 560
      };
      for (var ci = 0; ci < 4; ci++) L.cell.xs.push(W / 2 + (ci - 1.5) * (L.cell.w + 18));
    }
    var BX = 26, BW = W - 52, BH = 62, k = L.k;

    // Лупа сызықтары: көзге көрінетін ұнтақтан → «ішіне үңілу»
    var cone = V.g(null, svg);
    [-0.62, 0.62].forEach(function (a) {
      V.mk('line', { x1: L.mac.x - L.mac.w * 0.4, y1: L.mac.y - 24, x2: L.zoom.x + L.zoom.r * Math.cos(a), y2: L.zoom.y + L.zoom.r * Math.sin(a),
        stroke: C.mute, 'stroke-width': 2.5, 'stroke-dasharray': '7 7' }, cone);
    });
    // Лупа (дөңгелек «микроскоп» көрінісі)
    var zoomW = V.g({ transform: V.tr(L.zoom.x, L.zoom.y) }, svg);
    var zoom = V.g(null, zoomW);
    V.mk('circle', { r: L.zoom.r, fill: '#fff' }, zoom);
    var clipId = V.id('zoom');
    V.mk('circle', { r: L.zoom.r - 2 }, V.mk('clipPath', { id: clipId }, zoom));
    var inside = V.g({ 'clip-path': 'url(#' + clipId + ')' }, zoom);
    V.mk('circle', { r: L.zoom.r, fill: 'none', stroke: '#94A3B8', 'stroke-width': 4 }, zoom);
    var tile = V.saltTile({ w: 140 * k, h: 70 * k, size: 34 * k, label: 'CuSO4' });
    V.at(tile.g, 0, 0, inside);
    var waters = [], digits = [];
    for (var i = 0; i < 5; i++) {
      var ang = (-126 + 72 * i) * Math.PI / 180, R0 = 104 * k;
      var wx = R0 * Math.cos(ang), wy = R0 * Math.sin(ang);
      var wm = V.water({ r: 19 * k });
      V.at(wm.g, wx, wy, inside);
      waters.push({ g: wm.g, x: wx, y: wy });
      var dg = V.text(String(i + 1), { size: Math.round(21 * k), weight: 800, fill: '#fff' });
      V.at(dg, wx, wy, inside);
      digits.push(dg);
    }
    // Көзге көрінетін зат: ақ ұнтақ → көк кристалл
    var dish = V.dish({ w: L.mac.w });
    V.at(dish.g, L.mac.x, L.mac.y, svg);
    var powder = V.powder({ w: L.mac.w * 0.66 });
    V.at(powder.g, L.mac.x, L.mac.y, svg);
    var crys = V.crystal({ size: 44 * k });
    V.at(crys.g, L.mac.x - 6, L.mac.y + 4, svg);
    var lblWhite = S.mlabel({ kk: 'ақ ұнтақ', ru: 'белый порошок' }, L.mac.x, L.macLbl, { cls: 'small' });
    var lblBlue = S.mlabel({ kk: '{water|көк кристалл}', ru: '{water|синий кристалл}' }, L.mac.x, L.macLbl, { cls: 'small' });
    var cap1 = S.mlabel({ kk: '{salt|CuSO4} — сусыз тұз', ru: '{salt|CuSO4} — безводная соль' }, L.cap.x, L.cap.y, { cls: 'cap' });
    var cap2 = S.mlabel('{salt|CuSO4}·{water|5H2O} = {salt|CuSO4} + 5 {water|H2O}', L.cap.x, L.cap.y, { cls: 'cap' });

    // Периодтық кестенің ұяшықтары
    var cellsHdr = S.mlabel({ kk: 'Ar — периодтық кестеден', ru: 'Ar — из периодической таблицы' }, L.cellHdr.x, L.cellHdr.y, { cls: 'small' });
    var cells = [['Cu', 29, 64], ['S', 16, 32], ['O', 8, 16], ['H', 1, 1]].map(function (d, j) {
      var c = V.cell({ sym: d[0], z: d[1], ar: d[2], w: L.cell.w, h: L.cell.h });
      V.at(c.g, L.cell.xs[j], L.cell.ys[j], svg);
      return c;
    });

    // Пайыздық жолақ (бүтін = 100%) — 12-қадамда шығады
    var MW = BW * 160 / 250, PH = 46, PY = L.pctY;
    var conn = V.g(null, svg);
    [BX, BX + MW, BX + BW].forEach(function (x) {
      V.mk('line', { x1: x, y1: PY + PH + 4, x2: x, y2: L.barY - 46, stroke: C.mute, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }, conn);
    });
    var pctRects = V.g(null, svg);
    V.mk('rect', { x: BX, y: PY, width: MW, height: PH, fill: C.saltSoft, stroke: C.salt, 'stroke-width': 2.5 }, pctRects);
    V.mk('rect', { x: BX + MW, y: PY, width: BW - MW, height: PH, fill: C.waterFill, stroke: C.water, 'stroke-width': 2.5 }, pctRects);
    var p64 = V.text('64%', { x: BX + MW / 2, y: PY + PH / 2, size: 28, weight: 800, fill: C.salt }, svg);
    var p36 = V.text('36%', { x: BX + MW + (BW - MW) / 2, y: PY + PH / 2, size: 32, weight: 800, fill: '#fff' }, svg);
    var pBrace = V.brace({ x1: BX, x2: BX + BW, y: PY - 8, dir: -1, depth: 11, label: '100%', size: 26, gap: 18 }, svg);

    // Молярлық масса жолағы: ұзындығы массаға пропорционал
    var bar = V.bar({ x: BX, y: L.barY, w: BW, h: BH, total: 250, valueSize: 28, symSize: 25, segs: [
      { k: 'cu', v: 64, fill: C.saltFill1, sym: 'Cu', symColor: C.salt },
      { k: 's', v: 32, fill: C.saltFill, sym: 'S', symColor: C.salt },
      { k: 'o', v: 64, fill: C.saltFill3, sym: 'O4', symColor: C.salt },
      { k: 'w', v: 90, fill: C.waterFill, text: '#fff', sym: '5H2O', symColor: C.water }
    ] }, svg);
    var merged = V.g(null, svg);
    V.mk('rect', { x: BX, y: L.barY, width: MW, height: BH, fill: C.saltFill, stroke: '#fff', 'stroke-width': 2 }, merged);
    V.text('160', { x: BX + MW / 2, y: L.barY + BH / 2, size: 30, weight: 800 }, merged);
    V.text('CuSO4', { x: BX + MW / 2, y: L.barY - 22, size: 25, weight: 700, fill: C.salt }, merged);
    svg.appendChild(bar.frame); // жақтау біріккен бөліктің үстінде тұрсын
    var brace = V.brace({ x1: BX, x2: BX + BW, y: L.barY + BH + 8, dir: 1, depth: 12, label: '250 г/моль', size: 28, gap: 20 }, svg);

    // Бастапқы күй: модельдің бәрі жасырын
    S.hideNow([cone, zoom, tile.g, dish.g, powder.g, crys.g, cellsHdr, conn, pctRects, p64, p36, pBrace.g, merged, bar.frame, brace.path, brace.label]);
    S.hideNow(waters.map(function (w) { return w.g; }));
    S.hideNow(digits);
    S.hideNow(cells.map(function (c) { return c.g; }));
    ['cu', 's', 'o', 'w'].forEach(function (key) {
      var sg = bar.segs[key];
      gsap.set(sg.rect, { attr: { width: 0 } });
      S.hideNow([sg.val, sg.sym]);
    });

    /* ---------- 4. Шешім (дәптер) ---------- */
    var l1 = S.line('{step|' + S.stepN(1) + '} ' + t({ kk: 'Молярлық массаны табамыз:', ru: 'Находим молярную массу:' }));
    var l1f = S.line('M(CuSO4·5H2O) = {#cu slot salt|64|Cu} + {#s slot salt|32|S} + {salt|4·}{#o slot salt|16|O} + {water|5·}{#w slot water|18|H2O} ' +
      '<span data-k="res" class="nw">= <b data-k="r250">250</b> г/моль</span>', { cls: 'f', hide: ['res'] });
    var l1n = S.line('M(H2O) = 2·1 + 16 = {#w18 water b|18} г/моль', { cls: 'note' });
    var l2 = S.line('{step|' + S.stepN(2) + '} ' + t({ kk: '1 моль гидраттағы судың массасы:', ru: 'Масса воды в 1 моль гидрата:' }));
    var l2f = S.line('{water|5·18} = {water b|90 г}', { cls: 'f' });
    var l3 = S.line('{step|' + S.stepN(3) + '} <span class="hint">' + t({ kk: 'ω = бөлік : бүтін', ru: 'ω = часть : целое' }) + '</span>');
    var l3f = S.line('ω(H2O) = {#n90 slot water|90|?} : {#n250 slot|250|?} <span data-k="r3" class="nw">= 0,36 = <b class="c-water">36%</b></span>', { cls: 'f', hide: ['r3'] });
    var ans = S.answer('ω(H2O) = <b data-k="a36" class="c-water">36%</b>');
    var a36 = S.hideNow(S.q(ans, 'a36'));

    /* ---------- Қосымша карточкалар ---------- */
    var think = S.card({ kind: 'think',
      body: { kk: '1 моль CuSO4·5H2O ішінде неше моль су бар?', ru: 'Сколько моль воды содержится в 1 моль CuSO4·5H2O?' },
      answer: { kk: '{water b|5 моль.} Модельге қара: әр CuSO4 бөлшегіне 5 су молекуласы келеді.',
        ru: '{water b|5 моль.} Посмотри на модель: на каждую частицу CuSO4 приходится 5 молекул воды.' } });
    var X = Chem.ICONS.cross, OK = Chem.ICONS.check;
    var mistake = S.card({ kind: 'mistake', body: {
      kk: '<div class="cm-row">' + X + '<span>M = 64 + 32 + 4·16 + {err b|18} = {strike|178}</span></div>' +
        '<p>«·5H2O» — бұл {b|бес} су молекуласы. Судың массасын 5-ке көбейту керек:</p>' +
        '<div class="cm-row">' + OK + '<span>M = 64 + 32 + 4·16 + {water b|5·18} = {b|250} г/моль</span></div>',
      ru: '<div class="cm-row">' + X + '<span>M = 64 + 32 + 4·16 + {err b|18} = {strike|178}</span></div>' +
        '<p>«·5H2O» — это {b|пять} молекул воды. Массу воды нужно умножить на 5:</p>' +
        '<div class="cm-row">' + OK + '<span>M = 64 + 32 + 4·16 + {water b|5·18} = {b|250} г/моль</span></div>'
    } });
    var practice = S.card({ kind: 'practice',
      body: { kk: 'Гипстегі ({salt|CaSO4}·{water|2H2O}) судың массалық үлесін есептеңдер.<br>{mute|Ar(Ca) = 40}',
        ru: 'Вычислите массовую долю воды в гипсе ({salt|CaSO4}·{water|2H2O}).<br>{mute|Ar(Ca) = 40}' },
      answer: '<span class="row">M(CaSO4·2H2O) = 40 + 32 + 4·16 + {water|2·18} = 172 г/моль</span>' +
        '<span class="row">m(H2O) = 2·18 = {water|36 г}</span>' +
        '<span class="row">ω(H2O) = 36 : 172 ≈ 0,209 = {water b|20,9%}</span>' });

    /* ---------- Қадамдар ---------- */
    // 1. Шарттағы маңызды үзіктер түспен белгіленеді: тұз — янтарь, су — көк, ізделетін шама — күлгін
    S.step('cond', function (tl) {
      S.mark(tl, cFs);
      S.mark(tl, cFw, { at: '>-0.1' });
      S.mark(tl, cFind, { at: '>+0.15' });
    });
    // 2. Формула «Берілгеніге», ізделетін шама «Табу керекке» ұшады
    S.step('given', function (tl) {
      S.fly(tl, cF, G.given[0]);
      S.fly(tl, cFind, G.find[0], { at: '>+0.1' });
    });
    // 3. Көзге көрінетін зат (ақ ұнтақ) → лупамен ішіне үңілеміз → CuSO4 бөлшегі
    S.step('model', function (tl) {
      S.show(tl, [dish.g, powder.g], { y: 10 });
      S.show(tl, lblWhite, { at: '<' });
      S.show(tl, cone, { y: 0, dur: 0.4 });
      S.pop(tl, zoom, { from: 0.3, dur: 0.55, ease: 'power3.out' });
      S.pop(tl, tile.g, { from: 0.6 });
      S.show(tl, cap1);
    });
    // 4. Бес су молекуласы бір-бірлеп бекітіледі (санаймыз 1…5) → ұнтақ көгеріп, кристалл болады
    S.step('model', function (tl) {
      waters.forEach(function (w, j) {
        tl.fromTo(w.g, { x: w.x * 0.95, y: w.y * 0.95, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.45, ease: 'power2.out', immediateRender: false }, j ? '>-0.05' : '>');
        S.pop(tl, digits[j], { from: 0.3, dur: 0.25, at: '>-0.08' });
      });
      S.hide(tl, [powder.g, lblWhite], { at: '>+0.2', dur: 0.45 });
      S.pop(tl, crys.g, { at: '<', from: 0.4, dur: 0.6 });
      S.show(tl, lblBlue, { at: '<0.2' });
      S.hide(tl, cap1, { dur: 0.25 });
      S.show(tl, cap2);
    });
    // 5. 1-қадам: формула «бос ұяларымен» жазылады, периодтық кесте ұяшықтары шығады
    S.step('solve', function (tl) {
      S.write(tl, [l1, l1f, l1n]);
      S.show(tl, cellsHdr);
      S.pop(tl, cells.map(function (c) { return c.g; }), { stagger: 0.12, from: 0.6 });
    });
    // 6. Ar мәндері кестеден ұяларға ұшып келеді, 18 — су молекуласының массасы
    S.step('solve', function (tl) {
      S.fly(tl, cells[0].ar, S.q(l1f, 'cu'), { dur: 0.7 });
      S.fly(tl, cells[1].ar, S.q(l1f, 's'), { dur: 0.7, at: '>-0.2' });
      S.fly(tl, cells[2].ar, S.q(l1f, 'o'), { dur: 0.7, at: '>-0.2' });
      S.fly(tl, S.q(l1n, 'w18'), S.q(l1f, 'w'), { dur: 0.7, at: '>-0.2' });
    });
    // 7. Қосынды 250 г/моль → жолақ бөлік-бөлігімен толады: Cu + S + O4 + 5H2O
    S.step('solve', function (tl) {
      S.show(tl, S.q(l1f, 'res'), { y: 0, dur: 0.4 });
      S.show(tl, bar.frame, { y: 0, dur: 0.3 });
      ['cu', 's', 'o', 'w'].forEach(function (key) {
        var sg = bar.segs[key];
        tl.fromTo(sg.rect, { attr: { width: 0 } }, { attr: { width: sg.w }, duration: 0.42, ease: 'power2.out', immediateRender: false }, '>');
        S.show(tl, [sg.val, sg.sym], { y: 0, dur: 0.25, at: '>-0.12' });
      });
      S.show(tl, brace.path, { y: 0, dur: 0.3 });
      S.fly(tl, S.q(l1f, 'r250'), brace.label, { dur: 0.75 });
    });
    // 8. Ойлан!
    S.step('solve', function (tl) { S.openCard(tl, think); });
    // 9. Жауабы: 5 моль — модельдегі 5 молекула кезекпен «жыпылықтайды»
    S.step('solve', function (tl) {
      S.revealCard(tl, think);
      S.pulse(tl, waters.map(function (w) { return w.g; }), { stagger: 0.18, scale: 1.3, dur: 0.45 });
    });
    // 10. 2-қадам: судың массасы 5·18 = 90 г — жолақтың көк бөлігі; тұз бөліктері бірігеді (160)
    S.step('solve', function (tl) {
      S.closeCard(tl, think);
      S.hide(tl, [cellsHdr].concat(cells.map(function (c) { return c.g; })), { dur: 0.3, at: '<' });
      S.write(tl, [l2, l2f]);
      S.pulse(tl, [bar.segs.w.rect, bar.segs.w.val], { scale: 1.12, dur: 0.5 });
      S.show(tl, merged, { y: 0, dur: 0.5, at: '>+0.1' });
      S.hide(tl, ['cu', 's', 'o'].reduce(function (a, key) { return a.concat([bar.segs[key].val, bar.segs[key].sym]); }, []), { dur: 0.4, at: '<' });
    });
    // 11. 3-қадам: ω = бөлік : бүтін — 90 (көк бөлік) және 250 (бүтін жолақ) формулаға ұшады
    S.step('solve', function (tl) {
      S.write(tl, [l3, l3f]);
      S.fly(tl, bar.segs.w.val, S.q(l3f, 'n90'), { dur: 0.75, at: '>+0.1' });
      S.fly(tl, brace.label, S.q(l3f, 'n250'), { dur: 0.75, at: '>-0.15' });
    });
    // 12. 0,36 = 36%: дәл сол жолақ пайызбен — бүтін 100%, су бөлігі 36%
    S.step('solve', function (tl) {
      S.show(tl, S.q(l3f, 'r3'), { y: 0, dur: 0.45 });
      S.show(tl, conn, { y: 0, dur: 0.35 });
      tl.fromTo(pctRects, { scaleX: 0, autoAlpha: 1, transformOrigin: '0% 50%' }, { scaleX: 1, autoAlpha: 1, duration: 0.7, ease: 'power2.inOut', transformOrigin: '0% 50%', immediateRender: false }, '>');
      S.pop(tl, [p64, p36], { stagger: 0.15, from: 0.5 });
      S.show(tl, pBrace.g, { y: 6, dur: 0.4 });
    });
    // 13. Жауап
    S.step('answer', function (tl) {
      S.write(tl, ans, { dur: 0.5 });
      S.fly(tl, p36, a36, { dur: 0.8 });
    });
    // 14–16. Жиі кездесетін қате → Өзің шешіп көр → жауабы
    S.step('extra', function (tl) { S.openCard(tl, mistake); });
    S.step('extra', function (tl) {
      S.closeCard(tl, mistake);
      S.openCard(tl, practice);
    });
    S.step('extra', function (tl) { S.revealCard(tl, practice); });
  }
});
