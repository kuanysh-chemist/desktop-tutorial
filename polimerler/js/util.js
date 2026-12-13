/* Көмекші функциялар: формулалар, SVG, дыбыс, таймер.
   Барлығы window.P аттар кеңістігінде (модульсіз, file:// арқылы ашылады). */
(function () {
  var P = window.P = window.P || {};
  P.slides = [];
  P.add = function (def) { P.slides.push(def); };

  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- Химиялық формулалар ---------- */
  // "(–CH2–CH2–)n" → (–CH<sub>2</sub>–CH<sub>2</sub>–)<sub>n</sub>
  P.chem = function (s) {
    return String(s)
      .replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>')
      .replace(/\)n(?![A-Za-zА-Яа-яӘәҒғҚқҢңӨөҰұҮүІі])/g, ')<sub>n</sub>');
  };
  P.c = function (s) { return '<span class="chem">' + P.chem(s) + '</span>'; };

  // SVG ішіндегі формула: tspan арқылы индекстер
  P.svgChem = function (s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/([A-Za-z\)\]])(\d+)/g, '$1<tspan baseline-shift="sub" font-size="70%">$2</tspan>')
      .replace(/\)n\b/g, ')<tspan baseline-shift="sub" font-size="70%">n</tspan>');
  };

  // Бензол сақинасы (inline SVG). o: 'h' — сол/оң төбелерінен байланысады (пара-жағдай),
  // 'v' — жоғарғы төбесінен байланысады (орынбасар ретінде төменге қойылады).
  P.ring = function (o, sizeEm) {
    sizeEm = sizeEm || 2.1;
    var pts, w, h, extra = '';
    if (o === 'v') {
      // үшкір төбесі жоғары/төмен; жоғарыда байланыс сызығы
      var R = 40, cx = 50, cy = 62;
      pts = [];
      for (var i = 0; i < 6; i++) { var a = Math.PI / 180 * (90 + 60 * i); pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); }
      w = 100; h = 106;
      extra = '<line x1="50" y1="0" x2="50" y2="22" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>';
      return '<svg class="ring" viewBox="0 0 ' + w + ' ' + h + '" style="height:' + (sizeEm * 1.06) + 'em;width:' + sizeEm + 'em">' + extra +
        '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="23" fill="none" stroke="currentColor" stroke-width="5"/></svg>';
    }
    var R2 = 44, cx2 = 50, cy2 = 44;
    pts = [];
    for (var j = 0; j < 6; j++) { var b = Math.PI / 180 * (60 * j); pts.push([cx2 + R2 * Math.cos(b), cy2 - R2 * Math.sin(b)]); }
    return '<svg class="ring" viewBox="0 0 100 88" style="height:' + (sizeEm * 0.88) + 'em;width:' + sizeEm + 'em">' +
      '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="44" r="25" fill="none" stroke="currentColor" stroke-width="5"/></svg>';
  };

  /* Құрылымдық (екі-үш қабатты) формула.
     tokens: жол — қарапайым мәтін; {m:'C', u:'CH3', d:'CH3'} — жоғары/төмен орынбасарлар;
     {ring:'h'} — тізбектегі бензол сақинасы; {m:'CH', d:{ring:'v'}} — төменгі орынбасар-сақина;
     {cls:'..', ...} — бөлікке класс (анимация үшін). */
  P.fx = function (tokens, opts) {
    opts = opts || {};
    var hasU = tokens.some(function (t) { return t && typeof t === 'object' && t.u; });
    var hasD = tokens.some(function (t) { return t && typeof t === 'object' && t.d; });
    var rows = [];
    if (hasU) rows.push('1.1em', '.55em');
    rows.push('1.2em');
    if (hasD) rows.push('.55em', 'auto');
    var html = '<span class="fx' + (opts.cls ? ' ' + opts.cls : '') + '"' + (opts.style ? ' style="' + opts.style + '"' : '') + '>';
    tokens.forEach(function (t) {
      if (t == null) return;
      if (typeof t === 'string') t = { m: t };
      var cell = function (v) {
        if (!v) return '';
        if (typeof v === 'object' && v.ring) return P.ring(v.ring, v.size);
        if (typeof v === 'object' && v.html) return v.html;
        return P.chem(v);
      };
      var mid = t.ring ? P.ring(t.ring, t.size) : cell(t.m);
      var dRing = t.d && typeof t.d === 'object' && t.d.ring;
      html += '<span class="col' + (t.cls ? ' ' + t.cls : '') + '" style="grid-template-rows:' + rows.join(' ') + '">';
      // u/d мазмұны бағанның енін өзгертпейді (ov: ені 0, ортаға қатысты шығып тұрады)
      if (hasU) html += '<span class="u"><span class="ov"><span>' + cell(t.u) + '</span></span></span><span class="vb' + (t.u ? ' on' : '') + '"></span>';
      html += '<span class="m"><span>' + mid + '</span></span>';
      if (hasD) {
        if (dRing) {
          // сақина-орынбасардың байланыс сызығы сақинаның өз суретінде, сондықтан vb бос қалады
          html += '<span class="vb"></span><span class="d" style="margin-top:-.55em"><span class="ov"><span>' + P.ring('v', t.d.size || 1.9) + '</span></span></span>';
        } else {
          html += '<span class="vb' + (t.d ? ' on' : '') + '"></span><span class="d"><span class="ov"><span>' + cell(t.d) + '</span></span></span>';
        }
      }
      html += '</span>';
    });
    return html + '</span>';
  };

  /* ---------- DOM/SVG ---------- */
  P.$ = function (root, sel) { return root.querySelector(sel); };
  P.$$ = function (root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
  P.svgEl = function (tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  /* Элементтің сахна координаталарындағы орны (масштабты ескереді) */
  P.box = function (root, el) {
    var sc = document.getElementById('stage').getBoundingClientRect().width / 1600;
    var rb = root.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: (b.left - rb.left) / sc, y: (b.top - rb.top) / sc, w: b.width / sc, h: b.height / sc };
  };

  /* Моншақ (мономер) — SVG тобы ретінде */
  P.bead = function (x, y, r, color, label) {
    return '<g class="bead" transform="translate(' + x + ',' + y + ')">' +
      '<circle r="' + r + '" fill="' + color + '"/>' +
      '<circle r="' + (r * 0.42) + '" cx="' + (-r * 0.3) + '" cy="' + (-r * 0.32) + '" fill="#fff" opacity=".35"/>' +
      (label ? '<text y="' + (r * 0.36) + '" text-anchor="middle" font-size="' + (r * 0.95) + '" font-weight="900" fill="#fff">' + label + '</text>' : '') +
      '</g>';
  };

  /* ---------- Дыбыс (WebAudio, файлсыз) ---------- */
  var actx = null;
  P.muted = false;
  try { P.muted = localStorage.getItem('poly-muted') === '1'; } catch (e) {}
  P.beep = function (kind) {
    if (P.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var seq = kind === 'end' ? [[880, 0, .16], [660, .2, .16], [880, .4, .3]] : [[1046, 0, .12]];
      seq.forEach(function (s) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = s[0];
        var t0 = actx.currentTime + s[1];
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + s[2]);
        o.connect(g); g.connect(actx.destination);
        o.start(t0); o.stop(t0 + s[2] + 0.05);
      });
    } catch (e) {}
  };

  P.fmt = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  };

  /* ---------- Кері санақ таймері ----------
     opts: {seconds, key (localStorage), size, onEnd, small} */
  P.Timer = function (container, opts) {
    var self = this;
    var saved = null;
    try { saved = opts.key ? parseInt(localStorage.getItem('poly-timer-' + opts.key), 10) : null; } catch (e) {}
    this.total = saved > 0 ? saved : opts.seconds;
    this.left = this.total;
    this.running = false;
    this.done = false;
    this.opts = opts;
    var size = opts.size || 340;
    var r = size / 2 - 18, C = 2 * Math.PI * r;
    this.C = C;
    var el = document.createElement('div');
    el.className = 'timer';
    el.innerHTML =
      '<div class="dial" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="#fff" stroke="#e6eaf2" stroke-width="22"/>' +
      '<circle class="arc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (opts.color || '#1f9d8b') + '" stroke-width="22" stroke-linecap="round" ' +
      'stroke-dasharray="' + C + '" stroke-dashoffset="0" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>' +
      '<div class="num" style="font-size:' + Math.round(size * 0.28) + 'px"></div></div>' +
      (opts.small ? '' :
        '<div class="ctl"><button data-a="-">−15 с</button><button class="go" data-a="go">▶ Бастау</button><button data-a="+">+15 с</button></div>' +
        '<div class="hint">T — бастау/тоқтату · ↑/↓ — уақытты өзгерту</div>');
    container.appendChild(el);
    this.el = el;
    this.arc = el.querySelector('.arc');
    this.num = el.querySelector('.num');
    this.go = el.querySelector('.go');
    P.$$(el, 'button').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation(); b.blur();
        var a = b.getAttribute('data-a');
        if (a === 'go') self.toggle(); else self.add(a === '+' ? 15 : -15);
      });
    });
    this.draw();
  };
  P.Timer.prototype.draw = function () {
    this.num.textContent = P.fmt(this.left);
    var frac = this.total > 0 ? this.left / this.total : 0;
    this.arc.setAttribute('stroke-dashoffset', String(this.C * (1 - frac)));
    this.el.classList.toggle('done', this.done);
    if (this.go) this.go.textContent = this.running ? '❚❚ Тоқтату' : (this.done ? '↺ Қайта' : '▶ Бастау');
    if (this.left <= 10 && this.running) this.arc.setAttribute('stroke', '#e63946');
    else this.arc.setAttribute('stroke', this.opts.color || '#1f9d8b');
  };
  P.Timer.prototype.start = function () {
    var self = this;
    if (this.running) return;
    if (this.done || this.left <= 0) { this.left = this.total; this.done = false; }
    this.running = true;
    this.t0 = performance.now();
    this.left0 = this.left;
    clearInterval(this.iv);
    this.iv = setInterval(function () { self.tick(); }, 100);
    this.draw();
  };
  P.Timer.prototype.tick = function () {
    var el = (performance.now() - this.t0) / 1000;
    this.left = Math.max(0, this.left0 - el);
    if (this.left <= 0) {
      this.left = 0; this.running = false; this.done = true;
      clearInterval(this.iv);
      this.draw();
      P.beep('end');
      if (this.opts.onEnd) this.opts.onEnd();
      return;
    }
    this.draw();
  };
  P.Timer.prototype.pause = function () {
    if (!this.running) return;
    this.tick();
    this.running = false;
    clearInterval(this.iv);
    this.draw();
  };
  P.Timer.prototype.reset = function () {
    clearInterval(this.iv); this.running = false; this.done = false; this.left = this.total; this.draw();
  };
  P.Timer.prototype.toggle = function () { if (this.running) this.pause(); else this.start(); };
  P.Timer.prototype.add = function (d) {
    var nt = Math.max(15, this.total + d);
    var diff = nt - this.total;
    this.total = nt;
    if (this.running) { this.left0 += diff; this.tick(); }
    else { this.left = Math.max(0, Math.min(nt, this.done ? nt : this.left + diff)); this.done = false; }
    try { if (this.opts.key) localStorage.setItem('poly-timer-' + this.opts.key, String(this.total)); } catch (e) {}
    this.draw();
  };
  P.Timer.prototype.destroy = function () { clearInterval(this.iv); this.running = false; };
})();
