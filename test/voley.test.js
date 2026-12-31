// Проверки движка «Правила волейбола». Не читает podklyuchenie.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ZONY_INFO,
  PEREHOD_SHAG,
  SLUCHAI_MYACH,
  ZHESTY_SUDI,
  VOPROSY_TREN,
  IGROKI_BUKVY,
  rasstanovka,
  ktoPodaet,
  celPartii,
  pobeditelPartii,
  pobeditelMatcha,
  novoeTablo,
  dobavitOchko,
  vzatPereryv,
  otmenit,
  risovatPloshchadku,
  risovatPriem,
  risovatZhest,
  podgotovitVopros,
} from '../site/js/engine/voley.js';

test('переход игроков идёт по часовой стрелке и возвращается за 6 шагов', () => {
  assert.equal(rasstanovka(0)[1], 'А');
  assert.equal(rasstanovka(1)[1], 'Б');
  assert.equal(rasstanovka(1)[6], 'А');
  assert.equal(ktoPodaet(2), 'В');
  assert.deepEqual(rasstanovka(6), rasstanovka(0));
  for (let s = 0; s < 6; s++) {
    const vals = Object.values(rasstanovka(s)).sort();
    assert.deepEqual(vals, [...IGROKI_BUKVY].sort());
  }
  assert.equal(PEREHOD_SHAG.length, 6);
});

test('цель партии и победитель партии по правилам FIVB', () => {
  assert.equal(celPartii(1), 25);
  assert.equal(celPartii(4), 25);
  assert.equal(celPartii(5), 15);
  assert.equal(pobeditelPartii(25, 24, 1), null);
  assert.equal(pobeditelPartii(26, 24, 1), 'A');
  assert.equal(pobeditelPartii(24, 26, 2), 'B');
  assert.equal(pobeditelPartii(15, 14, 5), null);
  assert.equal(pobeditelPartii(15, 13, 5), 'A');
  assert.equal(pobeditelMatcha(2, 2), null);
  assert.equal(pobeditelMatcha(3, 2), 'A');
});

test('табло: очки, разница 2, перерывы и отмена', () => {
  let t = novoeTablo('A');
  for (let i = 0; i < 24; i++) t = dobavitOchko(t, 'A');
  for (let i = 0; i < 24; i++) t = dobavitOchko(t, 'B');
  assert.equal(t.nomer, 1);
  assert.equal(t.a, 24);
  assert.equal(t.b, 24);
  t = dobavitOchko(t, 'A');
  assert.equal(t.nomer, 1); // 25:24 — игра продолжается
  t = dobavitOchko(t, 'A');
  assert.equal(t.nomer, 2); // 26:24 — партия А
  assert.equal(t.partiiA, 1);
  assert.deepEqual(t.schetPartiy, ['26:24']);
  t = otmenit(t);
  assert.equal(t.nomer, 1);
  assert.equal(t.a, 25);
  assert.equal(t.partiiA, 0);
  t = vzatPereryv(t, 'A');
  t = vzatPereryv(t, 'A');
  t = vzatPereryv(t, 'A');
  assert.equal(t.pereryvA, 2);
});

test('табло: полный матч до 3 побед и пятая партия до 15', () => {
  let t = novoeTablo('A');
  const winSet = (kto, n) => { for (let i = 0; i < n; i++) t = dobavitOchko(t, kto); };
  winSet('A', 25);
  winSet('B', 25);
  winSet('A', 25);
  winSet('B', 25);
  assert.equal(t.nomer, 5);
  assert.equal(t.partiiA, 2);
  assert.equal(t.partiiB, 2);
  winSet('A', 15);
  assert.equal(t.konec, true);
  assert.equal(t.partiiA, 3);
});

test('40 игровых случаев и допустимые коды ответа', () => {
  assert.equal(SLUCHAI_MYACH.length, 40);
  const ids = new Set(SLUCHAI_MYACH.map((x) => x.id));
  assert.equal(ids.size, 40);
  for (const s of SLUCHAI_MYACH) {
    assert.ok(['A', 'B', 'G', 'P'].includes(s.k), `неверный код ${s.k}`);
    assert.ok(s.s.length > 10 && s.why.length > 10);
  }
});

test('не меньше 70 уникальных вопросов в тренажёре и перемешивание', () => {
  assert.ok(VOPROSY_TREN.length >= 70, `всего ${VOPROSY_TREN.length}`);
  assert.equal(new Set(VOPROSY_TREN.map((q) => q.q)).size, VOPROSY_TREN.length);
  for (const q of VOPROSY_TREN) {
    assert.equal(q.v.length, 4);
    assert.equal(new Set(q.v).size, 4, `повтор вариантов: ${q.q}`);
    const p = podgotovitVopros(q);
    assert.equal(p.varianty.filter((x) => x.verno).length, 1);
  }
});

test('все зоны и 12 жестов имеют SVG без NaN/undefined', () => {
  assert.equal(ZHESTY_SUDI.length, 12);
  for (const rezhim of ['zony', 'perehod']) {
    for (const id of Object.keys(ZONY_INFO)) {
      const svg = risovatPloshchadku({ rezhim, shag: 1, vybrano: id });
      assert.ok(svg.includes('<svg') && !/NaN|undefined|null/.test(svg), `площадка ${rezhim} ${id}`);
    }
  }
  assert.ok(!/NaN|undefined|null/.test(risovatPriem()));
  for (const z of ZHESTY_SUDI) {
    const s = risovatZhest(z.id);
    assert.ok(s.includes('<svg') && !/NaN|undefined|null/.test(s), z.id);
  }
});

test('имена только из разрешённого списка', () => {
  const dop = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
  const txt = JSON.stringify([SLUCHAI_MYACH, VOPROSY_TREN]);
  for (const zapr of ['Вася', 'Маша', 'Дима', 'Саша', 'Аня', 'Вова', 'Таня', 'Сергей', 'Иван', 'Настя', 'Никита']) {
    assert.ok(!txt.includes(zapr), `найдено запрещённое имя: ${zapr}`);
  }
  let est = 0;
  for (const name of dop) if (txt.includes(name)) est++;
  assert.ok(est >= 4);
});
