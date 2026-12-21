// Ёлочные шары с узором и «наряди ёлку сам» — рисунки для раскрасок. Пишет scripts/risunki/raskraski/ng-shar-*.svg и ng-elka-pustaya.svg.
// Запуск: node scripts/make-shary.mjs, потом node scripts/make-raskraski-a4.mjs ng-shar-… Новый шар — строка в SHARY: полосы сверху вниз.
import { writeFileSync } from 'node:fs';

const [X, Y, R] = [1000, 1580, 900];
const f = (v) => Number(v.toFixed(1));
/** Полосы на шаре чуть прогнуты вниз, как на настоящем. */
const dy = (x) => 110 * (1 - ((x - X) / R) ** 2);
const arc = (y) => `M${X - R} ${y}Q${X} ${y + 220} ${X + R} ${y}`;
const star = (n, r, q) => Array.from({ length: n * 2 }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2; const k = i % 2 ? r * q : r; return `${i ? 'L' : 'M'}${f(k * Math.cos(a))} ${f(k * Math.sin(a))}`; }).join('') + 'Z';
/** Узор в полосе высотой h: рисунок с серединой в (0, 0), шаг по ширине. */
const MOTIV = {
  zvezdy: (h) => [h * 0.95, `<path d="${star(5, h * 0.4, 0.45)}"/>`],
  krugi: (h) => [h * 0.86, `<circle r="${f(h * 0.33)}"/><circle r="${f(h * 0.14)}"/>`],
  serdca: (h) => [h * 0.9, `<path d="M0 ${f(h * 0.34)}C${f(-h * 0.62)} ${f(-h * 0.05)} ${f(-h * 0.3)} ${f(-h * 0.5)} 0 ${f(-h * 0.14)}C${f(h * 0.3)} ${f(-h * 0.5)} ${f(h * 0.62)} ${f(-h * 0.05)} 0 ${f(h * 0.34)}Z"/>`],
  zigzag: (h) => [h * 0.8, `<path fill="none" d="M${f(-h * 0.4)} ${f(h * 0.3)}L0 ${f(-h * 0.3)}L${f(h * 0.4)} ${f(h * 0.3)}"/><circle cy="${f(h * 0.18)}" r="${f(h * 0.09)}"/>`],
  cvety: (h) => [h * 1.02, Array.from({ length: 6 }, (_, i) => `<ellipse cy="${f(-h * 0.25)}" rx="${f(h * 0.12)}" ry="${f(h * 0.17)}" transform="rotate(${i * 60})"/>`).join('') + `<circle r="${f(h * 0.12)}"/>`],
  snezhinki: (h) => [h * 1.02, Array.from({ length: 6 }, (_, i) => `<path fill="none" transform="rotate(${i * 60})" d="M0 0V${f(-h * 0.42)}M0 ${f(-h * 0.22)}L${f(h * 0.1)} ${f(-h * 0.32)}M0 ${f(-h * 0.22)}L${f(-h * 0.1)} ${f(-h * 0.32)}"/>`).join('')],
  elki: (h) => [h * 0.86, `<path d="M0 ${f(-h * 0.42)}L${f(h * 0.2)} ${f(-h * 0.12)}H${f(h * 0.1)}L${f(h * 0.28)} ${f(h * 0.2)}H${f(-h * 0.28)}L${f(-h * 0.1)} ${f(-h * 0.12)}H${f(-h * 0.2)}Z"/><path d="M${f(-h * 0.06)} ${f(h * 0.2)}h${f(h * 0.12)}v${f(h * 0.16)}h${f(-h * 0.12)}z"/>`],
  romby: (h) => [h * 0.62, `<path d="M0 ${f(-h * 0.36)}L${f(h * 0.26)} 0L0 ${f(h * 0.36)}L${f(-h * 0.26)} 0Z"/><path d="M0 ${f(-h * 0.14)}L${f(h * 0.1)} 0L0 ${f(h * 0.14)}L${f(-h * 0.1)} 0Z"/>`],
  pusto: () => [9999, ''],
};
// Высоты полос в сумме — 1800
export const SHARY = {
  zvezdy: ['Шар со звёздами', 15, [['pusto', 330], ['krugi', 260], ['zvezdy', 620], ['krugi', 260], ['pusto', 330]]],
  serdechki: ['Шар с сердечками', 15, [['pusto', 300], ['romby', 240], ['serdca', 620], ['romby', 240], ['pusto', 400]]],
  snezhinki: ['Шар со снежинками', 13, [['pusto', 200], ['zigzag', 240], ['krugi', 170], ['snezhinki', 560], ['krugi', 170], ['zigzag', 240], ['pusto', 220]]],
  elochki: ['Шар с ёлочками', 12, [['pusto', 180], ['romby', 220], ['cvety', 290], ['elki', 480], ['cvety', 290], ['romby', 200], ['pusto', 140]]],
};
const lenta = '<path d="M1000 420C860 200 620 180 640 330C655 450 880 440 1000 420C1120 440 1345 450 1360 330C1380 180 1140 200 1000 420Z"/><path d="M960 430L800 640L890 630L930 700L1010 450M1040 430L1200 640L1110 630L1070 700L990 450"/><circle cx="1000" cy="425" r="62"/>';
for (const [id, [, line, bands]] of Object.entries(SHARY)) {
  let y = Y - R;
  let art = '';
  for (const [m, h] of bands) {
    const [step, one] = MOTIV[m](h);
    const mid = y + h / 2;
    const n = Math.ceil(R / step);
    if (m !== 'pusto') for (let i = -n; i <= n; i++) { const x = X + i * step; if (Math.abs(x - X) <= R + step) art += `<g transform="translate(${f(x)} ${f(mid + dy(Math.max(X - R, Math.min(X + R, x))))})">${one}</g>`; }
    y += h;
    if (y < Y + R - 1) art += `<path fill="none" d="${arc(f(y))}"/>`;
  }
  const cap = '<path d="M850 700H1150V610Q1125 580 1100 610Q1075 580 1050 610Q1025 580 1000 610Q975 580 950 610Q925 580 900 610Q875 580 850 610Z"/>';
  writeFileSync(`scripts/risunki/raskraski/ng-shar-${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 2560"><defs><clipPath id="shar-${id}"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath></defs><g fill="#fff" stroke="#111" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round">${cap}<circle cx="${X}" cy="${Y}" r="${R}"/><g clip-path="url(#shar-${id})">${art}</g><circle cx="${X}" cy="${Y}" r="${R}" fill="none"/>${lenta}</g></svg>`);
}
// Пустая ёлка: наряди сам. Ярусы снизу вверх, верхний лежит поверх нижнего
const yarus = (top, bottom, w) => { const n = 5; const st = (2 * w) / n; return `M1000 ${top}C${1000 + w * 0.35} ${top + (bottom - top) * 0.5} ${1000 + w * 0.7} ${bottom - 120} ${1000 + w} ${bottom}${Array.from({ length: n }, (_, i) => `Q${f(1000 + w - st * (i + 0.5))} ${bottom + 110} ${f(1000 + w - st * (i + 1))} ${bottom}`).join('')}C${1000 - w * 0.7} ${bottom - 120} ${1000 - w * 0.35} ${top + (bottom - top) * 0.5} 1000 ${top}Z`; };
writeFileSync('scripts/risunki/raskraski/ng-elka-pustaya.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 2740"><g fill="#fff" stroke="#111" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"><path d="M880 2290H1120V2560H880Z"/><path d="M700 2500H1300L1240 2710H760Z"/><path d="${yarus(1330, 2280, 900)}"/><path d="${yarus(800, 1690, 720)}"/><path d="${yarus(300, 1120, 520)}"/><path transform="translate(1000 230)" d="${star(5, 200, 0.45)}"/></g></svg>`);
console.log('шаров:', Object.keys(SHARY).length, 'и пустая ёлка');
