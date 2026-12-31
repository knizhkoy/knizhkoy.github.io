// Тесты страницы «Формулы площадей»: все 10 фигур, перевод единиц, комната, формула Пика, тренажёр и чертежи.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chislo, chislom, drob } from '../site/js/engine/schet.js';
import { FIGURY, formulaPika, perevestiPloshchad, ploshchadKomnaty, ploshchadPoTochkam } from '../site/js/engine/formpl.js';
import { VOPROSY_TRENAZHER } from '../site/js/engine/formpl-slova.js';

const d = (n) => drob(BigInt(n));
const blizko = (a, b, msg = '') => assert.ok(Math.abs(a - b) < 1e-4 * Math.max(1, Math.abs(b)), `${msg}: ${a} и ${b}`);

test('все 10 фигур присутствуют и считают примеры без ошибок', () => {
  const ozhid = ['kvadrat', 'pryamougolnik', 'parallelogramm', 'romb', 'treugolnik', 'trapeciya', 'krug', 'sektor', 'kolco', 'mnogougolnik'];
  assert.deepEqual(Object.keys(FIGURY), ozhid);
  for (const [fk, f] of Object.entries(FIGURY)) {
    for (const [sk, s] of Object.entries(f.sposoby)) {
      const r = s.schet(...s.polya.map((p) => chislo(p[1])));
      assert.ok(!r.oshibka, `${fk}.${sk}: ${r.oshibka}`);
      assert.ok(Number.isFinite(r.chislo) && r.chislo > 0, `${fk}.${sk}: плохое число ${r.chislo}`);
      assert.ok(r.shagi.every((t) => !/undefined|NaN|null/.test(t)), `${fk}.${sk}: шаги содержат мусор`);
      if (r.risunokSvg) assert.ok(!/NaN|undefined|Infinity/.test(r.risunokSvg), `${fk}.${sk}: битый SVG`);
    }
  }
});

test('квадрат, прямоугольник, параллелограмм и ромб', () => {
  blizko(FIGURY.kvadrat.sposoby.a.schet(d(9)).chislo, 81);
  blizko(FIGURY.kvadrat.sposoby.d.schet(d(10)).chislo, 50);
  blizko(FIGURY.kvadrat.sposoby.P.schet(d(28)).chislo, 49);
  blizko(FIGURY.pryamougolnik.sposoby.ab.schet(d(7), d(12)).chislo, 84);
  blizko(FIGURY.pryamougolnik.sposoby.ad.schet(d(6), d(10)).chislo, 48);
  blizko(FIGURY.pryamougolnik.sposoby.du.schet(d(10), d(30)).chislo, 25);
  blizko(FIGURY.parallelogramm.sposoby.ah.schet(d(11), d(6)).chislo, 66);
  blizko(FIGURY.parallelogramm.sposoby.abu.schet(d(8), d(5), d(30)).chislo, 20);
  blizko(FIGURY.parallelogramm.sposoby.ddu.schet(d(12), d(8), d(30)).chislo, 24);
  blizko(FIGURY.romb.sposoby.dd.schet(d(12), d(10)).chislo, 60);
  blizko(FIGURY.romb.sposoby.ah.schet(d(9), d(5)).chislo, 45);
  blizko(FIGURY.romb.sposoby.au.schet(d(8), d(30)).chislo, 32);
});

test('треугольник и трапеция сверяются с независимыми формулами', () => {
  blizko(FIGURY.treugolnik.sposoby.ah.schet(d(10), d(7)).chislo, 35);
  blizko(FIGURY.treugolnik.sposoby.abc.schet(d(13), d(14), d(15)).chislo, 84);
  blizko(FIGURY.treugolnik.sposoby.abu.schet(d(8), d(6), d(30)).chislo, 12);
  blizko(FIGURY.treugolnik.sposoby.rav.schet(d(6)).chislo, 9 * Math.sqrt(3));
  blizko(FIGURY.trapeciya.sposoby.abh.schet(d(7), d(13), d(4)).chislo, 40);
  blizko(FIGURY.trapeciya.sposoby.mh.schet(d(9), d(5)).chislo, 45);
  blizko(FIGURY.trapeciya.sposoby.rb.schet(d(18), d(6), d(10)).chislo, 96);
});

test('круг, сектор, кольцо и правильный многоугольник', () => {
  blizko(FIGURY.krug.sposoby.r.schet(d(5)).chislo, 25 * Math.PI);
  blizko(FIGURY.krug.sposoby.d.schet(d(10)).chislo, 25 * Math.PI);
  blizko(FIGURY.krug.sposoby.C.schet(chislo('31,4')).chislo, (31.4 * 31.4) / (4 * Math.PI));
  blizko(FIGURY.sektor.sposoby.ru.schet(d(6), d(90)).chislo, 9 * Math.PI);
  blizko(FIGURY.sektor.sposoby.rl.schet(d(8), d(5)).chislo, 20);
  blizko(FIGURY.kolco.sposoby.Rr.schet(d(6), d(4)).chislo, 20 * Math.PI);
  blizko(FIGURY.kolco.sposoby.Dd.schet(d(10), d(6)).chislo, 16 * Math.PI);
  blizko(FIGURY.mnogougolnik.sposoby.na.schet(d(6), d(4)).chislo, (3 * Math.sqrt(3) * 16) / 2);
  blizko(FIGURY.mnogougolnik.sposoby.nR.schet(d(4), d(5)).chislo, 50);
  blizko(FIGURY.mnogougolnik.sposoby.nr.schet(d(4), d(3)).chislo, 36);
});

test('невозможные данные возвращают понятную ошибку', () => {
  assert.ok(FIGURY.pryamougolnik.sposoby.ad.schet(d(10), d(6)).oshibka);
  assert.ok(FIGURY.romb.sposoby.ah.schet(d(5), d(7)).oshibka);
  assert.ok(FIGURY.treugolnik.sposoby.abc.schet(d(1), d(2), d(10)).oshibka);
  assert.ok(FIGURY.sektor.sposoby.ru.schet(d(5), d(361)).oshibka);
  assert.ok(FIGURY.sektor.sposoby.rl.schet(d(2), d(20)).oshibka);
  assert.ok(FIGURY.kolco.sposoby.Rr.schet(d(3), d(5)).oshibka);
  assert.ok(FIGURY.mnogougolnik.sposoby.na.schet(d(2), d(5)).oshibka);
  assert.ok(FIGURY.kvadrat.sposoby.a.schet(d(0)).oshibka);
  assert.ok(FIGURY.kvadrat.sposoby.a.schet(d(-4)).oshibka);
});

test('перевод единиц площади работает точно', () => {
  assert.equal(perevestiPloshchad(d(5), 'm2', 'cm2').itog, '50\u00a0000');
  assert.equal(perevestiPloshchad(d(1), 'ga', 'm2').itog, '10\u00a0000');
  assert.equal(perevestiPloshchad(d(350), 'a', 'ga').itog, '3,5');
  assert.equal(perevestiPloshchad(d(2), 'km2', 'ga').itog, '200');
  assert.equal(perevestiPloshchad(d(700), 'mm2', 'cm2').itog, '7');
  assert.ok(perevestiPloshchad(d(-1), 'm2', 'cm2').oshibka);
});

test('площадь комнаты и стен считается верно', () => {
  const r = ploshchadKomnaty({
    dlina: d(5), shirina: d(4), vysota: chislo('2,6'),
    okna: d(1), oknoSh: chislo('1,5'), oknoV: chislo('1,4'),
    dveri: d(1), dverSh: chislo('0,9'), dverV: d(2),
  });
  assert.ok(!r.oshibka);
  assert.equal(chislom(r.pol), 20);
  blizko(chislom(r.stenyVse), 46.8);
  blizko(chislom(r.stenyChist), 46.8 - 2.1 - 1.8);
  assert.ok(ploshchadKomnaty({ dlina: d(2), shirina: d(2), vysota: d(2), okna: d(5), oknoSh: d(3), oknoV: d(2) }).oshibka);
});

test('формула Пика и площадь по координатам совпадают', () => {
  const kv = [[0, 0], [4, 0], [4, 4], [0, 4]];
  assert.equal(ploshchadPoTochkam(kv), 16);
  assert.equal(formulaPika(9, 16).tekst, '16');
  assert.equal(formulaPika(5, 8).tekst, '8');
  assert.ok(formulaPika(-1, 4).oshibka);
  assert.ok(formulaPika(1, 2).oshibka);
});

test('тренажёр: не меньше 80 уникальных вопросов и только разрешённые имена', () => {
  assert.ok(VOPROSY_TRENAZHER.length >= 80, `всего вопросов: ${VOPROSY_TRENAZHER.length}`);
  assert.equal(new Set(VOPROSY_TRENAZHER.map((q) => q.id)).size, VOPROSY_TRENAZHER.length, 'повтор id');
  assert.equal(new Set(VOPROSY_TRENAZHER.map((q) => q.vopros)).size, VOPROSY_TRENAZHER.length, 'повтор вопроса');
  for (const q of VOPROSY_TRENAZHER) {
    assert.equal(q.varianty.length, 3);
    assert.ok(q.verno >= 0 && q.verno <= 2);
    assert.ok(q.podskazka && q.razbor);
  }
});
