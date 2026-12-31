import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { schitatTverdoe, schitatZhidkost, schitatPress, vseEdinicyP, fmt, polozh } from '../site/js/engine/davl.js';
import { VOPROSY, ZHIDKOSTI, ZADACHI_TV, ZADACHI_ZH, ZADACHI_PR } from '../site/js/engine/davl-slova.js';

describe('Давление — движок', () => {
  it('твёрдое тело: p = F / S и перевод в единицы', () => {
    const r = schitatTverdoe({ chto: 'p', vidF: 'F', F: '200', S: '0,5', edF: 'N', edS: 'm2', edP: 'Pa' });
    assert.equal(r.p_Pa, 400);
    assert.equal(r.itog, '400 Па');
    assert.equal(r.ed.find((e) => e.k === 'gPa').v, 4);
    assert.equal(r.ed.find((e) => e.k === 'kPa').v, 0.4);
  });

  it('твёрдое тело: F = m · g, две опоры, g = 10 и 9,8', () => {
    const r10 = schitatTverdoe({ chto: 'p', vidF: 'm', m: '40', S: '0,2', edS: 'm2', opory: 2, g: 10 });
    assert.equal(r10.F_N, 400);
    assert.equal(r10.S_m2, 0.4);
    assert.equal(r10.p_Pa, 1000);
    const r98 = schitatTverdoe({ chto: 'p', vidF: 'm', m: '40', S: '0,2', edS: 'm2', opory: 2, g: 9.8 });
    assert.ok(Math.abs(r98.p_Pa - (40 * 9.8) / 0.4) < 1e-6);
  });

  it('твёрдое тело: поиск силы F и площади S', () => {
    const rF = schitatTverdoe({ chto: 'F', p: '250', edP: 'kPa', S: '20', edS: 'cm2', edF: 'N' });
    assert.ok(Math.abs(rF.F_N - 500) < 1e-6);
    const rS = schitatTverdoe({ chto: 'S', F: '500', p: '2500', edS: 'm2', opory: 2 });
    assert.ok(Math.abs(rS.S_m2 - 0.2) < 1e-6);
    assert.ok(Math.abs(rS.S1_m2 - 0.1) < 1e-6);
  });

  it('жидкость: p = ρgh для воды, керосина, ртути', () => {
    const rw = schitatZhidkost({ chto: 'p', zhid: 'voda', h: '4', edH: 'm', g: 10 });
    assert.equal(rw.p_Pa, 40000);
    const rk = schitatZhidkost({ chto: 'p', zhid: 'kerosin', h: '50', edH: 'cm', g: 10 });
    assert.ok(Math.abs(rk.p_Pa - 4000) < 1e-6);
    const rr = schitatZhidkost({ chto: 'p', zhid: 'rtut', h: '760', edH: 'mm', g: 9.8 });
    assert.ok(Math.abs(rr.p_Pa - 13600 * 9.8 * 0.76) < 1e-3);
  });

  it('жидкость: поиск глубины h и плотности ρ', () => {
    const rh = schitatZhidkost({ chto: 'h', zhid: 'morskaya', p: '51,5', edP: 'kPa', edH: 'm', g: 10 });
    assert.ok(Math.abs(rh.h_m - 5) < 1e-6);
    const rrho = schitatZhidkost({ chto: 'rho', h: '2', p: '16', edP: 'kPa', g: 10 });
    assert.ok(Math.abs(rrho.rho - 800) < 1e-6);
  });

  it('гидравлический пресс: F₂, F₁, S₂, S₁', () => {
    const rF2 = schitatPress({ chto: 'F2', F1: '50', S1: '4', S2: '80', edS1: 'cm2', edS2: 'cm2' });
    assert.ok(Math.abs(rF2.F2 - 1000) < 1e-6);
    assert.ok(Math.abs(rF2.vyigr - 20) < 1e-6);
    const rF1 = schitatPress({ chto: 'F1', F2: '1600', S1: '5', S2: '100' });
    assert.ok(Math.abs(rF1.F1 - 80) < 1e-6);
    const rS2 = schitatPress({ chto: 'S2', F1: '100', F2: '2000', S1: '10', edS1: 'cm2', edS2: 'cm2' });
    assert.ok(Math.abs(rS2.S2 * 1e4 - 200) < 1e-6);
    const rS1 = schitatPress({ chto: 'S1', F1: '200', F2: '6000', S2: '120', edS1: 'cm2', edS2: 'cm2' });
    assert.ok(Math.abs(rS1.S1 * 1e4 - 4) < 1e-6);
  });

  it('перевод атмосферного давления 760 мм рт. ст. = 1 атм = 101 325 Па', () => {
    const ed = vseEdinicyP(101325);
    assert.ok(Math.abs(ed.find((e) => e.k === 'mmrt').v - 760) < 1e-6);
    assert.ok(Math.abs(ed.find((e) => e.k === 'atm').v - 1) < 1e-9);
    assert.ok(Math.abs(ed.find((e) => e.k === 'MPa').v - 0.101325) < 1e-9);
  });

  it('ошибочный ввод: пусто, ноль, минус, текст, слишком большое число', () => {
    assert.ok(polozh('', 'Сила').err);
    assert.ok(polozh('0', 'Сила').err);
    assert.ok(polozh('-5', 'Сила').err);
    assert.ok(polozh('абв', 'Сила').err);
    assert.ok(polozh('10000000000000000', 'Сила').err);
    assert.ok(Math.abs(polozh('1/2', 'Площадь').v - 0.5) < 1e-9);
  });

  it('форматирование чисел по-русски без NaN', () => {
    assert.equal(fmt(101300, 0), '101\u00a0300');
    assert.equal(fmt(2.5), '2,5');
    assert.equal(fmt(0), '0');
  });

  it('база жидкостей содержит все 7 требуемых значений', () => {
    const m = Object.fromEntries(ZHIDKOSTI.map((z) => [z.id, z.rho]));
    assert.equal(m.voda, 1000);
    assert.equal(m.morskaya, 1030);
    assert.equal(m.kerosin, 800);
    assert.equal(m.spirt, 800);
    assert.equal(m.neft, 800);
    assert.equal(m.maslo, 930);
    assert.equal(m.rtut, 13600);
  });

  it('в «Проверь себя» не меньше 60 вопросов и все валидны', () => {
    assert.ok(VOPROSY.length >= 60, `вопросов ${VOPROSY.length}`);
    for (const q of VOPROSY) {
      assert.ok(q.q && q.v.length === 3 && q.o >= 0 && q.o < 3 && q.h);
    }
    assert.equal(ZADACHI_TV.length, 8);
    assert.equal(ZADACHI_ZH.length, 8);
    assert.equal(ZADACHI_PR.length, 8);
  });

  it('SVG не содержит NaN или undefined', () => {
    for (const r of [
      schitatTverdoe({ chto: 'p', vidF: 'F', F: '100', S: '0,2', opory: 2 }),
      schitatZhidkost({ chto: 'p', zhid: 'voda', h: '2' }),
      schitatPress({ chto: 'F2', F1: '50', S1: '4', S2: '80' }),
    ]) {
      assert.ok(r.svg.includes('<svg'));
      assert.ok(!/NaN|undefined|null/.test(r.svg));
    }
  });
});
