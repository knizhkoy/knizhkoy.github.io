import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { imyaTemy, itogi, KLASSY, naborVoprosov, proveritOtvet, shemaSvg, temy, vernyyTekst, voprosy } from '../site/js/engine/geok57.js';
import { listyTesta, poryadokPunktov } from '../site/js/engine/geok57-list.js';
import { KLIMAT, KLYUCHI, LINEYNYY, ROZA, TOCHKI } from '../site/js/engine/geok57-shemy.js';
import { Q1 } from '../site/js/engine/testgeo-q1.js';
import { Q2 } from '../site/js/engine/testgeo-q2.js';
import { Q3 } from '../site/js/engine/testgeo-q3.js';
import { Q4 } from '../site/js/engine/testgeo-q4.js';

const norm = (s) => String(s).toLowerCase().replace(/[^а-яёa-z0-9]+/g, ' ').trim();
const rovno = (s) => String(s).replace(/\s+/g, ' ');
const vse = KLASSY.flatMap((g) => voprosy(g));
/** Один вопрос по началу текста: если вопрос переписали, тест это заметит. */
const najti = (nachalo) => { const r = vse.filter((q) => rovno(q.q).startsWith(nachalo)); assert.equal(r.length, 1, `вопросов «${nachalo}»: ${r.length}`); return r[0]; };
const otvet = (q) => rovno(q.o[q.v]);
const chisla = (s) => [...rovno(s).replace(/−/g, '-').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').matchAll(/-?\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

test('по 14 вопросов на тему: 8 тем в 5 классе, 6 – в 6, 13 – в 7', () => {
  assert.deepEqual(KLASSY.map((g) => temy(g).length), [8, 6, 13]);
  for (const g of KLASSY) for (const [k, n] of temy(g)) { assert.ok(k && n); assert.equal(voprosy(g, k).length, 14, `${g} ${k}`); }
});

test('тексты: нет длинного тире и обращения на «ты», нет повторов внутри и с общей страницей географии', () => {
  const staroe = new Set([...Q1, ...Q2, ...Q3, ...Q4].map((q) => norm(q.q)));
  const seen = new Set();
  for (const q of vse) {
    const t = JSON.stringify(q);
    assert.ok(q.q.length > 10 && q.h.length > 5 && q.e.length > 10, q.q);
    assert.ok(!t.includes('—'), `длинное тире: ${q.q}`);
    assert.ok(!/(^|[^а-яё])(ты|тебе|твой|выбери|найди|расположи|поставь|переведи)([^а-яё]|$)/i.test(t), `«ты»: ${q.q}`);
    assert.ok(!/вс[её] перечисленн/i.test(t), q.q);
    assert.ok(!staroe.has(norm(q.q)) && !seen.has(norm(q.q)), `повтор: ${q.q}`);
    seen.add(norm(q.q));
  }
});

test('виды заданий, варианты без повторов, верный ответ не угадывается по месту и длине', () => {
  for (const g of KLASSY) {
    const one = voprosy(g).filter((q) => q.typ === 'one');
    const mest = [0, 0, 0, 0];
    let dlinnee = 0;
    for (const q of one) {
      assert.equal(new Set(q.o.map(norm)).size, 4, q.q);
      mest[q.v]++;
      const l = q.o.map((x) => x.length);
      if (l.every((x, i) => i === q.v || x < l[q.v])) dlinnee++;
    }
    assert.ok(Math.max(...mest) - Math.min(...mest) <= 1, `${g}: ${mest}`);
    assert.ok(dlinnee <= one.length * 0.3, `${g}: верный самый длинный ${dlinnee} из ${one.length}`);
    const tf = voprosy(g).filter((q) => q.typ === 'tf');
    assert.equal(tf.filter((q) => q.v).length * 2, tf.length, `${g}: «верно» и «неверно» поровну`);
    for (const q of voprosy(g).filter((x) => x.typ === 'multi')) { assert.equal(new Set(q.o.map(norm)).size, 4); assert.equal(new Set(q.v).size, 2, q.q); }
    for (const q of voprosy(g).filter((x) => x.typ === 'order')) assert.deepEqual([...q.v].sort(), q.items.map((_, i) => i), q.q);
  }
});

test('расчётные задания пересчитаны по условию', () => {
  const schet = [
    ['Переведите численный масштаб', ([, m]) => m / 100, 1],
    ['Туристы шли к озеру', ([a]) => (a + 180) % 360],
    ['Вершина холма лежит', ([a, b]) => a - b],
    ['На глобусе масштаба', ([, m, s]) => (m * s) / 100000],
    ['Каково расстояние по меридиану', ([a, b]) => (b - a) * 111],
    ['На сколько градусов Земля поворачивается', ([ch]) => (360 / 24) * ch],
    ['Исток реки лежит', ([a, b]) => a - b],
    ['Катя измерила температуру', (t) => t.reduce((s, x) => s + x) / t.length],
    ['Днём было', ([a, b]) => a - b],
    ['У подножия горы +18', ([t, h, d]) => t - h * d],
    ['У подножия горы давление', ([p, h, na, d]) => p - (h / na) * d],
    ['Средняя температура января', ([a, b]) => b - a],
    ['Площадь страны', ([s, n]) => (n * 1e6) / (s * 1000)],
  ];
  for (const [nachalo, f, mesto = 0] of schet) {
    const q = najti(nachalo);
    const x = f(chisla(q.q));
    assert.ok(Math.abs(chisla(otvet(q))[mesto] - x) <= x * 0.001, `${q.q} → ${x}, а в ответе ${otvet(q)}`);
    assert.equal(q.o.filter((v) => Math.abs(chisla(v)[mesto] - x) <= x * 0.001 && rovno(v).replace(/[\d,. ]+/g, '') === otvet(q).replace(/[\d,. ]+/g, '')).length, 1, q.q);
  }
  const lin = najti('Чему равно расстояние от дома до колодца');
  assert.equal(chisla(otvet(lin))[0], ((LINEYNYY.kolodec - LINEYNYY.dom) / LINEYNYY.delenie) * LINEYNYY.vDelenii);
});

test('карты: цифра в ответе стоит на том объекте, о котором спрашивают', () => {
  const obshchie = /^(полуо|остро|пусты|океан|станц|море|бассе|побер|низме|плоск)/;
  const koren = (s) => norm(s).split(' ').filter((w) => w.length > 3 && !obshchie.test(w))[0].slice(0, 5);
  let n = 0;
  for (const q of vse.filter((x) => TOCHKI[x.shema] && x.typ === 'one' && x.o.every((o) => /^[1-4]$/.test(o)))) {
    // пояснение называет все четыре цифры: каждая должна совпасть с таблицей точек, а первая – с ответом
    const cifry = [...rovno(q.e).matchAll(/([1-4]) – ([^,.]+)/g)];
    assert.equal(new Set(cifry.map((m) => m[1])).size, 4, q.q);
    assert.equal(cifry[0][1], q.o[q.v], q.q);
    for (const [, c, imya] of cifry) assert.ok(norm(TOCHKI[q.shema][c - 1][0]).includes(koren(imya)), `${q.q} → ${c}: ${imya}`);
    if (q.shema !== 'mir_otkr') assert.ok(norm(q.q).includes(koren(cifry[0][2]).slice(0, 4)), q.q);
    n++;
  }
  assert.ok(n >= 8, `заданий с цифрами на карте: ${n}`);
  // полушария у точек: север – положительная широта, восток – положительная долгота
  assert.ok(TOCHKI.m_afrika[0][2] > 0 && TOCHKI.m_afrika[3][2] < 0 && TOCHKI.m_severnaya.every((t) => t[1] < 0 && t[2] > 0) && TOCHKI.m_yuzhnaya.every((t) => t[1] < 0 && t[2] < 0));
});

test('климатограммы и роза ветров соответствуют ответам', () => {
  const [ekv, umer, yug, sred] = ['ekv', 'umer', 'yug', 'sred'].map((k) => KLIMAT[`klimat_${k}`]);
  const leto = (m) => m.slice(5, 8).reduce((s, x) => s + x); const zima = (m) => m[11] + m[0] + m[1];
  assert.ok(Math.min(...ekv.t) > 24 && Math.min(...ekv.os) > 150);
  assert.ok(umer.t[0] < -5 && umer.t[6] > 15 && Math.max(...umer.os) === umer.os[6]);
  assert.ok(yug.t[0] > yug.t[6]);
  assert.ok(sred.t[6] > sred.t[0] && sred.t[0] > 0 && leto(sred.os) * 3 < zima(sred.os));
  assert.match(otvet(najti('Какому климатическому поясу соответствует климатограмма пункта А')), /Экваториальн/);
  assert.match(otvet(najti('Какому климатическому поясу соответствует климатограмма пункта Б')), /Умеренн/);
  assert.match(otvet(najti('В каком полушарии находится пункт В')), /Южн/);
  assert.match(otvet(najti('Какой тип климата показан на климатограмме пункта Г')), /редиземноморск/);
  assert.equal(ROZA.indexOf(Math.max(...ROZA)), 2, 'самый длинный луч – восточный');
});

test('рисунки: только path, circle и text, на листе подписи не мельче 4 мм', () => {
  for (const k of KLYUCHI) {
    const svg = shemaSvg(k);
    assert.match(svg, /^<svg[^>]*viewBox="0 0 240 \d+"/);
    assert.deepEqual([...new Set([...svg.matchAll(/<([a-z]+)/g)].map((m) => m[1]))].filter((t) => !['svg', 'path', 'circle', 'text'].includes(t)), [], k);
    for (const [, s] of svg.matchAll(/font-size="([\d.]+)"/g)) assert.ok(s * 0.34 >= 4, `${k}: ${s}`);
    assert.ok(vse.some((q) => q.shema === k), `рисунок ни к чему не нужен: ${k}`);
  }
});

test('PDF: вопросы, варианты, ответы и пояснения попадают на листы целиком, пункты – вперемешку', () => {
  const slova = (l) => rovno(l.filter((x) => x.t).map((x) => x.t).join(' '));
  for (const q of vse.filter((x) => x.typ === 'order')) assert.notDeepEqual(poryadokPunktov(q), q.v, q.q);
  for (const g of KLASSY) {
    for (const t of ['all', ...temy(g).map((x) => x[0])]) {
      const sp = naborVoprosov(g, t, 20, g);
      const listy = listyTesta(sp, 'Проверка');
      const tekst = slova(listy.flat());
      for (const q of sp) for (const x of [q.q.slice(q.q.indexOf(' ') + 1), q.e, ...(q.items ?? (q.typ === 'tf' ? [] : q.o))]) assert.ok(tekst.includes(rovno(x)), `не напечатано: ${x}`);
      for (const x of listy.flat()) if (x.t) assert.ok(x.y <= 282 && x.size >= 4 && x.x >= 10 && x.x < 200, `мелко или низко: ${x.t}`);
    }
  }
});

test('движок: длина теста, проверка ответов и темы для повторения', () => {
  for (const g of KLASSY) {
    for (const len of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', len, 57 + g);
      assert.equal(new Set(s.map((q) => q.q)).size, len);
      assert.deepEqual([itogi(g, s, s.map((q) => q.v)).verno, itogi(g, s, s.map((q) => q.v)).povtorit.length], [len, 0]);
      const pusto = itogi(g, s, s.map(() => null));
      assert.ok(pusto.verno === 0 && pusto.povtorit.length > 0);
    }
    const [tk, imya] = temy(g)[0];
    assert.equal(imyaTemy(g, tk), imya);
    assert.ok(naborVoprosov(g, tk, 20, 11).length === 14);
  }
  for (const q of vse) {
    assert.ok(proveritOtvet(q, q.v).ok && vernyyTekst(q));
    const net = { one: () => (q.v + 1) % 4, tf: () => !q.v, multi: () => [q.v[0]], order: () => [...q.v].reverse() }[q.typ]();
    assert.equal(proveritOtvet(q, net).ok, false, q.q);
  }
});

test('файлы на месте и меньше 300 КБ', () => {
  for (const f of ['site/js/engine/geok57.js', 'site/js/engine/geok57-d5.js', 'site/js/engine/geok57-d6.js', 'site/js/engine/geok57-d7-1.js', 'site/js/engine/geok57-d7-2.js', 'site/js/engine/geok57-shemy.js', 'site/js/engine/geok57-list.js', 'site/js/geok57-stranica.js', 'scripts/lib/geok57-nabor.mjs', 'scripts/lib/geok57-slovar.mjs']) {
    const url = new URL(`../${f}`, import.meta.url);
    assert.ok(existsSync(url) && statSync(url).size < 300 * 1024, f);
  }
  const s = readFileSync(new URL('../site/js/geok57-stranica.js', import.meta.url), 'utf8');
  assert.ok(s.includes("gotovo('geok57')") && s.includes("schitaem('geok57')") && s.includes('savePdf('));
});
