# Ответы программы приёмки
Пишет программа, руками не менять. Свежее – сверху.

## 02.01.2027 13:28 – ЕСТЬ ЧТО ИСПРАВИТЬ
Проверено до записи d5b04b0aee06.
- НЕ ПРИНЯТО: полные проверки сайта не прошли, сайт прежний. Почини и запиши в свою линию, проверка повторится сама.
  - e2e (chromium, 1/2): Process completed with exit code 1.
  - e2e (chromium, 1/2):   1) [chromium] › e2e/site.spec.js:1021:1 › прописи по одной: на телефоне листы видны сразу, ссылки на цифру и тетрадку верные 

    Retry #1 ───────────────────────────────────────────────────────────────────────────────────────
    Error: shablony/propisi-bukvy/

    expect(received).toBeLessThan(expected)

    Expected: < 660
    Received:   695.09375

      1023 |   for (const [path, first] of
  - e2e (chromium, 1/2):   1) [chromium] › e2e/site.spec.js:1021:1 › прописи по одной: на телефоне листы видны сразу, ссылки на цифру и тетрадку верные 
    Error: shablony/propisi-bukvy/

    expect(received).toBeLessThan(expected)

    Expected: < 660
    Received:   695.09375

      1023 |   for (const [path, first] of [['shablony/propisi/', '.tpl'], ['shablony/propisi-cifry/', '.pics li'], ['shablony/propisi-bukvy/', 

## 02.01.2027 08:09 – ГОТОВО К ВЫПУСКУ
Проверено до записи 3815039afefc.
- ПРОВЕРЕНО, ошибок нет: файлов 1500, новые страницы: kak-narisovat-belku, kak-narisovat-bozhju-korovku, kak-narisovat-cherepahu, kak-narisovat-derevo, kak-narisovat-domik, kak-narisovat-grib, kak-narisovat-grushu, kak-narisovat-kaktus, kak-narisovat-keks, kak-narisovat-klubniku, kak-narisovat-korablik, kak-narisovat-koronu, kak-narisovat-lunu, kak-narisovat-lyagushku, kak-narisovat-mishku, kak-narisovat-morozhenoe, kak-narisovat-oblako, kak-narisovat-parovozik, kak-narisovat-pchelku, kak-narisovat-pingvina, kak-narisovat-radugu, kak-narisovat-romashku, kak-narisovat-rozu, kak-narisovat-samolet, kak-narisovat-serdechko, kak-narisovat-shchenka, kak-narisovat-sinicu, kak-narisovat-snegirya, kak-narisovat-snegovika, kak-narisovat-solnce, kak-narisovat-tort, kak-narisovat-tulpan, kak-narisovat-ulitku, kak-narisovat-vishenku, kak-narisovat-vozdushnyj-shar, kak-narisovat-yabloko, kak-narisovat-zayca, kak-narisovat-zontik, kak-narisovat-zvezdu, raskraski-babochki, raskraski-cvety, raskraski-domashnie-zhivotnye, raskraski-frukti, raskraski-lesnye-zveri, raskraski-morskie-zhivotnye, raskraski-pticy, raskraski-transport, raskraski-zimnie-scenki. Выйдет со следующим выпуском, он раз в сутки, в 6 утра. Ждать не нужно, продолжай.
- НЕ ПРИНЯТ vesna (raskraski-vesna):
  - raskraski-vesna: нет картинки site/og/shablony-raskraski-vesna.jpg
- ЖДЁТ СОСЕДА rkosmos (raskraski-pro-kosmos): сама страница годная, но ссылается на raskraski-vesna, а та ещё не вошла. Выйдет вместе с ней.
- ЖДЁТ СОСЕДА zakladk (zakladki-dlya-knig): сама страница годная, но ссылается на raskraski-vesna, а та ещё не вошла. Выйдет вместе с ней.
- ЖДЁТ СОСЕДА raketa (kak-narisovat-raketu): сама страница годная, но ссылается на raskraski-pro-kosmos, zakladki-dlya-knig, а та ещё не вошла. Выйдет вместе с ней.
- ЗАМЕЧАНИЯ, выпуску не мешают. В «zaprosy» пиши только запросы, слова которых есть в карточке:
  - raskraski-domashnie-zhivotnye/: поиск по сайту не находит её по запросу «раскраски питомцы а4»
  - raskraski-lesnye-zveri/: поиск по сайту не находит её по запросу «раскраски животные леса»
  - raskraski-zimnie-scenki/: поиск по сайту не находит её по запросу «зимние раскраски а4»
  - kak-narisovat-rozu/: поиск по сайту не находит её по запросу «роза поэтапно»
  - kak-narisovat-shchenka/: поиск по сайту не находит её по запросу «щенок поэтапно»
  - kak-narisovat-zayca/: поиск по сайту не находит её по запросу «заяц поэтапно»

## 02.01.2027 04:05 – ВЫШЕЛ v349
Проверено до записи 84ce923e6d3a.
- НА САЙТЕ, выпуск v349: новые страницы: kak-narisovat-babochku, kak-narisovat-cvetok, kak-narisovat-ezhika, kak-narisovat-mashinu, kak-narisovat-rybku, kak-narisovat-sovu, podelki-na-den-kosmonavtiki; новые страницы: chisla-po-summe-i-raznosti, golovy-i-nogi, kratnoe-sravnenie, privedenie-k-edinice, proporcionalnoe-delenie, raznostnoe-sravnenie, zadachi-na-razrezy, zadachi-na-sovmestnuyu-rabotu
- НЕ ПРИНЯТ belka (kak-narisovat-belku):
  - kak-narisovat-belku: importmap изменён
- НЕ ПРИНЯТ pingvin (kak-narisovat-pingvina):
  - kak-narisovat-pingvina: importmap изменён
- НЕ ПРИНЯТ raketa (kak-narisovat-raketu):
  - kak-narisovat-raketu: importmap изменён
- НЕ ПРИНЯТ raskraskicvety (raskraski-cvety):
  - raskraski-cvety: importmap изменён
- НЕ ПРИНЯТ raskraskifrukti (raskraski-frukti):
  - raskraski-frukti: importmap изменён
- НЕ ПРИНЯТ raskraskimorskie (raskraski-morskie-zhivotnye):
  - raskraski-morskie-zhivotnye: importmap изменён
- НЕ ПРИНЯТ raskraskipticy (raskraski-pticy):
  - raskraski-pticy: importmap изменён
- НЕ ПРИНЯТ raskrbabochki (raskraski-babochki):
  - raskraski-babochki: importmap изменён
- НЕ ПРИНЯТ raskrdomzhiv (raskraski-domashnie-zhivotnye):
  - raskraski-domashnie-zhivotnye: importmap изменён
- НЕ ПРИНЯТ raskrleszveri (raskraski-lesnye-zveri):
  - raskraski-lesnye-zveri: importmap изменён
- НЕ ПРИНЯТ raskrtransport (raskraski-transport):
  - raskraski-transport: importmap изменён
- НЕ ПРИНЯТ raskrzimscen (raskraski-zimnie-scenki):
  - raskraski-zimnie-scenki: importmap изменён
- НЕ ПРИНЯТ risunokcherep (kak-narisovat-cherepahu):
  - kak-narisovat-cherepahu: importmap изменён
- НЕ ПРИНЯТ risunokdereva (kak-narisovat-derevo):
  - kak-narisovat-derevo: importmap изменён
- НЕ ПРИНЯТ risunokdomika (kak-narisovat-domik):
  - kak-narisovat-domik: importmap изменён
- НЕ ПРИНЯТ risunokgriba (kak-narisovat-grib):
  - kak-narisovat-grib: importmap изменён
- НЕ ПРИНЯТ risunokgrushi (kak-narisovat-grushu):
  - kak-narisovat-grushu: importmap изменён
- НЕ ПРИНЯТ risunokkaktus (kak-narisovat-kaktus):
  - kak-narisovat-kaktus: importmap изменён
- НЕ ПРИНЯТ risunokkeks (kak-narisovat-keks):
  - kak-narisovat-keks: importmap изменён
- НЕ ПРИНЯТ risunokklubniki (kak-narisovat-klubniku):
  - kak-narisovat-klubniku: importmap изменён
- НЕ ПРИНЯТ risunokkorablika (kak-narisovat-korablik):
  - kak-narisovat-korablik: importmap изменён
- НЕ ПРИНЯТ risunokkorony (kak-narisovat-koronu):
  - kak-narisovat-koronu: importmap изменён
- НЕ ПРИНЯТ risunokkorov (kak-narisovat-bozhju-korovku):
  - kak-narisovat-bozhju-korovku: importmap изменён
- НЕ ПРИНЯТ risunokluny (kak-narisovat-lunu):
  - kak-narisovat-lunu: importmap изменён
- НЕ ПРИНЯТ risunoklyag (kak-narisovat-lyagushku):
  - kak-narisovat-lyagushku: importmap изменён
- НЕ ПРИНЯТ risunokmishki (kak-narisovat-mishku):
  - kak-narisovat-mishku: importmap изменён
- НЕ ПРИНЯТ risunokmorozh (kak-narisovat-morozhenoe):
  - kak-narisovat-morozhenoe: importmap изменён
- НЕ ПРИНЯТ risunokoblaka (kak-narisovat-oblako):
  - kak-narisovat-oblako: importmap изменён
- НЕ ПРИНЯТ risunokparov (kak-narisovat-parovozik):
  - kak-narisovat-parovozik: importmap изменён
- НЕ ПРИНЯТ risunokpchely (kak-narisovat-pchelku):
  - kak-narisovat-pchelku: importmap изменён
- НЕ ПРИНЯТ risunokradugi (kak-narisovat-radugu):
  - kak-narisovat-radugu: importmap изменён
- НЕ ПРИНЯТ risunokromashki (kak-narisovat-romashku):
  - kak-narisovat-romashku: importmap изменён
- НЕ ПРИНЯТ risunokrozy (kak-narisovat-rozu):
  - kak-narisovat-rozu: importmap изменён
- НЕ ПРИНЯТ risunoksamoletya (kak-narisovat-samolet):
  - kak-narisovat-samolet: importmap изменён
- НЕ ПРИНЯТ risunokserdechka (kak-narisovat-serdechko):
  - kak-narisovat-serdechko: importmap изменён
- НЕ ПРИНЯТ risunokshara (kak-narisovat-vozdushnyj-shar):
  - kak-narisovat-vozdushnyj-shar: importmap изменён
- НЕ ПРИНЯТ risunokshchen (kak-narisovat-shchenka):
  - kak-narisovat-shchenka: importmap изменён
- НЕ ПРИНЯТ risunoksinicy (kak-narisovat-sinicu):
  - kak-narisovat-sinicu: importmap изменён
- НЕ ПРИНЯТ risunoksnegovika (kak-narisovat-snegovika):
  - kak-narisovat-snegovika: importmap изменён
- НЕ ПРИНЯТ risunoksolnca (kak-narisovat-solnce):
  - kak-narisovat-solnce: importmap изменён
- НЕ ПРИНЯТ risunoktorta (kak-narisovat-tort):
  - kak-narisovat-tort: importmap изменён
- НЕ ПРИНЯТ risunoktulpana (kak-narisovat-tulpan):
  - kak-narisovat-tulpan: importmap изменён
- НЕ ПРИНЯТ risunokulitki (kak-narisovat-ulitku):
  - kak-narisovat-ulitku: importmap изменён
- НЕ ПРИНЯТ risunokvishni (kak-narisovat-vishenku):
  - kak-narisovat-vishenku: importmap изменён
- НЕ ПРИНЯТ risunokyabloka (kak-narisovat-yabloko):
  - kak-narisovat-yabloko: importmap изменён
- НЕ ПРИНЯТ risunokzayca (kak-narisovat-zayca):
  - kak-narisovat-zayca: importmap изменён
- НЕ ПРИНЯТ risunokzontika (kak-narisovat-zontik):
  - kak-narisovat-zontik: importmap изменён
- НЕ ПРИНЯТ risunokzvezdy (kak-narisovat-zvezdu):
  - kak-narisovat-zvezdu: importmap изменён
- НЕ ПРИНЯТ rkosmos (raskraski-pro-kosmos):
  - raskraski-pro-kosmos: importmap изменён
- НЕ ПРИНЯТ snegir (kak-narisovat-snegirya):
  - kak-narisovat-snegirya: importmap изменён
- НЕ ПРИНЯТ vesna (raskraski-vesna):
  - raskraski-vesna: importmap изменён
  - raskraski-vesna: нет картинки site/og/shablony-raskraski-vesna.jpg
- НЕ ПРИНЯТ zakladk (zakladki-dlya-knig):
  - zakladki-dlya-knig: importmap изменён

## 01.01.2027 14:06 – ГОТОВО К ВЫПУСКУ
Проверено до записи 3252ce6adac3.
- ПРОВЕРЕНО, ошибок нет: файлов 246, новые страницы: kak-narisovat-babochku, kak-narisovat-cvetok, kak-narisovat-ezhika, kak-narisovat-mashinu, kak-narisovat-rybku, kak-narisovat-sovu, podelki-na-den-kosmonavtiki. Выйдет со следующим выпуском, он раз в сутки, в 6 утра. Ждать не нужно, продолжай.

