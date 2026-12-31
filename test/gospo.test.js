// Тесты движка калькулятора госпошлины (независимый способ расчёта, границы, округление, льготы, возврат).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  okruglitRubl,
  raschetGosposhliny,
  raschetVozvrata,
  rubli,
  summaCenyIska,
  vKopeiki,
} from '../site/js/engine/gospo.js';

// Независимая эталонная реализация по тексту ст. 333.19 и 333.21 НК РФ (в рублях float для сверки)
function etalonSoyu(cenaRub) {
  let s = 0;
  if (cenaRub <= 100000) s = 4000;
  else if (cenaRub <= 300000) s = 4000 + (cenaRub - 100000) * 0.03;
  else if (cenaRub <= 500000) s = 10000 + (cenaRub - 300000) * 0.025;
  else if (cenaRub <= 1000000) s = 15000 + (cenaRub - 500000) * 0.02;
  else if (cenaRub <= 3000000) s = 25000 + (cenaRub - 1000000) * 0.01;
  else if (cenaRub <= 8000000) s = 45000 + (cenaRub - 3000000) * 0.007;
  else if (cenaRub <= 24000000) s = 80000 + (cenaRub - 8000000) * 0.0035;
  else if (cenaRub <= 50000000) s = 136000 + (cenaRub - 24000000) * 0.003;
  else if (cenaRub <= 100000000) s = 214000 + (cenaRub - 50000000) * 0.002;
  else s = Math.min(900000, 314000 + (cenaRub - 100000000) * 0.0015);
  return Math.floor(s + 0.5000001) * 100;
}

function etalonArb(cenaRub) {
  let s = 0;
  if (cenaRub <= 100000) s = 10000;
  else if (cenaRub <= 1000000) s = 10000 + (cenaRub - 100000) * 0.05;
  else if (cenaRub <= 10000000) s = 55000 + (cenaRub - 1000000) * 0.03;
  else if (cenaRub <= 50000000) s = 325000 + (cenaRub - 10000000) * 0.01;
  else s = Math.min(10000000, 725000 + (cenaRub - 50000000) * 0.005);
  return Math.floor(s + 0.5000001) * 100;
}

let zerno = 1234567;
const rand = (n) => {
  zerno = (zerno * 1103515245 + 12345) % 2147483648;
  return Math.floor((zerno / 2147483648) * n);
};

test('разбор суммы в копейки и форматирование рублей', () => {
  assert.equal(vKopeiki('250 000'), 25000000n);
  assert.equal(vKopeiki('150000,50'), 15000050n);
  assert.equal(vKopeiki('12,5 руб.'), 1250n);
  assert.equal(vKopeiki('-100'), null);
  assert.equal(vKopeiki('abc'), null);
  assert.equal(vKopeiki(''), null);
  assert.equal(okruglitRubl(1249n), 1200n);
  assert.equal(okruglitRubl(1250n), 1300n);
  assert.equal(rubli(850000n), '8\u00a0500\u00a0руб.');
  assert.equal(rubli(850050n, false), '8\u00a0500,50\u00a0руб.');
});

test('20 решённых вручную случаев', () => {
  const sluchai = [
    [{ sud: 'soyu', vid: 'imush', cena: '50000' }, 400000n],
    [{ sud: 'soyu', vid: 'imush', cena: '100000' }, 400000n],
    [{ sud: 'soyu', vid: 'imush', cena: '250000' }, 850000n],
    [{ sud: 'soyu', vid: 'imush', cena: '300000' }, 1000000n],
    [{ sud: 'soyu', vid: 'imush', cena: '400000' }, 1250000n],
    [{ sud: 'soyu', vid: 'imush', cena: '500000' }, 1500000n],
    [{ sud: 'soyu', vid: 'imush', cena: '1000000' }, 2500000n],
    [{ sud: 'soyu', vid: 'imush', cena: '3000000' }, 4500000n],
    [{ sud: 'soyu', vid: 'imush', cena: '8000000' }, 8000000n],
    [{ sud: 'soyu', vid: 'imush', cena: '24000000' }, 13600000n],
    [{ sud: 'soyu', vid: 'imush', cena: '50000000' }, 21400000n],
    [{ sud: 'soyu', vid: 'imush', cena: '100000000' }, 31400000n],
    [{ sud: 'soyu', vid: 'imush', cena: '600000000' }, 90000000n],
    [{ sud: 'arb', vid: 'imush', cena: '100000' }, 1000000n],
    [{ sud: 'arb', vid: 'imush', cena: '1000000' }, 5500000n],
    [{ sud: 'arb', vid: 'imush', cena: '10000000' }, 32500000n],
    [{ sud: 'arb', vid: 'imush', cena: '50000000' }, 72500000n],
    [{ sud: 'arb', vid: 'imush', cena: '2000000000' }, 1000000000n],
    [{ sud: 'soyu', vid: 'razvod' }, 500000n],
    [{ sud: 'arb', vid: 'prikaz', cena: '100000' }, 800000n],
  ];
  for (const [opts, expected] of sluchai) {
    const r = raschetGosposhliny(opts);
    assert.equal(r.itogKop, expected, JSON.stringify(opts));
  }
});

test('границы всех ступеней СОЮ и арбитража', () => {
  const soyuGranicy = [100000, 100001, 300000, 300001, 500000, 500001, 1000000, 1000001, 3000000, 3000001, 8000000, 8000001, 24000000, 24000001, 50000000, 50000001, 100000000, 100000001];
  for (const c of soyuGranicy) {
    const r = raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: String(c) });
    assert.equal(Number(r.itogKop), etalonSoyu(c), `СОЮ ${c}`);
  }
  const arbGranicy = [100000, 100001, 1000000, 1000001, 10000000, 10000001, 50000000, 50000001];
  for (const c of arbGranicy) {
    const r = raschetGosposhliny({ sud: 'arb', vid: 'imush', cena: String(c) });
    assert.equal(Number(r.itogKop), etalonArb(c), `арбитраж ${c}`);
  }
});

test('500 случайных случаев вторым способом', () => {
  const diapazony = [100000, 300000, 1000000, 10000000, 150000000];
  for (let i = 0; i < 500; i++) {
    const max = diapazony[i % diapazony.length];
    const c = 1 + rand(max);
    const rs = raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: String(c) });
    assert.equal(Number(rs.itogKop), etalonSoyu(c), `случайный СОЮ ${c}`);
    const ra = raschetGosposhliny({ sud: 'arb', vid: 'imush', cena: String(c) });
    assert.equal(Number(ra.itogKop), etalonArb(c), `случайный арбитраж ${c}`);
  }
});

test('льготы, судебный приказ, апелляция и кассация', () => {
  assert.equal(raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: '1000000', lgota: 'potreb' }).itogKop, 0n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: '1200000', lgota: 'potreb' }).itogKop, 200000n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: '800000', lgota: 'invalid' }).itogKop, 0n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: '500000', lgota: 'trud' }).itogKop, 0n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', vid: 'alimenty', lgota: 'alimenty_istec' }).itogKop, 0n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', vid: 'alimenty', dvoynyeAlimenty: true }).itogKop, 30000n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', vid: 'prikaz', cena: '250000' }).itogKop, 425000n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', kto: 'fiz', vid: 'apell' }).itogKop, 300000n);
  assert.equal(raschetGosposhliny({ sud: 'soyu', kto: 'org', vid: 'apell' }).itogKop, 1500000n);
  assert.equal(raschetGosposhliny({ sud: 'arb', kto: 'org', vid: 'kass' }).itogKop, 5000000n);
  assert.equal(raschetGosposhliny({ sud: 'arb', kto: 'org', vid: 'bankrot_sam' }).itogKop, 0n);
  assert.ok(raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: '0' }).oshibka);
  assert.ok(raschetGosposhliny({ sud: 'soyu', vid: 'imush', cena: '' }).oshibka);
});

test('помощники «Цена иска» и «Сколько вернут»', () => {
  const s = summaCenyIska({ dolg: '200000', procenty: '25000,50', neustoyka: '10000', убытки: '' });
  assert.equal(s.summaKop, 23500050n);
  assert.ok(summaCenyIska({ dolg: '-5' }).oshibka);

  assert.equal(raschetVozvrata('otkaz_1', '10000').vozvratKop, 700000n);
  assert.equal(raschetVozvrata('otkaz_ap', '10000').vozvratKop, 500000n);
  assert.equal(raschetVozvrata('otkaz_kas', '10000').vozvratKop, 300000n);
  assert.equal(raschetVozvrata('izlishne', '10000', '4000').vozvratKop, 600000n);
  assert.equal(raschetVozvrata('izlishne', '4000', '10000').vozvratKop, 0n);
});
