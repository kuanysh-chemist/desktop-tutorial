/* Қорытынды: 42–46-слайдтар (блиц, тест, рефлексия, үй тапсырмасы) */
(function () {
  var P = window.P;
  var B = 'Қорытынды';
  var K = '#14213d';

  function fade(tl, el, at, d) { tl.fromTo(el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: d || 0.45 }, at); }

  /* ---------- 42. ⚡ Блиц: әр сұраққа 15 секунд ---------- */
  var BQ = P.DATA.blitz;
  var blitzSteps = [];
  BQ.forEach(function (q, i) {
    // сұрақ: таймер іске қосылады
    blitzSteps.push(function (tl, root, S, o) {
      tl.to(P.$$(root, '.bq, .ba, .intro'), { opacity: 0, duration: 0.2 }, 0);
      tl.to(P.$(root, '.timer'), { opacity: 1, duration: 0.2 }, 0);
      tl.fromTo(P.$(root, '.bq' + i), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.2);
      tl.to(P.$$(root, '.blitz-n span')[i], { backgroundColor: '#e63946', color: '#fff', scale: 1.15, duration: 0.2 }, 0);
      if (!o.instant) { S.activeTimer.reset(); S.activeTimer.start(); }
    });
    // жауап: уақыт біткенде өздігінен, не → басқанда
    blitzSteps.push(function (tl, root, S, o) {
      if (!o.instant) S.activeTimer.pause();
      tl.fromTo(P.$(root, '.ba' + i), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(2)' });
      tl.to(P.$$(root, '.blitz-n span')[i], { backgroundColor: '#1f9d8b', color: '#fff', scale: 1, duration: 0.2 }, 0);
    });
  });
  P.add({
    id: 'blitz', name: '⚡ Блиц', block: B, time: 100, type: 'blitz',
    title: 'Блиц: 15 секунд!',
    notes: 'Әр сұраққа 15 секунд. → сұрақты ашады және таймерді қосады; уақыт біткенде дыбыс шығып, жауап <b>өздігінен</b> ашылады. Ерте жауап берсе — → басып, жауапты бірден ашыңыз. M — дыбысты өшіру, T — таймерді тоқтату. <b>1:40</b>',
    html: function () {
      var h = '<div class="abs center intro" style="left:0;right:0;top:300px"><div class="t-xl c-red">⚡ ' + BQ.length + ' сұрақ</div>' +
        '<div class="t" style="margin-top:20px">әрқайсысына — 15 секунд. Дайынсыңдар ма?</div></div>';
      BQ.forEach(function (q, i) {
        h += '<div class="blitz-q bq bq' + i + '" style="top:180px;opacity:0">' + q.q + '</div>' +
          '<div class="blitz-a ba ba' + i + '" style="top:600px;opacity:0">' + P.chem(q.a) + '</div>';
      });
      h += '<div class="blitz-n">' + BQ.map(function (q, i) { return '<span>' + (i + 1) + '</span>'; }).join('') + '</div>';
      return h;
    },
    init: function (root, S) {
      var t = S.timer(root, {
        seconds: 15, size: 200, small: true, color: '#e63946',
        onEnd: function () {
          var st = P.deck.state();
          if (P.slides[st.idx].id === 'blitz' && st.step % 2 === 1) {
            S.later(function () {
              var s2 = P.deck.state();
              if (P.slides[s2.idx].id === 'blitz' && s2.step === st.step) P.deck.next();
            }, 600);
          }
        }
      });
      t.el.style.left = '700px'; t.el.style.top = '345px'; t.el.style.opacity = '0';
    },
    steps: blitzSteps
  });

  /* ---------- 43. 📝 5-тапсырма: ҰБТ тест ---------- */
  P.worksheetSlide({
    task: 5, block: B, time: 90, seconds: 90, page: 2,
    title: 'ҰБТ форматындағы тест',
    items: [['5', P.DATA.test.length + ' сұрақ, әрқайсысында бір ғана дұрыс жауап. Әріпті дөңгелекке ал.']],
    notes: 'Бес сұрақ, A–E. Тез бітіргендер үй тапсырмасын (6) қарай бастайды. <b>1:30</b>'
  });

  /* ---------- 44. Тест жауаптары ---------- */
  var LET = ['A', 'B', 'C', 'D', 'E'];
  P.add({
    id: 'chk5', name: 'Тест жауаптарын тексеру', block: B, time: 30, type: 'check', task: 5,
    title: 'Тестті тексер',
    notes: 'Әр басқан сайын бір сұрақтың дұрыс жауабы ашылады. «Кім ' + LET[P.DATA.test[0].ok] + ' деп белгіледі?» — қол көтертіңіз. Дұрыс жауаптар: ' +
      P.DATA.test.map(function (t, j) { return (j + 1) + '–' + LET[t.ok]; }).join(', ') + '. <b>0:30</b>',
    html: function () {
      return '<div class="abs" style="left:70px;top:185px;width:1460px">' + P.DATA.test.map(function (t, j) {
        return '<div class="test-row" style="margin-bottom:34px;font-size:34px"><span class="qn">' + (j + 1) + '</span>' +
          '<span style="width:520px;flex:none">' + t.s + '</span>' +
          LET.map(function (l, k) { return '<span class="opt o' + j + (k === t.ok ? ' okk' : '') + '">' + l + '</span>'; }).join('') +
          '<span class="ta ta' + j + ' c-teal" style="opacity:0;margin-left:12px;white-space:nowrap;font-size:30px;flex:none">' + t.o[t.ok] + (t.sol ? ' <span class="muted t-xs">(' + t.sol + ')</span>' : '') + '</span></div>';
      }).join('') + '</div>';
    },
    steps: P.DATA.test.map(function (t, j) {
      return function (tl, root) {
        var ok = P.$(root, '.o' + j + '.okk');
        tl.to(ok, { backgroundColor: '#1f9d8b', borderColor: '#1f9d8b', color: '#fff', scale: 1.15, duration: 0.3, ease: 'back.out(3)' });
        tl.to(ok, { scale: 1, duration: 0.2 });
        tl.fromTo(P.$(root, '.ta' + j), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.35 }, 0.2);
      };
    })
  });

  /* ---------- 45. Рефлексия ---------- */
  var prompts = ['Бүгін мен … білдім.', 'Маған … қиын болды.', 'Ең қызық дерек — …'];
  var votes = [['👍', 'Бәрін түсіндім'], ['✋', 'Сұрағым бар'], ['👎', 'Қайталау керек']];
  P.add({
    id: 'reflect', name: 'Рефлексия', block: B, time: 40, type: 'content',
    title: 'Сабақ саған қалай болды?',
    notes: 'Екі-үш оқушы сөйлемді ауызша аяқтайды. Сосын бәрі бір белгіні көрсетеді (қолмен: бас бармақ жоғары / алақан / бас бармақ төмен). Соңында жұмыс парағындағы өзін-өзі бағалау жолын толтырады. <b>0:40</b>',
    html: function () {
      return '<div class="abs" style="left:70px;right:70px;top:175px;display:flex;gap:26px">' + prompts.map(function (p) {
        return '<div class="card pr t" style="flex:1;padding:26px 28px;opacity:0">' + p + '</div>';
      }).join('') + '</div>' +
        '<div class="abs" style="left:0;right:0;top:390px;display:flex;justify-content:center;gap:90px">' + votes.map(function (v) {
          return '<div class="vt center" style="opacity:0"><div style="font-size:130px;line-height:1.1">' + v[0] + '</div><div class="t-sm">' + v[1] + '</div></div>';
        }).join('') + '</div>' +
        '<div class="abs t-sm ws center" style="left:0;right:0;top:700px;opacity:0">✍ Жұмыс парағының соңындағы <b>өзіңді бағала</b> жолын толтыр.</div>';
    },
    steps: [
      function (tl, root) { tl.fromTo(P.$$(root, '.pr'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.2 }); },
      function (tl, root) {
        tl.fromTo(P.$$(root, '.vt'), { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.18, ease: 'back.out(2.2)' });
        fade(tl, P.$(root, '.ws'), 0.8);
      }
    ]
  });

  /* ---------- 46. Үй тапсырмасы, суреттер авторлары, рахмет ---------- */
  P.add({
    id: 'home', name: 'Үй тапсырмасы және рахмет', block: B, time: 30, type: 'content',
    title: '🏠 Үйге: 6-тапсырма',
    notes: 'Үй тапсырмасы — жұмыс парағының 2-бетіндегі сұр жақтаудағы 6-тапсырма. Деректер көздері (мұғалімге): көк-сағыз — en.wikipedia.org/wiki/Taraxacum_kok-saghyz; Ридли — Science Museum блогы; пенопласт — eps.co.uk; LEGO — lego.com (materials). Толық тізім — README.md. <b>0:30</b>',
    html: function () {
      var t6 = P.DATA.task6;
      var items = [['а)', t6.polymer + ': n = ' + P.num(t6.n) + '. M<sub>r</sub> = ?'], ['ә)', 'Лавсан алу теңдеуін жаз.'], ['б)', 'Үйіңнен 3 полимер бұйым тауып, кестені толтыр.']];
      return '<div class="abs card" style="left:70px;width:900px;top:175px;padding:26px 32px">' + items.map(function (it) {
        return '<div class="t" style="display:flex;gap:18px;margin-bottom:16px"><span class="pill cyr" style="background:#7b2cbf;color:#fff;flex:none">' + it[0] + '</span><span>' + it[1] + '</span></div>';
      }).join('') + '<div class="t-xs muted">📄 Жұмыс парағы, 2-бет · сұр жақтау</div></div>' +
        '<svg class="abs" style="left:1010px;top:170px" width="540" height="380" viewBox="0 0 540 380">' +
        [0, 1, 2, 3, 4, 5, 6, 7].map(function (j) {
          var x = 60 + j * 60, y = 190 + 70 * Math.sin(j * 0.9);
          return '<g class="tb">' + P.bead(x, y, 26, j % 2 ? '#fb8500' : '#2f6fed', '') + '</g>';
        }).join('') + '</svg>' +
        '<div class="abs center thx" style="left:1010px;width:540px;top:420px;font-size:96px;font-weight:900;color:#e63946;opacity:0">Рахмет!</div>' +
        '<div class="abs t-xs muted cred" style="left:70px;right:70px;top:640px;padding:18px 24px;border-top:3px solid #e8ecf4;opacity:0">' +
        '<b>Суреттер:</b> барлық сурет пен анимация осы сабаққа арнап SVG-мен салынды; интернеттен сурет алынған жоқ.<br>' +
        '<b>Кітапханалар:</b> GSAP — gsap.com (тегін стандарт лицензия) · Nunito қарпі — SIL Open Font License.</div>';
    },
    init: function (root) { gsap.set(P.$$(root, '.tb'), { opacity: 0, y: -300 }); },
    steps: [function (tl, root) {
      tl.to(P.$$(root, '.tb'), { opacity: 1, y: 0, duration: 0.8, ease: 'bounce.out', stagger: 0.08 });
      tl.fromTo(P.$(root, '.thx'), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, 0.7);
      fade(tl, P.$(root, '.cred'), 1.0);
    }]
  });
})();
