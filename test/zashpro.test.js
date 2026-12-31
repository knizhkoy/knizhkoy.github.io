// Автотесты движка «Защита проекта» (не читают podklyuchenie.json и папку sborka).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  KLASSY,
  MINUTY,
  proveritBankVoprosov,
  razbitNaKartochki,
  schitatSlova,
  slaydyPlan,
  sobratRech,
  sovetPoVremeni,
  taymerSostoyanie,
  TRENAZHER_VOPROSY,
  VOPROSY_KOMISSII,
} from '../site/js/engine/zashpro.js';
import {
  RECHI_OBRAZCY,
  SLUCHAYNYE_OPORY,
} from '../site/js/engine/zashpro-slova.js';

const pick = (arr, n) => arr[n % arr.length];

test('речь не длиннее выбранного времени, связки не повторяются, при нехватке есть совет', () => {
  for (const [klass] of KLASSY) {
    for (const minuty of MINUTY) {
      const r = sobratRech({ klass, minuty });
      assert.equal(r.celSlov, r.temp * minuty);
      assert.ok(r.slova <= r.celSlov * 1.1, `${klass}, ${minuty} мин: ${r.slova} из ${r.celSlov}`);
      if (minuty <= 2) assert.ok(r.slova >= r.celSlov * 0.85, `${klass}, ${minuty} мин: ${r.slova} из ${r.celSlov}`);
      const fr = r.tekst.split(/(?<=[.!?])\s+/);
      assert.equal(new Set(fr).size, fr.length, 'фразы повторяются');
      const s = sovetPoVremeni(r.slova, r.celSlov, minuty);
      assert.equal(Boolean(s), Math.abs(r.slova - r.celSlov) > r.celSlov * 0.1);
      assert.equal(r.slova, schitatSlova(r.tekst));
    }
  }
  assert.ok(sovetPoVremeni(900, 360, 3).mnogo > 0);
});

test('500 случайных речей без пустых мест, NaN и undefined', () => {
  let seed = 42;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed;
  };
  for (let i = 0; i < 500; i++) {
    const [klass] = pick(KLASSY, rnd());
    const minuty = pick(MINUTY, rnd());
    const r = sobratRech({
      klass,
      minuty,
      tema: i % 10 === 0 ? '' : pick(SLUCHAYNYE_OPORY.temy, rnd()),
      cel: i % 11 === 0 ? '   ' : pick(SLUCHAYNYE_OPORY.celi, rnd()),
      sdelal: pick(SLUCHAYNYE_OPORY.sdelal, rnd()),
      poluchilos: pick(SLUCHAYNYE_OPORY.poluchilos, rnd()),
      trudnost: i % 12 === 0 ? '' : pick(SLUCHAYNYE_OPORY.trudnosti, rnd()),
      vyvod: pick(SLUCHAYNYE_OPORY.vyvody, rnd()),
      zamenyIdx: {
        privet: rnd(),
        cel: rnd(),
        hod: rnd(),
        itog: rnd(),
        trudnost: rnd(),
        vyvod: rnd(),
        final: rnd(),
      },
    });
    assert.ok(r.tekst.length > 50, 'текст не должен быть пустым');
    assert.doesNotMatch(r.tekst, /undefined|null|NaN|\{[a-z]+\}|\u2014/);
    for (const part of r.chasti) {
      assert.ok(part.tekst.trim().length > 10, `пустая часть ${part.id}`);
    }
    assert.ok(r.slova <= r.celSlov * 1.1, `случайная речь #${i}: ${r.slova} из ${r.celSlov}`);
  }
});

test('план слайдов: от 6 до 14 слайдов и точная сумма секунд', () => {
  for (const minuty of MINUTY) {
    const plan = slaydyPlan(minuty);
    assert.ok(plan.slaydy.length >= 6 && plan.slaydy.length <= 14);
    const summa = plan.slaydy.reduce((s, x) => s + x.sek, 0);
    assert.equal(summa, minuty * 60);
    assert.equal(plan.summaSek, minuty * 60);
    for (const s of plan.slaydy) {
      assert.ok(s.sek > 0 && s.chast && s.naSlayde && s.govorit);
    }
  }
});

test('таймер верен при свёрнутой вкладке (счёт по часам)', () => {
  const t0 = 1_700_000_000_000;
  // Сразу после старта прошло 0
  let st = taymerSostoyanie({ startMs: t0, nakoplenoMs: 0, nowMs: t0, vsegoSek: 180 });
  assert.equal(st.proshloSek, 0);
  assert.equal(st.ostalosSek, 180);

  // Вкладка была свёрнута 75 секунд – расчёт должен точно показать 75 секунд
  st = taymerSostoyanie({ startMs: t0, nakoplenoMs: 0, nowMs: t0 + 75_000, vsegoSek: 180 });
  assert.equal(st.proshloSek, 75);
  assert.equal(st.ostalosSek, 105);
  assert.equal(st.gotovo, false);

  // Пауза + продолжение + завершение
  st = taymerSostoyanie({ startMs: t0 + 100_000, nakoplenoMs: 75_000, nowMs: t0 + 210_000, vsegoSek: 180 });
  assert.equal(st.proshloSek, 185);
  assert.equal(st.ostalosSek, 0);
  assert.equal(st.gotovo, true);
  assert.equal(st.progress, 1);
});

test('карточки-подсказки сохраняют все части речи', () => {
  const r = sobratRech({ klass: '5-9', minuty: 3 });
  const cards = razbitNaKartochki(r.chasti);
  assert.equal(cards.length, r.chasti.length);
  assert.ok(cards.every((c) => c.slova > 0 && c.nazv && c.tekst));
});

test('ровно 40 вопросов комиссии с двумя вариантами ответа', () => {
  assert.equal(VOPROSY_KOMISSII.length, 40);
  assert.equal(new Set(VOPROSY_KOMISSII.map((v) => v.id)).size, 40);
  assert.equal(new Set(VOPROSY_KOMISSII.map((v) => v.q)).size, 40);
  for (const v of VOPROSY_KOMISSII) {
    assert.ok(v.kat && v.q && v.znaesh && v.neZnaesh);
  }
});

test('банк тренажёра: 4 уникальных варианта, 1 верный, нет мусорных приписок', () => {
  assert.ok(TRENAZHER_VOPROSY.length >= 10);
  const oshibki = proveritBankVoprosov(TRENAZHER_VOPROSY);
  assert.deepEqual(oshibki, []);
  // Убедимся, что проверка ловит дубли и мусорные скобки
  const plohoy = [
    {
      id: 'bad1',
      vopros: 'Тест?',
      poyasnenie: 'Пояснение.',
      varianty: [
        { t: 'Вариант А', verno: true },
        { t: 'Вариант А', verno: false },
        { t: 'Вариант Б (неверно)', verno: false },
        { t: 'Вариант В', verno: false },
      ],
    },
  ];
  const poimano = proveritBankVoprosov(plohoy);
  assert.ok(poimano.some((e) => e.includes('повторяющиеся')));
  assert.ok(poimano.some((e) => e.includes('мусорная приписка')));
});

test('в файлах нет длинного тире и используются только разрешённые имена', () => {
  const fayly = [
    'site/js/engine/zashpro-slova.js',
    'site/js/engine/zashpro.js',
    'site/js/zashpro-stranica.js',
    'scripts/lib/zashpro-nabor.mjs',
  ];
  for (const f of fayly) {
    const t = readFileSync(f, 'utf8');
    assert.ok(!t.includes('\u2014'), `длинное тире найдено в ${f}`);
  }
  const dopuscheny = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
  for (const r of RECHI_OBRAZCY) {
    assert.ok(dopuscheny.has(r.imya), `имя вне списка: ${r.imya}`);
  }
});
