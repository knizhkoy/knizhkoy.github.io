import assert from 'node:assert/strict';
import test from 'node:test';
import { statSync, readFileSync } from 'node:fs';
import {
  KLASSY,
  NORMY,
  VIDY,
  TEMY,
  KARTINY,
  OBRAZCY,
  VOPROSY_PROVERKA,
  podschetSlov,
  podschetPredlozheniy,
  poiskPovtorov,
  sobratChernovik,
  temyPoKlassu,
  kartinyPoKlassu,
  obrazcyPoKlassu,
  stranicyPdf,
} from '../site/js/engine/sochkl.js';

const nezavisimyyPodschetSlov = (s) =>
  String(s)
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/^[^А-Яа-яЁёA-Za-z0-9]+|[^А-Яа-яЁёA-Za-z0-9]+$/g, ''))
    .filter((w) => /[А-Яа-яЁёA-Za-z0-9]/.test(w)).length;

test('темы: по 30 на класс, без пустых полей, 12–15 опорных слов, 2 начала и 2 конца', () => {
  assert.equal(TEMY.length, 90);
  const vidySet = new Set(VIDY.map(([k]) => k));
  assert.equal(new Set(TEMY.map((t) => t.id)).size, TEMY.length);
  for (const k of KLASSY) {
    const list = TEMY.filter((x) => x.k === k);
    assert.equal(list.length, 30, `класс ${k}`);
    assert.equal(temyPoKlassu(k, 'kartina').length, 8, `класс ${k} картины`);
    assert.equal(temyPoKlassu(k, 'vse').length, 38, `класс ${k} всего`);
    assert.equal(new Set(list.map((t) => t.t)).size, list.length, `повтор заголовка в ${k} классе`);
    for (const t of list) {
      assert.ok(vidySet.has(t.vid), `${t.id}: вид`);
      assert.ok(t.t.trim().length > 3, `${t.id}: название`);
      assert.ok(t.plan.length >= 3, `${t.id}: план`);
      for (const [p, v] of t.plan) {
        assert.ok(p.trim().length > 2 && v.trim().length > 5, `${t.id}: пункт плана`);
      }
      assert.ok(t.slova.length >= 12 && t.slova.length <= 15, `${t.id}: опорных слов ${t.slova.length}`);
      assert.equal(new Set(t.slova).size, t.slova.length, `${t.id}: повтор опорного слова`);
      assert.equal(t.nach.length, 2, `${t.id}: начала`);
      assert.equal(t.kon.length, 2, `${t.id}: концы`);
      assert.ok(t.nach.every((s) => s.trim().length > 5), `${t.id}: пустое начало`);
      assert.ok(t.kon.every((s) => s.trim().length > 5), `${t.id}: пустой конец`);
    }
  }
});

test('сюжеты по картине: по 8 на класс, без пустых полей и повторов', () => {
  assert.equal(KARTINY.length, 24);
  assert.equal(new Set(KARTINY.map((x) => x.id)).size, KARTINY.length);
  for (const k of KLASSY) {
    const list = kartinyPoKlassu(k);
    assert.equal(list.length, 8);
    assert.equal(new Set(list.map((x) => x.t)).size, list.length);
    for (const x of list) {
      assert.ok(x.opis.trim().length > 40, `${x.id}: описание`);
      assert.ok(x.plan.length >= 4, `${x.id}: план`);
      assert.ok(x.slova.length >= 10, `${x.id}: слова`);
    }
  }
});

test('образцы: по 6 на класс, точный объём слов совпадает с независимым подсчётом', () => {
  assert.equal(OBRAZCY.length, 18);
  assert.equal(new Set(OBRAZCY.map((x) => x.id)).size, OBRAZCY.length);
  for (const k of KLASSY) {
    const [min, max] = NORMY[k];
    const list = obrazcyPoKlassu(k);
    assert.equal(list.length, 6);
    assert.equal(new Set(list.map((x) => x.t)).size, list.length);
    for (const o of list) {
      const wEngine = podschetSlov(o.tekst);
      const wIndep = nezavisimyyPodschetSlov(o.tekst);
      assert.equal(wEngine, wIndep, `${o.id}: расхождение подсчёта слов`);
      assert.ok(wEngine >= min && wEngine <= max, `${o.id}: ${wEngine} вне ${min}–${max}`);
      assert.ok(podschetPredlozheniy(o.tekst) >= 5, `${o.id}: мало предложений`);
      assert.ok(o.udachno.trim().length > 10 && o.svoy.trim().length > 10, `${o.id}: пустой разбор`);
    }
  }
});

test('подсчёт слов, предложений, повторы и сборка черновика', () => {
  assert.equal(podschetSlov(''), 0);
  assert.equal(podschetSlov('Тихо – падает пушистый снег!'), 4);
  assert.equal(podschetSlov('Светло-серый день.'), 2);
  assert.equal(podschetPredlozheniy('Утро. Солнце! Кто там?'), 3);
  const povt = poiskPovtorov('Кот сидел у окна. Кот смотрел на двор. Весёлый кот мурлыкал.');
  assert.equal(povt[0].slovo, 'кот');
  assert.equal(povt[0].skolko, 3);

  const ch = sobratChernovik({
    klass: 2,
    nachalo: 'Наступил зимний день',
    otvety: ['Двор укрыло снегом', 'Ребята лепили снеговика'],
    konec: 'Всем было очень весело!',
  });
  assert.ok(ch.slov > 0);
  assert.equal(ch.predl, 4);
  assert.equal(ch.status, 'malo');
  assert.ok(ch.tekst.includes('Наступил зимний день.'));
});

test('вопросы проверки себя: верный ответ ровно один и корректный индекс', () => {
  for (const k of KLASSY) assert.equal(VOPROSY_PROVERKA.filter((q) => q.k === k).length, 5);
  for (const q of VOPROSY_PROVERKA) {
    assert.equal(new Set(q.otvety).size, q.otvety.length);
    assert.ok(q.verno >= 0 && q.verno < q.otvety.length);
    assert.ok(q.pochemu.trim().length > 15);
  }
});

test('части PDF собираются для темы и черновика', () => {
  const t = TEMY[0];
  const parts = stranicyPdf({ klass: 2, tema: t, chernovik: 'Пришла осень. Листья шуршали.' })[0];
  assert.ok(parts.length > 10);
  assert.ok(parts.some((x) => x.t && x.t.includes(t.t)));
  const dlinnyy = stranicyPdf({ klass: 4, tema: t, chernovik: 'Мы шли по лесной тропинке и слушали птиц. '.repeat(90) });
  assert.equal(dlinnyy.length, 2);
  assert.ok(dlinnyy.flat().every((x) => !x.t || x.y <= 285));
});

test('размеры файлов сайта < 300 КБ, без длинного тире', () => {
  const files = [
    '../site/js/engine/sochkl.js',
    '../site/js/engine/sochkl-slova.js',
    '../site/js/engine/sochkl-obrazcy.js',
    '../site/js/sochkl-stranica.js',
    '../scripts/lib/sochkl-nabor.mjs',
  ];
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    const size = statSync(url).size;
    assert.ok(size < 300 * 1024, `${rel}: размер ${size} байт`);
    const txt = readFileSync(url, 'utf8');
    assert.ok(!txt.includes('—'), `${rel}: найдено длинное тире`);
  }
});
