// Движок страницы «Состав почвы»: подбор слоёв, опытов, вопросов тренажёра и SVG-чертежи в верном масштабе.
import { SLOI, SOSTAV, OPYTY, VIDY_POCHV, ZHITELI, TEMY, VOPROSY, LIST_ZADANIYA } from './pochva-slova.js';

export { SLOI, SOSTAV, OPYTY, VIDY_POCHV, ZHITELI, TEMY, VOPROSY, LIST_ZADANIYA };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Перемешивание Фишера – Йетса. */
export function peremesh(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function naytiSloy(id) {
  return SLOI.find((s) => s.id === id) ?? SLOI[1];
}

export function naytiOpyt(id) {
  return OPYTY.find((o) => o.id === id) ?? OPYTY[0];
}

export function summaSostava() {
  return SOSTAV.reduce((acc, x) => acc + x.dolya, 0);
}

/** Возвращает n уникальных вопросов по теме (или изо всех тем, если тема = 'vse'). */
export function vzyatVoprosy(tema = 'vse', n = 10, rand = Math.random) {
  const pool = tema === 'vse' ? VOPROSY : VOPROSY.filter((q) => q.tema === tema);
  return peremesh(pool, rand).slice(0, Math.min(Math.max(1, n), pool.length));
}

/** Возвращает три перемешанных варианта ответа для вопроса тренажёра. */
export function variantyVoprosa(q, rand = Math.random) {
  const opts = [
    { t: esc(q.verno), verno: true, h: '' },
    { t: esc(q.nev[0]), verno: false, h: q.podskazka },
    { t: esc(q.nev[1]), verno: false, h: q.podskazka },
  ];
  return peremesh(opts, rand);
}

/**
 * Координаты слоёв разреза почвы в viewBox 0 0 600 350.
 * Стенка ямы: x от 24 до 344 (ширина 320), y от 54 до 332.
 * Справа (x от 368 до 590) – ровные выноски с линиями, ни одна подпись не лежит на линии.
 */
export const RAZREZ_GEOM = [
  { id: 'a0', y1: 54, y2: 78 },
  { id: 'a1', y1: 78, y2: 146 },
  { id: 'a2', y1: 146, y2: 204 },
  { id: 'b', y1: 204, y2: 268 },
  { id: 'c', y1: 268, y2: 332 },
];

/** Интерактивный SVG-разрез почвенной ямы (слои, корни, червь, крот, камешки). */
export function svgRazrez(aktivnyy = 'a1', { dlyaPechati = false } = {}) {
  const x1 = 24;
  const w = 320;
  const x2 = x1 + w;
  const sloiSvg = RAZREZ_GEOM.map((g) => {
    const s = naytiSloy(g.id);
    const h = g.y2 - g.y1;
    const isAct = !dlyaPechati && g.id === aktivnyy;
    const stroke = isAct ? '#b30062' : '#3a2d24';
    const sw = isAct ? 3 : 1;
    const fill = dlyaPechati ? (g.id === 'a1' ? '#e6dfd7' : g.id === 'a2' ? '#f3f1ed' : g.id === 'b' ? '#ede4dc' : g.id === 'c' ? '#e3e2df' : '#efe7dc') : s.cvet;
    const ym = (g.y1 + g.y2) / 2;
    const codeTag = dlyaPechati
      ? `<text x="36" y="${ym + 5}" font-size="14" font-weight="700" fill="#222222">${esc(s.kod)}</text>`
      : `<text x="36" y="${ym + 5}" font-size="19" font-weight="700" fill="${s.cvetTeksta}">${esc(s.kod)}</text>`;
    const callout = dlyaPechati
      ? `<line x1="${x2 + 2}" y1="${ym}" x2="366" y2="${ym}" stroke="#444444" stroke-width="1.2"/>
         <line x1="370" y1="${ym + 6}" x2="582" y2="${ym + 6}" stroke="#666666" stroke-width="1" stroke-dasharray="3 2"/>`
      : `<line x1="${x2 + 2}" y1="${ym}" x2="364" y2="${ym}" stroke="${isAct ? '#b30062' : '#555555'}" stroke-width="${isAct ? 2.4 : 1.2}"/>
         <circle cx="${x2 + 2}" cy="${ym}" r="3" fill="${isAct ? '#b30062' : '#555555'}"/>
         <text x="372" y="${ym - 1}" font-size="20" font-weight="700" fill="${isAct ? '#b30062' : '#121212'}">${esc(s.nazv)}</text>
         <text x="372" y="${ym + 18}" font-size="17" fill="#444444">${esc(s.glubina)}</text>`;
    const attr = dlyaPechati ? '' : ` class="pv-sloy" data-sloy="${s.id}" role="button" tabindex="0" aria-label="${esc(`${s.nazv} (${s.kod}), ${s.glubina}`)}" style="cursor:pointer"`;
    return `<g${attr}>
      <rect x="${x1}" y="${g.y1}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
      ${codeTag}
      ${callout}
    </g>`;
  }).join('\n');

  // Подстилка: опавшие листья и веточки
  const podstilka = `
    <ellipse cx="96" cy="64" rx="10" ry="3.5" fill="#c97a2b" transform="rotate(-10 96 64)"/>
    <ellipse cx="148" cy="68" rx="9" ry="3" fill="#b5671e" transform="rotate(12 148 68)"/>
    <ellipse cx="212" cy="63" rx="11" ry="3.5" fill="#d18b38" transform="rotate(-6 212 63)"/>
    <ellipse cx="282" cy="67" rx="10" ry="3" fill="#8f5425" transform="rotate(8 282 67)"/>
    <path d="M118 69 L136 62 M242 66 L262 61 M172 64 L188 70" stroke="#4d321c" stroke-width="2" stroke-linecap="round"/>`;

  // Трава, одуванчик и маленький кустик сверху
  const trava = `
    <path d="M24 54 H344" stroke="#2d5a27" stroke-width="3"/>
    <path d="M52 54 Q48 36 42 26 M54 54 Q56 32 62 22 M58 54 Q66 38 72 30" fill="none" stroke="#3b7a32" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M126 54 Q122 32 114 20 M128 54 Q130 28 134 18 M132 54 Q140 34 148 26" fill="none" stroke="#4b8c3b" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="134" cy="16" r="5" fill="#ffd200" stroke="#b38c00" stroke-width="1"/>
    <path d="M214 54 Q210 38 202 28 M216 54 Q218 34 224 22 M220 54 Q228 40 236 32" fill="none" stroke="#356e2d" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M286 54 Q282 34 274 22 M288 54 Q290 28 296 18 M292 54 Q300 36 308 26" fill="none" stroke="#4b8c3b" stroke-width="2.5" stroke-linecap="round"/>`;

  // Ветвящиеся корни (в перегнойном, вымывания и вмывания)
  const korni = `
    <g fill="none" stroke="${dlyaPechati ? '#6d4c33' : '#e6c89c'}" stroke-linecap="round">
      <path d="M128 56 C126 86 112 108 98 128 M128 56 C132 94 142 126 146 168 M134 94 C150 102 162 114 170 132" stroke-width="2.6"/>
      <path d="M116 98 C102 104 92 106 84 112 M140 124 C152 132 164 134 176 140 M146 168 C142 184 136 196 130 218 M146 168 C154 186 160 206 164 228" stroke-width="1.6"/>
      <path d="M288 56 C286 84 278 106 270 128 M288 56 C292 86 304 112 310 134 M284 96 C272 104 260 112 252 122" stroke-width="2.2"/>
    </g>`;

  // Дождевой червь (в A1)
  const cherv = `
    <g transform="translate(192,110)">
      <path d="M0 4 C10 -8 22 14 34 2 C42 -6 50 4 56 0" fill="none" stroke="#d97b7b" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M0 4 C10 -8 22 14 34 2 C42 -6 50 4 56 0" fill="none" stroke="#f0a8a8" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 5"/>
    </g>`;

  // Крот и его норка (в A1 / верх A2)
  const krot = `
    <g transform="translate(66,112)">
      <ellipse cx="22" cy="14" rx="22" ry="12" fill="#2b2623" stroke="#121212" stroke-width="1"/>
      <ellipse cx="38" cy="12" rx="7" ry="6" fill="#2b2623"/>
      <circle cx="44" cy="11" r="2.2" fill="#e89b9b"/>
      <path d="M30 22 L38 25 L35 28" fill="none" stroke="#e89b9b" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="38" cy="10" r="1" fill="#ffffff"/>
    </g>`;

  // Камешки в слое вымывания, вмывания и материнской породе
  const kamni = `
    <g fill="#9e998e" stroke="#4f4a43" stroke-width="1">
      <ellipse cx="96" cy="176" rx="10" ry="6"/>
      <ellipse cx="212" cy="184" rx="12" ry="6.5"/>
      <ellipse cx="294" cy="172" rx="8" ry="5"/>
      <ellipse cx="78" cy="236" rx="14" ry="8" fill="#827b72"/>
      <ellipse cx="242" cy="242" rx="16" ry="9" fill="#827b72"/>
      <ellipse cx="308" cy="226" rx="11" ry="7" fill="#827b72"/>
      <polygon points="48,296 76,282 104,298 94,322 52,320" fill="#635e56"/>
      <polygon points="122,292 162,280 184,306 168,324 126,320" fill="#706b63"/>
      <polygon points="200,288 238,282 262,304 244,324 198,318" fill="#635e56"/>
      <polygon points="274,294 316,284 334,310 318,326 276,322" fill="#706b63"/>
    </g>`;

  const nebo = dlyaPechati ? '#ffffff' : '#dff0fa';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 350" class="pv-svg-razrez" role="img" aria-label="Разрез почвенной ямы: пять слоёв от подстилки до материнской породы">
  <rect width="600" height="350" fill="#ffffff"/>
  <rect x="${x1}" y="6" width="${w}" height="48" fill="${nebo}" rx="3"/>
  ${sloiSvg}
  ${podstilka}
  ${trava}
  ${korni}
  ${cherv}
  ${krot}
  ${kamni}
</svg>`;
}

/** Столбчатая (ленточная) диаграмма состава почвы в верном масштабе (сумма ровно 100 %). */
export function svgDiagramma() {
  const xStart = 20;
  const totalW = 560;
  const barY = 26;
  const barH = 44;
  let curX = xStart;

  const rects = SOSTAV.map((s) => {
    const w = (s.dolya / 100) * totalW;
    const mid = curX + w / 2;
    const rect = `<rect x="${curX.toFixed(1)}" y="${barY}" width="${w.toFixed(1)}" height="${barH}" fill="${s.cvet}" stroke="#222222" stroke-width="1.2"/>`;
    // Для узкого сегмента (5 %) подпись выносим ровно над полоской с короткой линией, чтобы не налезала
    const label = s.dolya >= 15
      ? `<text x="${mid.toFixed(1)}" y="${barY + barH / 2 + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="${s.id === 'organika' ? '#ffffff' : '#121212'}">${s.dolya} %</text>`
      : `<line x1="${mid.toFixed(1)}" y1="${barY}" x2="${mid.toFixed(1)}" y2="${barY - 6}" stroke="#222222" stroke-width="1.2"/>
         <text x="${(mid - 2).toFixed(1)}" y="${barY - 10}" text-anchor="end" font-size="20" font-weight="700" fill="#121212">${s.dolya} %</text>`;
    curX += w;
    return rect + label;
  }).join('\n');

  const legend = SOSTAV.map((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = 16 + col * 304;
    const ly = 92 + row * 48;
    return `<rect x="${lx}" y="${ly}" width="16" height="16" rx="2" fill="${s.cvet}" stroke="#222222" stroke-width="1"/>
      <text x="${lx + 24}" y="${ly + 14}" font-size="17" font-weight="700" fill="#121212">${esc(s.nazv)} – ${s.dolya} %</text>
      <text x="${lx + 24}" y="${ly + 33}" font-size="16" fill="#555555">${esc(s.dop)}</text>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 190" class="pv-svg-diag" role="img" aria-label="Диаграмма состава обычной почвы по объёму: минеральные частицы 45 %, вода 25 %, воздух 25 %, перегной и живое 5 %">
  <rect width="600" height="170" fill="#ffffff"/>
  ${rects}
  ${legend}
</svg>`;
}

/**
 * Равносторонний треугольник состава твёрдой части почвы (глина / песок / ил) в верном масштабе.
 * Барицентрические координаты: p(clay, sand, silt), сумма = 100.
 */
export function svgTreugolnik() {
  const top = [260, 36]; // глина 100 %
  const left = [110, 296]; // песок 100 %
  const right = [410, 296]; // ил 100 %
  const pt = (gl, pe, il) => [
    ((gl * top[0] + pe * left[0] + il * right[0]) / 100).toFixed(1),
    ((gl * top[1] + pe * left[1] + il * right[1]) / 100).toFixed(1),
  ];
  const poly = (pts, fill, opacity = '1') =>
    `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${fill}" fill-opacity="${opacity}" stroke="#222222" stroke-width="1"/>`;

  // Упрощённые, узнаваемые зоны для 3–5 класса в точном равностороннем масштабе
  const glin = poly([pt(100, 0, 0), pt(45, 55, 0), pt(45, 0, 55)], '#c89b7b');
  const sug = poly([pt(45, 55, 0), pt(20, 80, 0), pt(20, 20, 60), pt(0, 20, 80), pt(0, 0, 100), pt(45, 0, 55)], '#e5cca8');
  const supes = poly([pt(20, 80, 0), pt(10, 90, 0), pt(10, 50, 40), pt(0, 50, 50), pt(0, 20, 80), pt(20, 20, 60)], '#f1dfb9');
  const pesok = poly([pt(10, 90, 0), pt(0, 100, 0), pt(0, 50, 50), pt(10, 50, 40)], '#f7e78b');

  // Сетка с шагом 20 %
  const grid = [20, 40, 60, 80].map((v) => {
    const a1 = pt(v, 100 - v, 0);
    const a2 = pt(v, 0, 100 - v);
    const b1 = pt(0, v, 100 - v);
    const b2 = pt(100 - v, v, 0);
    return `<line x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}" stroke="#555555" stroke-width="0.6" stroke-dasharray="3 3" opacity="0.55"/>
            <line x1="${b1[0]}" y1="${b1[1]}" x2="${b2[0]}" y2="${b2[1]}" stroke="#555555" stroke-width="0.6" stroke-dasharray="3 3" opacity="0.55"/>`;
  }).join('\n');

  const lbl = (p, t, size = 12, color = '#121212') =>
    `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${color}">${esc(t)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 340" class="pv-svg-tri" role="img" aria-label="Треугольник состава почвы: глина, песок и ил">
  <rect width="520" height="340" fill="#ffffff"/>
  ${glin}
  ${sug}
  ${supes}
  ${pesok}
  ${grid}
  <polygon points="${top.join(',')} ${left.join(',')} ${right.join(',')}" fill="none" stroke="#121212" stroke-width="2.2"/>
  ${lbl(pt(64, 18, 18), 'Глинистая', 12.5)}
  ${lbl(pt(24, 24, 52), 'Суглинок', 12.5)}
  ${lbl(pt(10, 48, 42), 'Супесь', 11)}
  ${lbl(pt(3, 82, 15), 'Песчаная', 11)}
  <text x="${top[0]}" y="22" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6b3e26">Глина 100 %</text>
  <text x="${left[0] - 8}" y="${left[1] + 22}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#9a7b00">Песок 100 %</text>
  <text x="${right[0] + 8}" y="${right[1] + 22}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#4f4a43">Ил 100 %</text>
  <text x="152" y="160" text-anchor="end" font-size="11" fill="#444444">Глина, % ↑</text>
  <text x="260" y="328" text-anchor="middle" font-size="11" fill="#444444">← Песок, %</text>
</svg>`;
}
