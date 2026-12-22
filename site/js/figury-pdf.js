// Фигуры { d, x, y, k, a, fill, stroke, lw, dash } и { klip, vnutri } из engine/nadpis.js и engine/cvetok.js — на новую страницу PDF. Размеры в мм, ось y вниз.
const MM = 72 / 25.4;

export function naList(L, doc, { W, H, chto }) {
  const page = doc.addPage([W * MM, H * MM]);
  page.pushOperators(L.setLineJoin(L.LineJoinStyle.Round));
  const cvet = (c) => L.rgb(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
  const put = ({ d, x = 0, y = 0, k = 1, a, fill, stroke, lw, dash }) => page.drawSvgPath(d, { x: x * MM, y: (H - y) * MM, scale: k * MM, ...(a && { rotate: L.degrees(-a) }), ...(fill && { color: cvet(fill) }), ...(stroke && { borderColor: cvet(stroke), borderWidth: lw / k, borderLineCap: L.LineCapStyle.Round, ...(dash && { borderDashArray: dash }) }) });
  /** Контур как граница: в нём только M, l и Z. */
  const kraj = ({ d, x, y, k }) => {
    const ops = [];
    let [px, py] = [0, 0];
    for (const [, c, s] of d.matchAll(/([MlZ])([^MlZ]*)/g)) {
      if (c === 'Z') { ops.push(L.closePath()); continue; }
      const [u, v] = s.match(/-?\d*\.?\d+/g).map(Number);
      [px, py] = c === 'M' ? [u, v] : [px + u, py + v];
      ops.push((c === 'M' ? L.moveTo : L.lineTo)((x + px * k) * MM, (H - y - py * k) * MM));
    }
    return ops;
  };
  for (const q of chto) {
    if (!q.klip) { put(q); continue; }
    page.pushOperators(L.pushGraphicsState(), ...kraj(q.klip), L.clip(), L.endPath());
    (q.vnutri ?? [q]).forEach(put);
    page.pushOperators(L.popGraphicsState());
  }
}
