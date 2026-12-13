/* 3-блок. Полимерлену дәрежесіне есептер: 24–28-слайдтар */
(function () {
  var P = window.P;
  var B = '3-блок · n-ге есептер';

  function frac(num, den, cls) {
    return '<span class="frac ' + (cls || '') + '" style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 14px">' +
      '<span class="fn" style="padding:0 12px 8px">' + num + '</span><span style="height:6px;align-self:stretch;background:#14213d;border-radius:3px"></span>' +
      '<span class="fd" style="padding:8px 12px 0">' + den + '</span></span>';
  }

  /* ---------- 24. Формула-кілт ---------- */
  P.add({
    id: 'nformula', name: 'n-ді табу формуласы', block: B, time: 45, type: 'content',
    title: 'n қалай табылады?',
    notes: 'Формула: n = Mr(полимер) / M(құрылымдық буын). Полимерленуде буынның құрамы мономермен бірдей, сондықтан M(буын) = M(мономер). Салыстырмалы атомдық массалар экранда. <b>0:45</b>',
    html: function () {
      return '<div class="abs center" style="left:0;right:0;top:200px;font-size:76px;font-weight:900">n = ' +
        frac('<span class="nu" style="border-radius:16px;padding:0 10px">M<sub style="font-size:.6em">r</sub>(полимер)</span>',
             '<span class="de" style="border-radius:16px;padding:0 10px">M(құрылымдық буын)</span>') + '</div>' +
        '<div class="abs t-sm l1 c-blue" style="left:0;right:0;top:470px;text-align:center;opacity:0">алымы — полимердің орташа салыстырмалы молекулалық массасы</div>' +
        '<div class="abs t-sm l2 c-orange" style="left:0;right:0;top:520px;text-align:center;opacity:0">бөлімі — бір буынның массасы; полимерленуде <b>M(буын) = M(мономер)</b></div>' +
        '<div class="abs card ar" style="left:110px;right:110px;top:620px;padding:22px 30px;opacity:0;display:flex;justify-content:space-around;font-size:36px;font-weight:900;white-space:nowrap">' +
        [['H', '1'], ['C', '12'], ['N', '14'], ['O', '16'], ['F', '19'], ['Cl', '35,5']].map(function (a) {
          return '<span>A<sub style="font-size:.55em">r</sub>(' + a[0] + ') = <span class="c-purple">' + a[1] + '</span></span>';
        }).join('') + '</div>';
    },
    steps: [
      function (tl, root) {
        tl.to(P.$(root, '.nu'), { backgroundColor: '#e8f0fe', color: '#2f6fed', duration: 0.4 });
        tl.fromTo(P.$(root, '.l1'), { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);
      },
      function (tl, root) {
        tl.to(P.$(root, '.de'), { backgroundColor: '#fff1e0', color: '#f77f00', duration: 0.4 });
        tl.fromTo(P.$(root, '.l2'), { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);
      },
      function (tl, root) { tl.fromTo(P.$(root, '.ar'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45 }); }
    ]
  });

  /* ---------- 25–26. Мысалдар: сандар формулаға «ұшады» ---------- */
  function example(ex, k, time, opt) {
    P.add({
      id: 'ex' + k, name: k + '-мысал: ' + ex.polymer.toLowerCase(), block: B, time: time, type: 'content', optional: opt,
      title: k + '-мысал: ' + ex.polymer.toLowerCase(),
      notes: '1) Mr шарттан формулаға «ұшады». 2) Буынның массасын есептейміз: M(' + ex.mono + ') = ' + ex.Mcalc + ' = ' + P.num(ex.M) + '. 3) n = ' + P.num(ex.Mr) + ' / ' + P.num(ex.M) + ' = ' + P.num(ex.n) + '. Оқушылардан келесі қадамды болжауды сұраңыз. <b>' + P.fmt(time) + '</b>',
      html: function () {
        return '<div class="abs card t" style="left:70px;right:70px;top:150px;padding:22px 30px">' + ex.gen + ' орташа салыстырмалы молекулалық массасы ' +
          '<b class="srcMr c-blue">' + P.num(ex.Mr) + '</b>. Полимерлену дәрежесін анықта.</div>' +
          '<div class="abs t mline" style="left:70px;top:330px;width:900px;opacity:0">Буын: ' + P.c(ex.unit) + ' → ' + P.c(ex.mono) + '<br>' +
          'M(' + P.c(ex.mono) + ') = ' + ex.Mcalc + ' = <b class="srcM c-orange">' + P.num(ex.M) + '</b></div>' +
          '<div class="abs" style="left:70px;top:560px;font-size:72px;font-weight:900;display:flex;align-items:center">n = ' +
          frac('<span class="tMr" style="opacity:0">' + P.num(ex.Mr) + '</span>', '<span class="tM" style="opacity:0">' + P.num(ex.M) + '</span>') +
          '<span class="res" style="opacity:0">= <span class="c-red">' + P.num(ex.n) + '</span></span></div>' +
          '<div class="abs t ans box-ans" style="left:1080px;top:610px;opacity:0">Жауабы: n = ' + P.num(ex.n) + '</div>' +
          '<div class="abs fly fMr t-lg c-blue" style="opacity:0">' + P.num(ex.Mr) + '</div>' +
          '<div class="abs fly fM t-lg c-orange" style="opacity:0">' + P.num(ex.M) + '</div>';
      },
      init: function (root) {
        // ұшатын сандардың бастапқы және соңғы орындарын өлшейміз
        var sc = document.getElementById('stage').getBoundingClientRect().width / 1600;
        var rb = root.getBoundingClientRect();
        var pos = function (el) { var b = el.getBoundingClientRect(); return { x: (b.left - rb.left) / sc, y: (b.top - rb.top) / sc, w: b.width / sc, h: b.height / sc }; };
        [['.fMr', '.srcMr', '.tMr'], ['.fM', '.srcM', '.tM']].forEach(function (q) {
          var f = P.$(root, q[0]), s = pos(P.$(root, q[1])), t = pos(P.$(root, q[2]));
          f.style.left = s.x + 'px'; f.style.top = (s.y + s.h / 2) + 'px';
          var fw = pos(f);
          f.style.top = (s.y + s.h / 2 - fw.h / 2) + 'px';
          f.style.left = (s.x + s.w / 2 - fw.w / 2) + 'px';
          f._dx = (t.x + t.w / 2) - (s.x + s.w / 2);
          f._dy = (t.y + t.h / 2) - (s.y + s.h / 2);
          f._sc = t.h / fw.h;
        });
      },
      steps: [
        function (tl, root) {
          var f = P.$(root, '.fMr');
          tl.set(f, { opacity: 1 });
          tl.to(f, { x: f._dx, y: f._dy, scale: f._sc, duration: 0.9, ease: 'power2.inOut' });
          tl.set(f, { opacity: 0 });
          tl.set(P.$(root, '.tMr'), { opacity: 1 });
        },
        function (tl, root) {
          var f = P.$(root, '.fM');
          tl.fromTo(P.$(root, '.mline'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 });
          tl.set(f, { opacity: 1 }, 0.9);
          tl.to(f, { x: f._dx, y: f._dy, scale: f._sc, duration: 0.9, ease: 'power2.inOut' }, 0.9);
          tl.set(f, { opacity: 0 });
          tl.set(P.$(root, '.tM'), { opacity: 1 });
        },
        function (tl, root) {
          tl.fromTo(P.$(root, '.res'), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5 });
          tl.fromTo(P.$(root, '.ans'), { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0.4);
        }
      ]
    });
  }
  example(P.DATA.examples[0], 1, 60);
  example(P.DATA.examples[1], 2, 45);

  /* ---------- 27. 📝 3-тапсырма ---------- */
  P.worksheetSlide({
    task: 3, block: B, time: 120, seconds: 120, page: 1,
    title: 'Полимерлену дәрежесін есепте',
    items: P.DATA.task3.map(function (t) { return ['3' + t.letter, t.polymer + ': M<sub>r</sub> = ' + P.num(t.Mr) + '. n = ?']; }),
    notes: 'Екі есеп. Ерте бітіргендер — 6а есебін (үйге) бастай алады. <b>2:00</b>'
  });

  /* ---------- 28. 3-тапсырманы тексеру ---------- */
  P.add({
    id: 'chk3', name: '3-тапсырманы тексеру', block: B, time: 30, type: 'check', task: 3,
    title: 'Шешімдерді тексер',
    notes: 'Әр есептің шешімі жеке қадаммен ашылады. <b>0:30</b>',
    html: function () {
      return P.DATA.task3.map(function (t, j) {
        return '<div class="abs card s s' + j + '" style="left:70px;right:70px;top:' + (190 + j * 300) + 'px;padding:24px 34px;opacity:0">' +
          '<div class="t"><span class="pill" style="background:#1f9d8b;color:#fff">3' + t.letter + '</span> ' + t.polymer + ', M<sub>r</sub> = ' + P.num(t.Mr) + '</div>' +
          '<div class="t" style="margin-top:14px">M(' + P.c(t.mono) + ') = ' + t.Mcalc + ' = <b class="c-orange">' + P.num(t.M) + '</b>' +
          ' &nbsp;→&nbsp; n = ' + P.num(t.Mr) + ' : ' + P.num(t.M) + ' = <b class="c-red" style="font-size:1.2em">' + P.num(t.n) + '</b></div></div>';
      }).join('');
    },
    steps: [0, 1].map(function (j) {
      return function (tl, root) { tl.fromTo(P.$(root, '.s' + j), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45 }); };
    })
  });
})();
