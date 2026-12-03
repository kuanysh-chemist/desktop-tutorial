(() => {
'use strict';

/* ================= Көмекші функциялар ================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const pad2 = n => String(n).padStart(2, '0');
const fmtTime = sec => { sec = Math.max(0, Math.ceil(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); };
const rand = (a, b) => a + Math.random() * (b - a);
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

const ROUND_COLORS = ['#FFE07A', '#BDF0DF', '#FFCBE1', '#CFDDFF'];
const NR = ROUND_COLORS.length;
const RIDX = Array.from({ length: NR }, (_, i) => i);
const VIEWS = ['game', 'guide', 'rules', 'cards', 'reference', 'summary'];
const VIEW_ICONS = { game: 'gamepad', guide: 'guide', rules: 'book', cards: 'cards', reference: 'flask', summary: 'trophy' };
const STORE_KEY = 'chem-bingo-v1';
const DEFAULTS = {
  think: [5, 25, 5, 10], duration: [6, 9, 5, 6], win: ['lines', 'lines', 'corners', 'lines'], table: [false, true, false, false],
  autoReveal: true, showCalled: false, ptHighlight: true
};

const freshRound = () => ({ drawn: [], revealed: true, winners: [], penalties: [], timer: { left: null, running: false } });

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.rounds) || !s.rounds.length || s.rounds.length > NR) return null;
    while (s.rounds.length < NR) s.rounds.push(freshRound());   /* ескі (3 раундтық) сақталым */
    s.settings = Object.assign(clone(DEFAULTS), s.settings || {});
    ['think', 'duration', 'win', 'table'].forEach(k => {
      const v = Array.isArray(s.settings[k]) ? s.settings[k].slice(0, NR) : [];
      while (v.length < NR) v.push(DEFAULTS[k][v.length]);
      s.settings[k] = v;
    });
    if (!(s.round >= 0 && s.round < NR)) s.round = 0;
    /* 4-раундтың алғашқы нұсқасының әдепкі баптауларын жаңасына ауыстыру */
    if (!s.v) { if (s.settings.think[3] === 20) s.settings.think[3] = DEFAULTS.think[3]; if (s.settings.table[3] === true) s.settings.table[3] = DEFAULTS.table[3]; }
    s.v = 2;
    s.rounds.forEach(r => { r.timer = r.timer || { left: null, running: false }; r.timer.running = false; r.penalties = r.penalties || []; r.winners = r.winners || []; });
    return s;
  } catch (e) { return null; }
}
let state = load() || { v: 2, lang: 'kz', sound: true, round: 0, rounds: RIDX.map(freshRound), settings: clone(DEFAULTS) };
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* сақтау мүмкін емес */ } }, 120);
}

const t = () => I18N[state.lang];
const nm = e => (state.lang === 'kz' ? e.kz : e.ru);
const fact = e => (state.lang === 'kz' ? e.fkz : e.fru);
const cur = () => state.rounds[state.round];
const catColor = cat => CATS[cat].color;
const isStar = e => e.read.toLowerCase() !== nm(e).toLowerCase();
const calledList = (ri = state.round) => { const R = state.rounds[ri]; return R.revealed ? R.drawn.slice() : R.drawn.slice(0, -1); };

/* ================= Дыбыстар (WebAudio, файлсыз) ================= */
const sfx = (() => {
  let ac = null, master = null, noiseBuf = null;
  function ctx() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, t0, dur, type = 'sine', vol = 0.2, f2 = null, filt = null) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = o;
    if (filt) { const bq = ac.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.value = filt; o.connect(bq); node = bq; }
    node.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(t0, dur, vol, freq, q = 1.2, type = 'bandpass') {
    const src = ac.createBufferSource(), bq = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; bq.type = type; bq.frequency.value = freq; bq.Q.value = q;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bq); bq.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.02);
  }
  const lib = {
    rattle(ms) {
      const n0 = ac.currentTime, count = Math.floor(ms / 38);
      for (let i = 0; i < count; i++) {
        const tt = n0 + i * 0.038 + Math.random() * 0.02;
        const k = Math.sin(Math.PI * i / count);
        noise(tt, 0.035, 0.05 + 0.12 * k, 2200 + Math.random() * 2600, 4);
        if (Math.random() < .35) tone(rand(900, 1700), tt, 0.04, 'triangle', 0.03 + 0.04 * k);
      }
      noise(n0, ms / 1000, 0.05, 500, 0.6, 'lowpass');
    },
    pop() { const n = ac.currentTime; tone(260, n, 0.16, 'sine', 0.3, 900); noise(n, 0.08, 0.15, 1500, 1); },
    land() { const n = ac.currentTime; tone(520, n, 0.12, 'triangle', 0.22, 780); tone(780, n + 0.06, 0.16, 'triangle', 0.16, 1040); },
    tick() { tone(1250, ac.currentTime, 0.05, 'square', 0.05); },
    reveal() { const n = ac.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, n + i * 0.075, 0.32, 'triangle', 0.17)); },
    fanfare() {
      const n = ac.currentTime;
      const seq = [[523, 0, .14], [523, .15, .14], [523, .3, .14], [659, .45, .3], [587, .78, .14], [659, .93, .14], [784, 1.08, .7]];
      seq.forEach(([f, d, l]) => { tone(f, n + d, l, 'sawtooth', 0.12, null, 2400); tone(f * 2, n + d, l, 'triangle', 0.05); });
      [523, 659, 784].forEach(f => tone(f, n + 1.08, 0.9, 'triangle', 0.08));
    },
    wrong() { const n = ac.currentTime; tone(330, n, 0.22, 'square', 0.1, 240, 1400); tone(240, n + 0.24, 0.42, 'square', 0.1, 150, 1200); },
    timeUp() { const n = ac.currentTime; tone(880, n, 0.13, 'square', 0.08, null, 3000); tone(880, n + 0.2, 0.13, 'square', 0.08, null, 3000); tone(1175, n + 0.4, 0.3, 'square', 0.08, null, 3000); },
    click() { tone(660, ac.currentTime, 0.04, 'triangle', 0.08); },
    stamp() { const n = ac.currentTime; tone(150, n, 0.1, 'sine', 0.25, 70); noise(n, 0.05, 0.12, 900, 1); }
  };
  return {
    play(name, ...args) { if (!state.sound) return; try { if (ctx()) lib[name](...args); } catch (e) { /* дыбыс қолжетімсіз */ } },
    unlock() { try { ctx(); } catch (e) { /* */ } }
  };
})();

/* ================= Конфетти ================= */
const confetti = (() => {
  const cv = $('#confetti'), cx = cv.getContext('2d');
  const COLORS = ['#FFC83D', '#FF6B5B', '#2BC9A8', '#7C5CFF', '#FF7EB6', '#86BDFF'];
  let parts = [], raf = 0;
  function resize() { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  function burst(n = 170) {
    if (reduceMotion) n = 40;
    resize();
    const W = innerWidth, H = innerHeight;
    for (let i = 0; i < n; i++) {
      const left = i % 2 === 0;
      parts.push({
        x: left ? -10 : W + 10, y: H * rand(.55, .9),
        vx: (left ? 1 : -1) * rand(5, 15), vy: -rand(9, 20), g: rand(.25, .4),
        w: rand(7, 13), h: rand(4, 9), rot: rand(0, 6), vr: rand(-.25, .25),
        c: COLORS[i % COLORS.length], shape: Math.random() < .25 ? 'c' : (Math.random() < .15 ? 's' : 'r'), life: 0
      });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function loop() {
    const W = innerWidth, H = innerHeight;
    cx.clearRect(0, 0, W, H);
    parts.forEach(p => {
      p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life++;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.strokeStyle = INK; cx.lineWidth = 1.5;
      if (p.shape === 'c') { cx.beginPath(); cx.arc(0, 0, p.w / 2, 0, 7); cx.fill(); cx.stroke(); }
      else if (p.shape === 's') { cx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 8; const a = i * Math.PI / 5; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); cx.fill(); cx.stroke(); }
      else { cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      cx.restore();
    });
    parts = parts.filter(p => p.y < H + 40 && p.life < 400);
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, W, H); }
  }
  return { burst };
})();

/* ================= Тост хабарламалар ================= */
function toast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' toast--' + kind : '');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ================= Бинго аппараты: шыны барабан, шарлар физикасы ================= */
const machine = (() => {
  const cv = $('#drum'), ctx = cv.getContext('2d');
  let W = 0, H = 0, R = 0, cx = 0, cy = 0, br = 10, baseY = 0;
  let balls = [], ang = 0, omega = 0, crank = 0, spinning = false, puffs = [], last = performance.now();

  function layout() {
    const rect = cv.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    const d = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width; H = rect.height;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const oldR = R;
    R = Math.max(60, Math.min(W * 0.36, H * 0.37));
    cx = W * 0.45; cy = H * 0.06 + R + 6;
    baseY = Math.min(H - 14, cy + R * 1.45);
    br = R * 0.118;
    if (oldR && oldR !== R) { const k = R / oldR; balls.forEach(b => { b.x *= k; b.y *= k; b.vx *= k; b.vy *= k; }); }
    balls.forEach(b => { b.r = br; });
    return true;
  }

  function setBalls(syms) {
    if (!R) layout();
    balls = syms.map((s, i) => {
      const a = rand(0, Math.PI * 2), rr = rand(0, R * 0.6);
      return { s, x: Math.cos(a) * rr, y: -R * 0.5 + Math.sin(a) * rr * 0.5 - (i % 5) * br * 0.4, vx: rand(-R, R), vy: rand(-R, 0), r: br, rot: rand(-0.5, 0.5), color: catColor(EL[s].cat) };
    });
  }

  function step(dt) {
    const g = R * 5.2, lim0 = R - 4, maxV = R * 6;
    for (const b of balls) {
      b.vy += g * dt;
      if (spinning) {
        if (b.y > R * 0.25) b.vy -= R * rand(30, 70) * dt;
        b.vx += rand(-1, 1) * R * 26 * dt;
      }
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > maxV) { b.vx *= maxV / sp; b.vy *= maxV / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.rot += (b.vx / b.r) * dt * 0.35;
      const lim = lim0 - b.r, d = Math.hypot(b.x, b.y);
      if (d > lim) {
        const nx = b.x / d, ny = b.y / d;
        b.x = nx * lim; b.y = ny * lim;
        const vn = b.vx * nx + b.vy * ny;
        if (vn > 0) { b.vx -= 1.65 * vn * nx; b.vy -= 1.65 * vn * ny; }
        const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, wt = omega * lim;
        b.vx += (wt - vt) * 0.12 * tx; b.vy += (wt - vt) * 0.12 * ty;
      }
      b.vx *= 0.998; b.vy *= 0.998;
    }
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 < min * min && d2 > 0.0001) {
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (min - d) / 2;
          a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rv < 0) { const imp = -1.55 * rv / 2; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; }
        }
      }
    }
  }

  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const lw = Math.max(3, R * 0.03);
    /* тіректер */
    ctx.fillStyle = '#7C5CFF'; ctx.strokeStyle = INK; ctx.lineWidth = lw;
    [[-1], [1]].forEach(([s]) => {
      ctx.beginPath();
      ctx.moveTo(cx + s * R * 0.42, cy + R * 0.78);
      ctx.lineTo(cx + s * R * 0.58, cy + R * 0.66);
      ctx.lineTo(cx + s * R * 0.98, baseY - R * 0.05);
      ctx.lineTo(cx + s * R * 0.74, baseY - R * 0.05);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    /* шар шығатын түтік */
    const tubeW = br * 2.6, tubeTop = cy + R * 0.86, tubeBot = baseY - R * 0.12;
    ctx.fillStyle = '#EAF6FF';
    roundRect(cx - tubeW / 2, tubeTop, tubeW, tubeBot - tubeTop, tubeW * 0.25); ctx.fill(); ctx.stroke();
    /* табан */
    const bw = R * 2.3, bh = Math.max(26, R * 0.3);
    ctx.fillStyle = '#FF6B5B';
    roundRect(cx - bw / 2, baseY - bh * 0.62, bw, bh, bh * 0.4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(bh * 0.5)}px Rubik, Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('B · I · N · G · O', cx, baseY - bh * 0.12);
    /* барабанның артқы жағы */
    const grd = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
    grd.addColorStop(0, 'rgba(255,255,255,.95)'); grd.addColorStop(1, 'rgba(178,222,250,.75)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    /* артқы сымдар */
    ctx.strokeStyle = 'rgba(43,31,74,.12)'; ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const ph = ang + k * Math.PI / 4; ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(Math.cos(ph)) * R, R, 0, 0, Math.PI * 2); ctx.stroke(); }
    /* шарлар */
    for (const b of balls) {
      const x = cx + b.x, y = cy + b.y;
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = b.color; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, b.r * 0.16);
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(43,31,74,.14)'; ctx.beginPath(); ctx.arc(b.r * 0.18, b.r * 0.22, b.r * 0.78, 0, Math.PI * 2); ctx.arc(0, 0, b.r, 0, Math.PI * 2, true); ctx.fill('evenodd');
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(b.rot);
      ctx.fillStyle = INK; ctx.font = `800 ${Math.round(b.r * (b.s.length > 1 ? 0.86 : 1.05))}px Rubik, Nunito, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.s, 0, b.r * 0.06);
      ctx.rotate(-b.rot);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(-b.r * 0.42, -b.r * 0.48, b.r * 0.22, b.r * 0.13, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    /* алдыңғы сымдар */
    ctx.strokeStyle = 'rgba(43,31,74,.38)'; ctx.lineWidth = Math.max(2, R * 0.016);
    for (let k = 0; k < 4; k++) {
      const ph = ang + k * Math.PI / 4, w = Math.cos(ph) * R;
      ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(w), R, 0, w > 0 ? -Math.PI / 2 : Math.PI / 2, w > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.2, 0, 0, Math.PI); ctx.stroke();
    /* шыны контур және жылтыр */
    ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = lw * 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, Math.PI * 1.08, Math.PI * 1.38); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, Math.PI * 1.45, Math.PI * 1.52); ctx.stroke();
    /* тесік */
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(cx, cy + R - 2, tubeW * 0.42, R * 0.05, 0, 0, Math.PI * 2); ctx.fill();
    /* ось және тұтқа */
    ctx.strokeStyle = INK; ctx.lineWidth = lw;
    ctx.fillStyle = '#FFC83D';
    ctx.beginPath(); ctx.arc(cx - R, cy, R * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const hx = cx + R + R * 0.02, hy = cy, armL = R * 0.34;
    const kx = hx + Math.cos(crank) * armL, ky = hy + Math.sin(crank) * armL;
    ctx.lineWidth = lw * 2.6; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.strokeStyle = '#B9C4D6'; ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = lw;
    ctx.fillStyle = '#FFC83D'; ctx.beginPath(); ctx.arc(hx, hy, R * 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF6B5B'; ctx.beginPath(); ctx.arc(kx, ky, R * 0.085, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    /* бу бұлттары */
    puffs.forEach(p => {
      p.life += 1; p.x += p.vx; p.y += p.vy; p.r *= 1.02;
      ctx.globalAlpha = Math.max(0, 1 - p.life / 36); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
    });
    puffs = puffs.filter(p => p.life < 36);
  }

  function frame(now) {
    const dt = Math.min(0.034, (now - last) / 1000); last = now;
    if (cv.offsetParent !== null) {
      if (!W) layout();
      if (spinning) omega = Math.min(9, omega + dt * 18); else omega *= Math.pow(0.12, dt);
      if (Math.abs(omega) < 0.02) omega = 0;
      ang += omega * dt; crank += omega * dt * 1.3;
      const sub = 3;
      for (let i = 0; i < sub; i++) step(dt / sub);
      draw();
    }
    requestAnimationFrame(frame);
  }

  function spin(ms) {
    spinning = true;
    return new Promise(res => setTimeout(() => { spinning = false; res(); }, ms));
  }

  function extract(sym) {
    const i = balls.findIndex(b => b.s === sym);
    if (i >= 0) balls.splice(i, 1);
    const rect = cv.getBoundingClientRect();
    const hx = cx, hy = baseY - R * 0.3;
    for (let k = 0; k < 7; k++) puffs.push({ x: hx + rand(-br, br), y: hy + rand(-br, 0), vx: rand(-1.4, 1.4), vy: rand(-1.6, -0.3), r: rand(4, 9), life: 0 });
    return { x: rect.left + hx, y: rect.top + hy, r: br };
  }

  if ('ResizeObserver' in window) new ResizeObserver(() => layout()).observe(cv);
  else window.addEventListener('resize', layout);
  requestAnimationFrame(frame);
  return { setBalls, spin, extract, layout };
})();

/* ================= Ұшып шығатын шар анимациясы ================= */
function flyBall(from, targetEl, ms) {
  return new Promise(res => {
    if (!targetEl || reduceMotion || !targetEl.getBoundingClientRect().width) { res(); return; }
    const to = targetEl.getBoundingClientRect();
    const size = Math.max(16, from.r * 2);
    const el = document.createElement('div');
    el.className = 'fly-ball';
    el.textContent = '?';
    Object.assign(el.style, { width: size + 'px', height: size + 'px', left: (from.x - size / 2) + 'px', top: (from.y - size / 2) + 'px', fontSize: (size * 0.62) + 'px' });
    document.body.appendChild(el);
    const tx = to.left + to.width / 2, ty = to.top + to.height / 2, sEnd = to.width / size;
    const c = { x: (from.x + tx) / 2, y: Math.min(from.y, ty) - Math.max(120, Math.abs(tx - from.x) * 0.35) };
    const frames = [];
    for (let i = 0; i <= 20; i++) {
      const k = i / 20, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, d = k * k;
      const x = a * from.x + b * c.x + d * tx, y = a * from.y + b * c.y + d * ty;
      frames.push({ transform: `translate(${x - from.x}px, ${y - from.y}px) scale(${1 + (sEnd - 1) * Math.pow(k, 2.2)}) rotate(${k * 600}deg)` });
    }
    const anim = el.animate(frames, { duration: ms, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'forwards' });
    anim.onfinish = () => { el.remove(); res(); };
  });
}

/* ================= Шақыру уақыты (сақина таймер) ================= */
const think = { total: 0, left: 0, running: false, last: 0, raf: 0, lastSec: -1, done: false };
function startThink() {
  think.total = Math.max(1, Number(state.settings.think[state.round]) || 5);
  think.left = think.total; think.running = true; think.done = false; think.last = performance.now(); think.lastSec = -1;
  cancelAnimationFrame(think.raf); think.raf = requestAnimationFrame(thinkLoop);
}
function stopThink() { think.running = false; cancelAnimationFrame(think.raf); }
function toggleThink() {
  if (cur().revealed || think.done) return;
  if (think.running) stopThink();
  else { think.running = true; think.last = performance.now(); think.raf = requestAnimationFrame(thinkLoop); }
  paintThink();
}
function thinkLoop(now) {
  if (!think.running) return;
  think.left -= (now - think.last) / 1000; think.last = now;
  const sec = Math.ceil(think.left);
  if (sec !== think.lastSec) { think.lastSec = sec; if (sec <= 3 && sec > 0) sfx.play('tick'); }
  if (think.left <= 0) {
    think.left = 0; think.running = false; think.done = true; paintThink();
    sfx.play('timeUp');
    if (state.settings.autoReveal) setTimeout(reveal, 350); else toast(t().timeUp, 'sun');
    return;
  }
  paintThink();
  think.raf = requestAnimationFrame(thinkLoop);
}
function paintThink() {
  const bar = $('#ringBar'), bubble = $('#timerBubble');
  if (!bar || !bubble) return;
  const C = 2 * Math.PI * 54, frac = think.total ? think.left / think.total : 0;
  bar.style.strokeDasharray = C; bar.style.strokeDashoffset = C * (1 - frac);
  bar.style.stroke = frac > 0.5 ? 'var(--mint)' : frac > 0.25 ? 'var(--sun)' : 'var(--coral)';
  bubble.textContent = Math.ceil(think.left);
  bubble.classList.toggle('is-low', think.running && think.left <= 3);
  bubble.classList.toggle('is-paused', !think.running && !think.done);
  bubble.title = think.running ? t().pause : t().start;
}

/* ================= Раунд таймері ================= */
let roundTick = performance.now();
setInterval(() => {
  const now = performance.now(), dt = (now - roundTick) / 1000; roundTick = now;
  const R = cur(), T = R.timer;
  if (T.running && T.left != null) {
    T.left -= dt;
    if (T.left <= 0) { T.left = 0; T.running = false; sfx.play('timeUp'); toast(t().roundTimeUp, 'sun'); save(); }
    if (Math.floor(T.left) % 5 === 0) save();
  }
  paintRoundTimer();
}, 250);
function roundDuration(ri = state.round) { return Math.max(1, Number(state.settings.duration[ri]) || 5) * 60; }
function paintRoundTimer() {
  const T = cur().timer, total = roundDuration(), left = T.left == null ? total : T.left;
  $('#rtmTime').textContent = fmtTime(left);
  $('#rtmFill').style.width = (100 * (1 - left / total)) + '%';
  $('#roundTimer').classList.toggle('is-low', T.running && left <= 30);
  const tg = $('#rtmToggle');
  const want = T.running ? 'pause' : 'play';
  if (tg.dataset.icon !== want) { tg.dataset.icon = want; tg.innerHTML = UI[want]; }
  tg.title = T.running ? t().pause : t().start; tg.setAttribute('aria-label', tg.title);
}
function toggleRoundTimer() {
  const T = cur().timer;
  if (T.left == null || T.left <= 0) T.left = roundDuration();
  T.running = !T.running; roundTick = performance.now(); save(); paintRoundTimer();
}
function resetRoundTimer() { const T = cur().timer; T.left = roundDuration(); T.running = false; save(); paintRoundTimer(); }

/* ================= Ойын әрекеттері ================= */
let busy = false;
const spinMs = () => (reduceMotion ? 500 : 1900);

async function spinNext() {
  if (busy) return;
  const R = cur();
  if (!R.revealed) { reveal(); return; }
  const remaining = ELEMENTS.filter(e => !R.drawn.includes(e.s));
  if (!remaining.length) { toast(t().allDrawn); return; }
  busy = true; sfx.unlock(); stopThink();
  R.penalties.forEach(p => { p.used = (p.used || 0) + 1; });
  R.penalties = R.penalties.filter(p => p.used <= 2);
  if (R.timer.left == null) R.timer.left = roundDuration();
  if (!R.timer.running && R.drawn.length === 0) { R.timer.running = true; roundTick = performance.now(); }
  renderSpinBtn(); renderStage({ spinning: true });
  sfx.play('rattle', spinMs());
  await machine.spin(spinMs());
  const pick = remaining[Math.floor(Math.random() * remaining.length)].s;
  const from = machine.extract(pick);
  sfx.play('pop');
  R.drawn.push(pick); R.revealed = false; R.guess = null; save();
  think.total = Math.max(1, Number(state.settings.think[state.round]) || 5); think.left = think.total; think.done = false;
  renderStage({ incoming: true });
  await flyBall(from, $('#ballZone'), reduceMotion ? 0 : 950);
  sfx.play('land');
  const ball = $('#mainBall');
  if (ball) { ball.style.visibility = ''; ball.classList.add('is-pop'); }
  busy = false;
  renderSpinBtn(); renderSide(); renderRoundTabs(); renderDrumCount();
  startThink(); paintThink();
}

function reveal(guess = null) {
  const R = cur();
  if (busy || R.revealed || !R.drawn.length) return;
  R.revealed = true; stopThink(); think.done = true;
  R.guess = state.round === 3 ? guess : null; save();
  sfx.play('reveal');
  if (R.guess) {
    const right = (R.guess === 'metal') === isMetal(EL[R.drawn[R.drawn.length - 1]]);
    if (right) setTimeout(() => confetti.burst(70), 500); else setTimeout(() => sfx.play('wrong'), 450);
  }
  renderStage({ revealAnim: true });
  renderSpinBtn(); renderSide(); renderRoundTabs();
}

function setRound(i) {
  if (busy || i === state.round) return;
  cur().timer.running = false;
  stopThink();
  state.round = i; save();
  machine.setBalls(ELEMENTS.map(e => e.s).filter(s => !cur().drawn.includes(s)));
  renderGame();
  if (!cur().revealed) { startThink(); paintThink(); }
}

function restartRound() {
  if (busy) return;
  stopThink();
  state.rounds[state.round] = freshRound(); save();
  machine.setBalls(ELEMENTS.map(e => e.s));
  renderGame();
  toast(t().restartRound);
}

function newGame() {
  stopThink();
  state.rounds = RIDX.map(freshRound);
  state.round = 0; save();
  machine.setBalls(ELEMENTS.map(e => e.s));
  renderGame(); renderView();
  toast(t().newGameDone);
}

/* ================= Карточканы тексеру ================= */
const ROWS = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15]];
const COLS = [[0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15]];
const DIAGS = [[0, 5, 10, 15], [3, 6, 9, 12]];
function patternsFor(mode) {
  if (mode === 'rows') return ROWS;
  if (mode === 'corners') return [[0, 3, 12, 15]];
  if (mode === 'full') return [Array.from({ length: 16 }, (_, i) => i)];
  return [...ROWS, ...COLS, ...DIAGS];
}
function checkCard(ci, called, mode) {
  const syms = CARDS[ci], set = new Set(called);
  const marked = syms.map(s => set.has(s));
  const pats = patternsFor(mode);
  const wins = pats.filter(p => p.every(i => marked[i]));
  const missing = Math.min(...pats.map(p => p.filter(i => !marked[i]).length));
  return { syms, marked, wins, missing, win: wins.length > 0 };
}

/* ================= Көрсету (render) ================= */
function renderChrome() {
  const L = t();
  document.documentElement.lang = L.htmlLang;
  document.title = state.lang === 'kz' ? 'Химиялық бинго' : 'Химическое бинго';
  $('#brandTop').textContent = L.brandTop;
  $('#tabs').innerHTML = VIEWS.map(v => `<a class="tab" role="tab" href="#${v}" data-view="${v}" aria-selected="${v === currentView}">${UI[VIEW_ICONS[v]]}<span>${esc(L.tabs[v])}</span></a>`).join('');
  $('#langKz').setAttribute('aria-pressed', state.lang === 'kz');
  $('#langRu').setAttribute('aria-pressed', state.lang === 'ru');
  const sb = $('#soundBtn');
  sb.innerHTML = state.sound ? UI.soundOn : UI.soundOff;
  sb.setAttribute('aria-pressed', state.sound); sb.title = state.sound ? L.soundOn : L.soundOff; sb.setAttribute('aria-label', sb.title);
  $('#settingsBtn').innerHTML = UI.gear; $('#settingsBtn').title = L.settings; $('#settingsBtn').setAttribute('aria-label', L.settings);
  $('#fsBtn').innerHTML = UI.expand; $('#fsBtn').title = L.fullscreen; $('#fsBtn').setAttribute('aria-label', L.fullscreen);
  $('#machineTitle').textContent = L.machineTitle;
  $('#bingoSub').textContent = L.bingoSub;
  $('#rtmLabel').textContent = L.roundTime;
  $('#rtmReset').innerHTML = UI.reset; $('#rtmReset').title = L.resetTimer; $('#rtmReset').setAttribute('aria-label', L.resetTimer);
}

function renderRoundTabs() {
  const L = t();
  $('#roundTabs').innerHTML = RIDX.map(i => {
    return `<button type="button" class="round-tab" role="tab" data-round="${i}" aria-selected="${i === state.round}" style="--rc:${ROUND_COLORS[i]}">
      <span class="rt-num">${i + 1}</span>
      <span class="rt-text"><span class="rt-label">${esc(L.roundN(i + 1))}${i === 2 ? `<span class="rt-bolt" title="${esc(L.r3Tag)}">${UI.bolt}</span>` : ''}<span class="rt-count">${calledList(i).length}/30</span></span><span class="rt-name">${esc(L.rNames[i])}</span></span>
    </button>`;
  }).join('');
  const open = state.settings.table[state.round];
  const tb = $('#tableBtn');
  tb.classList.toggle('is-open', !!open);
  tb.innerHTML = `${UI.table}<span><span class="tb-state">${esc(open ? L.tableOpen : L.tableClosed)}</span><br><span class="tb-name">${esc(L.tableBtn)}</span></span>`;
}

function renderDrumCount() {
  const left = 30 - cur().drawn.length;
  $('#drumCount').textContent = t().inDrum(left);
}

function renderSpinBtn() {
  const L = t(), R = cur(), btn = $('#spinBtn');
  const left = 30 - R.drawn.length;
  btn.classList.toggle('is-spinning', busy);
  if (busy) { btn.disabled = true; btn.innerHTML = `${UI.spin}<span>${esc(L.spinning)}</span>`; return; }
  if (!R.revealed) { btn.disabled = true; btn.innerHTML = `<span>${esc(L.revealFirst)}</span>`; return; }
  if (!left) { btn.disabled = true; btn.innerHTML = `<span>${esc(L.allDrawn)}</span>`; return; }
  btn.disabled = false;
  btn.innerHTML = `${UI.spin}<span>${esc(L.spin)}</span>`;
}

const propText = e => PROPS[e.s][state.lang === 'kz' ? 0 : 1];
function questionFor(e, ri) {
  if (ri === 0) return nm(e);
  if (ri === 1) return atomQuestion(e, state.lang);
  if (ri === 3) return `${nm(e)} (${e.s}) — ${t().qLabel[3]}`;
  return e.read;
}
function choiceRow(e, revealed, guess) {
  const L = t(), right = isMetal(e) ? 'metal' : 'nonmetal';
  const btn = (k, key) => {
    let st = '';
    if (revealed) st = k === right ? 'is-right' : (k === guess ? 'is-wrong' : 'is-off');
    const mark = revealed && k === right ? UI.check : (revealed && k === guess ? UI.close : `<span class="kbd">${key}</span>`);
    return `<button type="button" class="mn-choice mn-choice--${k} ${st}" data-guess="${k}" ${revealed ? 'disabled' : ''}>${mark}<span>${esc(k === 'metal' ? L.metal : L.nonmetal)}</span></button>`;
  };
  const verdict = revealed && guess ? `<span class="mn-verdict ${guess === right ? 'ok' : 'bad'}">${esc(guess === right ? L.guessRight : L.guessWrong)}</span>` : '';
  return `<div class="mn-choices">${btn('metal', 'M')}<span class="mn-or">${esc(L.or)}</span>${btn('nonmetal', 'N')}</div>${verdict}`;
}
const typeChip = (e, cls = '') => `<span class="chip chip--type ${isMetal(e) ? 'is-metal' : 'is-nonmetal'} ${cls}">${esc(isMetal(e) ? t().metal : t().nonmetal)}</span>`;

function answerChips(e, ri) {
  const L = t();
  if (ri === 3) {
    return typeChip(e, 'is-stamp') + `<span class="chip">${esc(L.periodN(e.p))} · ${esc(L.groupN(e.g, e.sub))}</span>` +
      (e.cat === 'metalloid' ? `<span class="chip chip--note">${esc(L.metalloidNote)}</span>` : '');
  }
  if (ri === 1) {
    if (e.n == null) return `<span class="chip chip--calc">p⁺ = ${e.z}</span><span class="chip chip--calc">e⁻ = ${e.z}</span><span class="chip">${esc(L.nonIntShort)}</span>`;
    return `<span class="chip chip--calc">p⁺ = ${e.z}</span><span class="chip chip--calc">n⁰ = ${e.n}</span><span class="chip chip--calc">A = ${e.a}</span>`;
  }
  const star = isStar(e);
  return `<span class="chip ${star ? 'chip--star' : ''}">${star ? UI.star : ''}${esc(L.reading)}: «${esc(e.read)}»</span>` +
    (ri === 2 && star ? `<span class="chip">${esc(L.starNote)}</span>` : `<span class="chip">Z = ${e.z}</span>`);
}

function renderStage(opts = {}) {
  const L = t(), R = cur(), ri = state.round, stage = $('#stage');
  stage.style.setProperty('--rc', ROUND_COLORS[ri]);
  stage.classList.toggle('is-r4', ri === 3);
  const n = R.drawn.length;
  const head = `<div class="stage-head">${n ? `<span class="call-badge">${esc(L.callN(n))}</span>` : ''}<span class="mode-chip">${esc(L.roundN(ri + 1))} · ${esc(L.rNames[ri])}</span></div>`;

  if (opts.spinning || !n) {
    const mood = opts.spinning ? 'wow' : 'happy';
    const allDone = n >= 30;
    stage.innerHTML = head + `<div class="stage-body"><div class="stage-idle">${mascot(mood)}
      <h3>${esc(opts.spinning ? L.spinning : (allDone ? L.allDrawn : L.idleTitle))}</h3>
      ${opts.spinning ? '' : `<p>${esc(L.idleText)}</p><div class="keys">${L.keys.map(([k, v]) => `<span><span class="kbd">${esc(k)}</span>${esc(v)}</span>`).join('')}</div>`}
      </div></div>`;
    return;
  }

  const e = EL[R.drawn[n - 1]];
  const q = questionFor(e, ri);
  const revealed = R.revealed;
  const C = 2 * Math.PI * 54;
  stage.innerHTML = head + `
    <div class="stage-body">
      ${ri === 3
        ? `<div class="q-text q-el"><span class="q-sym">${esc(e.s)}</span><span>${esc(nm(e))}</span></div>${choiceRow(e, revealed, R.guess)}`
        : `<div class="q-label">${esc(L.qLabel[ri])}</div><div class="q-text ${q.length > 34 ? 'is-long' : ''}">${ri === 1 ? esc(q) : '«' + esc(q) + '»'}</div>`}
      ${ri === 3 && revealed && R.guess ? '' : `<div class="q-hint">${esc(L.qHint[ri])}</div>`}
      <div class="stage-row">
        <div class="ball-zone" id="ballZone">
          ${revealed ? '' : `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-track" cx="60" cy="60" r="54" fill="none" stroke-width="9"/><circle class="ring-bar" id="ringBar" cx="60" cy="60" r="54" fill="none" stroke-width="9" stroke-linecap="round" style="stroke-dasharray:${C};stroke-dashoffset:0"/></svg>
          <button type="button" class="timer-bubble" id="timerBubble" title="${esc(L.pause)}">${think.total || ''}</button>`}
          <div class="ball3d ${revealed && !opts.revealAnim ? 'is-flipped' : ''} ${!revealed ? 'is-wobble' : ''}" id="mainBall" ${opts.incoming ? 'style="visibility:hidden"' : ''}>
            <div class="ball-inner">
              <div class="ball-face ball-face--q"><span>?</span></div>
              <div class="ball-face ball-face--a" style="--bc:${catColor(e.cat)}"><span class="bz">${e.z}</span><span class="bs">${esc(e.s)}</span><span class="bn">${esc(nm(e))}</span></div>
            </div>
          </div>
        </div>
        ${revealed ? `<div class="answer-card">
          <div class="art">${ART[e.s]}</div>
          <div class="ac-main">
            <div class="ac-sym">${esc(e.s)} · ${esc(t().cats[e.cat])}</div>
            <div class="ac-title">${esc(nm(e))}</div>
            <div class="ac-chips">${answerChips(e, ri)}</div>
            <p class="ac-fact">${esc(ri === 3 ? propText(e) : fact(e))}</p>
          </div></div>` : ''}
      </div>
    </div>
    <div class="stage-foot">${revealed ? '' : `<button type="button" class="btn btn--grape btn-reveal" id="revealBtn">${UI.eye}<span>${esc(L.reveal)}</span> <span class="kbd">Enter</span></button>`}</div>`;
  if (opts.revealAnim) requestAnimationFrame(() => requestAnimationFrame(() => { const b = $('#mainBall'); if (b) b.classList.add('is-flipped'); }));
  if (!revealed) paintThink();
}

function renderSide() {
  const L = t(), R = cur(), ri = state.round, mode = state.settings.win[ri];
  const patKinds = mode === 'lines' ? ['row', 'col', 'diag'] : [mode];
  $('#roundInfo').innerHTML = `<h3>${UI.flag}${esc(L.roundRules)}</h3>
    <div class="rule-row"><span style="display:flex;gap:4px">${patKinds.map(k => patternIcon(k, 40)).join('')}</span><div><b>${esc(L.win[mode])}</b><span>${esc(L.winLabel)}</span></div></div>
    <div class="rule-row"><span class="chip">${UI.timer}${state.settings.think[ri]} ${esc(L.sec)}</span><span>${esc(L.thinkLabel)}</span></div>`;

  $('#winnersBox').innerHTML = `<h3>${UI.trophy}${esc(L.winners)}</h3>` + (R.winners.length
    ? `<div class="win-list">${R.winners.map((w, i) => `<div class="win-item">${UI.star}<span><b>№ ${w.card}</b>${w.name ? ' — ' + esc(w.name) : ''}</span><button type="button" class="mini-x" data-del-winner="${i}" aria-label="${esc(L.remove)}" title="${esc(L.remove)}">${UI.close}</button></div>`).join('')}</div>`
    : `<p class="muted">${esc(L.noWinners)}</p>`);

  $('#penaltiesBox').innerHTML = `<h3>${UI.timer}${esc(L.penalties)}</h3>` + (R.penalties.length
    ? `<div class="pen-list">${R.penalties.map((p, i) => { const left = p.used ? 3 - p.used : 2; return `<div class="pen-item"><span>${esc(L.penItem(p.card, left))}</span><button type="button" class="mini-x" data-del-pen="${i}" aria-label="${esc(L.remove)}" title="${esc(L.remove)}">${UI.close}</button></div>`; }).join('')}</div>`
    : `<p class="muted">${esc(L.noPenalties)}</p>`);

  const called = calledList();
  const order = new Map(called.map((s, i) => [s, i + 1]));
  const hidden = !state.settings.showCalled && !historyPeek;
  $('#historyBox').innerHTML = `<div class="history-head"><h3>${UI.table}${esc(L.calledCount(called.length))}</h3>
      <button type="button" class="btn btn--small" id="historyToggle">${hidden ? UI.eye : UI.eyeOff}<span>${esc(hidden ? L.show : L.hide)}</span></button></div>
    <div class="history-veil ${hidden ? 'is-hidden' : ''}">
      <div class="history-grid">${ELEMENTS.map(e => order.has(e.s) ? `<div class="hc on" style="--bc:${catColor(e.cat)}">${esc(e.s)}<i>${order.get(e.s)}</i></div>` : `<div class="hc">${esc(e.s)}</div>`).join('')}</div>
      <div class="veil-note">${esc(L.historyNote)}</div>
    </div>`;

  $('#sideActions').innerHTML = confirmingRestart
    ? `<div class="inline-confirm"><p>${esc(L.confirmRestart)}</p><button type="button" class="btn btn--coral btn--small" id="restartYes">${esc(L.yes)}</button><button type="button" class="btn btn--small" id="restartNo">${esc(L.cancel)}</button></div>`
    : `<button type="button" class="btn btn--mint" id="endRoundBtn">${UI.flag}<span>${esc(L.endRound)}</span></button>
       <button type="button" class="btn btn--ghost btn--small" id="restartBtn">${UI.reset}<span>${esc(L.restartRound)}</span></button>`;
}
let historyPeek = false, confirmingRestart = false;

function renderGame() {
  renderRoundTabs(); renderDrumCount(); renderSpinBtn(); renderStage(); renderSide(); paintRoundTimer();
}

/* ================= Модаль терезелер ================= */
let modalClose = null;
function openModal(title, bodyHTML, { size = '', onClose = null, headExtra = '' } = {}) {
  closeModal(true);
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-backdrop" id="modalBackdrop"><div class="modal ${size}" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal-head"><h2 id="modalTitle">${title}</h2>${headExtra}<button type="button" class="icon-btn" id="modalX" aria-label="${esc(t().close)}" title="${esc(t().close)}">${UI.close}</button></div>
    <div class="modal-body" id="modalBody">${bodyHTML}</div></div></div>`;
  modalClose = onClose;
  $('#modalX').addEventListener('click', () => closeModal());
  $('#modalBackdrop').addEventListener('mousedown', ev => { if (ev.target.id === 'modalBackdrop') closeModal(); });
  setTimeout(() => { const f = $('#modalBody button, #modalBody input'); (f || $('#modalX')).focus({ preventScroll: true }); }, 30);
  return $('#modalBody');
}
function closeModal(silent) {
  const root = $('#modalRoot');
  if (!root.innerHTML) return;
  root.innerHTML = '';
  const cb = modalClose; modalClose = null;
  if (cb && !silent) cb();
}
const modalOpen = () => !!$('#modalRoot').innerHTML;

/* ---- Бинго тексеру терезесі ---- */
let checkSel = null;
function openCheck(preCard = null) {
  sfx.unlock();
  const L = t();
  checkSel = null;
  const body = openModal(esc(L.checkTitle) + ` <small style="font-size:.6em;color:var(--ink-soft)">· ${esc(L.roundN(state.round + 1))}</small>`, `
    <div class="check-layout">
      <div>
        <p class="keypad-label">${esc(L.pickCard)}</p>
        <div class="keypad">${CARDS.map((_, i) => `<button type="button" data-card="${i}" class="${cur().winners.some(w => w.card === i + 1) ? 'was-win' : ''}" aria-pressed="false">${i + 1}</button>`).join('')}</div>
        <p class="keypad-meta">${esc(L.checkUses(calledList().length))}</p>
      </div>
      <div class="check-result" id="checkResult"><div class="check-empty">${mascot('think')}<p>${esc(L.pickCard)}</p></div></div>
    </div>`, { size: 'modal--wide' });
  body.addEventListener('click', ev => {
    const b = ev.target.closest('[data-card]');
    if (b) { showCheck(Number(b.dataset.card)); return; }
  });
  if (preCard != null) showCheck(preCard);
}

function cardHTML(ci, { marked = null, winCells = null, big = false, rule = false } = {}) {
  const L = t(), syms = CARDS[ci];
  return `<div class="bingo-card" data-card-view="${ci}">
    <div class="bc-head"><b>${esc(L.cardTitle)}</b><span>№ ${ci + 1}</span></div>
    <div class="bc-grid">${syms.map((s, i) => {
      const e = EL[s], on = marked && marked[i], win = winCells && winCells.has(i);
      return `<div class="bc-cell ${win ? 'is-win' : ''} ${on ? 'is-on' : ''}" style="--bc:${catColor(e.cat)}">${on ? `<span class="stamp" style="animation-delay:${(i * 0.045).toFixed(2)}s"></span>` : ''}<span class="sy">${esc(s)}</span>${big ? `<small>${esc(nm(e))}</small>` : ''}</div>`;
    }).join('')}<svg class="bc-lines" aria-hidden="true"></svg></div>
    ${big ? '' : `<div class="bc-foot"><div class="bc-name">${esc(L.nameLine)}</div>${brandMark('kc-mark--sm')}</div>`}
    ${rule ? `<div class="bc-rule">${esc(L.cardRule)}</div>` : ''}
  </div>`;
}

function drawWinLines(cardEl, wins, mode) {
  const grid = $('.bc-grid', cardEl), svg = $('.bc-lines', cardEl), cells = $$('.bc-cell', cardEl);
  if (!grid || !svg) return;
  const W = grid.clientWidth, H = grid.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
  const center = i => [cells[i].offsetLeft + cells[i].offsetWidth / 2, cells[i].offsetTop + cells[i].offsetHeight / 2];
  let out = '';
  wins.forEach(p => {
    if (mode === 'corners' || mode === 'full') {
      if (mode === 'corners') p.forEach(i => { const [x, y] = center(i); out += `<circle cx="${x}" cy="${y}" r="${cells[i].offsetWidth * 0.55}"/>`; });
      return;
    }
    const [x1, y1] = center(p[0]), [x2, y2] = center(p[p.length - 1]);
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ex = dx / len * 22, ey = dy / len * 22;
    out += `<path d="M${x1 - ex} ${y1 - ey}L${x2 + ex} ${y2 + ey}"/>`;
  });
  svg.innerHTML = out;
}

function showCheck(ci) {
  const L = t(), R = cur(), mode = state.settings.win[state.round];
  checkSel = ci;
  $$('.keypad [data-card]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.card) === ci));
  const res = checkCard(ci, calledList(), mode);
  const winCells = new Set(res.wins.flat());
  const already = R.winners.find(w => w.card === ci + 1);
  const penalized = R.penalties.some(p => p.card === ci + 1);
  let verdict, actions, extra = '';
  if (res.win) {
    const readEls = (mode === 'full' ? res.wins[0] : res.wins[0]).map(i => EL[res.syms[i]]);
    const bonusEl = readEls[Math.floor(Math.random() * readEls.length)];
    const B = L.bonus;
    let q, a;
    if (state.round === 1 && bonusEl.n != null) { q = B.calc(bonusEl); a = B.calcA(bonusEl); }
    else if (state.round === 3) {
      const uniq = [...new Set(readEls)];
      q = B.sort(); a = B.sortA(uniq.filter(isMetal).map(e => e.s).join(', '), uniq.filter(e => !isMetal(e)).map(e => e.s).join(', '));
    }
    else {
      const kind = ['z', 'metal', 'period', 'read'][Math.floor(Math.random() * 4)];
      const ee = Object.assign({}, bonusEl, { kz: bonusEl.kz.toLowerCase(), ru: bonusEl.ru.toLowerCase() });
      if (kind === 'z') { q = B.z(state.lang === 'kz' ? bonusEl : ee); a = B.zA(bonusEl); }
      else if (kind === 'metal') { q = B.metal(bonusEl); a = B.metalA(isMetal(bonusEl)); }
      else if (kind === 'period') { q = B.period(state.lang === 'kz' ? bonusEl : ee); a = B.periodA(bonusEl); }
      else { q = B.read(bonusEl); a = B.readA(bonusEl); }
    }
    verdict = `<div class="verdict verdict--win">${mascot('happy')}<div><h3>${esc(L.verdictWin)}</h3><p>${esc(L.readAloud)}</p>
      <div class="read-list" style="margin-top:8px">${readEls.map(e => `<span class="chip">${esc(e.s)} — ${esc(nm(e))}</span>`).join('')}</div></div></div>`;
    extra = `<div class="bonus"><h4>${esc(L.bonusQ)}</h4><div class="bq">${esc(q)}</div><div><button type="button" class="btn btn--small" id="bonusShow">${esc(L.showAnswer)}</button> <span class="ba" id="bonusA" hidden>${esc(a)}</span></div></div>`;
    actions = already
      ? `<span class="chip" style="background:#DFF8EC">${UI.check}${esc(L.recorded)}${already.name ? ': ' + esc(already.name) : ''}</span>`
      : `<input type="text" id="winnerName" maxlength="40" placeholder="${esc(L.namePh)}" autocomplete="off"><button type="button" class="btn btn--mint" id="recordWinner">${UI.trophy}<span>${esc(L.recordWinner)}</span></button>`;
  } else {
    verdict = `<div class="verdict verdict--lose shake">${mascot('sad')}<div><h3>${esc(L.verdictLose)}</h3><p>${esc(L.missing(res.missing))}</p></div></div>`;
    actions = penalized
      ? `<span class="chip" style="background:#FFE4E0">${esc(L.penaltyGiven)}</span>`
      : `<button type="button" class="btn btn--coral" id="givePenalty">${UI.timer}<span>${esc(L.givePenalty)}</span></button>`;
  }
  $('#checkResult').innerHTML = `<div class="check-top">${cardHTML(ci, { marked: res.marked, winCells, big: true })}<div class="check-side">${verdict}${extra}<div class="check-actions">${actions}</div></div></div>`;
  const cardEl = $('#checkResult .bingo-card');
  requestAnimationFrame(() => drawWinLines(cardEl, res.wins, mode));
  const nMarked = res.marked.filter(Boolean).length;
  for (let k = 0; k < Math.min(nMarked, 6); k++) setTimeout(() => sfx.play('stamp'), 120 + k * 70);
  if (res.win) { setTimeout(() => { sfx.play('fanfare'); confetti.burst(); }, 420); }
  else setTimeout(() => sfx.play('wrong'), 380);

  const rw = $('#recordWinner');
  if (rw) rw.addEventListener('click', () => {
    const name = ($('#winnerName').value || '').trim();
    R.winners.push({ card: ci + 1, name }); save();
    renderSide(); toast(L.recorded + ': № ' + (ci + 1));
    $$('.keypad [data-card]').forEach(b => { if (Number(b.dataset.card) === ci) b.classList.add('was-win'); });
    $('.check-actions').innerHTML = `<span class="chip" style="background:#DFF8EC">${UI.check}${esc(L.recorded)}${name ? ': ' + esc(name) : ''}</span>`;
  });
  const gp = $('#givePenalty');
  if (gp) gp.addEventListener('click', () => {
    R.penalties.push({ card: ci + 1, used: 0 }); save(); renderSide();
    $('.check-actions').innerHTML = `<span class="chip" style="background:#FFE4E0">${esc(L.penaltyGiven)}</span>`;
  });
  const bs = $('#bonusShow');
  if (bs) bs.addEventListener('click', () => { $('#bonusA').hidden = false; bs.hidden = true; sfx.play('reveal'); });
}

/* ---- Раунд аяқталды ---- */
function openRoundOver() {
  const L = t(), R = cur(), ri = state.round;
  R.timer.running = false; stopThink(); save(); paintRoundTimer();
  const list = R.winners.length
    ? `<div class="win-list">${R.winners.map(w => `<div class="win-item">${UI.star}<span><b>№ ${w.card}</b>${w.name ? ' — ' + esc(w.name) : ''}</span></div>`).join('')}</div>`
    : `<p class="muted">${esc(L.roundOverNone)}</p>`;
  const nextBtn = ri < NR - 1
    ? `<button type="button" class="btn btn--sun" id="goNext">${esc(L.nextRound)} ${UI.arrow}</button>`
    : `<button type="button" class="btn btn--sun" id="goSummary">${esc(L.toSummary)} ${UI.arrow}</button>`;
  const body = openModal(esc(L.roundOver(ri + 1)), `<div class="over">${mascot(R.winners.length ? 'happy' : 'think')}
    <h2>${esc(L.rNames[ri])}</h2>${list}
    <div class="over-actions">${nextBtn}<button type="button" class="btn" id="overClose">${esc(L.close)}</button></div></div>`, { size: 'modal--narrow' });
  if (R.winners.length) { sfx.play('fanfare'); confetti.burst(); }
  body.addEventListener('click', ev => {
    if (ev.target.closest('#goNext')) { closeModal(); setRound(ri + 1); }
    else if (ev.target.closest('#goSummary')) { closeModal(); location.hash = 'summary'; }
    else if (ev.target.closest('#overClose')) closeModal();
  });
}

/* ---- Периодтық жүйе ---- */
function ptHTML() {
  const L = t(), gameSet = new Set(ELEMENTS.map(e => e.s));
  let cells = `<div></div>` + GROUP_ROMAN.map((g, i) => `<div class="pt-gh">${i + 1}<b>${g}</b></div>`).join('');
  for (let row = 1; row <= 7; row++) cells += `<div class="pt-ph" style="grid-row:${row + 1};grid-column:1">${row}</div>`;
  PT.forEach(p => {
    const [r, c] = p.pos;
    const gridRow = r <= 7 ? r + 1 : r + 2;
    const isGame = gameSet.has(p.s);
    cells += `<div class="pt-cell ${isGame ? 'game' : ''}" style="grid-row:${gridRow};grid-column:${c + 1};--bc:${catColor(p.cat)}" title="${p.s} · Z = ${p.z}"><span class="z">${p.z}</span><span class="s">${p.s}</span><span class="m">${p.m.replace('.', ',')}</span></div>`;
  });
  cells += `<div class="pt-cell" style="grid-row:7;grid-column:4;--bc:${catColor('lanthanide')};justify-content:center"><span class="s" style="font-size:13px;margin:auto">57–71</span></div>`;
  cells += `<div class="pt-cell" style="grid-row:8;grid-column:4;--bc:${catColor('actinide')};justify-content:center"><span class="s" style="font-size:13px;margin:auto">89–103</span></div>`;
  cells += `<div class="pt-gap" style="grid-row:9"></div>`;
  const legend = Object.keys(CATS).map(k => `<span class="legend-item" style="--bc:${catColor(k)}"><i></i>${esc(L.cats[k])}</span>`).join('');
  return `<div class="pt-scroll"><div class="pt-grid ${state.settings.ptHighlight ? 'dim' : ''}" id="ptGrid">${cells}</div></div><div class="pt-legend">${legend}</div><p class="pt-note">${esc(L.ptNote)}</p>`;
}
function openTable() {
  const L = t(), R = cur();
  let qBox = '';
  if (R.drawn.length) {
    const e = EL[R.drawn[R.drawn.length - 1]], q = questionFor(e, state.round);
    qBox = `<div class="pt-q"><span class="chip" style="background:var(--grape);color:#fff">${esc(L.callN(R.drawn.length))}</span><b>${esc(q)}</b>${R.revealed ? `<span class="chip" style="--x:0;background:${catColor(e.cat)}">${esc(e.s)} — ${esc(nm(e))}</span>` : ''}</div>`;
  }
  const body = openModal(esc(L.ptTitle), `<div class="pt-tools">${qBox}<label class="toggle"><input type="checkbox" id="ptHl" ${state.settings.ptHighlight ? 'checked' : ''}>${esc(L.highlightGame)}</label></div>${ptHTML()}`, { size: 'modal--wide' });
  $('#ptHl', body).addEventListener('change', ev => { state.settings.ptHighlight = ev.target.checked; save(); $('#ptGrid').classList.toggle('dim', ev.target.checked); });
}

/* ---- Баптаулар ---- */
function openSettings() {
  const L = t(), S = state.settings;
  const winOpts = ['lines', 'rows', 'corners', 'full'];
  const draw = () => `
    <div class="set-table-wrap"><table class="set-table">
      <thead><tr><th>${esc(L.setRound)}</th><th>${esc(L.setThink)}</th><th>${esc(L.setDuration)}</th><th>${esc(L.setWin)}</th><th>${esc(L.setTable)}</th></tr></thead>
      <tbody>${RIDX.map(i => `<tr>
        <td>${esc(L.roundN(i + 1))}<br><small style="font-family:var(--font-body);font-weight:700;color:var(--ink-soft)">${esc(L.rNames[i])}</small></td>
        <td><input type="number" min="1" max="120" id="set-think-${i}" data-k="think" data-i="${i}" value="${S.think[i]}"></td>
        <td><input type="number" min="1" max="60" id="set-dur-${i}" data-k="duration" data-i="${i}" value="${S.duration[i]}"></td>
        <td><select id="set-win-${i}" data-k="win" data-i="${i}">${winOpts.map(w => `<option value="${w}" ${S.win[i] === w ? 'selected' : ''}>${esc(L.win[w])}</option>`).join('')}</select></td>
        <td><label class="toggle"><input type="checkbox" id="set-table-${i}" data-k="table" data-i="${i}" ${S.table[i] ? 'checked' : ''}><span class="sr-only">${esc(L.setTable)}</span></label></td>
      </tr>`).join('')}</tbody></table></div>
    <p class="set-note">${esc(L.setEasyNote)}</p>
    <div class="set-group">
      <label class="toggle"><input type="checkbox" id="set-auto" data-k="autoReveal" ${S.autoReveal ? 'checked' : ''}>${esc(L.setAuto)}</label>
      <label class="toggle"><input type="checkbox" id="set-called" data-k="showCalled" ${S.showCalled ? 'checked' : ''}>${esc(L.setShowCalled)}</label>
    </div>
    <div class="set-actions">
      <button type="button" class="btn" id="setDefaults">${UI.reset}<span>${esc(L.setDefaults)}</span></button>
      <button type="button" class="btn btn--coral" id="setNewGame">${UI.spin}<span>${esc(L.newGame)}</span></button>
      <div id="newGameConfirm" style="width:100%"></div>
    </div>`;
  const body = openModal(esc(L.settingsTitle), draw());
  body.addEventListener('change', ev => {
    const el = ev.target, k = el.dataset.k;
    if (!k) return;
    if (el.dataset.i != null) {
      const i = Number(el.dataset.i);
      if (el.type === 'checkbox') S[k][i] = el.checked;
      else if (el.type === 'number') { const v = Math.max(Number(el.min), Math.min(Number(el.max), Math.round(Number(el.value) || 0))); S[k][i] = v; el.value = v; }
      else S[k][i] = el.value;
    } else S[k] = el.checked;
    save(); renderRoundTabs(); renderSide(); paintRoundTimer();
  });
  body.addEventListener('click', ev => {
    if (ev.target.closest('#setDefaults')) {
      state.settings = Object.assign(clone(DEFAULTS), { ptHighlight: S.ptHighlight });
      save(); closeModal(); renderGame(); toast(L.defaultsDone); openSettings();
    } else if (ev.target.closest('#setNewGame')) {
      $('#newGameConfirm').innerHTML = `<div class="inline-confirm"><p>${esc(L.confirmNewGame)}</p><button type="button" class="btn btn--coral btn--small" id="ngYes">${esc(L.yes)}</button><button type="button" class="btn btn--small" id="ngNo">${esc(L.cancel)}</button></div>`;
    } else if (ev.target.closest('#ngYes')) { closeModal(); newGame(); }
    else if (ev.target.closest('#ngNo')) { $('#newGameConfirm').innerHTML = ''; }
  });
}

/* ---- Элемент туралы ---- */
function openElement(sym) {
  const L = t(), e = EL[sym];
  const groupTxt = `${e.g} ${state.lang === 'kz' ? 'топ' : 'группа'}, ${e.sub === 'A' ? L.mainSub : L.sideSub}`;
  openModal(`${esc(e.s)} — ${esc(nm(e))}`, `<div class="el-detail">
    <div class="art">${ART[e.s]}</div>
    <div class="ed-main">
      <div class="ed-title"><div class="ed-tile" style="--bc:${catColor(e.cat)}"><span class="z">${e.z}</span><span class="s">${esc(e.s)}</span><span class="m">${esc(String(e.a))}</span></div>
        <div class="ed-names"><h3>${esc(nm(e))}</h3><p>${esc(state.lang === 'kz' ? e.ru : e.kz)} · ${esc(L.cats[e.cat])}</p>
        <p>${isStar(e) ? UI.star.replace('class="ui-ico"', 'class="ui-ico" style="display:inline;color:#E8A400;vertical-align:-3px"') : ''}${esc(L.reading)}: <b>«${esc(e.read)}»</b></p></div></div>
      <div class="ed-stats">
        <div class="ed-stat"><span>${esc(L.protons)} p⁺</span><b>${e.z}</b></div>
        <div class="ed-stat"><span>${esc(L.neutrons)} n⁰</span><b>${e.n == null ? '—' : e.n}</b></div>
        <div class="ed-stat"><span>${esc(L.electrons)} e⁻</span><b>${e.z}</b></div>
        <div class="ed-stat"><span>${esc(L.massNum)} A</span><b>${esc(String(e.a))}</b></div>
        <div class="ed-stat"><span>${esc(L.period)}</span><b>${e.p}</b></div>
        <div class="ed-stat"><span>${esc(L.group)}</span><b>${esc(e.g)}${e.sub}</b></div>
      </div>
      <p class="ed-fact">${esc(fact(e))}</p>
      <p class="ref-note">${esc(groupTxt)}${e.n == null ? ' · ' + esc(L.nonIntShort) : ''}</p>
    </div></div>`, { size: '' });
}

/* ================= Беттер (ереже, карточкалар, анықтамалық, қорытынды) ================= */
let currentView = 'game';
let refFilter = 'all';

function renderRules() {
  const L = t();
  const examples = [['Cl'], ['Ar'], ['Fe'], ['Cu']];
  const wins = [['row', L.winRow, L.win12], ['col', L.winCol, L.win12], ['diag', L.winDiag, L.win12], ['corners', L.winCorners, L.win3]];
  const tlColors = ['#E4F3FF', '#FFF4CF', ...ROUND_COLORS, '#E3FFF3', '#EDE7FF'];
  $('#view-rules').innerHTML = `<div class="view-inner">
    <div class="page-hero">${mascot('happy')}<div class="ph-text"><h1>${esc(L.rulesTitle)}</h1><p>${esc(L.rulesLead)}</p></div></div>
    <section class="section"><h2 class="section-title">${esc(L.roundsTitle)}</h2>
      <div class="rounds3">${L.roundsDesc.map((r, i) => { const e = EL[examples[i][0]], mode = state.settings.win[i]; return `<article class="panel round-card" style="--rc:${ROUND_COLORS[i]}">
        <div class="rc-top"><span class="rt-num">${i + 1}</span><div><div class="rt-label" style="font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:800">${esc(L.roundN(i + 1))}</div><h3>${esc(L.rNames[i])}</h3></div></div>
        <p>${esc(r[0])}</p>
        <div class="example"><q>${esc(r[1])}</q>${UI.arrow.replace('class="ui-ico"', 'class="ui-ico arrow"')}<span class="mini-ball" style="--bc:${catColor(e.cat)}">${esc(r[2])}</span></div>
        <div class="rc-foot"><span class="chip">${UI.table}${esc(r[3])}</span><span class="chip">${patternIcon(mode === 'lines' ? 'diag' : mode, 22)}${esc(L.win[mode])}</span><span class="chip">${UI.timer}${state.settings.duration[i]} ${esc(L.minutes)}</span></div>
      </article>`; }).join('')}</div></section>
    ${mnSection()}
    <section class="section"><h2 class="section-title">${esc(L.stepsTitle)}</h2>
      <div class="steps">${L.rulesSteps.map(([h, p], i) => `<article class="panel step"><span class="step-n">${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')}</div></section>
    <section class="section"><h2 class="section-title">${esc(L.winTitle)}</h2>
      <div class="wins win-anim">${wins.map(([k, name, sub]) => `<div class="panel win-card">${patternIcon(k, 96)}<b>${esc(name)}</b><span>${esc(sub)}</span></div>`).join('')}</div></section>
    <section class="section"><h2 class="section-title">${esc(L.teacherTitle)}</h2>
      <div class="timeline">${L.timeline.map(([a, b, name, txt], i) => `<div class="tl-seg" style="--w:${b - a};--tc:${tlColors[i]}"><span class="tl-min">${a}–${b} ${esc(L.minutes)}</span><b>${esc(name)}</b><p>${esc(txt)}</p></div>`).join('')}</div>
      <h3 style="font-size:20px;margin-top:6px">${esc(L.tipsTitle)}</h3>
      <ol class="tips">${L.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>
  </div>`;
}

function mnSection() {
  const L = t();
  const side = (metal) => {
    const els = ELEMENTS.filter(e => isMetal(e) === metal);
    return `<article class="panel mn-col ${metal ? 'is-metal' : 'is-nonmetal'}">
      <h3><span class="chip chip--type ${metal ? 'is-metal' : 'is-nonmetal'}">${esc(metal ? L.mnMetalsHead : L.mnNonmetalsHead)}</span></h3>
      <ul>${(metal ? L.mnMetals : L.mnNonmetals).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="mn-ours"><span class="mn-cap">${esc(L.mnOurs(els.length))}</span>
        <div class="mn-els">${els.map(e => `<button type="button" class="mn-el" data-el="${e.s}" style="--bc:${catColor(e.cat)}" title="${esc(nm(e))}">${esc(e.s)}</button>`).join('')}</div></div>
    </article>`;
  };
  return `<section class="section"><h2 class="section-title">${esc(L.mnTitle)}</h2><p class="ref-note" style="font-size:16px">${esc(L.mnLead)}</p>
    <div class="mn-grid">${side(true)}${side(false)}</div><p class="ref-note">${esc(L.mnNote)}</p></section>`;
}

/* ---- Оқушыға нұсқаулық ---- */
let guideStep = 0;
function guidePlayerHTML() {
  const L = t(), N = L.guideSteps.length, i = guideStep, [title, text, tip] = L.guideSteps[i];
  return `<div class="gp-stage" key="${i}">
      <div class="gp-art">${guideArt(i, L, state.lang)}</div>
      <div class="gp-text">
        <span class="gp-num"><b>${i + 1}</b><span>${esc(L.stepN(i + 1))} <i>· ${i + 1} / ${N}</i></span></span>
        <h2>${esc(title)}</h2>
        <p>${esc(text)}</p>
        ${tip ? `<p class="gp-tip">${UI.bulb}<span>${esc(tip)}</span></p>` : ''}
      </div>
    </div>
    <div class="gp-nav">
      <button type="button" class="btn" data-gnav="-1" ${i === 0 ? 'disabled' : ''}><span class="flip">${UI.arrow}</span><span>${esc(L.prev)}</span></button>
      <div class="gp-dots">${L.guideSteps.map((_, k) => `<button type="button" class="gp-dot ${k === i ? 'is-on' : ''} ${k < i ? 'is-done' : ''}" data-gstep="${k}" aria-label="${esc(L.stepN(k + 1))}">${k + 1}</button>`).join('')}</div>
      <button type="button" class="btn btn--sun" data-gnav="1" ${i === N - 1 ? 'disabled' : ''}><span>${esc(L.next)}</span>${UI.arrow}</button>
    </div>
    <p class="gp-keys">${esc(L.guideKeys)}</p>`;
}
function setGuideStep(k, scroll = false) {
  const N = t().guideSteps.length;
  k = Math.max(0, Math.min(N - 1, k));
  if (k === guideStep && !scroll) return;
  const dir = k >= guideStep ? 1 : -1;
  guideStep = k;
  const pl = $('#guidePlayer');
  if (!pl) return;
  pl.innerHTML = guidePlayerHTML();
  pl.style.setProperty('--dir', dir);
  pl.classList.remove('is-anim'); void pl.offsetWidth; pl.classList.add('is-anim');
  sfx.play('click');
  if (scroll) pl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}
function renderGuide() {
  const L = t(), fe = EL.Fe, feName = nm(fe);
  const hears = [`«${feName}»`, `«${atomQuestion(fe, state.lang)}»`, `«${fe.read}»`, `«${feName} (Fe) — ${L.qElement.charAt(0).toLowerCase() + L.qElement.slice(1)}»`];
  const pats = ['lines', 'lines', 'corners', 'lines'];
  $('#view-guide').innerHTML = `<div class="view-inner">
    <div class="page-hero">${mascot('happy')}<div class="ph-text"><h1>${esc(L.guideTitle)}</h1><p>${esc(L.guideLead)}</p></div>
      ${inFrame ? '' : `<button type="button" class="btn btn--sun" id="printGuide">${UI.printer}<span>${esc(L.guidePrint)}</span></button>`}</div>
    ${inFrame ? `<p class="hint guide-hint">${esc(L.guidePrintHint)}</p>` : ''}
    <section class="panel guide-player" id="guidePlayer">${guidePlayerHTML()}</section>
    <section class="section"><h2 class="section-title">${esc(L.guideAllTitle)}</h2>
      <ol class="g-list">${L.guideSteps.map(([title, text, tip], k) => `<li class="g-item">
        <button type="button" class="g-item-art" data-gjump="${k}" aria-label="${esc(L.stepN(k + 1))}"><span class="g-step-n">${k + 1}</span>${guideArt(k, L, state.lang)}</button>
        <div class="g-item-text"><span class="g-item-label">${esc(L.stepN(k + 1))}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>${tip ? `<p class="g-item-tip">${UI.bulb}<span>${esc(tip)}</span></p>` : ''}</div>
        ${k < L.guideSteps.length - 1 ? `<span class="g-next" aria-hidden="true">${UI.arrow}</span>` : ''}
      </li>`).join('')}</ol></section>
    <section class="section"><h2 class="section-title">${esc(L.guideRoundsTitle)}</h2><p class="ref-note" style="font-size:16px">${esc(L.guideRoundsLead)}</p>
      <div class="g-rounds">${RIDX.map(i => `<article class="panel g-round" style="--rc:${ROUND_COLORS[i]}">
        <div class="rc-top"><span class="rt-num">${i + 1}</span><div><div class="g-rlabel">${esc(L.roundN(i + 1))}</div><h3>${esc(L.rNames[i])}</h3></div></div>
        <div class="g-hear"><span class="g-cap">${esc(L.hear)}</span><q>${esc(hears[i])}</q></div>
        <div class="g-do"><span class="g-cap">${esc(L.doIt)}</span><p>${esc(L.guideRoundsDo[i])}</p></div>
        <div class="g-res"><span class="mini-ball" style="--bc:${catColor(fe.cat)}">Fe</span>${patternIcon(pats[i] === 'lines' ? 'row' : 'corners', 34)}<span class="chip">${UI.table}${esc(state.settings.table[i] ? L.tableOpen : L.tableClosed)}</span></div>
      </article>`).join('')}</div></section>
    <section class="two-col">
      <article class="panel note-card g-yes"><h3>${gCheckIco()}${esc(L.guideDoTitle)}</h3><ul>${L.guideDo.map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>
      <article class="panel note-card g-no"><h3>${gCrossIco()}${esc(L.guideDontTitle)}</h3><ul>${L.guideDont.map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>
    </section>
  </div>`;
  guideSheet();
}
function guideSheet() {
  const L = t();
  $('#print-area').innerHTML = `<div class="print-guide">
    <div class="pg-head"><h1>${esc(L.guideSheetTitle)}</h1>${brandMark('kc-mark--sm')}</div>
    <ol class="pg-list">${L.guideSteps.map(([title, text], k) => `<li><div class="pg-art">${guideArt(k, L, state.lang)}</div>
      <div><span class="pg-label">${esc(L.stepN(k + 1))}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></div></li>`).join('')}</ol>
    <div class="pg-rules"><div><b>✓ ${esc(L.guideDoTitle)}:</b> ${L.guideDo.map(esc).join(' · ')}</div><div><b>✗ ${esc(L.guideDontTitle)}:</b> ${L.guideDont.map(esc).join(' · ')}</div></div>
  </div>`;
}
const gCheckIco = () => `<svg viewBox="0 0 40 40" class="g-ico" aria-hidden="true"><g stroke="${INK}" stroke-width="3">${gCheck(20, 20, 17)}</g></svg>`;
const gCrossIco = () => `<svg viewBox="0 0 40 40" class="g-ico" aria-hidden="true"><g stroke="${INK}" stroke-width="3">${gCross(20, 20, 17)}</g></svg>`;

function renderCards() {
  const L = t();
  $('#view-cards').innerHTML = `<div class="view-inner">
    <div class="page-hero">${mascot('happy')}<div class="ph-text"><h1>${esc(L.cardsTitle)}</h1><p>${esc(L.cardsLead)}</p></div></div>
    <div class="cards-bar">${inFrame ? `<p class="hint">${esc(L.printHint)}</p>` : `<button type="button" class="btn btn--sun" id="printBtn">${UI.printer}<span>${esc(L.print)}</span></button><p class="hint">A4 · 4 × 4</p>`}</div>
    <div class="cards-grid">${CARDS.map((_, i) => cardHTML(i)).join('')}</div>
  </div>`;
  const pages = [];
  for (let p = 0; p < 4; p++) pages.push(`<div class="print-page">${[0, 1, 2, 3].map(k => cardHTML(p * 4 + k, { rule: true })).join('')}</div>`);
  $('#print-area').innerHTML = pages.join('');
}

function openCardModal(ci) {
  const L = t();
  const body = openModal(esc(L.cardN(ci + 1)), `<div class="card-modal-body">${cardHTML(ci, { big: true })}<button type="button" class="btn btn--coral" id="checkThis">${UI.check}<span>${esc(L.checkThis)}</span></button></div>`);
  $('#checkThis', body).addEventListener('click', () => { location.hash = 'game'; openCheck(ci); });
}

function renderRef() {
  const L = t();
  const list = ELEMENTS.filter(e => refFilter === 'all' || e.cat === refFilter ||
    (refFilter === 'metals' && isMetal(e)) || (refFilter === 'nonmetals' && !isMetal(e)));
  const nMetals = ELEMENTS.filter(isMetal).length;
  $('#view-reference').innerHTML = `<div class="view-inner">
    <div class="page-hero">${mascot('think')}<div class="ph-text"><h1>${esc(L.refTitle)}</h1><p>${esc(L.refLead)}</p></div></div>
    <div class="cat-filter" role="group">
      <button type="button" data-filter="all" aria-pressed="${refFilter === 'all'}">${esc(L.all)}</button>
      <button type="button" class="f-type is-metal" data-filter="metals" aria-pressed="${refFilter === 'metals'}">${esc(L.allMetals)} · ${nMetals}</button>
      <button type="button" class="f-type is-nonmetal" data-filter="nonmetals" aria-pressed="${refFilter === 'nonmetals'}">${esc(L.allNonmetals)} · ${ELEMENTS.length - nMetals}</button>
      <span class="f-sep" aria-hidden="true"></span>
      ${GAME_CATS.map(c => `<button type="button" data-filter="${c}" aria-pressed="${refFilter === c}" style="--bc:${catColor(c)}"><i></i>${esc(L.cats[c])}</button>`).join('')}
    </div>
    <div class="ref-grid">${list.map(e => `<button type="button" class="el-tile" data-el="${e.s}">
      <span class="zz">${e.z}</span>${isStar(e) ? `<span class="st">${UI.star}</span>` : ''}
      <span class="art">${ART[e.s]}</span><span class="sym" style="--bc:${catColor(e.cat)}">${esc(e.s)}</span>
      <span class="nm">${esc(nm(e))}</span><span class="rd">«${esc(e.read)}»</span></button>`).join('')}</div>
    <section class="section"><h2 class="section-title">${esc(L.tableTitle)}</h2>
      <div class="table-wrap"><table class="ref-table"><thead><tr>${L.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${ELEMENTS.map(e => `<tr><td><span class="tsym" style="--bc:${catColor(e.cat)}">${esc(e.s)}</span></td><td>${esc(nm(e))}</td><td>${isStar(e) ? '★ ' : ''}${esc(e.read)}</td><td>${e.z}</td><td>${esc(String(e.a))}${e.n == null ? '*' : ''}</td><td>${e.n == null ? '—' : e.n}</td><td>${e.p}</td><td>${esc(e.g)}${e.sub}</td></tr>`).join('')}</tbody></table></div>
      <p class="ref-note">${esc(L.nonIntNote)}</p></section>
  </div>`;
}

function renderSummary() {
  const L = t();
  const stars = ELEMENTS.filter(isStar);
  $('#view-summary').innerHTML = `<div class="view-inner">
    <div class="page-hero">${mascot('happy')}<div class="ph-text"><h1>${esc(L.sumTitle)}</h1><p>${esc(L.points)}</p></div>
      <button type="button" class="btn btn--sun" id="celebrate">${UI.star}<span>${esc(L.celebrate)}</span></button></div>
    <section class="section"><h2 class="section-title">${esc(L.sumWinners)}</h2>
      <div class="podium">${RIDX.map(i => { const W = state.rounds[i].winners; return `<article class="panel pod" style="--rc:${ROUND_COLORS[i]}">
        <span class="trophy">${UI.trophy}</span><h3>${esc(L.roundN(i + 1))}</h3><span class="pod-sub">${esc(L.rNames[i])}</span>
        ${W.length ? `<div class="win-list">${W.map(w => `<div class="win-item">${UI.star}<span><b>№ ${w.card}</b>${w.name ? ' — ' + esc(w.name) : ''}</span></div>`).join('')}</div>` : `<div class="empty">${esc(L.noWinnerYet)}</div>`}
      </article>`; }).join('')}</div></section>
    <section class="section"><h2 class="section-title">${esc(L.sumRead)}</h2><p class="ref-note" style="font-size:16px">${esc(L.sumReadLead)}</p>
      <div class="reads">${stars.map(e => `<div class="read-chip"><span class="tsym" style="--bc:${catColor(e.cat)}">${esc(e.s)}</span><div><b>«${esc(e.read)}»</b><span>${esc(nm(e))}</span></div></div>`).join('')}</div></section>
    <section class="section"><h2 class="section-title">${esc(L.sumConfuse)}</h2><p class="ref-note" style="font-size:16px">${esc(L.sumConfuseLead)}</p>
      <div class="confuse">${CONFUSABLE.map(g => `<div class="confuse-row">${g.map(s => `<div class="cf" style="--bc:${catColor(EL[s].cat)}"><b>${esc(s)}</b><span>${esc(nm(EL[s]))}</span></div>`).join('')}</div>`).join('')}</div></section>
    <div class="two-col">
      <article class="panel note-card"><h3>${esc(L.sumReflect)}</h3><ul>${L.reflectQ.map(q => `<li>${esc(q)}</li>`).join('')}</ul></article>
      <article class="panel note-card"><h3>${esc(L.sumHome)}</h3><p>${esc(L.homeText)}</p></article>
    </div>
    <p class="file-note">${esc(L.fileNote)}</p>
  </div>`;
}

function renderView() {
  if (currentView === 'guide') renderGuide();
  if (currentView === 'rules') renderRules();
  else if (currentView === 'cards') renderCards();
  else if (currentView === 'reference') renderRef();
  else if (currentView === 'summary') renderSummary();
}

function setView(v) {
  if (!VIEWS.includes(v)) v = 'game';
  currentView = v;
  VIEWS.forEach(x => { $('#view-' + x).hidden = x !== v; });
  $$('#tabs .tab').forEach(a => a.setAttribute('aria-selected', a.dataset.view === v));
  renderView();
  if (v === 'game') { requestAnimationFrame(() => machine.layout()); }
  window.scrollTo(0, 0);
  const sec = $('#view-' + v); if (sec) sec.scrollTop = 0;
}

/* ================= Оқиғалар ================= */
function bindEvents() {
  $('#langKz').addEventListener('click', () => setLang('kz'));
  $('#langRu').addEventListener('click', () => setLang('ru'));
  $('#soundBtn').addEventListener('click', () => { state.sound = !state.sound; save(); renderChrome(); if (state.sound) { sfx.unlock(); sfx.play('click'); } });
  $('#settingsBtn').addEventListener('click', openSettings);
  $('#fsBtn').addEventListener('click', toggleFullscreen);
  $('#spinBtn').addEventListener('click', () => { sfx.unlock(); spinNext(); });
  $('#bingoBtn').addEventListener('click', () => openCheck());
  $('#tableBtn').addEventListener('click', openTable);
  $('#rtmToggle').addEventListener('click', toggleRoundTimer);
  $('#rtmReset').addEventListener('click', resetRoundTimer);
  $('#roundTabs').addEventListener('click', ev => { const b = ev.target.closest('[data-round]'); if (b) setRound(Number(b.dataset.round)); });
  $('#stage').addEventListener('click', ev => {
    const g = ev.target.closest('[data-guess]');
    if (g) { sfx.unlock(); reveal(g.dataset.guess); return; }
    if (ev.target.closest('#revealBtn')) reveal();
    else if (ev.target.closest('#timerBubble')) toggleThink();
  });
  $('#side').addEventListener('click', ev => {
    const R = cur();
    const dw = ev.target.closest('[data-del-winner]');
    if (dw) { R.winners.splice(Number(dw.dataset.delWinner), 1); save(); renderSide(); return; }
    const dp = ev.target.closest('[data-del-pen]');
    if (dp) { R.penalties.splice(Number(dp.dataset.delPen), 1); save(); renderSide(); return; }
    if (ev.target.closest('#historyToggle')) { if (state.settings.showCalled) { state.settings.showCalled = false; historyPeek = false; save(); } else historyPeek = !historyPeek; renderSide(); return; }
    if (ev.target.closest('#endRoundBtn')) { openRoundOver(); return; }
    if (ev.target.closest('#restartBtn')) { confirmingRestart = true; renderSide(); return; }
    if (ev.target.closest('#restartYes')) { confirmingRestart = false; restartRound(); return; }
    if (ev.target.closest('#restartNo')) { confirmingRestart = false; renderSide(); }
  });
  document.addEventListener('click', ev => {
    const tile = ev.target.closest('[data-el]');
    if (tile) { openElement(tile.dataset.el); return; }
    const f = ev.target.closest('[data-filter]');
    if (f) { refFilter = f.dataset.filter; renderRef(); return; }
    const card = ev.target.closest('.cards-grid [data-card-view]');
    if (card) { openCardModal(Number(card.dataset.cardView)); return; }
    if (ev.target.closest('#printGuide')) { guideSheet(); try { window.print(); } catch (e) { /* */ } return; }
    if (ev.target.closest('#printBtn')) { try { window.print(); } catch (e) { /* */ } return; }
    const gn = ev.target.closest('[data-gnav]');
    if (gn) { setGuideStep(guideStep + Number(gn.dataset.gnav)); return; }
    const gs = ev.target.closest('[data-gstep]');
    if (gs) { setGuideStep(Number(gs.dataset.gstep)); return; }
    const gj = ev.target.closest('[data-gjump]');
    if (gj) { setGuideStep(Number(gj.dataset.gjump), true); return; }
    if (ev.target.closest('#celebrate')) { sfx.unlock(); sfx.play('fanfare'); confetti.burst(220); }
  });
  document.addEventListener('click', ev => {
    if (ev.detail > 0) { const b = ev.target.closest('button, a.tab'); if (b && !b.closest('.modal')) setTimeout(() => b.blur(), 0); }
  }, true);
  window.addEventListener('hashchange', () => setView(location.hash.slice(1)));
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && modalOpen()) { closeModal(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const tag = ev.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (modalOpen()) return;
    if (currentView === 'guide') {
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); setGuideStep(guideStep + 1); }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); setGuideStep(guideStep - 1); }
      return;
    }
    if (currentView !== 'game') return;
    const onButton = !!ev.target.closest('button, a');
    if ((ev.key === ' ' || ev.code === 'Space') && !onButton) { ev.preventDefault(); sfx.unlock(); spinNext(); }
    else if (ev.key === 'Enter' && !onButton) { ev.preventDefault(); reveal(); }
    else if (state.round === 3 && /^[mMьЬ]$/.test(ev.key)) { reveal('metal'); }
    else if (state.round === 3 && /^[nNтТ]$/.test(ev.key)) { reveal('nonmetal'); }
    else if (ev.key === 'b' || ev.key === 'B' || ev.key === 'и' || ev.key === 'И') { openCheck(); }
    else if (ev.key === 't' || ev.key === 'T' || ev.key === 'е' || ev.key === 'Е') { openTable(); }
    else if (ev.key === 'f' || ev.key === 'F' || ev.key === 'а' || ev.key === 'А') { toggleFullscreen(); }
    else if (/^[1-9]$/.test(ev.key) && Number(ev.key) <= NR) { setRound(Number(ev.key) - 1); }
  });
}

function setLang(l) {
  if (state.lang === l) return;
  state.lang = l; save();
  renderChrome(); renderGame(); renderView();
}

function toggleFullscreen() {
  const d = document;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
    const el = d.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) { toast(t().fsFail); return; }
    const p = req.call(el);
    if (p && p.catch) p.catch(() => toast(t().fsFail));
  } catch (e) { toast(t().fsFail); }
}

/* ================= Іске қосу ================= */
function init() {
  $('#brandLogo').innerHTML = LOGO_SVG;
  $('#kcBadge').innerHTML = brandMark();
  bindEvents();
  renderChrome();
  machine.layout();
  machine.setBalls(ELEMENTS.map(e => e.s).filter(s => !cur().drawn.includes(s)));
  renderGame();
  setView(location.hash.slice(1) || 'game');
  if (!cur().revealed) { startThink(); paintThink(); }
}
init();
})();
