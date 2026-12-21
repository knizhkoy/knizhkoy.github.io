// Мандалы кодом: лепестки и узоры по кругу, рисуются снаружи внутрь. Пишет scripts/risunki/raskraski/mandala-*.svg.
// Запуск: node scripts/make-mandaly.mjs, потом node scripts/make-raskraski-a4.mjs mandala-… (список — в MANDALY).
import { writeFileSync } from 'node:fs';

const C = 1000; // центр и половина ширины рисунка
const f = (v) => Number(v.toFixed(1));
/** Фигуры стоят «на луче»: r0 — ближний к центру край, r1 — дальний, w — половина ширины. */
const SHAPE = {
  lepestok: (r0, r1, w) => { const h = r1 - r0; return `M0 ${-r0}C${f(w * 1.2)} ${f(-r0 - h * 0.25)} ${f(w * 1.25)} ${-r1} 0 ${-r1}C${f(-w * 1.25)} ${-r1} ${f(-w * 1.2)} ${f(-r0 - h * 0.25)} 0 ${-r0}Z`; },
  ostryy: (r0, r1, w) => { const h = r1 - r0; return `M0 ${-r0}C${f(w * 1.35)} ${f(-r0 - h * 0.3)} ${f(w * 0.9)} ${f(-r0 - h * 0.72)} 0 ${-r1}C${f(-w * 0.9)} ${f(-r0 - h * 0.72)} ${f(-w * 1.35)} ${f(-r0 - h * 0.3)} 0 ${-r0}Z`; },
  krug: (r0, r1, w) => { const r = Math.min(w, (r1 - r0) / 2), y = -(r0 + r1) / 2; return `M${f(-r)} ${y}a${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2 * r)} 0Z`; },
  kaplya: (r0, r1, w) => { const h = r1 - r0; return `M0 ${-r0}C${f(w * 0.35)} ${f(-r0 - h * 0.35)} ${f(w * 1.3)} ${f(-r0 - h * 0.5)} ${f(w * 0.95)} ${f(-r0 - h * 0.8)}C${f(w * 0.7)} ${f(-r1 - h * 0.03)} ${f(-w * 0.7)} ${f(-r1 - h * 0.03)} ${f(-w * 0.95)} ${f(-r0 - h * 0.8)}C${f(-w * 1.3)} ${f(-r0 - h * 0.5)} ${f(-w * 0.35)} ${f(-r0 - h * 0.35)} 0 ${-r0}Z`; },
  serdce: (r0, r1, w) => { const h = r1 - r0; return `M0 ${-r0}C${f(w * 0.5)} ${f(-r0 - h * 0.3)} ${f(w * 1.05)} ${f(-r0 - h * 0.45)} ${f(w)} ${f(-r0 - h * 0.75)}C${f(w * 0.92)} ${f(-r1 - h * 0.08)} ${f(w * 0.2)} ${f(-r1 - h * 0.05)} 0 ${f(-r0 - h * 0.78)}C${f(-w * 0.2)} ${f(-r1 - h * 0.05)} ${f(-w * 0.92)} ${f(-r1 - h * 0.08)} ${f(-w)} ${f(-r0 - h * 0.75)}C${f(-w * 1.05)} ${f(-r0 - h * 0.45)} ${f(-w * 0.5)} ${f(-r0 - h * 0.3)} 0 ${-r0}Z`; },
  arka: (r0, r1, w) => `M${f(-w)} ${-r0}C${f(-w)} ${f(-r1 * 1.0)} ${f(w)} ${f(-r1 * 1.0)} ${f(w)} ${-r0}Z`,
  zubec: (r0, r1, w) => `M${f(-w)} ${-r0}L0 ${-r1}L${f(w)} ${-r0}Z`,
};
/** Кольцо фигур. n — сколько, sdvig — повернуть на полшага, vnutri — сколько уменьшенных копий внутри, bus — кружок в середине, zhil — жилки. */
function ring({ shape, n, r0, r1, k = 0.96, sdvig = 0, vnutri = 0, bus = 0, zhil = 0 }) {
  // Фигуры одного кольца не заходят друг на друга: ширина — по самому тесному месту
  const at = { arka: r0, zubec: r0, krug: (r0 + r1) / 2, kaplya: r0 + (r1 - r0) * 0.6, serdce: r0 + (r1 - r0) * 0.6 }[shape] ?? r0 + (r1 - r0) * (shape === 'ostryy' ? 0.42 : 0.55);
  const w = Math.sin(Math.PI / n) * at * k;
  let one = `<path d="${SHAPE[shape](r0, r1, w)}"/>`;
  for (let i = 1; i <= vnutri; i++) { const q = 1 - i / (vnutri + 1.25); const h = r1 - r0; const a = shape === 'arka' || shape === 'zubec' ? 0 : ((1 - q) * h) / 2; one += `<path d="${SHAPE[shape](f(r0 + a), f(r0 + a + h * q), w * q)}"/>`; }
  if (zhil) { const h = r1 - r0; one += `<path fill="none" d="M0 ${-r0}V${f(-r0 - h * 0.78)}${Array.from({ length: zhil }, (_, i) => { const y = -r0 - h * (0.25 + (0.42 * i) / zhil); return `M0 ${f(y)}L${f(w * 0.42)} ${f(y - h * 0.13)}M0 ${f(y)}L${f(-w * 0.42)} ${f(y - h * 0.13)}`; }).join('')}"/>`; }
  if (bus) one += `<circle cy="${f(-(r0 + (r1 - r0) * (shape === 'arka' || shape === 'zubec' ? 0.34 : 0.56)))}" r="${bus}"/>`;
  return Array.from({ length: n }, (_, i) => `<g transform="rotate(${f(((i + (sdvig ? 0.5 : 0)) * 360) / n)})">${one}</g>`).join('');
}
const krug = (r) => `<circle r="${r}"/>`;
/** Что внутри, рисуем последним. Кольца перечислены от края к центру; число — просто круг такого радиуса. */
const L = (shape, n, r0, r1, extra = {}) => ({ shape, n, r0, r1, ...extra });
export const MANDALY = {
  romashka: ['Ромашка', 13, [L('lepestok', 8, 330, 960, { sdvig: 1 }), L('lepestok', 8, 300, 860), 420, L('krug', 8, 290, 400), 270]],
  solnce: ['Солнце', 13, [L('zubec', 12, 640, 965), 690, L('krug', 12, 520, 670), 500, L('lepestok', 6, 120, 480), 170]],
  serdechki: ['Сердечки', 13, [L('lepestok', 8, 420, 965, { sdvig: 1 }), L('serdce', 8, 380, 850), 440, L('krug', 8, 290, 420), 260, L('serdce', 5, 40, 230)]],
  snezhnaya: ['Снежинка', 13, [L('krug', 6, 690, 965, { sdvig: 1, bus: 60 }), L('ostryy', 6, 250, 965, { vnutri: 1 }), L('lepestok', 6, 200, 700, { sdvig: 1 }), 300, L('ostryy', 6, 30, 280)]],
  cvetok: ['Большой цветок', 11, [L('ostryy', 16, 560, 965, { sdvig: 1 }), L('lepestok', 16, 520, 880, { bus: 26 }), 610, L('krug', 20, 520, 600), 510, L('kaplya', 10, 190, 500, { vnutri: 1 }), 230, L('lepestok', 8, 60, 215), 80]],
  pavlin: ['Павлиньи перья', 11, [L('kaplya', 14, 520, 965, { sdvig: 1, vnutri: 2 }), L('kaplya', 14, 400, 800, { vnutri: 2 }), 500, L('zubec', 20, 400, 490), 400, L('lepestok', 10, 150, 390, { bus: 24 }), 190, L('serdce', 6, 30, 170)]],
  kruzhevo: ['Кружево', 11, [L('arka', 16, 800, 990, { vnutri: 1 }), 820, L('krug', 24, 710, 810), 700, L('lepestok', 12, 380, 690, { vnutri: 1, bus: 20 }), 450, L('zubec', 24, 370, 440), 370, L('ostryy', 8, 100, 360, { zhil: 2 }), 130, 60]],
  zvezda: ['Звезда', 11, [L('lepestok', 8, 600, 965, { sdvig: 1, vnutri: 1 }), L('ostryy', 8, 300, 965, { vnutri: 2 }), 520, L('krug', 16, 420, 510), 410, L('ostryy', 8, 120, 400, { sdvig: 1 }), L('ostryy', 8, 80, 330), 140, L('krug', 8, 70, 130), 62]],
  listya: ['Листья', 9, [L('ostryy', 18, 620, 970, { sdvig: 1, zhil: 3 }), L('ostryy', 18, 560, 880, { zhil: 3 }), 650, L('krug', 28, 575, 645), 570, L('arka', 14, 440, 560, { vnutri: 1 }), 445, L('lepestok', 12, 220, 435, { zhil: 2 }), 260, L('zubec', 16, 200, 255), 200, L('kaplya', 8, 40, 190, { vnutri: 1 }), 50]],
  vostochnaya: ['Восточный узор', 9, [L('arka', 20, 850, 985, { bus: 18 }), 865, L('serdce', 16, 660, 860, { vnutri: 1 }), 690, L('krug', 32, 625, 685), 620, L('kaplya', 16, 400, 610, { vnutri: 2 }), L('ostryy', 16, 380, 540, { sdvig: 1 }), 430, L('zubec', 24, 360, 425), 360, L('lepestok', 12, 170, 350, { vnutri: 1, bus: 12 }), 205, L('krug', 12, 145, 200), 140, L('lepestok', 6, 25, 130)]],
  georgin: ['Георгин', 9, [L('lepestok', 20, 700, 970, { sdvig: 1, vnutri: 1 }), L('lepestok', 20, 580, 860, { vnutri: 1 }), L('lepestok', 16, 450, 720, { sdvig: 1, zhil: 2 }), L('lepestok', 16, 340, 580, { vnutri: 1 }), L('lepestok', 12, 230, 440, { sdvig: 1 }), L('lepestok', 12, 150, 320), 200, L('krug', 12, 130, 195), 125, L('ostryy', 8, 15, 120)]],
  vitrazh: ['Витраж', 9, [L('krug', 24, 860, 975, { bus: 22 }), 875, L('ostryy', 12, 420, 870, { sdvig: 1, vnutri: 2 }), L('lepestok', 12, 400, 780, { vnutri: 2 }), 560, L('arka', 24, 470, 550), 472, L('serdce', 12, 270, 462, { vnutri: 1 }), 300, L('krug', 18, 235, 295), 230, L('kaplya', 9, 50, 220, { vnutri: 1 }), 65]],
};
for (const [id, [, line, rings]] of Object.entries(MANDALY)) {
  const inner = rings.map((r) => (typeof r === 'number' ? krug(r) : ring(r))).join('');
  // По углам листа — цветки, чтобы лист не был пустым сверху и снизу
  const corner = ring(L('lepestok', 6, 40, 190)) + krug(52);
  const H = 2700;
  const corners = [[215, 215], [1785, 215], [215, H - 215], [1785, H - 215]].map(([x, y]) => `<g transform="translate(${x} ${y})">${corner}</g>`).join('');
  writeFileSync(`scripts/risunki/raskraski/mandala-${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 ${H}"><g fill="#fff" stroke="#111" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round">${corners}<g transform="translate(${C} ${H / 2})">${inner}</g></g></svg>`);
}
console.log('мандал:', Object.keys(MANDALY).length);
