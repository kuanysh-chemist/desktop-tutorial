/* 2-блок. Полимерлену реакциясы: 12–25-слайдтар */
(function () {
  var P = window.P;
  var B = '2-блок · Полимерлену';
  var K = '#14213d';

  function fade(tl, el, at, d) { tl.fromTo(el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: d || 0.45 }, at); }

  /* ---------- 12. Этилен → полиэтилен: қос байланыс үзіледі ---------- */
  var mols = [380, 800, 1220];
  function atom(x, y, el, r, fill, tc, fs) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>' +
      '<text x="' + x + '" y="' + (y + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="900" fill="' + tc + '">' + el + '</text>';
  }
  function ethylene(cx) {
    var y = 400, a = cx - 60, b = cx + 60, h = '';
    h += '<line x1="' + a + '" y1="' + (y - 11) + '" x2="' + b + '" y2="' + (y - 11) + '" stroke="' + K + '" stroke-width="8"/>';
    h += '<line class="pi" x1="' + a + '" y1="' + (y + 11) + '" x2="' + b + '" y2="' + (y + 11) + '" stroke="' + K + '" stroke-width="8"/>';
    [a, b].forEach(function (x) {
      h += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - 95) + '" stroke="' + K + '" stroke-width="7"/>';
      h += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 95) + '" stroke="' + K + '" stroke-width="7"/>';
      h += atom(x, y - 105, 'H', 24, '#e6eaf2', K, 28) + atom(x, y + 105, 'H', 24, '#e6eaf2', K, 28);
      h += atom(x, y, 'C', 34, K, '#fff', 36);
    });
    // бос валенттіліктер (байланыс үзілгенде пайда болады)
    h += '<g class="fv" opacity="0"><line x1="' + (a - 34) + '" y1="' + y + '" x2="' + (a - 62) + '" y2="' + y + '" stroke="#e63946" stroke-width="8" stroke-linecap="round"/><circle cx="' + (a - 70) + '" cy="' + y + '" r="8" fill="#e63946"/>' +
      '<line x1="' + (b + 34) + '" y1="' + y + '" x2="' + (b + 62) + '" y2="' + y + '" stroke="#e63946" stroke-width="8" stroke-linecap="round"/><circle cx="' + (b + 70) + '" cy="' + y + '" r="8" fill="#e63946"/></g>';
    return h;
  }
  P.add({
    id: 'pe', name: 'Этилен → полиэтилен', block: B, time: 60, type: 'content',
    title: 'Полимерлену: қос байланыс үзіледі',
    notes: '1) Әр этилендегі қос байланыстың біреуі (π-байланыс) үзіледі — көміртек атомдарында бос валенттілік пайда болады. 2) Молекулалар бір-біріне жалғанады — жаңа C–C байланыстары. 3) Құрылымдық буын және теңдеу. Қосымша өнім бөлінбейді! <b>1:00</b>',
    html: function () {
      var h = '<svg class="abs" style="left:0;top:0" width="1600" height="900">';
      mols.forEach(function (cx) { h += '<g class="mol">' + ethylene(cx) + '</g>'; });
      h += '<line class="nb" x1="654" y1="400" x2="706" y2="400" stroke="#22a34a" stroke-width="10" stroke-linecap="round"/>' +
        '<line class="nb" x1="894" y1="400" x2="946" y2="400" stroke="#22a34a" stroke-width="10" stroke-linecap="round"/>' +
        '<g class="ends" opacity="0"><line x1="406" y1="400" x2="440" y2="400" stroke="' + K + '" stroke-width="8" stroke-dasharray="6 8"/><line x1="1160" y1="400" x2="1194" y2="400" stroke="' + K + '" stroke-width="8" stroke-dasharray="6 8"/></g>' +
        '<rect class="unit" x="700" y="270" width="200" height="260" rx="20" fill="none" stroke="#f77f00" stroke-width="6" stroke-dasharray="14 10" opacity="0"/>' +
        '<text class="unit" x="800" y="252" text-anchor="middle" font-size="30" font-weight="900" fill="#f77f00" opacity="0">құрылымдық буын</text>' +
        '</svg>' +
        '<div class="abs center t-sm s1" style="left:0;right:0;top:560px;opacity:0;color:#e63946">π-байланыс үзілді → бос валенттілік</div>' +
        '<div class="abs center eq" style="left:0;right:0;top:600px;opacity:0"><div class="t-lg">' + P.c('n CH2=CH2') + ' → ' + P.c('(–CH2–CH2–)n') + '</div>' +
        '<div class="t-sm muted" style="margin-top:14px">еселі байланыс үзіліп, мономерлер жалғанады · <b class="c-teal">қосымша өнім бөлінбейді</b></div></div>';
      return h;
    },
    init: function (root) { gsap.set(P.$$(root, '.nb'), { drawSVG: '0%' }); },
    steps: [
      function (tl, root) {
        tl.to(P.$$(root, '.pi'), { stroke: '#e63946', duration: 0.3 });
        tl.to(P.$$(root, '.pi'), { scaleX: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'power2.in' }, 0.6);
        tl.to(P.$$(root, '.fv'), { opacity: 1, duration: 0.3 }, 1.0);
        fade(tl, P.$(root, '.s1'), 1.0);
      },
      function (tl, root) {
        var g = P.$$(root, '.mol');
        tl.to(P.$(root, '.s1'), { opacity: 0, duration: 0.2 }, 0);
        tl.to(g[0], { x: 180, duration: 0.8, ease: 'power2.inOut' }, 0);
        tl.to(g[2], { x: -180, duration: 0.8, ease: 'power2.inOut' }, 0);
        tl.to(P.$$(root, '.fv'), { opacity: 0, duration: 0.3 }, 0.6);
        tl.to(P.$$(root, '.nb'), { drawSVG: '100%', duration: 0.3, stagger: 0.1 }, 0.75);
        tl.to(P.$(root, '.ends'), { opacity: 1, duration: 0.3 }, 0.9);
      },
      function (tl, root) {
        tl.to(P.$$(root, '.unit'), { opacity: 1, duration: 0.4 });
        fade(tl, P.$(root, '.eq'), 0.3);
      }
    ]
  });

  /* ---------- 13. CH2=CH–X: орынбасарды ауыстыр — жаңа полимер ---------- */
  var subs = [
    { x: 'H', name: 'полиэтилен', abbr: 'ПЭ', icon: 'bag', use: 'пакет, пленка' },
    { x: 'CH3', name: 'полипропилен', abbr: 'ПП', icon: 'container', use: 'контейнер, арқан' },
    { ring: true, name: 'полистирол', abbr: 'ПС', icon: 'foam', use: 'пенопласт, ыдыс' },
    { x: 'Cl', name: 'поливинилхлорид', abbr: 'ПВХ', icon: 'window', use: 'терезе рамасы, линолеум' }
  ];
  function xSlot() {
    var h = '<span class="xslot" style="position:relative;display:inline-block;width:0;height:2.2em">';
    subs.forEach(function (s, j) {
      h += '<span class="xv xv' + j + '" style="position:absolute;left:0;top:0;width:max-content;color:#e63946;opacity:0">' +
        (s.ring ? '<span style="margin-top:-.55em">' + P.ring('v', 1.9) + '</span>' : P.chem(s.x)) + '</span>';
    });
    h += '<span class="xv xq" style="position:absolute;left:0;top:0;width:max-content;color:#e63946">X</span>';
    return h + '</span>';
  }
  P.add({
    id: 'subst', name: 'Орынбасарды ауыстыр — жаңа полимер', block: B, time: 45, type: 'content',
    title: 'X-ті ауыстыр — жаңа полимер',
    notes: 'Бір ғана ой: мономер CH₂=CH–X. X өзгерсе — басқа полимер шығады. Әр басқан сайын X ауысады: H, CH₃, C₆H₅ (бензол сақинасы), Cl. <b>0:45</b>',
    html: function () {
      var X = { html: xSlot() };
      var eq = P.fx(['n CH2=', { m: 'CH', d: X }, ' → (–CH2–', { m: 'CH', d: { html: xSlot() } }, '–)n']);
      var h = '<div class="abs" style="left:80px;top:230px;font-size:66px">' + eq + '</div><div class="abs" style="left:960px;top:190px;width:620px">';
      subs.forEach(function (s, j) {
        h += '<div class="row r' + j + '" style="display:flex;align-items:center;gap:20px;margin-bottom:14px;opacity:0">' + P.iconSvg(s.icon, 120) +
          '<div><div class="t" style="line-height:1.1;font-size:34px"><span class="c-red">' + (s.ring ? P.c('C6H5') : P.c(s.x)) + '</span> → ' + s.name + '</div>' +
          '<div class="t-xs muted">' + s.use + '</div></div></div>';
      });
      return h + '</div>';
    },
    init: function (root) {
      P.$$(root, '.xslot').forEach(function (sl) { gsap.set(P.$$(sl, '.xv'), { opacity: 0, xPercent: -50 }); gsap.set(P.$(sl, '.xq'), { opacity: 1 }); });
    },
    steps: subs.map(function (s, j) {
      return function (tl, root) {
        P.$$(root, '.xslot').forEach(function (sl) {
          tl.to(P.$$(sl, '.xv'), { opacity: 0, duration: 0.2 }, 0);
          tl.fromTo(P.$(sl, '.xv' + j), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.2);
        });
        tl.fromTo(P.$(root, '.r' + j), { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.45 }, 0.3);
      };
    })
  });

  /* ---------- 14. Білесің бе? Пенопласт (қосымша) ---------- */
  P.add({
    id: 'eps', name: 'Білесің бе? Пенопласт', block: B, time: 30, type: 'fact', optional: true,
    title: 'Пенопласт — көбік полистирол',
    notes: 'Көбік полистирол (пенопласт) шамамен 98% ауадан тұрады: ауа тұйық көпіршіктерде қамалған. Сондықтан ол өте жеңіл әрі жылуды нашар өткізеді. <b>0:30</b>',
    html: function () {
      var bub = '';
      for (var i = 0; i < 46; i++) {
        var a = i * 2.39996, rr = 22 * Math.sqrt(i);
        bub += '<circle cx="' + (200 + rr * Math.cos(a)).toFixed(0) + '" cy="' + (200 + rr * Math.sin(a)).toFixed(0) + '" r="' + (14 + (i % 4) * 3) + '" fill="#fff" stroke="#adb5bd" stroke-width="3"/>';
      }
      return '<div class="abs" style="left:90px;top:250px">' + P.iconSvg('foam', 300) + '</div>' +
        '<svg class="abs zoom" style="left:430px;top:200px;opacity:0" width="400" height="400"><clipPath id="zc"><circle cx="200" cy="200" r="190"/></clipPath>' +
        '<g clip-path="url(#zc)"><rect width="400" height="400" fill="#dee2e6"/>' + bub + '</g><circle cx="200" cy="200" r="190" fill="none" stroke="' + K + '" stroke-width="6"/></svg>' +
        '<div class="abs t" style="left:900px;top:220px;width:640px">Ішінде миллиондаған тұйық көпіршік бар.</div>' +
        '<div class="abs bar" style="left:900px;top:380px;width:640px;height:90px;border-radius:20px;overflow:hidden;background:#495057;opacity:0">' +
        '<div class="fill" style="height:100%;width:98%;background:#bde0fe;display:flex;align-items:center;padding-left:24px;font-size:40px;font-weight:900">≈ 98% ауа</div></div>' +
        '<div class="abs t-xs muted lg" style="left:900px;top:480px;width:640px;text-align:right;opacity:0">≈ 2% полистирол</div>' +
        '<div class="abs t res" style="left:900px;top:560px;width:640px;opacity:0">Сондықтан ол <b class="c-blue">өте жеңіл</b> әрі <b class="c-orange">жылуды нашар өткізеді</b>.</div>';
    },
    steps: [
      function (tl, root) {
        tl.fromTo(P.$(root, '.zoom'), { opacity: 0, scale: 0.3, transformOrigin: '0% 50%' }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.5)' });
        tl.to(P.$(root, '.bar'), { opacity: 1, duration: 0.2 }, 0.5);
        tl.fromTo(P.$(root, '.fill'), { width: '0%' }, { width: '98%', duration: 1.2, ease: 'power2.out' }, 0.6);
        tl.to(P.$(root, '.lg'), { opacity: 1, duration: 0.3 }, 1.5);
        fade(tl, P.$(root, '.res'), 1.7);
      }
    ]
  });

  /* ---------- 15. Сұрақ: CF2=CF2 полимерленсе? ---------- */
  P.add({
    id: 'tfe-q', name: 'CF₂=CF₂ полимерленсе не түзіледі?', block: B, time: 30, type: 'question',
    title: P.c('CF2=CF2') + ' полимерленсе, не түзіледі?',
    notes: 'Оқушыға тақтада теңдеуді жаздыруға болады. Жауап — тефлон (политетрафторэтилен). <b>0:30</b>',
    answer: 'n CF₂=CF₂ → (–CF₂–CF₂–)ₙ — тефлон',
    html: function () {
      return '<div class="abs center" style="left:0;right:0;top:250px"><div style="font-size:90px;font-weight:900">' + P.c('CF2=CF2') + '</div>' +
        '<div class="t muted">тетрафторэтилен</div></div>' +
        '<div class="abs center ans" style="left:0;right:0;top:470px;opacity:0"><div class="t-lg">' + P.c('n CF2=CF2') + ' → ' + P.c('(–CF2–CF2–)n') + '</div>' +
        '<div style="display:flex;justify-content:center;align-items:center;gap:30px;margin-top:20px">' + P.iconSvg('pan', 150) +
        '<div style="text-align:left"><div class="t-lg c-purple">тефлон</div><div class="t-sm muted">ештеңе жабыспайды</div></div></div></div>';
    },
    steps: [function (tl, root) { tl.fromTo(P.$(root, '.ans'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }); }]
  });

  /* ---------- 16. Білесің бе? Тефлон кездейсоқ ашылды ---------- */
  P.add({
    id: 'teflon', name: 'Білесің бе? Тефлон', block: B, time: 45, type: 'fact',
    title: '1938 жыл: «бос» баллонның құпиясы',
    notes: 'Рой Планкетт (DuPont) жаңа салқындатқыш алу үшін тетрафторэтилен газын баллонда сақтаған. Бір күні баллоннан газ шықпады, бірақ ол ауыр еді. Ашып қараса — ішінде ақ ұнтақ: газ өздігінен полимерленіп кеткен. <b>0:45</b>',
    html: function () {
      var pw = '<path class="pw" d="M170 640 Q330 520 490 640 Z" fill="#fff" stroke="#adb5bd" stroke-width="4"/>';
      for (var i = 0; i < 30; i++) {
        var ang = i * 2.4, rr = 12 + (i * 37) % 120;
        pw += '<circle class="pw" cx="' + (330 + Math.cos(ang) * rr).toFixed(0) + '" cy="' + (620 - Math.abs(Math.sin(ang)) * (60 - rr * 0.35) - 10).toFixed(0) + '" r="' + (9 + i % 5 * 2) + '" fill="#fff" stroke="#adb5bd" stroke-width="2.5"/>';
      }
      return '<svg class="abs" style="left:60px;top:140px" width="700" height="720" viewBox="0 0 700 720">' +
        '<g class="cyl"><g class="cl">' + '<g transform="translate(220,60) scale(4.2)">' + P.icon('cylinder') + '</g></g></g>' +
        '<g class="q" opacity="0"><circle cx="560" cy="110" r="60" fill="#fff" stroke="' + K + '" stroke-width="5"/><text x="560" y="140" text-anchor="middle" font-size="84" font-weight="900" fill="#e63946">?</text></g>' +
        pw + '</svg>' +
        '<div class="abs t" style="left:800px;top:220px;width:740px">Химик <b>Рой Планкетт</b> баллонда тетрафторэтилен газын сақтаған.</div>' +
        '<div class="abs t s1" style="left:800px;top:380px;width:740px;opacity:0">Бір күні вентильді ашса — <b class="c-red">газ шықпады</b>. Бірақ баллон ауыр!</div>' +
        '<div class="abs t s2" style="left:800px;top:540px;width:740px;opacity:0">Баллонды кесіп ашса, ішінде — <span class="hl">ақ ұнтақ</span>. Газ өздігінен полимерленіп, <b class="c-purple">тефлон</b> түзілген!</div>';
    },
    init: function (root) { gsap.set(P.$$(root, '.pw'), { opacity: 0 }); },
    steps: [
      function (tl, root) {
        tl.to(P.$(root, '.cyl'), { rotation: 6, transformOrigin: '50% 90%', duration: 0.12, repeat: 5, yoyo: true });
        tl.set(P.$(root, '.cyl'), { rotation: 0 });
        tl.fromTo(P.$(root, '.q'), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(2)' }, 0.5);
        fade(tl, P.$(root, '.s1'), 0.4);
      },
      function (tl, root) {
        tl.to(P.$(root, '.q'), { opacity: 0, duration: 0.2 });
        tl.to(P.$(root, '.cyl'), { rotation: -35, x: -120, y: -90, transformOrigin: '50% 60%', duration: 0.6, ease: 'power2.inOut' }, 0.1);
        P.$$(root, '.pw').forEach(function (p, j) {
          tl.fromTo(p, { opacity: 0, y: -200 }, { opacity: 1, y: 0, duration: 0.5, ease: 'bounce.out' }, 0.6 + j * 0.025);
        });
        fade(tl, P.$(root, '.s2'), 0.8);
      }
    ]
  });

  /* ---------- 17. Тағы үш полимер ---------- */
  var three = [
    { name: 'Полиизобутилен', icon: 'gum', use: 'сағыздың негізі, герметик',
      eq: ['n CH2=', { m: 'C', u: 'CH3', d: 'CH3' }, ' → (–CH2–', { m: 'C', u: 'CH3', d: 'CH3' }, '–)n'] },
    { name: 'Поливинилацетат', icon: 'glue', use: 'ПВА желімі, бояу',
      eq: ['n CH2=', { m: 'CH', d: 'O–CO–CH3' }, ' → (–CH2–', { m: 'CH', d: 'O–CO–CH3' }, '–)n'] },
    { name: 'Полиметилметакрилат', sub: 'органикалық шыны', icon: 'aquarium', use: 'жарықтың ≈92%-ын өткізеді: аквариум, фара',
      eq: ['n CH2=', { m: 'C', u: 'CH3', d: 'COOCH3' }, ' → (–CH2–', { m: 'C', u: 'CH3', d: 'COOCH3' }, '–)n'] }
  ];
  P.add({
    id: 'three', name: 'Полиизобутилен, ПВА, органикалық шыны', block: B, time: 60, type: 'content',
    title: 'Тағы үш полимер',
    notes: 'Әр карточка — бір полимер. Органикалық шыныдың мономері — <b>метилметакрилат</b> CH₂=C(CH₃)–COOCH₃ (акрил қышқылы емес!), ол жарықтың шамамен 92%-ын өткізеді. <b>1:00</b>',
    html: function () {
      var h = '';
      three.forEach(function (t, j) {
        h += '<div class="abs card c' + j + '" style="left:60px;right:60px;top:' + (150 + j * 240) + 'px;height:225px;display:flex;align-items:center;gap:26px;padding:0 30px;opacity:0">' +
          P.iconSvg(t.icon, 130) +
          '<div style="width:330px;flex:none"><div class="t" style="line-height:1.1">' + t.name + '</div>' + (t.sub ? '<div class="t-sm c-blue">' + t.sub + '</div>' : '') +
          '<div class="t-xs muted" style="margin-top:6px">' + t.use + '</div></div>' +
          '<div style="font-size:48px">' + P.fx(t.eq) + '</div></div>';
      });
      return h;
    },
    steps: [0, 1, 2].map(function (j) {
      return function (tl, root) { tl.fromTo(P.$(root, '.c' + j), { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }); };
    })
  });

  /* ---------- 18. Білесің бе? Органикалық шыны және көз линзасы (қосымша) ---------- */
  P.add({
    id: 'ridley', name: 'Білесің бе? Органикалық шыныдан көз линзасы', block: B, time: 30, type: 'fact', optional: true,
    title: 'Органикалық шыны көзді құтқарды',
    notes: 'Екінші дүниежүзілік соғыста ұшқыштардың көзіне ұшақ кабинасының органикалық шыны сынықтары түскен; дәрігер Гарольд Ридли олардың көзге зиянсыз екенін байқап, 1949 жылы Лондонда органикалық шыныдан алғашқы жасанды көз линзасын салды. <b>0:30</b>',
    html: function () {
      return '<div class="abs" style="left:100px;top:230px">' + P.iconSvg('plane', 240) + '</div>' +
        '<div class="abs eye" style="left:120px;top:520px">' + P.iconSvg('eye', 220) + '</div>' +
        '<svg class="abs lens" style="left:178px;top:578px;opacity:0" width="104" height="104"><circle cx="52" cy="52" r="40" fill="#bde0fe" opacity=".75" stroke="#2f6fed" stroke-width="5"/><path d="M30 40 Q40 26 56 24" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></svg>' +
        '<div class="abs t" style="left:480px;top:240px;width:1040px">Соғыс кезінде ұшқыштардың көзіне кабинаның <span class="hl">органикалық шыны</span> сынықтары түскен — бірақ көз оны «жатсынбаған».</div>' +
        '<div class="abs t s2" style="left:480px;top:520px;width:1040px;opacity:0">Осыны байқаған дәрігер <b>Гарольд Ридли</b> 1949 жылы органикалық шыныдан <b class="c-blue">алғашқы жасанды көз линзасын</b> салды.</div>';
    },
    steps: [function (tl, root) {
      fade(tl, P.$(root, '.s2'), 0);
      tl.fromTo(P.$(root, '.lens'), { opacity: 0, scale: 0.2, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, 0.3);
    }]
  });

  /* ---------- 19. Сополимер ---------- */
  var NC = 12, cpos = [];
  for (var i = 0; i < NC; i++) cpos.push([290 + i * 92, 330 + 26 * Math.sin(i * 0.9)]);
  P.add({
    id: 'copoly', name: 'Сополимер', block: B, time: 60, type: 'content',
    title: 'Сополимер: екі мономер — бір тізбек',
    notes: '1) Көк — бутадиен-1,3, сарғылт — стирол; моншақтар бір тізбекке жиналады. 2) Теңдеу. 3) Бутадиен-стирол каучугы: шина, аяқ киімнің табаны. Ескерту: шын мәнінде буындар ретсіз кезектеседі, біз қарапайым түрін көрсетеміз. <b>1:00</b>',
    html: function () {
      var h = '<svg class="abs" style="left:0;top:0" width="1600" height="900">';
      for (var j = 0; j < NC - 1; j++) h += '<line class="cbd" x1="' + cpos[j][0] + '" y1="' + cpos[j][1] + '" x2="' + cpos[j + 1][0] + '" y2="' + cpos[j + 1][1] + '" stroke="' + K + '" stroke-width="8" stroke-linecap="round"/>';
      for (var k = 0; k < NC; k++) h += '<g class="cbead">' + P.bead(0, 0, 32, k % 2 ? '#fb8500' : '#2f6fed', k % 2 ? 'С' : 'Б') + '</g>';
      h += '</svg>' +
        '<div class="abs t-sm lb1 c-blue" style="left:110px;top:560px">Б — бутадиен-1,3</div>' +
        '<div class="abs t-sm lb2 c-orange" style="left:1180px;top:560px">С — стирол</div>' +
        '<div class="abs center def t-sm" style="left:0;right:0;top:430px;opacity:0"><b>Сополимер</b> — екі (не одан да көп) түрлі мономерден түзілген полимер</div>' +
        '<div class="abs center eq" style="left:0;right:0;top:520px;opacity:0;font-size:40px">' +
        P.fx(['n CH2=CH–CH=CH2 + n CH2=', { m: 'CH', d: { ring: 'v', size: 1.7 } }, ' → (–CH2–CH=CH–CH2–CH2–', { m: 'CH', d: { ring: 'v', size: 1.7 } }, '–)n']) + '</div>' +
        '<div class="abs use" style="left:0;right:0;top:720px;display:flex;justify-content:center;align-items:center;gap:30px;opacity:0">' +
        P.iconSvg('tire', 120) + P.iconSvg('sneaker', 130) + '<div class="t c-purple">бутадиен-стирол каучугы</div></div>';
      return h;
    },
    init: function (root) {
      P.$$(root, '.cbead').forEach(function (g, j) {
        var blue = j % 2 === 0, col = Math.floor(j / 2);
        gsap.set(g, { x: blue ? 140 + (col % 3) * 80 : 1260 + (col % 3) * 80, y: 640 + Math.floor(col / 3) * 80 });
      });
      gsap.set(P.$$(root, '.cbd'), { drawSVG: '0%' });
    },
    steps: [
      function (tl, root) {
        P.$$(root, '.cbead').forEach(function (g, j) {
          tl.to(g, { x: cpos[j][0], y: cpos[j][1], duration: 0.7, ease: 'power3.inOut' }, j * 0.09);
        });
        tl.to(P.$$(root, '.cbd'), { drawSVG: '100%', duration: 0.2, stagger: 0.07 }, 1.1);
        tl.to(P.$$(root, '.lb1, .lb2'), { opacity: 0, duration: 0.3 }, 0.2);
        fade(tl, P.$(root, '.def'), 1.3);
      },
      function (tl, root) { fade(tl, P.$(root, '.eq'), 0); },
      function (tl, root) { tl.fromTo(P.$(root, '.use'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }); }
    ]
  });

  /* ---------- 20. Білесің бе? LEGO (қосымша) ---------- */
  P.add({
    id: 'lego', name: 'Білесің бе? LEGO — сополимер', block: B, time: 30, type: 'fact', optional: true,
    title: 'LEGO кірпіші — сополимер!',
    notes: 'LEGO кірпіштері 1963 жылдан бері ABS пластигінен жасалады. ABS — акрилонитрил, бутадиен және стирол мономерлерінің сополимері (стирол мен бутадиенді жаңа ғана көрдік!). <b>0:30</b>',
    html: function () {
      var bd = function (cls, col, l, x) { return '<g class="' + cls + '" opacity="0" transform="translate(' + x + ',0)">' + P.bead(0, 0, 50, col, l) + '</g>'; };
      return '<div class="abs" style="left:120px;top:230px">' + P.iconSvg('lego', 360) + '</div>' +
        '<div class="abs t" style="left:620px;top:220px;width:920px">1963 жылдан бері LEGO кірпіштері <b class="c-red">ABS</b> пластигінен жасалады.</div>' +
        '<svg class="abs" style="left:640px;top:400px" width="900" height="160" viewBox="0 -80 900 160">' +
        bd('a1', '#7b2cbf', 'A', 90) + bd('a2', '#2f6fed', 'B', 400) + bd('a3', '#fb8500', 'S', 710) + '</svg>' +
        '<div class="abs t-sm s2" style="left:620px;top:580px;width:920px;opacity:0;display:flex;justify-content:space-between;text-align:center">' +
        '<span style="width:300px" class="c-purple">акрилонитрил</span><span style="width:300px" class="c-blue">бутадиен</span><span style="width:300px" class="c-orange">стирол</span></div>' +
        '<div class="abs t s3" style="left:620px;top:680px;width:920px;opacity:0">ABS — үш мономердің <span class="hl">сополимері</span>.</div>';
    },
    steps: [function (tl, root) {
      ['.a1', '.a2', '.a3'].forEach(function (c, j) {
        tl.to(P.$(root, c), { opacity: 1, duration: 0.3 }, j * 0.25);
        tl.from(P.$(root, c), { y: -150, duration: 0.6, ease: 'bounce.out' }, j * 0.25);
      });
      tl.to(P.$(root, '.s2'), { opacity: 1, duration: 0.4 }, 0.8);
      fade(tl, P.$(root, '.s3'), 1.1);
    }]
  });

  /* ---------- 21. Пластмасса = полимер + қоспалар ---------- */
  var adds = [
    ['powder', 'Толықтырғыш', 'Арзандатады, беріктік қосады.', 'Мысалы: бор, тальк, шыны талшық.'],
    ['hose', 'Пластификатор', 'Жұмсақ, иілгіш етеді.', 'Мысалы: линолеум, шланг.'],
    ['palette', 'Бояғыш', 'Түс береді.', 'Мысалы: ' + P.c('TiO2') + ' — ақ, күйе — қара.'],
    ['shield', 'Тұрақтандырғыш', 'Күн мен қызудан бұзылуын баяулатады.', 'Мысалы: терезе рамасы сарғаймайды.']
  ];
  P.add({
    id: 'plastics', name: 'Пластмасса және қоспалар', block: B, time: 45, type: 'content',
    title: 'Пластмассалар',
    notes: '<b>Пластмасса</b> — полимер негізіндегі материал: қыздырғанда пішін алады, суығанда сол пішінді сақтайды. Әр басу бір қоспаны ашады.<br>' +
      '• <b>Толықтырғыш</b> (бор, тальк, шыны талшық, ағаш ұнтағы) — материалды арзандатып, беріктігін арттырады.<br>' +
      '• <b>Пластификатор</b> тізбектердің арасына еніп, олардың бір-біріне тартылуын әлсіретеді — пластмасса жұмсарады. Сұрақ: «ПВХ құбыр қатты, ал ПВХ шланг неге жұмсақ?» → пластификатор.<br>' +
      '• <b>Бояғыш</b> — пигмент: TiO₂ ақ, күйе қара түс береді.<br>' +
      '• <b>Тұрақтандырғыш</b> — күн сәулесі (УК), қызу мен оттек әсерінен ескіруді баяулатады. <b>0:45</b>',
    html: function () {
      var h = '<div class="abs t" style="left:70px;top:140px;width:1460px">Пластмасса = <b class="c-blue">полимер</b> + қоспалар</div>' +
        '<div class="abs t-sm muted" style="left:70px;top:192px;width:1460px">Қыздырғанда пішін алып, суығанда сол пішінді сақтайтын материал.</div>';
      adds.forEach(function (a, j) {
        var x = j % 2 ? 820 : 70, y = j < 2 ? 252 : 537;
        h += '<div class="abs card ad" style="left:' + x + 'px;top:' + y + 'px;width:710px;height:265px;padding:22px 28px;display:flex;gap:26px;align-items:center;opacity:0">' +
          P.iconSvg(a[0], 120, 'style="flex:none"') + '<div><div class="t" style="font-weight:900">' + a[1] + '</div>' +
          '<div class="t-sm">' + a[2] + '</div><div class="t-sm muted">' + a[3] + '</div></div></div>';
      });
      return h;
    },
    steps: [0, 1, 2, 3].map(function (j) {
      return function (tl, root) {
        tl.fromTo(P.$$(root, '.ad')[j], { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' });
      };
    })
  });

  /* ---------- 22. Таңбалау кодтары: бөтелкенің түбіне қара ---------- */
  var codes = [
    ['1', 'PET', 'ПЭТ', 'bottle', 'полиэтилентерефталат', 'су, сусын бөтелкесі'],
    ['2', 'HDPE', 'ПЭ', 'jug', 'жоғары тығыздықты полиэтилен', 'сүт, шампунь құтысы'],
    ['3', 'PVC', 'ПВХ', 'window', 'поливинилхлорид', 'құбыр, терезе рамасы'],
    ['4', 'LDPE', 'ПЭ', 'bag', 'төмен тығыздықты полиэтилен', 'пакет, пленка'],
    ['5', 'PP', 'ПП', 'container', 'полипропилен', 'тамақ контейнері, қақпақ'],
    ['6', 'PS', 'ПС', 'foam', 'полистирол', 'бір реттік ыдыс, пенопласт'],
    ['7', 'OTHER', 'басқа', 'lego', 'басқа пластмассалар', 'ABS (LEGO), поликарбонат']
  ];
  function tri(n, lat, kz, w) {
    return '<svg viewBox="0 0 120 150" width="' + w + '" height="' + Math.round(w * 1.25) + '" style="flex:none">' +
      '<path d="M60 10 L108 92 L12 92 Z" fill="none" stroke="' + K + '" stroke-width="8" stroke-linejoin="round" stroke-dasharray="74 22" stroke-dashoffset="-10"/>' +
      '<text x="60" y="' + (n.length > 1 ? 76 : 78) + '" text-anchor="middle" font-size="' + (n.length > 1 ? 32 : 44) + '" font-weight="900" fill="' + K + '">' + n + '</text>' +
      '<text x="60" y="120" text-anchor="middle" font-size="20" font-weight="900" fill="' + K + '">' + lat + '</text>' +
      '<text x="60" y="144" text-anchor="middle" font-size="20" font-weight="800" fill="#2f6fed">' + kz + '</text></svg>';
  }
  P.add({
    id: 'codes', name: 'Таңбалау кодтары', block: B, time: 60, type: 'content',
    title: 'Таңбалау коды',
    notes: 'Алдымен оқушылар өз бөтелкесінің не қорабының түбінен үшбұрыштағы санды тапсын. Әр басу бір кодтың анықтамасын ашады.<br>' +
      '• 2 мен 4 — екеуі де полиэтилен: <b>HDPE</b> (жоғары тығыздықты) қаттырақ, <b>LDPE</b> (төмен тығыздықты) жұмсақ.<br>' +
      '• 7 — қалғандарының бәрі (ABS, поликарбонат, аралас пластмассалар); оны қайта өңдеу қиын.<br>' +
      '• Ең жиі қайта өңделетіндері — 1 (ПЭТ) және 2 (HDPE). <b>1:00</b>',
    answer: 'Су бөтелкесінде көбіне ♳ 1 — PET (ПЭТ).',
    html: function () {
      var h = '<div class="abs t-lg c-purple" style="left:70px;top:135px">Бөтелкеңнің түбіне қара! 🔍</div>';
      codes.forEach(function (c, j) {
        var x = j < 4 ? 50 : 820, y = 225 + (j % 4) * 150;
        h += '<div class="abs crow" style="left:' + x + 'px;top:' + y + 'px;width:730px;height:140px;display:flex;align-items:center;gap:14px;border-radius:22px;padding:0 12px">' +
          tri(c[0], c[1], c[2], 100) +
          '<div class="cdef" style="display:flex;align-items:center;gap:16px;opacity:0">' + P.iconSvg(c[3], 84, 'style="flex:none"') +
          '<div><div style="font-size:32px;font-weight:900;line-height:1.15">' + c[4] + '</div>' +
          '<div class="t-sm muted" style="line-height:1.25">' + c[5] + '</div></div></div></div>';
      });
      return h + '<div class="abs card pet" style="left:820px;top:678px;width:730px;height:124px;padding:12px 22px;display:flex;align-items:center;gap:18px;background:#ffe5e8;opacity:0">' +
        '<span style="font-size:64px;line-height:1">♻️</span>' +
        '<span class="t-sm">Су бөтелкесі — көбіне <b class="c-red">1 · ПЭТ</b>. Жинап, қайта өңдеуге болады.</span></div>';
    },
    steps: codes.map(function (c, j) {
      return function (tl, root) {
        var row = P.$$(root, '.crow')[j];
        tl.fromTo(row, { backgroundColor: 'rgba(255,241,224,0)' }, { backgroundColor: 'rgba(255,241,224,1)', duration: 0.3 });
        tl.fromTo(P.$(row, '.cdef'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4 }, 0.05);
      };
    }).concat([function (tl, root) {
      P.$$(root, '.crow').forEach(function (r, j) { if (j) tl.to(r, { backgroundColor: 'rgba(255,241,224,0)', duration: 0.3 }, 0); });
      tl.to(P.$$(root, '.crow')[0], { backgroundColor: '#ffe5e8', duration: 0.4 }, 0);
      fade(tl, P.$(root, '.pet'), 0.2);
    }])
  });

  /* ---------- 23. Білесің бе? Үшбұрыштағы басқа сандар (қосымша) ---------- */
  var others = [
    ['20', 'PAP', 'Қағаз, картон', '20–22', 'қорап, газет, дәптер'],
    ['41', 'ALU', 'Металл', '40 — болат,<br>41 — алюминий', 'консерві, сусын банкасы'],
    ['50', 'FOR', 'Ағаш', '50 — ағаш,<br>51 — тығын (пробка)', 'жәшік, бөтелке тығыны'],
    ['70', 'GL', 'Шыны', '70–79, түсіне қарай', 'бөтелке, банка'],
    ['84', 'C/PAP', 'Құрама', '80–99', '84: қағаз + пластмасса + алюминий — сүт, шырын қорабы']
  ];
  P.add({
    id: 'codes-more', name: 'Білесің бе? Басқа сандар', block: B, time: 40, type: 'fact', optional: true,
    title: 'Үшбұрыштағы басқа сандар',
    notes: 'Таңбалау сандары тек пластмассаға емес (ЕО-ның 97/129/EC шешімі, 1997): 1–7 пластмасса, 20–22 қағаз мен картон (20 — гофрокартон, 21 — картон, 22 — қағаз), 40 болат, 41 алюминий, 50 ағаш, 51 тығын (пробка), 60–61 мата (мақта, джут), 70–79 шыны (70 түссіз, 71 жасыл, 72 қоңыр), 80–99 құрама материалдар. ' +
      '84 (C/PAP) — қағаз + пластмасса + алюминий қабаттары: сүт пен шырын қорабы; қабаттарын ажырату қиын. Код материалды көрсетеді, бірақ заттың міндетті түрде қайта өңделетінін білдірмейді. <b>0:40</b>',
    html: function () {
      var h = '<div class="abs t" style="left:70px;top:140px;width:1460px">1–7 — пластмасса. Басқа материалдардың да өз <b class="c-blue">нөмірі</b> бар:</div>';
      others.forEach(function (o, j) {
        var x = 70 + (j % 3) * 495, y = j < 3 ? 225 : 525;
        h += '<div class="abs card oc" style="left:' + x + 'px;top:' + y + 'px;width:470px;height:280px;padding:18px 22px;opacity:0">' +
          '<div style="display:flex;align-items:center;gap:16px">' + tri(o[0], o[1], '', 92) +
          '<div><div class="t" style="font-weight:900">' + o[2] + '</div><div class="t-sm c-blue" style="line-height:1.2">' + o[3] + '</div></div></div>' +
          '<div class="t-sm muted" style="margin-top:6px;line-height:1.25">' + o[4] + '</div></div>';
      });
      return h + '<div class="abs card oc" style="left:1060px;top:525px;width:470px;height:280px;padding:22px 26px;opacity:0;background:#e3f2ec;display:flex;flex-direction:column;justify-content:center;gap:12px">' +
        '<span style="font-size:64px;line-height:1">♻️</span>' +
        '<span class="t-sm">Код материалды көрсетеді: қоқысты <b class="c-green">сұрыптауға</b> көмектеседі.</span></div>';
    },
    steps: [[0, 1, 2], [3, 4], [5]].map(function (group) {
      return function (tl, root) {
        var cards = P.$$(root, '.oc');
        group.forEach(function (j, k) {
          tl.fromTo(cards[j], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'back.out(1.6)' }, k * 0.15);
        });
      };
    })
  });

  /* ---------- 24. 📝 2-тапсырма ---------- */
  P.worksheetSlide({
    task: 2, block: B, time: 90, seconds: 90, page: 1,
    title: 'Мономер, полимер, қолданылуы',
    items: [['2а', 'Мономер ↔ полимер ↔ қолданылуы: сәйкестендір'], ['2ә', 'Полимерлену теңдеулерін аяқта']],
    notes: 'Сәйкестендіру жауабы «1 – В – б» түрінде жазылады. <b>1:30</b>'
  });

  /* ---------- 25. 2-тапсырманы тексеру ---------- */
  P.add({
    id: 'chk2', name: '2-тапсырманы тексеру', block: B, time: 30, type: 'check', task: 2,
    title: 'Жауаптарыңды тексер',
    notes: 'Сәйкестендіру мен теңдеулер екі қадаммен ашылады. <b>0:30</b>',
    html: function () {
      var d = P.DATA.task2, h = '<div class="abs" style="left:60px;top:190px;width:940px"><div class="pill" style="background:#e3f2ec;font-size:28px;margin-bottom:12px">2а</div>';
      d.monomers.forEach(function (m, j) {
        var ans = d.answers[j].split(' – ');
        var pol = d.polymers.filter(function (p) { return p[0] === ans[1]; })[0][1];
        var use = d.uses.filter(function (u) { return u[0] === ans[2]; })[0][1];
        h += '<div class="m2 t-xs" style="opacity:0;display:flex;gap:14px;align-items:center;margin-bottom:12px;font-size:27px">' +
          '<span class="pill cyr" style="background:#1f9d8b;color:#fff;font-size:26px;white-space:nowrap;flex:none">' + d.answers[j] + '</span>' +
          '<span><b>' + m.name + '</b> → ' + pol + ' → <span class="muted">' + use + '</span></span></div>';
      });
      h += '</div><div class="abs" style="left:1030px;top:190px;width:530px"><div class="pill" style="background:#e3f2ec;font-size:28px;margin-bottom:12px">2ә</div>';
      d.eq.forEach(function (e) {
        h += '<div class="e2 card" style="opacity:0;padding:18px 22px;margin-bottom:20px"><div class="t-sm">' + P.c(e.left) + ' →</div>' +
          '<div class="t c-teal" style="margin-top:6px">' + P.c(e.right) + '</div><div class="t-xs muted">' + e.name + '</div></div>';
      });
      return h + '</div>';
    },
    steps: [
      function (tl, root) { tl.fromTo(P.$$(root, '.m2'), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.15 }); },
      function (tl, root) { tl.fromTo(P.$$(root, '.e2'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.2 }); }
    ]
  });
})();
