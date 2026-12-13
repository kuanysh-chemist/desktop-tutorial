/* Кіріспе: 1–2-слайдтар */
(function () {
  var P = window.P;
  var B = 'Кіріспе';

  /* 1. Тақырып: моншақтар жиналып тізбек түзеді */
  var N1 = 14;
  var chainPts = [];
  for (var i = 0; i < N1; i++) chainPts.push([230 + i * 88, 690 + Math.sin(i * 0.8) * 34]);
  var scatter = [[120, 140], [1480, 120], [260, 820], [1500, 760], [80, 470], [1530, 440], [420, 120], [1180, 840], [700, 860], [1330, 170], [180, 660], [1440, 620], [900, 110], [560, 800]];

  P.add({
    id: 'title', name: 'Тақырып', block: B, time: 30, type: 'content',
    notes: 'Сәлемдесу. Тақырыпты жариялау. «Бүгін біз айналамыздағы заттардың 3 құпиясын ашамыз». <b>0:30</b>. Бірінші → пернесі сабақ сағатын іске қосады.',
    html: function () {
      var beads = '', bonds = '';
      for (var j = 0; j < N1 - 1; j++) bonds += '<line class="bond" x1="' + chainPts[j][0] + '" y1="' + chainPts[j][1] + '" x2="' + chainPts[j + 1][0] + '" y2="' + chainPts[j + 1][1] + '" stroke="#14213d" stroke-width="8" stroke-linecap="round"/>';
      for (var k = 0; k < N1; k++) beads += '<g class="b1">' + P.bead(0, 0, 30, k % 2 ? '#2f6fed' : '#3f7ff5') + '</g>';
      return '<svg class="abs" style="inset:0" width="1600" height="900" viewBox="0 0 1600 900">' + bonds + beads + '</svg>' +
        '<div class="abs center" style="left:0;right:0;top:220px">' +
        '<div class="t-sm muted" style="letter-spacing:3px">ХИМИЯ · 11-СЫНЫП</div>' +
        '<div style="font-size:112px;font-weight:900;line-height:1.05;margin-top:14px">Синтетикалық<br><span style="color:var(--blue)">полимерлер</span></div></div>' +
        '<div class="abs center t-sm goals" style="left:0;right:0;top:560px;opacity:0">Полимер қалай түзіледі? · Қалай жіктеледі? · n қалай есептеледі?</div>';
    },
    init: function (root) {
      P.$$(root, '.b1').forEach(function (g, j) { gsap.set(g, { x: scatter[j][0], y: scatter[j][1] }); });
      gsap.set(P.$$(root, '.bond'), { drawSVG: '0%' });
    },
    steps: [
      function (tl, root) {
        P.$$(root, '.b1').forEach(function (g, j) {
          tl.to(g, { x: chainPts[j][0], y: chainPts[j][1], duration: 0.9, ease: 'back.out(1.4)' }, j * 0.05);
        });
        tl.to(P.$$(root, '.bond'), { drawSVG: '100%', duration: 0.25, stagger: 0.06 }, 0.9);
        tl.to(P.$(root, '.goals'), { opacity: 1, duration: 0.5 }, 1.4);
      }
    ]
  });

  /* 2. Бұлардың ортақ қасиеті не? */
  var objs = [
    ['bag', 'Пакет', 'полиэтилен'],
    ['bottle', 'Бөтелке', 'ПЭТ (лавсан)'],
    ['sneaker', 'Кроссовка', 'каучук, сополимер'],
    ['pan', 'Тефлон таба', 'тефлон'],
    ['jacket', 'Куртка', 'нейлон, полиэфир']
  ];
  P.add({
    id: 'objects', name: 'Бұлардың ортақ қасиеті не?', block: B, time: 90, type: 'question',
    title: 'Бұлардың ортақ қасиеті не?',
    notes: 'Мүмкін болса, нақты пакет пен бөтелкені қолға алып көрсетіңіз. 3–4 оқушының болжамын тыңдаңыз («пластик», «жасанды», «жеңіл»...). Сосын жауапты ашыңыз. <b>1:30</b>',
    answer: 'Бәрі полимерлерден жасалған.',
    html: function () {
      var h = '<div class="abs" style="left:60px;right:60px;top:250px;display:flex;justify-content:space-around">';
      objs.forEach(function (o) {
        h += '<div class="obj center" style="width:260px;opacity:0">' + P.iconSvg(o[0], 220) +
          '<div class="t" style="margin-top:6px">' + o[1] + '</div>' +
          '<div class="t-sm c-blue lbl" style="opacity:0;margin-top:4px">' + o[2] + '</div></div>';
      });
      h += '</div><div class="abs center stamp" style="left:0;right:0;top:640px;opacity:0">' +
        '<span class="box-ans t-lg" style="display:inline-block">Бәрі — <span class="c-purple">ПОЛИМЕРЛЕР</span>!</span></div>';
      return h;
    },
    steps: [
      function (tl, root) {
        tl.fromTo(P.$$(root, '.obj'), { opacity: 0, y: 60, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.7)', stagger: 0.3 });
      },
      function (tl, root) {
        tl.fromTo(P.$(root, '.stamp'), { opacity: 0, scale: 2.2, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' });
        tl.fromTo(P.$$(root, '.lbl'), { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.12 }, 0.4);
      }
    ]
  });
})();
