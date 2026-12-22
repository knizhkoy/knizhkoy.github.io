// Открытка 105 × 148 мм из листа А4: печать с одной стороны, сложить вчетверо. Рисунки — из раскрасок или свои.
import { readFileSync } from 'node:fs';
import { P, sheet, text, rule, fit } from './listy.mjs';

const [W, H] = [105, 148.5];
/** Рисунок раскраски, вписанный в прямоугольник. */
export const risunok = (name, x, y, w, h) => readFileSync(`scripts/risunki/raskraski/${name}.svg`, 'utf8').replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">`);
const box = `<rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="5" fill="none" stroke="#222" stroke-width="1"/>`;
/** title — на обложке, art — рисунок обложки (готовый svg в её координатах; пусто — место для своего), start — начало поздравления, fon — под рисунком, cvet — заливка заголовка. */
export const otkrytka = ({ title, art, start, fon = '', cvet = '#fff', podpis = 'Открытку раскрасил(а)' }) => {
  const front = fon + box + (art ? `<text class="hollow" x="${W / 2}" y="24" font-size="${fit(title, 13, 84).toFixed(1)}" style="stroke-width:.5${cvet === '#fff' ? '' : `;fill:${cvet};paint-order:stroke`}">${title}</text>` + art : text('нарисуй здесь обложку', W / 2, H / 2, 4.6, 's'));
  const back = text(podpis, W / 2, 72, 4.6, 's') + rule(24, 81, 84) + text('книжкой.рф', W / 2, 134, 3.2, 's');
  const inLeft = box + `<rect x="14" y="14" width="${W - 28}" height="96" rx="3" fill="none" stroke="#888" stroke-width=".4" stroke-dasharray="2 1.6"/>` + text('мой рисунок', W / 2, 63, 4.6, 's') + text('Кому', 14, 128, 6, 'b l') + rule(31, 91, 129);
  const inRight = box + (start ? text(start, W / 2, 25, fit(start, 8, 80)) : '') + Array.from({ length: 7 }, (_, i) => rule(14, 91, 40 + i * 11)).join('') + text('От кого', 14, 128, 6, 'b l') + rule(38, 91, 129);
  const put = (inner, col, row, turn) => `<g transform="translate(${col * W} ${row * H})${turn ? ` rotate(180 ${W / 2} ${H / 2})` : ''}">${inner}</g>`;
  return sheet(P, put(back, 0, 1) + put(front, 1, 1) + put(inRight, 0, 0, true) + put(inLeft, 1, 0, true) + '<path class="cut" d="M105 0V297M0 148.5H210"/>', false);
};
/** Обложка для карточки на странице: правая нижняя четверть листа. */
export const oblozhka = (s) => s.replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="82 146.5 152 152">');
