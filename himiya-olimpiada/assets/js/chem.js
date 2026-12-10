/* chem.js — ортақ көмекшілер: түстер, тіл, интерфейс мәтіндері, химиялық формулалар.
   Қарапайым <script> ретінде қосылады (ES-модуль емес), file:// арқылы да жұмыс істейді. */
(function () {
  'use strict';
  var Chem = window.Chem = window.Chem || {};

  /* ---------- Түстер (CSS-тегі --айнымалылармен бірдей болуы керек) ---------- */
  Chem.C = {
    ink: '#14202E', ink2: '#475569', mute: '#94A3B8', line: '#CBD5E1', bg: '#F8FAFC', panel: '#FFFFFF',
    // тұз (сусыз бөлік) — янтарь
    salt: '#B45309', saltFill: '#F59E0B', saltFill1: '#D97706', saltFill3: '#FBBF24', saltSoft: '#FDECC8',
    // су — көк
    water: '#1D4ED8', waterFill: '#3B82F6', waterLight: '#BFDBFE', waterSoft: '#DBE8FE',
    // белгісіз шама (x, Me) — күлгін
    unk: '#7C3AED', unkFill: '#A78BFA', unkSoft: '#EDE5FF',
    // жауап — жасыл, қате — қызыл, қадам белгісі — көкшіл-жасыл (teal)
    ans: '#15803D', ansSoft: '#DCFCE7', err: '#DC2626', errSoft: '#FEE2E2',
    step: '#0F766E', stepSoft: '#D5F5EF',
    // қиындық деңгейлері: 1 жеңіл, 2 орташа, 3 қиын, 4 олимпиадалық
    level: ['', '#16A34A', '#2563EB', '#EA580C', '#DC2626']
  };

  /* ---------- Тіл ---------- */
  Chem.getLang = function () {
    var m = /[?&]lang=(kk|ru)\b/.exec(location.search);
    if (m) { Chem.saveLang(m[1]); return m[1]; }
    try {
      var v = localStorage.getItem('chem.lang');
      if (v === 'kk' || v === 'ru') return v;
    } catch (e) { /* localStorage жоқ болса — әдепкі тіл */ }
    return 'kk';
  };
  Chem.saveLang = function (l) { try { localStorage.setItem('chem.lang', l); } catch (e) { /* елемейміз */ } };
  /** {kk:'..', ru:'..'} нысанынан керекті тілдегі мәтінді алады */
  Chem.pick = function (o, lang) {
    if (o == null) return '';
    if (typeof o !== 'object') return String(o);
    if (o[lang] != null) return o[lang];
    return o.kk != null ? o.kk : '';
  };
  /** 'Қадам {a} / {b}' сияқты үлгіге мән қояды */
  Chem.fmt = function (s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  };
  /** 0.36 → '0,36' (ондық үтір) */
  Chem.num = function (v, d) {
    var s = d == null ? String(v) : Number(v).toFixed(d);
    return s.replace('.', ',');
  };

  /* ---------- Интерфейс мәтіндері ---------- */
  Chem.UI = {
    kk: {
      siteTitle: 'Химия олимпиадасына дайындық',
      siteSub: '«Дарын» олимпиадасының қалалық кезеңі · 7–8-сынып · жазбаша есептер',
      topics: 'Тақырыптар', home: 'Басты бет', open: 'Ашу', soon: 'дайындалуда',
      examplesCount: '{n} мысал', readyCount: '{n} дайын',
      exampleN: '{n}-мысал', stepN: '{n}-қадам.', step: 'Қадам', stepOf: 'Қадам {a} / {b}',
      given: 'Берілгені:', find: 'Табу керек:', answer: 'Жауабы:',
      think: 'Ойлан!', mistake: 'Жиі кездесетін қате', practice: 'Өзің шешіп көр', check: 'Тексеру',
      revealHint: 'Жауабын көру үшін → басыңыз',
      prevEx: 'Алдыңғы мысал', nextEx: 'Келесі мысал', topicList: 'Мысалдар тізімі',
      prevStep: 'Алдыңғы қадам (←)', nextStep: 'Келесі қадам (→)', replay: 'Қадамды қайта ойнату (R)',
      fullscreen: 'Толық экран (F)', help: 'Пернелер (H)', lang: 'Тіл (L)',
      levels: ['', 'Жеңіл', 'Орташа', 'Қиын', 'Олимпиадалық'],
      sections: { cond: 'Шарт', given: 'Берілгені', model: 'Модель', solve: 'Шешім', answer: 'Жауап', check: 'Тексеру', extra: 'Қосымша' },
      regionModel: 'Модель', regionNotes: 'Шешім',
      helpTitle: 'Басқару',
      helpRows: [
        ['→ · Space · PageDown', 'келесі қадам'],
        ['← · PageUp', 'алдыңғы қадам'],
        ['R', 'қадамды қайта ойнату'],
        ['F', 'толық экран'],
        ['B немесе .', 'қара экран (тағы бір басу — қайтару)'],
        ['Home · End', 'беттің басы · соңы'],
        ['L', 'тіл: ҚАЗ / РУС'],
        ['H', 'осы көмек'],
        ['Телефон, тақта', 'оң жақты түрту — келесі, сол жақ шетін түрту — алдыңғы; саусақпен сырғытуға болады']
      ],
      helpClose: 'Жабу (Esc)',
      legendTitle: 'Түстердің мағынасы',
      legend: [['salt', 'тұз (сусыз бөлік)'], ['water', 'су, H₂O'], ['unk', 'белгісіз шама: x, Me'], ['ans', 'жауап'], ['err', 'қате жол']],
      levelsTitle: 'Қиындық деңгейі',
      keysTitle: 'Сабақта басқару',
      offline: 'Сайт интернетсіз жұмыс істейді: index.html файлын екі рет басу жеткілікті.'
    },
    ru: {
      siteTitle: 'Подготовка к олимпиаде по химии',
      siteSub: 'Городской этап олимпиады «Дарын» · 7–8 класс · письменные задачи',
      topics: 'Темы', home: 'Главная', open: 'Открыть', soon: 'готовится',
      examplesCount: 'примеров: {n}', readyCount: 'готово: {n}',
      exampleN: 'Пример {n}', stepN: 'Шаг {n}.', step: 'Шаг', stepOf: 'Шаг {a} / {b}',
      given: 'Дано:', find: 'Найти:', answer: 'Ответ:',
      think: 'Подумай!', mistake: 'Частая ошибка', practice: 'Реши сам', check: 'Проверка',
      revealHint: 'Чтобы увидеть ответ, нажмите →',
      prevEx: 'Предыдущий пример', nextEx: 'Следующий пример', topicList: 'Список примеров',
      prevStep: 'Предыдущий шаг (←)', nextStep: 'Следующий шаг (→)', replay: 'Повторить шаг (R)',
      fullscreen: 'Полный экран (F)', help: 'Клавиши (H)', lang: 'Язык (L)',
      levels: ['', 'Лёгкий', 'Средний', 'Сложный', 'Олимпиадный'],
      sections: { cond: 'Условие', given: 'Дано', model: 'Модель', solve: 'Решение', answer: 'Ответ', check: 'Проверка', extra: 'Дополнительно' },
      regionModel: 'Модель', regionNotes: 'Решение',
      helpTitle: 'Управление',
      helpRows: [
        ['→ · Space · PageDown', 'следующий шаг'],
        ['← · PageUp', 'предыдущий шаг'],
        ['R', 'повторить шаг'],
        ['F', 'полный экран'],
        ['B или .', 'чёрный экран (ещё раз — вернуть)'],
        ['Home · End', 'начало · конец страницы'],
        ['L', 'язык: ҚАЗ / РУС'],
        ['H', 'эта справка'],
        ['Телефон, доска', 'касание справа — дальше, у левого края — назад; можно листать пальцем']
      ],
      helpClose: 'Закрыть (Esc)',
      legendTitle: 'Что означают цвета',
      legend: [['salt', 'соль (безводная часть)'], ['water', 'вода, H₂O'], ['unk', 'неизвестное: x, Me'], ['ans', 'ответ'], ['err', 'ошибочный путь']],
      levelsTitle: 'Уровень сложности',
      keysTitle: 'Управление на уроке',
      offline: 'Сайт работает без интернета: достаточно дважды щёлкнуть файл index.html.'
    }
  };
  Chem.ui = function (key, lang) {
    var d = Chem.UI[lang] || Chem.UI.kk;
    return d[key] != null ? d[key] : (Chem.UI.kk[key] != null ? Chem.UI.kk[key] : key);
  };

  /* ---------- Химиялық формулалар ----------
     'CuSO4·5H2O' → CuSO<sub>4</sub>·5H<sub>2</sub>O
     Ереже: латын әрпінен немесе ')' белгісінен кейінгі цифр — төменгі индекс.
     Коэффициент (·5H2O ішіндегі 5) қалыпты жазылады. Заряд: 'SO4^2-' → SO₄²⁻. */
  Chem.formula = function (s) {
    return String(s)
      .replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>')
      .replace(/\^(\d*)([+\-−])/g, function (m, n, sg) { return '<sup>' + n + (sg === '-' ? '−' : sg) + '</sup>'; });
  };

  /* ---------- Белгіленген мәтін (rich) ----------
     {spec|мәтін} — түрлі-түсті немесе кілтті үзік:
       {salt|CuSO4}  {water|5H2O}  {unk|x}  {ans|..}  {err|..}  {mute|..}  {b|қалың}  {step|1-қадам.}
       {#key salt|..} — data-k="key" атрибуты (анимацияда табу үшін)
       {hl salt|..}  — шартта түспен «маркер» арқылы белгіленетін үзік
       {#cu slot salt|64|Cu} — «ұя»: алдымен үзік сызықты орын (Cu), кейін оған сан (64) ұшып келеді
     Қалған мәтіндегі формулалар автоматты түрде индекстеледі. HTML тегтеріне тиіспейді. */
  var CLS = { salt: 'c-salt', water: 'c-water', unk: 'c-unk', ans: 'c-ans', err: 'c-err', mute: 'c-mute',
    step: 'c-step', b: 'b', nw: 'nw', strike: 'strike', hl: 'hl', big: 'big' };
  function plain(s) {
    return String(s).split(/(<[^>]+>)/).map(function (p, i) { return i % 2 ? p : Chem.formula(p); }).join('');
  }
  function token(spec, content) {
    var key = null, cls = [], slot = false;
    spec.trim().split(/\s+/).forEach(function (p) {
      if (!p) return;
      if (p.charAt(0) === '#') key = p.slice(1);
      else if (p === 'slot') slot = true;
      else cls.push(CLS[p] || p);
    });
    var a = key ? ' data-k="' + key + '"' : '';
    if (slot) {
      var parts = content.split('|');
      return '<span class="slot ' + cls.join(' ') + '"' + a + '><span class="val">' + plain(parts[0]) +
        '</span><span class="ph">' + plain(parts[1] != null ? parts[1] : '?') + '</span></span>';
    }
    return '<span class="' + cls.join(' ') + '"' + a + '>' + plain(content) + '</span>';
  }
  Chem.rich = function (str) {
    if (str == null) return '';
    str = String(str);
    var re = /\{([^|{}]*)\|([^{}]*)\}/g, out = '', last = 0, m;
    while ((m = re.exec(str))) {
      out += plain(str.slice(last, m.index)) + token(m[1], m[2]);
      last = re.lastIndex;
    }
    return out + plain(str.slice(last));
  };
  /** Белгілерсіз нұсқа (тізімдердегі қысқа көрініс үшін): түстер сақталады, кілттер мен ұялар алынады */
  Chem.richPreview = function (str) {
    var s = String(str || '').replace(/\{([^|{}]*)\|([^{}]*)\}/g, function (m, spec, content) {
      var cls = spec.split(/\s+/).filter(function (p) { return p && p.charAt(0) !== '#' && p !== 'slot' && p !== 'hl'; });
      var c = content.split('|')[0];
      return cls.length ? '{' + cls.join(' ') + '|' + c + '}' : c;
    });
    return Chem.rich(s.replace(/\sdata-k="[^"]*"/g, ''));
  };

  /* ---------- Белгішелер (SVG мәтін ретінде) ---------- */
  Chem.flask = function (color, filled) {
    var f = filled ? color : 'none', s = filled ? color : '#94A3B8';
    return '<svg class="flask" viewBox="0 0 24 28" aria-hidden="true"><path d="M9 2h6M10 2v8L3.5 22.5A2.5 2.5 0 0 0 5.7 26h12.6a2.5 2.5 0 0 0 2.2-3.5L14 10V2" fill="' + f +
      '" stroke="' + s + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  };
  /** Қиындық белгісі: толған колбалар саны = деңгей, түсі = деңгей түсі, қасында сөзі */
  Chem.levelBadge = function (level, lang) {
    var c = Chem.C.level[level] || Chem.C.mute, html = '';
    for (var i = 1; i <= 4; i++) html += Chem.flask(c, i <= level);
    return '<span class="level" style="--lv:' + c + '">' + html + '<span class="level-name">' +
      Chem.ui('levels', lang)[level] + '</span></span>';
  };
  Chem.ICONS = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10h1.5M10 10h1.5M14 10h1.5M18 10h.5M7 14h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L2 20h20L12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5M12 17.4v.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    cross: '<svg class="mk mk-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
    check: '<svg class="mk mk-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
})();
