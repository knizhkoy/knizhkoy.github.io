// Буквы для вырезания: контуры трёх начертаний — site/js/engine/bukvy-*.js. Запуск: node scripts/make-shrifty.mjs [obzor <файл.png>]
// Округлые нарисованы здесь же толстой линией; печатные — PT Sans Bold, широкие — Unbounded Black (обе лицензии OFL лежат в site/fonts).
// Буква рисуется крупно в браузере (Edge), край снимается с точностью до сотых долей: так складываются и перекрестья линий, и дырки.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const O = (x, w) => { const c = x + w / 2; const k = w * 0.19; return `M${c} 0 C${x + k} 0 ${x} 22 ${x} 50 C${x} 78 ${x + k} 100 ${c} 100 C${x + w - k} 100 ${x + w} 78 ${x + w} 50 C${x + w} 22 ${x + w - k} 0 ${c} 0 Z`; };
/** Средние линии округлых букв: высота 100, толщина 27. Второй путь — точки и знак краткости, линия тоньше. */
const TOLSH = 27;
const KRUGLYE = {
  А: ['M0 100 L42 0 L84 100 M18 70 H66'], Б: ['M54 0 H0 V100 H30 C50 100 62 88 62 72 C62 56 50 44 30 44 H0'],
  В: ['M0 0 V100 M0 0 H28 C45 0 55 10 55 24 C55 38 45 47 28 47 M0 47 H30 C51 47 63 58 63 73 C63 89 51 100 30 100 H0'], Г: ['M0 100 V0 H54'],
  Д: ['M28 0 H76 V98 M28 0 C28 42 26 76 14 98 M0 122 V98 H90 V122'], Е: ['M54 0 H0 V100 H54 M0 50 H45'], Ё: ['M54 0 H0 V100 H54 M0 50 H45', 'M11 -21 h.01 M43 -21 h.01', 21],
  Ж: ['M52 0 V100 M0 0 L52 50 L0 100 M104 0 L52 50 L104 100'], З: ['M3 15 C10 4 19 0 30 0 C47 0 57 10 57 24 C57 38 46 47 26 47 C50 47 62 58 62 73 C62 90 49 100 30 100 C16 100 6 95 0 84'],
  И: ['M0 0 V100 L68 0 V100'], Й: ['M0 0 V100 L68 0 V100', 'M11 -17 C20 -2 48 -2 57 -17', 17], К: ['M0 0 V100 M62 0 L4 54 M22 38 L66 100'],
  Л: ['M22 0 C22 56 20 92 0 100 M22 0 H74 V100'], М: ['M0 100 V0 L43 62 L86 0 V100'], Н: ['M0 0 V100 M66 0 V100 M0 50 H66'], О: [O(0, 86)], П: ['M0 100 V0 H66 V100'],
  Р: ['M0 100 V0 H28 C49 0 61 12 61 29 C61 46 49 58 28 58 H0'], С: ['M72 19 C64 6 54 0 42 0 C16 0 0 22 0 50 C0 78 16 100 42 100 C54 100 64 94 72 81'], Т: ['M0 0 H70 M35 0 V100'],
  У: ['M0 0 L39 63 M72 0 L31 86 C26 96 18 100 6 100'], Ф: ['M47 -4 V104 M47 15 C18 15 0 29 0 49 C0 69 18 83 47 83 C76 83 94 69 94 49 C94 29 76 15 47 15 Z'], Х: ['M0 0 L70 100 M70 0 L0 100'],
  Ц: ['M0 0 V98 H82 V122 M63 0 V98'], Ч: ['M0 0 V32 C0 51 12 58 30 58 C43 58 54 54 63 48 M63 0 V100'], Ш: ['M0 0 V100 H102 V0 M51 0 V100'], Щ: ['M0 0 V98 H121 V122 M51 0 V98 M102 0 V98'],
  Ъ: ['M-6 0 H20 V100 H46 C65 100 77 89 77 73 C77 57 65 46 46 46 H20'], Ы: ['M0 0 V100 H26 C45 100 57 89 57 73 C57 57 45 46 26 46 H0 M97 0 V100'], Ь: ['M0 0 V100 H28 C47 100 59 89 59 73 C59 57 47 46 28 46 H0'],
  Э: ['M0 19 C8 6 18 0 30 0 C56 0 72 22 72 50 C72 78 56 100 30 100 C18 100 8 94 0 81 M27 50 H72'], Ю: [`M0 0 V100 M0 50 H38 ${O(38, 78)}`], Я: ['M64 100 V0 H32 C13 0 2 12 2 28 C2 44 13 56 32 56 H64 M34 56 L0 100'],
  0: [O(0, 68)], 1: ['M0 30 L34 0 V100'], 2: ['M2 28 C2 10 14 0 31 0 C48 0 59 11 59 27 C59 48 35 62 0 100 H61'], 3: ['M3 15 C10 4 19 0 30 0 C47 0 57 10 57 24 C57 38 46 47 26 47 C50 47 62 58 62 73 C62 90 49 100 30 100 C16 100 6 95 0 84'],
  4: ['M57 100 V0 L0 68 H80'], 5: ['M56 0 H11 L6 45 C14 40 21 38 30 38 C49 38 61 51 61 69 C61 88 48 100 28 100 C15 100 6 95 0 85'], 6: ['M53 0 C20 14 0 40 0 68 C0 88 14 100 32 100 C51 100 64 88 64 70 C64 53 51 41 33 41 C18 41 5 50 1 64'],
  7: ['M0 0 H60 L21 100'], 8: ['M32 0 C15 0 4 10 4 24 C4 38 15 47 32 47 C49 47 60 38 60 24 C60 10 49 0 32 0 Z M32 47 C12 47 0 58 0 73.5 C0 89 12 100 32 100 C52 100 64 89 64 73.5 C64 58 52 47 32 47 Z'], 9: ['M11 100 C44 86 64 60 64 32 C64 12 50 0 32 0 C13 0 0 12 0 30 C0 47 13 59 31 59 C46 59 59 50 63 36'],
  D: ['M0 0 V100 H26 C54 100 68 78 68 50 C68 22 54 0 26 0 Z'], F: ['M54 0 H0 V100 M0 50 H45'], G: ['M72 19 C64 6 54 0 42 0 C16 0 0 22 0 50 C0 78 16 100 42 100 C56 100 66 94 73 84 V54 H46'], I: ['M0 0 V100'], J: ['M44 0 V70 C44 90 34 100 20 100 C9 100 2 95 -2 86'],
  L: ['M0 0 V100 H54'], N: ['M0 100 V0 L68 100 V0'], Q: [`${O(0, 86)} M54 72 L88 106`], R: ['M0 100 V0 H28 C49 0 61 12 61 29 C61 46 49 58 28 58 H0 M30 58 L62 100'], S: ['M60 17 C53 6 43 0 31 0 C14 0 3 10 3 25 C3 41 16 46 32 50 C49 54 62 60 62 75 C62 91 49 100 32 100 C18 100 7 94 0 82'],
  U: ['M0 0 V62 C0 87 13 100 33 100 C53 100 66 87 66 62 V0'], V: ['M0 0 L39 100 L78 0'], W: ['M0 0 L28 100 L58 30 L88 100 L116 0'], Y: ['M0 0 L37 52 L74 0 M37 52 V100'], Z: ['M2 0 H66 L0 100 H68'],
  '-': ['M0 54 H32'], '!': ['M4 0 V58 M4 99 h.01'], '?': ['M0 25 C2 9 13 0 29 0 C46 0 57 10 57 25 C57 45 31 44 31 62 M31 99 h.01'], ',': ['M8 98 C9 110 5 117 -3 122'], '.': ['M4 99 h.01'], '+': ['M0 54 H58 M29 25 V83'], '=': ['M0 35 H56 M0 73 H56'],
};
const SERDCE = 'M50 96 C20 70 -2 52 -2 27 C-2 8 12 -2 27 -2 C38 -2 46 4 50 13 C54 4 62 -2 73 -2 C88 -2 102 8 102 27 C102 52 80 70 50 96 Z';
const ZVEZDA = (() => { const p = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; const r = i % 2 ? 26 : 56; return `${(54 + r * Math.sin(a)).toFixed(2)} ${(56 - r * Math.cos(a)).toFixed(2)}`; }); return `M${p.join('L')}Z`; })();
const ABC = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
/** Латинские буквы, которых нет среди русских: остальные такие же, см. ochistit в engine/nadpis.js. */
const LATIN = 'DFGIJLNQRSUVWYZbdfghijklmnqrstuvwz';
const ZNAKI = '0123456789-!?,.+=';

const b = await chromium.launch({ channel: 'msedge' });
const pg = await b.newPage();
const b64 = (f) => readFileSync(`site/fonts/${f}`).toString('base64');
await pg.setContent(`<style>
@font-face{font-family:U;font-weight:200 900;src:url(data:font/woff2;base64,${b64('web/unbounded-cyrillic-wght-normal.woff2')});unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
@font-face{font-family:U;font-weight:200 900;src:url(data:font/woff2;base64,${b64('web/unbounded-latin-wght-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:P;font-weight:700;src:url(data:font/ttf;base64,${b64('PTSans-Bold.ttf')})}</style>`);
await pg.evaluate(() => Promise.all([document.fonts.load('900 100px U', 'Жф5'), document.fonts.load('700 100px P', 'Жф5')]));
/** Обвести всё, что нарисовано: [[x, y], …][] в единицах, где заглавная буква высотой 100. */
const obvesti = (zadanie) => pg.evaluate(({ zadanie, tolsh }) => {
  const M = 10; // точек на единицу
  const [W, H, X0, Y0] = [2500, 1900, 300, 450];
  const c = (window.holst ??= new OffscreenCanvas(W, H));
  const g = (window.kist ??= c.getContext('2d', { willReadFrequently: true }));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  g.fillStyle = g.strokeStyle = '#000';
  if (zadanie.linii) {
    const s = (100 / (100 + tolsh)) * M;
    g.setTransform(s, 0, 0, s, X0 + (tolsh / 2) * s, Y0 + (tolsh / 2) * s);
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = tolsh;
    g.stroke(new Path2D(zadanie.linii[0]));
    if (zadanie.linii[1]) { g.lineWidth = zadanie.linii[2]; g.stroke(new Path2D(zadanie.linii[1])); }
  } else if (zadanie.put) { g.setTransform(M, 0, 0, M, X0, Y0); g.fill(new Path2D(zadanie.put)); } else {
    g.font = `${zadanie.ves} ${(100 * M) / zadanie.cap}px ${zadanie.shrift}`;
    g.fillText(zadanie.ch, X0, Y0 + 100 * M);
  }
  const px = g.getImageData(0, 0, W, H).data;
  const a = (x, y) => px[(y * W + x) * 4 + 3] - 127.5;
  // Край между точками: шагающие квадраты, место перехода — по полутонам
  const otr = new Map();
  const mezhdu = (x1, y1, x2, y2) => { const [p, q] = [a(x1, y1), a(x2, y2)]; const t = p / (p - q); return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; };
  const kl = (x, y, v) => (y * W + x) * 2 + v;
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const [p, q, r, s] = [a(x, y) > 0, a(x + 1, y) > 0, a(x + 1, y + 1) > 0, a(x, y + 1) > 0];
    const n = p * 8 + q * 4 + r * 2 + s;
    if (!n || n === 15) continue;
    const T = [kl(x, y, 0), () => mezhdu(x, y, x + 1, y)];
    const R = [kl(x + 1, y, 1), () => mezhdu(x + 1, y, x + 1, y + 1)];
    const B = [kl(x, y + 1, 0), () => mezhdu(x, y + 1, x + 1, y + 1)];
    const L = [kl(x, y, 1), () => mezhdu(x, y, x, y + 1)];
    const para = { 1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[R, T]], 5: [[L, T], [R, B]], 6: [[B, T]], 7: [[L, T]], 8: [[T, L]], 9: [[T, B]], 10: [[T, R], [B, L]], 11: [[T, R]], 12: [[R, L]], 13: [[R, B]], 14: [[B, L]] }[n];
    for (const [u, v] of para) otr.set(u[0], { p: u[1](), dalshe: v[0] });
  }
  const krugi = [];
  while (otr.size) {
    const [nach] = otr.keys();
    const krug = [];
    for (let k = nach; otr.has(k);) { const q = otr.get(k); otr.delete(k); krug.push(q.p); k = q.dalshe; }
    if (krug.length > 40) krugi.push(krug);
  }
  // Лишние точки на прямых и пологих дугах — долой: отклонение не больше 0,04 единицы
  const uprostit = (p) => {
    const dal = p.reduce((m, q, i) => (Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > Math.hypot(p[m][0] - p[0][0], p[m][1] - p[0][1]) ? i : m), 0);
    const zhat = (t) => {
      const ost = [0, t.length - 1];
      const stek = [[0, t.length - 1]];
      while (stek.length) {
        const [i, j] = stek.pop();
        const [[x1, y1], [x2, y2]] = [t[i], t[j]];
        const L = Math.hypot(x2 - x1, y2 - y1) || 1;
        let [m, d] = [0, 0.4];
        for (let k = i + 1; k < j; k++) { const e = Math.abs((x2 - x1) * (y1 - t[k][1]) - (x1 - t[k][0]) * (y2 - y1)) / L; if (e > d) [m, d] = [k, e]; }
        if (m) { ost.push(m); stek.push([i, m], [m, j]); }
      }
      return ost.sort((u, v) => u - v).map((k) => t[k]);
    };
    return [...zhat(p.slice(0, dal + 1)).slice(0, -1), ...zhat([...p.slice(dal), p[0]]).slice(0, -1)];
  };
  return krugi.map((k) => uprostit(k).map(([x, y]) => [(x + 0.5 - X0) / M, (y + 0.5 - Y0) / M]));
}, { zadanie, tolsh: TOLSH });

const vnutri = (krugi, x, y) => krugi.reduce((ok, p) => { for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) ok = !ok; return ok; }, false);
const ploshchad = (p) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + (x * v - u * y) / 2; }, 0);
/** Перемычки трафарета: сквозь каждую дырку вверх и вниз, пока не выйдем за букву. */
function peremychki(krugi) {
  const dyry = krugi.filter((p) => !vnutri(krugi.filter((q) => q !== p), p[0][0], p[0][1]) === false && krugi.some((q) => q !== p && vnutri([q], p[0][0], p[0][1])));
  return dyry.map((p) => {
    const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
    const [x, cy] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const idti = (sh) => { let y = cy; let telo = false; for (let i = 0; i < 400; i++, y += sh) { const t = vnutri(krugi, x, y); if (t) telo = true; else if (telo && !vnutri([p], x, y)) break; } return y; };
    return [x, idti(-0.5), idti(0.5)].map((n) => Math.round(n * 10) / 10);
  });
}
const cel = (n) => Math.round(n * 10) / 10;
/** Буква: [ширина, путь, перемычки, верх, низ] — левый край в нуле, верх заглавной 0, низ 100. */
function bukva(krugi) {
  const xs = krugi.flat().map((q) => q[0]);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const k = krugi.map((p) => p.map(([x, y]) => [x - x0, y]));
  const ys = k.flat().map((q) => q[1]);
  const d = k.map((p) => { let [px, py] = [cel(p[0][0]), cel(p[0][1])]; return `M${px} ${py}${p.slice(1).map(([x, y]) => { const [dx, dy] = [cel(cel(x) - px), cel(cel(y) - py)]; [px, py] = [cel(x), cel(y)]; return dx || dy ? `l${dx} ${dy}` : ''; }).join('')}Z`; }).join('');
  return [cel(x1 - x0), d.replace(/(^|[^\d])0\./g, '$1.').replace(/l(-?[\d.]+) -/g, 'l$1-'), peremychki(k), cel(Math.min(...ys)), cel(Math.max(...ys))];
}
const SHRIFTY = { kruglye: {}, pechatnye: {}, shirokie: {} };
for (const [ch, linii] of Object.entries(KRUGLYE)) SHRIFTY.kruglye[ch] = bukva(await obvesti({ linii }));
for (const [imya, o] of [['pechatnye', { shrift: 'P', ves: 700, cap: 0.7 }], ['shirokie', { shrift: 'U', ves: 900, cap: 0.75 }]]) for (const ch of ABC + ABC.toLowerCase() + LATIN + ZNAKI) SHRIFTY[imya][ch] = bukva(await obvesti({ ch, ...o }));
for (const s of Object.values(SHRIFTY)) for (const [ch, put] of [['♥', SERDCE], ['★', ZVEZDA]]) s[ch] = bukva(await obvesti({ put }));
await b.close();

for (const [k, v] of Object.entries(SHRIFTY)) {
  const js = `// Собрано scripts/make-shrifty.mjs, руками не править. Буква: [ширина, контур, перемычки трафарета [x, y1, y2], верх, низ]; высота заглавной 100.\nexport default {\n${Object.entries(v).map(([ch, q]) => `  ${JSON.stringify(ch)}: ${JSON.stringify(q)},`).join('\n')}\n};\n`;
  writeFileSync(`site/js/engine/bukvy-${k}.js`, js);
  console.log(k, Object.keys(v).length, Math.round(js.length / 1024), 'КБ');
}

if (process.argv[2] === 'obzor') {
  const e = await chromium.launch({ channel: 'msedge' });
  const p = await e.newPage({ viewport: { width: 1880, height: 900 } });
  await p.setContent(`<body style="margin:8px;background:#fff">${Object.entries(SHRIFTY).map(([, v]) => `<div style="display:flex;flex-wrap:wrap;gap:9px;margin-bottom:14px;align-items:flex-start">${Object.values(v).map(([w, d, m, y1, y2]) => `<svg width="${(w + 6) * 0.78}" height="${(y2 - y1 + 6) * 0.78}" viewBox="-3 ${y1 - 3} ${w + 6} ${y2 - y1 + 6}"><path d="${d}" fill="#ffd9a0" stroke="#111" stroke-width="1.4" fill-rule="evenodd"/>${m.map(([x, a, c]) => `<path d="M${x} ${a}V${c}" stroke="#e5007d" stroke-width="2"/>`).join('')}</svg>`).join('')}</div>`).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await e.close();
}
