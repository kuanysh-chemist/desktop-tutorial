/* svg-components.js — қайта қолданылатын SVG-суреттер (бәрі қолмен салынған, интернеттен сурет жоқ).
   Әр функция { g: <g>, ...бөліктері } қайтарады. Координата басы — суреттің «тірек нүктесі»
   (әр функцияда жазылған). Орнына қою: Chem.svg.at(obj.g, x, y, parent).
   Анимация жасағанда сыртқы орау тобына (at) емес, obj.g-ге немесе оның бөліктеріне тиіңіз. */
(function () {
  'use strict';
  var Chem = window.Chem = window.Chem || {};
  var C = Chem.C;
  var NS = 'http://www.w3.org/2000/svg';
  var V = Chem.svg = {};
  var uid = 0;

  V.mk = function (tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  V.g = function (attrs, parent) { return V.mk('g', attrs, parent); };
  V.tr = function (x, y) { return 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')'; };
  /** node-ты (x, y) нүктесіне қояды: translate атрибуты бар орау тобын қайтарады */
  V.at = function (node, x, y, parent) {
    var w = V.g({ transform: V.tr(x, y) }, parent);
    w.appendChild(node);
    return w;
  };
  V.id = function (p) { uid += 1; return (p || 'id') + '-' + uid; };

  /** Формуласы бар мәтін: 'CuSO4·5H2O' → индекстері төмен. o: x, y, size, weight, fill, anchor, key, cls */
  V.text = function (str, o, parent) {
    o = o || {};
    var fs = o.size || 28;
    var t = V.mk('text', {
      x: o.x || 0, y: o.y || 0, 'font-size': fs, 'font-weight': o.weight || 600, fill: o.fill || C.ink,
      'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'central', 'class': o.cls, 'data-k': o.key
    }, parent);
    var s = String(str), parts = [], last = 0, m, re = /([A-Za-z)\]])(\d+)|\^(\d*)([+\-−])/g;
    while ((m = re.exec(s))) {
      if (m[1]) { parts.push({ t: s.slice(last, m.index) + m[1] }); parts.push({ t: m[2], sub: true }); }
      else { parts.push({ t: s.slice(last, m.index) }); parts.push({ t: m[3] + (m[4] === '-' ? '−' : m[4]), sup: true }); }
      last = re.lastIndex;
    }
    parts.push({ t: s.slice(last) });
    var shift = 0;
    parts.forEach(function (p) {
      if (!p.t) return;
      var ts = V.mk('tspan', null, t);
      var want = p.sub ? fs * 0.3 : (p.sup ? -fs * 0.42 : 0);
      if (want !== shift) { ts.setAttribute('dy', (want - shift).toFixed(1)); shift = want; }
      if (p.sub || p.sup) ts.setAttribute('font-size', (fs * 0.66).toFixed(1));
      ts.textContent = p.t;
    });
    return t;
  };

  /* ---------- Су молекуласы (тірек — оттек атомының ортасы) ---------- */
  V.water = function (o, parent) {
    o = o || {};
    var r = o.r || 20, hr = r * 0.6, d = r * 0.98, a = 52 * Math.PI / 180;
    var g = V.g({ 'class': 'h2o' }, parent);
    [-1, 1].forEach(function (sg) {
      V.mk('circle', { cx: (sg * d * Math.sin(a)).toFixed(1), cy: (d * Math.cos(a)).toFixed(1), r: hr, fill: C.waterLight, stroke: C.water, 'stroke-width': 2 }, g);
    });
    V.mk('circle', { r: r, fill: C.waterFill, stroke: C.water, 'stroke-width': 2.5 }, g);
    V.mk('ellipse', { cx: -r * 0.34, cy: -r * 0.36, rx: r * 0.3, ry: r * 0.18, fill: '#fff', opacity: 0.5 }, g);
    if (o.label) V.text('H2O', { y: r + hr + 18, size: o.labelSize || 20, fill: C.water, weight: 700 }, g);
    return { g: g };
  };

  /* ---------- Тұз бөлшегі — формуласы жазылған тақта (тірек — ортасы) ---------- */
  V.saltTile = function (o, parent) {
    o = o || {};
    var w = o.w || 150, h = o.h || 76;
    var g = V.g({ 'class': 'salt-tile' }, parent);
    var rect = V.mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: o.fill || '#fff', stroke: o.stroke || C.salt, 'stroke-width': 4 }, g);
    var text = V.text(o.label || 'CuSO4', { size: o.size || 34, weight: 800, fill: o.color || C.salt }, g);
    return { g: g, rect: rect, text: text };
  };

  /* ---------- Сағат шынысы + ұнтақ үйіндісі (тірек — шыны ернеуінің ортасы) ---------- */
  V.dish = function (o, parent) {
    o = o || {};
    var w = o.w || 170, hw = w / 2;
    var g = V.g({ 'class': 'dish' }, parent);
    V.mk('path', { d: 'M ' + (-hw) + ' 0 Q 0 ' + (w * 0.2) + ' ' + hw + ' 0', fill: 'rgba(226,232,240,.55)', stroke: '#64748B', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
    return { g: g, w: w };
  };
  V.powder = function (o, parent) {
    o = o || {};
    var w = o.w || 120, hw = w / 2, ht = o.h || w * 0.42;
    var g = V.g({ 'class': 'powder' }, parent);
    V.mk('path', { d: 'M ' + (-hw) + ' 6 Q ' + (-hw * 0.45) + ' ' + (-ht * 0.95) + ' 0 ' + (-ht) + ' Q ' + (hw * 0.45) + ' ' + (-ht * 0.95) + ' ' + hw + ' 6 Z',
      fill: o.fill || '#FFFFFF', stroke: '#94A3B8', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    var dots = [[-0.5, -0.2], [-0.2, -0.55], [0.15, -0.3], [0.42, -0.12], [-0.05, -0.05], [0.25, -0.62], [-0.35, -0.42]];
    dots.forEach(function (p) { V.mk('circle', { cx: p[0] * hw, cy: p[1] * ht, r: 2.6, fill: '#CBD5E1' }, g); });
    return { g: g };
  };

  /* ---------- Кристалл (көлбеу призма; тірек — табанының ортасы) ---------- */
  V.crystal = function (o, parent) {
    o = o || {};
    var s = o.size || 50;
    var c = o.colors || ['#2F6FE4', '#7FB0FF', '#1E4FB8'];
    var stroke = o.stroke || '#1D3F99';
    var P = function (pts) { return pts.map(function (p) { return (p[0] * s).toFixed(1) + ',' + (p[1] * s).toFixed(1); }).join(' '); };
    var g = V.g({ 'class': 'crystal' }, parent);
    var A = [-0.8, 0], B = [0.5, 0], Cc = [0.72, -0.78], D = [-0.58, -0.78], C2 = [1.02, -1.08], D2 = [-0.28, -1.08], B2 = [0.8, -0.3];
    V.mk('polygon', { points: P([A, B, Cc, D]), fill: c[0], stroke: stroke, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    V.mk('polygon', { points: P([D, Cc, C2, D2]), fill: c[1], stroke: stroke, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    V.mk('polygon', { points: P([B, B2, C2, Cc]), fill: c[2], stroke: stroke, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    V.mk('path', { d: 'M ' + (-0.5 * s) + ' ' + (-0.62 * s) + ' L ' + (0.1 * s) + ' ' + (-0.62 * s), stroke: '#fff', 'stroke-width': 3, opacity: 0.6, 'stroke-linecap': 'round' }, g);
    return { g: g };
  };

  /* ---------- Стакан (тірек — түбінің ортасы; биіктігі h жоғары қарай) ---------- */
  V.beaker = function (o, parent) {
    o = o || {};
    var w = o.w || 180, h = o.h || 220, r = 16, x0 = -w / 2, x1 = w / 2, top = -h;
    var g = V.g({ 'class': 'beaker' }, parent);
    var inner = 'M ' + x0 + ' ' + top + ' L ' + x0 + ' ' + (-r) + ' Q ' + x0 + ' 0 ' + (x0 + r) + ' 0 L ' + (x1 - r) + ' 0 Q ' + x1 + ' 0 ' + x1 + ' ' + (-r) + ' L ' + x1 + ' ' + top + ' Z';
    var cid = V.id('beaker');
    var cp = V.mk('clipPath', { id: cid }, g);
    V.mk('path', { d: inner }, cp);
    V.mk('path', { d: inner, fill: 'rgba(226,232,240,.35)' }, g);
    var lv = o.level != null ? o.level : 0.5;
    var liqG = V.g({ 'clip-path': 'url(#' + cid + ')' }, g);
    var liquid = V.mk('rect', { x: x0, y: -h * lv, width: w, height: h * lv + 2, fill: o.liquid || '#D6E6FF' }, liqG);
    var surface = V.mk('rect', { x: x0, y: -h * lv, width: w, height: 4, fill: o.surface || '#9BBCF5' }, liqG);
    for (var i = 1; i <= 4; i++) {
      var yy = -h * i / 5;
      V.mk('line', { x1: x1 - 26, x2: x1 - 8, y1: yy, y2: yy, stroke: '#94A3B8', 'stroke-width': 2 }, g);
    }
    V.mk('path', { d: 'M ' + (x0 - 12) + ' ' + (top - 6) + ' L ' + x0 + ' ' + (top + 10) + ' L ' + x0 + ' ' + (-r) + ' Q ' + x0 + ' 0 ' + (x0 + r) + ' 0 L ' + (x1 - r) + ' 0 Q ' + x1 + ' 0 ' + x1 + ' ' + (-r) + ' L ' + x1 + ' ' + top,
      fill: 'none', stroke: '#64748B', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
    return {
      g: g, liquid: liquid, surface: surface, h: h, w: w,
      /** tl.to(b.liquid, {attr: b.levelAttr(0.7)}); tl.to(b.surface, {attr: b.surfaceAttr(0.7)}, '<') */
      levelAttr: function (f) { return { y: -h * f, height: h * f + 2 }; },
      surfaceAttr: function (f) { return { y: -h * f }; }
    };
  };

  /* ---------- Спирт шамы (тірек — табанының ортасы) ---------- */
  V.spiritLamp = function (o, parent) {
    o = o || {};
    var g = V.g({ 'class': 'lamp' }, parent);
    var body = 'M -56 0 L 56 0 Q 72 -10 64 -40 Q 52 -80 18 -88 L -18 -88 Q -52 -80 -64 -40 Q -72 -10 -56 0 Z';
    var cid = V.id('lamp');
    var cp = V.mk('clipPath', { id: cid }, g);
    V.mk('path', { d: body }, cp);
    V.mk('path', { d: body, fill: 'rgba(226,232,240,.5)' }, g);
    V.mk('rect', { x: -80, y: -36, width: 160, height: 40, fill: '#EDE7F6', 'clip-path': 'url(#' + cid + ')' }, g);
    V.mk('path', { d: body, fill: 'none', stroke: '#64748B', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    V.mk('rect', { x: -18, y: -104, width: 36, height: 18, rx: 4, fill: '#94A3B8', stroke: '#64748B', 'stroke-width': 2 }, g);
    V.mk('rect', { x: -4, y: -122, width: 8, height: 20, rx: 2, fill: '#F5F5F4', stroke: '#A8A29E', 'stroke-width': 1.5 }, g);
    var flame = V.g({ 'class': 'flame', transform: 'translate(0 -122)' }, g);
    var fl = V.g(null, flame);
    V.mk('path', { d: 'M 0 -78 C 20 -50 24 -22 13 -6 C 7 2 -7 2 -13 -6 C -24 -22 -20 -50 0 -78 Z', fill: '#FDBA74', stroke: '#F97316', 'stroke-width': 2 }, fl);
    V.mk('path', { d: 'M 0 -54 C 11 -36 13 -18 7 -8 C 3 -3 -3 -3 -7 -8 C -13 -18 -11 -36 0 -54 Z', fill: '#FEF08A' }, fl);
    V.mk('path', { d: 'M -9 -6 C -6 2 6 2 9 -6 C 6 -14 -6 -14 -9 -6 Z', fill: '#93C5FD', opacity: 0.9 }, fl);
    return { g: g, flame: fl };
  };
  /** Жалынның «дірілі» — сабақ бойы фонда ойнайды (қадамға тәуелсіз) */
  V.flicker = function (flame) {
    return gsap.to(flame, { scaleY: 0.86, scaleX: 1.07, duration: 0.22, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' });
  };

  /* ---------- Электронды таразы (тірек — табанының ортасы; табақша үсті: panTop) ---------- */
  V.balance = function (o, parent) {
    o = o || {};
    var w = o.w || 280, hw = w / 2;
    var g = V.g({ 'class': 'balance' }, parent);
    V.mk('path', { d: 'M ' + (-hw) + ' 0 L ' + hw + ' 0 L ' + (hw - 14) + ' -74 L ' + (-hw + 14) + ' -74 Z', fill: '#E2E8F0', stroke: '#64748B', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    V.mk('rect', { x: -w * 0.33, y: -60, width: w * 0.66, height: 42, rx: 7, fill: '#0F172A' }, g);
    var display = V.text(o.value || '0,0 г', { x: w * 0.29, y: -39, size: 30, weight: 700, fill: '#86EFAC', anchor: 'end' }, g);
    V.mk('rect', { x: -10, y: -90, width: 20, height: 16, fill: '#94A3B8' }, g);
    V.mk('rect', { x: -hw * 0.86, y: -102, width: w * 0.86, height: 12, rx: 6, fill: '#CBD5E1', stroke: '#64748B', 'stroke-width': 2.5 }, g);
    return { g: g, display: display, panTop: -102 };
  };

  /* ---------- Үлес жолағы: масса — ұзындыққа пропорционал ----------
     o: x, y, w, h, total, segs: [{k, v, fill, text, sym, symColor, label}] */
  V.bar = function (o, parent) {
    var g = V.g({ 'class': 'fbar' }, parent);
    var res = { g: g, segs: {}, x: o.x, y: o.y, w: o.w, h: o.h };
    var cx = o.x;
    o.segs.forEach(function (s) {
      var sw = o.w * s.v / o.total;
      var sg = { x: cx, w: sw };
      sg.rect = V.mk('rect', { x: cx, y: o.y, width: sw, height: o.h, fill: s.fill, stroke: '#fff', 'stroke-width': 2 }, g);
      sg.val = V.text(s.label != null ? s.label : String(s.v), { x: cx + sw / 2, y: o.y + o.h / 2, size: o.valueSize || 28, weight: 800, fill: s.text || C.ink }, g);
      if (s.sym) sg.sym = V.text(s.sym, { x: cx + sw / 2, y: o.y - (o.symGap || 22), size: o.symSize || 25, weight: 700, fill: s.symColor || C.ink2 }, g);
      res.segs[s.k] = sg;
      cx += sw;
    });
    res.frame = V.mk('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: 'none', stroke: C.ink2, 'stroke-width': 2.5, rx: 3 }, g);
    return res;
  };

  /* ---------- Жүйелі жақша (x1..x2 аралығы; dir=1 — төмен, -1 — жоғары) ---------- */
  V.brace = function (o, parent) {
    var x1 = o.x1, x2 = o.x2, y = o.y, dir = o.dir || 1, d = dir * (o.depth || 12), xm = (x1 + x2) / 2, q = Math.min(16, (x2 - x1) / 4);
    var g = V.g({ 'class': 'brace' }, parent);
    var path = V.mk('path', {
      d: 'M ' + x1 + ' ' + y + ' Q ' + x1 + ' ' + (y + d) + ' ' + (x1 + q) + ' ' + (y + d) + ' L ' + (xm - q) + ' ' + (y + d) +
        ' Q ' + xm + ' ' + (y + d) + ' ' + xm + ' ' + (y + 2 * d) + ' Q ' + xm + ' ' + (y + d) + ' ' + (xm + q) + ' ' + (y + d) +
        ' L ' + (x2 - q) + ' ' + (y + d) + ' Q ' + x2 + ' ' + (y + d) + ' ' + x2 + ' ' + y,
      fill: 'none', stroke: o.stroke || C.ink2, 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }, g);
    var label = o.label != null ? V.text(o.label, { x: xm, y: y + 2 * d + dir * (o.gap || 22), size: o.size || 28, weight: 800, fill: o.fill || C.ink, key: o.key }, g) : null;
    return { g: g, path: path, label: label };
  };

  /* ---------- Тілсызық ---------- */
  V.arrow = function (o, parent) {
    var g = V.g({ 'class': 'arrow' }, parent);
    var col = o.color || C.ink2, sw = o.width || 3.5, hl = o.head || 14;
    var ang = Math.atan2(o.y2 - o.y1, o.x2 - o.x1);
    var ex = o.x2 - Math.cos(ang) * hl * 0.6, ey = o.y2 - Math.sin(ang) * hl * 0.6;
    V.mk('line', { x1: o.x1, y1: o.y1, x2: ex, y2: ey, stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-dasharray': o.dash }, g);
    var a1 = ang + Math.PI * 0.82, a2 = ang - Math.PI * 0.82;
    V.mk('polygon', { points: [o.x2, o.y2, o.x2 + Math.cos(a1) * hl, o.y2 + Math.sin(a1) * hl, o.x2 + Math.cos(a2) * hl, o.y2 + Math.sin(a2) * hl].map(function (v) { return v.toFixed(1); }).join(' '), fill: col }, g);
    return { g: g };
  };

  /* ---------- Периодтық кесте ----------
     Салыстырмалы атомдық массалар мектептегідей дөңгелектенген (Cu = 64, Cl = 35,5, Ba = 137).
     [Z, таңба, Ar, период, топ (ұзын пішін, 1–18)] */
  V.PT = [
    [1, 'H', 1, 1, 1], [2, 'He', 4, 1, 18],
    [3, 'Li', 7, 2, 1], [4, 'Be', 9, 2, 2], [5, 'B', 11, 2, 13], [6, 'C', 12, 2, 14], [7, 'N', 14, 2, 15], [8, 'O', 16, 2, 16], [9, 'F', 19, 2, 17], [10, 'Ne', 20, 2, 18],
    [11, 'Na', 23, 3, 1], [12, 'Mg', 24, 3, 2], [13, 'Al', 27, 3, 13], [14, 'Si', 28, 3, 14], [15, 'P', 31, 3, 15], [16, 'S', 32, 3, 16], [17, 'Cl', '35,5', 3, 17], [18, 'Ar', 40, 3, 18],
    [19, 'K', 39, 4, 1], [20, 'Ca', 40, 4, 2], [21, 'Sc', 45, 4, 3], [22, 'Ti', 48, 4, 4], [23, 'V', 51, 4, 5], [24, 'Cr', 52, 4, 6], [25, 'Mn', 55, 4, 7], [26, 'Fe', 56, 4, 8], [27, 'Co', 59, 4, 9],
    [28, 'Ni', 59, 4, 10], [29, 'Cu', 64, 4, 11], [30, 'Zn', 65, 4, 12], [31, 'Ga', 70, 4, 13], [32, 'Ge', 73, 4, 14], [33, 'As', 75, 4, 15], [34, 'Se', 79, 4, 16], [35, 'Br', 80, 4, 17], [36, 'Kr', 84, 4, 18],
    [37, 'Rb', 85, 5, 1], [38, 'Sr', 88, 5, 2], [47, 'Ag', 108, 5, 11], [50, 'Sn', 119, 5, 14], [53, 'I', 127, 5, 17],
    [56, 'Ba', 137, 6, 2], [80, 'Hg', 201, 6, 12], [82, 'Pb', 207, 6, 14]
  ];
  V.element = function (sym) {
    for (var i = 0; i < V.PT.length; i++) if (V.PT[i][1] === sym) return { z: V.PT[i][0], sym: sym, ar: V.PT[i][2], period: V.PT[i][3], group: V.PT[i][4] };
    return null;
  };

  /** Периодтық кестенің бір ұяшығы (тірек — ортасы). o: sym, z, ar, w, h */
  V.cell = function (o, parent) {
    var w = o.w || 110, h = o.h || 128;
    var g = V.g({ 'class': 'pt-cell' }, parent);
    var rect = V.mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: Math.min(10, w * 0.1), fill: o.fill || '#fff', stroke: o.stroke || '#94A3B8', 'stroke-width': o.strokeW || 2.5 }, g);
    var z = V.text(String(o.z), { x: -w / 2 + w * 0.09, y: -h / 2 + h * 0.15, size: Math.round(h * 0.15), weight: 600, fill: C.ink2, anchor: 'start' }, g);
    var sym = V.text(o.sym, { y: -h * 0.07, size: Math.round(h * 0.36), weight: 800, fill: C.ink }, g);
    var ar = V.text(String(o.ar), { y: h * 0.31, size: Math.round(h * 0.21), weight: 700, fill: o.arColor || C.ink }, g);
    return { g: g, rect: rect, sym: sym, ar: ar, z: z };
  };

  /** Периодтық кесте үзіндісі (ұзын пішін). o: periods (1–4), cw, ch, gap. Тірек — сол жақ жоғарғы бұрыш */
  V.periodicTable = function (o, parent) {
    o = o || {};
    var cw = o.cw || 52, ch = o.ch || 60, gap = o.gap || 4, periods = o.periods || 4;
    var g = V.g({ 'class': 'pt' }, parent), cells = {};
    V.PT.forEach(function (e) {
      if (e[3] > periods) return;
      var x = (e[4] - 1) * (cw + gap) + cw / 2, y = (e[3] - 1) * (ch + gap) + ch / 2;
      var c = V.cell({ sym: e[1], z: e[0], ar: e[2], w: cw, h: ch, strokeW: 1.5 });
      c.wrap = V.at(c.g, x, y, g);
      cells[e[1]] = c;
    });
    return { g: g, cells: cells, width: 18 * (cw + gap) - gap, height: periods * (ch + gap) - gap };
  };
})();
