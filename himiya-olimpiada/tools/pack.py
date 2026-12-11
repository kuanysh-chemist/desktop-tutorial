#!/usr/bin/env python3
"""Интернетсіз қолдануға арналған буманы жинайды: dist/himiya-olimpiada.zip

Іске қосу (жоба папкасынан):  python3 tools/pack.py
Бумаға тек сайтқа керек файлдар кіреді (dev/, tools/, шаблон, CLAUDE.md кірмейді).
Архив ішінде бір папка болады: himiya-olimpiada/ → index.html, assets/, topics/, vendor/.
Әр жаңа мысалдан кейін қайта жинап, commit жасаңыз."""
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'dist', 'himiya-olimpiada.zip')
INCLUDE = ['index.html', 'assets', 'vendor', 'topics']
SKIP_DIRS = {'_template'}  # шаблон тек әзірлеуге керек

README = """Химия олимпиадасына дайындық — интернетсіз нұсқа
=================================================

1. Осы архивті толық ашыңыз: тышқанның оң жақ батырмасы → «Барлығын шығару» (Extract All).
2. Шыққан himiya-olimpiada папкасындағы index.html файлын екі рет басыңыз.
3. Сайт браузерде ашылады. Интернет керек емес. Папканы флешкаға көшіріп, кез келген компьютерде ашуға болады.

Басқару: → / Space / PageDown — келесі қадам; ← / PageUp — алдыңғы; R — қайта ойнату; F — толық экран; B — қара экран.

---

Подготовка к олимпиаде по химии — офлайн-версия

1. Полностью распакуйте архив: правая кнопка мыши → «Извлечь все».
2. Откройте index.html в папке himiya-olimpiada двойным щелчком.
3. Сайт работает без интернета. Папку можно скопировать на флешку и открыть на любом компьютере.
"""


def files():
    for top in INCLUDE:
        p = os.path.join(ROOT, top)
        if os.path.isfile(p):
            yield top
            continue
        for d, dirs, names in os.walk(p):
            dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS and not x.startswith('.'))
            for n in sorted(names):
                if not n.startswith('.'):
                    yield os.path.relpath(os.path.join(d, n), ROOT)


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    n = 0
    with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.writestr(zipfile.ZipInfo('himiya-olimpiada/README.txt', (2026, 1, 1, 0, 0, 0)), README.replace('\n', '\r\n'), zipfile.ZIP_DEFLATED)
        for rel in files():
            info = zipfile.ZipInfo('himiya-olimpiada/' + rel.replace(os.sep, '/'), (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            with open(os.path.join(ROOT, rel), 'rb') as f:
                z.writestr(info, f.read())
            n += 1
    print('%s — %d файл, %.0f КБ' % (os.path.relpath(OUT, ROOT), n + 1, os.path.getsize(OUT) / 1024))


if __name__ == '__main__':
    main()
