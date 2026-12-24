// Раскраски бумажных самолётиков. Каждая рисуется один раз в координатах крыла и бока, на лист её переносит okraska() из samoletiki.mjs.
// Крыло: x — от сгиба наружу (0…W), y — от носа к хвосту (0…L). Бок: x — от низа вверх (0…h(y)), y — от носа к хвосту.
import { cv, o, zvyozdochka } from './ukrasheniya.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
const LW = 0.8;
const fig = (d, c, m, lw = LW) => `<path d="${d}" fill="${cv(m, c)}" ${o(m === C ? 0 : lw)}/>`;
const lin = (d, c, w, m) => `<path d="${d}" fill="none" stroke="${m === C ? c : '#222'}" stroke-width="${m === C ? w : LW}" stroke-linecap="round" stroke-linejoin="round"/>`;
const krug = (x, y, r, c, m) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cv(m, c)}" ${o(m === C ? 0 : LW)}/>`;
/** Слово на крыле и на боку: с обратной стороны рисунок зеркальный, поэтому слово поворачиваем обратно. */
const naKryle = (q, x, y, inner) => `<g transform="translate(${f(x)} ${f(y)})${q.zerk ? ' scale(-1 1)' : ''}">${inner}</g>`;
const naBoku = (q, x, y, inner) => `<g transform="matrix(${q.zerk ? '0 -1 -1 0' : '0 1 -1 0'} ${f(x)} ${f(y)})">${inner}</g>`;
const slovo = (t, k, c = '#222', ank = 'middle') => `<text font-size="${k}" style="font-family:PT;font-weight:700;text-anchor:${ank};fill:${c}">${t}</text>`;
/** Высота бока в этом месте. */
const h = (q, y) => q.D0 + ((q.D - q.D0) * Math.min(y, q.L)) / q.L;
/** Где бок уже высотой не меньше n. */
const gde = (q, n) => (q.D - q.D0 < 1 ? 0 : Math.max(0, ((n - q.D0) / (q.D - q.D0)) * q.L));
const adres = (q, c) => (q.nadpis === false || q.krug.bok < q.L - 20 ? '' : naBoku(q, 3.2, q.zerk ? q.L - 8 : q.L - 8, slovo('книжкой.рф', 4.2, c, q.zerk ? 'start' : 'end')));
const glaz = (x, y, r, m) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff" ${o(0.7)}/><circle cx="${f(x)}" cy="${f(y - r * 0.15)}" r="${f(r * 0.52)}" fill="#222"/>`;
/** Глаз на крыле у носа: смотрит вперёд. */
const glazSverhu = (q, r, m) => glaz(8, q.krug.nos + r, r, m);
const ryad = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
/** Поперечная полоса крыла: от y1 до y2, наружу назад на sk. */
const poperyok = (q, y1, y2, sk, c, m) => fig(`M-1 ${f(y1)}L${f(q.W + 2)} ${f(y1 + sk)}V${f(y2 + sk)}L-1 ${f(y2)}Z`, c, m);

/** Спортивный: красные полосы и номер. */
const sport = { name: 'Спортивный', fon: '#ffffff',
  krylo: (q) => poperyok(q, q.L - 26, q.L - 10, 6, '#e5484d', q.m) + poperyok(q, q.L - 36, q.L - 30, 6, '#2f6fb5', q.m) + fig(`M${f(q.W - 9)} -5H${f(q.W + 5)}V${f(q.L + 20)}H${f(q.W - 9)}Z`, '#e5484d', q.m) + poperyok(q, -10, q.L * 0.13, 0, '#e5484d', q.m) + naKryle(q, q.krug.x, q.krug.y, krug(0, 0, q.krug.r, '#ffd23f', q.m) + `<circle r="${f(q.krug.r)}" fill="none" ${o(0.8)}/><g transform="translate(0 ${f(q.krug.r * 0.48)})">${q.m === C ? slovo('7', q.krug.r * 1.4) : `<text font-size="${f(q.krug.r * 1.4)}" style="font-family:PT;font-weight:700;text-anchor:middle;fill:#fff" stroke="#222" stroke-width=".8">7</text>`}</g>`),
  bok: (q) => { const y0 = gde(q, 9); return fig(`M5 ${f(y0)}H10V${f(q.L + 20)}H5Z`, '#e5484d', q.m) + ryad(5, (i) => krug(h(q, y0 + 20) > 15 ? 15.500 : 13, y0 + 26 + i * 13, 2.8, '#79c1ea', q.m)) + adres(q, '#2f6fb5'); } };

/** Звёздный: синий с жёлтыми звёздами. */
const zvyozdy = { name: 'Звёздный', fon: '#2f5fb3', temnyy: true,
  krylo: (q) => zvyozdochka(q.krug.x, q.krug.y, q.krug.r, '#ffd23f', q.m, LW) + [[0.3, 0.2, 4], [0.14, 0.36, 5], [0.75, 0.42, 4.5], [0.2, 0.62, 3.6], [0.86, 0.7, 5], [0.12, 0.84, 5.2], [0.55, 0.95, 4], [0.45, 0.32, 3.2], [0.85, 0.94, 3.6]].filter(([x, y, r]) => Math.hypot(x * q.W - q.krug.x, y * q.L - q.krug.y) > q.krug.r + r + 1).map(([x, y, r], i) => zvyozdochka(x * q.W, y * q.L, r, i % 2 ? '#ffd23f' : '#ffffff', q.m, LW)).join(''),
  bok: (q) => { const y0 = gde(q, 14); return ryad(Math.floor((q.L - y0 - 44) / 21) + 1, (i) => zvyozdochka(10, y0 + 14 + i * 21, 5, '#ffd23f', q.m, LW)) + adres(q, q.m === C ? '#fff' : '#222'); } };

/** Огненный: языки пламени от носа. */
const yazyki = (q, dl, n, sm) => { const w = q.W / n; let d = `M-2 -10V${f(dl * 0.7)}`; for (let i = 0; i < n; i++) { const x = i * w; const l = dl * (i % 2 ? 0.72 : 1) * (1 + 0.16 * Math.sin(i * 2.1 + sm)); d += `C${f(x)} ${f(l * 0.85)} ${f(x + w * 0.35)} ${f(l * 0.9)} ${f(x + w * 0.62)} ${f(l + 6)}C${f(x + w * 0.62)} ${f(l * 0.8)} ${f(x + w * 0.7)} ${f(l * 0.62)} ${f(x + w)} ${f(l * 0.62)}`; } return `${d}V-10Z`; };
const ogon = { name: 'Огненный', fon: '#d8352f', temnyy: true,
  krylo: (q) => fig(yazyki(q, q.L * 0.74, 5, 0), '#ff9f3b', q.m) + fig(yazyki(q, q.L * 0.54, 5, 1), '#ffd23f', q.m) + fig(yazyki(q, q.L * 0.33, 4, 2), '#fff3b0', q.m),
  bok: (q) => { const y0 = gde(q, 6); const l = (q.L - y0) * 0.7; const yaz = (k, c) => fig(`M-1 -5V${f(y0 + l * k * 0.8)}Q5 ${f(y0 + l * k * 0.8)} 7 ${f(y0 + l * k)}Q9 ${f(y0 + l * k * 0.7)} 13 ${f(y0 + l * k * 0.72)}Q17 ${f(y0 + l * k * 0.74)} 19 ${f(y0 + l * k * 0.92)}Q23 ${f(y0 + l * k * 0.6)} 70 ${f(y0 + l * k * 0.6)}V-5Z`, c, q.m); return yaz(1, '#ff9f3b') + yaz(0.72, '#ffd23f') + yaz(0.42, '#fff3b0') + adres(q, q.m === C ? '#fff' : '#222'); } };

/** Акула: зубы и глаз на боку. */
const akula = { name: 'Акула', fon: '#6f93ad',
  krylo: (q) => fig(`M${f(q.W * 0.62)} ${f(q.L + 20)}Q${f(q.W * 0.5)} ${f(q.L * 0.8)} ${f(q.W + 4)} ${f(q.L * 0.55)}V${f(q.L + 20)}Z`, '#4e7089', q.m) + [[0.2, 0.55, 3.4], [0.34, 0.68, 2.6], [0.16, 0.76, 2.4], [0.3, 0.86, 3], [0.46, 0.6, 2.2]].map(([x, y, r]) => krug(x * q.W, y * q.L, r, '#8fb0c6', q.m)).join('') + [0.3, 0.37, 0.44].map((k) => lin(`M2 ${f(k * q.L)}Q7 ${f(k * q.L + 4)} 12 ${f(k * q.L + 1)}`, '#3c5a70', 1.4, q.m)).join('') + glazSverhu(q, 4.6, q.m),
  bok: (q) => { const y0 = gde(q, 13) + 4; const z = Math.min(1.15, h(q, y0 + 40) / 20); const rot = `M${f(6 * z)} ${f(y0)}C${f(12 * z)} ${f(y0 + 10)} ${f(13 * z)} ${f(y0 + 26)} ${f(10 * z)} ${f(y0 + 46)}C${f(4 * z)} ${f(y0 + 40)} ${f(2.2 * z)} ${f(y0 + 16)} ${f(6 * z)} ${f(y0)}Z`; const zub = (x, yy, d) => `M${f(x)} ${f(yy)}l${f(d * 4.200 * z)} 3.200l${f(-d * 3.700 * z)} 3.200Z`; return fig(`M-1 -5H4V${f(q.L + 20)}H-1Z`, '#eef4f8', q.m) + `<path d="${rot}" fill="${cv(q.m, '#b3202c')}" ${o(0.9)}/>` + ryad(5, (i) => `<path d="${zub((10.200 + [0, 1.300, 1.600, 1.200, 0.200][i]) * z, y0 + 9 + i * 6.600, -1)}" fill="#fff" ${o(0.5)}/>`) + ryad(4, (i) => `<path d="${zub((3.900 + [0, -0.100, 0.500, 1.700][i]) * z, y0 + 12 + i * 6.600, 1)}" fill="#fff" ${o(0.5)}/>`) + glaz(16.500 * z, y0 + 14, 2.900 * z, q.m) + ryad(3, (i) => lin(`M${f(6)} ${f(y0 + 58 + i * 7)}Q${f(11 * z)} ${f(y0 + 62 + i * 7)} ${f(16 * z)} ${f(y0 + 58 + i * 7)}`, '#3c5a70', 1.500, q.m)) + adres(q, q.m === C ? '#24425c' : '#222'); } };

/** Тигр. */
const klin = (x1, y1, x2, y2, w, c) => `<path d="M${f(x1)} ${f(y1 - w)}Q${f((x1 + x2) / 2)} ${f((y1 + y2) / 2 - w * 0.9)} ${f(x2)} ${f(y2)}Q${f((x1 + x2) / 2)} ${f((y1 + y2) / 2 + w * 0.9)} ${f(x1)} ${f(y1 + w)}Z" fill="${c}"/>`;
const tigr = { name: 'Тигр', fon: '#ff9f3b',
  krylo: (q) => { const c = q.m === C ? '#3a2417' : '#222'; const n = Math.round(q.L / 21); return ryad(n, (i) => { const y = 14 + (i * (q.L - 14)) / n; return klin(-1, y, q.W * (0.36 + 0.1 * (i % 2)), y + 9, 3.4, c) + klin(q.W + 4, y + 12, q.W * (0.6 - 0.08 * (i % 2)), y + 9, 3.6, c); }) + `<circle cx="8" cy="${f(q.krug.nos + 5)}" r="7" fill="${cv(q.m, '#fff3df')}" ${o(q.m === C ? 0 : 0.7)}/>` + glazSverhu(q, 4.6, q.m); },
  bok: (q) => { const c = q.m === C ? '#3a2417' : '#222'; const y0 = gde(q, 13) + 3; const n = Math.max(2, Math.floor((q.L - y0 - 62) / 15)); return fig(`M-1 -5H5V${f(q.L + 20)}H-1Z`, '#fff3df', q.m) + glaz(14, y0 + 12, 3.6, q.m) + `<path d="M7 ${f(y0 + 1)}l3 -3.5l1.500 5.500Z" fill="${cv(q.m, '#e88aa0')}" ${o(0.6)}/>` + [9, 11, 13].map((x, i) => `<path d="M${x - 3.500} ${f(y0 + 8 + i)}l${f(-2 + i * 0.6)} 11" stroke="#222" stroke-width=".6" stroke-linecap="round"/>`).join('') + ryad(n, (i) => klin(h(q, y0 + 34) + 14, y0 + 34 + i * 15, 6.5, y0 + 31 + i * 15, 2.9, c)) + adres(q, q.m === C ? '#7a4a1a' : '#222'); } };

/** Попугай: ряды перьев. */
const popugay = { name: 'Попугай', fon: '#37a860',
  krylo: (q) => { const cveta = ['#e5484d', '#ff9f3b', '#ffd23f', '#6fcf7c', '#37a860', '#4aa8e8', '#2f6fb5']; const n = Math.ceil((q.L + 24) / 17); const r = 9; return Array.from({ length: n }, (_, k) => n - 1 - k).map((j) => { const y = j * 17 - 8; const sd = j % 2 ? r : 0; const kol = Math.ceil(q.W / (r * 2)) + 1; return fig(Array.from({ length: kol }, (_, i) => { const x = i * r * 2 - sd; return q.m === C ? `${i ? '' : `M${f(x)} ${f(y - 12)}V${f(y + 8)}`}Q${f(x + r)} ${f(y + 32)} ${f(x + r * 2)} ${f(y + 8)}${i === kol - 1 ? `V${f(y - 12)}Z` : ''}` : `M${f(x)} ${f(y - 4)}V${f(y + 8)}Q${f(x + r)} ${f(y + 32)} ${f(x + r * 2)} ${f(y + 8)}V${f(y - 4)}`; }).join(''), cveta[Math.min(cveta.length - 1, Math.floor((j / n) * cveta.length))], q.m) + (q.m === C ? `<path d="${Array.from({ length: kol }, (_, i) => `${i ? '' : `M${f(-sd)} ${f(y + 8)}`}q${r} 24 ${r * 2} 0`).join('')}" fill="none" stroke="#1d3a55" stroke-width=".7" opacity=".45"/>` : ''); }).join('') + glazSverhu(q, 4.6, q.m); },
  bok: (q) => { const y0 = gde(q, 13) + 2; return fig(`M-1 -5H70V${f(y0 + 34)}Q12 ${f(y0 + 44)} -1 ${f(y0 + 34)}Z`, '#e5484d', q.m) + fig(`M5 ${f(y0 - 3)}Q19 ${f(y0 - 2)} 18 ${f(y0 + 10)}Q12 ${f(y0 + 13)} 8 ${f(y0 + 7)}Q6 ${f(y0 + 12)} 3 ${f(y0 + 12)}Q1 ${f(y0 + 3)} 5 ${f(y0 - 3)}Z`, '#ffd23f', q.m) + glaz(14, y0 + 20, 3.6, q.m) + ryad(Math.max(1, Math.floor((q.L - y0 - 84) / 15)), (i) => fig(`M5 ${f(y0 + 52 + i * 15)}Q17 ${f(y0 + 46 + i * 15)} 17 ${f(y0 + 57 + i * 15)}Q17 ${f(y0 + 66 + i * 15)} 5 ${f(y0 + 62 + i * 15)}Z`, i % 2 ? '#ffd23f' : '#4aa8e8', q.m)) + adres(q, q.m === C ? '#fff' : '#222'); } };

/** Космос. */
const kosmos = { name: 'Космос', fon: '#4a3f94', temnyy: true,
  krylo: (q) => { const { x, y, r } = q.krug; return krug(x, y, r * 0.66, '#ff9f3b', q.m) + (q.m === C ? `<path d="M${f(x - r * 0.55)} ${f(y - r * 0.2)}Q${f(x)} ${f(y)} ${f(x + r * 0.6)} ${f(y - r * 0.24)}M${f(x - r * 0.6)} ${f(y + r * 0.16)}Q${f(x)} ${f(y + r * 0.36)} ${f(x + r * 0.62)} ${f(y + r * 0.12)}" fill="none" stroke="#d97a1f" stroke-width="${f(r * 0.12)}"/>` : '') + `<path d="M${f(x - r * 0.62)} ${f(y - r * 0.22)}C${f(x - r * 1.5)} ${f(y + r * 0.4)} ${f(x - r * 0.4)} ${f(y + r * 0.5)} ${f(x + r * 0.5)} ${f(y + r * 0.1)}C${f(x + r * 1.3)} ${f(y - r * 0.3)} ${f(x + r * 1.1)} ${f(y - r * 0.6)} ${f(x + r * 0.6)} ${f(y - r * 0.34)}" fill="none" stroke="${q.m === C ? '#ffe08a' : '#222'}" stroke-width="${q.m === C ? f(r * 0.13) : 0.8}" stroke-linecap="round"/>` + [[0.24, 0.3, 6, '#4aa8e8'], [0.8, 0.86, 7, '#6fcf7c'], [0.16, 0.86, 5, '#ff8fb0']].filter(([a, b, k]) => Math.hypot(a * q.W - x, b * q.L - y) > r * 1.300 + k).map(([a, b, k, c]) => krug(a * q.W, b * q.L, k, c, q.m)).join('') + [[0.4, 0.2], [0.1, 0.45], [0.86, 0.5], [0.62, 0.9], [0.35, 0.94], [0.12, 0.66], [0.9, 0.7], [0.5, 0.36]].filter(([a, b]) => Math.hypot(a * q.W - x, b * q.L - y) > r * 1.300 + 2).map(([a, b]) => zvyozdochka(a * q.W, b * q.L, 2.8, '#fff3a8', q.m, 0.6)).join(''); },
  bok: (q) => { const y0 = gde(q, 14) + 4; return ryad(4, (i) => krug(12, y0 + 12 + i * 16, 4.4, '#9fd8f5', q.m) + `<circle cx="12" cy="${f(y0 + 12 + i * 16)}" r="4.400" fill="none" ${o(0.8)}/>`) + fig(`M4 ${f(y0)}H6.500V${f(q.L + 20)}H4Z`, '#ff8fb0', q.m) + adres(q, q.m === C ? '#fff' : '#222'); } };

/** Радуга: полосы вдоль крыла. */
const RADUGA = ['#e5484d', '#ff9f3b', '#ffd23f', '#5fbf6b', '#4aa8e8', '#3f63c9', '#8a63c9'];
const raduga = { name: 'Радуга', fon: '#e5484d',
  krylo: (q) => RADUGA.map((c, i) => poperyok(q, i ? (q.L * i) / 7 : -20, i === 6 ? q.L + 30 : (q.L * (i + 1)) / 7, 8, c, q.m)).join(''),
  bok: (q) => RADUGA.map((c, i) => fig(`M-1 ${f(i ? (q.L * i) / 7 : -10)}H70V${f(i === 6 ? q.L + 30 : (q.L * (i + 1)) / 7)}H-1Z`, c, q.m)).join('') + adres(q, q.m === C ? '#fff' : '#222'),
  pod: (q) => raduga.krylo(q) };

/** Защитный: пятна и звезда. */
const pyatno = (x, y, r, k) => { const p = Array.from({ length: 9 }, (_, i) => { const a = (i * 2 * Math.PI) / 9; const rr = r * (0.72 + 0.34 * Math.sin(i * 2.7 + k)); return [x + rr * 1.35 * Math.cos(a), y + rr * Math.sin(a)]; }); const s = p.map((q, i) => { const n = p[(i + 1) % 9]; return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]]; }); return `M${s.at(-1)[1].map(f).join(' ')}${s.map(([a, b]) => `Q${a.map(f).join(' ')} ${b.map(f).join(' ')}`).join('')}Z`; };
const zashchitnyy = { name: 'Защитный', fon: '#93a565',
  krylo: (q) => { const p = [[0.12, 0.1, 14, 0], [0.72, 0.24, 17, 1], [0.24, 0.36, 15, 2], [0.9, 0.52, 15, 3], [0.08, 0.6, 13, 4], [0.5, 0.94, 18, 5], [0.94, 0.86, 14, 6], [0.14, 0.86, 13, 7]]; return p.map(([x, y, r, k]) => fig(pyatno(x * q.W, y * q.L, r, k), ['#5f7a42', '#c9bd88', '#47553a'][k % 3], q.m)).join('') + zvyozdochka(q.krug.x, q.krug.y, q.krug.r * 0.92, '#e0354a', q.m, 0.9) + (q.m === C ? `<path d="${zvyozdochka(q.krug.x, q.krug.y, q.krug.r * 0.92, '', '', 0).match(/d="([^"]+)"/)[1]}" fill="none" stroke="#fff" stroke-width="1.100"/>` : ''); },
  bok: (q) => { const y0 = gde(q, 12); return [[6, 12, 9, 0], [17, 34, 11, 2], [4, 56, 9, 4], [16, 82, 11, 5], [5, 106, 10, 7], [18, 130, 11, 3]].map(([x, y, r, k]) => fig(pyatno(x, y0 + y, r, k), ['#5f7a42', '#c9bd88', '#47553a'][k % 3], q.m)).join('') + zvyozdochka(11, y0 + (q.L - y0) * 0.56, 6.4, '#e0354a', q.m, 0.8) + adres(q, q.m === C ? '#fff' : '#222'); } };

/** Гоночный: шашечки. */
const gonka = { name: 'Гоночный', fon: '#ffd23f',
  krylo: (q) => { const k = 7; const n = Math.ceil((q.W + 4) / k); const y0 = q.L - 32; const c = '#222'; return `<path d="M-1 ${f(y0)}H${f(q.W + 6)}v${k * 3}H-1Z" fill="#fff" ${o(0.6)}/><path d="${Array.from({ length: n * 3 }, (_, i) => [i % n, Math.floor(i / n)]).filter(([a, b]) => (a + b) % 2 === 0).map(([a, b]) => `M${a * k} ${f(y0 + b * k)}h${k}v${k}h${-k}Z`).join('')}" fill="${q.m === C ? c : '#fff'}" ${o(q.m === C ? 0 : 0.6)}/>` + fig(`M${f(q.W * 0.4)} -10L${f(q.W * 0.4)} ${f(y0)}H${f(q.W * 0.4 + 8)}V-10Z`, '#e5484d', q.m) + naKryle(q, q.krug.x, Math.min(q.krug.y, y0 - q.krug.r - 3), `<circle r="${f(q.krug.r)}" fill="#fff" ${o(1.1)}/><g transform="translate(0 ${f(q.krug.r * 0.48)})">${q.m === C ? slovo('1', q.krug.r * 1.4) : `<text font-size="${f(q.krug.r * 1.4)}" style="font-family:PT;font-weight:700;text-anchor:middle;fill:#fff" stroke="#222" stroke-width=".8">1</text>`}</g>`); },
  bok: (q) => { const y0 = gde(q, 9); return fig(`M8 ${f(y0)}H13V${f(q.L + 20)}H8Z`, '#e5484d', q.m) + adres(q, '#222'); } };

/** Самолётик-письмо: снаружи просьба развернуть, внутри — строчки (второй лист). */
const pismo = { name: 'Самолётик-письмо', fon: '#ffffff',
  krylo: (q) => { const shir = 9; const n = Math.ceil(q.L / shir) + 3; const kosye = (c, sd) => fig(Array.from({ length: Math.ceil(n / 2) }, (_, i) => `M${f(q.W - 8)} ${f(-20 + i * shir * 2 + sd)}l12 -7v${shir - 3}l-12 7Z`).join(''), c, q.m); const k = Math.min(9, q.krug.r * 0.42); return kosye('#e5484d', 0) + kosye('#2f6fb5', shir) + naKryle(q, q.krug.x - 3, q.krug.y, ['Разверни', 'меня!'].map((t, i) => `<g transform="translate(0 ${f((i - 0.2) * k * 1.25)})">${slovo(t, f(k), q.m === C ? '#2f6fb5' : '#222')}</g>`).join('')); },
  bok: (q) => { const y0 = gde(q, 13); const sr = (y0 + q.krug.bok) / 2; return naBoku(q, 8, sr, slovo(`Кому: ${'_'.repeat(Math.min(20, Math.round((q.krug.bok - y0 - 22) / 2.6)))}`, 5.4)) + adres(q, '#e5484d'); } };

/** Именной: табличка для имени пилота. */
const imennoy = { name: 'Именной', fon: '#79c1ea',
  krylo: (q) => [[0.2, 0.24, 1], [0.76, 0.42, 1.1], [0.2, 0.42, 1.1], [0.72, 0.84, 1.25], [0.24, 0.8, 1]].filter(([x, y]) => Math.abs(y * q.L - q.krug.y) > 20).map(([x, y, k]) => { const [a, b, r] = [x * q.W, y * q.L, 7 * k]; return fig(`M${f(a - r * 1.5)} ${f(b + r * 0.6)}a${f(r * 0.7)} ${f(r * 0.7)} 0 0 1 ${f(r * 0.3)} ${f(-r * 1.3)}a${f(r)} ${f(r)} 0 0 1 ${f(r * 1.9)} ${f(-r * 0.2)}a${f(r * 0.75)} ${f(r * 0.75)} 0 0 1 ${f(r * 0.5)} ${f(r * 1.5)}Z`, '#ffffff', q.m); }).join('') + poperyok(q, q.L - 14, q.L - 6, 4, '#ffd23f', q.m) + naKryle(q, q.krug.x, q.krug.y, `<g transform="scale(${f(Math.min(1, (q.W - q.kon) / 74))})"><path d="M-29 -9H29a3 3 0 0 1 3 3V7a3 3 0 0 1 -3 3H-29a3 3 0 0 1 -3 -3V-6a3 3 0 0 1 3 -3Z" fill="#fff" ${o(0.9)}/><g transform="translate(-29 3.200)">${slovo('Пилот:', 7, '#222', 'start')}</g><path d="M-5 4.200H29" stroke="#555" stroke-width=".5"/></g>`),
  bok: (q) => fig(`M6 ${f(gde(q, 9))}H11V${f(q.L + 20)}H6Z`, '#ffd23f', q.m) + adres(q, '#222') };

export const RASKRASKI = { sport, zvyozdy, ogon, akula, tigr, popugay, kosmos, raduga, zashchitnyy, gonka, pismo, imennoy };
