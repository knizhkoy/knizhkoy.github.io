import test from 'node:test';
import assert from 'node:assert/strict';
import { calcKraska, calcLaminat, calcOboi, calcPlitka } from '../site/js/engine/oboi.js';

test('обои 0,53×10 м без подгона и запаса (4×3×2,5 м)', () => {
  const r = calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,5', shirinaRul: '0,53', dlinaRul: '10', zapasCm: '0', sovm: 'bez' });
  assert.equal(r.oshibka, '');
  assert.equal(r.perimetr, 14);
  assert.equal(r.vsegoPolos, Math.ceil(14 / 0.53)); // 27
  assert.equal(r.polosIzRulona, Math.floor(10 / 2.5)); // 4
  assert.equal(r.rulonov, Math.ceil(27 / 4)); // 7
  assert.equal(r.sZapasom, 8);
});

test('обои 1,06×10 м с запасом 10 см (4×3×2,7 м)', () => {
  const r = calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,7', shirinaRul: '1,06', dlinaRul: '10', zapasCm: '10', sovm: 'bez' });
  assert.equal(r.oshibka, '');
  assert.equal(r.vsegoPolos, 14); // ceil(14 / 1.06) = 14
  assert.ok(Math.abs(r.dlinaPolosy - 2.8) < 1e-9);
  assert.equal(r.polosIzRulona, 3); // floor(10 / 2.8) = 3
  assert.equal(r.rulonov, 5); // ceil(14 / 3) = 5
});

test('обои 1,06×25 м и прямой раппорт 64 см', () => {
  const r = calcOboi({ rezhim: 'steny', stenyText: '5 4 5 4', vysota: '2,7', shirinaRul: '1,06', dlinaRul: '25', zapasCm: '10', sovm: 'pryamoy', rapportCm: '64' });
  assert.equal(r.oshibka, '');
  assert.equal(r.perimetr, 18);
  assert.ok(Math.abs(r.dlinaPolosy - 3.44) < 1e-9); // 2.7 + 0.1 + 0.64
  assert.equal(r.polosIzRulona, Math.floor(25 / 3.44)); // 7
  assert.equal(r.vsegoPolos, Math.ceil(18 / 1.06)); // 17
  assert.equal(r.rulonov, Math.ceil(17 / 7)); // 3
});

test('совмещение со сдвигом (наполовину раппорта)', () => {
  const r = calcOboi({ rezhim: 'steny', stenyText: '16', vysota: '2,6', shirinaRul: '1,06', dlinaRul: '10', zapasCm: '10', sovm: 'sdvig', rapportCm: '64' });
  assert.equal(r.oshibka, '');
  assert.ok(Math.abs(r.dlinaPolosy - 3.02) < 1e-9); // 2.6 + 0.1 + 0.32
  assert.equal(r.polosIzRulona, 3); // floor(10 / 3.02) = 3
  assert.equal(r.rulonov, Math.ceil(Math.ceil(16 / 1.06) / 3)); // ceil(16 / 3) = 6
});

test('вычет целых полос в проёмах окон и дверей', () => {
  const rBez = calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,7', shirinaRul: '0,53', dlinaRul: '10', zapasCm: '10', oknaSht: '1', oknoW: '1,4', oknoH: '1,5', dveriSht: '1', dverW: '0,8', dverH: '2', vychet: false });
  const rS = calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,7', shirinaRul: '0,53', dlinaRul: '10', zapasCm: '10', oknaSht: '1', oknoW: '1,4', oknoH: '1,5', dveriSht: '1', dverW: '0,8', dverH: '2', vychet: true });
  assert.equal(rBez.vsegoPolos, 27);
  // 1.4/0.53 -> 2 целых полосы, 0.8/0.53 -> 1 целая полоса, всего минус 3
  assert.equal(rS.vsegoPolos, 24);
  assert.ok(rS.rulonov <= rBez.rulonov);
});

test('невозможные размеры дают понятную ошибку', () => {
  assert.ok(calcOboi({ rezhim: 'komnata', dlina: '0', shirina: '3', vysota: '2,7', shirinaRul: '0,53', dlinaRul: '10' }).oshibka);
  assert.ok(calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '12', shirinaRul: '0,53', dlinaRul: '10' }).oshibka);
  assert.ok(calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,7', shirinaRul: '0,53', dlinaRul: '10', oknaSht: '1', oknoW: '1', oknoH: '3' }).oshibka);
  assert.ok(calcOboi({ rezhim: 'steny', stenyText: '-4 3 4 3', vysota: '2,7', shirinaRul: '0,53', dlinaRul: '10' }).oshibka);
  assert.ok(calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,7', shirinaRul: '0,53', dlinaRul: '10', zapasCm: '10', oknaSht: '1', oknoW: '14', oknoH: '1' }).oshibka);
});

test('SVG-развёртка создаётся и не содержит NaN/undefined', () => {
  const r = calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,7', shirinaRul: '1,06', dlinaRul: '10', zapasCm: '10', oknaSht: '1', oknoW: '1,4', oknoH: '1,5', dveriSht: '1', dverW: '0,8', dverH: '2' });
  assert.ok(r.svg.startsWith('<svg'));
  assert.equal(/NaN|undefined|null/.test(r.svg), false);
});

test('расчёт краски', () => {
  const r = calcKraska({ ploshchad: '18', sloi: '2', rashod: '9', obemBanki: '2,5', zapasPct: '0' });
  assert.equal(r.oshibka, '');
  assert.equal(r.litrov, 4);
  assert.equal(r.banok, 2);
});

test('расчёт плитки со швом и запасом', () => {
  const r = calcPlitka({ dlina: '2', shirina: '1,5', plitkaA: '30', plitkaB: '30', shovMm: '0', raskladka: 'pryam', zapasPct: '10', shtukVUpak: '11' });
  assert.equal(r.oshibka, '');
  assert.equal(r.bezZapasa, 34); // ceil(3 / 0.09)
  assert.equal(r.shtuk, 38); // ceil(34 * 1.1)
  assert.equal(r.upakovok, 4); // ceil(38 / 11)
});

test('расчёт ламината и плинтуса', () => {
  const r = calcLaminat({ dlina: '4', shirina: '3', doskaA: '1200', doskaB: '200', shtukVUpak: '8', zapasPct: '10', proemDverM: '0,8', plintusDlina: '2,5' });
  assert.equal(r.oshibka, '');
  assert.ok(Math.abs(r.sSZapasom - 13.2) < 1e-9);
  assert.ok(Math.abs(r.sUpak - 1.92) < 1e-9);
  assert.equal(r.upakovok, 7); // ceil(13.2 / 1.92)
  assert.ok(Math.abs(r.plintusM - 13.2) < 1e-9);
  assert.equal(r.plintusShtuk, 6); // ceil(13.2 / 2.5)
});
