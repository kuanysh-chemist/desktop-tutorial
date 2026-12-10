/* ШАБЛОН — жаңа мысалға арналған үлгі. Жұмыс істейтін толық мысал (басты бетте көрінбейді).
   Ашу: topics/_template/example-0.html

   Жаңа мысал қосу:
     1. assets/js/catalog.js — тақырыптың examples тізіміне мысалды жазыңыз (n, level, title, task, ready: true).
        Шарттағы маңызды үзіктер: {#кілт hl salt|мәтін} — кейін S.q(cond, 'кілт') арқылы аламыз.
     2. Осы екі файлды topics/<тақырып>/example-N.html және example-N.js деп көшіріңіз,
        .html ішіндегі <title> және <script src="example-N.js"> жолын, .js ішіндегі topic / n мәндерін өзгертіңіз.
     3. Тексеру: node tools/check.js --only <тақырып>/N   (барлық қадам алға/артқа, қабаттасу, консоль қателері)

   Ережелер (CLAUDE.md-де толығырақ):
     · Әр қадам — S.step(бөлім, fn(tl)). Бөлімдер: cond, given, model, solve, answer, check, extra.
     · Бір қадамда бір ғана жаңа нәрсе қозғалады; әр анимация бірдеңе түсіндіреді.
     · Барлық элемент алдын ала жасалып, жасырылады (S.hideNow) — қадамдар тек көрсетеді/жылжытады.
     · Таймлайнда fromTo қолдансаңыз: immediateRender: false; transformOrigin-ді from-та да беріңіз;
       «соғу» (pulse) үшін fromTo емес, to + keyframes (S.pulse) қолданыңыз.
     · Түстер мағынасы: тұз — salt (янтарь), су — water (көк), белгісіз — unk (күлгін), жауап — ans (жасыл), қате — err.

   Есеп (үлгі): 200 г суда 50 г тұз ерітілді. ω(тұз) = ?
     1-қадам. m(ерітінді) = 200 + 50 = 250 г
     2-қадам. ω(тұз) = 50 : 250 = 0,2 = 20% */
Lesson.run({
  topic: '_template',
  n: 0,
  build: function (S) {
    var C = S.C, V = S.V, t = S.t;

    /* ---------- 1. Шарт: мәтін catalog.js-тен алынады ---------- */
    var cond = S.condition();
    var cM1 = S.q(cond, 'm1'), cM2 = S.q(cond, 'm2'), cFind = S.q(cond, 'find');

    /* ---------- 2. Берілгені / Табу керек ---------- */
    var G = S.given({
      given: [{ kk: 'm({water|су}) = 200 г', ru: 'm({water|воды}) = 200 г' },
        { kk: 'm({salt|тұз}) = 50 г', ru: 'm({salt|соли}) = 50 г' }],
      find: [{ kk: 'ω({salt|тұз}) — {unk|?}', ru: 'ω({salt|соли}) — {unk|?}' }]
    });

    /* ---------- 3. Модель (SVG). Координаталар модель аймағының өлшемінен есептеледі ---------- */
    var M = S.model(), W = M.w, H = M.h, svg = M.svg;
    var BX = 26, BW = W - 52, BH = 56, barY = H - 130, baseY = barY - 104;
    var bk = { x: W * 0.3, w: Math.min(190, W * 0.3), h: Math.min(220, baseY - 30) };
    var bl = { x: W * 0.72, w: Math.min(260, W * 0.4) };

    // Стакандағы су (V.at — орау тобы; анимацияны ішкі түйінге қолданамыз)
    var beaker = V.beaker({ w: bk.w, h: bk.h, level: 0.5 });
    V.at(beaker.g, bk.x, baseY, svg);
    // Таразы және ондағы тұз
    var bal = V.balance({ w: bl.w, value: '0,0 г' });
    V.at(bal.g, bl.x, baseY, svg);
    var salt = V.powder({ w: bl.w * 0.5 });
    V.at(salt.g, bl.x, baseY + bal.panTop, svg);
    var lblWater = S.mlabel({ kk: '{water|су}', ru: '{water|вода}' }, bk.x, baseY + 34, { cls: 'small' });
    var lblSol = S.mlabel({ kk: '{b|ерітінді}', ru: '{b|раствор}' }, bk.x, baseY + 34, { cls: 'small' });
    var lblSalt = S.mlabel({ kk: '{salt|тұз}', ru: '{salt|соль}' }, bl.x, baseY + 34, { cls: 'small' });

    // Масса жолағы: ұзындығы массаға пропорционал (су 200 + тұз 50 = 250)
    var bar = V.bar({ x: BX, y: barY, w: BW, h: BH, total: 250, segs: [
      { k: 'w', v: 200, fill: C.waterFill, text: '#fff', sym: t({ kk: 'су', ru: 'вода' }), symColor: C.water },
      { k: 's', v: 50, fill: C.saltFill, sym: t({ kk: 'тұз', ru: 'соль' }), symColor: C.salt }
    ] }, svg);
    var brace = V.brace({ x1: BX, x2: BX + BW, y: barY + BH + 8, dir: 1, depth: 12, label: '250 г', size: 28, gap: 20 }, svg);

    // Бастапқы күй: модельдің бәрі жасырын
    S.hideNow([beaker.g, bal.g, salt.g, bar.frame, brace.path, brace.label]);
    ['w', 's'].forEach(function (key) {
      gsap.set(bar.segs[key].rect, { attr: { width: 0 } });
      S.hideNow([bar.segs[key].val, bar.segs[key].sym]);
    });

    /* ---------- 4. Шешім (дәптер). Слот: {#кілт slot түс|мән|бос орын} — мән кейін ұшып келеді ---------- */
    var l1 = S.line('{step|' + S.stepN(1) + '} ' + t({ kk: 'Ерітіндінің массасы = су + тұз', ru: 'Масса раствора = вода + соль' }));
    var l1f = S.line(t({ kk: 'm(ерітінді)', ru: 'm(раствора)' }) + ' = {#a slot water|200|?} + {#b slot salt|50|?} ' +
      '<span data-k="res" class="nw">= <b data-k="r250">250</b> г</span>', { cls: 'f', hide: ['res'] });
    var l2 = S.line('{step|' + S.stepN(2) + '} <span class="hint">' + t({ kk: 'ω = бөлік : бүтін', ru: 'ω = часть : целое' }) + '</span>');
    var l2f = S.line(t({ kk: 'ω(тұз)', ru: 'ω(соли)' }) + ' = {#n50 slot salt|50|?} : {#n250 slot|250|?} ' +
      '<span data-k="r2" class="nw">= 0,2 = <b data-k="p20" class="c-salt">20%</b></span>', { cls: 'f', hide: ['r2'] });
    var ans = S.answer(t({ kk: 'ω(тұз)', ru: 'ω(соли)' }) + ' = <b data-k="a20" class="c-salt">20%</b>');
    var a20 = S.hideNow(S.q(ans, 'a20'));

    /* ---------- Қосымша карточка: think | mistake | practice ---------- */
    var think = S.card({ kind: 'think',
      body: { kk: 'Неге 50 : 200 емес?', ru: 'Почему не 50 : 200?' },
      answer: { kk: 'ω — бөліктің {b|бүтінге} қатынасы. Бүтін — {b|ерітінді} (250 г), су емес.',
        ru: 'ω — отношение части к {b|целому}. Целое — {b|раствор} (250 г), а не вода.' } });

    /* ---------- Қадамдар ---------- */
    // 1. Шарттағы сандар мен ізделетін шама түспен белгіленеді
    S.step('cond', function (tl) {
      S.mark(tl, cM1);
      S.mark(tl, cM2, { at: '>-0.1' });
      S.mark(tl, cFind, { at: '>+0.15' });
    });
    // 2. Шарттан «Берілгені» мен «Табу керекке» ұшады
    S.step('given', function (tl) {
      S.fly(tl, cM1, G.given[0]);
      S.fly(tl, cM2, G.given[1], { at: '>-0.2' });
      S.fly(tl, cFind, G.find[0], { at: '>+0.1' });
    });
    // 3. Модель: стақандағы су, таразыда тұз (көрсеткіш 0 → 50 г)
    S.step('model', function (tl) {
      S.show(tl, beaker.g, { y: 10 });
      S.show(tl, lblWater, { at: '<' });
      S.show(tl, bal.g, { y: 10 });
      S.pop(tl, salt.g, { from: 0.4 });
      S.show(tl, lblSalt, { at: '<' });
      S.count(tl, bal.display, 0, 50, { dur: 0.8, at: '<', format: function (v) { return Chem.num(v, 1) + ' г'; } });
    });
    // 4. Тұз суға түседі → еріп кетеді; таразы 0-ге оралады; стақанда енді ерітінді
    S.step('model', function (tl) {
      var dx = bk.x - bl.x, dy = -bk.h * 0.35 - bal.panTop;
      S.hide(tl, lblSalt, { dur: 0.25 });
      tl.to(salt.g, { x: dx, duration: 0.9, ease: 'power1.inOut' }, '<');
      tl.to(salt.g, { keyframes: [{ y: -90, duration: 0.45, ease: 'sine.out' }, { y: dy, duration: 0.45, ease: 'sine.in' }] }, '<');
      S.count(tl, bal.display, 50, 0, { dur: 0.6, at: '<', format: function (v) { return Chem.num(v, 1) + ' г'; } });
      tl.to(salt.g, { autoAlpha: 0, scale: 0.3, transformOrigin: '50% 50%', duration: 0.6, ease: 'power1.in' }, '>');
      tl.to(beaker.liquid, { attr: beaker.levelAttr(0.56), duration: 0.6, ease: 'power2.out' }, '<');
      tl.to(beaker.surface, { attr: beaker.surfaceAttr(0.56), duration: 0.6, ease: 'power2.out' }, '<');
      S.hide(tl, lblWater, { dur: 0.25 });
      S.show(tl, lblSol, { y: 0 });
    });
    // 5. 1-қадам: жолақ толады (су, сосын тұз) — мәндер ұяларға ұшады
    S.step('solve', function (tl) {
      S.write(tl, [l1, l1f]);
      S.show(tl, bar.frame, { y: 0, dur: 0.3 });
      ['w', 's'].forEach(function (key) {
        var sg = bar.segs[key];
        tl.fromTo(sg.rect, { attr: { width: 0 } }, { attr: { width: sg.w }, duration: 0.6, ease: 'power2.out', immediateRender: false }, '>');
        S.show(tl, [sg.val, sg.sym], { y: 0, dur: 0.25, at: '>-0.15' });
        S.fly(tl, sg.val, S.q(l1f, key === 'w' ? 'a' : 'b'), { dur: 0.7 });
      });
    });
    // 6. Қосынды 250 г — бүкіл жолақ
    S.step('solve', function (tl) {
      S.show(tl, S.q(l1f, 'res'), { y: 0, dur: 0.4 });
      S.show(tl, brace.path, { y: 0, dur: 0.3 });
      S.fly(tl, S.q(l1f, 'r250'), brace.label, { dur: 0.75 });
    });
    // 7. Ойлан!
    S.step('solve', function (tl) { S.openCard(tl, think); });
    // 8. Жауабы: бүтін — бүкіл жолақ
    S.step('solve', function (tl) {
      S.revealCard(tl, think);
      S.pulse(tl, [brace.path, brace.label], { scale: 1.08, dur: 0.6 });
    });
    // 9. 2-қадам: бөлік (тұз, 50) және бүтін (250) формулаға ұшады
    S.step('solve', function (tl) {
      S.closeCard(tl, think);
      S.write(tl, [l2, l2f]);
      S.fly(tl, bar.segs.s.val, S.q(l2f, 'n50'), { dur: 0.75, at: '>+0.1' });
      S.fly(tl, brace.label, S.q(l2f, 'n250'), { dur: 0.75, at: '>-0.15' });
    });
    // 10. 0,2 = 20% — жолақтың тұз бөлігі «соғады»
    S.step('solve', function (tl) {
      S.show(tl, S.q(l2f, 'r2'), { y: 0, dur: 0.45 });
      S.pulse(tl, [bar.segs.s.rect, bar.segs.s.val], { scale: 1.12, dur: 0.5 });
    });
    // 11. Жауап
    S.step('answer', function (tl) {
      S.write(tl, ans, { dur: 0.5 });
      S.fly(tl, S.q(l2f, 'p20'), a20, { dur: 0.8 });
    });
  }
});
