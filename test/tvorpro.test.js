// Тесты движка и банка из 120 изделий творческого проекта по технологии.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IZDELIYA, KATEGORII, OBRAZEC_PROEKTA, VOPROSY } from '../site/js/engine/tvorpro-slova.js';
import {
  formatChislo,
  formatRub,
  naytiIzdelie,
  proektListy,
  raschetStoimosti,
  slovoSkl,
  sobratProekt,
  spisokIzdeliy,
  vyborVarianta,
  zvezdochka,
  zvezdochkaListy,
} from '../site/js/engine/tvorpro.js';

const EXPECTED_COUNTS = {
  derevo: 24,
  plastik: 18,
  tkan: 24,
  vyazanie: 16,
  bumaga: 14,
  kulinariya: 14,
  rospis: 10,
};

test('банк содержит ровно 120 изделий с нужным распределением по видам', () => {
  assert.equal(IZDELIYA.length, 120);
  const byVid = {};
  for (const x of IZDELIYA) {
    byVid[x.vid] = (byVid[x.vid] || 0) + 1;
  }
  assert.deepEqual(byVid, EXPECTED_COUNTS);
  assert.equal(KATEGORII.length, 7);
});

test('все 120 изделий заполнены без пустых полей и без длинного тире', () => {
  const ids = new Set();
  const names = new Set();
  for (const x of IZDELIYA) {
    assert.ok(x.id && !ids.has(x.id), `повтор или пустой id: ${x.id}`);
    assert.ok(x.nazvanie && !names.has(x.nazvanie), `повтор или пустое название: ${x.nazvanie}`);
    ids.add(x.id);
    names.add(x.nazvanie);

    assert.ok(Array.isArray(x.klass) && x.klass.length > 0, `${x.id}: класс`);
    assert.ok(Array.isArray(x.materialy) && x.materialy.length > 0, `${x.id}: материалы`);
    assert.ok(Array.isArray(x.instrumenty) && x.instrumenty.length > 0, `${x.id}: инструменты`);
    assert.ok(x.vremya && x.vremya.trim().length > 0, `${x.id}: время`);
    assert.ok(Array.isArray(x.karta) && x.karta.length >= 6 && x.karta.length <= 10, `${x.id}: шагов ${x.karta?.length}`);
    assert.ok(x.kontrol && x.kontrol.trim().length > 10, `${x.id}: контроль`);
    assert.ok(x.bezopasnost && x.bezopasnost.trim().length > 10, `${x.id}: безопасность`);
    assert.ok(Array.isArray(x.dizayn) && x.dizayn.length === 2, `${x.id}: дизайн`);
    assert.ok(Array.isArray(x.cena) && x.cena.length > 0, `${x.id}: цена`);

    const allText = JSON.stringify(x);
    assert.ok(!allText.includes('\u2014'), `${x.id}: найдено длинное тире`);
  }
});

test('шаги технологической карты не повторяются слово в слово у разных изделий', () => {
  const seen = new Map();
  for (const x of IZDELIYA) {
    for (const step of x.karta) {
      const norm = step.trim().toLowerCase();
      assert.ok(!seen.has(norm), `повтор шага у ${seen.get(norm)} и ${x.id}: "${step}"`);
      seen.set(norm, x.id);
    }
  }
});

test('безопасность банка: нет опасных веществ, плавления пластика и брендов', () => {
  const banned = [
    /серн\S+ кислот/i,
    /солян\S+ кислот/i,
    /плав(?:ь|ить)\s+пластик/i,
    /паяльник/i,
    /болгарк/i,
    /пистолет/i,
    /лекарств/i,
    /диагноз/i,
  ];
  for (const x of IZDELIYA) {
    const text = JSON.stringify(x);
    for (const re of banned) {
      assert.ok(!re.test(text), `${x.id}: запрещённый фрагмент ${re}`);
    }
  }
});

test('расчёт стоимости сверен на 20 ручных случаях без ошибок округления', () => {
  const cases = [
    [[{ nazv: 'А', kupleno: 1, cena: 100, ushlo: 1 }], { moshchnostVt: 0, chasy: 0, tarif: 0 }, 0, 10000],
    [[{ nazv: 'А', kupleno: 10, cena: 100, ushlo: 3 }], {}, 0, 3000],
    [[{ nazv: 'А', kupleno: 3, cena: 100, ushlo: 1 }], {}, 0, 3333],
    [[{ nazv: 'А', kupleno: 1000, cena: 250, ushlo: 100 }], {}, 0, 2500],
    [[{ nazv: 'А', kupleno: 1000, cena: 180, ushlo: 15 }], {}, 0, 270],
    [[{ nazv: 'А', kupleno: 2, cena: 55.5, ushlo: 1 }], {}, 0, 2775],
    [[{ nazv: 'А', kupleno: 100, cena: 49.99, ushlo: 50 }], {}, 0, 2500],
    [[{ nazv: 'А', kupleno: 5, cena: 120, ushlo: 2 }, { nazv: 'Б', kupleno: 1, cena: 35.5, ushlo: 1 }], {}, 0, 8350],
    [[{ nazv: 'А', kupleno: 100, cena: 10, ushlo: 10 }, { nazv: 'Б', kupleno: 100, cena: 20, ushlo: 20 }], {}, 0, 500],
    [[], { moshchnostVt: 1000, chasy: 1, tarif: 6 }, 0, 600],
    [[], { moshchnostVt: 2000, chasy: 0.5, tarif: 6.5 }, 0, 650],
    [[], { moshchnostVt: 150, chasy: 2, tarif: 7 }, 0, 210],
    [[{ nazv: 'Доска', kupleno: 1, cena: 180, ushlo: 1 }], { moshchnostVt: 500, chasy: 0.5, tarif: 6 }, 450, 18150],
    [[{ nazv: 'Масло', kupleno: 500, cena: 300, ushlo: 20 }], {}, 100, 1200],
    [[{ nazv: 'Шкурка', kupleno: 5, cena: 150, ushlo: 2 }], {}, 0, 6000],
    [[{ nazv: 'Ткань', kupleno: 100, cena: 420, ushlo: 65 }], {}, 0, 27300],
    [[{ nazv: 'Нитки', kupleno: 1, cena: 45, ushlo: 1 }, { nazv: 'Пуговица', kupleno: 10, cena: 80, ushlo: 3 }], {}, 0, 6900],
    [[{ nazv: 'Бутылка', kupleno: 1, cena: 0, ushlo: 1 }, { nazv: 'Тесьма', kupleno: 10, cena: 200, ushlo: 1 }], {}, 120, 2000],
    [[{ nazv: 'Пряжа', kupleno: 100, cena: 240, ushlo: 70 }], {}, 500, 16800],
    [[{ nazv: 'Плохой', kupleno: 0, cena: 100, ushlo: 1 }, { nazv: 'Норм', kupleno: 4, cena: 80, ushlo: 1 }], {}, 0, 2000],
  ];

  for (let i = 0; i < cases.length; i++) {
    const [mats, el, mag, expectedKop] = cases[i];
    const r = raschetStoimosti(mats, el, mag);
    assert.equal(r.itogoKop, expectedKop, `случай ${i + 1}: ждали ${expectedKop}, получили ${r.itogoKop}`);
    if (mag > 0) {
      assert.equal(r.ekonomiyaKop, Math.round(mag * 100) - expectedKop);
    }
  }
});

test('300 случайных проектов собираются без пустых мест, NaN и длинного тире', () => {
  let seed = 42;
  const rnd = (n) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * n);
  };
  const imena = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  for (let i = 0; i < 300; i++) {
    const izd = IZDELIYA[rnd(IZDELIYA.length)];
    const kl = 5 + rnd(5);
    const p = sobratProekt({ klass: kl, id: izd.id, imya: imena[rnd(imena.length)], cenaMagazin: 250 + rnd(500) });
    assert.ok(p.nazvanie && p.avtor && p.klass >= 5 && p.klass <= 9);
    for (const [k, val] of Object.entries(p.chasti)) {
      assert.ok(typeof val === 'string' && val.trim().length > 15, `проект ${i}, часть ${k} пуста`);
      assert.ok(!/undefined|null|NaN|\[object/.test(val), `проект ${i}, часть ${k} содержит мусор`);
      assert.ok(!val.includes('\u2014'), `проект ${i}, часть ${k} содержит длинное тире`);
    }
  }
});

test('выбор лучшего варианта и звёздочка обдумывания', () => {
  const v = vyborVarianta(['А', 'Б', 'В'], ['Цена', 'Вид'], [[3, 5, 2], [4, 5, 1]]);
  assert.deepEqual(v.summy, [7, 10, 3]);
  assert.deepEqual(v.pobediteli, [1]);
  assert.match(v.itogText, /Б/);

  const zv = zvezdochka('Доска', ['Для кухни', 'Липа']);
  assert.equal(zv.items.length, 8);
  assert.equal(zv.items[0].text, 'Для кухни');
  assert.equal(zv.items[2].text, 'Заполни сам');
});

test('генерация PDF-листов проекта и звёздочки возвращает непустые страницы', () => {
  const pr = sobratProekt({ klass: 6, id: 'razdelochnaya-doska', imya: 'Петя' });
  const pl = proektListy(pr);
  assert.ok(pl.length >= 2);
  for (const page of pl) {
    assert.ok(page.length > 5);
  }
  const zl = zvezdochkaListy(zvezdochka('Разделочная доска', ['Кухня', 'Липа', 'Лобзик', 'Очки', 'Плавная', '7 шагов', '≈ 200 руб.', 'Масло']));
  assert.equal(zl.length, 1);
  assert.ok(zl[0].length > 20);
});

test('форматирование денег, чисел и склонений', () => {
  assert.equal(formatRub(12345), '123,45\u00a0руб.');
  assert.equal(formatRub(150000), '1\u00a0500\u00a0руб.');
  assert.equal(formatChislo(1234.5), '1\u00a0234,5');
  assert.equal(slovoSkl(1, ['шаг', 'шага', 'шагов']), 'шаг');
  assert.equal(slovoSkl(3, ['шаг', 'шага', 'шагов']), 'шага');
  assert.equal(slovoSkl(5, ['шаг', 'шага', 'шагов']), 'шагов');
  assert.equal(slovoSkl(12, ['шаг', 'шага', 'шагов']), 'шагов');
  assert.equal(naytiIzdelie('net-takogo').id, 'razdelochnaya-doska');
  assert.ok(spisokIzdeliy('derevo', 5).length > 0);
  assert.equal(VOPROSY.length, 10);
  assert.ok(OBRAZEC_PROEKTA.nazvanie.length > 0);
});
