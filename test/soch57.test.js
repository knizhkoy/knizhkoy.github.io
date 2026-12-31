import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, statSync } from 'node:fs';
import {
  KARTINY,
  KLASSY,
  NORMY,
  OBRAZCY,
  TEMY,
  VIDY,
  VOPROSY_FAQ,
  VOPROSY_PROVERKA,
  kartinyPoKlassu,
  obrazcyPoKlassu,
  podschetPredlozheniy,
  podschetSlov,
  poiskPovtorov,
  sobratChernovik,
  stranicyPdf,
  temyPoKlassu,
} from '../site/js/engine/soch57.js';

const nezavisimyyPodschet = (s) =>
  String(s)
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/^[^А-Яа-яЁёA-Za-z0-9]+|[^А-Яа-яЁёA-Za-z0-9]+$/g, ''))
    .filter((w) => /[А-Яа-яЁёA-Za-z0-9]/.test(w)).length;

test('темы: не меньше 24 на класс, без повторов и пустых полей', () => {
  const vidy = new Set(VIDY.map(([k]) => k));
  assert.equal(new Set(TEMY.map((t) => t.id)).size, TEMY.length);
  for (const k of KLASSY) {
    const list = TEMY.filter((t) => t.k === k);
    assert.ok(list.length >= 24, `класс ${k}: ${list.length}`);
    assert.equal(new Set(list.map((t) => t.t)).size, list.length);
    for (const t of list) {
      assert.ok(vidy.has(t.vid), `${t.id}: вид`);
      assert.ok(t.plan.length >= 3, `${t.id}: план`);
      assert.ok(t.slova.length >= 10, `${t.id}: опорные слова`);
      assert.equal(t.nach.length, 2);
      assert.equal(t.kon.length, 2);
    }
  }
});

test('картины: по 8 на класс; у авторов после 1940 года только план и слова', () => {
  assert.equal(KARTINY.length, 24);
  for (const k of KLASSY) {
    const list = kartinyPoKlassu(k);
    assert.equal(list.length, 8);
    assert.equal(new Set(list.map((x) => x.t)).size, list.length);
    for (const x of list) {
      assert.ok(x.plan.length >= 4);
      assert.ok(x.slova.length >= 10);
      if (x.tolkoPlan) {
        assert.equal(x.opis.trim(), '', `${x.id}: не должно быть описания`);
      } else {
        assert.ok(x.opis.trim().length > 60, `${x.id}: пустое описание`);
        assert.ok(x.god.trim().length >= 4, `${x.id}: нет года`);
      }
    }
  }
});

test('образцы: по 6 на класс, объём совпадает с независимым подсчётом и в норме', () => {
  assert.equal(OBRAZCY.length, 18);
  for (const k of KLASSY) {
    const [min, max] = NORMY[k];
    const list = obrazcyPoKlassu(k);
    assert.equal(list.length, 6);
    for (const o of list) {
      const n1 = podschetSlov(o.tekst);
      const n2 = nezavisimyyPodschet(o.tekst);
      assert.equal(n1, n2, `${o.id}: расхождение подсчёта слов`);
      assert.ok(n1 >= min && n1 <= max, `${o.id}: ${n1} вне ${min}–${max}`);
      assert.ok(podschetPredlozheniy(o.tekst) >= 6);
      assert.ok(o.udachno.length > 15 && o.svoy.length > 15);
    }
  }
});

test('движок: подсчёт слов, повторы и сборка черновика', () => {
  assert.equal(podschetSlov(''), 0);
  assert.equal(podschetSlov('Ясный – осенний день!'), 3);
  assert.equal(podschetSlov('Тёмно-зелёная листва.'), 2);
  assert.equal(podschetPredlozheniy('Тихо. Светло! Кто здесь?'), 3);
  const p = poiskPovtorov('Герой пришёл домой. Герой открыл дверь. Усталый герой сел.');
  assert.equal(p[0].slovo, 'герой');
  assert.equal(p[0].skolko, 3);

  const ch = sobratChernovik({
    klass: 5,
    nachalo: 'В рассказе показан сильный характер',
    otvety: ['Герой честно трудился', 'Он защитил слабого'],
    konec: 'Поэтому автор уважает его',
  });
  assert.equal(ch.predl, 4);
  assert.equal(ch.status, 'malo');
  assert.ok(ch.tekst.includes('Герой честно трудился.'));
});

test('проверьте себя: по 5 вопросов на класс, подсказка, пояснение, верный один', () => {
  for (const k of KLASSY) {
    const qs = VOPROSY_PROVERKA.filter((q) => q.k === k);
    assert.equal(qs.length, 5);
    for (const q of qs) {
      assert.equal(new Set(q.otvety).size, q.otvety.length);
      assert.ok(q.verno >= 0 && q.verno < q.otvety.length);
      assert.ok(q.podskazka.length > 10);
      assert.ok(q.pochemu.length > 15);
    }
    assert.equal(VOPROSY_FAQ[k].length, 8);
  }
});

test('PDF-страницы собираются для темы и длинного черновика', () => {
  const t = temyPoKlassu(5, 'literatura')[0];
  const p1 = stranicyPdf({ klass: 5, tema: t, chernovik: 'Краткий черновик.' })[0];
  assert.ok(p1.length > 10);
  const p2 = stranicyPdf({ klass: 7, tema: t, chernovik: 'Мы внимательно анализируем детали и строим точный аргумент. '.repeat(80) });
  assert.ok(p2.length >= 2);
  assert.ok(p2.flat().every((x) => !x.t || x.y <= 280));
});

test('файл наборов листов А4: все три полных имени папок и по 10 планов', () => {
  const txt = readFileSync(new URL('../scripts/lib/soch57-nabor.mjs', import.meta.url), 'utf8');
  assert.ok(txt.includes('sochineniya-${g}-klass'));
  assert.ok(txt.includes('listy(') && txt.includes('dva('));
  assert.ok(!txt.includes('sheet('), 'нельзя вызывать sheet() напрямую');
  assert.ok(!/книжкой\.рф/i.test(txt), 'нельзя дублировать URL сайта');
});

test('размер файлов < 300 КБ, без длинного тире', () => {
  const files = [
    '../site/js/engine/soch57.js',
    '../site/js/engine/soch57-slova.js',
    '../site/js/engine/soch57-obrazcy.js',
    '../site/js/soch57-stranica.js',
    '../scripts/lib/soch57-nabor.mjs',
  ];
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    assert.ok(statSync(url).size < 300 * 1024, `${rel}: слишком большой`);
    const txt = readFileSync(url, 'utf8');
    assert.ok(!txt.includes('\u2014'), `${rel}: длинное тире`);
  }
});

test('папки страниц, наборы и карточки: три класса, по 24 темы и 6 образцов', () => {
  const nabor = readFileSync(new URL('../scripts/lib/soch57-nabor.mjs', import.meta.url), 'utf8');
  assert.ok(nabor.includes('`soch57${g}`'));
  for (const k of KLASSY) {
    assert.equal(TEMY.filter((t) => t.k === k).length, 24, `тем в ${k} классе`);
    assert.equal(obrazcyPoKlassu(k).length, 6);
  }
  for (const t of ['Моё любимое занятие', 'Мой лучший друг', 'За что я люблю зиму']) assert.ok(TEMY.some((x) => x.k === 5 && x.t === t), t);
});

test('образцы: нет одинаковых предложений ни внутри, ни между текстами', () => {
  const gde = new Map();
  for (const o of OBRAZCY) {
    for (const p of o.tekst.split(/(?<=[а-яё0-9»)][.!?…]»?)\s+(?=[А-ЯЁ«])/)) {
      const klyuch = p.toLowerCase().replace(/[^а-яё0-9]+/g, ' ').trim();
      if (klyuch.split(' ').length < 2) continue;
      assert.ok(!gde.has(klyuch), `повтор в ${o.id} и ${gde.get(klyuch)}: ${p}`);
      gde.set(klyuch, o.id);
    }
  }
});

test('тексты: вопросы плана без окончаний рода, картины без ошибки падежа', () => {
  for (const x of [...TEMY, ...KARTINY]) {
    for (const [, v] of x.plan) assert.ok(!/(^|\s)ты\s+(не\s+)?[а-яё]+л[а]?(\s|\?|,)/i.test(v), `${x.id}: ${v}`);
  }
  for (const k of KLASSY) for (const t of temyPoKlassu(k, 'kartina')) assert.ok(!t.nach[0].includes('художником Иван') && !t.nach[0].includes('художником Алексей'));
});