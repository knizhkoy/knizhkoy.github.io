import test from 'node:test';
import assert from 'node:assert/strict';
import { kalendar, mezhdu, NORMY, otpusk, posleRabochih, REGIONY } from '../site/js/engine/proizv.js';
import { listyProizv, otdyhPodryad } from '../site/js/engine/proizv-list.js';
import { shirina } from '../site/js/engine/shirina.js';

test('производственный календарь 2027: дни и нормы как в утверждённом', () => {
  const g = kalendar().godItog; assert.deepEqual([g.kalendarnye, g.rabochie, g.vyhodnye, g.sokrashchennye], [365, 247, 118, 4]);
  assert.deepEqual([g.normy[40], g.normy[36], g.normy[24]], [1972, 1774.4, 1181.6]);
  assert.deepEqual(kalendar().mesyacy.map((m) => m.normy[40]), [120, 151, 176, 175, 152, 167, 176, 176, 176, 168, 159, 176]);
  const s = kalendar({ nedelya: 6 }).godItog; assert.deepEqual([s.rabochie, s.vyhodnye, s.sokrashchennye, s.normy[40]], [299, 66, 5, 1972]);
  const tip = (d, n = 5) => kalendar({ nedelya: n }).dni.find((q) => q.data === `2027-${d}`).tip;
  assert.deepEqual(['02-20', '02-22', '05-03', '05-10', '06-14', '11-05', '12-30', '12-31'].map((d) => tip(d)), ['sokrashchennyy', 'vyhodnoy', 'vyhodnoy', 'vyhodnoy', 'vyhodnoy', 'vyhodnoy', 'rabochiy', 'vyhodnoy']);
});
test('производственный календарь: части складываются в год для каждого региона', () => {
  for (const r of REGIONY) for (const nedelya of [5, 6]) {
    const k = kalendar({ region: r.id, nedelya });
    for (const kl of ['rabochie', 'vyhodnye', 'sokrashchennye']) for (const c of [k.mesyacy, k.kvartaly, k.polugodiya]) assert.equal(c.reduce((s, q) => s + q[kl], 0), k.godItog[kl], `${r.id} ${kl}`);
    for (const h of NORMY) assert.ok(Math.abs(k.mesyacy.reduce((s, q) => s + q.normy[h], 0) - k.godItog.normy[h]) < 1e-6);
  }
});
test('рабочие дни между датами, через сколько-то дней, отпуск', () => {
  assert.equal(mezhdu('2027-01-01', '2027-01-31').rabochie, 15); assert.equal(posleRabochih('2027-04-30', 1), '2027-05-04');
  const o = otpusk('2027-05-01', 14); assert.deepEqual([o.konec, o.vyhodNaRabotu, o.prazdniki.length], ['2027-05-16', '2027-05-17', 2]);
  assert.deepEqual(otdyhPodryad(kalendar()).map((q) => q.dney), [10, 3, 3, 3, 3, 3, 4, 1]);
});
test('листы календаря: ничего не вылезает за поля', () => {
  const vidy = [{ vid: 'god' }, { vid: 'albom' }, { vid: 'normy' }, { vid: 'otdyh' }, ...[1, 2, 3, 4].map((kvartal) => ({ vid: 'kvartal', kvartal })), ...Array.from({ length: 12 }, (_, i) => ({ vid: 'mesyac', mesyac: i + 1 }))];
  for (const r of REGIONY) for (const nedelya of [5, 6]) for (const v of r.id === 'rf' ? vidy : vidy.slice(0, 5)) for (const l of listyProizv({ ...v, region: r.id, nedelya, cvet: nedelya === 5 })) {
    const [W, H] = v.vid === 'albom' ? [297, 210] : [210, 297];
    for (const q of l.filter((x) => x.t)) { const w = shirina(q.t, q.size, !q.sleva || q.zhirno); const x = q.sleva ? q.x : q.x - w / 2; assert.ok(x >= 8 && x + w <= W - 8 && q.y > 8 && q.y < H - 5, `${r.id} ${v.vid}: ${q.t} ${x.toFixed(1)} ${(x + w).toFixed(1)} ${q.y}`); assert.ok(q.size >= 2.4, `${v.vid}: мелко ${q.t} ${q.size}`); }
  }
});
