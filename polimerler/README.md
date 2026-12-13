# Синтетикалық полимерлер — 11-сынып, 35 минут

Проекторға арналған слайд-сайт + жұмыс парағы + жауап кілті.

## Ашу

1. `index.html` файлын екі рет басыңыз (Chrome, Edge немесе Firefox). Интернет керек емес.
2. **F** немесе оң жақ төменгі бұрыштағы **⛶** батырма — толық экран. **N** — мұғалім жазбалары (уақыт, жауаптар, келесі слайд). **H** — барлық пернелер.
3. Слайдтың кез келген жерін тінтуірмен басса да келесі қадам ашылады.
4. Сабақ сағаты бірінші → басқанда іске қосылады (оң жақ жоғарғы бұрыш).

| Перне | Әрекет |
|---|---|
| → · Space · PageDown · слайдты басу | келесі қадам (кликер) |
| ← · PageUp | алдыңғы қадам |
| F · ⛶ батырма | толық экран |
| N | мұғалім жазбалары |
| T | таймерді бастау / тоқтату |
| ↑ / ↓ | таймерге ±15 с (есте сақталады) |
| M | дыбысты өшіру |
| B | қара экран |
| S | «қосымша» (ⓠ) слайдтарды өткізіп жіберу |
| 12 + Enter | 12-слайдқа өту |
| Shift+R | сабақ сағатын нөлдеу |

Слайдтар өздігінен жүрмейді: әр анимацияны мұғалім өзі ашады.
Блицте (43-слайд) 15 секунд біткенде дыбыс шығып, жауап өздігінен ашылады.

## Басып шығару

- `worksheet/Jumys-paragy.docx` — жұмыс парағы, A4, 2 бет (екі жақты басуға болады), ақ-қара принтерге арналған.
- `worksheet/Zhauap-kilti.docx` — жауап кілті (мұғалімге), 2 бет.

Word-та ашып, «Басып шығару» → A4, масштаб 100%.

## Сандарды өзгерту

Барлық есептің сандары мен тест сұрақтары `js/data.js` файлында. Слайдтар оны бірден оқиды.
Жұмыс парағын қайта жасау үшін (Node.js керек):

```bash
npm i docx playwright
node tools/make-figs.js        # формулалар мен құрылым суреттері → worksheet/img
node tools/build-worksheet.js  # → worksheet/*.docx
```

Слайдтарды тексеру (скриншоттар, қателер, артқа жүру): `node tools/shot.js <папка> 1 47`.

## Құрамы

- `index.html`, `css/`, `js/` — слайдтар (47 слайд, 6 блок). `js/data.js` — ортақ деректер.
- `vendor/` — GSAP 3 (gsap.com, тегін стандарт лицензия): анимациялар.
- `fonts/` — Nunito қарпі (SIL Open Font License).
- `worksheet/` — .docx файлдар және олардың суреттері.
- Барлық сурет SVG-мен осы сабаққа арнап салынған; интернеттен сурет алынған жоқ.

## «Білесің бе?» деректерінің көздері

- Көк-сағыз: https://en.wikipedia.org/wiki/Taraxacum_kok-saghyz ; https://pmc.ncbi.nlm.nih.gov/articles/PMC10144037
- Ридли және органикалық шыныдан көз линзасы (1949): https://blog.sciencemuseum.org.uk/a-visionary-innovation-harold-ridley-and-the-first-intra-ocular-surgery/
- Пенопласт ≈ 98% ауа: https://www.eps.co.uk/abouteps/composition.html ; https://www.designingbuildings.co.uk/wiki/Ten_facts_about_Expanded_Polystyrene_(EPS)_insulation_to_help_specifiers
- LEGO және ABS (1963 жылдан): https://lego.com/ms-my/sustainability/product-safety/materials ; https://www.compoundchem.com/2018/04/09/lego/
- Таңбалау кодтары (1–7, 20–22, 40–41, 50–51, 70–79, 80–99; ЕО 97/129/EC шешімі): https://en.wikipedia.org/wiki/Recycling_codes ; https://eur-lex.europa.eu/legal-content/LV/TXT/?uri=CELEX:31997D0129 ; https://www.gwp.co.uk/guides/recycling-codes/
- Тефлон (Планкетт, 1938), кевлар (Кволек, 1965), нейлон (Карозерс, 1935; тіс щеткасы 1938) — химия тарихының белгілі деректері.
