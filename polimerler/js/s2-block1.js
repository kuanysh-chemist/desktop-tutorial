/* 1-блок. Негізгі ұғымдар және жіктелуі: 3–11-слайдтар */
(function () {
  var P = window.P;
  var B = '1-блок · Ұғымдар және жіктелу';

  /* ---------- Ортақ: құрылым суреттері (сызықтық / тармақталған / кеңістіктік) ---------- */
  P.structSvg = function (kind, opts) {
    opts = opts || {};
    var col = opts.color || '#2f6fed', link = opts.link || '#e63946', r = opts.r || 13, ink = opts.ink || '#14213d';
    var pts = [], bonds = [], cross = [];
    var i;
    if (kind === 'linear') {
      for (i = 0; i < 9; i++) pts.push([40 + 45 * i, 150 + 42 * Math.sin(i * 0.9)]);
      for (i = 0; i < 8; i++) bonds.push([i, i + 1]);
    } else if (kind === 'branched') {
      for (i = 0; i < 9; i++) pts.push([40 + 45 * i, 165 + 12 * Math.sin(i * 1.1)]);
      for (i = 0; i < 8; i++) bonds.push([i, i + 1]);
      var br = [[2, -1], [5, 1], [7, -1]];
      br.forEach(function (b) {
        var base = pts[b[0]], k0 = pts.length;
        pts.push([base[0] + 22, base[1] + b[1] * 45]);
        pts.push([base[0] + 44, base[1] + b[1] * 90]);
        bonds.push([b[0], k0]); bonds.push([k0, k0 + 1]);
      });
    } else {
      var rows = [65, 150, 235];
      rows.forEach(function (y, rI) {
        for (var c = 0; c < 8; c++) pts.push([45 + 50 * c, y + (rI === 1 ? 0 : 6 * Math.sin(c))]);
      });
      for (var rr = 0; rr < 3; rr++) for (var c2 = 0; c2 < 7; c2++) bonds.push([rr * 8 + c2, rr * 8 + c2 + 1]);
      [[0, 1], [0, 4], [0, 6], [1, 2], [1, 5]].forEach(function (x) {
        var c3 = x[1];
        cross.push([x[0] * 8 + c3, (x[0] + 1) * 8 + c3]);
      });
    }
    var h = '<svg class="struct" viewBox="0 0 440 300" width="' + (opts.w || 440) + '" height="' + (opts.h || 300) + '">';
    bonds.forEach(function (b) {
      h += '<line class="sl" x1="' + pts[b[0]][0] + '" y1="' + pts[b[0]][1] + '" x2="' + pts[b[1]][0] + '" y2="' + pts[b[1]][1] + '" stroke="' + ink + '" stroke-width="6" stroke-linecap="round"/>';
    });
    cross.forEach(function (b) {
      h += '<line class="sx" x1="' + pts[b[0]][0] + '" y1="' + pts[b[0]][1] + '" x2="' + pts[b[1]][0] + '" y2="' + pts[b[1]][1] + '" stroke="' + link + '" stroke-width="7" stroke-linecap="round"/>';
    });
    pts.forEach(function (p) {
      h += '<circle class="sb" cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + col + '"' + (opts.bw ? ' stroke="' + ink + '" stroke-width="3"' : '') + '/>';
    });
    return h + '</svg>';
  };

  /* ---------- 3. Мономер → макромолекула ---------- */
  var NB = 22, chain = [];
  for (var i = 0; i < NB; i++) chain.push([140 + i * 62, 420 + 70 * Math.sin(i * 0.55)]);
  // макромолекуланың шиыршықты пішіні (Catmull-Rom → Bézier)
  var cp = [];
  for (var q = 0; q <= 40; q++) cp.push([110 + q * 34.5, 430 + 115 * Math.sin(q * 0.7) * Math.cos(q * 0.23) + 45 * Math.sin(q * 1.9)]);
  var coilD = 'M' + cp[0][0] + ' ' + cp[0][1];
  for (var q2 = 0; q2 < cp.length - 1; q2++) {
    var p0 = cp[Math.max(0, q2 - 1)], p1 = cp[q2], p2 = cp[q2 + 1], p3 = cp[Math.min(cp.length - 1, q2 + 2)];
    coilD += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ', ' +
      (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ', ' + p2[0] + ' ' + p2[1];
  }
  P.add({
    id: 'mono-macro', name: 'Мономер → макромолекула', block: B, time: 60, type: 'content',
    title: 'Мономерден — алып молекула',
    notes: 'Моншақ = мономер. Әр басқан сайын тізбек өседі, n — буындар саны. «Бір полиэтилен молекуласында мыңдаған этилен буыны бар». <b>1:00</b>',
    html: function () {
      var h = '<svg class="abs" style="left:0;top:150px" width="1600" height="560" viewBox="0 150 1600 560">';
      for (var j = 0; j < NB - 1; j++) h += '<line class="bd" x1="' + chain[j][0] + '" y1="' + chain[j][1] + '" x2="' + chain[j + 1][0] + '" y2="' + chain[j + 1][1] + '" stroke="#14213d" stroke-width="9" stroke-linecap="round"/>';
      h += '<path class="coil" d="' + coilD + '" fill="none" stroke="#14213d" stroke-width="5" stroke-linecap="round" opacity="0"/><g class="cbeads"></g>';
      for (var k = 0; k < NB; k++) h += '<g class="mb">' + P.bead(0, 0, 25, '#2f6fed') + '</g>';
      h += '</svg>' +
        '<div class="abs t lab1" style="left:80px;top:250px">мономер <span class="muted t-sm">(бір бөлік)</span></div>' +
        '<div class="abs t lab2 c-blue" style="left:0;right:0;top:640px;text-align:center;opacity:0">макромолекула = полимер</div>' +
        '<div class="abs t-lg" style="right:90px;top:740px">n = <span class="cnt c-red">1</span></div>';
      return h;
    },
    init: function (root) {
      P.$$(root, '.mb').forEach(function (g, j) {
        if (j === 0) gsap.set(g, { x: chain[0][0], y: chain[0][1] });
        else gsap.set(g, { x: 1700 + j * 30, y: chain[j][1] - 200, opacity: 0 });
      });
      gsap.set(P.$$(root, '.bd'), { drawSVG: '0%' });
      var path = P.$(root, '.coil'), L = path.getTotalLength(), g = P.$(root, '.cbeads');
      for (var b = 0; b < 70; b++) {
        var pt = path.getPointAtLength(L * b / 69);
        P.svgEl('circle', { cx: pt.x.toFixed(1), cy: pt.y.toFixed(1), r: 10, fill: '#2f6fed', class: 'cb', opacity: 0 }, g);
      }
    },
    steps: [
      function (tl, root) {
        var cnt = P.$(root, '.cnt'), o = { v: 1 };
        for (var j = 1; j <= 5; j++) {
          var g = P.$$(root, '.mb')[j];
          tl.to(g, { x: chain[j][0], y: chain[j][1], opacity: 1, duration: 0.5, ease: 'power3.out' }, (j - 1) * 0.35);
          tl.to(P.$$(root, '.bd')[j - 1], { drawSVG: '100%', duration: 0.2 }, (j - 1) * 0.35 + 0.4);
        }
        tl.to(o, { v: 6, duration: 1.9, ease: 'none', onUpdate: function () { cnt.textContent = Math.round(o.v); } }, 0);
      },
      function (tl, root) {
        var cnt = P.$(root, '.cnt'), o = { v: 6 };
        for (var j = 6; j < NB; j++) {
          tl.to(P.$$(root, '.mb')[j], { x: chain[j][0], y: chain[j][1], opacity: 1, duration: 0.4, ease: 'power3.out' }, (j - 6) * 0.08);
          tl.to(P.$$(root, '.bd')[j - 1], { drawSVG: '100%', duration: 0.15 }, (j - 6) * 0.08 + 0.3);
        }
        tl.to(o, { v: NB, duration: 1.6, ease: 'none', onUpdate: function () { cnt.textContent = Math.round(o.v); } }, 0);
      },
      function (tl, root) {
        var cnt = P.$(root, '.cnt'), o = { v: NB };
        tl.to(P.$$(root, '.mb'), { scale: 0.35, duration: 0.6 }, 0);
        tl.to(P.$$(root, '.bd'), { opacity: 0, duration: 0.4 }, 0);
        tl.to(P.$$(root, '.mb'), { opacity: 0, duration: 0.5 }, 0.5);
        tl.set(P.$(root, '.coil'), { opacity: 1 }, 0.5);
        tl.fromTo(P.$(root, '.coil'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.4, ease: 'power1.inOut' }, 0.5);
        tl.to(P.$$(root, '.cb'), { opacity: 1, duration: 0.1, stagger: 0.02 }, 0.5);
        tl.to(o, { v: 5000, duration: 1.6, ease: 'power2.in', onUpdate: function () { cnt.textContent = P.num(Math.round(o.v / 10) * 10); } }, 0.2);
        tl.to(P.$(root, '.lab2'), { opacity: 1, duration: 0.5 }, 1.2);
        tl.to(P.$(root, '.lab1'), { opacity: 0, duration: 0.3 }, 0);
      }
    ]
  });

  /* ---------- 4. Құрылымдық буын, n, Mr ---------- */
  P.add({
    id: 'concepts', name: 'Құрылымдық буын және n', block: B, time: 60, type: 'content',
    title: 'Полимердің «паспорты»',
    notes: 'Этилен мысалында үш ұғым: мономер, құрылымдық буын, n. Соңында Mr = n·M(буын) формуласы — 3-блоктағы есептің кілті. Mr бойынша: олигомер (n аз) және полимер (n мыңдаған). <b>1:00</b>',
    html: function () {
      var blk = function (cls, f, lab, labCls) {
        return '<div class="blk ' + cls + '" style="display:flex;flex-direction:column;align-items:center;position:relative">' +
          '<div class="f" style="padding:4px 10px;border-radius:16px;border:5px solid transparent">' + f + '</div>' +
          (lab ? '<div class="lab t-sm ' + (labCls || '') + '" style="opacity:0;margin-top:10px;text-align:center;line-height:1.15' +
            (/np-lab/.test(labCls) ? ';position:absolute;top:205px;left:-250px;width:340px;text-align:right' : '') + '">' + lab + '</div>' : '') + '</div>';
      };
      return '<div class="abs" style="left:0;right:0;top:220px;display:flex;justify-content:center;align-items:flex-start;font-size:84px;font-weight:900">' +
        blk('cf', '<span class="nn">n</span>&nbsp;') +
        blk('mono', P.chem('CH2=CH2'), 'мономер<br>(этилен)', 'c-blue') +
        blk('', '&nbsp;→&nbsp;') +
        blk('', '(') +
        blk('unit', P.chem('–CH2–CH2–'), 'құрылымдық<br>буын', 'c-orange') +
        blk('np', ')<sub class="nn" style="font-size:.6em;vertical-align:-.3em">n</sub>', 'n — полимерлену<br>дәрежесі', 'c-red np-lab') +
        '</div>' +
        '<div class="abs mr card" style="left:250px;right:250px;top:560px;padding:22px 30px;opacity:0;text-align:center">' +
        '<div class="t-lg">M<sub style="font-size:.6em">r</sub>(полимер) = <span class="c-red">n</span> · M(<span class="c-orange">буын</span>)</div>' +
        '<div class="t-sm" style="margin-top:14px;display:flex;justify-content:center;gap:24px">' +
        '<span class="muted">M<sub>r</sub> бойынша:</span><span class="pill" style="background:#eef2fb">олигомер — n аз (ондаған)</span>' +
        '<span class="pill" style="background:#e3f2ec">полимер — n мыңдаған</span></div></div>';
    },
    steps: [
      function (tl, root) {
        tl.to(P.$(root, '.mono .f'), { borderColor: '#2f6fed', backgroundColor: '#e8f0fe', duration: 0.4 });
        tl.fromTo(P.$(root, '.mono .lab'), { opacity: 0, y: -15 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);
      },
      function (tl, root) {
        tl.to(P.$(root, '.unit .f'), { borderColor: '#f77f00', backgroundColor: '#fff1e0', duration: 0.4 });
        tl.fromTo(P.$(root, '.unit .lab'), { opacity: 0, y: -15 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);
      },
      function (tl, root) {
        tl.to(P.$$(root, '.nn'), { color: '#e63946', scale: 1.4, duration: 0.3, yoyo: true, repeat: 1 });
        tl.set(P.$$(root, '.nn'), { color: '#e63946' });
        tl.fromTo(P.$(root, '.np .lab'), { opacity: 0, y: -15 }, { opacity: 1, y: 0, duration: 0.4 }, 0.2);
      },
      function (tl, root) {
        tl.fromTo(P.$(root, '.mr'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.5)' });
      }
    ]
  });

  /* ---------- 5. Сұрақ: «поли» және «мер» ---------- */
  P.add({
    id: 'poly-mer', name: '«Поли» мен «мер» нені білдіреді?', block: B, time: 30, type: 'question',
    title: '«Поли» мен «мер» нені білдіреді?',
    notes: 'Жылдам ауызша сұрақ. Көмек: «полиглот», «монолог» сөздерін еске салыңыз. <b>0:30</b>',
    answer: 'Грекше poly — көп, meros — бөлік. Полимер — «көп бөліктен» тұратын зат; мономер — «бір бөлік».',
    html: function () {
      var card = function (w, a, col) {
        return '<div class="card center" style="width:420px;padding:30px 10px">' +
          '<div style="font-size:110px;font-weight:900;color:' + col + '">' + w + '</div>' +
          '<div class="ans t-lg" style="opacity:0">' + a + '</div></div>';
      };
      return '<div class="abs" style="left:0;right:0;top:230px;display:flex;justify-content:center;align-items:center;gap:40px">' +
        card('ПОЛИ', 'көп', '#2f6fed') + '<div style="font-size:100px;font-weight:900">+</div>' + card('МЕР', 'бөлік', '#f77f00') + '</div>' +
        '<div class="abs center t ans2" style="left:0;right:0;top:640px;opacity:0">Грек тілінен: <b>полимер</b> = «көп бөлік», <b>мономер</b> = «бір бөлік»</div>';
    },
    steps: [
      function (tl, root) {
        tl.fromTo(P.$$(root, '.ans'), { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.25 });
        tl.fromTo(P.$(root, '.ans2'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, 0.6);
      }
    ]
  });

  /* ---------- 6. Шығу тегі бойынша жіктелу ---------- */
  var origin = [
    { x: 290, col: '#22a34a', name: 'Табиғи', how: 'табиғатта түзіледі', ex: 'крахмал, целлюлоза,<br>нәруыз, табиғи каучук', icons: ['cotton', 'dandelion'] },
    { x: 800, col: '#f77f00', name: 'Жасанды', how: 'табиғи полимерді<br>химиялық өңдеп алады', ex: 'вискоза,<br>ацетат жібек', icons: ['fabric'] },
    { x: 1310, col: '#2f6fed', name: 'Синтетикалық', how: 'мономерлерден<br>синтездейді', ex: 'полиэтилен, капрон,<br>тефлон', icons: ['bag', 'pan'] }
  ];
  P.add({
    id: 'origin', name: 'Шығу тегі бойынша жіктелу', block: B, time: 45, type: 'content',
    title: 'Шығу тегі бойынша',
    notes: 'Сызба тармақтап салынады. Жасанды мен синтетикалықты шатастырмау: вискоза — целлюлозадан (жасанды), капрон — мономерден (синтетикалық). Бүгінгі тақырып — синтетикалық полимерлер. <b>0:45</b>',
    html: function () {
      var h = '<svg class="abs" style="left:0;top:0" width="1600" height="900">';
      origin.forEach(function (o) { h += '<path class="br" d="M800 285 C 800 330, ' + o.x + ' 320, ' + o.x + ' 375" fill="none" stroke="' + o.col + '" stroke-width="7" stroke-linecap="round"/>'; });
      h += '</svg><div class="node root" style="left:600px;width:400px;top:180px;height:105px">Полимерлер</div>';
      origin.forEach(function (o, k) {
        h += '<div class="grp g' + k + '" style="opacity:0">' +
          '<div class="node" style="left:' + (o.x - 200) + 'px;width:400px;top:375px;height:86px;border-color:' + o.col + ';color:' + o.col + '">' + o.name + '</div>' +
          '<div class="ex" style="left:' + (o.x - 230) + 'px;width:460px;top:475px;color:#14213d">' + o.how + '</div>' +
          '<div class="abs center" style="left:' + (o.x - 230) + 'px;width:460px;top:560px">' + o.icons.map(function (n) { return P.iconSvg(n, 120); }).join('') + '</div>' +
          '<div class="ex" style="left:' + (o.x - 230) + 'px;width:460px;top:700px">' + o.ex + '</div></div>';
      });
      return h;
    },
    init: function (root) { gsap.set(P.$$(root, '.br'), { drawSVG: '0%' }); },
    steps: [0, 1, 2].map(function (k) {
      return function (tl, root) {
        tl.to(P.$$(root, '.br')[k], { drawSVG: '100%', duration: 0.5 });
        tl.fromTo(P.$(root, '.g' + k), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.45 }, 0.35);
      };
    })
  });

  /* ---------- 7. Білесің бе? Көк-сағыз (қосымша) ---------- */
  P.add({
    id: 'koksagyz', name: 'Білесің бе? Көк-сағыз', block: B, time: 30, type: 'fact', optional: true,
    title: 'Көк-сағыз — «резеңке» бақбақ',
    notes: 'Табиғи полимердің мысалы. Taraxacum kok-saghyz — Шығыс Тянь-Шаньда (Кеген, Текес аңғарлары) өседі; 1930-жылдардың басында табылып, КСРО-да каучук үшін кең көлемде өсірілген. <b>0:30</b>',
    html: function () {
      var flower = '<g transform="translate(330,150)">' +
        '<rect x="-260" y="340" width="520" height="300" fill="#e9d8c4"/><line x1="-260" y1="340" x2="260" y2="340" stroke="#7f5539" stroke-width="6"/>' +
        '<path d="M0 340 Q-6 230 0 110" stroke="#588157" stroke-width="9" fill="none"/>' +
        '<path d="M0 330 Q-90 300 -150 320 Q-80 350 0 330 M0 320 Q90 280 150 300 Q80 340 0 320" fill="#6a994e"/>' +
        '<g fill="#ffd60a">' + Array.apply(null, Array(20)).map(function (_, j) { return '<ellipse cx="0" cy="40" rx="11" ry="36" transform="rotate(' + (j * 18) + ' 0 80)"/>'; }).join('') + '</g>' +
        '<circle cx="0" cy="80" r="24" fill="#ffc300"/>' +
        '<path class="root" d="M0 340 Q8 420 -4 500 Q-10 560 4 620 M-2 420 Q-40 450 -60 500 M4 500 Q40 530 56 580" stroke="#7f5539" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<g class="drops" opacity="0">' + [[30, 430], [-30, 480], [34, 560]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' q-10 16 0 22 q10 -6 0 -22z" fill="#fff" stroke="#adb5bd" stroke-width="2"/>'; }).join('') + '</g></g>';
      return '<svg class="abs" style="left:0;top:0" width="700" height="900">' + flower + '</svg>' +
        '<div class="abs t" style="left:700px;top:260px;width:820px">Шығыс Тянь-Шаньда өсетін бақбақтың бір түрі.</div>' +
        '<div class="abs t f2" style="left:700px;top:400px;width:820px;opacity:0">Оның <span class="hl">тамырындағы ақ шырыннан</span> табиғи каучук алынған (1930–40-жылдар).</div>' +
        '<div class="abs t-sm muted f3" style="left:700px;top:600px;width:820px;opacity:0">Атауы да қазақша: <b class="c-blue">көк</b> + <b class="c-orange">сағыз</b>.</div>';
    },
    steps: [
      function (tl, root) {
        tl.to(P.$(root, '.root'), { stroke: '#f77f00', duration: 0.4 });
        tl.to(P.$(root, '.drops'), { opacity: 1, duration: 0.4 }, 0.2);
        tl.fromTo(P.$(root, '.f2'), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.5 }, 0.3);
        tl.to(P.$(root, '.f3'), { opacity: 1, duration: 0.5 }, 0.8);
      }
    ]
  });

  /* ---------- 8. Құрылымы бойынша ---------- */
  var kinds = [
    ['linear', 'Сызықтық', 'полиэтилен, целлюлоза,<br>табиғи каучук'],
    ['branched', 'Тармақталған', 'крахмалдың<br>амилопектині'],
    ['network', 'Кеңістіктік (торлы)', 'резеңке, фенол-<br>формальдегид шайыры']
  ];
  P.add({
    id: 'structure', name: 'Құрылымы бойынша жіктелу', block: B, time: 45, type: 'content',
    title: 'Құрылымы бойынша',
    notes: 'Үш құрылым кезекпен салынады. Назар аударыңыз: «торлы» — кеңістіктік құрылымның екінші атауы. Тармақталған — амилопектин; торлы — резеңке, фенолформальдегид шайыры (қызыл «көпірлер» тізбектерді жалғайды). <b>0:45</b>',
    html: function () {
      var h = '<div class="abs" style="left:40px;right:40px;top:200px;display:flex;justify-content:space-between">';
      kinds.forEach(function (k, j) {
        h += '<div class="kp k' + j + ' center" style="width:490px;opacity:0">' +
          '<div class="t-lg" style="color:' + ['#2f6fed', '#f77f00', '#e63946'][j] + '">' + k[1] + '</div>' +
          '<div style="margin:16px 0">' + P.structSvg(k[0], { w: 470, h: 320, color: ['#2f6fed', '#f77f00', '#7b2cbf'][j] }) + '</div>' +
          '<div class="ex" style="position:static;font-size:30px">' + k[2] + '</div></div>';
      });
      return h + '</div>';
    },
    init: function (root) {
      P.$$(root, '.kp').forEach(function (p) {
        gsap.set(P.$$(p, '.sl, .sx'), { drawSVG: '0%' });
        if (!P.$(p, '.sx')) P.svgEl('line', { class: 'sx', x1: 0, y1: 0, x2: 0, y2: 0, stroke: 'none' }, P.$(p, 'svg'));
        gsap.set(P.$$(p, '.sb'), { scale: 0, transformOrigin: '50% 50%' });
      });
    },
    steps: [0, 1, 2].map(function (j) {
      return function (tl, root) {
        var p = P.$(root, '.k' + j);
        tl.to(p, { opacity: 1, duration: 0.3 });
        tl.to(P.$$(p, '.sb'), { scale: 1, duration: 0.3, stagger: 0.03, ease: 'back.out(2)' }, 0.1);
        tl.to(P.$$(p, '.sl'), { drawSVG: '100%', duration: 0.25, stagger: 0.03 }, 0.3);
        tl.to(P.$$(p, '.sx'), { drawSVG: '100%', duration: 0.35, stagger: 0.12 }, 0.9);
      };
    })
  });

  /* ---------- 9. Қыздырсақ не болады? Термопласт ↔ термореактивті ---------- */
  function chainsSvg() {
    var h = '<svg viewBox="0 0 520 300" width="520" height="300"><rect x="4" y="4" width="512" height="292" rx="28" class="bx" fill="#eef4ff" stroke="#c7d6f5" stroke-width="4"/>';
    for (var c = 0; c < 5; c++) {
      var y = 60 + c * 45, d = 'M40 ' + y;
      for (var s = 0; s < 8; s++) d += ' q 28 ' + (s % 2 ? 22 : -22) + ' 56 0';
      h += '<g class="ch"><path d="' + d + '" fill="none" stroke="#2f6fed" stroke-width="10" stroke-linecap="round"/></g>';
    }
    return h + '</svg>';
  }
  function netSvg() {
    var h = '<svg viewBox="0 0 520 300" width="520" height="300"><rect x="4" y="4" width="512" height="292" rx="28" class="bx" fill="#f6efff" stroke="#dcc8f5" stroke-width="4"/><g class="net">';
    var pts = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) pts.push([70 + c * 76 + (r % 2) * 20, 55 + r * 64]);
    for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 6; c2++) {
      var k = r2 * 6 + c2;
      if (c2 < 5) h += '<line x1="' + pts[k][0] + '" y1="' + pts[k][1] + '" x2="' + pts[k + 1][0] + '" y2="' + pts[k + 1][1] + '" stroke="#7b2cbf" stroke-width="8"/>';
      if (r2 < 3) h += '<line x1="' + pts[k][0] + '" y1="' + pts[k][1] + '" x2="' + pts[k + 6][0] + '" y2="' + pts[k + 6][1] + '" stroke="#e63946" stroke-width="8"/>';
    }
    pts.forEach(function (p) { h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#7b2cbf"/>'; });
    return h + '</g></svg>';
  }
  P.add({
    id: 'thermo', name: 'Қыздырсақ не болады?', block: B, time: 60, type: 'content',
    title: 'Қыздырсақ не болады?',
    notes: '1) Термопластты қыздырамыз: тізбектер бір-бірінен алшақтап, полимер жұмсарады. 2) Суытамыз: қайта қатаяды; мұны көп рет қайталауға болады → қайта өңдеуге келеді. 3) Термореактивті полимерде тізбектер тормен жалғанған: қыздырғанда қайтымсыз қатаяды, қайта балқымайды. <b>1:00</b>',
    html: function () {
      var col = function (x, name, def, svg, ex) {
        return '<div class="abs center t-lg" style="left:' + x + 'px;top:150px;width:620px">' + name + '</div>' +
          '<div class="abs center t-xs muted" style="left:' + x + 'px;top:214px;width:620px">' + def + '</div>' +
          '<div class="abs center" style="left:' + x + 'px;top:262px;width:620px">' + svg + '</div>' +
          '<div class="abs center t-xs" style="left:' + x + 'px;top:572px;width:620px">' + ex + '</div>';
      };
      return col(120, 'Термопласт', 'қыздырғанда жұмсарады, суығанда қатаяды', chainsSvg(), 'полиэтилен, ПВХ, полистирол') +
        col(860, 'Термореактивті', 'тізбектері тормен (кеңістіктік) жалғанған', netSvg(), 'фенолформальдегид шайыры (розетка)') +
        '<div class="abs heatL" style="left:385px;top:625px;opacity:0">' + P.iconSvg('flame', 90) + '</div>' +
        '<div class="abs coolL" style="left:385px;top:625px;opacity:0">' + P.iconSvg('snow', 90) + '</div>' +
        '<div class="abs heatR" style="left:1125px;top:625px;opacity:0">' + P.iconSvg('flame', 90) + '</div>' +
        '<div class="abs center t sL1" style="left:120px;width:620px;top:730px;opacity:0;color:#f77f00">жұмсарады, балқиды</div>' +
        '<div class="abs center t sL2" style="left:120px;width:620px;top:730px;opacity:0;color:#22a34a">қатаяды ↻ көп рет қайталанады</div>' +
        '<div class="abs center t sR" style="left:860px;width:620px;top:730px;opacity:0;color:#e63946">✗ қайта балқымайды</div>';
    },
    steps: [
      function (tl, root) {
        var chs = P.$$(root, '.ch');
        tl.to(P.$(root, '.heatL'), { opacity: 1, duration: 0.3 });
        tl.to(P.$$(root, '.bx')[0], { fill: '#fff0e0', stroke: '#f9c784', duration: 0.6 }, 0);
        chs.forEach(function (c, j) {
          tl.to(c, { y: (j - 2) * 14, x: (j % 2 ? 16 : -16), rotation: (j % 2 ? 4 : -4), transformOrigin: '50% 50%', duration: 0.9, ease: 'sine.inOut' }, 0.2);
          tl.to(c, { x: (j % 2 ? -10 : 10), duration: 0.35, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 1.1);
        });
        tl.to(P.$(root, '.sL1'), { opacity: 1, duration: 0.3 }, 0.6);
      },
      function (tl, root) {
        tl.to(P.$(root, '.heatL'), { opacity: 0, duration: 0.3 });
        tl.to(P.$(root, '.coolL'), { opacity: 1, duration: 0.3 }, 0.1);
        tl.to(P.$$(root, '.bx')[0], { fill: '#eef4ff', stroke: '#c7d6f5', duration: 0.6 }, 0);
        tl.to(P.$$(root, '.ch'), { x: 0, y: 0, rotation: 0, duration: 0.8, ease: 'power2.inOut' }, 0.1);
        tl.to(P.$(root, '.sL1'), { opacity: 0, duration: 0.2 }, 0);
        tl.to(P.$(root, '.sL2'), { opacity: 1, duration: 0.3 }, 0.6);
      },
      function (tl, root) {
        tl.to(P.$(root, '.heatR'), { opacity: 1, duration: 0.3 });
        tl.to(P.$$(root, '.bx')[1], { fill: '#ffe8e8', stroke: '#f5a3a3', duration: 0.6 }, 0);
        tl.to(P.$(root, '.net'), { x: 4, duration: 0.07, repeat: 9, yoyo: true }, 0.3);
        tl.set(P.$(root, '.net'), { x: 0 });
        tl.to(P.$(root, '.sR'), { opacity: 1, duration: 0.3 }, 0.8);
      }
    ]
  });

  /* ---------- Жұмыс парағы слайдтарының ортақ құрастырушысы ---------- */
  P.worksheetSlide = function (o) {
    P.add({
      id: 'ws' + o.task, name: '📝 ' + o.task + '-тапсырма', block: o.block, time: o.time, type: 'worksheet', task: o.task,
      title: o.title,
      notes: (o.notes || '') + ' Таймерді бастау: → (кликер) немесе T. Уақытты ↑/↓ өзгертеді (есте сақталады).',
      html: function () {
        return '<div class="abs" style="left:70px;top:250px;width:860px">' +
          o.items.map(function (it, j) {
            return '<div class="t" style="display:flex;gap:18px;align-items:flex-start;margin-bottom:26px">' +
              '<span class="pill" style="background:#1f9d8b;color:#fff;flex:none">' + it[0] + '</span><span>' + it[1] + '</span></div>';
          }).join('') +
          '<div class="t-sm muted" style="margin-top:40px">📄 Жұмыс парағы, ' + o.page + '-бет</div></div>' +
          '<div class="tmr"></div>';
      },
      init: function (root, S) {
        var t = S.timer(root, { seconds: o.seconds, key: 'ws' + o.task, size: 430 });
        t.el.style.left = '1000px'; t.el.style.top = '170px';
      },
      steps: [function (tl, root, S, opt) { if (!opt.instant) S.activeTimer.start(); }]
    });
  };

  /* ---------- 10. 📝 1-тапсырма ---------- */
  P.worksheetSlide({
    task: 1, block: B, time: 90, seconds: 90, page: 1,
    title: 'Ұғымдар мен жіктелу',
    items: [['1а', 'Анықтамалардағы бос орындарды толтыр'], ['1ә', 'Суреттегі құрылымның атын жаз; термопласт пен термореактивтіні ажырат']],
    notes: 'Оқушылар жұмыс парағының 1-тапсырмасын орындайды. Сынып бойынша жүріп, қиналғандарға көмектесіңіз. <b>1:30</b>'
  });

  /* ---------- 11. 1-тапсырманы тексеру ---------- */
  P.add({
    id: 'chk1', name: '1-тапсырманы тексеру', block: B, time: 30, type: 'check', task: 1,
    title: 'Жауаптарыңды тексер',
    notes: 'Жауаптар екі қадаммен ашылады. Оқушылар қарындашпен өздерін тексереді. <b>0:30</b>',
    html: function () {
      var d = P.DATA;
      var h = '<div class="abs" style="left:70px;top:200px;width:640px"><div class="pill" style="background:#e3f2ec;font-size:28px;margin-bottom:18px">1а</div>';
      d.task1a.forEach(function (r, j) {
        h += '<div class="a1 t" style="margin-bottom:22px;opacity:0"><b>' + (j + 1) + '.</b> <span class="c-teal" style="font-weight:900">' + r[1] + '</span></div>';
      });
      h += '</div><div class="abs" style="left:720px;top:200px;width:840px"><div class="pill" style="background:#e3f2ec;font-size:28px;margin-bottom:10px">1ә</div>' +
        '<div style="display:flex;gap:10px">' +
        d.task1b.structure.map(function (s, j) {
          return '<div class="a2 center" style="opacity:0;width:273px">' + P.structSvg(['linear', 'branched', 'network'][j], { w: 270, h: 184 }) +
            '<div class="t-sm c-teal" style="font-weight:900">' + s[0] + '</div></div>';
        }).join('') + '</div>' +
        '<div class="a2 t-sm" style="opacity:0;margin-top:40px">«Жұмсарады, қайта қатаяды» → <span class="c-teal" style="font-weight:900">термопласт</span></div>' +
        '<div class="a2 t-sm" style="opacity:0;margin-top:16px">«Қайта балқымайды» → <span class="c-teal" style="font-weight:900">термореактивті</span></div></div>';
      return h;
    },
    steps: [
      function (tl, root) { tl.fromTo(P.$$(root, '.a1'), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.18 }); },
      function (tl, root) { tl.fromTo(P.$$(root, '.a2'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.18 }); }
    ]
  });
})();
