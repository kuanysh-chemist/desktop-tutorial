/* site.js — басты бет пен тақырып бетін catalog.js негізінде салады.
   Бетте <body data-page="home"> немесе <body data-page="topic" data-topic="kristallogidrattar"> болуы керек. */
(function () {
  'use strict';
  var Chem = window.Chem;
  var lang = Chem.getLang();
  function U(k) { return Chem.ui(k, lang); }
  function T(o) { return Chem.pick(o, lang); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function top(homeHref) {
    return '<div class="site-top"><a class="brand" href="' + homeHref + '">Химия<span> · олимпиада</span></a>' +
      '<div class="lang-sw"><button type="button" data-lang="kk" class="' + (lang === 'kk' ? 'is-on' : '') + '">ҚАЗ</button>' +
      '<button type="button" data-lang="ru" class="' + (lang === 'ru' ? 'is-on' : '') + '">РУС</button></div></div>';
  }
  function legend() {
    var colors = U('legend').map(function (r) { return '<div class="lrow"><span class="sw sw-' + r[0] + '"></span>' + Chem.rich(r[1]) + '</div>'; }).join('');
    var levels = [1, 2, 3, 4].map(function (l) { return '<div class="lrow">' + Chem.levelBadge(l, lang) + '</div>'; }).join('');
    var keys = '<table>' + U('helpRows').map(function (r) { return '<tr><td><kbd>' + esc(r[0]) + '</kbd></td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>';
    return '<div class="legend">' +
      '<div class="lbox"><h4>' + U('legendTitle') + '</h4>' + colors + '</div>' +
      '<div class="lbox"><h4>' + U('levelsTitle') + '</h4>' + levels + '</div>' +
      '<div class="lbox"><h4>' + U('keysTitle') + '</h4>' + keys + '</div></div>';
  }

  function renderHome(root) {
    var cards = Chem.CATALOG.topics.filter(function (t) { return !t.hidden; }).map(function (t) {
      var ready = t.examples.filter(function (e) { return e.ready; }).length;
      return '<a class="tcard" href="topics/' + t.id + '/index.html"><h3>' + Chem.rich(T(t.title)) + '</h3><p>' + Chem.rich(T(t.note)) + '</p>' +
        '<div class="meta">' + Chem.fmt(U('examplesCount'), { n: t.examples.length }) + ' · ' + Chem.fmt(U('readyCount'), { n: ready }) + '</div></a>';
    }).join('');
    root.innerHTML = '<div class="site">' + top('index.html') +
      '<section class="hero"><h1>' + U('siteTitle') + '</h1><p>' + U('siteSub') + '</p></section>' +
      '<div class="sec-title">' + U('topics') + '</div><div class="tcards">' + cards + '</div>' +
      '<div class="sec-title">' + U('legendTitle') + ' · ' + U('levelsTitle') + '</div>' + legend() +
      '<p class="foot-note">' + U('offline') + '</p></div>';
  }

  function renderTopic(root, id) {
    var t = Chem.catalog.topic(id);
    if (!t) { root.textContent = 'catalog.js ішінде тақырып жоқ: ' + id; return; }
    var list = t.examples.map(function (e) {
      var inner = '<div class="num">' + e.n + '<small>' + (lang === 'kk' ? 'мысал' : 'пример') + '</small></div>' +
        '<div><h3>' + Chem.rich(T(e.title)) + Chem.levelBadge(e.level, lang) + '</h3><p class="task">' + Chem.richPreview(T(e.task)) + '</p></div>' +
        '<span class="go">' + (e.ready ? U('open') + ' →' : U('soon')) + '</span>';
      var style = ' style="--lv:' + Chem.C.level[e.level] + '"';
      return e.ready ? '<a class="ecard" href="' + Chem.catalog.file(e) + '"' + style + '>' + inner + '</a>'
        : '<div class="ecard is-off"' + style + '>' + inner + '</div>';
    }).join('');
    document.title = T(t.title) + ' · ' + U('siteTitle');
    root.innerHTML = '<div class="site">' + top('../../index.html') +
      '<div class="crumbs"><a href="../../index.html">‹ ' + U('home') + '</a></div>' +
      '<section class="hero"><h1>' + Chem.rich(T(t.title)) + '</h1><p>' + Chem.rich(T(t.note)) + '</p></section>' +
      '<div class="elist">' + list + '</div>' +
      '<div class="sec-title">' + U('legendTitle') + ' · ' + U('levelsTitle') + '</div>' + legend() + '</div>';
  }

  function render() {
    document.documentElement.lang = lang;
    var root = document.getElementById('app'), page = document.body.getAttribute('data-page');
    if (page === 'topic') renderTopic(root, document.body.getAttribute('data-topic'));
    else { renderHome(root); document.title = U('siteTitle'); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]');
    if (!b) return;
    lang = b.getAttribute('data-lang');
    Chem.saveLang(lang);
    render();
  });
  render();
})();
