import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ploshchadPoverhnosti,
  raschetKleyZatirka,
  raschetNachaloRyada,
  raschetPlitki,
  raschetStoimost,
  raschetVannaya,
  raskladka,
  sklon,
} from '../site/js/engine/plitka.js';
import { VOPROSY_FAQ, VOPROSY_TEST, ZAPAS_TABL, ZATIRKA_TABL } from '../site/js/engine/plitka-slova.js';

// Детерминированный генератор случайных чисел (xorshift32) для воспроизводимости.
function rng(seed = 20261231) {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

// Независимый прямой перебор клеток для прямой раскладки от угла.
function bruteForcePryamaya(dlinaM, shirinaM, pdSm, pshSm, shovMm) {
  const W = dlinaM * 1000;
  const H = shirinaM * 1000;
  const tw = pdSm * 10;
  const th = pshSm * 10;
  const px = tw + shovMm;
  const py = th + shovMm;
  const nx = Math.floor(W / px) + ((W - Math.floor(W / px) * px) > 0.05 ? 1 : 0);
  const ny = Math.floor(H / py) + ((H - Math.floor(H / py) * py) > 0.05 ? 1 : 0);
  const celyhX = Math.floor((W + shovMm + 0.05) / px);
  const celyhY = Math.floor((H + shovMm + 0.05) / py);
  const celyh = Math.max(0, celyhX) * Math.max(0, celyhY);
  const vsego = nx * ny;
  return { vsego, celyh, rezanyh: vsego - celyh };
}

test('500 случайных помещений: число плиток совпадает с прямым перебором клеток', () => {
  const next = rng(123456);
  for (let i = 0; i < 500; i++) {
    const dlinaM = 0.6 + Math.round(next() * 70) * 0.1;
    const shirinaM = 0.6 + Math.round(next() * 70) * 0.1;
    const pdSm = [10, 15, 20, 25, 30, 40, 60][Math.floor(next() * 7)];
    const pshSm = [10, 15, 20, 25, 30, 40, 60][Math.floor(next() * 7)];
    const shovMm = [0, 1, 2, 3, 4, 5][Math.floor(next() * 6)];

    const r = raskladka(dlinaM, shirinaM, pdSm, pshSm, shovMm, 'pryamaya', 'ugol', 0);
    const bf = bruteForcePryamaya(dlinaM, shirinaM, pdSm, pshSm, shovMm);

    assert.equal(r.vsego, bf.vsego, `vsego mismatch on case ${i}: ${dlinaM}x${shirinaM}, tile ${pdSm}x${pshSm}, joint ${shovMm}`);
    assert.equal(r.celyh, bf.celyh, `celyh mismatch on case ${i}`);
    assert.equal(r.rezanyh, bf.rezanyh, `rezanyh mismatch on case ${i}`);
  }
});

test('площадь резаных плиток не больше площади целых в типовых комнатах (от 4x4 плиток)', () => {
  const next = rng(987654);
  for (let i = 0; i < 100; i++) {
    const dlinaM = 2.0 + next() * 4.0;
    const shirinaM = 2.0 + next() * 4.0;
    const pdSm = [15, 20, 25, 30][Math.floor(next() * 4)];
    const pshSm = [15, 20, 25, 30][Math.floor(next() * 4)];
    const shovMm = 2;
    const sposob = ['pryamaya', 'sdvig', 'diagonal'][Math.floor(next() * 3)];

    const r = raskladka(dlinaM, shirinaM, pdSm, pshSm, shovMm, sposob, 'ugol', 0);
    assert.ok(
      r.ploshchadRezM2 <= r.ploshchadCelM2,
      `cut area (${r.ploshchadRezM2.toFixed(2)}) > whole area (${r.ploshchadCelM2.toFixed(2)}) for ${dlinaM.toFixed(2)}x${shirinaM.toFixed(2)} ${sposob}`,
    );
  }
});

test('вырезы никогда не дают отрицательной площади', () => {
  const p = ploshchadPoverhnosti(
    [{ d: 1.7, sh: 1.7 }],
    [{ d: 2.0, sh: 2.0 }, { d: 1.5, sh: 1.0 }],
  );
  assert.equal(p.netto, 0);

  const r = raschetPlitki({
    poverhnosti: [{ d: 1.7, sh: 1.7 }],
    vyrezy: [{ d: 3.0, sh: 3.0 }],
    pdSm: 30,
    pshSm: 30,
    shovMm: 2,
    zapasPct: 10,
    vUpak: 10,
  });
  assert.equal(r.nettoM2, 0);
  assert.equal(r.sZapasom, 0);
  assert.equal(r.upakovok, 0);
});

test('затирка сверена с ручным расчётом в 10 случаях', () => {
  // Формула: ((A+B)/(A*B)) * h * w * k (кг/м²)
  const cases = [
    [10, 10, 8, 2, 1.75, 0.56],
    [20, 20, 8, 2, 1.75, 0.28],
    [20, 20, 8, 3, 1.75, 0.42],
    [30, 30, 8, 2, 1.75, 0.1867],
    [30, 30, 8, 3, 1.75, 0.28],
    [30, 60, 8, 3, 1.75, 0.21],
    [60, 60, 8, 3, 1.75, 0.14],
    [60, 60, 10, 2, 1.75, 0.1167],
    [2, 2, 4, 2, 1.55, 1.24],
    [25, 40, 8, 2, 1.75, 0.182],
  ];
  for (const [pdSm, pshSm, h, w, k, expected] of cases) {
    const r = raschetKleyZatirka({
      ploshchad: 10,
      pdSm,
      pshSm,
      tolshchinaMm: h,
      shovMm: w,
      plotnost: k,
      zapasZatirka: 10,
      bankaKg: 2,
    });
    assert.ok(
      Math.abs(r.zatirkaNaM2 - expected) < 0.001,
      `grout ${pdSm}x${pshSm} h=${h} w=${w} k=${k}: got ${r.zatirkaNaM2}, expected ${expected}`,
    );
    assert.ok(Math.abs(r.zatirkaKg - r.zatirkaNaM2 * 10 * 1.1) < 1e-6);
  }
});

test('расчёт клея и округление упаковок вверх', () => {
  const r = raschetKleyZatirka({
    ploshchad: 8,
    sloyMm: 5,
    rashodKleyMm: 1.4,
    meshokKg: 25,
  });
  assert.ok(Math.abs(r.kleyKg - 56) < 1e-6);
  assert.equal(r.kleyMeshkov, 3);
});

test('начало ряда: предупреждение, если крайняя полоска уже трети плитки', () => {
  const r = raschetNachaloRyada(1.0, 30, 2);
  // 1000 мм: 3 плитки * 302 = 906, остаток 94 мм < 100 мм (треть от 300 мм)
  assert.ok(r.ugol.krayMm < 100);
  assert.equal(r.ugol.uzko, true);
  assert.equal(r.rekomendaciya, 'centr');
});

test('стоимость без готовых цен и с введёнными ценами', () => {
  const pusto = raschetStoimost({ m2Plitki: 10, meshkovKleya: 2, banokZatirki: 1, ploshchadRaboty: 10 });
  assert.equal(pusto.estCeny, false);
  assert.equal(pusto.itogo, 0);

  const s = raschetStoimost({
    m2Plitki: 10,
    cenaPlitkiM2: 1200,
    meshkovKleya: 2,
    cenaKleyaMeshok: 500,
    banokZatirki: 1,
    cenaZatirkiBanka: 400,
    ploshchadRaboty: 10,
    cenaRabotyM2: 1500,
  });
  assert.equal(s.estCeny, true);
  assert.equal(s.itogo, 28400);
});

test('ванная под ключ считает пол и 4 стены сразу', () => {
  const v = raschetVannaya({ dlina: 1.7, shirina: 1.7, vysota: 2.5 });
  assert.equal(v.oshibka, null);
  assert.ok(v.pol.nettoM2 > 0);
  assert.ok(v.steny.nettoM2 > 10);
  assert.ok(v.vsegoShtuk === v.pol.sZapasom + v.steny.sZapasom);
  assert.ok(v.kleyMeshkov >= 1);
});

test('склонение существительных', () => {
  assert.equal(sklon(1, 'коробка', 'коробки', 'коробок'), 'коробка');
  assert.equal(sklon(2, 'коробка', 'коробки', 'коробок'), 'коробки');
  assert.equal(sklon(5, 'коробка', 'коробки', 'коробок'), 'коробок');
  assert.equal(sklon(11, 'коробка', 'коробки', 'коробок'), 'коробок');
  assert.equal(sklon(21, 'коробка', 'коробки', 'коробок'), 'коробка');
});

test('банк вопросов: ровно 4 уникальных варианта, без скобок-подсказок и без длинного тире', () => {
  assert.ok(VOPROSY_TEST.length >= 8);
  for (const [i, item] of VOPROSY_TEST.entries()) {
    assert.equal(item.v.length, 4, `question ${i} must have 4 options`);
    const norm = item.v.map((x) => x.trim().toLowerCase());
    assert.equal(new Set(norm).size, 4, `question ${i} has duplicate options`);
    assert.ok(item.a >= 0 && item.a < 4, `question ${i} has invalid answer index`);
    for (const opt of item.v) {
      assert.ok(!/\([^)]+\)/.test(opt), `question ${i} option has parenthetical hint: "${opt}"`);
      assert.ok(!opt.includes('\u2014'), `question ${i} option contains em-dash`);
    }
    assert.ok(!item.q.includes('\u2014'), `question ${i} text contains em-dash`);
    assert.ok(!item.h.includes('\u2014'), `question ${i} explanation contains em-dash`);
  }
  assert.equal(VOPROSY_FAQ.length, 8);
  for (const [q, a] of VOPROSY_FAQ) {
    assert.ok(!q.includes('\u2014') && !a.includes('\u2014'), 'FAQ contains em-dash');
  }
  for (const row of [...ZAPAS_TABL, ...ZATIRKA_TABL]) {
    for (const cell of row) assert.ok(!cell.includes('\u2014'), 'table contains em-dash');
  }
});
