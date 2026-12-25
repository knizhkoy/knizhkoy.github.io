// Лист из линий и слов → холст для PNG: рисунок «Моя семья» и герб.
const IMYA = 'PT Sans dlya lista';
const skachano = {};
/** Байты вшитого шрифта, Regular или Bold. Не скачался — в следующий раз попробуем снова. */
export const shrift = (vid) => (skachano[vid] ??= fetch(new URL(`../../fonts/PTSans-${vid}.ttf`, import.meta.url)).then((r) => { if (!r.ok) throw new Error('шрифт'); return r.arrayBuffer(); }).catch((e) => { delete skachano[vid]; throw e; }));

/** okno — какая часть листа нужна, k — точек в миллиметре, vid(q) — чем залить и обвести слово; без fon картинка прозрачная. */
export async function holst(list, { okno: [x0, y0, w, h], k, vid, fon }) {
  for (const n of new Set(list.filter((q) => q.t).map((q) => (q.sleva && !q.zhirno ? 'Regular' : 'Bold')))) document.fonts.add(await new FontFace(IMYA, await shrift(n), { weight: n === 'Bold' ? '700' : '400' }).load());
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
  const g = c.getContext('2d');
  if (fon) { g.fillStyle = fon; g.fillRect(0, 0, c.width, c.height); }
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const q of list) {
    if (q.d) {
      const [x, y, m] = q.m;
      g.setTransform((q.zerkalo ? -1 : 1) * k * m, 0, 0, k * m, k * (x - x0), k * (y - y0));
      const d = new Path2D(q.d);
      if (q.fill) { g.fillStyle = q.fill; g.fill(d); }
      if (q.stroke) { g.strokeStyle = q.stroke; g.lineWidth = q.lw / Math.abs(m); g.stroke(d); }
      continue;
    }
    const { vnutri, kray, lw } = vid(q);
    const [cos, sin] = [Math.cos, Math.sin].map((f) => k * f(((q.ug ?? 0) * Math.PI) / 180));
    g.setTransform(cos, sin, -sin, cos, k * (q.x - x0), k * (q.y - y0));
    g.textAlign = q.sleva ? 'left' : 'center';
    g.font = `${q.sleva && !q.zhirno ? 400 : 700} ${q.size}px "${IMYA}"`;
    if (kray) { g.strokeStyle = kray; g.lineWidth = lw; g.strokeText(q.t, 0, 0); }
    g.fillStyle = vnutri;
    g.fillText(q.t, 0, 0);
  }
  return c;
}
