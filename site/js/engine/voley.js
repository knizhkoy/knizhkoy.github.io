// Движок страницы «Правила волейбола»: площадка SVG, переход игроков, табло с отменой, рисунки приёма и жестов судьи.
import { ZONY_INFO, PEREHOD_SHAG, SLUCHAI_MYACH, ZHESTY_SUDI, VOPROSY_TREN } from './voley-slova.js';

export { ZONY_INFO, PEREHOD_SHAG, SLUCHAI_MYACH, ZHESTY_SUDI, VOPROSY_TREN };

// Массив игроков А–Е для наглядного показа перехода (по часовой стрелке: 2 -> 1 -> 6 -> 5 -> 4 -> 3 -> 2)
export const IGROKI_BUKVY = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];
// На старте (shag = 0): зона 1 -> А, зона 2 -> Б, зона 3 -> В, зона 4 -> Г, зона 5 -> Д, зона 6 -> Е
// При переходе по часовой стрелке игрок из зоны 2 идёт в 1, из 3 в 2, из 4 в 3, из 5 в 4, из 6 в 5, из 1 в 6.
export function rasstanovka(shag = 0) {
  const s = ((shag % 6) + 6) % 6;
  const k = {};
  for (let z = 1; z <= 6; z++) {
    // На шаге s в зоне z стоит игрок, который на шаге 0 был в зоне (z + s - 1) % 6 + 1
    const src = ((z + s - 1) % 6) + 1;
    k[z] = IGROKI_BUKVY[src - 1];
  }
  return k;
}

export function ktoPodaet(shag = 0) {
  return rasstanovka(shag)[1];
}

// ---------- Табло ----------
export function celPartii(nomer) {
  return nomer === 5 ? 15 : 25;
}

export function pobeditelPartii(a, b, nomer) {
  const cel = celPartii(nomer);
  if (a >= cel && a - b >= 2) return 'A';
  if (b >= cel && b - a >= 2) return 'B';
  return null;
}

export function pobeditelMatcha(pA, pB) {
  if (pA >= 3) return 'A';
  if (pB >= 3) return 'B';
  return null;
}

export function novoeTablo(podacha = 'A') {
  return {
    a: 0,
    b: 0,
    partiiA: 0,
    partiiB: 0,
    nomer: 1,
    podacha,
    pereryvA: 0,
    pereryvB: 0,
    schetPartiy: [],
    sobytie: 'Матч начался. Партия 1 до 25 очков (разница 2).',
    istoriya: [],
    konec: false,
  };
}

function kopiya(t) {
  return {
    a: t.a,
    b: t.b,
    partiiA: t.partiiA,
    partiiB: t.partiiB,
    nomer: t.nomer,
    podacha: t.podacha,
    pereryvA: t.pereryvA,
    pereryvB: t.pereryvB,
    schetPartiy: [...t.schetPartiy],
    sobytie: t.sobytie,
    konec: t.konec,
  };
}

export function dobavitOchko(t, kto) {
  if (t.konec) return t;
  const pred = kopiya(t);
  const next = { ...kopiya(t), istoriya: [...t.istoriya, pred] };
  if (kto === 'A') next.a++;
  else next.b++;
  next.podacha = kto;

  const imya = kto === 'A' ? 'Команда А' : 'Команда Б';
  const pob = pobeditelPartii(next.a, next.b, next.nomer);
  if (pob) {
    next.schetPartiy.push(`${next.a}:${next.b}`);
    if (pob === 'A') next.partiiA++;
    else next.partiiB++;
    const matchPob = pobeditelMatcha(next.partiiA, next.partiiB);
    if (matchPob) {
      next.konec = true;
      next.sobytie = `Победа ${imya} в партии (${next.a}:${next.b}) и в матче (${next.partiiA}:${next.partiiB})!`;
    } else {
      const zavershena = next.nomer;
      next.nomer++;
      next.sobytie = `${imya} выиграла партию ${zavershena} (${next.a}:${next.b}). Начинается партия ${next.nomer} до ${celPartii(next.nomer)} очков.`;
      next.a = 0;
      next.b = 0;
      next.pereryvA = 0;
      next.pereryvB = 0;
      next.podacha = next.nomer % 2 === 1 ? 'A' : 'B';
    }
  } else if (next.nomer === 5 && Math.max(next.a, next.b) === 8 && Math.min(next.a, next.b) < 8 && (next.a === 8 && kto === 'A' || next.b === 8 && kto === 'B')) {
    next.sobytie = `Очко ${imya} (${next.a}:${next.b}). В пятой партии при 8 очках команды меняются сторонами.`;
  } else if (next.a >= celPartii(next.nomer) - 1 && next.a === next.b) {
    next.sobytie = `Равный счёт ${next.a}:${next.b}. Игра идёт до разницы в 2 очка.`;
  } else {
    next.sobytie = `Очко: ${imya}. Подаёт ${imya}.`;
  }
  return next;
}

export function vzatPereryv(t, kto) {
  if (t.konec) return t;
  const key = kto === 'A' ? 'pereryvA' : 'pereryvB';
  if (t[key] >= 2) {
    return { ...t, sobytie: `У ${kto === 'A' ? 'команды А' : 'команды Б'} уже израсходованы оба перерыва в этой партии.` };
  }
  const pred = kopiya(t);
  const next = { ...kopiya(t), istoriya: [...t.istoriya, pred] };
  next[key]++;
  next.sobytie = `Перерыв 30 секунд для ${kto === 'A' ? 'команды А' : 'команды Б'} (осталось ${2 - next[key]}).`;
  return next;
}

export function otmenit(t) {
  if (!t.istoriya.length) return t;
  const ist = t.istoriya.slice(0, -1);
  const pred = t.istoriya[t.istoriya.length - 1];
  return { ...kopiya(pred), istoriya: ist, sobytie: 'Последнее действие отменено.' };
}

// ---------- SVG: интерактивная площадка 18 × 9 м ----------
// Координаты: viewBox 0 0 600 340. Площадка: x от 50 до 550 (длина 18 м -> ~27.78 px/м), y от 55 до 305 (ширина 9 м -> ~27.78 px/м).
export function risovatPloshchadku({ rezhim = 'zony', shag = 0, vybrano = 'z1' } = {}) {
  const X0 = 50, Y0 = 55, W = 500, H = 250; // 18 м × 9 м (масштаб ~27.78 px/м)
  const mid = X0 + W / 2; // 300
  const atk = W / 6; // 3 м = 83.33 px
  const r = rasstanovka(shag);
  const is = (id) => (vybrano === id ? ' vl-akt' : '');

  // Координаты центров зон на ЛЕВОЙ половине (команда А, сетка справа)
  // Смотря со стороны команды А на сетку: слева зона 4 (верх у сетки?):
  // В стандартной схеме, если сетка справа:
  // Стоя лицом к сетке (смотришь вправо):
  //   лево = верх (y меньше) -> у сетки: z4 (верх), z3 (центр), z2 (низ); сзади: z5 (верх), z6 (центр), z1 (низ).
  const cz = {
    4: [mid - atk / 2, Y0 + H / 6],
    3: [mid - atk / 2, Y0 + H / 2],
    2: [mid - atk / 2, Y0 + (5 * H) / 6],
    5: [X0 + (W / 2 - atk) / 2, Y0 + H / 6],
    6: [X0 + (W / 2 - atk) / 2, Y0 + H / 2],
    1: [X0 + (W / 2 - atk) / 2, Y0 + (5 * H) / 6],
  };

  // Стрелки перехода по часовой стрелке: 2 -> 1 -> 6 -> 5 -> 4 -> 3 -> 2
  const pary = [[2, 1], [1, 6], [6, 5], [5, 4], [4, 3], [3, 2]];
  const strelkiSvg = rezhim === 'perehod'
    ? pary.map(([a, b]) => {
      const [x1, y1] = cz[a];
      const [x2, y2] = cz[b];
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const pad = 20;
      const sx = x1 + (dx / len) * pad, sy = y1 + (dy / len) * pad;
      const ex = x2 - (dx / len) * pad, ey = y2 - (dy / len) * pad;
      return `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#b30062" stroke-width="2.5" marker-end="url(#vl-arr)"/>`;
    }).join('')
    : '';

  // Зоны (кликабельные прямоугольники на левой половине)
  const zRects = [
    { id: 'z4', x: mid - atk, y: Y0, w: atk, h: H / 3 },
    { id: 'z3', x: mid - atk, y: Y0 + H / 3, w: atk, h: H / 3 },
    { id: 'z2', x: mid - atk, y: Y0 + (2 * H) / 3, w: atk, h: H / 3 },
    { id: 'z5', x: X0, y: Y0, w: W / 2 - atk, h: H / 3 },
    { id: 'z6', x: X0, y: Y0 + H / 3, w: W / 2 - atk, h: H / 3 },
    { id: 'z1', x: X0, y: Y0 + (2 * H) / 3, w: W / 2 - atk, h: H / 3 },
  ];

  const leftZones = zRects.map((z) => {
    const num = Number(z.id[1]);
    const [cx, cy] = cz[num];
    const fill = num === 2 || num === 3 || num === 4 ? '#fff3c9' : '#e8f1fb';
    const label = rezhim === 'perehod'
      ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="15" fill="${num === 1 ? '#b30062' : '#121212'}"/><text x="${cx.toFixed(1)}" y="${(cy + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${r[num]}</text><text x="${(cx + 22).toFixed(1)}" y="${(cy - 10).toFixed(1)}" text-anchor="middle" font-size="10" fill="#555">${num}</text>`
      : `<text x="${cx.toFixed(1)}" y="${(cy + 7).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="700" fill="#121212">${num}</text>${num === 1 ? `<text x="${cx.toFixed(1)}" y="${(cy + 23).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#b30062">подача</text>` : ''}`;
    return `<g class="vl-zona${is(z.id)}" data-z="${z.id}" role="button" tabindex="0" aria-label="${ZONY_INFO[z.id].nazv}">`
      + `<rect x="${z.x.toFixed(1)}" y="${z.y.toFixed(1)}" width="${z.w.toFixed(1)}" height="${z.h.toFixed(1)}" fill="${fill}" stroke="#7f9bb8" stroke-width="1" stroke-dasharray="4 3"/>`
      + label + `</g>`;
  }).join('');

  // Правая половина — передняя и задняя зоны (тоже кликабельны)
  const rightZones = `<g class="vl-zona${is('pered')}" data-z="pered" role="button" tabindex="0" aria-label="Передняя зона">`
    + `<rect x="${mid}" y="${Y0}" width="${atk.toFixed(1)}" height="${H}" fill="#fff3c9"/>`
    + `<text x="${(mid + atk / 2).toFixed(1)}" y="${Y0 + H / 2 - 4}" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Передняя</text>`
    + `<text x="${(mid + atk / 2).toFixed(1)}" y="${Y0 + H / 2 + 12}" text-anchor="middle" font-size="12" fill="#444">3 м</text></g>`
    + `<g class="vl-zona${is('zad')}" data-z="zad" role="button" tabindex="0" aria-label="Задняя зона">`
    + `<rect x="${(mid + atk).toFixed(1)}" y="${Y0}" width="${(W / 2 - atk).toFixed(1)}" height="${H}" fill="#e8f1fb"/>`
    + `<text x="${(mid + atk + (W / 2 - atk) / 2).toFixed(1)}" y="${Y0 + H / 2 - 4}" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Задняя</text>`
    + `<text x="${(mid + atk + (W / 2 - atk) / 2).toFixed(1)}" y="${Y0 + H / 2 + 12}" text-anchor="middle" font-size="12" fill="#444">6 м</text></g>`;

  // Зона подачи слева (за лицевой линией)
  const serveZone = `<g class="vl-zona${is('zona_podachi')}" data-z="zona_podachi" role="button" tabindex="0" aria-label="Зона подачи">`
    + `<rect x="14" y="${Y0}" width="36" height="${H}" fill="#fdecef" stroke="#b30062" stroke-width="1" stroke-dasharray="4 3"/>`
    + `<text x="32" y="${Y0 + H / 2}" text-anchor="middle" font-size="11" font-weight="700" fill="#b30062" transform="rotate(-90 32 ${Y0 + H / 2})">Зона подачи</text></g>`;

  // Кликабельные линии (прозрачный толстый хитбокс поверх тонкой белой/тёмной линии)
  const lHit = (id, x1, y1, x2, y2, sw = 3, color = '#121212') =>
    `<g class="vl-lin${is(id)}" data-z="${id}" role="button" tabindex="0" aria-label="${ZONY_INFO[id].nazv}">`
    + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${sw}"/>`
    + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="12"/></g>`;

  return `<svg viewBox="0 0 600 340" class="vl-svg" role="img" aria-label="Схема волейбольной площадки 18 на 9 метров">
  <defs>
    <marker id="vl-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="#b30062"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="600" height="340" fill="#f7f5ee" rx="6"/>
  ${serveZone}
  ${leftZones}
  ${rightZones}
  ${strelkiSvg}
  ${lHit('lin_bok', X0, Y0, X0 + W, Y0, 3.2)}
  ${lHit('lin_bok', X0, Y0 + H, X0 + W, Y0 + H, 3.2)}
  ${lHit('lin_lic', X0, Y0, X0, Y0 + H, 3.2)}
  ${lHit('lin_lic', X0 + W, Y0, X0 + W, Y0 + H, 3.2)}
  ${lHit('lin_ataki', (mid - atk).toFixed(1), Y0, (mid - atk).toFixed(1), Y0 + H, 2.5, '#1f5fae')}
  ${lHit('lin_ataki', (mid + atk).toFixed(1), Y0, (mid + atk).toFixed(1), Y0 + H, 2.5, '#1f5fae')}
  ${lHit('lin_centr', mid, Y0 - 12, mid, Y0 + H + 12, 4.5, '#b30062')}
  <circle cx="${mid}" cy="${Y0 - 14}" r="4.5" fill="#b30062"/>
  <circle cx="${mid}" cy="${Y0 + H + 14}" r="4.5" fill="#b30062"/>
  <text x="${mid}" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">18 м (длина площадки)</text>
  <text x="${X0 + W / 4}" y="42" text-anchor="middle" font-size="12" fill="#444">9 м</text>
  <text x="${mid + W / 4}" y="42" text-anchor="middle" font-size="12" fill="#444">9 м</text>
  <text x="${mid}" y="330" text-anchor="middle" font-size="11" fill="#b30062" font-weight="700">сетка и средняя линия</text>
  <text x="572" y="${Y0 + H / 2}" text-anchor="middle" font-size="13" font-weight="700" fill="#121212" transform="rotate(90 572 ${Y0 + H / 2})">9 м (ширина)</text>
  <line x1="${X0}" y1="28" x2="${X0 + W}" y2="28" stroke="#666" stroke-width="1"/>
  <line x1="${X0}" y1="24" x2="${X0}" y2="32" stroke="#666" stroke-width="1"/>
  <line x1="${X0 + W}" y1="24" x2="${X0 + W}" y2="32" stroke="#666" stroke-width="1"/>
</svg>`;
}

// ---------- SVG: приём снизу и верхняя передача ----------
export function risovatPriem() {
  return `<svg viewBox="0 0 420 175" class="vl-priem-svg" role="img" aria-label="Стойка приёма снизу и верхняя передача">
  <rect width="420" height="175" fill="#fffdf3" rx="6" stroke="#d8d3c4"/>
  <!-- Приём снизу -->
  <g transform="translate(20,14)">
    <text x="80" y="14" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Приём снизу</text>
    <!-- Голова -->
    <circle cx="80" cy="40" r="10" fill="#ffe27a" stroke="#121212" stroke-width="2"/>
    <!-- Туловище (наклон вперёд) -->
    <line x1="78" y1="50" x2="64" y2="90" stroke="#121212" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Ноги согнуты -->
    <line x1="64" y1="90" x2="86" y2="115" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="86" y1="115" x2="78" y2="140" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="64" y1="90" x2="54" y2="115" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="54" y1="115" x2="48" y2="140" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <!-- Прямые руки вперёд -->
    <line x1="74" y1="60" x2="122" y2="86" stroke="#1f5fae" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Мяч над предплечьями -->
    <circle cx="118" cy="70" r="11" fill="#ffd200" stroke="#121212" stroke-width="2"/>
    <path d="M108 66 Q118 72 128 66" fill="none" stroke="#121212" stroke-width="1"/>
    <line x1="20" y1="142" x2="140" y2="142" stroke="#888" stroke-width="1.5"/>
    <text x="80" y="156" text-anchor="middle" font-size="10.5" fill="#444">Руки прямые, ладонь в ладонь</text>
  </g>
  <line x1="210" y1="16" x2="210" y2="160" stroke="#d8d3c4" stroke-width="1.5"/>
  <!-- Верхняя передача -->
  <g transform="translate(230,14)">
    <text x="80" y="14" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Верхняя передача</text>
    <!-- Мяч над лбом -->
    <circle cx="88" cy="36" r="11" fill="#ffd200" stroke="#121212" stroke-width="2"/>
    <path d="M78 32 Q88 38 98 32" fill="none" stroke="#121212" stroke-width="1"/>
    <!-- Голова -->
    <circle cx="80" cy="64" r="10" fill="#ffe27a" stroke="#121212" stroke-width="2"/>
    <!-- Туловище -->
    <line x1="80" y1="74" x2="76" y2="108" stroke="#121212" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Ноги пружинят -->
    <line x1="76" y1="108" x2="94" y2="124" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="94" y1="124" x2="90" y2="140" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="76" y1="108" x2="62" y2="124" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="62" y1="124" x2="58" y2="140" stroke="#121212" stroke-width="3.2" stroke-linecap="round"/>
    <!-- Руки согнуты над лбом -->
    <polyline points="79,82 102,68 96,47" fill="none" stroke="#1f5fae" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <polyline points="79,82 62,66 78,47" fill="none" stroke="#1f5fae" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="20" y1="142" x2="140" y2="142" stroke="#888" stroke-width="1.5"/>
    <text x="80" y="156" text-anchor="middle" font-size="10.5" fill="#444">Пальцы «ковшиком» над лбом</text>
  </g>
</svg>`;
}

// ---------- SVG: 12 жестов судьи простыми фигурками ----------
export function risovatZhest(id) {
  const base = `<circle cx="40" cy="18" r="8" fill="#ffe27a" stroke="#121212" stroke-width="2"/>`
    + `<line x1="40" y1="26" x2="40" y2="56" stroke="#121212" stroke-width="3" stroke-linecap="round"/>`
    + `<line x1="40" y1="56" x2="31" y2="78" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/>`
    + `<line x1="40" y1="56" x2="49" y2="78" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/>`;
  let ruki = '';
  if (id === 'podacha') {
    ruki = `<line x1="40" y1="33" x2="64" y2="26" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/>`
      + `<path d="M58 18 Q68 24 62 34" fill="none" stroke="#b30062" stroke-width="1.6"/>`
      + `<line x1="40" y1="33" x2="28" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (id === 'komanda') {
    ruki = `<line x1="40" y1="33" x2="68" y2="33" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/>`
      + `<line x1="40" y1="33" x2="29" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (id === 'smena') {
    ruki = `<line x1="22" y1="34" x2="58" y2="34" stroke="#b30062" stroke-width="2.6" stroke-linecap="round"/>`
      + `<line x1="22" y1="42" x2="58" y2="42" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/>`
      + `<path d="M18 32 A6 6 0 0 1 18 44" fill="none" stroke="#b30062" stroke-width="1.5"/>`
      + `<path d="M62 32 A6 6 0 0 1 62 44" fill="none" stroke="#b30062" stroke-width="1.5"/>`;
  } else if (id === 'pereryv') {
    ruki = `<line x1="40" y1="33" x2="36" y2="42" stroke="#121212" stroke-width="2.2"/>`
      + `<line x1="40" y1="33" x2="44" y2="42" stroke="#121212" stroke-width="2.2"/>`
      + `<line x1="30" y1="26" x2="50" y2="26" stroke="#b30062" stroke-width="3.2" stroke-linecap="round"/>`
      + `<line x1="40" y1="26" x2="40" y2="40" stroke="#b30062" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (id === 'zamena') {
    ruki = `<circle cx="40" cy="38" r="10" fill="none" stroke="#b30062" stroke-width="2.2" stroke-dasharray="4 3"/>`
      + `<line x1="30" y1="38" x2="50" y2="38" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path d="M47 30 L51 35 L45 36" fill="#b30062"/>`;
  } else if (id === 'pole') {
    ruki = `<line x1="40" y1="33" x2="62" y2="54" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/>`
      + `<path d="M62 54 L56 54 M62 54 L62 48" stroke="#b30062" stroke-width="1.8"/>`
      + `<line x1="40" y1="33" x2="29" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (id === 'aut') {
    ruki = `<polyline points="40,33 24,33 24,18" fill="none" stroke="#b30062" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<polyline points="40,33 56,33 56,18" fill="none" stroke="#b30062" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (id === 'zahvat') {
    ruki = `<polyline points="40,33 56,42 64,26" fill="none" stroke="#b30062" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<line x1="40" y1="33" x2="28" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path d="M68 38 L68 24 M65 28 L68 23 L71 28" fill="none" stroke="#b30062" stroke-width="1.5"/>`;
  } else if (id === 'dvoynoe') {
    ruki = `<polyline points="40,33 56,28 56,12" fill="none" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`
      + `<line x1="54" y1="12" x2="52" y2="4" stroke="#b30062" stroke-width="2.2" stroke-linecap="round"/>`
      + `<line x1="58" y1="12" x2="60" y2="4" stroke="#b30062" stroke-width="2.2" stroke-linecap="round"/>`
      + `<line x1="40" y1="33" x2="28" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (id === 'chetyre') {
    ruki = `<polyline points="40,33 56,28 56,14" fill="none" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`
      + `<line x1="51" y1="14" x2="50" y2="5" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/>`
      + `<line x1="54" y1="14" x2="54" y2="4" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/>`
      + `<line x1="58" y1="14" x2="58" y2="4" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/>`
      + `<line x1="61" y1="14" x2="62" y2="6" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/>`
      + `<line x1="40" y1="33" x2="28" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (id === 'setka') {
    ruki = `<line x1="64" y1="14" x2="64" y2="74" stroke="#888" stroke-width="2" stroke-dasharray="3 2"/>`
      + `<line x1="40" y1="33" x2="63" y2="33" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/>`
      + `<line x1="40" y1="33" x2="28" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`;
  } else {
    // zastup
    ruki = `<line x1="40" y1="33" x2="60" y2="64" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/>`
      + `<line x1="18" y1="74" x2="72" y2="74" stroke="#1f5fae" stroke-width="2.5"/>`
      + `<line x1="40" y1="33" x2="28" y2="48" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 80 86" class="vl-zhest-svg" aria-hidden="true">${base}${ruki}</svg>`;
}

// ---------- Перемешивание для тренажёра и случаев ----------
export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function podgotovitVopros(q, rand = Math.random) {
  const vernyy = q.v[0];
  const varr = peremeshat(q.v, rand);
  return {
    q: q.q,
    h: q.h,
    vernyy,
    varianty: varr.map((t) => ({ t, verno: t === vernyy, h: q.h })),
  };
}
