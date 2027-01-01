import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import test from 'node:test';
import {
  KLASSY,
  SLOVARNYE_8,
  SLOVARNYE_9,
  TEKSTY_8,
  TEKSTY_9,
  naVy,
  naytiDiktant,
  oshibokSkl,
  pauzaMs,
  proveritDiktant,
  razbitPredlozheniya,
  schitatSlova,
  sekSkl,
  slovaSkl,
  slovarnyeKlassa,
  stranicyDiktanta,
  tekstyKlassa,
  temyKlassa,
  vybratDiktanty,
  znakovSkl,
} from '../site/js/engine/dikt89.js';
import { NABORY, OSHIBKI, PROPUSKI, SLOVARNYE_NA_LISTE } from '../scripts/lib/dikt89-nabor.mjs';

const nezavisimyyPodschet = (s) =>
  String(s)
    .replace(/[.,!?:;«»„“"()–—]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && w !== '-').length;

test('размер банка: по 26 текстов и 20 словарных на каждый класс', () => {
  for (const k of KLASSY) {
    const t = tekstyKlassa(k);
    const s = slovarnyeKlassa(k);
    assert.equal(t.length, 26, `тексты ${k} класс`);
    assert.equal(s.length, 20, `словарные ${k} класс`);
    for (const ch of ['1', '2', '3', '4']) {
      assert.equal(s.filter((x) => x.chetvert === ch).length, 5, `${k} класс, ${ch} четверть: 5 словарных`);
    }
    assert.ok(t.filter((x) => x.kontrolnyy).length >= 8, `${k} класс: контрольных не меньше 8`);
  }
});

test('число слов, трудные места, пунктограммы и 4 задания в каждом диктанте', () => {
  const ramki = { 8: [120, 140], 9: [140, 160] };
  const yo = (s) => String(s).toLowerCase().replace(/ё/g, 'е');
  for (const k of KLASSY) {
    const [minW, maxW] = ramki[k];
    for (const d of tekstyKlassa(k)) {
      const n = nezavisimyyPodschet(d.tekst);
      assert.equal(schitatSlova(d.tekst), n, d.id);
      assert.ok(n >= minW && n <= maxW, `${d.id}: ${n} слов (нужно ${minW}–${maxW})`);
      assert.ok(d.trudnye.length >= 3 && d.trudnye.length <= 5, `${d.id}: трудных ${d.trudnye.length}`);
      for (const [, poyasn] of [...d.trudnye, ...d.punkto]) assert.ok(poyasn, `${d.id}: пустое объяснение`);
      assert.ok(d.punkto.length >= 3 && d.punkto.length <= 6, `${d.id}: пунктограмм ${d.punkto.length}`);
      assert.equal(d.zadaniya.length, 4, `${d.id}: нужно ровно 4 задания`);
      for (const [sl] of d.trudnye) assert.ok(yo(d.tekst).includes(yo(sl)), `${d.id}: нет трудного «${sl}»`);
      for (const [fr] of d.punkto) assert.ok(d.tekst.includes(fr), `${d.id}: нет пункто «${fr}»`);
      for (const z of d.zadaniya) {
        assert.ok(z.vopros && z.podskazka && z.otvet && z.razbor, `${d.id}: неполное задание`);
      }
    }
    for (const s of slovarnyeKlassa(k)) {
      const words = s.tekst.split(',').map((w) => w.trim()).filter(Boolean);
      assert.equal(words.length, 20, `${s.id}: ${words.length} слов`);
      assert.equal(new Set(words).size, 20, `${s.id}: повтор слова`);
    }
  }
});

test('нет дублей id и текстов между 8 и 9 классами', () => {
  const ids = new Set();
  const teksty = new Set();
  for (const d of [...TEKSTY_8, ...TEKSTY_9, ...SLOVARNYE_8, ...SLOVARNYE_9]) {
    assert.ok(!ids.has(d.id), `повтор id: ${d.id}`);
    assert.ok(!teksty.has(d.tekst), `повтор текста: ${d.id}`);
    ids.add(d.id);
    teksty.add(d.tekst);
  }
});

test('нет длинного тире и запрещённого города', () => {
  const vse = JSON.stringify({ TEKSTY_8, TEKSTY_9, SLOVARNYE_8, SLOVARNYE_9 });
  assert.ok(!vse.includes('—'), 'найдено длинное тире');
  const gorod = String.fromCharCode(1082, 1088, 1072, 1089, 1085, 1086, 1076, 1072, 1088);
  assert.ok(!vse.toLowerCase().includes(gorod), 'найдено название города');
});

test('фильтрация, разбиение и проверка без процентов', () => {
  assert.equal(vybratDiktanty(8, { tip: 'tekst' }).length, 26);
  assert.equal(vybratDiktanty(9, { chetvert: '2', tip: 'slovar' }).length, 5);
  assert.ok(temyKlassa(9).some(([k]) => k === 'styk9'));
  const d = naytiDiktant(8, '8-1-05');
  assert.equal(d.kontrolnyy, true);
  assert.ok(razbitPredlozheniya(d.tekst).length >= 5);

  const ok = proveritDiktant('Вечером, тихо падал снег.', 'Вечером, тихо падал снег.');
  assert.equal(ok.oshibokSlov, 0);
  assert.equal(ok.oshibokZnakov, 0);
  assert.ok(!ok.itog.includes('%'));

  const badZ = proveritDiktant('Вечером, тихо падал снег.', 'Вечером тихо падал снег');
  assert.equal(badZ.oshibokSlov, 0);
  assert.equal(badZ.oshibokZnakov, 2);

  const prop = proveritDiktant('Утром в тихом лесу пошёл снег.', 'Утром в лесу пошел снег.');
  assert.equal(prop.oshibokSlov, 1);
  assert.equal(prop.oshibokZnakov, 0);

  assert.equal(proveritDiktant('Тихий лес.', '   ').pusto, true);
});

test('тире проверяется как знак препинания', () => {
  const etalon = 'Музей – старый дом. «Можно?» – спросил Петя.';
  assert.equal(proveritDiktant(etalon, etalon).oshibokZnakov, 0);
  assert.equal(proveritDiktant(etalon, 'Музей старый дом. «Можно?» – спросил Петя.').oshibokZnakov, 1);
  assert.equal(proveritDiktant(etalon, 'Музей старый дом. «Можно?» спросил Петя.').oshibokZnakov, 2);
  assert.equal(proveritDiktant(etalon, 'Музей - старый дом. "Можно?" - спросил Петя.').oshibokZnakov, 0, 'дефис вместо тире принимается');
  assert.equal(proveritDiktant(etalon, 'Музей– старый дом. «Можно?»–спросил Петя.').oshibokZnakov, 0, 'пробелы у тире не важны');
  const lishnee = proveritDiktant('Верёвка не игрушка.', 'Верёвка – не игрушка.');
  assert.deepEqual([lishnee.oshibokSlov, lishnee.oshibokZnakov], [0, 1]);
  assert.equal(proveritDiktant('Кто-то пришёл.', 'Кто то пришёл.').oshibokSlov > 0, true, 'дефис в слове не путается с тире');
  for (const k of KLASSY) for (const d of tekstyKlassa(k)) {
    const sam = proveritDiktant(d.tekst, d.tekst);
    assert.deepEqual([sam.oshibokSlov, sam.oshibokZnakov], [0, 0], d.id);
    const bezTire = proveritDiktant(d.tekst, d.tekst.replace(/ – /g, ' '));
    assert.equal(bezTire.oshibokZnakov, d.tekst.split(' – ').length - 1, `${d.id}: тире`);
  }
});

test('диктовка: фразы собираются в исходный текст, прямая речь не рвётся', () => {
  assert.deepEqual(razbitPredlozheniya('«Где он?» – спросил Коля. Все молчали. «Вот. – Он показал. – Там». Да!'),
    ['«Где он?» – спросил Коля.', 'Все молчали.', '«Вот. – Он показал. – Там».', 'Да!']);
  for (const k of KLASSY) for (const d of tekstyKlassa(k)) {
    const f = razbitPredlozheniya(d.tekst);
    assert.equal(f.join(' '), d.tekst, d.id);
    for (const x of f) assert.ok(/^[«А-ЯЁ]/.test(x) && /[.!?]»?\.?$/.test(x), `${d.id}: «${x}»`);
  }
  assert.ok(pauzaMs('Один два три четыре.', 1) === 12000 && pauzaMs('Да.', 1) === 5000);
  assert.ok(pauzaMs('Один два три четыре.', 0.8) > pauzaMs('Один два три четыре.', 1));
});

test('на сайте в заданиях не остаётся обращения на «ты»', () => {
  const ty = /(^|[^а-яё-])(ты|тебе|твой|твоя|выпиши|объясни|найди|определи|замени|перестрой|составь|докажи|дополни|восстанови|назови|укажи|подбери|посмотри|поищи|попробуй|подумай|вспомни|сравни|задай|начни|возьми|добавь|убери|обрати|вставь|оставь|ищи)(?![а-яё-])/i;
  for (const k of KLASSY) for (const d of tekstyKlassa(k)) for (const zd of d.zadaniya) {
    for (const pole of ['vopros', 'podskazka', 'razbor']) assert.ok(!ty.test(naVy(zd[pole])), `${d.id}: ${naVy(zd[pole])}`);
  }
});

test('склонения и обращение на «вы» без (?<=', () => {
  assert.equal(slovaSkl(1), '1 слово');
  assert.equal(slovaSkl(3), '3 слова');
  assert.equal(slovaSkl(5), '5 слов');
  assert.equal(oshibokSkl(2), '2 ошибки');
  assert.equal(znakovSkl(4), '4 знака');
  assert.equal(sekSkl(11), '11 секунд');
  assert.equal(naVy('Выпиши слово и объясни.'), 'Выпишите слово и объясните.');
});

test('размеры всех файлов dikt89 строго до 300 КБ', () => {
  const fayly = [
    '../site/js/engine/dikt89.js',
    '../site/js/engine/dikt89-pravila.js',
    '../site/js/engine/dikt89-8a.js',
    '../site/js/engine/dikt89-8b.js',
    '../site/js/engine/dikt89-9a.js',
    '../site/js/engine/dikt89-9b.js',
    '../site/js/dikt89-stranica.js',
    '../scripts/lib/dikt89-nabor.mjs',
  ];
  for (const f of fayly) {
    const sz = statSync(new URL(f, import.meta.url)).size;
    assert.ok(sz > 0 && sz < 300 * 1024, `${f}: ${sz} байт`);
  }
});

test('наборы листов А4 содержат по 16 листов на класс без повторов и ошибок', () => {
  for (const k of KLASSY) {
    const q = NABORY[`dikt89${k}`];
    assert.ok(q, `нет NABORY.dikt89${k}`);
    assert.equal(q.id, `diktanty-${k}-klass`);
    for (const pole of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(q.LISTY.map((x) => x[pole])).size, q.LISTY.length, `повтор ${pole} в ${k} классе`);
    }
    const vsego = q.LISTY.reduce((s, l) => s + l.listy().length, 0);
    assert.equal(vsego, 16, `${k} класс: ожидалось 16 листов`);
    for (const l of q.LISTY) {
      assert.ok(l.id.startsWith(`diktanty-${k}-klass-`), l.id);
      for (const svg of l.listy()) {
        assert.ok(!/NaN|undefined|null|\[object/.test(svg), l.id);
        assert.ok(!/<ellipse/i.test(svg), l.id);
        assert.ok(!svg.includes('—'), `длинное тире в ${l.id}`);
      }
    }
  }
});

test('пропуски словарных листов и ошибки в разборе корректны', () => {
  for (const k of KLASSY) {
    const bank = slovarnyeKlassa(k);
    const listy = NABORY[`dikt89${k}`].LISTY.find((l) => l.id.endsWith('-slovarnye')).listy();
    SLOVARNYE_NA_LISTE[k].forEach((id, i) => {
      const d = bank.find((x) => x.id === id);
      assert.ok(d, id);
      const slova = d.tekst.split(', ');
      for (const s of PROPUSKI[k][i].split(', ')) {
        const polnoe = s.replace(/[[\]]/g, '');
        assert.ok(slova.includes(polnoe), `${id}: нет слова «${polnoe}»`);
        assert.ok(listy[1].includes(`>${polnoe}<`), `в ответах нет «${polnoe}»`);
      }
    });
    assert.equal(OSHIBKI[k].length, 6);
    // На листе ученика стоят предложения с ошибками, на листе ответов – верные. Слова в паре одни и те же.
    const tekst = (svg) => [...svg.matchAll(/<text [^>]*>([^<]*)</g)].map((m) => m[1]).join(' ');
    const [uch, otv] = NABORY[`dikt89${k}`].LISTY.find((l) => l.id.endsWith('-naydi-oshibki')).listy().map(tekst);
    for (const [ploho, horosho, pochemu] of OSHIBKI[k]) {
      assert.notEqual(ploho, horosho);
      assert.equal(proveritDiktant(horosho, ploho).oshibokSlov, 0, ploho);
      assert.ok(proveritDiktant(horosho, ploho).oshibokZnakov > 0, ploho);
      assert.ok(uch.includes(ploho) && !uch.includes(horosho), ploho);
      assert.ok(otv.includes(horosho) && pochemu, horosho);
    }
    const itog = NABORY[`dikt89${k}`].LISTY.find((l) => l.id.endsWith('-kontrolnyy-god')).listy().map(tekst);
    const d = naytiDiktant(k, `${k}-4-25`);
    assert.match(d.nazv, /^Итоговый/);
    assert.ok(itog[1].includes(d.tekst), 'на итоговом листе текст итогового диктанта');
  }
});

test('PDF любого диктанта собирается в два листа в пределах 282 мм', () => {
  for (const k of KLASSY) {
    for (const d of [...tekstyKlassa(k).map((x) => ({ ...x, tip: 'tekst' })), ...slovarnyeKlassa(k).map((x) => ({ ...x, tip: 'slovar' }))]) {
      const listy = stranicyDiktanta(k, d);
      assert.equal(listy.length, 2);
      for (const q of listy.flat()) {
        if (q.t) assert.ok(q.size >= 4.2 && q.y <= 282, `${d.id}: ${q.t} (${q.y})`);
      }
    }
  }
});
