import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, statSync } from 'node:fs';
import {
  BANK_SLOV,
  KLASSY,
  NORMY,
  NORMY_KOROTKIE,
  OBRAZCY,
  OSHIBKI,
  TEMY,
  VIDY,
  VOPROSY_FAQ,
  VOPROSY_PROVERKA,
  obrazcyPoKlassu,
  podschetPredlozheniy,
  podschetSlov,
  poiskPovtorov,
  sobratChernovik,
  stranicyPdf,
  temyPoKlassu,
} from '../site/js/engine/soch89.js';

const nezavisimyyPodschet = (s) =>
  String(s)
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/^[^А-Яа-яЁёA-Za-z0-9]+|[^А-Яа-яЁёA-Za-z0-9]+$/g, ''))
    .filter((w) => /[А-Яа-яЁёA-Za-z0-9]/.test(w)).length;

test('темы: по 40 на класс, без повторов и пустых полей', () => {
  assert.equal(new Set(TEMY.map((t) => t.id)).size, TEMY.length);
  for (const k of KLASSY) {
    const vidy = new Set(VIDY[k].map(([id]) => id));
    const list = TEMY.filter((t) => t.k === k);
    assert.equal(list.length, 40, `класс ${k}: ${list.length}`);
    assert.equal(new Set(list.map((t) => t.t)).size, list.length);
    for (const t of list) {
      assert.ok(vidy.has(t.vid), `${t.id}: вид`);
      assert.ok(t.plan.length >= 4, `${t.id}: план`);
      assert.ok(t.slova.length >= 10, `${t.id}: опорные слова`);
      assert.equal(t.nach.length, 2);
      assert.equal(t.kon.length, 2);
    }
  }
});

test('образцы: 22 в 8 классе (200–320), 20 в 9 классе (230–350), по 6 коротких (120–160)', () => {
  const ozhidaemo = { 8: 22, 9: 20 };
  for (const k of KLASSY) {
    const [min, max] = NORMY[k];
    const list = obrazcyPoKlassu(k);
    assert.equal(list.length, ozhidaemo[k], `класс ${k}`);
    const kor = list.filter((x) => x.korotkiy);
    assert.equal(kor.length, 6, `коротких в ${k} классе`);
    for (const o of list) {
      const n1 = podschetSlov(o.tekst);
      const n2 = nezavisimyyPodschet(o.tekst);
      assert.equal(n1, n2, `${o.id}: расхождение подсчёта`);
      assert.ok(n1 >= min && n1 <= max, `${o.id}: ${n1} вне ${min}–${max}`);
      assert.ok(podschetPredlozheniy(o.tekst) >= 8, `${o.id}: мало предложений`);
      assert.ok(o.udachno.length > 15 && o.svoy.length > 15);
      if (o.korotkiy) {
        const nk = podschetSlov(o.korotkiy);
        assert.ok(o.udachnoKor.length > 15, `${o.id}: что удачно в коротком`);
        assert.equal(nk, nezavisimyyPodschet(o.korotkiy), `${o.id} короткий: расхождение`);
        assert.ok(nk >= NORMY_KOROTKIE[0] && nk <= NORMY_KOROTKIE[1], `${o.id} короткий: ${nk}`);
      }
    }
  }
});

test('у каждого образца есть тема с тем же названием и видом', () => {
  assert.equal(new Set(OBRAZCY.map((o) => o.id)).size, OBRAZCY.length);
  for (const o of OBRAZCY) {
    const t = TEMY.find((x) => x.k === o.k && x.t === o.t);
    assert.ok(t, `${o.id}: нет темы «${o.t}»`);
    assert.equal(o.vid, t.vid, `${o.id}: вид`);
  }
});

test('начала, концы, советы и вопросы плана не повторяются', () => {
  const raz = (spisok, chto) => assert.equal(new Set(spisok).size, spisok.length, chto);
  raz(TEMY.flatMap((t) => [...t.nach, ...t.kon]), 'начала и концы тем');
  raz(TEMY.flatMap((t) => t.plan.map(([, v]) => v)), 'вопросы плана');
  raz(OBRAZCY.map((o) => o.udachno), 'что удачно');
  raz(OBRAZCY.map((o) => o.svoy), 'как написать по-своему');
  raz(OBRAZCY.map((o) => o.tekst.split(' ').slice(0, 3).join(' ')), 'первые слова образцов');
  for (const x of [...TEMY.flatMap((t) => [...t.nach, ...t.kon]), ...OBRAZCY.flatMap((o) => o.tekst.split('\n'))]) {
    assert.match(x, /[.!?…»]$/, `нет точки: ${x.slice(-40)}`);
    assert.doesNotMatch(x, / {2}|\s[,.!?;]|данное произведение|данной теме|на протяжении всего произведения/i, x.slice(0, 60));
    assert.equal(x.split('«').length, x.split('»').length, `кавычки: ${x.slice(0, 60)}`);
  }
});

test('герои и слова заголовков не перепутаны между классами', () => {
  const vse = (k) => obrazcyPoKlassu(k).map((o) => o.t).join(' ');
  assert.doesNotMatch(vse(8), /Онегин|Печорин|Чацк|Чичиков|Игорев/);
  assert.doesNotMatch(vse(9), /Ревизор|Гринёв|Мцыри|Шинель|Недоросль/);
});

test('движок: подсчёт слов, повторы и сборка черновика', () => {
  assert.equal(podschetSlov(''), 0);
  assert.equal(podschetSlov('Ясный – осенний день!'), 3);
  assert.equal(podschetSlov('Сквозник-Дмухановский приехал.'), 2);
  assert.equal(podschetPredlozheniy('Тихо. Светло! Кто здесь?'), 3);
  const p = poiskPovtorov('Герой пришёл домой. Герой открыл дверь. Усталый герой сел.');
  assert.equal(p[0].slovo, 'герой');
  assert.equal(p[0].skolko, 3);

  const ch = sobratChernovik({
    klass: 8,
    nachalo: 'В комедии показан сильный страх',
    otvety: ['Чиновники верят слуху', 'Он боится проверки'],
    konec: 'Поэтому смех сменяется тревогой',
    rezhim: 'korotkiy',
  });
  assert.equal(ch.predl, 4);
  assert.equal(ch.status, 'malo');
  assert.equal(ch.min, 120);
  assert.equal(ch.max, 160);
  assert.equal(ch.slov, 15);
  assert.equal(ch.tekst, 'В комедии показан сильный страх. Чиновники верят слуху. Он боится проверки. Поэтому смех сменяется тревогой.');
  const slova = (n) => sobratChernovik({ klass: 9, nachalo: 'слово '.repeat(n) }).status;
  assert.deepEqual([0, 229, 230, 350, 351].map(slova), ['pusto', 'malo', 'norma', 'norma', 'mnogo']);
});

test('ключ к вопросам о книгах верный', () => {
  const otvet = (nach) => { const q = VOPROSY_PROVERKA.find((x) => x.vopros.includes(nach)); return q.otvety[q.verno]; };
  assert.match(otvet('смотрителя училищ'), /Хлопов/);
  assert.match(otvet('злонравия'), /Простаковой/);
  assert.match(otvet('жанр «Мёртвых душ»'), /Поэма/);
  assert.match(otvet('раньше остальных'), /Тамани/);
  assert.match(otvet('прорехой'), /Плюшкина/);
  assert.match(otvet('два таланта'), /Умеренность и аккуратность/);
  assert.match(otvet('золотом слове'), /вместе/);
});

test('проверьте себя и FAQ: по 6 вопросов и 8 FAQ на класс', () => {
  for (const k of KLASSY) {
    const qs = VOPROSY_PROVERKA.filter((q) => q.k === k);
    assert.equal(qs.length, 6);
    for (const q of qs) {
      assert.equal(new Set(q.otvety).size, q.otvety.length);
      assert.ok(q.verno >= 0 && q.verno < q.otvety.length);
      assert.ok(q.podskazka.length > 10);
      assert.ok(q.pochemu.length > 15);
    }
    assert.ok(new Set(qs.map((q) => q.verno)).size >= 4, 'верный ответ стоит на разных местах');
    const samyy = qs.filter((q) => q.otvety.every((o, i) => i === q.verno || o.length < q.otvety[q.verno].length));
    assert.ok(samyy.length <= 2, 'верный ответ не должен выделяться длиной');
    assert.equal(VOPROSY_FAQ[k].length, 8);
    assert.equal(OSHIBKI[k].length, 5);
    assert.equal(BANK_SLOV[k].length, 6);
  }
});

test('PDF-страницы собираются для темы и длинного черновика', () => {
  const t = temyPoKlassu(8, 'literatura')[0];
  const p1 = stranicyPdf({ klass: 8, tema: t, chernovik: 'Краткий черновик.' });
  assert.ok(p1.length >= 1 && p1[0].length > 10);
  const p2 = stranicyPdf({ klass: 9, tema: t, chernovik: 'Мы внимательно анализируем детали и строим точный аргумент. '.repeat(80) });
  assert.ok(p2.length >= 2);
  assert.ok(p2.flat().every((x) => !x.t || x.y <= 280));
});

test('файл наборов листов А4: полные имена папок, listy и dva, без sheet и URL', () => {
  const txt = readFileSync(new URL('../scripts/lib/soch89-nabor.mjs', import.meta.url), 'utf8');
  assert.ok(txt.includes('sochineniya-${g}-klass'));
  assert.ok(txt.includes('listy(') && txt.includes('dva('));
  assert.ok(!txt.includes('sheet('), 'нельзя вызывать sheet() напрямую');
  assert.ok(!/книжкой\.рф/i.test(txt), 'нельзя дублировать URL сайта');
});

test('размер файлов < 300 КБ, без длинного тире и запрещённых слов', () => {
  const files = [
    '../site/js/engine/soch89.js',
    '../site/js/engine/soch89-slova-8.js',
    '../site/js/engine/soch89-slova-9.js',
    '../site/js/engine/soch89-obrazcy-8.js',
    '../site/js/engine/soch89-obrazcy-9.js',
    '../site/js/soch89-stranica.js',
    '../scripts/lib/soch89-nabor.mjs',
  ];
  const zapret = /(красно[д]ар|в современном мире|данная проблема|автор заставляет задуматься|за пять минут|за минуту|малыши|фипи)/i;
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    assert.ok(statSync(url).size < 300 * 1024, `${rel}: слишком большой`);
    const txt = readFileSync(url, 'utf8');
    assert.ok(!txt.includes('\u2014'), `${rel}: длинное тире`);
    assert.ok(!zapret.test(txt), `${rel}: запрещённое слово (${txt.match(zapret)?.[0]})`);
  }
});

test('образцы: нет одинаковых предложений между текстами', () => {
  const gde = new Map();
  for (const o of OBRAZCY) {
    for (const p of o.tekst.split(/(?<=[а-яё0-9»)][.!?…]»?)\s+(?=[А-ЯЁ«])/)) {
      const klyuch = p.toLowerCase().replace(/[^а-яё0-9]+/g, ' ').trim();
      if (klyuch.split(' ').length < 4) continue;
      assert.ok(!gde.has(klyuch), `повтор в ${o.id} и ${gde.get(klyuch)}: ${p}`);
      gde.set(klyuch, o.id);
    }
  }
});

test('вопросы плана без ошибок рода после местоимения «ты»', () => {
  for (const x of TEMY) {
    for (const [, v] of x.plan) {
      assert.ok(!/(^|\s)ты\s+(не\s+)?[а-яё]+л[а]?(\s|\?|,)/i.test(v), `${x.id}: ${v}`);
    }
  }
});
