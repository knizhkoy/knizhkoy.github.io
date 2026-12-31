import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DATY_PRAVILA,
  FAQ,
  KNIGI,
  KRITERII,
  MIN_SLOV,
  OBRAZCY,
  PLAN_TRI_NEDELI,
  POSLE_NEZACHETA,
  RAZDELY,
  REK_SLOV,
  STRUKTURA,
  SVYAZKI,
  TEMY,
  TEMY_DEKABR,
  TEMY_ISTORIYA,
  TREBOVANIYA,
  TRENAZHER_DOVOD,
  TRENAZHER_LOGIKA,
  TRENAZHER_SHTAMP,
  VSTUPLENIYA,
  ZAKLYUCHENIYA,
  abzacyTekst,
  knigTekst,
  naytiPovtory,
  obrazecPoTeme,
  podobratKnigi,
  proveritSochinenie,
  razobratChernovik,
  schitatAbzacy,
  schitatSlova,
  slovTekst,
  stranicyPdf,
} from '../site/js/engine/itogsoch.js';
import { NABORY } from '../scripts/lib/itogsoch-nabor.mjs';

const FAYLY = [
  'site/js/engine/itogsoch.js',
  'site/js/engine/itogsoch-temy.js',
  'site/js/engine/itogsoch-knigi.js',
  'site/js/engine/itogsoch-materialy.js',
  'site/js/engine/itogsoch-obrazcy-1.js',
  'site/js/engine/itogsoch-obrazcy-2.js',
  'site/js/itogsoch-stranica.js',
  'scripts/lib/itogsoch-nabor.mjs',
];

test('счёт слов по правилам ФИПИ для итогового сочинения', () => {
  for (const [t, n] of [
    ['', 0],
    ['всё-таки', 1],
    ['всё же', 2],
    ['5 лет', 1],
    ['пять лет', 2],
    ['М.Ю. Лермонтов написал роман', 3],
    ['А. С. Пушкин – поэт', 2],
    ['Отец 2 раза повторил просьбу.', 4],
  ]) assert.equal(schitatSlova(t), n, t);
});

test('склонение слов, абзацев и книг', () => {
  assert.equal(slovTekst(1), '1\u00a0слово');
  assert.equal(slovTekst(2), '2\u00a0слова');
  assert.equal(slovTekst(11), '11\u00a0слов');
  assert.equal(slovTekst(250), '250\u00a0слов');
  assert.equal(abzacyTekst(4), '4\u00a0абзаца');
  assert.equal(knigTekst(1), '1\u00a0книга');
  assert.equal(knigTekst(4), '4\u00a0книги');
  assert.equal(knigTekst(40), '40\u00a0книг');
  assert.equal(schitatAbzacy('Первый.\n\nВторой.\nТретий.'), 3);
});

test('проверка требований № 1–2 и критериев К1–К5', () => {
  assert.equal(MIN_SLOV, 250);
  assert.equal(REK_SLOV, 350);
  assert.equal(proveritSochinenie({ slov: 249, samostoyat: true, k1: true, k2: true, k3: true }).zachet, false);
  assert.equal(proveritSochinenie({ slov: 250, samostoyat: false, k1: true, k2: true, k3: true }).zachet, false);
  assert.equal(proveritSochinenie({ slov: 250, samostoyat: true, k1: false, k2: true, k3: true }).zachet, false);
  assert.equal(proveritSochinenie({ slov: 250, samostoyat: true, k1: true, k2: false, k3: true }).zachet, false);
  assert.equal(proveritSochinenie({ slov: 250, samostoyat: true, k1: true, k2: true }).zachet, false);
  assert.equal(proveritSochinenie({ slov: 250, samostoyat: true, k1: true, k2: true, k3: true }).zachet, true);
  assert.equal(proveritSochinenie({ slov: 260, samostoyat: true, k1: true, k2: true, k4: true }).zachet, true);
  assert.equal(proveritSochinenie({ slov: 360, samostoyat: true, k1: true, k2: true, k5: true }).zachet, true);
});

test('разделы, подразделы и 60 учебных тем', () => {
  assert.equal(RAZDELY.length, 3);
  assert.deepEqual(RAZDELY.map((r) => r.podrazdely.length), [4, 3, 4]);
  assert.equal(TEMY.length, 60);
  assert.equal(new Set(TEMY.map((t) => t.id)).size, 60);
  assert.equal(new Set(TEMY.map((t) => t.tekst)).size, 60);
  for (const r of ['1', '2', '3']) assert.equal(TEMY.filter((t) => t.razdel === r).length, 20);
  // Учебные темы не выдают за настоящие: совпадений с опубликованными темами нет.
  for (const x of [...TEMY_DEKABR, ...TEMY_ISTORIYA]) assert.ok(!TEMY.some((t) => t.tekst === x), x);
  assert.equal(TEMY_DEKABR.length, 6);
});

test('банк доводов: 40 книг и фильтрация', () => {
  assert.equal(KNIGI.length, 40);
  assert.equal(new Set(KNIGI.map((k) => k.id)).size, 40);
  for (const k of KNIGI) {
    assert.ok(k.avtor && k.nazvanie && k.oChem.length > 20, k.id);
    assert.ok(k.razdely.length >= 1 && k.podrazdely.length >= 1, k.id);
    assert.ok(k.epizody.length >= 2 && k.epizody.length <= 3, `${k.id}: эпизоды`);
  }
  assert.ok(podobratKnigi({ razdel: '3', podrazdel: '3.2' }).length >= 2);
  assert.ok(podobratKnigi({ poisk: 'пушкин' }).length >= 4);
});

test('структура, 40 связок, 12 вступлений, 12 заключений и тренажёры', () => {
  assert.equal(STRUKTURA.length, 4);
  assert.equal(SVYAZKI.length, 40);
  assert.equal(VSTUPLENIYA.length, 12);
  assert.equal(ZAKLYUCHENIYA.length, 12);
  assert.equal(TRENAZHER_DOVOD.length, 16);
  assert.equal(TRENAZHER_LOGIKA.length, 10);
  assert.equal(TRENAZHER_SHTAMP.length, 12);
  assert.equal(FAQ.length, 10);
  assert.equal(POSLE_NEZACHETA.length, 6);
  assert.equal(PLAN_TRI_NEDELI.length, 3);
  assert.equal(TREBOVANIYA.length, 2);
  assert.equal(KRITERII.length, 5);
  for (const z of TRENAZHER_DOVOD) assert.ok(z.tema && z.kniga && z.podskazka && z.razbor && typeof z.podhodit === 'boolean');
  for (const z of TRENAZHER_LOGIKA) assert.ok(z.fragment && z.podskazka && z.oshibka && z.ispravlenie);
  for (const z of TRENAZHER_SHTAMP) assert.ok(z.shtamp && z.podskazka && z.pochemu);
});

test('тренажёр: один верный ответ, не всегда первый и не всегда самый длинный', () => {
  for (const nabor of [TRENAZHER_LOGIKA, TRENAZHER_SHTAMP]) {
    for (const z of nabor) assert.ok(z.varianty.length === 3 && new Set(z.varianty).size === 3 && z.varianty[z.verno], z.podskazka);
    for (const j of [0, 1, 2]) assert.ok(nabor.filter((z) => z.verno === j).length >= 3, `место ${j}`);
    const dlinnyh = nabor.filter((z) => z.varianty.every((v, j) => j === z.verno || v.length < z.varianty[z.verno].length)).length;
    assert.ok(dlinnyh <= nabor.length / 3, `верный самый длинный: ${dlinnyh}`);
  }
  const da = TRENAZHER_DOVOD.filter((z) => z.podhodit).length;
  assert.ok(da >= 6 && da <= 10);
});

test('8 образцов: объём от 350 слов, разное построение, план и разбор К1–К5', () => {
  assert.equal(OBRAZCY.length, 8);
  assert.equal(new Set(OBRAZCY.map((o) => o.stroenie)).size, 8);
  assert.ok(new Set(OBRAZCY.map((o) => o.abzacy.length)).size > 1);
  for (const o of OBRAZCY) {
    const tekst = o.abzacy.join('\n\n');
    const slov = schitatSlova(tekst);
    assert.ok(slov >= 350 && slov <= 460, `${o.id}: объём ${slov}`);
    assert.equal(o.abzacy.length, o.plan.length, o.id);
    assert.deepEqual(o.razbor.map((x) => x[0]), ['К1', 'К2', 'К3', 'К4', 'К5'], o.id);
    assert.equal(obrazecPoTeme(o.tema), o);
    assert.ok(TEMY.some((t) => t.tekst === o.tema && t.razdel === o.razdel && t.podrazdel === o.podrazdel), `${o.id}: темы нет в списке`);
    const r = razobratChernovik({ razdel: o.razdel, tema: o.tema, chernovik: tekst, proverka: { samostoyat: true, k1: true, k2: true, k3: true, k4: true, k5: true } });
    assert.equal(r.rezultat.zachet, true, o.id);
    assert.equal(r.status, 'ok', o.id);
  }
});

test('повторы слов и PDF черновика', () => {
  assert.equal(naytiPovtory('доброта помогает, доброта греет, доброта лечит, доброта спасает, доброта учит')[0].slovo, 'доброта');
  const o = OBRAZCY[0];
  for (const [chernovik, minListov] of [['', 1], [o.abzacy.join('\n\n'), 2]]) {
    const pages = stranicyPdf({
      razdel: o.razdel,
      tema: o.tema,
      chernovik,
      proverka: { samostoyat: true, k1: true, k2: true, k3: true, k4: true, k5: true },
    });
    assert.ok(pages.length >= minListov, `листов ${pages.length} < ${minListov}`);
    for (const e of pages.flat().filter((x) => x.t)) {
      assert.ok(e.size >= 4.4 && e.y <= 282, `${e.t}: ${e.size}, ${e.y}`);
      assert.ok(!/[\u2014→←≥≤⌫]|undefined|NaN/.test(e.t), e.t);
    }
  }
});

test('16 листов А4: поля, кегль не мельче 4,4 мм, низ не ниже 282 мм, листы заполнены', () => {
  const n = NABORY.itogsoch;
  assert.equal(n.id, 'itogovoe-sochinenie');
  const pozicii = n.LISTY;
  for (const k of ['id', 'n', 't', 'alt']) assert.equal(new Set(pozicii.map((q) => q[k])).size, pozicii.length, k);
  const vse = pozicii.flatMap((q) => q.listy().map((svg, i) => [`${q.id}-${i + 1}`, svg]));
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
      assert.ok(levo >= 10 && levo + w <= 200, `${id}: за краем ${t} (${levo.toFixed(1)}–${(levo + w).toFixed(1)})`);
      assert.ok(!/[\u2014→←≥≤⌫]|undefined|NaN/.test(t), `${id}: запрещённый знак: ${t}`);
      niz = Math.max(niz, y + size * 0.25);
      strok += 1;
    }
    for (const [, x1, y1, x2, y2] of svg.matchAll(/d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)) {
      assert.ok(+x1 >= 10 && +x2 <= 200, `${id}: линейка за краем`);
      niz = Math.max(niz, +y1, +y2);
    }
    for (const [, y, h] of svg.matchAll(/d="M[\d.]+ ([\d.]+)h[\d.]+v([\d.]+)h/g)) niz = Math.max(niz, +y + +h);
    assert.ok(niz <= 282, `${id}: низ ${niz}`);
    assert.ok(niz >= 265 && strok >= 5, `${id}: пусто снизу, низ ${niz}, строк ${strok}`);
  }
});

test('язык и чистота файлов: обращение на «вы», короткое тире, без штампов и почты', () => {
  const teksty = {
    RAZDELY, TEMY, KNIGI, DATY_PRAVILA, TREBOVANIYA, KRITERII, STRUKTURA, SVYAZKI, VSTUPLENIYA, ZAKLYUCHENIYA, OBRAZCY, FAQ,
    POSLE_NEZACHETA, PLAN_TRI_NEDELI, TRENAZHER_DOVOD, TRENAZHER_LOGIKA, listy: NABORY.itogsoch.LISTY.flatMap((q) => q.listy()),
    shtamp: TRENAZHER_SHTAMP.map((x) => [x.podskazka, x.varianty[x.verno], x.pochemu]),
  };
  const vse = JSON.stringify(teksty);
  for (const s of ['в современном мире', 'данная проблема', 'автор заставляет задуматься']) assert.ok(!vse.toLowerCase().includes(s), `найдена нежелательная фраза: ${s}`);
  assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твоё|твои)(?![а-яё])/i.test(vse));
  for (const f of FAYLY) {
    const content = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!content.includes('\u2014'), `длинное тире в ${f}`);
    assert.ok(!/[\w.]+@[\w-]+\.[a-z]{2,}/i.test(content), `почта в ${f}`);
  }
});
