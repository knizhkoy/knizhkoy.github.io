import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  razobratDlitelnost,
  razobratVremyaSutok,
  slozhitSpisok,
  proshloMezhdu,
  sdvigVremeni,
  poschitatTabel,
  perevestiChasy,
  desyatichnyeChasy,
  formatCHMS,
  formatSutki,
} from '../site/js/engine/vremya.js';
import { TRENAZHER_VOPROSY, IMENA } from '../site/js/engine/vremya-slova.js';

test('разбор разных форматов и перенос минут >= 60, секунд >= 60', () => {
  assert.equal(razobratDlitelnost('2:45').sek, 2 * 3600 + 45 * 60);
  assert.equal(razobratDlitelnost('2 ч 45 мин').sek, 9900);
  assert.equal(razobratDlitelnost('1:20:30').sek, 3600 + 20 * 60 + 30);
  assert.equal(razobratDlitelnost('90 мин').sek, 5400);
  assert.equal(razobratDlitelnost('1:75').sek, 2 * 3600 + 15 * 60);
  assert.equal(razobratDlitelnost('0:01:90').sek, 150);
  assert.equal(razobratDlitelnost('150 с').sek, 150);
  assert.equal(razobratDlitelnost('1,5 ч').sek, 5400);
  assert.equal(razobratDlitelnost('').ok, false);
  assert.equal(razobratDlitelnost('abc').ok, false);
  assert.equal(razobratDlitelnost('90').ok, false);
});

test('разбор времени суток и защита от неверных часов/минут', () => {
  assert.equal(razobratVremyaSutok('09:30').sek, 9 * 3600 + 30 * 60);
  assert.equal(razobratVremyaSutok('23:59:59').sek, 86399);
  assert.equal(razobratVremyaSutok('24:00', true).sek, 86400);
  assert.equal(razobratVremyaSutok('24:00', false).ok, false);
  assert.equal(razobratVremyaSutok('25:10').ok, false);
  assert.equal(razobratVremyaSutok('12:60').ok, false);
});

test('сложение и вычитание до 20 строк и отрицательная разница', () => {
  const r = slozhitSpisok([
    { znak: '+', tekst: '2:45' },
    { znak: '+', tekst: '1 ч 35 мин' },
    { znak: '−', tekst: '20 мин' },
  ]);
  assert.equal(r.ok, true);
  assert.equal(r.sek, 4 * 3600);
  assert.equal(r.chms, '4 ч');
  assert.equal(r.desyat.znak, '=');
  assert.equal(r.desyat.stroka, '4');

  const otr = slozhitSpisok([
    { znak: '+', tekst: '1:00' },
    { znak: '−', tekst: '2:15' },
  ]);
  assert.equal(otr.ok, true);
  assert.equal(otr.otricatelno, true);
  assert.equal(otr.sek, -4500);
  assert.equal(otr.chms, '−1 ч 15 мин');

  const twenty = Array.from({ length: 20 }, () => ({ znak: '+', tekst: '15 мин' }));
  assert.equal(slozhitSpisok(twenty).sek, 20 * 15 * 60);
});

test('сколько прошло: переход через полночь, даты и отрицательная разница', () => {
  const noch = proshloMezhdu('22:30', '06:15');
  assert.equal(noch.ok, true);
  assert.equal(noch.cherezPolnoch, true);
  assert.equal(noch.sek, 7 * 3600 + 45 * 60);
  assert.equal(noch.chms, '7 ч 45 мин');

  const daty = proshloMezhdu('10:00', '12:30', '01.05.2026', '03.05.2026');
  assert.equal(daty.ok, true);
  assert.equal(daty.sek, 2 * 86400 + 2 * 3600 + 30 * 60);

  const otr = proshloMezhdu('15:00', '10:00', '05.05.2026', '04.05.2026');
  assert.equal(otr.ok, true);
  assert.equal(otr.otricatelno, true);
  assert.equal(otr.sek, -(29 * 3600));
});

test('сдвиг времени вперёд и назад через полночь', () => {
  const vpered = sdvigVremeni('18:40', '7 ч 50 мин', '+');
  assert.equal(vpered.ok, true);
  assert.equal(vpered.vremya, '02:30');
  assert.equal(vpered.dney, 1);

  const nazad = sdvigVremeni('01:15', '3:30', '−');
  assert.equal(nazad.ok, true);
  assert.equal(nazad.vremya, '21:45');
  assert.equal(nazad.dney, -1);
});

test('табель: ночная смена, обед, ошибка длинного обеда и оплата', () => {
  const t = poschitatTabel([
    { den: 1, prihod: '09:00', uhod: '18:00', obed: '60' },
    { den: 2, prihod: '22:00', uhod: '06:00', obed: '30' },
  ], '500');
  assert.equal(t.ok, true);
  assert.equal(t.zapolneno, 2);
  assert.equal(t.sek, 8 * 3600 + 7.5 * 3600);
  assert.equal(t.oplata, '7\u00a0750 ₽');

  const ploho = poschitatTabel([{ den: 1, prihod: '09:00', uhod: '10:00', obed: '90' }]);
  assert.equal(ploho.ok, false);
});

test('перевод часов и точный/округлённый знак (= / ≈)', () => {
  const p1 = perevestiChasy('2,5');
  assert.equal(p1.ok, true);
  assert.equal(p1.chms, '2 ч 30 мин');
  assert.equal(p1.minuty.stroka, '150 мин');
  assert.equal(p1.sek, 9000);
  assert.equal(p1.desyat.znak, '=');

  const d20 = desyatichnyeChasy(20 * 60, 2);
  assert.equal(d20.tochno, false);
  assert.equal(d20.znak, '≈');
  assert.equal(d20.stroka, '0,33');

  assert.equal(formatCHMS(0), '0 мин');
  assert.equal(formatSutki(86400 + 3600), '01:00');
});

test('тренажёр: не менее 70 уникальных вопросов с 3 разными вариантами', () => {
  assert.ok(TRENAZHER_VOPROSY.length >= 70, `вопросов ${TRENAZHER_VOPROSY.length}`);
  const usl = new Set();
  for (const q of TRENAZHER_VOPROSY) {
    assert.ok(!usl.has(q.uslovie), `повтор вопроса: ${q.uslovie}`);
    usl.add(q.uslovie);
    assert.equal(q.varianty.length, 3);
    assert.equal(q.varianty.filter((v) => v.verno).length, 1);
    assert.equal(new Set(q.varianty.map((v) => v.t)).size, 3, `дубли вариантов в ${q.id}`);
  }
  assert.deepEqual(IMENA, ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
});

test('HTML страницы: CSS подключены правильно, все внутренние якоря существуют', () => {
  const html = readFileSync('site/shablony/kalkulyator-vremeni/index.html', 'utf8');
  assert.ok(html.includes('sostav.css'));
  assert.ok(html.includes('chasti.css'));
  assert.ok(html.includes('schet.css'));
  assert.ok(!html.includes('dobavit-v-schet.css'));
  assert.ok(html.includes('id="vremya"'));

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'есть повторяющиеся id');
  const idSet = new Set(ids);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(idSet.has(m[1]), `якорь #${m[1]} не найден на странице`);
  }
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(desc.length >= 140 && desc.length <= 160, `description ${desc.length} знаков`);
});
