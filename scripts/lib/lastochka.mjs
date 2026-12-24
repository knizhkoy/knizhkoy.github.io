// Блокадная ласточка: фигуры для вырезания. Летит влево, в клюве конверт. Единицы свои, размер задаёт лист.
import { figura, put, povernut, zerkalo } from './kontury.mjs';
import { klip } from './ukrasheniya.mjs';

/** '20 40, 30 20!, 50 15' → многоугольник: плавно через точки, у «!» острый угол. Последняя точка соединяется с первой. */
export const plavno = (s, n = 10) => {
  const p = s.split(',').map((q) => ({ u: q.includes('!'), xy: q.replace('!', '').trim().split(/\s+/).map(Number) }));
  const N = p.length;
  return p.flatMap((b, i) => {
    const [a, c, d] = [p[(i + N - 1) % N], p[(i + 1) % N], p[(i + 2) % N]];
    const [A, B, C, D] = [b.u ? b.xy : a.xy, b.xy, c.xy, c.u ? c.xy : d.xy];
    return Array.from({ length: n }, (_, j) => { const t = j / n; return [0, 1].map((k) => 0.5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t ** 3)); });
  });
};
export const [SINIJ, SVETLYJ, RYZHIJ, BUMAGA] = ['#2f3f66', '#fbf6ea', '#c9573c', '#fffdf4'];
const lin = (d, lw, c = '#222') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cv = (m, c) => (m === 'cvet' ? c : '#fff');
/** Пятно на теле: выходит за край и обрезается им, чтобы у края не было двойной линии. */
export const pyatna = (telo, p) => (m, lw) => klip(telo, p.map(([s, c]) => `<path d="${put(plavno(s))}" fill="${cv(m, c)}" stroke="#222" stroke-width="${lw}"/>`).join(''));
/** Линия на тёмном крыле: в цвете светлая, иначе её не видно. */
export const pero = (m) => (m === 'cvet' ? '#8fa3cf' : '#222');

/** Конверт: середина, ширина, высота, наклон. Клапан и строчки рисуем поверх. */
export const konvert = (x, y, w, h, ug, slova = '') => {
  const t = (p) => povernut(p, ug, [x, y]);
  const u = t([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]);
  const klapan = t([[x - w / 2, y - h / 2], [x, y + h * 0.1], [x + w / 2, y - h / 2]]);
  return { d: put(u), c: BUMAGA, sverhu: (m, lw) => lin(put(klapan, false), lw) + (slova ? `<text x="${x}" y="${y + h * 0.36}" transform="rotate(${ug} ${x} ${y})" style="font-size:${h * 0.2}px;font-weight:700">${slova}</text>` : '') };
};
const glaz = (x, y, r) => (m) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m === 'cvet' ? '#fff' : '#fff'}" stroke="#222" stroke-width="${r * 0.35}"/><circle cx="${x - r * 0.15}" cy="${y}" r="${r * 0.52}" fill="#222"/>`;

// 1. В полёте, крылья подняты: главная ласточка страницы
export const LETIT = {
  krylo2: '58 70, 50 44, 58 16, 82 -10!, 86 20, 92 44, 96 66',
  hvost: '118 92, 140 92, 168 90, 204 96!, 178 106, 156 112, 176 124, 194 142!, 160 132, 132 118, 112 106',
  telo: '34 77!, 40 70, 50 63, 62 62, 76 67, 98 78, 122 91, 132 104, 126 112, 106 112, 84 108, 64 101, 50 92, 42 84',
  krylo: '70 72, 88 44, 122 20, 174 6!, 154 34, 138 60, 120 84, 100 96, 82 92',
};
const letit = (slova) => figura({
  tela: [
    { d: put(plavno(LETIT.krylo2)), c: SINIJ, sverhu: (m, lw) => lin('M66 62Q64 34 78 8M80 62Q80 40 82 24', lw, pero(m)) },
    { d: put(plavno(LETIT.hvost)), c: SINIJ, sverhu: (m, lw) => lin('M128 98Q160 98 188 98M128 106Q152 116 176 131', lw, pero(m)) },
    konvert(17, 93, 42, 28, -14, slova),
    { d: put(plavno(LETIT.telo)), c: SINIJ, sverhu: pyatna(put(plavno(LETIT.telo)), [['36 79!, 50 82, 62 84, 82 92, 104 100, 134 107!, 130 126!, 90 124!, 56 112!, 34 90!', SVETLYJ], ['32 77!, 46 78, 58 82, 63 91, 60 104!, 34 90!', RYZHIJ]]) },
    { d: put(plavno('43 70!, 34 73, 22 81!, 34 82, 44 83!, 45 77')), c: '#3a3f4d', sverhu: (m, lw) => lin('M23 81Q34 78 43 77', lw, m === 'cvet' ? '#c9d0de' : '#222') },
    { d: put(plavno(LETIT.krylo)), c: SINIJ, sverhu: (m, lw) => lin('M86 84Q104 50 158 14M98 90Q120 62 148 34', lw, pero(m)) },
  ],
  detali: (m) => glaz(51, 72, 3.4)(m),
});

// 2. Сверху, симметричная: лист складывают пополам
const PRAVO = '0 -58!, 7 -52, 9 -42, 13 -33, 40 -46, 72 -40, 108 -6!, 78 -16, 50 -13, 26 -3, 14 12, 9 30, 15 52, 30 92!, 12 70, 0 54!';
const sverhu = () => {
  const p = plavno(PRAVO).slice(0, -10); // без обратного хода по оси
  return figura({
    tela: [
      konvert(0, -68, 40, 27, 0),
      { d: put([...p, ...zerkalo(p.slice(1))]), c: SINIJ, sverhu: (m, lw) => pyatna(put([...p, ...zerkalo(p.slice(1))]), [['0 -36, 8 -28, 10 -8, 8 12, 5 30, 0 46!, -5 30, -8 12, -10 -8, -8 -28', SVETLYJ], ['0 -56!, 7 -48, 9 -38, 0 -31, -9 -38, -7 -48', RYZHIJ]])(m, lw) + [1, -1].map((z) => lin(`M${14 * z} ${-26}Q${46 * z} ${-34} ${92 * z} ${-14}M${15 * z} ${-16}Q${40 * z} ${-24} ${66 * z} ${-22}M${3 * z} ${46}Q${8 * z} ${62} ${22 * z} ${80}`, lw, pero(m))).join('') },
    ],
  });
};

// 3. Простая: одно крыло, толстый хвост, крупный конверт. Вырежет и дошкольник
const PROSTAYA = {
  telo: '40 62!, 48 52, 62 46, 78 48, 98 58, 122 66, 160 62!, 146 76, 166 92!, 128 92, 106 98, 80 98, 60 90, 48 76',
  krylo: '74 62, 92 38, 122 18, 152 14!, 142 38, 128 58, 108 76, 90 80, 78 74',
};
const prostaya = () => figura({
  tela: [
    konvert(30, 79, 46, 31, -10),
    { d: put(plavno(PROSTAYA.telo)), c: SINIJ, sverhu: pyatna(put(plavno(PROSTAYA.telo)), [['42 66!, 58 70, 76 80, 100 87, 132 91!, 120 112!, 60 112!, 40 80!', SVETLYJ], ['38 62!, 54 64, 65 72, 64 86, 58 100!, 40 76!', RYZHIJ]]) },
    { d: put(plavno(PROSTAYA.krylo)), c: SINIJ, sverhu: (m, lw) => lin('M90 70Q106 44 136 26M102 70Q116 56 126 42', lw, pero(m)) },
  ],
  detali: (m) => glaz(60, 57, 3.6)(m),
});

export const LASTOCHKA = letit();
export const S_NADPISYU = letit('Жду письма');
export const SVERHU = sverhu();
export const PROSTAYA_L = prostaya();
