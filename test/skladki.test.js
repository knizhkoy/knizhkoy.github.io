import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { kartinka, kray, model, ploshchad, pryam } from '../scripts/lib/skladki.mjs';
import * as konverty from '../scripts/lib/konverty.mjs';

const vsya = (st) => st.reduce((s, q) => s + ploshchad(q.p), 0);

test('сгиб не теряет бумагу и переворачивает сторону', () => {
  const m = model(pryam(210, 297));
  m.tiho({ l: [[0, 200], [210, 200]], t: [100, 290] }, { l: [[0, 60], [60, 0]], t: [1, 1] }, { l: [[105, 0], [105, 297]], t: [200, 100], kak: 'ot' });
  assert.ok(Math.abs(vsya(m.st) - 210 * 297) < 0.01, String(vsya(m.st)));
  assert.ok(m.st.some((q) => q.lic) && m.st.some((q) => !q.lic));
});
test('сгиб мимо бумаги — ошибка, а не пустой шаг', () => assert.throws(() => model(pryam(100, 100)).tiho({ l: [[0, 200], [9, 200]], t: [5, 300] })));

// Размер в подписи «Готово: 21 на 13 сантиметров» должен совпасть с тем, что вышло из сгибов
for (const [name, mod] of Object.entries(konverty).filter(([, q]) => typeof q === 'function' && q.length === 0)) test(`${name}: размер готового такой, как написано, каждая картинка рисуется`, () => {
  const { shagi } = mod(); const [, a, b] = shagi.at(-1).tekst.match(/(\d+) на (\d+) сантиметров/);
  const [x1, y1, x2, y2] = kray(shagi.at(-1).st);
  assert.ok(Math.abs((x2 - x1) / 10 - a) < 0.6 && Math.abs((y2 - y1) / 10 - b) < 0.6, `${name}: ${x2 - x1} × ${y2 - y1}`);
  for (const s of shagi) for (const m of ['cvet', 'chb']) { const svg = kartinka(s, { m }); assert.ok(svg.length > 100 && !/NaN|undefined|Infinity/.test(svg), `${name}: ${s.tekst}`); }
});

test('у каждого шага на странице есть своя картинка', () => {
  const est = readdirSync('site/shablony/konvert-iz-bumagi').filter((f) => /-shag-\d+\.webp$/.test(f)).length;
  const nado = Object.values(konverty).filter((q) => typeof q === 'function' && q.length === 0).reduce((s, q) => s + q().shagi.length, 0);
  assert.equal(est, nado);
});
