// Тесты движка и словаря игры «Угадай слово».
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chastotyBukv,
  deshifr,
  normSlovo,
  novayaPartiya,
  ocenka,
  pomoshchnik,
  proveritPopytku,
  sdelatHod,
  shifr,
  slovoDnya,
  statusyBukv,
  vybratSlovo,
} from '../site/js/engine/ugad.js';
import { PROVERKA, ZAGAD, ZAGADKI_40 } from '../site/js/engine/ugad-slova.js';

const D = 'da', E = 'est', N = 'net';

// 60 случаев раскраски подсказок, включая повторы букв
const CASES_60 = [
  // базовые совпадения и промахи
  ['КАРТА', 'КАРТА', [D, D, D, D, D]],
  ['МОЛОТ', 'ГРОЗА', [N, E, N, N, N]],
  ['ОКЕАН', 'КАРТА', [N, E, N, E, N]],
  ['ВЕТЕР', 'ВЕТЕР', [D, D, D, D, D]],
  ['СЕВЕР', 'ВЕТЕР', [N, D, E, D, D]],
  ['ПЕСОК', 'ЛОДКА', [N, N, N, E, E]],
  ['НОРМА', 'РОМАН', [E, D, E, E, E]],
  ['ТРАВА', 'КАРТА', [E, E, E, N, D]],
  ['БАНАН', 'КАНАЛ', [N, D, D, D, N]],
  ['КАКАО', 'КОШКА', [D, E, E, N, E]],
  // двойные и тройные повторы
  ['ААААА', 'КАРТА', [N, D, N, N, D]],
  ['ААААА', 'АБАКА', [D, N, D, N, D]],
  ['ККККК', 'КОШКА', [D, N, N, D, N]],
  ['КОШКА', 'КАКАО', [D, E, N, E, E]],
  ['КАКТУ', 'КОШКА', [D, E, E, N, N]],
  ['КОКОС', 'КОШКА', [D, D, E, N, N]],
  ['КОКОС', 'КОРОБ', [D, D, N, D, N]],
  ['МОТОР', 'КОРОБ', [N, D, N, D, E]],
  ['РОТОР', 'МОТОР', [N, D, D, D, D]],
  ['ТРОПА', 'ТОПОР', [D, E, E, E, N]],
  ['АВТОР', 'ТОПОР', [N, N, E, D, D]],
  ['БАРАБ', 'АРБУЗ', [E, E, E, N, N]],
  ['ШКАЛА', 'ЛАПША', [E, N, E, E, D]],
  ['ЛАМПА', 'ПАПКА', [N, D, N, E, D]],
  ['ПАПКА', 'ЛАМПА', [E, D, N, N, D]],
  ['МАМАН', 'МАМАС', [D, D, D, D, N]],
  ['МАСКА', 'КАССА', [N, D, D, E, D]],
  ['КАССА', 'МАСКА', [E, D, D, N, D]],
  ['СОСНА', 'ОСОКА', [E, E, N, N, D]],
  ['ОСОКА', 'СОСНА', [E, E, N, N, D]],
  ['ТУМАН', 'МАРКА', [N, N, E, E, N]],
  ['КАБАН', 'БАНАН', [N, D, E, D, D]],
  ['БАНАН', 'КАБАН', [E, D, N, D, D]],
  ['СУММА', 'УМНИК', [N, E, E, N, N]],
  ['СУММА', 'МУСОР', [E, D, E, N, N]],
  ['ВОРОН', 'ВОРОТ', [D, D, D, D, N]],
  ['ВОРОН', 'НОРОВ', [E, D, D, D, E]],
  ['МОРОЗ', 'КОРОБ', [N, D, D, D, N]],
  ['ГОРОД', 'ДОРОГ', [E, D, D, D, E]],
  ['ДОРОГ', 'ГОРОД', [E, D, D, D, E]],
  // 4-буквенные и 6-буквенные слова с повторами
  ['МАМА', 'РАМА', [N, D, D, D]],
  ['РАМА', 'МАМА', [N, D, D, D]],
  ['АИСТ', 'АИСТ', [D, D, D, D]],
  ['БАБА', 'ЖАБА', [N, D, D, D]],
  ['КОКО', 'ОКОК', [E, E, E, E]],
  ['АБАК', 'КАБА', [E, E, E, E]],
  ['МОЛОКО', 'КОЛОКО', [N, D, D, D, D, D]],
  ['КАРКАС', 'КРАСКА', [D, E, E, E, E, E]],
  ['СЕРЕБРО', 'СЕРЕБРО', [D, D, D, D, D, D, D]],
  ['БАНАНА', 'КАНАТА', [N, D, D, D, N, D]],
  // смешанные проверки Ё / Е
  ['ОСЕЛ', 'ОСЁЛ', [D, D, D, D]],
  ['ОСЁЛ', 'ОСЕЛ', [D, D, D, D]],
  ['ЁЖИК', 'ЕЖИК', [D, D, D, D]],
  ['ЕЛКА', 'ЁЛКА', [D, D, D, D]],
  // отсутствие лишних жёлтых при точном совпадении
  ['АРБУЗ', 'БЕРЕГ', [N, E, E, N, N]],
  ['ТЕРЕК', 'БЕРЕГ', [N, D, D, D, N]],
  ['ВЕТКА', 'ВЕТЕР', [D, D, D, N, N]],
  ['ТРОН', 'НОРА', [N, E, E, E]],
  ['НОТА', 'АНТО', [E, E, D, E]],
  ['СОНЯ', 'СОСН', [D, D, E, N]],
];

test('ocenka: 60 случаев раскраски подсказок с повторами букв', () => {
  assert.equal(CASES_60.length, 60);
  for (const [p, o, exp] of CASES_60) {
    assert.deepEqual(ocenka(p, o), exp, `${p} vs ${o}`);
  }
});

test('словарь: нужные объёмы, длина и отсутствие дублей', () => {
  assert.ok(ZAGAD[4].slozh.length >= 300, `4-letter: ${ZAGAD[4].slozh.length}`);
  assert.ok(ZAGAD[5].slozh.length >= 700, `5-letter: ${ZAGAD[5].slozh.length}`);
  assert.ok(ZAGAD[6].slozh.length >= 400, `6-letter: ${ZAGAD[6].slozh.length}`);
  const totalCheck = PROVERKA[4].size + PROVERKA[5].size + PROVERKA[6].size;
  assert.ok(totalCheck >= 2500, `total checkable: ${totalCheck}`);

  for (const d of [4, 5, 6]) {
    for (const w of ZAGAD[d].slozh) {
      assert.equal(w.length, d, `wrong len in ZAGAD[${d}]: ${w}`);
      assert.match(w, /^[А-Я]+$/, `bad chars: ${w}`);
      assert.ok(PROVERKA[d].has(w), `missing in PROVERKA[${d}]: ${w}`);
    }
    for (const w of PROVERKA[d]) {
      assert.equal(w.length, d, `wrong len in PROVERKA[${d}]: ${w}`);
      assert.match(w, /^[А-Я]+$/, `bad chars: ${w}`);
    }
  }
  assert.equal(ZAGADKI_40.length, 40);
  assert.equal(new Set(ZAGADKI_40.map(([w]) => w)).size, 40);
});

test('Слово дня: одинаковое в одну дату и зависит от даты', () => {
  assert.equal(slovoDnya('2026-12-30', 5), slovoDnya('2026-12-30', 5));
  assert.equal(slovoDnya('2026-12-30', 4), slovoDnya('2026-12-30', 4));
  const s = new Set(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map((d) => slovoDnya(d, 5)));
  assert.ok(s.size >= 4);
});

test('vybratSlovo: повторяемость по зерну', () => {
  assert.equal(vybratSlovo(5, 'osn', 42), vybratSlovo(5, 'osn', 42));
  assert.equal(vybratSlovo(6, 'slozh', 77), vybratSlovo(6, 'slozh', 77));
});

test('shifr / deshifr: обратное преобразование', () => {
  for (const w of ['КАРТА', 'ВОЛК', 'СОЛНЦЕ', 'ОСЕЛ', 'АРБУЗ']) {
    const k = shifr(w);
    assert.ok(k && /^[A-Z2-9]{4,6}$/.test(k));
    assert.equal(deshifr(k), normSlovo(w));
  }
  assert.equal(shifr('АБ'), null);
});

test('игровой цикл: ошибка не тратит попытку, победа и статусы букв', () => {
  let s = novayaPartiya({ dlina: 5, otvet: 'КАРТА', rezhim: 'sluch', nomer: 1 });
  const bad = sdelatHod(s, 'АБВГД');
  assert.equal(bad.ok, false);
  assert.equal(bad.sost.hody.length, 0);

  const r1 = sdelatHod(s, 'ОКЕАН');
  assert.equal(r1.ok, true);
  assert.equal(r1.sost.hody.length, 1);
  assert.equal(r1.sost.status, 'igra');

  const r2 = sdelatHod(r1.sost, 'КАРТА');
  assert.equal(r2.ok, true);
  assert.equal(r2.sost.status, 'pobeda');

  const st = statusyBukv(r2.sost.hody);
  assert.equal(st['К'], 'da');
  assert.equal(st['О'], 'net');
});

test('pomoshchnik и proveritPopytku', () => {
  const p = proveritPopytku('осёл', 4, true);
  assert.equal(p.ok, true);
  assert.equal(p.slovo, 'ОСЕЛ');

  const res = pomoshchnik({ dlina: 5, toch: ['К', 'А', 'Р', 'Т', 'А'], est: '', net: '' });
  assert.ok(res.slova.includes('КАРТА'));

  const ch = chastotyBukv(5);
  const sum = ch.reduce((a, x) => a + x.dolya, 0);
  assert.ok(Math.abs(sum - 100) < 0.01);
});
