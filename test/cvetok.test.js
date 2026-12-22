import test from 'node:test';
import assert from 'node:assert/strict';
import { CVETA, figury, FORMY, razlozhit, sobrannyy, venchik, VIDY } from '../site/js/engine/cvetok.js';
import { vSvg } from '../site/js/engine/nadpis.js';

test('цветок: лепестки по кругу, одинаковые, до самого края и не дальше', () => {
  for (const forma of Object.keys(FORMY)) for (let n = 4; n <= 16; n++) {
    const p = venchik({ n, forma, R: 50 });
    assert.equal(p.length, n);
    for (const l of p) {
      const dalshe = Math.max(...l.map(([x, y]) => Math.hypot(x, y)));
      assert.ok(dalshe > 47 && dalshe < 51.5, `${forma}, ${n}: лепесток до ${dalshe}`);
    }
    // Первый лепесток смотрит вверх и не перекошен
    const [min, max] = [Math.min(...p[0].map(([x]) => x)), Math.max(...p[0].map(([x]) => x))];
    assert.ok(Math.abs(min + max) < 0.01, `${forma}, ${n}: перекос`);
  }
});

test('цветок: всё помещается на лист, ничего не налезает, наборы слоёв полные', () => {
  for (const forma of ['kruglye', 'ostrye']) for (const n of [5, 8]) for (const sloyov of [1, 2, 3, 4]) for (const D of [30, 40, 50, 60, 80, 100, 120, 150, 190]) {
    const gde = `${forma}, ${n}, слоёв ${sloyov}, ${D} мм`;
    const { listy, shtuk } = razlozhit({ n, forma, D, sloyov });
    const vse = listy.flatMap((l) => l.cvetki);
    assert.equal(vse.length, sloyov === 1 ? shtuk : shtuk * (sloyov + 1), gde);
    assert.ok(Math.abs(Math.max(...vse.map((q) => q.r)) * 2 - D) < 0.01, `${gde}: размер не тот`);
    for (const { W, H, cvetki } of listy) {
      assert.ok(cvetki.length, `${gde}: пустой лист`);
      cvetki.forEach(({ x, y, r }, i) => {
        assert.ok(x - r >= 8.9 && y - r >= 8.9 && x + r <= W - 8.9 && y + r <= H - 8.9, `${gde}: за краем`);
        for (const q of cvetki.slice(i + 1)) assert.ok(Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) >= q.r + r - 0.01, `${gde}: налезли`);
      });
    }
  }
  assert.equal(razlozhit({ D: 190 }).shtuk, 1);
  assert.ok(razlozhit({ D: 30 }).shtuk >= 40);
});

test('цветок: любой вид и цвет рисуются без пустых чисел', () => {
  for (const vid of Object.keys(VIDY)) for (const cvet of Object.keys(CVETA)) for (const sloyov of [1, 3]) {
    const { lepestki, listy } = razlozhit({ n: 6, forma: 'volnistye', D: 80, sloyov });
    for (const l of [listy[0], sobrannyy({ n: 6, sloyov })]) {
      const svg = vSvg(figury(l, lepestki, { vid, cvet }));
      assert.ok(svg.length > 500 && !/NaN|undefined|Infinity/.test(svg), `${vid}, ${cvet}`);
      if (vid !== 'cvet') assert.ok(!/(fill|stroke)="#(?!ffffff|222222)/.test(svg), `${vid}: есть цвет`);
    }
  }
});
