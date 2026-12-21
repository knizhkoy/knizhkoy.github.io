// Вытынанка держится одним куском: внешний контур один, все остальные части пути — прорези внутри него.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const DIR = 'scripts/risunki/vytynanki/';
/** Точки контура: концы отрезков (у кривых C — третья точка). */
const points = (part) => [...part.matchAll(/([LC]?)((?:-?\d+[ -]?)+)/g)].flatMap(([, , nums]) => { const v = nums.match(/-?\d+/g).map(Number); const out = []; for (let i = 0; i + 1 < v.length; i += 2) out.push([v[i], v[i + 1]]); return out; });
const inside = (pts, [x, y]) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if (pts[i][1] > y !== pts[j][1] > y && x < ((pts[j][0] - pts[i][0]) * (y - pts[i][1])) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c; return c; };

test('вытынанки: каждая — один кусок бумаги', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.svg'));
  assert.ok(files.length >= 23, `трафаретов ${files.length}`);
  for (const f of files) {
    const parts = readFileSync(DIR + f, 'utf8').match(/ d="([^"]+)"/)[1].split('M').slice(1).map(points);
    const span = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); };
    const outer = parts.reduce((a, b) => (span(b) > span(a) ? b : a));
    for (const p of parts) {
      if (p === outer) continue;
      const share = p.filter((q) => inside(outer, q)).length / p.length;
      assert.ok(share > 0.9, `${f}: кусок вне фигуры, внутри только ${Math.round(share * 100)}% точек`);
    }
  }
});
