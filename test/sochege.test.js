import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FAQ,
  KLISHE,
  KLISHE_RAZDELY,
  KRITERII,
  MAX_BALLOV,
  MIN_SLOV,
  PLAN_VREMYA,
  PRAVILA_SLOV,
  PROBLEMY,
  STRUKTURA,
  TEKSTY,
  TRENAZHER,
  TRETYA_PROVERKA,
  ZA_CHTO_NOL,
  naytiPovtory,
  poschitatBally,
  razobratChernovik,
  schitatAbzacy,
  schitatSlova,
  slovTekst,
  slovaZadaniya,
  stranicyPdf,
} from '../site/js/engine/sochege.js';
import { NABORY } from '../scripts/lib/sochege-nabor.mjs';

const VSYO = { opora: true, k1: true, p1: true, p2: true, svyaz: true, k3: '2', k4: true, logOsh: 0, k6: true, orfOsh: 0, punkOsh: 0, gramOsh: 0, rechOsh: 0 };
const KODY = Array.from({ length: 10 }, (_, i) => `K${i + 1}`);
const FAYLY = ['sochege', 'sochege-dannye', 'sochege-klishe', 'sochege-problemy', 'sochege-teksty-1', 'sochege-teksty-2', 'sochege-trenazher'].map((f) => `site/js/engine/${f}.js`).concat('site/js/sochege-stranica.js', 'scripts/lib/sochege-nabor.mjs');

test('счёт слов по сноскам утверждённой демоверсии 2027', () => {
  for (const [t, n] of [
    ['', 0],
    ['всё-таки', 1],
    ['всё же', 2],
    ['5 лет', 1],
    ['пять лет', 2],
    ['М.Ю. Лермонтов написал стихи', 3],
    ['А. С. Пушкин – поэт', 2],
    ['Он пришёл и т.д.', 3],
    ['Сочинение 27\nТуман лежал над полем.', 4],
    ['смотрите на обороте', 0],
    ['«Сидим, – сказал он. – Считаем до ста».', 6],
  ]) assert.equal(schitatSlova(t), n, t);
});

test('переписанная из задания проблема в объём не входит', () => {
  const tema = 'Почему важно вовремя просить прощения?';
  assert.equal(slovaZadaniya(tema, `Автор спрашивает: «${tema}» И отвечает.`), 5);
  assert.equal(slovaZadaniya(tema, 'Важно просить прощения.'), 0);
  assert.equal(slovaZadaniya('', 'Любой текст.'), 0);
  assert.equal(razobratChernovik({ tema, chernovik: `${tema} ${'слово '.repeat(149)}`, proverka: VSYO }).bally.vsego, 0);
  assert.equal(razobratChernovik({ tema, chernovik: `${tema} ${'слово '.repeat(150)}`, proverka: VSYO }).bally.vsego, 22);
});

test('склонение, абзацы и повторы', () => {
  assert.equal(slovTekst(1), '1\u00a0слово');
  assert.equal(slovTekst(3), '3\u00a0слова');
  assert.equal(slovTekst(11), '11\u00a0слов');
  assert.equal(schitatAbzacy('Первый.\n\nВторой.\nТретий.'), 3);
  assert.deepEqual(naytiPovtory('доверие греет, доверие лечит, доверие бережёт, доверие спасает')[0], { slovo: 'доверие', skolko: 4 });
});

test('критерии К1–К10: максимумы, все уровни, 22 балла, порог 150 слов', () => {
  assert.equal(MIN_SLOV, 150);
  assert.equal(MAX_BALLOV, 22);
  assert.deepEqual(KRITERII.map((k) => k.max), [1, 3, 2, 1, 2, 1, 3, 3, 3, 3]);
  assert.equal(KRITERII.reduce((s, k) => s + k.max, 0), 22);
  for (const k of KRITERII) {
    assert.deepEqual(k.shkala.map((x) => x[0]), Array.from({ length: k.max + 1 }, (_, i) => k.max - i), k.kod);
    assert.ok(k.neverno && k.verno && k.neverno !== k.verno, k.kod);
  }
  assert.equal(ZA_CHTO_NOL.length, 4);
  assert.equal(TRETYA_PROVERKA.length, 4);
  const obem = STRUKTURA.map((s) => s.obem.match(/\d+/g).map(Number));
  assert.deepEqual([0, 1].map((i) => obem.reduce((s, x) => s + x[i], 0)), [180, 260]);
});

test('самопроверка: порог, опора, К1 = 0, все уровни К2, К3, К5 и грамотности', () => {
  const b = (o) => poschitatBally({ ...VSYO, slov: 180, ...o });
  assert.equal(b({ slov: 149 }).vsego, 0);
  assert.equal(b({ slov: 150 }).vsego, 22);
  assert.equal(b({ opora: false }).vsego, 0);
  const bezK1 = b({ k1: false });
  assert.deepEqual([bezK1.K1, bezK1.K2, bezK1.K3, bezK1.vsego], [0, 0, 0, 16]);
  assert.equal(b({ svyaz: false }).K2, 2);
  assert.equal(b({ p2: false }).K2, 1);
  assert.equal(b({ p1: false, p2: false }).K2, 0);
  assert.deepEqual(['0', '1', '2'].map((k3) => b({ k3 }).K3), [0, 1, 2]);
  assert.deepEqual([0, 1, 2, 3].map((logOsh) => b({ logOsh }).K5), [2, 1, 1, 0]);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((orfOsh) => b({ orfOsh }).K7), [3, 2, 2, 1, 1, 0]);
});

test('8 учебных текстов и образцов: объём, баллы, номера предложений и цитаты', () => {
  // Чужие слова в кавычках: названия книг и фразы самого автора сочинения.
  const NE_IZ_TEKSTA = ['Левша', 'мелкоскоп', 'Станционный смотритель', 'Кто виноват?', 'Что могу сделать я?', 'Уроки французского', 'Война и мир'];
  assert.equal(TEKSTY.length, 8);
  assert.equal(new Set(TEKSTY.flatMap((t) => [t.nazv, t.tema, t.sochinenie[0]])).size, 24);
  for (const t of TEKSTY) {
    const soch = t.sochinenie.join('\n');
    const tw = schitatSlova(t.predl.join(' '));
    const sw = schitatSlova(soch);
    assert.ok(tw >= 260 && tw <= 360, `${t.id}: текст ${tw} слов`);
    assert.ok(sw >= 180 && sw <= 260, `${t.id}: сочинение ${sw} слов`);
    assert.equal(slovaZadaniya(t.tema, soch), 0, `${t.id}: вопрос переписан`);
    assert.equal(KODY.reduce((s, k) => s + t.bally[k], 0), t.bally.vsego, t.id);
    for (const [i, k] of KRITERII.entries()) assert.ok(t.bally[KODY[i]] <= k.max, `${t.id}: ${k.kod}`);
    const razbor = t.razbor.map((x) => x[1].split(' из ').map(Number));
    assert.deepEqual([0, 1].map((i) => razbor.reduce((s, x) => s + x[i], 0)), [t.bally.vsego, 22], `${t.id}: разбор`);
    const nomera = [...soch.matchAll(/предложени[еия] (\d+)(?:–(\d+))?/g)].flatMap((m) => m.slice(1).filter(Boolean).map(Number));
    assert.ok(nomera.length >= 2 && nomera.every((n) => n >= 1 && n <= t.predl.length), `${t.id}: номера ${nomera}`);
    const ishodnyy = t.predl.join(' ');
    for (const [, c] of soch.matchAll(/«([^»]+)»/g)) if (!NE_IZ_TEKSTA.includes(c)) assert.ok(ishodnyy.includes(c), `${t.id}: цитаты нет в тексте: ${c}`);
    // Цитата с номером стоит именно в этом предложении (или в названном промежутке).
    for (const [, c, a, z] of soch.matchAll(/«([^»]+)»[.]? \(предложени[еия] (\d+)(?:–(\d+))?\)/g)) assert.ok(t.predl.slice(a - 1, z ?? a).join(' ').includes(c), `${t.id}: «${c}» не в ${a}`);
  }
  assert.deepEqual(TEKSTY.map((t) => t.bally.vsego), [22, 22, 22, 22, 22, 22, 20, 19]);
});

test('клише, круги проблем, вопросы', () => {
  assert.equal(KLISHE.length, 60);
  assert.equal(new Set(KLISHE.map((x) => x[1])).size, 60);
  for (const r of KLISHE_RAZDELY) assert.equal(KLISHE.filter((x) => x[0] === r).length, 10, r);
  assert.equal(PROBLEMY.length, 24);
  assert.equal(new Set(PROBLEMY.map((x) => x.tema)).size, 24);
  for (const x of PROBLEMY) assert.ok(x.vopros.endsWith('?') && x.poz1 && x.poz2 && x.dovody.length === 2 && x.dovody.every((d) => /«[^»]+»/.test(d)), x.tema);
  assert.equal(FAQ.length, 10);
  assert.equal(new Set(FAQ.map((x) => x[0])).size, 10);
});

test('тренажёр: один верный ответ, его не выдают ни место, ни длина, ни подсказка', () => {
  assert.equal(TRENAZHER.length, 16);
  for (const q of TRENAZHER) {
    assert.equal(new Set(q.varianty).size, 4, q.otryvok);
    assert.ok(q.varianty[q.verno] && q.poyasnenie.length > 30, q.otryvok);
    assert.ok(!q.podskazka.includes(q.varianty[q.verno].replace(/^К\d+: /, '')), q.podskazka);
  }
  for (const i of [0, 1, 2, 3]) assert.equal(TRENAZHER.filter((q) => q.verno === i).length, 4, `место ${i}`);
  const dlinnyy = TRENAZHER.filter((q) => q.varianty.every((v, i) => i === q.verno || v.length < q.varianty[q.verno].length)).length;
  assert.ok(dlinnyy <= 5, `верный самый длинный: ${dlinnyy}`);
});

test('PDF черновика: кегль, низ, перенос на следующий лист', () => {
  const t = TEKSTY[0];
  const soch = t.sochinenie.join('\n\n');
  for (const [chernovik, listov] of [['', 1], [soch, 1], [Array(5).fill(soch).join('\n\n'), 2]]) {
    const pages = stranicyPdf({ tema: t.tema, chernovik, proverka: VSYO });
    assert.ok(listov === 1 ? pages.length === 1 : pages.length >= listov);
    for (const e of pages.flat().filter((x) => x.t)) {
      assert.ok(e.size >= 4.8 && e.y <= 282, `${e.t}: ${e.size}, ${e.y}`);
      assert.ok(!/[\u2014→←≥≤⌫]|undefined|NaN/.test(e.t), e.t);
    }
  }
});

test('16 листов А4: кегль, низ, поля, заполнение', () => {
  const pozicii = NABORY.sochege.LISTY;
  const vse = pozicii.flatMap((q) => q.listy().map((svg, i) => [`${q.id}-${i + 1}`, svg]));
  for (const k of ['id', 'n', 't', 'alt']) assert.equal(new Set(pozicii.map((q) => q[k])).size, pozicii.length, k);
  assert.equal(vse.length, 16);
  for (const [id, svg] of vse) {
    let niz = 0;
    let strok = 0;
    for (const [, attr, t] of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
      if (/книжкой/.test(t)) continue;
      const chislo = (k) => Number(attr.match(new RegExp(`(?:^| )${k}="([\\d.]+)"`))?.[1]);
      const [x, y, size, w] = ['x', 'y', 'font-size', 'textLength'].map(chislo);
      const levo = /text-anchor:middle/.test(attr) ? x - w / 2 : x;
      assert.ok(size >= 4.4, `${id}: кегль ${size}: ${t}`);
      assert.ok(levo >= 10 && levo + w <= 200, `${id}: ширина ${t}`);
      assert.ok(!/[\u2014→←≥≤⌫]|undefined|NaN/.test(t), `${id}: ${t}`);
      niz = Math.max(niz, y + size * 0.25);
      strok += 1;
    }
    for (const [, x1, y1, x2, y2] of svg.matchAll(/d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)) {
      assert.ok(+x1 >= 10 && +x2 <= 200, `${id}: линейка`);
      niz = Math.max(niz, +y1, +y2);
    }
    for (const [, y, h] of svg.matchAll(/d="M[\d.]+ ([\d.]+)h[\d.]+v([\d.]+)h/g)) niz = Math.max(niz, +y + +h);
    assert.ok(niz <= 282, `${id}: низ ${niz}`);
    assert.ok(niz >= 265 && strok >= 5, `${id}: пусто, низ ${niz}, строк ${strok}`);
  }
});

test('язык: обращение на «вы», короткое тире, только условленные имена', () => {
  const svoi = JSON.stringify({ FAQ, KRITERII, PLAN_VREMYA, PRAVILA_SLOV, STRUKTURA, TRETYA_PROVERKA, ZA_CHTO_NOL, KLISHE, PROBLEMY, TRENAZHER, razbor: TEKSTY.map((t) => t.razbor) });
  assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твоё|твои|запиши|выбирай|проверь)(?![а-яё])/i.test(svoi));
  for (const f of FAYLY) {
    const s = readFileSync(f, 'utf8');
    assert.ok(!s.includes('\u2014'), `длинное тире в ${f}`);
    assert.ok(!/(^|[^А-Яа-яЁё])(Аня|Саша|Дима|(?<!Дядя )Ваня|Даша|Мария|Антон|Марина|Наташа(?! Ростов)|Юра|Алёша|Серёжа|Таня)(?![а-яё])/.test(s), `имя в ${f}`);
    assert.ok(!/[\w.]+@[\w-]+\.[a-z]{2,}/i.test(s), `почта в ${f}`);
  }
});
