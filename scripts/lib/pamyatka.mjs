// Памятка «сложи по шагам»: вся схема на одном листе А4. До шести шагов — в два столбика, больше — в три.
import { P, sheet, text } from './listy.mjs';
import { kartinki } from './skladki.mjs';

const f = (n) => String(Number(n.toFixed(2)));
export const perenosy = (s, n) => s.split(' ').reduce((r, w) => { if (`${r.at(-1)} ${w}`.trim().length <= n) r[r.length - 1] = `${r.at(-1)} ${w}`.trim(); else r.push(w); return r; }, ['']);
export const pamyatka = (zag, mod, cvet) => {
  const k = kartinki(mod, { cvet }); const tri = k.length > 6; const dva = k.length <= 4;
  const [st, dx, dy, x0, y0, kegl, bukv] = tri ? [58, 64, 87, 12, 27, 4, 31] : dva ? [84, 96, 116, 15, 27, 4.3, 42] : [70, 94, 86, 18, 27, 4.3, 42]; const v = tri ? 3 : 2; const shag = kegl * 1.14;
  return sheet(P, text(zag, 105, 19, 10) + k.map(([s, t], i) => { const [x, y] = [x0 + (i % v) * dx, y0 + Math.floor(i / v) * dy]; return `<svg x="${x}" y="${y}" width="${st}" height="${st}" viewBox="0 0 100 100">${s}</svg><path d="M${x} ${y}h${st}v${st}h${-st}Z" fill="none" stroke="#222" stroke-width=".4"/><circle cx="${x + 1}" cy="${y + 1}" r="5" fill="#e0254a"/><text class="b" x="${x + 1}" y="${y + 3.200}" font-size="6.400" style="fill:#fff">${i + 1}</text>` + perenosy(t, bukv).map((r, j) => text(r, x, f(y + st + 5.500 + j * shag), kegl, 'l')).join(''); }).join(''));
};
