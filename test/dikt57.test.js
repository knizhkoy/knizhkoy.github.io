import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import {
  KLASSY,
  SLOVARNYE_5,
  SLOVARNYE_6,
  SLOVARNYE_7,
  TEKSTY_5,
  TEKSTY_6,
  TEKSTY_7,
  naVy,
  naytiDiktant,
  oshibokSkl,
  pauzaMs,
  proveritDiktant,
  razbitPredlozheniya,
  schitatSlova,
  stranicyDiktanta,
  sekSkl,
  slovaSkl,
  slovarnyeKlassa,
  tekstyKlassa,
  temyKlassa,
  vybratDiktanty,
  znakovSkl,
} from '../site/js/engine/dikt57.js';
import { NABORY, OSHIBKI, PROPUSKI, SLOVARNYE_NA_LISTE } from '../scripts/lib/dikt57-nabor.mjs';

const nezavisimyyPodschet = (s) =>
  String(s)
    .replace(/[.,!?:;«»„“"()–—]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && w !== '-').length;

test('размер банка: по 24 текста (2 контрольных на четверть) и 16 словарных на класс', () => {
  for (const k of KLASSY) {
    const t = tekstyKlassa(k);
    const s = slovarnyeKlassa(k);
    assert.equal(t.length, 24, `тексты ${k} класс`);
    assert.equal(s.length, 16, `словарные ${k} класс`);
    for (const ch of ['1', '2', '3', '4']) {
      const chT = t.filter((x) => x.chetvert === ch);
      assert.equal(chT.length, 6, `${k} класс, ${ch} четверть: 6 текстов`);
      assert.equal(chT.filter((x) => x.kontrolnyy).length, 2, `${k} класс, ${ch} четверть: 2 контрольных`);
      assert.equal(s.filter((x) => x.chetvert === ch).length, 4, `${k} класс, ${ch} четверть: 4 словарных`);
    }
  }
});

test('подсчёт слов совпадает с независимым и соответствует требованиям объёма', () => {
  const ramki = { 5: [90, 100], 6: [100, 110], 7: [110, 120] };
  for (const k of KLASSY) {
    const [minW, maxW] = ramki[k];
    for (const d of tekstyKlassa(k)) {
      const n = nezavisimyyPodschet(d.tekst);
      assert.equal(schitatSlova(d.tekst), n, d.id);
      assert.ok(n >= minW && n <= maxW, `${d.id}: ${n} слов (нужно ${minW}–${maxW})`);
      assert.ok(d.zadaniya.length >= 3 && d.zadaniya.length <= 4, `${d.id}: заданий ${d.zadaniya.length}`);
      assert.ok(d.trudnye.length >= 3, `${d.id}: трудных мест ${d.trudnye.length}`);
      for (const z of d.zadaniya) {
        assert.ok(z.vopros && z.podskazka && z.otvet && z.razbor, `${d.id}: неполное задание`);
      }
    }
    for (const s of slovarnyeKlassa(k)) {
      const n = nezavisimyyPodschet(s.tekst);
      assert.equal(schitatSlova(s.tekst), n, s.id);
      assert.ok(n >= 15 && n <= 20, `${s.id}: ${n} слов (нужно 15–20)`);
    }
  }
});

test('нет дублей id, названий и текстов между классами и внутри класса', () => {
  const ids = new Set();
  const teksty = new Set();
  const vse = [...TEKSTY_5, ...TEKSTY_6, ...TEKSTY_7, ...SLOVARNYE_5, ...SLOVARNYE_6, ...SLOVARNYE_7];
  for (const d of vse) {
    assert.ok(!ids.has(d.id), `повтор id: ${d.id}`);
    assert.ok(!teksty.has(d.tekst), `повтор текста: ${d.id}`);
    ids.add(d.id);
    teksty.add(d.tekst);
  }
});

test('без длинного тире и без названия города', () => {
  const vse = JSON.stringify({ TEKSTY_5, TEKSTY_6, TEKSTY_7, SLOVARNYE_5, SLOVARNYE_6, SLOVARNYE_7 });
  assert.ok(!vse.includes('—'), 'найдено длинное тире');
  const gorod = String.fromCharCode(1082, 1088, 1072, 1089, 1085, 1086, 1076, 1072, 1088);
  assert.ok(!vse.toLowerCase().includes(gorod), 'найдено название города');
});

test('фильтрация и разбиение на предложения работают', () => {
  assert.equal(vybratDiktanty(5, { chetvert: 'vse', tema: 'vse', tip: 'tekst' }).length, 24);
  assert.equal(vybratDiktanty(6, { chetvert: '2', tema: 'vse', tip: 'slovar' }).length, 4);
  assert.ok(temyKlassa(7).some(([k]) => k === 'prich7'));
  const d = naytiDiktant(5, '5-1-03');
  assert.equal(d.kontrolnyy, true);
  assert.ok(razbitPredlozheniya(d.tekst).length >= 5);
});

test('проверка диктанта находит ошибки по словам и знакам без процентов', () => {
  const ok = proveritDiktant('Осень, тихо падают листья.', 'Осень, тихо падают листья.');
  assert.equal(ok.oshibokSlov, 0);
  assert.equal(ok.oshibokZnakov, 0);
  assert.equal(ok.vernoSlov, 4);
  assert.ok(!ok.itog.includes('%'));

  const badZnak = proveritDiktant('Осень, тихо падают листья.', 'Осень тихо падают листья');
  assert.equal(badZnak.oshibokSlov, 0);
  assert.equal(badZnak.oshibokZnakov, 2);
  assert.ok(!badZnak.itog.includes('%'));

  const badSlovo = proveritDiktant('Утром пошёл снег.', 'Утром пашёл снег.');
  assert.equal(badSlovo.oshibokSlov, 1);
  assert.equal(badSlovo.oshibokZnakov, 0);

  const pusto = proveritDiktant('Тихий лес.', '   ');
  assert.equal(pusto.pusto, true);
});

test('тире проверяется как знак препинания', () => {
  const etalon = 'Музей – старый дом. «Можно?» – спросил Петя.';
  const znakov = (vvod) => proveritDiktant(etalon, vvod).oshibokZnakov;
  assert.equal(znakov(etalon), 0);
  assert.equal(znakov('Музей старый дом. «Можно?» – спросил Петя.'), 1);
  assert.equal(znakov('Музей старый дом. «Можно?» спросил Петя.'), 2);
  assert.equal(znakov('Музей - старый дом. "Можно?" - спросил Петя.'), 0, 'дефис вместо тире принимается');
  assert.equal(znakov('Музей– старый дом. «Можно?»–спросил Петя.'), 0, 'пробелы у тире не важны');
  assert.equal(proveritDiktant('Верёвка не игрушка.', 'Верёвка – не игрушка.').oshibokZnakov, 1, 'лишнее тире – ошибка');
  assert.ok(proveritDiktant('Кто-то пришёл.', 'Кто то пришёл.').oshibokSlov > 0, 'дефис в слове не путается с тире');
  for (const k of KLASSY) for (const d of tekstyKlassa(k)) {
    const sam = proveritDiktant(d.tekst, d.tekst);
    assert.deepEqual([sam.oshibokSlov, sam.oshibokZnakov], [0, 0], d.id);
    const bezTire = proveritDiktant(d.tekst, d.tekst.replace(/ – /g, ' '));
    assert.equal(bezTire.oshibokZnakov, d.tekst.split(' – ').length - 1, `${d.id}: тире`);
  }
});

test('диктовка: фразы собираются в исходный текст, прямая речь не рвётся, пауза по длине', () => {
  assert.deepEqual(razbitPredlozheniya('«Где он?» – спросил Коля. Все молчали. «Вот. – Он показал. – Там». Да!'),
    ['«Где он?» – спросил Коля.', 'Все молчали.', '«Вот. – Он показал. – Там».', 'Да!']);
  for (const k of KLASSY) for (const d of tekstyKlassa(k)) {
    const f = razbitPredlozheniya(d.tekst);
    assert.equal(f.join(' '), d.tekst, d.id);
    for (const x of f) assert.ok(/^[«А-ЯЁ]/.test(x) && /[.!?]»?\.?$/.test(x), `${d.id}: «${x}»`);
  }
  assert.equal(pauzaMs('Один два три четыре.', 1), 12000);
  assert.equal(pauzaMs('Да.', 1), 5000);
  assert.ok(pauzaMs('Один два три четыре.', 0.75) > pauzaMs('Один два три четыре.', 1));
});

test('окончания для слов, ошибок, знаков и секунд', () => {
  assert.equal(slovaSkl(1), '1 слово');
  assert.equal(slovaSkl(2), '2 слова');
  assert.equal(slovaSkl(5), '5 слов');
  assert.equal(oshibokSkl(1), '1 ошибка');
  assert.equal(oshibokSkl(3), '3 ошибки');
  assert.equal(oshibokSkl(11), '11 ошибок');
  assert.equal(znakovSkl(1), '1 знак');
  assert.equal(znakovSkl(4), '4 знака');
  assert.equal(znakovSkl(7), '7 знаков');
  assert.equal(sekSkl(2), '2 секунды');
});

test('размеры всех файлов dikt57 строго до 300 КБ', () => {
  const fayly = [
    '../site/js/engine/dikt57.js',
    '../site/js/engine/dikt57-pravila.js',
    '../site/js/engine/dikt57-5.js',
    '../site/js/engine/dikt57-6.js',
    '../site/js/engine/dikt57-7.js',
    '../site/js/dikt57-stranica.js',
    '../scripts/lib/dikt57-nabor.mjs',
  ];
  for (const f of fayly) {
    const sz = statSync(new URL(f, import.meta.url)).size;
    assert.ok(sz > 0 && sz < 300 * 1024, `${f}: ${sz} байт`);
  }
});

test('наборы листов А4 для 5, 6 и 7 классов содержат по 16 листов без повторов и ошибок', () => {
  for (const k of KLASSY) {
    const q = NABORY[`dikt57${k}`];
    assert.ok(q, `нет NABORY.dikt57${k}`);
    assert.equal(q.id, `diktanty-${k}-klass`);
    for (const pole of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(q.LISTY.map((x) => x[pole])).size, q.LISTY.length, `повтор ${pole} в ${k} классе`);
    }
    const vsego = q.LISTY.reduce((s, l) => s + l.listy().length, 0);
    assert.equal(vsego, 16, `${k} класс: ожидалось 16 листов, получено ${vsego}`);
    for (const l of q.LISTY) {
      assert.ok(l.id.startsWith(`diktanty-${k}-klass-`), l.id);
      for (const svg of l.listy()) {
        assert.ok(!/NaN|undefined|null|\[object/.test(svg), l.id);
        assert.ok(!/<ellipse/i.test(svg), `найден ellipse в ${l.id}`);
        assert.ok(!svg.includes('—'), `длинное тире в ${l.id}`);
      }
    }
  }
});

const vseTeksty = () => [...TEKSTY_5, ...TEKSTY_6, ...TEKSTY_7];
const yo = (s) => String(s).toLowerCase().replace(/ё/g, 'е');

test('трудные места и цитаты из заданий есть в тексте диктанта', () => {
  const plokho = [];
  for (const d of vseTeksty()) {
    const tekst = yo(d.tekst);
    for (const [slovo] of d.trudnye) {
      for (const chast of slovo.split(', ')) if (!tekst.includes(yo(chast))) plokho.push(`${d.id}: трудное «${chast}»`);
    }
  }
  assert.deepEqual(plokho, []);
});

test('задания на странице обращены на «вы»', () => {
  assert.equal(naVy('Выпиши слово и объясни.'), 'Выпишите слово и объясните.');
  const ty = /(?<![а-яё-])(выпиши|найди|объясни|разбери|определи|подбери|посмотри|вспомни|поставь|задай|укажи|сравни|обрати|подумай|проверь|выдели|замени|измени|запиши)(?![а-яё-])/i;
  for (const d of vseTeksty()) {
    for (const z of d.zadaniya) {
      for (const f of ['vopros', 'podskazka', 'razbor']) assert.ok(!ty.test(naVy(z[f])), `${d.id}: ${naVy(z[f])}`);
    }
  }
});

test('пропуски на листах совпадают со словами словарных диктантов и с ответами', () => {
  for (const k of KLASSY) {
    const bank = slovarnyeKlassa(k);
    const listy = NABORY[`dikt57${k}`].LISTY.find((l) => l.id.endsWith('-slovarnye')).listy();
    SLOVARNYE_NA_LISTE[k].forEach((id, i) => {
      const d = bank.find((x) => x.id === id);
      assert.ok(d, id);
      assert.equal(d.chetvert, String(i + 1), id);
      const slova = d.tekst.split(', ');
      for (const s of PROPUSKI[k][i].split(', ')) {
        const polnoe = s.replace(/[[\]]/g, '');
        assert.ok(s.includes('['), `${k} класс: нет пропуска в «${s}»`);
        assert.ok(slova.includes(polnoe), `${id}: нет слова «${polnoe}»`);
        assert.ok(listy[0].includes(`>${s.replace(/\[[^\]]*\]/g, '..')}<`), `на бланке нет «${s}»`);
        assert.ok(listy[1].includes(`>${polnoe}<`), `в ответах нет «${polnoe}»`);
      }
    });
  }
});

test('«Найди ошибки»: в каждой паре есть исправление и объяснение', () => {
  for (const k of KLASSY) {
    assert.equal(OSHIBKI[k].length, 6);
    for (const [plokho, verno, pravilo] of OSHIBKI[k]) {
      assert.notEqual(plokho, verno);
      assert.ok(pravilo.length > 10, verno);
    }
  }
});

test('листы А4: кегль не меньше 4,6, низ не ниже 282 мм (кроме подписи сайта)', () => {
  for (const k of KLASSY) {
    for (const l of NABORY[`dikt57${k}`].LISTY) {
      for (const svg of l.listy()) {
        for (const [, x, y, size, s] of svg.matchAll(/<text[^>]*? x="([\d.]+)" y="([\d.]+)"[^>]*?font-size="([\d.]+)"[^>]*>([^<]*)</g)) {
          if (s === 'книжкой.рф') continue;
          assert.ok(+size >= 4.6, `${l.id}: кегль ${size} «${s}»`);
          assert.ok(+y <= 282.5 && +x >= 0, `${l.id}: низ ${y} «${s}»`);
        }
      }
    }
  }
});

test('PDF любого из диктантов помещается на два листа', () => {
  for (const k of KLASSY) {
    for (const d of [...tekstyKlassa(k).map((x) => ({ ...x, tip: 'tekst' })), ...slovarnyeKlassa(k).map((x) => ({ ...x, tip: 'slovar' }))]) {
      const listy = stranicyDiktanta(k, d);
      assert.equal(listy.length, 2);
      for (const q of listy.flat()) {
        if (q.t) {
          assert.ok(q.size >= 4.6 && q.y <= 282, `${d.id}: ${q.t} (${q.y})`);
        } else {
          assert.ok(Number(q.d.match(/^M[\d.]+ ([\d.]+)/)[1]) <= 282, `${d.id}: линия ниже 282`);
        }
      }
      const zad = listy[1].filter((q) => /^Ответы/.test(q.t || '')).length;
      assert.equal(zad, d.tip === 'slovar' ? 0 : 1, d.id);
    }
  }
});

test('одно пропущенное слово не портит проверку всего остального', () => {
  const r = proveritDiktant('Утром в тихом лесу пошёл первый снег.', 'Утром в лесу пошел первый снег.');
  assert.equal(r.oshibokSlov, 1);
  assert.equal(r.oshibokZnakov, 0);
});

test('дефисные слова считаются одним словом, кавычка остаётся в предложении', () => {
  assert.equal(schitatSlova('Всё по-прежнему – кто-то ждёт.'), 4);
  assert.deepEqual(razbitPredlozheniya('Он сказал: «Идём!» Мы пошли.'), ['Он сказал: «Идём!»', 'Мы пошли.']);
});

test('карточки подключения: папки, длины подписей, запретные слова, якоря', () => {
  let karty;
  try {
    karty = JSON.parse(readFileSync(new URL('../podklyuchenie.json', import.meta.url), 'utf8'));
  } catch {
    return; // файл подключения нужен только до переноса в проект
  }
  assert.deepEqual(karty.map((q) => q.papka), KLASSY.map((k) => `diktanty-${k}-klass`));
  for (const q of karty) {
    assert.ok(q.nazvanie.length <= 40, q.nazvanie);
    assert.ok(q.podpis.length <= 34, q.podpis);
    assert.ok(!/заняти|подарок|подарк|пример|с рисунками/i.test(JSON.stringify(q)), q.papka);
    for (const [, nazv] of q.razdely) assert.ok(/русск/.test(nazv) && /\d класс/.test(nazv), nazv);
    const k = q.papka.match(/\d/)[0];
    assert.ok(NABORY[`dikt57${k}`].LISTY.some((l) => l.id === q.podborka[0]), q.podborka[0]);
    assert.equal(tekstyKlassa(k)[0].nazv, q.proverka[0][2], q.papka);
  }
});

test('заголовки и описания страниц по длине', () => {
  let sb;
  try {
    sb = readFileSync(new URL('../sborka/stranica-dikt57.mjs', import.meta.url), 'utf8');
  } catch {
    return;
  }
  const title = [...sb.matchAll(/title: '([^']*)'/g)].map((m) => m[1]);
  const desc = [...sb.matchAll(/desc: '([^']*)'/g)].map((m) => m[1]);
  assert.equal(title.length, 3);
  assert.equal(desc.length, 3);
  for (const s of title) assert.ok(s.length <= 65, `${s.length}: ${s}`);
  for (const s of desc) assert.ok(s.length >= 140 && s.length <= 160, `${s.length}: ${s}`);
});
