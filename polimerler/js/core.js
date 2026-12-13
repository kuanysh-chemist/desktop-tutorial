/* Слайд қозғалтқышы: қадамдар (алға/артқа), пернелер, HUD, мұғалім панелі, таймерлер.
   Слайд анықтамасы (P.add):
   { id, block, title, type: 'content'|'question'|'fact'|'worksheet'|'check'|'blitz',
     task (жұмыс парағы тапсырмасының нөмірі), optional, time (жоспар, секунд), notes, answer,
     html: string | function(S), init(root,S), steps: [function(tl, root, S, o)], enter(root,S,step) }
   Әр қадам GSAP timeline-ға ғана жазылады, сондықтан артқа жүргенде слайд
   қайта салынып, алдыңғы қадамдар бірден (progress(1)) қолданылады. */
(function () {
  var P = window.P;
  var D = P.deck = {};
  var idx = 0, step = 0, root = null, S = null, curTl = null;
  var skipOptional = false;
  var stage, slidesEl, hud, notesEl, progEl;
  var lessonStart = null, lessonPausedAt = null, slideEnteredAt = performance.now();

  try {
    skipOptional = localStorage.getItem('poly-skipopt') === '1';
    var ls = sessionStorage.getItem('poly-lesson-start');
    if (ls) lessonStart = parseFloat(ls);
  } catch (e) {}

  /* ---------- Масштабтау ---------- */
  function fit() {
    var s = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }

  /* ---------- Слайд күйі (S) ---------- */
  function makeState() {
    var st = {
      loops: [], timers: [], timeouts: [],
      loop: function (tw) { st.loops.push(tw); return tw; },
      timer: function (container, opts) { var t = new P.Timer(container, opts); st.timers.push(t); st.activeTimer = t; return t; },
      later: function (fn, ms) { var h = setTimeout(fn, ms); st.timeouts.push(h); return h; },
      cleanup: function () {
        st.loops.forEach(function (t) { t.kill(); });
        st.timers.forEach(function (t) { t.destroy(); });
        st.timeouts.forEach(function (h) { clearTimeout(h); });
        st.loops = []; st.timers = []; st.timeouts = [];
      }
    };
    return st;
  }

  var BADGE = {
    question: ['q', '❓ Сұрақ'],
    fact: ['f', '💡 Білесің бе?'],
    worksheet: ['w', '📝 Жұмыс парағы'],
    check: ['c', '✔ Өзіңді тексер'],
    blitz: ['b', '⚡ Блиц']
  };

  function build(i, k, animateEntry) {
    if (curTl) { curTl.kill(); curTl = null; }
    if (S) S.cleanup();
    slidesEl.innerHTML = '';
    var def = P.slides[i];
    S = makeState();
    root = document.createElement('section');
    root.className = 'slide ' + (def.type || 'content');
    var html = typeof def.html === 'function' ? def.html(S) : (def.html || '');
    var head = '';
    var b = BADGE[def.type];
    if (b) {
      var label = b[1];
      if (def.type === 'worksheet') label = '📝 Жұмыс парағы — ' + def.task + '-тапсырма';
      if (def.type === 'check') label = '✔ Тексер: ' + def.task + '-тапсырма';
      head += '<div class="badge ' + b[0] + '">' + label + '</div>';
      root.classList.add('has-badge');
    }
    if (def.title) head += '<h1>' + def.title + '</h1>';
    root.innerHTML = head + html;
    slidesEl.appendChild(root);
    if (def.init) def.init(root, S);
    var steps = def.steps || [];
    for (var j = 0; j < k && j < steps.length; j++) {
      var tl = gsap.timeline({ paused: true });
      steps[j](tl, root, S, { instant: true });
      tl.progress(1);
      tl.kill();
    }
    idx = i; step = Math.min(k, steps.length);
    if (def.enter) def.enter(root, S, step);
    if (animateEntry) gsap.fromTo(root, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
    slideEnteredAt = performance.now();
    try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) { location.hash = String(i + 1); }
    updateHud();
    updateNotes();
  }

  function nextIndex(i) {
    var j = i + 1;
    while (j < P.slides.length && skipOptional && P.slides[j].optional) j++;
    return j < P.slides.length ? j : -1;
  }
  function prevIndex(i) {
    var j = i - 1;
    while (j >= 0 && skipOptional && P.slides[j].optional) j--;
    return j;
  }

  D.next = function () {
    if (lessonStart === null && idx === 0) startLesson();
    var def = P.slides[idx];
    var steps = def.steps || [];
    if (curTl && curTl.isActive()) curTl.progress(1);
    if (step < steps.length) {
      curTl = gsap.timeline();
      steps[step](curTl, root, S, { instant: false });
      step++;
      updateHud(); updateNotes();
      return;
    }
    var n = nextIndex(idx);
    if (n >= 0) build(n, 0, true);
  };
  D.prev = function () {
    if (step > 0) { build(idx, step - 1, false); return; }
    var p = prevIndex(idx);
    if (p >= 0) build(p, (P.slides[p].steps || []).length, true);
  };
  D.go = function (i) { if (i >= 0 && i < P.slides.length) build(i, 0, true); };
  D.state = function () { return { idx: idx, step: step, steps: (P.slides[idx].steps || []).length, total: P.slides.length }; };
  D.S = function () { return S; };
  D.root = function () { return root; };

  /* ---------- Сабақ уақыты ---------- */
  function startLesson() {
    lessonStart = Date.now();
    try { sessionStorage.setItem('poly-lesson-start', String(lessonStart)); } catch (e) {}
  }
  function lessonElapsed() {
    if (lessonStart === null) return 0;
    var now = lessonPausedAt !== null ? lessonPausedAt : Date.now();
    return (now - lessonStart) / 1000;
  }
  function toggleLessonClock() {
    if (lessonStart === null) { startLesson(); return; }
    if (lessonPausedAt === null) lessonPausedAt = Date.now();
    else { lessonStart += Date.now() - lessonPausedAt; lessonPausedAt = null; try { sessionStorage.setItem('poly-lesson-start', String(lessonStart)); } catch (e) {} }
  }
  D.resetLesson = function () {
    lessonStart = null; lessonPausedAt = null;
    try { sessionStorage.removeItem('poly-lesson-start'); } catch (e) {}
  };

  /* ---------- HUD ---------- */
  function updateHud() {
    var def = P.slides[idx];
    hud.querySelector('.blk').textContent = def.block || '';
    hud.querySelector('.dot').style.background = (P.blockColors && P.blockColors[def.block]) || '#2f6fed';
    var c = hud.querySelector('.clk');
    c.textContent = '⏱ ' + P.fmt(lessonElapsed());
    c.classList.toggle('paused', lessonPausedAt !== null);
    hud.classList.toggle('muted', P.muted);
    progEl.style.width = ((idx + 1) / P.slides.length * 100) + '%';
  }

  function planBefore(i) {
    var s = 0;
    for (var j = 0; j < i; j++) if (!P.slides[j].optional) s += P.slides[j].time || 0;
    return s;
  }

  function updateNotes() {
    if (!notesEl.classList.contains('on')) return;
    var def = P.slides[idx];
    var steps = (def.steps || []).length;
    var onSlide = (performance.now() - slideEnteredAt) / 1000;
    var nx = nextIndex(idx);
    var meta = '<span>Слайд ' + (idx + 1) + ' / ' + P.slides.length + '</span>' +
      '<span>Қадам ' + step + ' / ' + steps + '</span>' +
      '<span>Жоспар: ' + P.fmt(def.time || 0) + '</span>' +
      '<span>Осы слайдта: ' + P.fmt(onSlide) + '</span>' +
      '<span>Сабақ: ' + P.fmt(lessonElapsed()) + ' (жоспар бойынша осы слайдқа дейін ' + P.fmt(planBefore(idx)) + ')</span>' +
      (def.optional ? '<span class="opt">ⓠ ҚОСЫМША — уақыт жетпесе өткізіп жібер</span>' : '') +
      '<span>Қосымшаларды өткізу (S): ' + (skipOptional ? 'ҚОСУЛЫ' : 'өшірулі') + '</span>';
    notesEl.innerHTML = '<div class="meta">' + meta + '</div><div>' + (def.notes || '') + '</div>' +
      (def.answer ? '<div class="ans"><b>Жауап:</b> ' + def.answer + '</div>' : '') +
      (nx >= 0 ? '<div class="nx">Келесі: ' + (nx + 1) + '. ' + (P.slides[nx].name || P.slides[nx].title || P.slides[nx].id).replace(/<[^>]+>/g, '') +
        (P.slides[nx].optional ? ' (ⓠ қосымша)' : '') + '</div>' : '<div class="nx">Соңғы слайд</div>');
  }

  /* ---------- Пернелер ---------- */
  var jumpBuf = '', jumpTimer = null;
  function showJump() {
    var j = document.getElementById('jump');
    j.textContent = '→ ' + jumpBuf;
    j.classList.toggle('on', !!jumpBuf);
  }
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 3500);
  }

  /* ---------- Толық экран ---------- */
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function toggleFull() {
    var de = document.documentElement;
    if (!isFull()) {
      var fail = function () { toast('Толық экран мұнда ашылмады: F11 пернесін басыңыз'); };
      var fn = de.requestFullscreen || de.webkitRequestFullscreen;
      if (!fn) { fail(); return; }
      try { var r = fn.call(de); if (r && r.catch) r.catch(fail); } catch (er) { fail(); }
    } else {
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      try { var r2 = ex && ex.call(document); if (r2 && r2.catch) r2.catch(function () {}); } catch (er) {}
    }
  }
  function onFsChange() { document.documentElement.classList.toggle('fs', isFull()); }

  /* ---------- Тінтуір: слайдты басу = келесі қадам ---------- */
  function onClick(e) {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (e.target.closest && e.target.closest('button, a, input, select, textarea, label, #notes')) return;
    var help = document.getElementById('help');
    if (help.classList.contains('on')) { help.classList.remove('on'); return; }
    var black = document.getElementById('black');
    if (black.classList.contains('on')) { black.classList.remove('on'); return; }
    var sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    D.next();
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    var helpOn = document.getElementById('help').classList.contains('on');
    if (helpOn && k !== 'h' && k !== 'H' && k !== '?' && k !== 'Escape') return;
    if (/^[0-9]$/.test(k)) {
      jumpBuf += k; showJump();
      clearTimeout(jumpTimer); jumpTimer = setTimeout(function () { jumpBuf = ''; showJump(); }, 2500);
      e.preventDefault(); return;
    }
    if (k === 'Enter' && jumpBuf) {
      D.go(parseInt(jumpBuf, 10) - 1); jumpBuf = ''; showJump(); e.preventDefault(); return;
    }
    var black = document.getElementById('black');
    if (black.classList.contains('on') && k !== 'b' && k !== 'B' && k !== '.' && k !== 'и' && k !== 'И') {
      black.classList.remove('on');
      if (k === 'ArrowRight' || k === 'ArrowLeft' || k === ' ' || k === 'PageDown' || k === 'PageUp') { e.preventDefault(); return; }
    }
    switch (k) {
      case 'ArrowRight': case ' ': case 'PageDown': case 'Spacebar':
        D.next(); e.preventDefault(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace':
        D.prev(); e.preventDefault(); break;
      case 'Home': D.go(0); e.preventDefault(); break;
      case 'End': D.go(P.slides.length - 1); e.preventDefault(); break;
      case 'f': case 'F': case 'а': case 'А': case 'F5':
        toggleFull(); e.preventDefault(); break;
      case 'n': case 'N': case 'т': case 'Т':
        notesEl.classList.toggle('on'); updateNotes(); e.preventDefault(); break;
      case 't': case 'T': case 'е': case 'Е':
        if (S && S.activeTimer) S.activeTimer.toggle(); else toggleLessonClock();
        updateHud(); e.preventDefault(); break;
      case 'm': case 'M': case 'ь': case 'Ь':
        P.muted = !P.muted;
        try { localStorage.setItem('poly-muted', P.muted ? '1' : '0'); } catch (er) {}
        updateHud(); e.preventDefault(); break;
      case 'ArrowUp': case '+': case '=':
        if (S && S.activeTimer) { S.activeTimer.add(15); e.preventDefault(); } break;
      case 'ArrowDown': case '-': case '_':
        if (S && S.activeTimer) { S.activeTimer.add(-15); e.preventDefault(); } break;
      case 'b': case 'B': case '.': case 'и': case 'И':
        black.classList.toggle('on'); e.preventDefault(); break;
      case 's': case 'S': case 'ы': case 'Ы':
        skipOptional = !skipOptional;
        try { localStorage.setItem('poly-skipopt', skipOptional ? '1' : '0'); } catch (er) {}
        if (!notesEl.classList.contains('on')) notesEl.classList.add('on');
        updateNotes(); e.preventDefault(); break;
      case 'h': case 'H': case '?': case 'р': case 'Р':
        document.getElementById('help').classList.toggle('on'); e.preventDefault(); break;
      case 'Escape':
        document.getElementById('help').classList.remove('on'); break;
      case 'r': case 'R': case 'к': case 'К':
        if (e.shiftKey) { D.resetLesson(); updateHud(); e.preventDefault(); }
        break;
    }
  }

  D.init = function () {
    stage = document.getElementById('stage');
    slidesEl = document.getElementById('slides');
    hud = document.getElementById('hud');
    notesEl = document.getElementById('notes');
    progEl = document.querySelector('#prog .bar');
    fit();
    window.addEventListener('resize', fit);
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    /* Батырманы басқан соң фокусты алып тастаймыз: әйтпесе Space оны қайта басады */
    document.getElementById('bNext').addEventListener('click', function (e) { e.stopPropagation(); this.blur(); D.next(); });
    document.getElementById('bPrev').addEventListener('click', function (e) { e.stopPropagation(); this.blur(); D.prev(); });
    document.getElementById('bFull').addEventListener('click', function (e) { e.stopPropagation(); this.blur(); toggleFull(); });
    setInterval(function () { updateHud(); updateNotes(); }, 1000);
    var h = parseInt((location.hash || '').replace('#', ''), 10);
    build(h > 0 && h <= P.slides.length ? h - 1 : 0, 0, false);
  };
})();
