// Рисунок по шагам. Части лежат снизу вверх, у каждой номер шага i.
// Этим же кодом рисуются листы А4 и показ на экране, поэтому шаги везде одинаковые.
const TON = { staroe: '#9aa0a8', novoe: '#e0254a', gotovo: '#222' };
const f = (n) => String(Math.round(n * 100) / 100);

function chast(q, vid, lw) {
  const c = (vid === 'gotovo' && q.lc) || TON[vid];
  const zaliv = (vid === 'gotovo' && q.c) || '#fff';
  if (q.blik) return `<path d="${q.d}" fill="#fff"/>`;
  if (q.s) {
    const bukvy = q.size < 12 && (vid !== 'gotovo' || !q.c) ? c : zaliv; // обводка съедает мелкие буквы, они сплошные
    return `<text x="${q.x}" y="${q.y}" font-size="${q.size}" text-anchor="middle" font-weight="700" style="fill:${bukvy}${bukvy === c ? '' : `;stroke:${c};stroke-width:${f(lw * 0.8)};paint-order:stroke;stroke-linejoin:round`}">${q.s}</text>`;
  }
  if (q.cvet) return vid === 'gotovo' && q.c ? `<path d="${q.d}" fill="${q.c}"/>` : '';
  if (q.zapl) return `<path d="${q.d}" fill="${zaliv}"/>`;
  if (q.ch) return `<path d="${q.d}" fill="${(vid === 'gotovo' && q.c) || c}"/>`;
  return `<path d="${q.d}" fill="${q.d.includes('Z') ? zaliv : 'none'}" stroke="${c}" stroke-width="${f(vid === 'novoe' ? lw * 1.35 : lw)}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
/** Готовый рисунок в цвете. Вспомогательные линии (у них есть doShaga) уже стёрты. */
export const gotovo = (chasti, lw = 1.5) => chasti.filter((q) => !q.doShaga).map((q) => chast(q, 'gotovo', lw)).join('');
/** Кадр k из shagov: прежнее серым, новое красным; дальше последнего шага — готовый рисунок. */
export const kadr = (chasti, k, shagov, lw = 1.5) => (k >= shagov ? gotovo(chasti, lw) : chasti.filter((q) => q.i <= k && !(q.doShaga <= k)).map((q) => chast(q, q.i === k ? 'novoe' : 'staroe', lw)).join(''));
