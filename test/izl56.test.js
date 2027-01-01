import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DIAPAZON_SLOV,
  KLASSY,
  TEKSTY_5,
  TEKSTY_6,
  abzacy,
  naVy,
  naytiTekst,
  proveritIzlozhenie,
  punktovSkl,
  razbitPredlozheniya,
  schitatSlova,
  slovaSkl,
  stranicyIzlozheniya,
  tekstyKlassa,
  temyKlassa,
  toZheSlovo,
  vybratTeksty,
} from '../site/js/engine/izl56.js';
import { NABORY } from '../scripts/lib/izl56-nabor.mjs';

const nezavisimyyPodschet = (s) =>
  String(s)
    .replace(/[.,!?:;«»„“"()–\u2014]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && w !== '-' && /[а-яёa-z0-9]/i.test(w)).length;

test('по 20 текстов на класс, распределение видов и 2 контрольных', () => {
  for (const k of KLASSY) {
    const vse = tekstyKlassa(k);
    assert.equal(vse.length, 20);
    assert.equal(vse.filter((x) => x.vid === 'podrobnoe').length, 10);
    assert.equal(vse.filter((x) => x.vid === 'szhatoe').length, 5);
    assert.equal(vse.filter((x) => x.vid === 'vyborochnoe').length, 3);
    assert.equal(vse.filter((x) => x.vid === 'tvorcheskoe').length, 2);
    assert.equal(vse.filter((x) => x.kontrolnyy === 'polugodie').length, 1);
    assert.equal(vse.filter((x) => x.kontrolnyy === 'god').length, 1);
  }
});

test('число слов в границах, длина образцов, план и абзацы', () => {
  for (const k of KLASSY) {
    const [lo, hi] = DIAPAZON_SLOV[k];
    for (const t of tekstyKlassa(k)) {
      const n = nezavisimyyPodschet(t.tekst);
      assert.equal(schitatSlova(t.tekst), n, t.id);
      assert.ok(n >= lo && n <= hi, `${t.id}: ${n} вне [${lo}, ${hi}]`);
      const s = nezavisimyyPodschet(t.obrazecSzhatoe);
      assert.ok(s >= n * 0.2 && s <= n * 0.36, `${t.id}: сжатый ${s} из ${n}`);
      const p = nezavisimyyPodschet(t.obrazecPodrobnoe);
      assert.ok(p >= n * 0.55 && p < n, `${t.id}: подробный ${p} из ${n}`);
      assert.equal(Boolean(t.obrazecVyborochnoe), t.vid === 'vyborochnoe', `${t.id}: выборочный образец`);
      assert.ok(abzacy(t.tekst).length >= 4, `${t.id}: абзацы`);
      assert.ok(t.plan.length >= 4 && t.plan.length <= 7, `${t.id}: план ${t.plan.length}`);
      assert.ok(t.trudnye.length >= 6 && t.trudnye.length <= 10, `${t.id}: трудные ${t.trudnye.length}`);
      assert.ok(t.voprosy.length >= 3 && t.voprosy.length <= 4, `${t.id}: вопросы ${t.voprosy.length}`);
      assert.ok(t.tvorcheskoe.zadanie && t.tvorcheskoe.podskazka && t.tvorcheskoe.samoproverka, t.id);
    }
  }
});

test('ключевые слова встречаются в исходном тексте, начала и концы не повторяются', () => {
  const vse = [...TEKSTY_5, ...TEKSTY_6];
  const nachala = new Set();
  const koncy = new Set();
  for (const t of vse) {
    assert.deepEqual(proveritIzlozhenie(t, t.tekst).propushcheny, [], `${t.id}: опорные слова не найдены в тексте`);
    const pr = razbitPredlozheniya(t.tekst);
    assert.ok(!nachala.has(pr[0]), `повтор начала: ${t.id}`);
    assert.ok(!koncy.has(pr[pr.length - 1]), `повтор конца: ${t.id}`);
    nachala.add(pr[0]);
    koncy.add(pr[pr.length - 1]);
  }
});

test('нет длинного тире и штампов', () => {
  const json = JSON.stringify({ TEKSTY_5, TEKSTY_6 });
  assert.ok(!json.includes('\u2014'), 'найдено длинное тире');
  assert.ok(!/каждый из нас|в нашем мире|таким образом/i.test(json), 'найден штамп');
});

test('фильтрация, склонения и обращение на «вы»', () => {
  assert.ok(vybratTeksty(5, { vid: 'szhatoe' }).length === 5);
  assert.ok(vybratTeksty(6, { tema: 'pomeshchenie' }).length >= 3);
  assert.equal(naytiTekst(5, 'k5-1').id, 'k5-1');
  assert.equal(temyKlassa(5).length, 6);
  assert.equal(slovaSkl(1), '1\u00a0слово');
  assert.equal(slovaSkl(3), '3\u00a0слова');
  assert.equal(slovaSkl(15), '15\u00a0слов');
  assert.equal(punktovSkl(4), '4\u00a0пункта');
  assert.equal(naVy('Запиши план и проверь слова'), 'Запишите план и проверьте слова');
});

test('проверка изложения без процентов и с поиском опечаток', () => {
  const t = naytiTekst(5, 'k5-1');
  const pusto = proveritIzlozhenie(t, '   ');
  assert.equal(pusto.pusto, true);
  assert.ok(!pusto.itog.includes('%'));

  const otvet = proveritIzlozhenie(t, 'коля нашёл латуный компас и стрелка указала на север через туман, дедушка помог в сторожке, потом внук сшил чехол.');
  assert.equal(otvet.pusto, false);
  assert.ok(otvet.naydeny.length >= 4);
  assert.ok(otvet.imenaOshibki.length >= 1, 'должна найтись строчная буква в имени Коля');
  assert.ok(otvet.trudnyeOshibki.length >= 1, 'должна найтись опечатка «латуный»');
  assert.ok(!otvet.itog.includes('%'), 'проценты запрещены');
});

test('на исходных текстах и образцах проверка не находит ложных ошибок', () => {
  for (const t of [...TEKSTY_5, ...TEKSTY_6]) {
    for (const x of [t.tekst, t.obrazecPodrobnoe, t.obrazecSzhatoe, t.obrazecVyborochnoe].filter(Boolean)) {
      const r = proveritIzlozhenie(t, x);
      assert.deepEqual([...r.imenaOshibki, ...r.trudnyeOshibki], [], t.id);
    }
  }
});

test('формы слов узнаются, посторонние слова – нет', () => {
  for (const [a, b] of [['чехол', 'чехла'], ['леток', 'летка'], ['пень', 'пня'], ['мох', 'мхом'], ['крышка', 'крышек'], ['костёр', 'костра'], ['латунный', 'латунного'], ['туман', 'тумане'], ['ливень', 'ливня']]) assert.ok(toZheSlovo(a, b), `${a} – ${b}`);
  for (const [a, b] of [['мох', 'мохнатый'], ['компас', 'компания'], ['туман', 'туманность'], ['печь', 'печальный']]) assert.ok(!toZheSlovo(a, b), `${a} – ${b}`);
});

test('слово «свет» не принимается за имя, а имя со строчной буквы находится', () => {
  const soSvetom = [...TEKSTY_5, ...TEKSTY_6].filter((t) => /(^|[^а-яё])свет[а-я]*/.test(t.tekst));
  for (const t of soSvetom) assert.deepEqual(proveritIzlozhenie(t, 'В комнате не было света.').imenaOshibki, [], t.id);
  assert.equal(proveritIzlozhenie(naytiTekst(5, 'k5-1'), 'Компас нашёл коля. У дедушки, для поля и колодца он не нужен.').imenaOshibki.length, 1);
});

test('на сайте в заданиях не остаётся обращения на «ты»', () => {
  const ty = /(?<![а-яё-])(ты|тебя|тебе|тво[а-яё]+|[а-яё]+(?:ешь|ёшь|ишь)|напиши|возьми|придумай|расскажи|перечитай|проверь|вспомни|опиши|назови|найди|сравни|подумай|объясни|используй|выбери|покажи|представь|начни)(?![а-яё-])/i;
  for (const t of [...TEKSTY_5, ...TEKSTY_6]) {
    for (const x of [...t.voprosy.flatMap((q) => q.slice(0, 2)), ...Object.values(t.tvorcheskoe)]) assert.ok(!ty.test(naVy(x)), `${t.id}: ${naVy(x)}`);
  }
});

test('длинный пересказ в PDF не обрезается и не выходит за лист', () => {
  const t = naytiTekst(6, 'k6-1');
  const dlinnyy = `${Array.from({ length: 12 }, () => t.tekst).join('\n')}\nПоследнее слово: конецпересказа.`;
  const pages = stranicyIzlozheniya(6, t, dlinnyy);
  assert.ok(pages.length > 3);
  assert.ok(pages.flat().some((x) => x.t?.includes('конецпересказа')));
  for (const x of pages.flat()) if (x.t) assert.ok(x.y <= 282, x.t);
});

test('страницы PDF формируются корректно (2 листа А4)', () => {
  for (const k of KLASSY) {
    const t = tekstyKlassa(k)[0];
    const pages = stranicyIzlozheniya(k, t, t.obrazecSzhatoe);
    assert.equal(pages.length, 2);
    assert.ok(pages[0].length > 5 && pages[1].length > 5);
  }
});

test('наборы листов А4: по 14 листов на класс, уникальные поля и чистый SVG', () => {
  for (const k of KLASSY) {
    const q = NABORY[`izl56${k}`];
    assert.ok(q, `нет набора izl56${k}`);
    assert.equal(q.id, `izlozheniya-${k}-klass`);
    let total = 0;
    for (const f of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(q.LISTY.map((x) => x[f])).size, q.LISTY.length, `повтор ${f}`);
    }
    for (const l of q.LISTY) {
      const svgs = l.listy();
      total += svgs.length;
      for (const svg of svgs) {
        assert.ok(!/NaN|undefined|null|\[object|\u2014/.test(svg), `брак в ${l.id}`);
      }
    }
    assert.equal(total, 14, `${k} класс: должно быть 14 листов, получено ${total}`);
  }
});
