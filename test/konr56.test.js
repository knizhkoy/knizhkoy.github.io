// Тесты движка контрольных работ для 5 и 6 классов.
// Не читает podklyuchenie.json, dobavit-v-schet.css или файлы из sborka/.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { chislo, drob, plus, minus, umn, delit, sravnit } from '../site/js/engine/schet.js';
import { IMENA, gcd, lcm } from '../site/js/engine/konr56-data.js';
import { CHETVERTI, proveritRabotu, slovVTekste, sobratRabotu } from '../site/js/engine/konr56.js';
import { rabotaVListy } from '../site/js/engine/konr56-list.js';
import { RUS_5 } from '../site/js/engine/konr56-rus-5.js';
import { RUS_6 } from '../site/js/engine/konr56-rus-6.js';

const SROKI = ['q1', 'q2', 'q3', 'q4', 'h1', 'god'];

/* ---- независимый пересчёт: только по тексту условия ---- */

/** Значение выражения: дроби a/b, десятичные, скобки, + − · : . */
function schitat(vyr) {
  const t = vyr.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-')
    .match(/\d+\/\d+|\d+(?:,\d+)?|[()+\-·:]/g);
  let i = 0;
  const atom = () => {
    const s = t[i++];
    if (s === '(') { const v = summa(); i += 1; return v; }
    if (s === '-') return minus(drob(0n), atom());
    return chislo(s);
  };
  const proizv = () => {
    let v = atom();
    while (t[i] === '·' || t[i] === ':') v = t[i++] === '·' ? umn(v, atom()) : delit(v, atom());
    return v;
  };
  const summa = () => {
    let v = proizv();
    while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? plus(v, proizv()) : minus(v, proizv());
    return v;
  };
  return summa();
}

/** Линейное уравнение: подставляем 0 и 1 в разность частей. */
function reshit(ur) {
  const [l, r] = ur.split('=');
  const f = (x) => {
    const sub = (s) => s.replace(/(\d+)x/g, `($1 · (${x}))`).replace(/x/g, `(${x})`);
    return minus(schitat(sub(l)), schitat(sub(r)));
  };
  return delit(minus(drob(0n), f(0)), minus(f(1), f(0)));
}

const D = (n, d = 1) => drob(BigInt(n), BigInt(d));
const nums = (s) => (s.replace(/(\d)\u00a0(?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-').match(/-?\d+(?:,\d+)?/g) || []).map((x) => Number(x.replace(',', '.')));

/** Ответ по условию задачи; null – неизвестный вид условия. */
function otvetPoUsloviyu(vopros) {
  const v = vopros.replace(/[\u00a0\s]+/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
  let m;
  if ((m = v.match(/^(?:Вычисли(?: и, если можно, сократи дробь)?|Найди частное|Найди значение выражения|Найди произведение): (.+)\.$/))) return schitat(m[1]);
  if ((m = v.match(/^Реши уравнение: (.+)\.$/))) return reshit(m[1]);
  if ((m = v.match(/^Округли число (\d+) до сотен/))) return D(Math.floor((Number(m[1]) + 50) / 100) * 100);
  if ((m = v.match(/^Округли десятичную дробь (\d+),(\d) до целых/))) return D(Number(m[1]) + (Number(m[2]) >= 5 ? 1 : 0));
  const n = nums(v);
  if (v.startsWith('Найди периметр')) return D(2 * (n[0] + n[1]));
  if (v.startsWith('Найди площадь')) return D(n[0] * n[1]);
  if (v.includes('параллелепипеда')) return D(n[0] * n[1] * n[2]);
  if (v.includes('на прогулке')) return D(2 * n[0] + n[1]);
  if (v.startsWith('В трёх коробках')) return D(n[0] - n[1] - (n[1] + n[2]));
  if ((m = v.match(/делится на 9 без остатка: (.+)\? /))) { const k = nums(m[1]).filter((x) => x % 9 === 0); assert.equal(k.length, 1); return D(k[0]); }
  if ((m = v.match(/кратно 3: (.+)\? /))) { const k = nums(m[1]).filter((x) => x % 3 === 0); assert.equal(k.length, 1); return D(k[0]); }
  if (v.startsWith('Из двух городов')) return D((n[0] + n[1]) * n[2]);
  if ((m = v.match(/^Сократи дробь (\d+)\/(\d+)/))) return D(m[1], m[2]);
  if ((m = v.match(/^Выдели целую часть из неправильной дроби (\d+)\/(\d+)/))) return D(Math.floor(m[1] / m[2]));
  if ((m = v.match(/^В книге (\d+) .* (\d+)\/(\d+) книги/))) return D(m[1] * m[2], m[3]);
  if ((m = v.match(/^(\d+)\/(\d+) пути составляют (\d+) км/))) return D(m[3] * m[2], m[1]);
  if ((m = v.match(/^Длина ленты (\d+) м.* (\d+)\/(\d+) всей длины.* (\d+)\/(\d+) всей длины/))) return umn(D(m[1]), minus(minus(D(1), D(m[2], m[3])), D(m[4], m[5])));
  if ((m = v.match(/^Собственная скорость лодки ([\d,]+) км\/ч, скорость течения реки ([\d,]+) км\/ч.* за (\d+) час/))) return umn(plus(chislo(m[1]), chislo(m[2])), chislo(m[3]));
  if (v.includes('(НОД)')) return D(gcd(n[0], n[1]));
  if (v.includes('(НОК)')) return D(lcm(n[0], n[1]));
  if (v.startsWith('Два автобуса')) return D(lcm(n[0], n[1]));
  if ((m = v.match(/пропорции: (\d+) : (\d+) = (\d+) : x/))) return D(m[2] * m[3], m[1]);
  if (v.startsWith('Найди отношение')) return D(n[0], n[1]);
  if (v.includes('тетрад')) return D((n[1] / n[0]) * n[2]);
  if ((m = v.match(/обратное дроби (\d+)\/(\d+)/))) return D(m[2], m[1]);
  if ((m = v.match(/масштабом 1 : (\d+) равно (\d+) см/))) return D(m[1] * m[2], 100000);
  if ((m = v.match(/^Найди (\d+)% от числа (\d+)/))) return D(m[1] * m[2], 100);
  if ((m = v.match(/^Найди число, если (\d+)% от него равны (\d+)/))) return D(m[2] * 100, m[1]);
  if (v.startsWith('Чему равен модуль')) return D(Math.abs(n[0]));
  if ((m = v.match(/составляет число (\d+) от числа (\d+)/))) return D(m[1] * 100, m[2]);
  if (v.startsWith('Вечером термометр')) return D(n[0] - n[1] + n[2]);
  if ((m = v.match(/точка A\((.+); (.+)\)\?/))) { const [x] = nums(m[1]); const [y] = nums(m[2]); return D(y > 0 ? (x > 0 ? 1 : 2) : (x < 0 ? 3 : 4)); }
  if (v.startsWith('Найди расстояние между точками')) return D(Math.abs(n[1] - n[0]));
  if ((m = v.match(/^Упрости выражение (\d+)x − (\d+)x \+ (\d+)x/))) return D(Number(m[1]) - Number(m[2]) + Number(m[3]));
  if ((m = v.match(/^В двух мешках (\d+) кг.* в (\d+) раза больше/))) return D(m[1], Number(m[2]) + 1);
  return null;
}

test('Математика: ответы совпадают с независимым пересчётом по тексту условия', () => {
  for (const klass of [5, 6]) {
    for (const chetvert of SROKI) {
      for (let partiya = 1; partiya <= 500; partiya += 1) {
        for (const variant of [1, 2]) {
          const rab = sobratRabotu({ klass, predmet: 'math', chetvert, variant, partiya });
          assert.equal(rab.zadaniya.length, 7);
          const answers = {};
          for (const z of rab.zadaniya) {
            assert.ok(!/NaN|undefined|null|\d\.\d/.test(`${z.vopros} ${z.razbor} ${z.otvet}`), `Плохой текст ${z.id}: ${z.vopros} / ${z.razbor}`);
            assert.ok(z.podskazka.length >= 10 && z.razbor.length >= 5);
            const zhdali = otvetPoUsloviyu(z.vopros);
            assert.ok(zhdali, `Не разобрано условие ${z.id}: ${z.vopros}`);
            assert.ok(sravnit(zhdali, z.exact) === 0, `${z.id}: ${z.vopros} → ${z.otvet}`);
            answers[z.id] = z.otvet;
          }
          const res = proveritRabotu(rab, answers);
          assert.equal(res.nabrano, rab.maxBally, `${klass} ${chetvert} п.${partiya}`);
          assert.equal(res.otmetka, 5);
        }
      }
    }
  }
});

test('Математика: варианты 1 и 2 различаются', () => {
  for (const klass of [5, 6]) {
    for (const chetvert of SROKI) {
      const [a, b] = [1, 2].map((variant) => sobratRabotu({ klass, predmet: 'math', chetvert, variant, partiya: 1 }));
      const raznyh = a.zadaniya.filter((z, i) => z.vopros !== b.zadaniya[i].vopros).length;
      assert.ok(raznyh >= 5, `Мало различий ${klass} ${chetvert}: ${raznyh}`);
    }
  }
});

test('Задание на сокращение не засчитывается, если вернуть несокращённую дробь', () => {
  const rab = sobratRabotu({ klass: 5, chetvert: 'q3' });
  const z = rab.zadaniya[2];
  const [, drobUsloviya] = /дробь (\d+\/\d+)/.exec(z.vopros);
  const res = proveritRabotu(rab, { [z.id]: drobUsloviya });
  assert.equal(res.detali[2].verno, false);
});

test('Русский язык: по 2 разных текста на каждую четверть, полугодие и год, по 5 заданий', () => {
  for (const [klass, pool, ot, doo] of [[5, RUS_5, 100, 110], [6, RUS_6, 110, 120]]) {
    const nazvaniya = new Set();
    const ids = new Set();
    for (const srok of SROKI) {
      assert.equal(pool[srok].length, 2, `${klass} ${srok}`);
      for (const t of pool[srok]) {
        nazvaniya.add(t.nazv);
        const n = slovVTekste(t.tekst);
        assert.ok(n >= ot && n <= doo, `${klass} «${t.nazv}»: ${n} слов`);
        assert.equal(t.zadaniya.length, 5);
        const rab = sobratRabotu({ klass, predmet: 'rus', chetvert: srok, variant: pool[srok].indexOf(t) + 1 });
        assert.equal(rab.diktant.nazv, t.nazv);
        const answers = {};
        for (const z of t.zadaniya) {
          assert.ok(z.vopros && z.otvet && z.podskazka && z.razbor, z.id);
          assert.ok(!ids.has(z.id), `повтор ${z.id}`);
          ids.add(z.id);
          answers[z.id] = z.otvet.toUpperCase();
        }
        assert.equal(proveritRabotu(rab, answers).nabrano, rab.maxBally, t.nazv);
      }
    }
    assert.equal(nazvaniya.size, 12);
  }
});

test('Проверка ответов принимает дефис вместо минуса', () => {
  let rab;
  let z;
  for (let partiya = 1; !z && partiya < 50; partiya += 1) {
    rab = sobratRabotu({ klass: 6, chetvert: 'q3', partiya });
    z = rab.zadaniya.find((x) => x.otvet.startsWith('−'));
  }
  assert.ok(z);
  const res = proveritRabotu(rab, { [z.id]: z.otvet.replace('−', '-') });
  assert.equal(res.detali.find((d) => d.id === z.id).verno, true);
});

test('В исходниках нет длинного тире и запрещённого города, имена только из списка', () => {
  for (const f of ['konr56-data', 'konr56-rus-5', 'konr56-rus-6', 'konr56', 'konr56-list']) {
    const content = readFileSync(`site/js/engine/${f}.js`, 'utf8');
    assert.ok(!content.includes('\u2014'), `Длинное тире в ${f}`);
    assert.ok(!content.toLowerCase().includes('\u043a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440'), `Запрещённый город в ${f}`);
  }
  assert.deepEqual(IMENA, ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
});

test('Листы: кегль не мельче 4,6, всё выше 282 мм, задания и ответы на месте', () => {
  for (const klass of [5, 6]) {
    for (const predmet of ['math', 'rus']) {
      for (const { k: chetvert } of CHETVERTI) {
        for (const variant of [1, 2]) {
          for (let partiya = 1; partiya <= (predmet === 'math' ? 20 : 1); partiya += 1) {
            const rab = sobratRabotu({ klass, predmet, chetvert, variant, partiya });
            for (const otvety of [false, true]) {
              const pages = rabotaVListy(rab, otvety);
              const gde = `${klass} ${predmet} ${chetvert} в.${variant} п.${partiya} ответы=${otvety}`;
              assert.ok(pages.length >= 1 && pages.length <= (otvety ? 2 : 3), `${gde}: листов ${pages.length}`);
              assert.ok(!/NaN|undefined/.test(JSON.stringify(pages)), gde);
              for (const el of pages.flat()) {
                if (el.t !== undefined) {
                  assert.ok(el.size >= 4.6, `${gde}: кегль ${el.size} «${el.t}»`);
                  assert.ok(el.y <= 282, `${gde}: низ ${el.y} «${el.t}»`);
                }
              }
              const nomera = pages.flat().filter((el) => /^[1-7]\. /.test(el.t ?? '')).length;
              assert.ok(nomera >= rab.zadaniya.length, `${gde}: не все задания`);
            }
          }
        }
      }
    }
  }
});
