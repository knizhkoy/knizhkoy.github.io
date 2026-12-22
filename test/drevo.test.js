import test from 'node:test';
import assert from 'node:assert/strict';
import { drevo, eshche, KTO, sostav, STILI, vSvg } from '../site/js/engine/drevo.js';

const lyudi = (bolshe, dop = [], dannye = {}) => [...sostav(bolshe), ...dop.map((k, i) => eshche(k, `${k}-${i}`))].map((q) => ({ ...q, podpis: KTO.ru[q.kto], ...dannye }));
const DLINNO = { imya: 'Преображенская Александра Константиновна (Белозёрская)', gody: '1931–2015' };
const NABORY = [[], ['sestra'], ['brat', 'sestra'], ['brat', 'brat', 'sestra', 'otchim'], ['otchim', 'machekha'], ['brat', 'brat', 'sestra', 'sestra', 'sestra']];

/** Заходят ли рамки друг на друга: кружок со своей подписью против чужих. */
function naezd(a, b) {
  const kvadraty = (q) => [q.pole, ...(q.r ? [[q.x - q.r, q.y - q.r, 2 * q.r, 2 * q.r]] : [])];
  const oba = ([x, y, w, h], [u, v, s, t]) => x < u + s - 0.01 && u < x + w - 0.01 && y < v + t - 0.01 && v < y + h - 0.01;
  return kvadraty(a).some((p) => kvadraty(b).some((q) => oba(p, q)));
}

test('семейное древо: рамки не налезают друг на друга и не выходят за лист', () => {
  for (const bolshe of [false, true]) for (const dop of NABORY) for (const foto of [true, false]) for (const dannye of [{}, DLINNO]) {
    const o = `${bolshe ? 15 : 7} + ${dop.join(', ') || 'никого'}, ${foto ? 'фото' : 'имена'}, ${dannye.imya ? 'длинные имена' : 'пусто'}`;
    const { ramki } = drevo({ lyudi: lyudi(bolshe, dop, dannye), foto });
    assert.equal(ramki.length, (bolshe ? 15 : 7) + dop.length, o);
    ramki.forEach((a, i) => {
      const [x, y, w, h] = a.pole;
      assert.ok(x >= 4 && x + w <= 206 && y >= 18 && y + h <= 286, `${o}: ${a.id} вышла за лист (${a.pole.map(Math.round)})`);
      ramki.slice(i + 1).forEach((b) => assert.ok(!naezd(a, b), `${o}: ${a.id} налезла на ${b.id}`));
    });
  }
});

test('семейное древо: подпись не шире своей рамки, имя разбито на строки', () => {
  const { chto, ramki } = drevo({ lyudi: lyudi(true, ['brat', 'sestra'], DLINNO) });
  for (const q of chto.filter((x) => x.t && x.t !== 'Семейное древо')) {
    const r = ramki.find((a) => q.x === a.x && q.y > a.pole[1] && q.y < a.pole[1] + a.pole[3]);
    assert.ok(r, `«${q.t}» не в рамке`);
    assert.ok(q.t.length * q.size * (q.bold ? 0.56 : 0.5) <= r.pole[2], `«${q.t}» шире рамки`);
  }
});

test('семейное древо: любого можно убрать, остальные остаются на листе', () => {
  for (const bolshe of [false, true]) for (const { id } of sostav(bolshe)) for (const stil of Object.keys(STILI)) {
    const { chto, ramki } = drevo({ lyudi: lyudi(bolshe).filter((q) => q.id !== id), stil });
    assert.equal(ramki.length, (bolshe ? 15 : 7) - 1);
    assert.ok(!/NaN|undefined|Infinity/.test(vSvg(chto)), `без ${id}, ${stil}: в рисунке пустые числа`);
  }
  const { chto, ramki } = drevo({ lyudi: [] });
  assert.equal(ramki.length, 0);
  assert.ok(!/NaN|undefined|Infinity/.test(vSvg(chto)));
});

test('семейное древо: имя с кавычками и угловыми скобками не ломает рисунок', () => {
  const { chto } = drevo({ lyudi: [{ id: 'ya', kto: 'ya', pok: 0, podpis: 'Я', imya: '<b>"Ваня" & Ко' }] });
  assert.ok(vSvg(chto).includes('&lt;b>'));
  assert.ok(!vSvg(chto).includes('<b>'));
});
