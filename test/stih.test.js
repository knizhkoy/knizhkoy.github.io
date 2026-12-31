import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OSHIBKI, PLANY, RAZBOR_BY_ID, RAZBORY, RAZMERY, SREDSTVA, TREN_RAZMER, TREN_SREDSTVO, TREN_TEMA, VECHER, VOPROSY,
  chislom, opredelitRazmer, opredelitRifmu, podschetSlov, razbitStih, shemaStrofy, slogiStroki, sobratChernovik, stranicyPdf,
} from '../site/js/engine/stih.js';
import { shirina } from '../site/js/engine/shirina.js';

const slogov = (s) => slogiStroki(s).length;
const chisto = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-я ]/g, ' ').replace(/\s+/g, ' ').trim();

test('16 разборов: объём, поля, приёмы взяты из показанных строк', () => {
  assert.equal(RAZBORY.length, 16);
  assert.equal(new Set(RAZBORY.map((r) => r.id)).size, 16);
  for (const r of RAZBORY) {
    const slov = podschetSlov(r.tekst.join(' '));
    assert.ok(slov >= 220 && slov <= 320, `${r.id}: слов ${slov}`);
    for (const k of ['avtor', 'nazvanie', 'god', 'razmer', 'rifma', 'zhanr', 'klass', 'tema', 'mysl', 'nastroenie', 'stroenie']) assert.ok(r[k], `${r.id}: нет ${k}`);
    assert.equal(r.sredstva.length, 5, r.id);
    const stih = ` ${chisto(r.stroki.join(' '))} `;
    for (const [vid, citata] of r.sredstva) for (const [, kusok] of citata.matchAll(/«([^»]+)»/g)) assert.ok(stih.includes(` ${chisto(kusok)} `), `${r.id}, ${vid}: ${kusok}`);
  }
});

test('число слогов в строках сходится с размером', () => {
  const SLOGI = {
    'pushkin-pamyatnik': [13, 12, 13, 8], 'pushkin-uznik': [11, 11, 11, 11], 'pushkin-zimnee-utro': [9, 9, 8, 9, 9, 8],
    'lermontov-parus': [9, 8, 9, 8], 'lermontov-listok': [15, 15, 15, 15], 'lermontov-tuchi': [12, 12, 12, 12], 'lermontov-tri-palmy': [11, 11, 12, 12, 11, 11],
    'tyutchev-groza': [9, 8, 9, 8], 'tyutchev-neohotno': [8, 7, 8, 7], 'fet-el-rukavom': [12, 7, 12, 7], 'fet-uchis-u-nih': [11, 10, 11, 10], 'esenin-bereza': [6, 5, 6, 5],
  };
  for (const [id, a] of Object.entries(SLOGI)) for (const s of razbitStih(RAZBOR_BY_ID[id].stroki.join('\n')).strofy) assert.deepEqual(s.map(slogov), a, id);
  for (const id of ['pushkin-prorok', 'pushkin-nyane']) for (const s of RAZBOR_BY_ID[id].stroki.slice(0, 12)) assert.ok([8, 9].includes(slogov(s)), s);
});

test('у каждой строфы своя схема рифм, программа слышит её так же', () => {
  for (const r of RAZBORY) {
    const { strofy } = razbitStih(r.stroki.join('\n'));
    assert.equal(strofy.length, r.shemy.length, r.id);
    strofy.forEach((s, i) => {
      assert.equal(s.length, r.shemy[i].length, r.id);
      if (s.length <= 6) assert.equal(shemaStrofy(s), r.shemy[i], `${r.id}, строфа ${i + 1}`);
    });
  }
});

test('тексты: без длинного тире, штампов и лишних имён', () => {
  const vse = JSON.stringify({ RAZBORY, PLANY, RAZMERY, SREDSTVA, TREN_RAZMER, TREN_SREDSTVO, TREN_TEMA, VECHER, OSHIBKI, VOPROSY });
  assert.doesNotMatch(vse, /\u2014|\u0301|автор хотел показать|undefined/i);
  assert.doesNotMatch(vse, / - /);
});

test('строфы, строки, слоги', () => {
  const { strofy, stroki } = razbitStih('Строка один\nСтрока два\n\n[…]\n\nСтрока три\nСтрока четыре\n');
  assert.deepEqual([strofy.length, stroki.length], [2, 4]);
  assert.equal(razbitStih('').strofy.length, 0);
  assert.deepEqual(slogiStroki('Мороз и солнце').map((q) => q.tekst.trim()), ['Мо', 'роз', 'и', 'солн', 'це']);
  assert.deepEqual(['1 строфа', '3 строфы', '5 строф', '12 строф', '21 строфа'], [1, 3, 5, 12, 21].map((n) => chislom(n, 'строфа', 'строфы', 'строф')));
});

test('рифмовка своего текста', () => {
  const tip = (id) => opredelitRifmu(razbitStih(RAZBOR_BY_ID[id].stroki.join('\n')).strofy).tip;
  assert.equal(tip('tyutchev-groza'), 'Перекрёстная');
  assert.equal(tip('pushkin-uznik'), 'Парная');
  assert.equal(tip('esenin-bereza'), 'Рифмуются только чётные строки');
  assert.equal(opredelitRifmu([['Одна строка']]).tip, 'Пока не видно');
  assert.equal(opredelitRifmu([['белый снег', 'синий дом', 'жёлтый лист', 'старый стул']]).tip, 'Простая схема не сложилась');
});

test('размер считается только по отмеченным ударениям', () => {
  assert.equal(opredelitRazmer([{ slogov: 8, udarnye: [] }]).nazvanie, 'Отметьте ударения');
  const yamb = opredelitRazmer([{ slogov: 9, udarnye: [1, 3, 5, 7] }, { slogov: 8, udarnye: [1, 3, 7] }]);
  assert.equal(yamb.polnoe, 'Четырёхстопный ямб'); // девятый слог безударный, пятой стопы нет
  assert.equal(opredelitRazmer([{ slogov: 8, udarnye: [0, 2, 4, 6] }]).polnoe, 'Четырёхстопный хорей');
  assert.equal(opredelitRazmer([{ slogov: 12, udarnye: [0, 3, 6, 9] }], [12, 7]).polnoe, 'Разностопный дактиль');
  assert.equal(opredelitRazmer([{ slogov: 15, udarnye: [1, 4, 7, 10, 13] }]).polnoe, 'Пятистопный амфибрахий');
  assert.equal(opredelitRazmer([{ slogov: 9, udarnye: [2, 5, 8] }]).polnoe, 'Трёхстопный анапест');
  assert.equal(opredelitRazmer([{ slogov: 9, udarnye: [0, 1, 5, 6] }]).slozhilos, false);
  assert.equal(opredelitRazmer([{ slogov: 13, udarnye: [0, 6, 12] }]).nazvanie, 'Подходят два размера');
});

test('тренажёр размеров: ответ выводится из ударений', () => {
  assert.equal(TREN_RAZMER.length, 12);
  assert.equal(new Set(TREN_RAZMER.map((q) => q.otvet)).size, 5);
  for (const q of TREN_RAZMER) {
    const chasti = q.stroka.split(' / ');
    const r = opredelitRazmer(chasti.map((s, i) => ({ slogov: slogov(s), udarnye: (i ? q.udar2 : q.udar).map((u) => u - 1) })));
    assert.equal(r.nazvanie, q.otvet, q.stroka);
    assert.equal(q.podskazka.toLowerCase().includes(q.otvet), false, `подсказка выдаёт ответ: ${q.stroka}`);
  }
});

test('тренажёр приёмов и тем: один верный ответ, места разные', () => {
  assert.equal(TREN_SREDSTVO.length, 16);
  assert.equal(TREN_TEMA.length, 8);
  for (const [zad, n] of [[TREN_SREDSTVO, 4], [TREN_TEMA, 3]]) {
    const mesta = Array(n).fill(0);
    for (const q of zad) {
      assert.equal(new Set(q.varianty).size, n);
      assert.ok(q.varianty[q.otvet]);
      assert.equal(q.podskazka.toLowerCase().includes(q.varianty[q.otvet].toLowerCase()), false, q.podskazka);
      assert.ok(q.poyasnenie.length > 30);
      mesta[q.otvet] += 1;
    }
    assert.ok(Math.max(...mesta) - Math.min(...mesta) <= 1, mesta.join());
  }
  for (const q of TREN_SREDSTVO) assert.ok(chisto(q.poyasnenie).includes(q.varianty[q.otvet]), q.stroka);
});

test('черновик и PDF', () => {
  const { strofy, stroki } = razbitStih(RAZBOR_BY_ID['pushkin-zimnee-utro'].stroki.join('\n'));
  const d = {
    nazvanie: 'Зимнее утро', avtor: 'А. С. Пушкин', strofy, stroki, rifma: opredelitRifmu(strofy),
    razmer: opredelitRazmer([{ slogov: 9, udarnye: [1, 3, 5, 7] }], stroki.map(slogov)),
    otvety: PLANY.s79.map(([z], i) => [z, i % 2 ? '' : 'Длинный ответ ученика о зимнем утре. '.repeat(20)]),
  };
  const ch = sobratChernovik(d);
  assert.match(ch.tekst, /^А\. С\. Пушкин, «Зимнее утро»\./);
  assert.match(ch.tekst, /5 строф, 30 строк/);
  assert.match(ch.tekst, /четырёхстопный ямб/);
  const listy = stranicyPdf(d);
  assert.ok(listy.length > 1);
  for (const q of listy.flat()) if (q.t) {
    assert.ok(q.size >= 4.4 && q.y <= 282, q.t);
    assert.ok(q.x + shirina(q.t, q.size, q.zhirno) / (q.sleva ? 1 : 2) <= 200, q.t);
  }
  assert.equal(sobratChernovik({ strofy: [], stroki: [], rifma: opredelitRifmu([]), razmer: opredelitRazmer([]), otvety: [] }).tekst, '');
});

test('вопросы, советы и ошибки на месте', () => {
  assert.deepEqual([VOPROSY.length, PLANY.m56.length, PLANY.s79.length, VECHER.length, OSHIBKI.length, RAZMERY.length, SREDSTVA.length], [8, 8, 9, 6, 6, 5, 6]);
});
