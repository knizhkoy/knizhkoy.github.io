import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRAVILA_17, POLYA, OFSAIDY, SVISTKI, SVISTOK_VIDY, TRENAZHER, ZHESTOV,
  poleInfo, liniyaOfsayda, razobratOfsayd, razobratSvistok,
  novoeTablo, deystvieTablo, formatVremya, poleSvg, ofsaydSvg, zhestSvg, proveritOtvet,
} from '../site/js/engine/futbol.js';

test('в своде ровно 17 правил и 10 жестов судьи', () => {
  assert.equal(PRAVILA_17.length, 17);
  assert.equal(ZHESTOV.length, 10);
  assert.equal(new Set(ZHESTOV.map((x) => x.id)).size, 10);
});

test('три формата поля: футбол 11×11, мини-футбол и 8×8', () => {
  assert.deepEqual(Object.keys(POLYA).sort(), ['futbol', 'mini', 'vosem']);
  assert.equal(poleInfo('futbol', 'vorota').r, '7,32 × 2,44 м');
  assert.equal(poleInfo('mini', 'tochka2').r, '10 м от ворот');
  assert.equal(poleInfo('vosem', 'shtrafnaya').r, '19 × 9 м (по РФС)');
});

test('40 уникальных положений вне игры и расчёт линии офсайда', () => {
  assert.equal(OFSAIDY.length, 40);
  assert.equal(new Set(OFSAIDY.map((x) => x.t)).size, 40);
  // В первом положении предпоследний защитник на 38 м, атакующий на 40 м -> офсайд
  const s1 = razobratOfsayd(0);
  assert.equal(liniyaOfsayda(s1), 38);
  assert.equal(s1.byl, true);
  // На своей половине поля офсайда нет
  const s4 = razobratOfsayd(3);
  assert.equal(s4.byl, false);
  // После углового, аута и удара от ворот офсайда нет
  assert.equal(razobratOfsayd(4).byl, false);
  assert.equal(razobratOfsayd(5).byl, false);
  assert.equal(razobratOfsayd(6).byl, false);
});

test('линия офсайда рисуется в SVG только после ответа', () => {
  const sc = razobratOfsayd(0);
  assert.equal(ofsaydSvg(sc, false).includes('линия офсайда'), false);
  assert.equal(ofsaydSvg(sc, true).includes('линия офсайда'), true);
});

test('40 уникальных случаев свистка судьи с допустимыми категориями', () => {
  assert.equal(SVISTKI.length, 40);
  assert.equal(new Set(SVISTKI.map((x) => x.s)).size, 40);
  for (let i = 0; i < SVISTKI.length; i++) {
    const r = razobratSvistok(i);
    assert.ok(Object.hasOwn(SVISTOK_VIDY, r.v));
    assert.ok(r.nazvanie.length > 0);
  }
});

test('в тренажёре не меньше 70 уникальных вопросов', () => {
  assert.ok(TRENAZHER.length >= 70);
  assert.equal(new Set(TRENAZHER.map((x) => x.q)).size, TRENAZHER.length);
  for (const q of TRENAZHER) {
    assert.equal(q.v.length, 3);
    assert.equal(proveritOtvet(q, q.i), true);
    assert.equal(proveritOtvet(q, (q.i + 1) % 3), false);
  }
});

test('табло: счёт, карточки, замены, смена тайма и отмена', () => {
  let st = novoeTablo(30);
  assert.equal(st.minutyTayma, 30);
  st = deystvieTablo(st, 'gol', 'A');
  st = deystvieTablo(st, 'zhelt', 'B');
  st = deystvieTablo(st, 'krasn', 'B');
  st = deystvieTablo(st, 'zam', 'A');
  assert.equal(st.schetA, 1);
  assert.equal(st.zheltB, 1);
  assert.equal(st.krasnB, 1);
  assert.equal(st.zamA, 1);
  st = deystvieTablo(st, 'otmenit');
  assert.equal(st.zamA, 0);
  st = deystvieTablo(st, 'taym');
  assert.equal(st.taym, 2);
  assert.equal(formatVremya(125), '02:05');
  st = deystvieTablo(st, 'sbros');
  assert.equal(st.schetA, 0);
  assert.equal(st.taym, 1);
});

test('SVG поля и жестов генерируются корректно', () => {
  for (const vid of ['futbol', 'mini', 'vosem']) {
    const svg = poleSvg(vid, 'shtrafnaya');
    assert.ok(svg.startsWith('<svg'));
    assert.ok(svg.includes('data-z="shtrafnaya"'));
  }
  for (const z of ZHESTOV) {
    assert.ok(zhestSvg(z.id).startsWith('<svg'));
  }
});

test('в текстах используются только разрешённые имена', () => {
  const zapret = ['Вера', 'Гриша', 'Анна', 'Дима', 'Саша', 'Маша', 'Вася', 'Иван'];
  const all = JSON.stringify({ SVISTKI, TRENAZHER });
  for (const name of zapret) {
    assert.equal(all.includes(name), false, `найдено лишнее имя: ${name}`);
  }
});

test('время в табло ограничивается диапазоном 1..90 минут', () => {
  let st = novoeTablo(45);
  st = deystvieTablo(st, 'minuty', 'A', 120);
  assert.equal(st.minutyTayma, 90);
  st = deystvieTablo(st, 'minuty', 'A', 0);
  assert.equal(st.minutyTayma, 45);
});
