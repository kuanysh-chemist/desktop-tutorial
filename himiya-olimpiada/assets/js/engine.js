/* engine.js — сабақ бетінің қозғалтқышы: сахна, қадамдар, басқару, прогресс, навигация.

   Негізгі идея: бет ашылғанда бүкіл анимация бір GSAP-таймлайнға жиналады (master, кідірісте тұрады).
   Әр қадам — таймлайнның бір кесіндісі. → басқанда келесі кесінді ойнайды, ← басқанда таймлайн
   алдыңғы қадамның соңына лезде «секіреді». Сондықтан артқа қайтқанда бет әрқашан дұрыс күйге оралады.

   Сахна тұрақты өлшемде салынады (16:9 → 1920×1080, телефон тігінен → 1080×1920) және экранға
   масштабталады. Барлық координата — «сахна пиксельдері»: терезе өлшемі өзгерсе, тек масштаб өзгереді.

   Мысал беті Lesson.run({ topic, n, build(S) }) шақырады. build ішіндегі S — көмекші API
   (толық сипаттама: CLAUDE.md және topics/_template/example-N.js). */
(function () {
  'use strict';
  var Chem = window.Chem;
  var SIZES = { landscape: [1920, 1080], portrait: [1080, 1920] }; // тігінен биіктігі экранға қарай өзгереді (portraitHeight)
  var GAP = 0.02; // қадамдар арасындағы кішкене бос уақыт (секіру нүктелері анимацияның шетіне түспеуі үшін)

  var st = {
    def: null, meta: null, topic: null, lang: 'kk', mode: 'landscape', scale: 1,
    cur: 0, P: [0], steps: [], groups: [], master: null, playing: null, ambient: [],
    notesShift: 0, dom: {}, black: false, help: false, ready: false, touch: null, suppressClick: false
  };

  /* ---------- Ұсақ көмекшілер ---------- */
  function h(tag, cls, html, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function T(o) { return Chem.pick(o, st.lang); }
  function U(k) { return Chem.ui(k, st.lang); }
  function N() { return st.steps.length; }
  function arr(x) { return x == null ? [] : (x.length != null && !x.nodeType && typeof x !== 'string') ? Array.prototype.slice.call(x) : [x]; }
  function stripTags(s) { return String(s).replace(/<[^>]+>/g, '').replace(/\{[^|{}]*\|([^{}]*)\}/g, '$1'); }
  function detectMode() { return window.innerWidth / Math.max(1, window.innerHeight) < 0.95 ? 'portrait' : 'landscape'; }
  /** Тігінен сахнаның биіктігі: ені 1080, биіктігі экран пропорциясына сай (1900–2400) */
  function portraitHeight() {
    var hh = Math.round(1080 * window.innerHeight / Math.max(1, window.innerWidth));
    return Math.max(1900, Math.min(2400, hh));
  }

  /* ---------- Масштаб және өлшеу ---------- */
  function applyScale() {
    var d = SIZES[st.mode], vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min(vw / d[0], vh / d[1]);
    st.scale = s;
    st.dom.stage.style.transform = 'translate(' + ((vw - d[0] * s) / 2).toFixed(2) + 'px,' + ((vh - d[1] * s) / 2).toFixed(2) + 'px) scale(' + s + ')';
  }
  /** Элементтің сахнадағы орны (сахна пиксельдерімен) */
  function pos(el) {
    var r = el.getBoundingClientRect(), sr = st.dom.stage.getBoundingClientRect(), s = st.scale;
    var x = (r.left - sr.left) / s, y = (r.top - sr.top) / s, w = r.width / s, hh = r.height / s;
    return { x: x, y: y, w: w, h: hh, cx: x + w / 2, cy: y + hh / 2 };
  }
  /** Ұшу нүктесінің орны: дәптер жоғары жылжыған болса, сол жылжуды ескереді */
  function rectOf(x) {
    if (x && x.nodeType) {
      var r = pos(x);
      if (st.dom.R.notesInner.contains(x)) { r.y += st.notesShift; r.cy += st.notesShift; }
      return r;
    }
    return x;
  }

  /* ---------- Сахнаны салу ---------- */
  function renderStage() {
    var app = document.getElementById('app');
    app.innerHTML = '';
    var size = SIZES[st.mode];
    var vp = h('div', 'viewport', null, app);
    var stage = h('div', 'stage is-' + st.mode, null, vp);
    stage.style.width = size[0] + 'px';
    stage.style.height = size[1] + 'px';
    stage.style.setProperty('--lv', Chem.C.level[st.meta.level] || Chem.C.mute);
    st.dom.vp = vp;
    st.dom.stage = stage;

    /* Тақырып жолы */
    var hdr = h('header', 'hdr', null, stage);
    var topicA = h('a', 'hdr-topic', Chem.ICONS.back + '<span>' + Chem.rich(T(st.topic.title)) + '</span>', hdr);
    topicA.href = 'index.html';
    topicA.title = U('topicList');
    h('div', 'hdr-title', '<span class="hdr-num">' + Chem.fmt(U('exampleN'), { n: st.meta.n }) + '</span>' +
      '<span class="hdr-name">' + Chem.rich(T(st.meta.title)) + '</span>' + Chem.levelBadge(st.meta.level, st.lang), hdr);
    var tools = h('div', 'hdr-tools', null, hdr);
    var sw = h('div', 'lang-sw', '<button type="button" data-lang="kk">ҚАЗ</button><button type="button" data-lang="ru">РУС</button>', tools);
    sw.title = U('lang');
    arr(sw.querySelectorAll('button')).forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-lang') === st.lang); });
    var fs = h('button', 'icon-btn', Chem.ICONS.full, tools); fs.type = 'button'; fs.setAttribute('data-act', 'fs'); fs.title = U('fullscreen');
    var hb = h('button', 'icon-btn', Chem.ICONS.help, tools); hb.type = 'button'; hb.setAttribute('data-act', 'help'); hb.title = U('help');

    /* Прогресс */
    var prog = h('div', 'prog', null, stage);
    st.dom.segs = h('div', 'prog-segs', null, prog);
    st.dom.count = h('div', 'prog-count', '', prog);

    /* Негізгі тақта */
    var board = h('main', 'board', null, stage);
    var rCond = h('section', 'r r-cond', null, board);
    var condText = h('div', 'cond-text', Chem.rich(T(st.meta.task)), rCond);
    var rGiven = h('section', 'r r-given', null, board);
    var rModel = h('section', 'r r-model', '<div class="r-label">' + U('regionModel') + '</div>', board);
    var modelBox = h('div', 'model-box', null, rModel);
    var svg = Chem.svg.mk('svg', { 'class': 'model-svg' }, modelBox);
    var mhtml = h('div', 'model-html', null, modelBox);
    var rNotes = h('section', 'r r-notes', '<div class="r-label">' + U('regionNotes') + '</div>', board);
    var notesBox = h('div', 'notes-box', null, rNotes);
    var notesInner = h('div', 'notes-inner', null, notesBox);
    var focus = h('div', 'nb-focus', null, notesInner);
    var cards = h('div', 'cards-layer', null, stage);
    var fly = h('div', 'fly-layer', null, stage);

    /* Төменгі жол: мысалдар арасындағы навигация + қадам батырмалары */
    var ftr = h('footer', 'ftr', null, stage);
    var exs = st.topic.examples, idx = exs.indexOf(st.meta);
    ftr.appendChild(exLink(exs[idx - 1], 'prev'));
    var ctl = h('div', 'ftr-ctl', null, ftr);
    [['prev', 'back', 'prevStep'], ['replay', 'replay', 'replay'], ['next', 'next', 'nextStep']].forEach(function (b) {
      var e = h('button', 'ctl-btn ctl-' + b[0], Chem.ICONS[b[1]], ctl);
      e.type = 'button'; e.setAttribute('data-act', b[0]); e.title = U(b[2]);
      st.dom['btn_' + b[0]] = e;
    });
    ftr.appendChild(exLink(exs[idx + 1], 'next'));

    st.dom.R = {
      stage: stage, board: board, cond: rCond, condText: condText, given: rGiven, model: rModel, modelBox: modelBox,
      svg: svg, mhtml: mhtml, notes: rNotes, notesBox: notesBox, notesInner: notesInner, focus: focus, cards: cards, fly: fly
    };
  }
  function exLink(ex, dir) {
    var label = (dir === 'prev' ? '‹ ' : '') + U(dir === 'prev' ? 'prevEx' : 'nextEx') + (dir === 'next' ? ' ›' : '');
    if (!ex) return h('span', 'ftr-ex ftr-' + dir + ' is-empty', '');
    if (!ex.ready) {
      var s = h('span', 'ftr-ex ftr-' + dir + ' is-off', '<span class="ftr-ex-main">' + label + '</span><span class="ftr-ex-sub">' +
        Chem.fmt(U('exampleN'), { n: ex.n }) + ' — ' + U('soon') + '</span>');
      return s;
    }
    var a = h('a', 'ftr-ex ftr-' + dir, '<span class="ftr-ex-main">' + label + '</span><span class="ftr-ex-sub">' +
      Chem.fmt(U('exampleN'), { n: ex.n }) + ' · ' + Chem.rich(T(ex.title)) + '</span>');
    a.href = Chem.catalog.file(ex);
    return a;
  }

  /* ---------- S: build() ішіне берілетін API ---------- */
  function at(o) { return o && o.at != null ? o.at : '>'; }

  function addStep(section, fn) {
    var tl = gsap.timeline();
    fn(tl);
    var start = st.P[st.P.length - 1] + GAP;
    st.master.add(tl, start);
    var end = start + Math.max(tl.duration(), 0.05) + GAP;
    st.master.set({}, {}, end);
    st.P.push(end);
    st.steps.push({ section: section });
  }
  function buildGiven(o) {
    var R = st.dom.R;
    var box = h('div', 'given-box', null, R.given);
    var c1 = h('div', 'g-col g-given', '<div class="g-title">' + U('given') + '</div>', box);
    var c2 = h('div', 'g-col g-find', '<div class="g-title">' + U('find') + '</div>', box);
    var res = { box: box, given: [], find: [] };
    (o.given || []).forEach(function (s) { var e = h('div', 'g-item', Chem.rich(T(s)), c1); gsap.set(e, { autoAlpha: 0 }); res.given.push(e); });
    (o.find || []).forEach(function (s) { var e = h('div', 'g-item', Chem.rich(T(s)), c2); gsap.set(e, { autoAlpha: 0 }); res.find.push(e); });
    return res;
  }
  /** Модель аймағының өлшемін береді (шарт пен «Берілгені» толтырылғаннан кейін шақырыңыз) */
  function measureModel() {
    var R = st.dom.R, w = Math.round(R.modelBox.clientWidth), hh = Math.round(R.modelBox.clientHeight);
    R.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + hh);
    R.svg.setAttribute('width', w);
    R.svg.setAttribute('height', hh);
    return { w: w, h: hh, svg: R.svg, html: R.mhtml };
  }
  /** Модель үстіндегі HTML жазу (формулалар мен түстер үшін ыңғайлы). x, y — модель координаталары */
  function mlabel(html, x, y, o) {
    o = o || {};
    var e = h('div', 'mlabel' + (o.cls ? ' ' + o.cls : ''), Chem.rich(T(html)), st.dom.R.mhtml);
    e.style.left = x + 'px';
    e.style.top = y + 'px';
    if (o.size) e.style.fontSize = o.size + 'px';
    if (o.width) { e.style.width = o.width + 'px'; e.style.whiteSpace = 'normal'; }
    gsap.set(e, { xPercent: o.anchor === 'start' ? 0 : (o.anchor === 'end' ? -100 : -50), yPercent: -50, autoAlpha: o.visible ? 1 : 0 });
    return e;
  }
  function addLine(html, o) {
    o = o || {};
    var e = h('div', 'nb-line' + (o.cls ? ' ' + o.cls : ''), Chem.rich(T(html)), st.dom.R.notesInner);
    gsap.set(e, { autoAlpha: 0 });
    var vals = e.querySelectorAll('.slot > .val');
    if (vals.length) gsap.set(vals, { autoAlpha: 0 });
    (o.hide || []).forEach(function (k) { var x = e.querySelector('[data-k="' + k + '"]'); if (x) gsap.set(x, { autoAlpha: 0 }); });
    return e;
  }
  function addAnswer(html) {
    var e = h('div', 'nb-answer', '<span class="ans-label">' + U('answer') + '</span> ' + Chem.rich(T(html)), st.dom.R.notesInner);
    gsap.set(e, { autoAlpha: 0 });
    return e;
  }
  /** Қосымша карточка (дәптер аймағының үстіне шығады): kind = think | mistake | practice */
  function makeCard(o) {
    var R = st.dom.R, kind = o.kind || 'think';
    var icon = { think: Chem.ICONS.bulb, mistake: Chem.ICONS.warn, practice: Chem.ICONS.pencil }[kind];
    var root = h('div', 'card card--' + kind, null, R.cards);
    root.innerHTML = '<div class="card-hd"><span class="card-ic">' + icon + '</span><span class="card-title">' + (o.title ? T(o.title) : U(kind)) + '</span></div>' +
      '<div class="card-body">' + Chem.rich(T(o.body)) + '</div>' +
      (o.answer ? '<div class="card-foot"><div class="card-hint">' + U('revealHint') + '</div><div class="card-ans">' + Chem.rich(T(o.answer)) + '</div></div>' : '');
    var r = pos(R.notes);
    root.style.left = r.x + 'px'; root.style.top = r.y + 'px'; root.style.width = r.w + 'px'; root.style.height = r.h + 'px';
    gsap.set(root, { autoAlpha: 0 });
    var ans = root.querySelector('.card-ans');
    if (ans) gsap.set(ans, { autoAlpha: 0 });
    return { root: root, body: root.querySelector('.card-body'), ans: ans, hint: root.querySelector('.card-hint') };
  }

  /* Таймлайн көмекшілері: бірінші аргумент — қадамның таймлайны (tl), o.at — орны (әдепкі '>' — алдыңғының соңынан) */
  function show(tl, els, o) {
    o = o || {};
    tl.fromTo(els, { autoAlpha: 0, y: o.y != null ? o.y : 12 }, { autoAlpha: 1, y: 0, duration: o.dur || 0.5, ease: o.ease || 'power2.out', stagger: o.stagger || 0, immediateRender: false }, at(o));
    return tl;
  }
  function hide(tl, els, o) {
    o = o || {};
    tl.to(els, { autoAlpha: 0, duration: o.dur || 0.35, ease: 'power1.in', stagger: o.stagger || 0 }, at(o));
    return tl;
  }
  function pop(tl, els, o) {
    o = o || {};
    // transformOrigin бастапқы мәнде де беріледі: әйтпесе GSAP SVG-элементті «smoothOrigin» арқылы ығыстырып жібереді
    tl.fromTo(els, { autoAlpha: 0, scale: o.from || 0.5, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: o.dur || 0.5, ease: o.ease || 'back.out(1.7)', stagger: o.stagger || 0, transformOrigin: '50% 50%', immediateRender: false }, at(o));
    return tl;
  }
  function pulse(tl, els, o) {
    o = o || {};
    var d = o.dur || 0.5, s = o.scale || 1.18;
    tl.to(els, { keyframes: [{ scale: s, duration: d / 2, ease: 'power1.out' }, { scale: 1, duration: d / 2, ease: 'power1.in' }], transformOrigin: '50% 50%', stagger: o.stagger || 0 }, at(o));
    return tl;
  }
  var MARK = { 'c-salt': 'salt', 'c-water': 'water', 'c-unk': 'unk', 'c-ans': 'ans', 'c-err': 'err' };
  /** Шарттағы үзікті маркермен белгілеу (түсі класынан алынады) */
  function mark(tl, el, o) {
    o = o || {};
    var col = o.color;
    if (!col) for (var k in MARK) if (el.classList.contains(k)) col = Chem.C[MARK[k]];
    tl.to(el, { backgroundSize: '100% 100%', color: col || Chem.C.ink, duration: o.dur || 0.6, ease: 'power2.out' }, at(o));
    return tl;
  }
  /** src-тан dst-ке ұшу: dst-тің көшірмесі src орнынан ұшып келіп, dst орнына «қонады» */
  function fly(tl, src, dst, o) {
    o = o || {};
    var a = rectOf(src), b = rectOf(dst);
    var box = h('div', 'fly-clone' + (o.cls ? ' ' + o.cls : ''), null, st.dom.R.fly);
    var isSvg = dst instanceof SVGElement;
    if (isSvg) {
      box.innerHTML = Chem.formula(dst.textContent);
      box.style.color = dst.getAttribute('fill') || Chem.C.ink;
      box.style.fontSize = (dst.getAttribute('font-size') || 28) + 'px';
      box.style.fontWeight = dst.getAttribute('font-weight') || 700;
    } else {
      var c = dst.cloneNode(true);
      c.removeAttribute('style');
      c.removeAttribute('data-k');
      arr(c.querySelectorAll('.ph')).forEach(function (p) { p.parentNode.removeChild(p); });
      arr(c.querySelectorAll('[style]')).forEach(function (p) { p.removeAttribute('style'); });
      arr(c.querySelectorAll('[data-k]')).forEach(function (p) { p.removeAttribute('data-k'); });
      box.appendChild(c);
      var cs = getComputedStyle(dst);
      box.style.fontSize = cs.fontSize;
      box.style.fontWeight = cs.fontWeight;
      box.style.color = cs.color;
    }
    box.style.left = b.x + 'px'; box.style.top = b.y + 'px';
    box.style.width = b.w + 'px'; box.style.height = b.h + 'px';
    gsap.set(box, { autoAlpha: 0 });
    var sc = Math.max(0.5, Math.min(2.4, a.h / Math.max(1, b.h)));
    var dx = a.cx - b.cx, dy = a.cy - b.cy, d = o.dur || 0.85, lift = o.lift != null ? o.lift : 70;
    var p = at(o);
    if (o.move) tl.set(src, { autoAlpha: 0 }, p);
    tl.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: false }, o.move ? '<' : p);
    tl.fromTo(box, { x: dx, y: dy, scale: sc }, { x: 0, y: 0, scale: 1, duration: d, ease: 'power2.inOut', immediateRender: false }, '<');
    tl.fromTo(box, { yPercent: 0 }, { keyframes: [{ yPercent: -lift, duration: d / 2, ease: 'sine.out' }, { yPercent: 0, duration: d / 2, ease: 'sine.in' }], immediateRender: false }, '<');
    var val = dst.classList && dst.classList.contains('slot') ? dst.querySelector('.val') : null;
    var ph = val ? dst.querySelector('.ph') : null;
    tl.set(isSvg || !val ? dst : val, { autoAlpha: 1 }, '>');
    if (ph) tl.set(ph, { autoAlpha: 0 }, '<');
    tl.set(box, { autoAlpha: 0 }, '<');
    // «қону» сәті: to + keyframes (fromTo емес) — артқа қайтқанда элемент үлкейген күйде қалмауы үшін
    if (o.land !== false) tl.to(dst, { keyframes: [{ scale: 1.28, duration: 0.1, ease: 'power1.out' }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }], transformOrigin: '50% 50%' }, '<');
    return tl;
  }
  /** Дәптердегі жолдар көрінбей қалса, дәптерді жоғары жылжытады */
  function ensureVisible(tl, els) {
    var R = st.dom.R, bot = -Infinity;
    els.forEach(function (e) { bot = Math.max(bot, e.offsetTop + e.offsetHeight); });
    var want = Math.min(0, R.notesBox.clientHeight - bot - 14);
    if (want < st.notesShift - 0.5) {
      tl.to(R.notesInner, { y: want, duration: 0.5, ease: 'power2.inOut' }, '>');
      st.notesShift = want;
    }
  }
  /** Дәптердегі «назар жолағы» көрсетілген жолдарға жылжиды */
  function focusOn(tl, els, o) {
    var top = Infinity, bot = -Infinity;
    arr(els).forEach(function (e) { top = Math.min(top, e.offsetTop); bot = Math.max(bot, e.offsetTop + e.offsetHeight); });
    tl.to(st.dom.R.focus, { autoAlpha: 1, y: top - 8, height: bot - top + 16, duration: 0.4, ease: 'power2.inOut' }, at(o));
    return tl;
  }
  /** Дәптерге жол «жазу»: солдан оңға қарай ашылады */
  function write(tl, els, o) {
    o = o || {};
    els = arr(els);
    ensureVisible(tl, els);
    if (o.focus !== false) focusOn(tl, o.focus || els);
    els.forEach(function (e, i) {
      tl.fromTo(e, { autoAlpha: 0, clipPath: 'inset(-40% 100% -40% -3%)' },
        { autoAlpha: 1, clipPath: 'inset(-40% -3% -40% -3%)', duration: o.dur || 0.7, ease: 'power1.inOut', immediateRender: false }, i === 0 ? at(o) : '>-0.1');
      tl.set(e, { clipPath: 'none' }, '>');
    });
    return tl;
  }
  function openCard(tl, card, o) {
    tl.fromTo(card.root, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, at(o));
    return tl;
  }
  function revealCard(tl, card, o) {
    if (card.hint) tl.to(card.hint, { autoAlpha: 0, duration: 0.2 }, at(o));
    if (card.ans) tl.fromTo(card.ans, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, '>');
    return tl;
  }
  function closeCard(tl, card, o) {
    tl.to(card.root, { autoAlpha: 0, y: 20, duration: 0.35, ease: 'power1.in' }, at(o));
    return tl;
  }
  /** Санды біртіндеп өзгерту (мысалы, таразы көрсеткіші): format(v) → мәтін */
  function count(tl, el, from, to, o) {
    o = o || {};
    var p = { v: from }, f = o.format || function (v) { return Chem.num(v, o.decimals || 0); };
    // onUpdate мәтінді textContent арқылы жазады — бастапқы күй де сондай «жалпақ» мәтін болсын (tspan-сыз)
    el.textContent = el.textContent;
    tl.fromTo(p, { v: from }, { v: to, duration: o.dur || 1.2, ease: o.ease || 'power1.inOut', immediateRender: false, onUpdate: function () { el.textContent = f(p.v); } }, at(o));
    return tl;
  }

  function makeAPI() {
    var R = st.dom.R;
    return {
      lang: st.lang, mode: st.mode, portrait: st.mode === 'portrait', C: Chem.C, V: Chem.svg, meta: st.meta, R: R,
      t: T, ui: U, rich: Chem.rich, h: h, pos: pos,
      q: function (root, k) {
        var e = root.querySelector('[data-k="' + k + '"]');
        if (!e) throw new Error('data-k="' + k + '" табылмады');
        return e;
      },
      stepN: function (n) { return Chem.fmt(U('stepN'), { n: n }); },
      ambient: function (tw) { st.ambient.push(tw); return tw; },
      hideNow: function (els) { gsap.set(els, { autoAlpha: 0 }); return els; },
      step: addStep,
      condition: function () { return R.condText; },
      given: buildGiven,
      model: measureModel,
      mlabel: mlabel,
      line: addLine,
      answer: addAnswer,
      card: makeCard,
      show: show, hide: hide, pop: pop, pulse: pulse, mark: mark, fly: fly, write: write, focus: focusOn,
      openCard: openCard, revealCard: revealCard, closeCard: closeCard, count: count
    };
  }

  /* ---------- Құру / қайта құру ---------- */
  function rebuild(target) {
    if (st.playing) { st.playing.kill(); st.playing = null; }
    if (st.master) st.master.kill();
    st.ambient.forEach(function (a) { a.kill(); });
    st.ambient = [];
    document.documentElement.lang = st.lang;
    document.title = Chem.fmt(U('exampleN'), { n: st.meta.n }) + ' · ' + stripTags(T(st.meta.title));
    if (st.mode === 'portrait') SIZES.portrait[1] = portraitHeight();
    renderStage();
    applyScale();
    st.steps = [];
    st.P = [0];
    st.notesShift = 0;
    st.master = gsap.timeline({ paused: true });
    gsap.set(st.dom.R.focus, { autoAlpha: 0, y: 0, height: 0 });
    try {
      st.def.build(makeAPI());
    } catch (err) {
      console.error(err);
      h('div', 'build-error', 'Қате: ' + String(err && err.message || err), st.dom.stage);
    }
    renderSegments();
    st.cur = Math.max(0, Math.min(target || 0, N()));
    st.master.seek(st.P[st.cur], false);
    updateUI();
    renderHelp();
    st.ready = true;
  }
  function renderSegments() {
    var segs = st.dom.segs, groups = [];
    segs.innerHTML = '';
    st.steps.forEach(function (s, i) {
      var g = groups[groups.length - 1];
      if (!g || g.id !== s.section) groups.push({ id: s.section, from: i, to: i });
      else g.to = i;
    });
    groups.forEach(function (g) {
      var el = h('button', 'seg', '<span class="seg-bar"><span class="seg-fill"></span></span><span class="seg-name">' + (U('sections')[g.id] || g.id) + '</span>', segs);
      el.type = 'button';
      el.style.flexGrow = g.to - g.from + 1;
      el.setAttribute('data-jump', g.from);
      g.el = el;
      g.fill = el.querySelector('.seg-fill');
    });
    st.groups = groups;
  }
  function updateUI() {
    var n = N(), k = st.cur;
    var curSec = k > 0 ? st.steps[k - 1].section : null;
    st.dom.count.innerHTML = (curSec ? '<span class="prog-sec">' + (U('sections')[curSec] || '') + ' · </span>' : '') +
      Chem.fmt(U('stepOf'), { a: '<b>' + k + '</b>', b: n });
    st.groups.forEach(function (g) {
      var total = g.to - g.from + 1, done = Math.max(0, Math.min(total, k - g.from));
      g.fill.style.width = (done / total * 100) + '%';
      g.el.classList.toggle('is-cur', k - 1 >= g.from && k - 1 <= g.to);
      g.el.classList.toggle('is-done', done === total);
    });
    st.dom.btn_prev.disabled = k === 0;
    st.dom.btn_replay.disabled = k === 0;
    st.dom.btn_next.disabled = k === n;
    st.dom.stage.classList.toggle('is-end', k === n);
    try { history.replaceState(null, '', '#' + k); } catch (e) { /* file:// кейбір браузерде рұқсат етпеуі мүмкін */ }
  }

  /* ---------- Қадамдарды басқару ---------- */
  function stopPlaying() {
    if (st.playing) { st.playing.kill(); st.playing = null; }
  }
  function play(from, to) {
    st.master.seek(st.P[from], false);
    st.playing = st.master.tweenFromTo(st.P[from], st.P[to], { ease: 'none', onComplete: function () { st.playing = null; } });
  }
  function next() {
    if (st.playing) { stopPlaying(); st.master.seek(st.P[st.cur], false); return; } // ойнап тұрса — бірден аяқтау
    if (st.cur >= N()) return;
    st.cur += 1;
    play(st.cur - 1, st.cur);
    updateUI();
  }
  function prev() {
    stopPlaying();
    if (st.cur === 0) { st.master.seek(0, false); return; }
    st.cur -= 1;
    st.master.seek(st.P[st.cur], false);
    updateUI();
  }
  function replay() {
    stopPlaying();
    if (st.cur === 0) return;
    play(st.cur - 1, st.cur);
  }
  function go(k) {
    stopPlaying();
    st.cur = Math.max(0, Math.min(k, N()));
    st.master.seek(st.P[st.cur], false);
    updateUI();
  }
  function setLang(l) {
    if (l !== 'kk' && l !== 'ru') return;
    st.lang = l;
    Chem.saveLang(l);
    rebuild(st.cur);
  }
  function toggleFullscreen() {
    var d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  }
  function toggleBlack(on) {
    st.black = on == null ? !st.black : on;
    document.body.classList.toggle('is-black', st.black);
  }
  function renderHelp() {
    var box = st.dom.help;
    if (!box) return;
    box.innerHTML = '<div class="help-card"><div class="help-title">' + U('helpTitle') + '</div><table>' +
      U('helpRows').map(function (r) { return '<tr><td><kbd>' + r[0] + '</kbd></td><td>' + r[1] + '</td></tr>'; }).join('') +
      '</table><button type="button" class="help-close" data-act="help">' + U('helpClose') + '</button></div>';
  }
  function toggleHelp(on) {
    st.help = on == null ? !st.help : on;
    document.body.classList.toggle('is-help', st.help);
  }

  /* ---------- Оқиғалар ---------- */
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key, c = e.code;
    if (st.help) {
      if (k === 'Escape' || c === 'KeyH' || k === '?') { toggleHelp(false); e.preventDefault(); }
      return;
    }
    if (st.black) { toggleBlack(false); e.preventDefault(); return; } // қара экраннан кез келген перне қайтарады
    var act = null;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || c === 'Space') act = next;
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') act = prev;
    else if (c === 'KeyR') act = replay;
    else if (c === 'KeyF') act = toggleFullscreen;
    else if (c === 'KeyB' || c === 'Period' || k === '.') act = function () { toggleBlack(); };
    else if (c === 'KeyH' || k === '?') act = function () { toggleHelp(); };
    else if (c === 'KeyL') act = function () { setLang(st.lang === 'kk' ? 'ru' : 'kk'); };
    else if (k === 'Home') act = function () { go(0); };
    else if (k === 'End') act = function () { go(N()); };
    if (act) { e.preventDefault(); act(); }
  }
  function onClick(e) {
    if (st.suppressClick) { st.suppressClick = false; return; }
    var t = e.target;
    if (st.help) { if (!t.closest('.help-card') || t.closest('[data-act]')) toggleHelp(false); return; }
    if (st.black) { toggleBlack(false); return; }
    var b = t.closest('[data-act],[data-lang],[data-jump]');
    if (b) {
      if (b.blur) b.blur();
      if (b.hasAttribute('data-lang')) setLang(b.getAttribute('data-lang'));
      else if (b.hasAttribute('data-jump')) go(+b.getAttribute('data-jump'));
      else ({ prev: prev, next: next, replay: replay, fs: toggleFullscreen, help: function () { toggleHelp(); } })[b.getAttribute('data-act')]();
      return;
    }
    if (t.closest('a, .hdr, .ftr')) return;
    if (!t.closest('.stage')) return;
    if (e.clientX < window.innerWidth * 0.22) prev(); else next();
  }
  function onTouchStart(e) {
    if (e.touches.length !== 1) { st.touch = null; return; }
    st.touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }
  function onTouchEnd(e) {
    var s = st.touch;
    st.touch = null;
    if (!s || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && Date.now() - s.t < 800) {
      st.suppressClick = true;
      setTimeout(function () { st.suppressClick = false; }, 400);
      if (dx < 0) next(); else prev();
    }
  }
  var resizeTimer = null;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var m = detectMode();
      if (m !== st.mode) { st.mode = m; rebuild(st.cur); return; }
      if (m === 'portrait' && Math.abs(portraitHeight() - SIZES.portrait[1]) / SIZES.portrait[1] > 0.08) { rebuild(st.cur); return; }
      applyScale();
    }, 120);
  }

  /* ---------- Тестілеу үшін: көрінетін күйдің «қолтаңбасы» ---------- */
  function signature() {
    var out = [];
    function num(s) { return String(s).replace(/-?\d+\.\d+/g, function (n) { return (+n).toFixed(1); }); }
    (function walk(el, hidden) {
      var kids = el.children;
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i], cs = getComputedStyle(c);
        var hid = hidden || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.01;
        if (c.classList && c.classList.contains('fly-layer')) continue;
        if (hid) { out.push(c.tagName + ':hidden'); }
        else {
          var tf = cs.transform === 'matrix(1, 0, 0, 1, 0, 0)' ? 'none' : cs.transform;
          var s = c.tagName + '|' + (+cs.opacity).toFixed(2) + '|' + num(tf) + '|' + cs.clipPath + '|' + cs.backgroundSize + '|' + cs.color;
          if (c instanceof SVGElement) s += '|' + ['width', 'x', 'y', 'height', 'fill', 'transform'].map(function (a) {
            var v = c.getAttribute(a);
            if (a === 'transform' && v && /^matrix\(1,0,0,1,0,0\)$/.test(v.replace(/\s/g, ''))) v = null; // бірлік матрица = түрлендіру жоқ
            return num(v);
          }).join(',');
          if (!c.children.length) s += '|' + c.textContent;
          out.push(s);
        }
        walk(c, hid);
      }
    })(st.dom.stage, false);
    return out.join('\n');
  }

  /* ---------- Іске қосу ---------- */
  function run(def) {
    st.def = def;
    st.topic = Chem.catalog.topic(def.topic);
    st.meta = Chem.catalog.example(def.topic, def.n);
    if (!st.topic || !st.meta) { document.body.textContent = 'catalog.js ішінде мысал табылмады: ' + def.topic + ' / ' + def.n; return; }
    st.lang = Chem.getLang();
    st.mode = detectMode();
    document.body.classList.add('lesson-page');
    st.dom.black = h('div', 'blackout', null, document.body);
    st.dom.help = h('div', 'help-overlay', null, document.body);
    var m = /^#(\d+)$/.exec(location.hash);
    var start = m ? +m[1] : 0;
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchend', onTouchEnd);
    window.addEventListener('resize', onResize);
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () { rebuild(start); });
  }

  window.Lesson = {
    run: run, next: next, prev: prev, replay: replay, go: go, setLang: setLang,
    count: N, cur: function () { return st.cur; },
    isPlaying: function () { return !!st.playing; },
    isReady: function () { return st.ready; },
    mode: function () { return st.mode; },
    signature: signature
  };
})();
