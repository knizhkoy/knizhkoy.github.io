import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FAQ,
  KLISHE_BEZ_SHTAMPOV,
  KRITERII_GK,
  KRITERII_SK,
  MIN_SLOV,
  NAYDI_OSHIBKU,
  OBRAZCY,
  PLAN_60,
  PONYATIYA,
  POROG_GK,
  VIDY,
  VIDY_OSHIBOK,
  VOPROSY_TEST,
  ZA_CHTO_NOL,
  gramotnost,
  naytiPovtory,
  obrazecPoTeme,
  poschitatBally,
  razobratChernovik,
  schitatAbzacy,
  schitatSlova,
  slovTekst,
  stranicyPdf,
} from '../site/js/engine/sochoge.js';
import { NABORY } from '../scripts/lib/sochoge-nabor.mjs';

const VSYO = { opora: true, sk1: true, primer1: true, poyasn1: true, primer2: true, poyasn2: true, logOsh: 0, kompOk: true };
const FAYLY = ['site/js/engine/sochoge.js', 'site/js/engine/sochoge-ponyatiya.js', 'site/js/engine/sochoge-obrazcy.js', 'site/js/engine/sochoge-oshibki.js', 'site/js/sochoge-stranica.js', 'scripts/lib/sochoge-nabor.mjs'];
const teksty = { FAQ, KLISHE_BEZ_SHTAMPOV, KRITERII_GK, KRITERII_SK, NAYDI_OSHIBKU, OBRAZCY, PLAN_60, PONYATIYA, VIDY, VIDY_OSHIBOK, VOPROSY_TEST, ZA_CHTO_NOL };

test('счёт слов по правилам демоверсии 2027', () => {
  for (const [t, n] of [
    ['', 0],
    ['всё-таки', 1],
    ['всё же', 2],
    ['5 лет', 1],
    ['пять лет', 2],
    ['М.Ю. Лермонтов написал стихи', 3],
    ['А. С. Пушкин – поэт', 2],
    ['Он бежал и т.д.', 3],
    ['Сочинение 13.1\nТуман лежал во дворе.', 4],
    ['Это видно из предложений 6 и 7: «Руки твои».', 7],
  ]) assert.equal(schitatSlova(t), n, t);
});

test('склонение и абзацы', () => {
  assert.equal(slovTekst(1), '1\u00a0слово');
  assert.equal(slovTekst(3), '3\u00a0слова');
  assert.equal(slovTekst(11), '11\u00a0слов');
  assert.equal(slovTekst(22), '22\u00a0слова');
  assert.equal(schitatAbzacy('Первый.\n\nВторой.\nТретий.'), 3);
});

test('критерии: СК – 1, 4, 2, 1 (8), ГК и ФК – 3, 3, 3, 3, 1 (13), вся работа – 38', () => {
  const max = (a) => a.map((x) => x[2]);
  const summa = (a) => max(a).reduce((s, x) => s + x, 0);
  assert.deepEqual(max(KRITERII_SK), [1, 4, 2, 1]);
  assert.deepEqual(max(KRITERII_GK), [3, 3, 3, 3, 1]);
  assert.equal(summa(KRITERII_SK), 8);
  assert.equal(summa(KRITERII_GK), 13);
  assert.equal(6 + 11 + summa(KRITERII_SK) + summa(KRITERII_GK), 38);
  for (const [k, , m, u] of [...KRITERII_SK, ...KRITERII_GK]) assert.deepEqual(u.map((x) => x[0]), Array.from({ length: m + 1 }, (_, i) => m - i), k);
  assert.equal(ZA_CHTO_NOL.length, 3);
});

test('баллы самопроверки: порог 70 слов, опора на текст, все строки СК2 и СК3', () => {
  assert.equal(MIN_SLOV, 70);
  assert.equal(poschitatBally({ ...VSYO, slov: 69 }).vsego, 0);
  assert.equal(poschitatBally({ ...VSYO, slov: 70 }).vsego, 8);
  assert.equal(poschitatBally({ ...VSYO, slov: 90, opora: false }).vsego, 0);
  const sk2 = (primer1, poyasn1, primer2, poyasn2) => poschitatBally({ slov: 80, opora: true, primer1, poyasn1, primer2, poyasn2 }).sk2;
  assert.equal(sk2(true, true, true, true), 4);
  assert.equal(sk2(true, true, true, false), 3);
  assert.equal(sk2(true, false, true, false), 2);
  assert.equal(sk2(true, true, false, false), 2);
  assert.equal(sk2(true, false, false, false), 1);
  assert.equal(sk2(false, true, false, true), 0);
  for (const [o, b] of [[0, 2], [1, 1], [2, 1], [3, 0]]) assert.equal(poschitatBally({ ...VSYO, slov: 80, logOsh: o }).sk3, b);
});

test('грамотность оценивают при 140 словах и больше', () => {
  assert.equal(POROG_GK, 140);
  assert.match(gramotnost(70, 70), /оценят/);
  assert.match(gramotnost(70, 69), /не засчитают/);
  assert.equal(gramotnost(80, ''), '');
  assert.equal(gramotnost(80, 'abc'), '');
});

test('повторы слов и разбор черновика', () => {
  assert.deepEqual(naytiPovtory('доброта помогает, доброта греет, доброта лечит и ещё раз доброта')[0], { slovo: 'доброта', skolko: 4 });
  const r = razobratChernovik({ vidId: '13.3', tema: 'Тема', chernovik: 'Короткий текст.' });
  assert.equal(r.status, 'malo');
  assert.equal(r.bally.nol, true);
  assert.ok(!/NaN|undefined/.test(JSON.stringify(r)));
});

test('24 разных понятия, у каждого заполнены все поля', () => {
  assert.ok(PONYATIYA.length >= 24);
  assert.equal(new Set(PONYATIYA.map((x) => x.id)).size, PONYATIYA.length);
  for (const x of PONYATIYA) for (const k of ['slovo', 'opr', 'komm', 'tezis', 'tekst', 'zhizn']) assert.ok(x[k]?.length > 3, `${x.id}: ${k}`);
});

test('8 образцов: объём, построение, номера предложений и цитаты', () => {
  assert.equal(OBRAZCY.length, 8);
  for (const o of OBRAZCY) {
    const soch = o.sochinenie.join('\n');
    const t = schitatSlova(o.tekst);
    const s = schitatSlova(soch);
    assert.ok(t >= 120 && t <= 200, `${o.id}: текст ${t}`);
    assert.ok(s >= 70 && s <= 110, `${o.id}: сочинение ${s}`);
    assert.equal(o.sochinenie.length, 4, o.id);
    assert.deepEqual(o.razbor.map((x) => x.slice(0, 2).join(' ')), ['СК1 1 из 1', 'СК2 4 из 4', 'СК3 2 из 2', 'СК4 1 из 1'], o.id);
    const nomera = [...soch.matchAll(/предложени(?:и|я|й|ях|е) (\d+)(?:(?: и |–)(\d+))?/g)].flatMap((m) => [m[1], m[2]].filter(Boolean).map(Number));
    assert.ok(nomera.length >= 1, `${o.id}: нет номеров предложений`);
    assert.ok(nomera.every((n) => n >= 1 && n <= o.predl.length), `${o.id}: номера ${nomera}`);
    const ishodnyy = o.predl.join(' ').toLowerCase();
    for (const [, c] of soch.matchAll(/«([^»]+)»/g)) assert.ok(ishodnyy.includes(c.toLowerCase()), `${o.id}: цитаты нет в тексте: ${c}`);
    assert.equal(obrazecPoTeme(o.tema), o);
    const final = o.tema.match(/финала текста: «(.+)»\?$/);
    if (final) assert.equal(o.predl.at(-1).replace(/[«»„“.]/g, ''), final[1].replace(/[«»„“.]/g, ''), `${o.id}: финал`);
    assert.equal(razobratChernovik({ vidId: o.vid, tema: o.tema, chernovik: soch, proverka: VSYO }).bally.vsego, 8);
  }
});

test('виды, «Найдите ошибку», вопросы и частые вопросы заполнены', () => {
  assert.deepEqual(VIDY.map((v) => v.id), ['13.1', '13.2', '13.3']);
  for (const v of VIDY) assert.ok(v.plan.length === 4 && v.nachala.length >= 3 && v.svyazki.length >= 3 && v.temy.length >= 2, v.id);
  assert.equal(NAYDI_OSHIBKU.length, 8);
  for (const z of NAYDI_OSHIBKU) assert.ok(z.q && z.podskazka && z.o && z.ispr);
  assert.ok(VOPROSY_TEST.length >= 6);
  for (const q of VOPROSY_TEST) assert.ok(q.otvety[q.verno] && q.pochemu && new Set(q.otvety).size === q.otvety.length, q.vopros);
  assert.ok(FAQ.length >= 8);
});

test('PDF черновика: кегль не мельче 4,8, строки внутри листа, длинный текст переходит дальше', () => {
  const o = OBRAZCY[0];
  const soch = o.sochinenie.join('\n');
  for (const [chernovik, listov] of [['', 1], [soch, 1], [Array(6).fill(soch).join('\n'), 2]]) {
    const pages = stranicyPdf({ vidId: o.vid, tema: o.tema, chernovik, proverka: VSYO, izlozhenie: 80 });
    assert.ok(pages.length >= listov);
    for (const e of pages.flat().filter((x) => x.t)) {
      assert.ok(e.size >= 4.8 && e.y <= 282, `${e.t}: ${e.size}, ${e.y}`);
      assert.ok(!/[\u2014→←≥≤⌫]|undefined|NaN/.test(e.t), e.t);
    }
  }
});

test('16 листов А4: кегль, низ, поля, заполнение', () => {
  const pozicii = NABORY.sochoge.LISTY;
  const vse = pozicii.flatMap((q) => q.listy().map((svg, i) => [`${q.id}-${i + 1}`, svg]));
  assert.equal(new Set(pozicii.map((q) => q.id)).size, pozicii.length);
  assert.equal(vse.length, 16);
  for (const [id, svg] of vse) {
    const min = /kriterii/.test(id) ? 4.2 : 4.8;
    let niz = 0;
    let strok = 0;
    for (const [, attr, t] of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
      if (/книжкой/.test(t)) continue;
      const chislo = (k) => Number(attr.match(new RegExp(`(?:^| )${k}="([\\d.]+)"`))?.[1]);
      const [x, y, size, w] = ['x', 'y', 'font-size', 'textLength'].map(chislo);
      const levo = /text-anchor:middle/.test(attr) ? x - w / 2 : x;
      assert.ok(size >= min, `${id}: кегль ${size}: ${t}`);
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
  for (const id of ['chernovik', 'chistovik']) {
    const svg = vse.find(([n]) => n.includes(id))[1];
    assert.ok([...svg.matchAll(/d="M14 [\d.]+L196 /g)].length >= 18, `${id}: мало линеек`);
  }
});

test('язык: обращение на «вы», короткое тире, только условленные имена', () => {
  const t = JSON.stringify(teksty);
  // В прямой речи «ты» возможно, поэтому образцы проверяются без исходных текстов, а слова в кавычках пропускаются.
  const bezTekstov = JSON.stringify({ ...teksty, OBRAZCY: OBRAZCY.map((o) => o.razbor) }).replace(/«[^»]*»/g, '');
  assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твоё|твои)(?![а-яё])/i.test(bezTekstov));
  assert.ok(!/(^|[^А-Яа-яЁё])(Аня|Маша|Саша|Дима|Ваня|Даша|Мария|Антон|Марина|Наташа|Юра|Алёша|Серёжа|Таня)(?![а-яё])/.test(t));
  for (const f of FAYLY) {
    const s = readFileSync(f, 'utf8');
    assert.ok(!s.includes('\u2014'), `длинное тире в ${f}`);
    assert.ok(!/[\w.]+@[\w-]+\.[a-z]{2,}/i.test(s), `почта в ${f}`);
  }
});
