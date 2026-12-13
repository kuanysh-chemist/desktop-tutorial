/* 4-блок. Поликонденсация және талшықтар: 30–41-слайдтар */
(function () {
  var P = window.P;
  var B = '4-блок · Поликонденсация';
  var K = '#14213d';

  function fade(tl, el, at, d) { tl.fromTo(el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: d || 0.45 }, at); }

  /* Байланысты «жарқырату» (амидтік, күрделі эфир) */
  function glow(tl, els, at) {
    tl.to(els, { backgroundColor: '#ccf2e9', color: '#0b7a69', boxShadow: '0 0 30px 8px rgba(31,157,139,.75)', duration: 0.5 }, at);
    tl.to(els, { boxShadow: '0 0 8px 2px rgba(31,157,139,.45)', duration: 0.45, repeat: 3, yoyo: true }, '>');
  }

  /* Астына атауы жазылған теңдеу бөліктері: [{h: html, l: атауы, cls}] */
  function eqRow(parts, fs) {
    return '<div style="display:flex;justify-content:center;align-items:flex-start">' + parts.map(function (p) {
      return '<div class="' + (p.cls || '') + '" style="display:flex;flex-direction:column;align-items:center">' +
        '<div style="font-size:' + fs + 'px;height:1.6em;display:flex;align-items:center;white-space:nowrap;font-weight:800">' + p.h + '</div>' +
        (p.l ? '<div class="t-xs muted" style="white-space:nowrap">' + p.l + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  var SP = function (s) { return { h: '&nbsp;' + s + '&nbsp;' }; };

  /* Қолданылу аймағы: белгішелер қатары */
  function uses(list, px) {
    return list.map(function (u) {
      return '<div class="center" style="width:' + (px + 120) + 'px">' + P.iconSvg(u[0], px) + '<div class="t-sm" style="margin-top:4px">' + u[1] + '</div></div>';
    }).join('');
  }

  /* ---------- 30. Поликонденсация қалай жүреді ---------- */
  P.add({
    id: 'pc', name: 'Поликонденсация қалай жүреді', block: B, time: 60, type: 'content',
    title: 'Поликонденсация',
    notes: '1) Бір молекуланың –OH тобы (қызыл) және екіншісінің H атомы (көк) — осылар бөлініп шығады. 2) Олардан су түзіледі, ал молекулалар –CO–NH– (амидтік) байланыспен жалғанады. 3) Анықтама. Ұштарында тағы да –NH₂ мен –COOH қалады, сондықтан тізбек ұзара береді. Полимерленуден басты айырмашылығы — <b>қосымша өнім бөлінеді</b>. <b>1:00</b>',
    html: function () {
      return '<div class="abs t-sm muted" style="left:0;right:0;top:170px;text-align:center">аминокапрон қышқылының екі молекуласы</div>' +
        '<div class="abs" style="left:0;right:0;top:240px;display:flex;justify-content:center;align-items:center;font-size:54px;font-weight:800;white-space:nowrap">' +
        '<span class="pa" style="display:inline-block">' + P.chem('H2N–(CH2)5–') + '<span class="co glw" style="display:inline-block;padding:0;border-radius:12px 0 0 12px">CO</span></span>' +
        '<span class="oh glw" style="display:inline-block">–OH</span>' +
        '<span class="pl" style="display:inline-block;margin:0 34px">+</span>' +
        '<span class="hh glw" style="display:inline-block">H</span>' +
        '<span class="pb" style="display:inline-block"><span class="nh glw" style="display:inline-block;padding:0;border-radius:0 12px 12px 0">–NH</span>' + P.chem('–(CH2)5–COOH') + '</span></div>' +
        '<div class="abs t-sm hint" style="left:0;right:0;top:360px;text-align:center;opacity:0"><b class="c-red">–OH</b> және <b class="c-blue">H</b> бөлініп шығады</div>' +
        '<div class="abs drop" style="width:130px;height:150px;opacity:0"><svg viewBox="0 0 130 150" width="130" height="150">' +
        '<path d="M65 6 C65 6 118 70 118 98 A53 53 0 0 1 12 98 C12 70 65 6 65 6Z" fill="#bde0fe" stroke="#2f6fed" stroke-width="5"/>' +
        '<text x="65" y="114" text-anchor="middle" font-size="40" font-weight="900" fill="' + K + '">H<tspan dy="8" font-size="26">2</tspan><tspan dy="-8">O</tspan></text></svg></div>' +
        '<div class="abs t-sm c-blue dl" style="opacity:0;white-space:nowrap">← қосымша өнім</div>' +
        '<div class="abs t-sm c-teal al" style="width:500px;text-align:center;opacity:0;line-height:1.15">↑<br><b>амидтік байланыс</b></div>' +
        '<div class="abs card def" style="left:70px;right:70px;top:660px;padding:22px 30px;opacity:0">' +
        '<div class="t-sm"><b>Поликонденсация</b> — мономерлерден полимер түзіліп, қатар <b class="c-blue">төменмолекулалы қосымша өнім</b> бөлінетін реакция:</div>' +
        '<div style="margin-top:12px;display:flex;gap:18px">' + ['H2O', 'HCl', 'NH3'].map(function (f) {
          return '<span class="pill chip t-sm" style="background:#e8f0fe;color:#2f6fed;opacity:0">' + P.c(f) + '</span>';
        }).join('') + '</div></div>';
    },
    init: function (root) {
      var pa = P.$(root, '.pa'), pb = P.$(root, '.pb'), oh = P.$(root, '.oh'), hh = P.$(root, '.hh');
      var A = P.box(root, pa), Bb = P.box(root, pb), O = P.box(root, oh), H = P.box(root, hh);
      var L = 800 - (A.w + Bb.w) / 2;
      pa._dx = L - A.x; pb._dx = L + A.w - Bb.x;
      var cx = (O.x + O.w / 2 + H.x + H.w / 2) / 2, cy = O.y + O.h / 2;
      oh._dx = cx - (O.x + O.w); hh._dx = cx + 4 - H.x;
      var drop = P.$(root, '.drop');
      drop.style.left = (cx - 65) + 'px'; drop.style.top = (cy + 110 - 75) + 'px';
      var dl = P.$(root, '.dl');
      dl.style.left = (cx + 80) + 'px'; dl.style.top = (cy + 110 + 110 - 20) + 'px';
      var al = P.$(root, '.al');
      al.style.left = (L + A.w - 250) + 'px'; al.style.top = (A.y + A.h + 4) + 'px';
    },
    steps: [
      function (tl, root) {
        tl.to(P.$(root, '.oh'), { color: '#e63946', backgroundColor: '#ffe3e6', duration: 0.3 }, 0);
        tl.to(P.$(root, '.hh'), { color: '#2f6fed', backgroundColor: '#e1ebff', duration: 0.3 }, 0);
        tl.to(P.$$(root, '.oh, .hh'), { scale: 1.2, duration: 0.25, repeat: 3, yoyo: true }, 0.3);
        fade(tl, P.$(root, '.hint'), 0.4);
      },
      function (tl, root) {
        var oh = P.$(root, '.oh'), hh = P.$(root, '.hh'), pa = P.$(root, '.pa'), pb = P.$(root, '.pb');
        tl.to(P.$$(root, '.hint, .pl'), { opacity: 0, duration: 0.25 }, 0);
        tl.to(oh, { x: oh._dx, y: 110, duration: 0.6, ease: 'power2.inOut' }, 0);
        tl.to(hh, { x: hh._dx, y: 110, duration: 0.6, ease: 'power2.inOut' }, 0);
        tl.to([oh, hh], { opacity: 0, duration: 0.2 }, 0.6);
        tl.fromTo(P.$(root, '.drop'), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, 0.6);
        tl.to(P.$(root, '.drop'), { y: 110, duration: 0.8, ease: 'bounce.out' }, 1.0);
        tl.to(pa, { x: pa._dx, duration: 0.6, ease: 'power2.inOut' }, 1.0);
        tl.to(pb, { x: pb._dx, duration: 0.6, ease: 'power2.inOut' }, 1.0);
        fade(tl, P.$(root, '.dl'), 1.6);
        glow(tl, P.$$(root, '.co, .nh'), 1.7);
        fade(tl, P.$(root, '.al'), 1.7);
      },
      function (tl, root) {
        fade(tl, P.$(root, '.def'), 0);
        tl.fromTo(P.$$(root, '.chip'), { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, stagger: 0.15, ease: 'back.out(2)' }, 0.4);
      }
    ]
  });

  /* ---------- 31. Капрон ---------- */
  P.add({
    id: 'kapron', name: 'Капрон', block: B, time: 45, type: 'content',
    title: 'Капрон',
    notes: 'Теңдеу: n H₂N–(CH₂)₅–COOH → (–NH–(CH₂)₅–CO–)ₙ + n H₂O. Буындар бір-бірімен <b>амидтік</b> –CO–NH– байланыспен жалғанады (капрон — полиамид). Өнеркәсіпте капрон көбіне капролактамнан алынады — бұл қосымша мәлімет, оқушыларға міндетті емес. <b>0:45</b>',
    html: function () {
      return '<div class="abs" style="left:0;right:0;top:170px">' + eqRow([
        { h: P.c('n H2N–(CH2)5–COOH'), l: 'аминокапрон қышқылы' },
        { h: '&nbsp;→&nbsp;', cls: 'pr' }, { h: P.c('(–NH–(CH2)5–CO–)n'), l: 'капрон', cls: 'pr' },
        { h: '&nbsp;+&nbsp;', cls: 'pr' }, { h: P.c('n H2O'), l: 'су', cls: 'pr' }], 50) + '</div>' +
        '<div class="abs frag center" style="left:0;right:0;top:360px;font-size:46px;font-weight:800;white-space:nowrap;opacity:0">' +
        '…' + P.chem('–NH–(CH2)5–') + '<span class="am glw" style="display:inline-block">CO–NH</span>' + P.chem('–(CH2)5–CO–') + '…' +
        '<div class="t-sm c-teal" style="margin-top:8px">↑ буындар <b>амидтік байланыспен</b> жалғанған</div></div>' +
        '<div class="abs use" style="left:0;right:0;top:550px;display:flex;justify-content:center;gap:40px;opacity:0">' +
        uses([['sock', 'шұлық'], ['rope', 'арқан'], ['net', 'балық торы']], 150) + '</div>';
    },
    init: function (root) { gsap.set(P.$$(root, '.pr'), { opacity: 0 }); },
    steps: [
      function (tl, root) { tl.fromTo(P.$$(root, '.pr'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.15 }); },
      function (tl, root) { fade(tl, P.$(root, '.frag'), 0); glow(tl, P.$(root, '.am'), 0.4); },
      function (tl, root) { tl.fromTo(P.$(root, '.use'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' }); }
    ]
  });

  /* ---------- 32. Сұрақ: –CO–NH– ағзада қайда? ---------- */
  P.add({
    id: 'peptide-q', name: '–CO–NH– ағзада қайда?', block: B, time: 30, type: 'question',
    title: P.c('–CO–NH–') + ' байланысы сенің ағзаңда қай заттарда бар?',
    notes: 'Оқушылар болжасын (нәруыз, белок). Нәруыздарда бұл байланыс <b>пептидтік</b> деп аталады. Жүн мен жібек те — нәруыз талшықтары (38-слайдқа көпір). <b>0:30</b>',
    answer: 'Нәруыздарда (белоктарда); онда ол пептидтік байланыс деп аталады.',
    html: function () {
      return '<div class="abs center" style="left:0;right:0;top:290px;font-size:110px;font-weight:900;color:#1f9d8b">' + P.c('–CO–NH–') + '</div>' +
        '<div class="abs center t-sm muted" style="left:0;right:0;top:440px">капрон мен кевлардағы байланыс</div>' +
        '<div class="abs ans" style="left:0;right:0;top:540px;display:flex;justify-content:center;align-items:center;gap:40px;opacity:0">' +
        P.iconSvg('protein', 200) + '<div><div class="t-lg c-purple">Нәруыздарда!</div>' +
        '<div class="t">Онда ол <span class="hl">пептидтік байланыс</span> деп аталады.</div>' +
        '<div class="t-sm muted">шаш, бұлшықет, тері, жүн, жібек — бәрі нәруыз</div></div></div>';
    },
    steps: [function (tl, root) {
      tl.to(P.$$(root, '.muted')[0], { opacity: 0, duration: 0.2 });
      tl.fromTo(P.$(root, '.ans'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 0.1);
    }]
  });

  /* ---------- 33. Лавсан ---------- */
  var ringH = { ring: 'h' };
  P.add({
    id: 'lavsan', name: 'Лавсан', block: B, time: 45, type: 'content',
    title: 'Лавсан',
    notes: 'Екі түрлі мономер: терефтал қышқылы (бензол сақинасының пара-жағдайында екі –COOH) және этиленгликоль. Әр буын түзілгенде 2 молекула су бөлінеді → 2n H₂O. Байланыс — күрделі эфирлік –CO–O–. Лавсан мен бөтелкелік ПЭТ — бір полимер (полиэтилентерефталат). Атауы — оны алған зертхананың орысша қысқартылған атауынан. <b>0:45</b>',
    html: function () {
      return '<div class="abs" style="left:0;right:0;top:165px">' + eqRow([
        { h: P.fx(['n HOOC–', ringH, '–COOH']), l: 'терефтал қышқылы' }, SP('+'),
        { h: P.c('n HO–CH2–CH2–OH'), l: 'этиленгликоль' }], 50) + '</div>' +
        '<div class="abs t-sm c-teal el" style="width:520px;text-align:center;opacity:0;line-height:1.15"><b>күрделі эфир байланысы</b><br>↓</div>' +
        '<div class="abs prod" style="left:0;right:0;top:400px;opacity:0">' + eqRow([
          { h: '→&nbsp;' }, { h: P.fx(['(–CO–', ringH, '–', { m: 'CO–O', cls: 'eb glw' }, '–CH2–CH2–O–)n']), l: 'лавсан' }, SP('+'),
          { h: P.c('2n H2O'), l: 'су' }], 50) + '</div>' +
        '<div class="abs pet" style="left:0;right:0;top:600px;display:flex;justify-content:center;align-items:center;gap:30px;opacity:0">' +
        '<div class="t-lg">Лавсан = <span class="c-red">ПЭТ</span></div>' + P.iconSvg('bottle', 150) + P.iconSvg('tshirt', 150) +
        '<div class="t-sm muted">бөтелке, мата,<br>флис кофта</div></div>';
    },
    init: function (root) {
      var e = P.box(root, P.$(root, '.eb')), el = P.$(root, '.el');
      el.style.left = (e.x + e.w / 2 - 260) + 'px'; el.style.top = (e.y - 82) + 'px';
    },
    steps: [
      function (tl, root) { tl.fromTo(P.$(root, '.prod'), { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5 }); },
      function (tl, root) { fade(tl, P.$(root, '.el'), 0); glow(tl, P.$(root, '.eb'), 0.2); },
      function (tl, root) { tl.fromTo(P.$(root, '.pet'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }); }
    ]
  });

  /* ---------- 34. Білесің бе? Бөтелкеден — кофта ---------- */
  var chainSt = [['bottle', 'ПЭТ бөтелке'], ['flakes', 'ұсақтап, жуады'], ['spool', 'балқытып,<br>жіп созады'], ['fleece', 'флис кофта']];
  var stX = [230, 610, 990, 1370];
  P.add({
    id: 'fleece', name: 'Білесің бе? Бөтелкеден — кофта', block: B, time: 30, type: 'fact',
    title: 'Бөтелкеден — жылы кофта',
    notes: 'Қолданылған ПЭТ бөтелкелерді жинап, ұсақтайды, жуады, балқытып жіп созады; одан флис мата тоқылады. Бұл мүмкін, өйткені ПЭТ — <b>термопласт</b> (9-слайдты еске түсіріңіз). <b>0:30</b>',
    html: function () {
      var h = '<svg class="abs" style="left:0;top:0" width="1600" height="900">';
      for (var j = 0; j < 3; j++) {
        var x1 = stX[j] + 115, x2 = stX[j + 1] - 115;
        h += '<path class="ar ar' + j + '" d="M' + x1 + ' 380 L' + x2 + ' 380" stroke="#f77f00" stroke-width="10" stroke-linecap="round" fill="none"/>' +
          '<path class="ah ah' + j + '" d="M' + (x2 - 22) + ' 362 L' + (x2 + 2) + ' 380 L' + (x2 - 22) + ' 398" stroke="#f77f00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0"/>';
      }
      h += '</svg>';
      chainSt.forEach(function (s, j) {
        h += '<div class="abs center st st' + j + '" style="left:' + (stX[j] - 150) + 'px;width:300px;top:270px' + (j ? ';opacity:0' : '') + '">' +
          P.iconSvg(s[0], 210) + '<div class="t-sm" style="margin-top:6px">' + s[1] + '</div></div>';
      });
      return h + '<div class="abs t fin" style="left:70px;right:70px;top:700px;text-align:center;opacity:0">ПЭТ — <span class="hl">термопласт</span>: оны балқытып, қайта пайдалануға болады ♻</div>';
    },
    init: function (root) { gsap.set(P.$$(root, '.ar'), { drawSVG: '0%' }); },
    steps: [0, 1, 2].map(function (j) {
      return function (tl, root) {
        tl.to(P.$(root, '.ar' + j), { drawSVG: '100%', duration: 0.45, ease: 'power1.in' });
        tl.set(P.$(root, '.ah' + j), { opacity: 1 });
        tl.fromTo(P.$(root, '.st' + (j + 1)), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0.4);
        if (j === 2) fade(tl, P.$(root, '.fin'), 0.9);
      };
    })
  });

  /* ---------- 35. Кевлар ---------- */
  P.add({
    id: 'kevlar', name: 'Кевлар', block: B, time: 45, type: 'content',
    title: 'Кевлар',
    notes: 'Мономерлер: терефтал қышқылы және п-фенилендиамин (екеуінде де бензол сақинасы). Бөлінетін су — 2n H₂O. Байланыс капрондағыдай — амидтік, сондықтан кевлар да полиамид. ⚠ Конспектіде бұл теңдеудің астына «капрон» деп жазылған — дұрысы <b>кевлар</b>. Оқ өтпейтін кеудеше мен ультражеңіл ұшақтар — кевлардың қолданылуы (лавсанның емес). <b>0:45</b>',
    html: function () {
      return '<div class="abs" style="left:0;right:0;top:165px">' + eqRow([
        { h: P.fx(['n HOOC–', ringH, '–COOH']), l: 'терефтал қышқылы' }, SP('+'),
        { h: P.fx(['n H2N–', ringH, '–NH2']), l: 'п-фенилендиамин' }], 50) + '</div>' +
        '<div class="abs t-sm c-teal el" style="width:520px;text-align:center;opacity:0;line-height:1.15"><b>амидтік байланыс</b><br>↓</div>' +
        '<div class="abs prod" style="left:0;right:0;top:400px;opacity:0">' + eqRow([
          { h: '→&nbsp;' }, { h: P.fx(['(–CO–', ringH, '–', { m: 'CO–NH', cls: 'ab glw' }, '–', ringH, '–NH–)n']), l: 'кевлар' }, SP('+'),
          { h: P.c('2n H2O'), l: 'су' }], 50) + '</div>' +
        '<div class="abs use" style="left:0;right:0;top:590px;display:flex;justify-content:center;gap:30px;opacity:0">' +
        uses([['vest', 'оқ өтпейтін кеудеше'], ['plane', 'ультражеңіл ұшақ'], ['helmet', 'қорғаныш каска']], 140) + '</div>';
    },
    init: function (root) {
      var e = P.box(root, P.$(root, '.ab')), el = P.$(root, '.el');
      el.style.left = (e.x + e.w / 2 - 260) + 'px'; el.style.top = (e.y - 82) + 'px';
    },
    steps: [
      function (tl, root) { tl.fromTo(P.$(root, '.prod'), { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5 }); },
      function (tl, root) { fade(tl, P.$(root, '.el'), 0); glow(tl, P.$(root, '.ab'), 0.2); },
      function (tl, root) { tl.fromTo(P.$(root, '.use'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' }); }
    ]
  });

  /* ---------- 36. Білесің бе? Кволек (қосымша) ---------- */
  P.add({
    id: 'kwolek', name: 'Білесің бе? Кевлар болаттан берік', block: B, time: 30, type: 'fact', optional: true,
    title: 'Болаттан 5 есе берік жіп',
    notes: 'Кевларды 1965 жылы DuPont компаниясының химигі Стефани Кволек ашқан. Массалары бірдей болса, кевлар жібі болат сымнан шамамен 5 есе берік. <b>0:30</b>',
    html: function () {
      return '<div class="abs" style="left:90px;top:200px">' + P.iconSvg('vest', 330) + '</div>' +
        '<div class="abs t" style="left:520px;top:200px;width:1010px">1965 жылы химик <b>Стефани Кволек</b> кевларды ашты.</div>' +
        '<div class="abs t-sm muted" style="left:520px;top:330px">Массалары бірдей жіптердің беріктігі:</div>' +
        '<div class="abs bar b1" style="left:520px;top:390px;height:80px;width:190px;border-radius:16px;background:#adb5bd;display:flex;align-items:center;padding-left:20px;font-size:32px;font-weight:900;white-space:nowrap">болат</div>' +
        '<div class="abs bar b2" style="left:520px;top:495px;height:80px;width:950px;border-radius:16px;background:#ffb703;display:flex;align-items:center;padding-left:20px;font-size:32px;font-weight:900;white-space:nowrap">кевлар — 5 есе берік!</div>' +
        '<div class="abs t res" style="left:520px;top:640px;width:1010px;opacity:0">Сондықтан одан <span class="hl">оқ өтпейтін кеудеше</span> жасалады.</div>';
    },
    init: function (root) { gsap.set(P.$$(root, '.bar'), { scaleX: 0, transformOrigin: '0% 50%' }); },
    steps: [
      function (tl, root) {
        tl.to(P.$(root, '.b1'), { scaleX: 1, duration: 0.5, ease: 'power2.out' });
        tl.to(P.$(root, '.b2'), { scaleX: 1, duration: 1.2, ease: 'power2.out' }, 0.4);
      },
      function (tl, root) { fade(tl, P.$(root, '.res'), 0); }
    ]
  });

  /* ---------- 37. Салыстыру кестесі ---------- */
  var cmp = [
    ['Бастапқы зат', 'еселі байланысы бар мономер', 'екі функционалдық тобы бар мономер(лер)'],
    ['Қосымша өнім', 'бөлінбейді', 'бөлінеді: ' + P.c('H2O') + ', ' + P.c('HCl') + ', ' + P.c('NH3')],
    ['Буын құрамы', 'мономердің құрамымен бірдей', 'мономердің құрамынан өзгеше'],
    ['Мысалдар', 'полиэтилен, ПВХ, тефлон', 'капрон, лавсан, кевлар']
  ];
  P.add({
    id: 'compare', name: 'Полимерлену мен поликонденсацияны салыстыру', block: B, time: 45, type: 'content',
    title: 'Екі реакцияны салыстыр',
    notes: 'Әр жолды ашпас бұрын сыныптан сұраңыз: «Полимерленуде қосымша өнім бөліне ме?» т.с.с. Функционалдық топтар: –OH, –COOH, –NH₂. <b>0:45</b>',
    html: function () {
      var h = '<table class="cmp abs" style="left:75px;top:180px;width:1450px;font-size:34px;table-layout:fixed"><colgroup><col style="width:330px"><col style="width:560px"><col style="width:560px"></colgroup>' +
        '<tr><th style="background:transparent"></th><th style="background:#f77f00;border-radius:18px 0 0 0;font-size:36px">Полимерлену</th><th style="background:#1f9d8b;border-radius:0 18px 0 0;font-size:36px">Поликонденсация</th></tr>';
      cmp.forEach(function (r, j) {
        h += '<tr class="cr cr' + j + '"><td class="k" style="padding:26px 20px">' + r[0] + '</td><td style="padding:26px 22px">' + r[1] + '</td><td style="padding:26px 22px">' + r[2] + '</td></tr>';
      });
      return h + '</table>';
    },
    init: function (root) { gsap.set(P.$$(root, '.cr td:not(.k)'), { opacity: 0 }); },
    steps: [0, 1, 2, 3].map(function (j) {
      return function (tl, root) {
        tl.fromTo(P.$$(root, '.cr' + j + ' td:not(.k)'), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.25 });
      };
    })
  });

  /* ---------- 38. Талшықтардың жіктелуі ---------- */
  var fib = [
    { x: 230, col: '#22a34a', name: 'өсімдік', icons: ['cotton', 'flax'], ex: 'мақта, зығыр', sub: '(целлюлоза)' },
    { x: 610, col: '#22a34a', name: 'жануар', icons: ['sheep', 'cocoon'], ex: 'жүн, жібек', sub: '(нәруыз)' },
    { x: 990, col: '#f77f00', name: 'жасанды', icons: ['fabric'], ex: 'вискоза', sub: '(целлюлозадан)' },
    { x: 1370, col: '#2f6fed', name: 'синтетикалық', icons: ['sock', 'fleece'], ex: 'капрон, лавсан', sub: '(мономерлерден)' }
  ];
  P.add({
    id: 'fibers', name: 'Талшықтардың жіктелуі', block: B, time: 45, type: 'content',
    title: 'Талшықтардың жіктелуі',
    notes: 'Сызба тармақтап салынады. Табиғи: өсімдік (мақта, зығыр — целлюлоза) және жануар (жүн, жібек — нәруыз). Химиялық: жасанды (вискоза — целлюлозаны өңдеп) және синтетикалық (капрон, лавсан — мономерлерден). Бұл сызба жұмыс парағының 4ә тапсырмасы. <b>0:45</b>',
    html: function () {
      var h = '<svg class="abs" style="left:0;top:0" width="1600" height="900">' +
        '<path class="b0" d="M800 228 C800 255 420 250 420 282" fill="none" stroke="#22a34a" stroke-width="7" stroke-linecap="round"/>' +
        '<path class="b0" d="M800 228 C800 255 1180 250 1180 282" fill="none" stroke="#2f6fed" stroke-width="7" stroke-linecap="round"/>';
      fib.forEach(function (f, j) {
        var px = j < 2 ? 420 : 1180;
        h += '<path class="bb bb' + j + '" d="M' + px + ' 356 C' + px + ' 385 ' + f.x + ' 380 ' + f.x + ' 410" fill="none" stroke="' + f.col + '" stroke-width="6" stroke-linecap="round"/>';
      });
      h += '</svg><div class="node root" style="left:620px;width:360px;top:150px;height:78px">Талшықтар</div>' +
        '<div class="node l2 l2a" style="left:250px;width:340px;top:282px;height:74px;border-color:#22a34a;color:#22a34a;opacity:0">Табиғи</div>' +
        '<div class="node l2 l2b" style="left:1010px;width:340px;top:282px;height:74px;border-color:#2f6fed;color:#2f6fed;opacity:0">Химиялық</div>';
      fib.forEach(function (f, j) {
        h += '<div class="lf lf' + j + '" style="opacity:0"><div class="node" style="left:' + (f.x - 165) + 'px;width:330px;top:410px;height:64px;font-size:30px;border-color:' + f.col + ';color:' + f.col + '">' + f.name + '</div>' +
          '<div class="abs center" style="left:' + (f.x - 180) + 'px;width:360px;top:490px">' + f.icons.map(function (n) { return P.iconSvg(n, 115); }).join('') + '</div>' +
          '<div class="abs center t-sm" style="left:' + (f.x - 180) + 'px;width:360px;top:615px;font-weight:900">' + f.ex + '</div>' +
          '<div class="ex" style="left:' + (f.x - 180) + 'px;width:360px;top:660px">' + f.sub + '</div></div>';
      });
      return h;
    },
    init: function (root) { gsap.set(P.$$(root, '.b0, .bb'), { drawSVG: '0%' }); },
    steps: [
      function (tl, root) {
        tl.to(P.$$(root, '.b0'), { drawSVG: '100%', duration: 0.5 });
        tl.fromTo(P.$$(root, '.l2'), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.15 }, 0.35);
      },
      function (tl, root) {
        tl.to(P.$$(root, '.bb0, .bb1'), { drawSVG: '100%', duration: 0.45 });
        tl.fromTo(P.$$(root, '.lf0, .lf1'), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.2 }, 0.3);
      },
      function (tl, root) {
        tl.to(P.$(root, '.bb2'), { drawSVG: '100%', duration: 0.45 });
        tl.fromTo(P.$(root, '.lf2'), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.4 }, 0.3);
      },
      function (tl, root) {
        tl.to(P.$(root, '.bb3'), { drawSVG: '100%', duration: 0.45 });
        tl.fromTo(P.$(root, '.lf3'), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.4 }, 0.3);
      }
    ]
  });

  /* ---------- 39. Білесің бе? Нейлон (қосымша) ---------- */
  var tline = [
    { x: 300, y: '1935', icon: 'spool', t: 'Уоллес Карозерс<br>нейлонды алды' },
    { x: 800, y: '1938', icon: 'toothbrush', t: 'алғашқы тауар —<br>тіс щеткасының қылшығы' },
    { x: 1300, y: '1940', icon: 'sock', t: 'нейлон шұлықтарға<br>ұзын кезек тұрды' }
  ];
  P.add({
    id: 'nylon', name: 'Білесің бе? Нейлон', block: B, time: 30, type: 'fact', optional: true,
    title: 'Нейлон: бәрі тіс щеткасынан басталды',
    notes: 'Нейлонды 1935 жылы DuPont химигі Уоллес Карозерс синтездеген. 1938 жылы нейлон қылшықты тіс щеткасы сатылымға шықты, 1940 жылы — нейлон шұлықтар. Капрон да — нейлондар (полиамидтер) тобына жатады. <b>0:30</b>',
    html: function () {
      var h = '<svg class="abs" style="left:0;top:0" width="1600" height="900"><path class="tl" d="M150 340 L1450 340" stroke="' + K + '" stroke-width="8" stroke-linecap="round"/></svg>';
      tline.forEach(function (e, j) {
        h += '<div class="ev ev' + j + '" style="opacity:0">' +
          '<div class="abs" style="left:' + (e.x - 22) + 'px;top:318px;width:44px;height:44px;border-radius:50%;background:#ffb703;border:6px solid ' + K + '"></div>' +
          '<div class="abs center t-lg" style="left:' + (e.x - 200) + 'px;width:400px;top:240px">' + e.y + '</div>' +
          '<div class="abs center" style="left:' + (e.x - 200) + 'px;width:400px;top:385px">' + P.iconSvg(e.icon, 170) + '</div>' +
          '<div class="abs center t-sm" style="left:' + (e.x - 230) + 'px;width:460px;top:565px">' + e.t + '</div></div>';
      });
      return h + '<div class="abs t fin" style="left:70px;right:70px;top:715px;text-align:center;opacity:0">Капрон да — нейлондар (<span class="hl">полиамидтер</span>) тобына жатады.</div>';
    },
    init: function (root) { gsap.set(P.$(root, '.tl'), { drawSVG: '0%' }); },
    steps: [0, 1, 2].map(function (j) {
      return function (tl, root) {
        tl.to(P.$(root, '.tl'), { drawSVG: (j === 2 ? 100 : 35 + j * 35) + '%', duration: 0.4 });
        tl.fromTo(P.$(root, '.ev' + j), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.8)' }, 0.25);
        if (j === 2) fade(tl, P.$(root, '.fin'), 0.7);
      };
    })
  });

  /* ---------- 40. 📝 4-тапсырма ---------- */
  P.worksheetSlide({
    task: 4, block: B, time: 90, seconds: 90, page: 2,
    title: 'Поликонденсация және талшықтар',
    items: [['4а', 'Капрон алу теңдеуін аяқта'], ['4ә', 'Талшықтарды сызбаға орналастыр']],
    notes: 'Жұмыс парағының 2-беті. 4ә: мақта, жүн, жібек, зығыр, вискоза, капрон, лавсан. <b>1:30</b>'
  });

  /* ---------- 41. 4-тапсырманы тексеру ---------- */
  P.add({
    id: 'chk4', name: '4-тапсырманы тексеру', block: B, time: 30, type: 'check', task: 4,
    title: 'Жауаптарыңды тексер',
    notes: '4а теңдеуі, сосын 4ә сызбасы ашылады. <b>0:30</b>',
    html: function () {
      var d = P.DATA.task4, sc = d.scheme;
      var box = function (grp, title, col, items) {
        return '<div class="card s2" style="opacity:0;padding:18px 22px;border:4px solid ' + col + ';width:345px">' +
          '<div class="t-xs muted">' + grp + '</div><div class="t-sm" style="color:' + col + ';font-weight:900">' + title + '</div>' +
          '<div class="t c-teal" style="font-weight:900;margin-top:6px">' + items.join(', ') + '</div></div>';
      };
      return '<div class="abs card s1" style="left:70px;right:70px;top:190px;padding:26px 32px;opacity:0">' +
        '<span class="pill" style="background:#1f9d8b;color:#fff;font-size:30px;vertical-align:middle">4а</span> ' +
        '<span style="font-size:46px;vertical-align:middle">' + P.c(d.eq.left) + ' → <span class="c-teal">' + P.c(d.eq.right) + '</span> + <span class="c-teal">' + P.c(d.eq.by) + '</span></span></div>' +
        '<div class="abs" style="left:70px;top:380px"><span class="pill s2" style="background:#e3f2ec;font-size:30px;opacity:0">4ә</span></div>' +
        '<div class="abs" style="left:70px;right:70px;top:450px;display:flex;justify-content:space-between;align-items:stretch">' +
        box('Табиғи', 'өсімдік', '#22a34a', sc.plant) + box('Табиғи', 'жануар', '#22a34a', sc.animal) +
        box('Химиялық', 'жасанды', '#f77f00', sc.artificial) + box('Химиялық', 'синтетикалық', '#2f6fed', sc.synthetic) + '</div>';
    },
    steps: [
      function (tl, root) { fade(tl, P.$(root, '.s1'), 0); },
      function (tl, root) { tl.fromTo(P.$$(root, '.s2'), { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.18 }); }
    ]
  });
})();
