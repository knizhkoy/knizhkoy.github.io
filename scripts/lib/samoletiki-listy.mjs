// Листы страницы «Самолётик из бумаги»: шаблоны с линиями сгиба, раскрашенные самолётики, турнир, дипломы, опыт, картинки.
import { L, P, rule, sheet, text } from './listy.mjs';
import { cv, o, zvyozdochka } from './ukrasheniya.mjs';
import { liniiSgiba } from './skladki.mjs';
import { linii, naListe, okraska, polyot } from './samoletiki.mjs';
import * as SAM from './samoletiki.mjs';
import { RASKRASKI } from './samoletiki-raskraski.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
/** Модель: имя, цвет бумаги в схемах, лёжа ли лист. */
export const MODELI = {
  strela: { name: 'Стрела', cvet: 'goluboy' },
  dalnolyot: { name: 'Дальнолёт', cvet: 'oranzh' },
  buldog: { name: 'Бульдог', cvet: 'krasnyy' },
  yastreb: { name: 'Ястреб', cvet: 'siren' },
  planyor: { name: 'Планёр', cvet: 'zelenyy' },
  kolcelyot: { name: 'Кольцелёт', cvet: 'zheltyy', bok: true },
};
const gotovye = {}; export const mod = (id) => (gotovye[id] ??= SAM[id]());
/** Текст на белой подложке: обводка букв утяжеляла каждый PDF на 300 КБ. */
const obvodka = (t, x, y, k, cls = 'b') => { const w = t.length * k * 0.54 + k * 0.4; return `<rect x="${f(cls.includes('l') ? x - k * 0.2 : x - w / 2)}" y="${f(y - k * 0.82)}" width="${f(w)}" height="${f(k * 1.1)}" rx="${f(k * 0.2)}" fill="#fff"/>` + text(t, x, y, k, cls); };

/* ---------- Шаблон с линиями сгиба ---------- */
export const shablon = (id) => {
  const { name, bok } = MODELI[id]; const [w, h] = bok ? [297, 210] : [210, 297]; const m = mod(id); const { svg } = linii(m, { lw: 0.6 });
  // номер шага — в кружке на самой длинной линии, по одному слева и справа, подальше от остальных кружков
  const kr = []; const po = Object.groupBy(liniiSgiba(m), (q) => q.n);
  for (const [n, list] of Object.entries(po)) {
    const dl = (q) => Math.hypot(q.a[0] - q.b[0], q.a[1] - q.b[1]); const seredina = list.filter((q) => Math.abs(q.a[0] - w / 2) < 1 && Math.abs(q.b[0] - w / 2) < 1); const gor = list.filter((q) => Math.abs(q.a[1] - q.b[1]) < 1);
    const gruppy = seredina.length === list.length || gor.length === list.length ? [list] : [list.filter((q) => (q.a[0] + q.b[0]) / 2 < w / 2), list.filter((q) => (q.a[0] + q.b[0]) / 2 > w / 2)];
    for (const g of gruppy) { const dlin = Math.max(...g.map(dl)); const t = g.filter((q) => dl(q) > dlin * 0.55).flatMap((q) => Array.from({ length: 13 }, (_, i) => 0.14 + i * 0.06).map((k) => [q.a[0] + (q.b[0] - q.a[0]) * k, q.a[1] + (q.b[1] - q.a[1]) * k])).filter(([x, y]) => x > 9 && x < w - 9 && y > 12 && y < h - 44); const svoboda = ([x, y]) => Math.min(24, ...kr.map((c) => Math.hypot(c[0] - x, c[1] - y))); const luch = t.toSorted((a, b) => svoboda(b) - svoboda(a))[0]; if (luch) kr.push([...luch, n]); }
  }
  const y0 = h - 33;
  return sheet(bok ? L : P, svg + kr.map(([x, y, n]) => `<circle cx="${f(x)}" cy="${f(y)}" r="4.600" fill="#fff" ${o(0.45)}/>` + text(n, f(x), f(y + 2.100), 6)).join('')
    + (bok ? '' : obvodka('нос', w / 2, 9, 4.6))
    + obvodka(`Самолётик «${name}»`, 12, y0, 6.4, 'b l') + [['#e0354a', '3 2', 'согнуть к себе'], ['#2f6fb5', '4 1.500 .8 1.500', 'согнуть от себя']].slice(0, bok ? 1 : 2).map(([c, d, t], i) => `<path d="M12 ${y0 + 8 + i * 7}h18" stroke="#fff" stroke-width="3"/><path d="M12 ${y0 + 8 + i * 7}h18" stroke="${c}" stroke-width=".8" stroke-dasharray="${d}"/>` + obvodka(t, 33, f(y0 + 9.500 + i * 7), 4.4, 'l')).join('') + obvodka('Сгибайте по порядку номеров.', 12, y0 + 23, 4.4, 'l'));
};

/* ---------- Раскрашенный самолётик ---------- */
/** Какие раскраски у какой модели и какие из них есть контуром. */
export const NABOR = {
  dalnolyot: [['sport', 1], ['zvyozdy', 1], ['ogon'], ['akula', 1], ['tigr', 1], ['popugay', 1], ['kosmos', 1], ['raduga'], ['zashchitnyy', 1], ['gonka', 1], ['imennoy', 1], ['pismo']],
  yastreb: [['popugay', 1], ['akula', 1], ['tigr'], ['zashchitnyy'], ['kosmos', 1]],
  planyor: [['zvyozdy'], ['gonka', 1], ['imennoy', 1], ['popugay']],
  strela: [['ogon', 1], ['raduga'], ['gonka']],
  buldog: [['tigr', 1], ['ogon'], ['raduga']],
};
const strochki = () => sheet(P, text('Письмо', 105, 24, 10) + Array.from({ length: 22 }, (_, i) => rule(18, 192, 40 + i * 11)).join(''));
export const listRaskraski = (id, r, m) => {
  const M = mod(id); const g = M.samolyot; const okr = okraska(g, RASKRASKI[r], m); const { svg } = linii(M, { zerk: true, cveta: ['#222', '#222'], lw: 0.25 });
  const l = sheet(P, naListe(g, okr) + `<g opacity="${m === C ? 0.4 : 0.3}">${svg}</g>` + obvodka('нос', 105, 6.500, 3.4), false);
  return r === 'pismo' ? [l, strochki()] : [l];
};
const nebo = (m) => `<rect width="100" height="100" fill="${m === C ? '#eaf4fc' : '#fff'}"/>` + (m === C ? '<path d="M8 22a5 5 0 0 1 6 -6a7 7 0 0 1 13 1a5 5 0 0 1 2 9H12a4 4 0 0 1 -4 -4ZM66 88a4 4 0 0 1 5 -5a6 6 0 0 1 11 1a4 4 0 0 1 2 7H70a3 3 0 0 1 -4 -3Z" fill="#fff"/>' : '');
export const samolyot = (id, r, m = C) => { const g = mod(id).samolyot; const q = { ...RASKRASKI[r] }; return polyot(g)(m, ['#fff', '#fff'], okraska(g, { ...q, bok: (z) => q.bok({ ...z, nadpis: false }) }, m)); };
export const kartRaskraski = (id, r, m) => nebo(m) + samolyot(id, r, m);

/* ---------- Турнир ---------- */
const oblachko = (x, y, k, m, c = '#fff') => `<path d="M${f(x - 14 * k)} ${f(y + 6 * k)}a${f(6.500 * k)} ${f(6.500 * k)} 0 0 1 ${f(3 * k)} ${f(-12 * k)}a${f(9.500 * k)} ${f(9.500 * k)} 0 0 1 ${f(17.500 * k)} ${f(-1.500 * k)}a${f(7 * k)} ${f(7 * k)} 0 0 1 ${f(4.500 * k)} ${f(13.500 * k)}Z" fill="${cv(m, c)}" ${m === C ? 'stroke="none"' : o(0.7)}/>`;
const V = (inner, x, y, st) => `<svg x="${f(x)}" y="${f(y)}" width="${st}" height="${st}" viewBox="0 0 100 100">${inner}</svg>`;
export const tablica = () => {
  const kol = [[12, 'Пилот', 68], [80, 'Самолётик', 52], [132, '1-й полёт', 36], [168, '2-й полёт', 36], [204, '3-й полёт', 36], [240, 'Лучший', 45]]; const [y0, hh, n] = [42, 12.500, 11];
  return sheet(L, V(samolyot('dalnolyot', 'sport'), 12, 6, 30) + V(samolyot('strela', 'ogon'), 252, 6, 30) + text('Турнир бумажных самолётиков', 148.500, 23, 11) + text('Дата: ______________   Меряем в шагах или метрах от линии старта', 148.500, 33, 4.8, 's')
    + `<rect x="12" y="${y0}" width="273" height="${hh}" fill="#d9ecf8"/>` + kol.map(([x, t, w]) => text(t, x + w / 2, y0 + 8.200, 5)).join('') + `<path d="M12 ${y0}H285V${y0 + hh * (n + 1)}H12Z${kol.slice(1).map(([x]) => `M${x} ${y0}V${y0 + hh * (n + 1)}`).join('')}${Array.from({ length: n }, (_, i) => `M12 ${y0 + hh * (i + 1)}H285`).join('')}" fill="none" stroke="#555" stroke-width=".4"/>`);
};
const OCHKI = [[10, '#79c1ea'], [20, '#86cf8d'], [50, '#ffcf4d'], [100, '#f0786f']];
const mishen = (n, c, m) => `<circle r="86" fill="${cv(m, c)}" ${o(1)}/><circle r="68" fill="#fff" ${o(0.9)}/><circle r="50" fill="${cv(m, c)}" ${o(0.9)}/><circle r="36" fill="#fff" ${o(0.9)}/>` + `<text y="13" font-size="${n > 99 ? 34 : 40}" style="font-family:PT;font-weight:700;text-anchor:middle;fill:${m === C ? '#222' : '#fff'}"${m === C ? '' : ' stroke="#222" stroke-width="1"'}>${n}</text>`;
export const misheni = (m) => OCHKI.map(([n, c]) => sheet(P, `<g transform="translate(105 126)">${mishen(n, c, m)}</g>` + text(`${n} очков`, 105, 240, 15) + text('Разложите листы от ближнего (10) к дальнему (100). Куда сел самолётик, столько очков.', 105, 256, 4.5, 's')));
export const kartMisheni = (m) => `<rect width="100" height="100" fill="${m === C ? '#f4efe4' : '#fff'}"/>` + OCHKI.map(([n, c], i) => `<g transform="translate(${27 + (i % 2) * 46} ${28 + Math.floor(i / 2) * 45}) scale(.245)">${mishen(n, c, m)}</g>`).join('') + V(samolyot('strela', 'raduga', m), 30, 30, 40);

/* ---------- Дипломы ---------- */
export const DIPLOMY = [
  { id: 'dalniy', name: 'Самый дальний полёт', sam: ['dalnolyot', 'sport'], c: '#4aa8e8', chto: 'Пролетел:' },
  { id: 'dolgiy', name: 'Самый долгий полёт', sam: ['planyor', 'popugay'], c: '#37a860', chto: 'Держался в воздухе:' },
  { id: 'metkiy', name: 'Самый меткий пилот', sam: ['strela', 'ogon'], c: '#e5484d', chto: 'Набрал очков:' },
  { id: 'krasivyy', name: 'Самый красивый самолётик', sam: ['yastreb', 'kosmos'], c: '#8a63c9', chto: 'Имя самолётика:' },
];
const medal = (x, y, c, m) => `<path d="M${x - 11} ${y + 8}l-6 30l11 -7l6 11l5 -30ZM${x + 11} ${y + 8}l6 30l-11 -7l-6 11l-5 -30Z" fill="${cv(m, c)}" ${o(0.8)}/><circle cx="${x}" cy="${y}" r="17" fill="${cv(m, '#ffd23f')}" ${o(0.9)}/><circle cx="${x}" cy="${y}" r="12.500" fill="${cv(m, '#fff3b0')}" ${o(0.6)}/>${zvyozdochka(x, y + 0.6, 9, '#ff9f3b', m, 0.7)}`;
export const diplom = (q, m) => {
  const kol = (x1, x2, y) => { const n = Math.round((x2 - x1) / 13); const w = (x2 - x1) / n; return Array.from({ length: n }, (_, i) => `M${f(x1 + i * w + 1)} ${y}h${f(w * 0.62)}l-4 7h${f(-w * 0.62)}Z`); };
  const kaym = (list, z) => `<path d="${list.filter((_, i) => i % 2 === z).join('')}" fill="${cv(m, z ? '#e5484d' : q.c)}" ${m === C ? '' : o(0.5)}/>`; const verh = [...kol(16, 285, 8), ...kol(16, 285, 195)];
  return sheet(L, kaym(verh, 0) + kaym(verh, 1) + [[44, 42, 1.4], [40, 172, 1.2]].map(([x, y, k]) => oblachko(x, y, k, m, '#dceefa')).join('') + V(samolyot(...q.sam, m), 14, 54, 116) + text('Диплом', 196, 54, 25) + text(q.name, 196, 72, q.name.length > 22 ? 9.6 : 11.500) + medal(260, 154, q.c, m)
    + [['Пилот:', 96], [q.chto, 116], ['Дата:', 136]].map(([t, y]) => text(t, 136, y, 6, 'l') + rule(136 + t.length * 3.150 + 3, 280, y + 1.500)).join('') + text('Поздравляем с победой!', 184, 166, 8) + text('книжкой.рф', 148.500, 191, 3, 's'), false);
};
export const kartDiplom = (q, m) => `<rect width="100" height="100" fill="${m === C ? '#eaf4fc' : '#fff'}"/><rect x="3" y="16" width="94" height="66.500" fill="#fff" stroke="#9aa7b3" stroke-width=".5"/>` + diplom(q, m).replace(/<svg class="sheet" width="[^"]+" height="[^"]+"/, '<svg x="3" y="16" width="94" height="66.5"');

/* ---------- Опыт ---------- */
export const opyt = () => {
  const [y0, hh] = [96, 15]; const kol = [[14, 'Самолётик', 50], [64, '1-й раз', 28], [92, '2-й раз', 28], [120, '3-й раз', 28], [148, 'В среднем', 48]]; const im = ['strela', 'dalnolyot', 'buldog', 'yastreb', 'planyor', 'kolcelyot'];
  return sheet(P, text('Опыт: какой самолётик летит дальше', 105, 22, 9) + text('Имя и класс:', 14, 36, 5, 'l') + rule(44, 196, 37.500) + text('Я думаю, дальше всех полетит:', 14, 50, 5, 'l') + rule(84, 196, 51.500) + text('потому что:', 14, 64, 5, 'l') + rule(42, 196, 65.500) + text('Запускайте каждый самолётик одинаково: с одной линии и с одной силой. Пишите метры.', 105, 81.500, 4.3, 's')
    + `<rect x="14" y="${y0 - 10}" width="182" height="10" fill="#d9ecf8"/>` + kol.map(([x, t, w]) => text(t, x + w / 2, y0 - 3.200, 4.8)).join('') + im.map((id, i) => text(MODELI[id].name, 18, f(y0 + 9.500 + i * hh), 5.4, 'b l')).join('') + `<path d="M14 ${y0 - 10}H196V${y0 + hh * 6}H14Z${kol.slice(1).map(([x]) => `M${x} ${y0 - 10}V${y0 + hh * 6}`).join('')}${im.map((_, i) => `M14 ${y0 + i * hh}H196`).join('')}" fill="none" stroke="#555" stroke-width=".4"/>`
    + text('Среднее: сложите три числа и разделите на 3.', 14, 195, 4.5, 's l') + text('Дальше всех полетел:', 14, 209, 5, 'l') + rule(65, 196, 210.500) + text('Я изменил(а) в самолётике:', 14, 223, 5, 'l') + rule(78, 196, 224.500) + text('И получилось:', 14, 237, 5, 'l') + rule(48, 196, 238.500) + text('Вывод:', 14, 251, 5, 'b l') + rule(33, 196, 252.500) + rule(14, 196, 266) + rule(14, 196, 279.500));
};

/* ---------- Большая картинка страницы ---------- */
export const scena = () => {
  const sled = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 8" stroke-linecap="round" opacity=".9"/>`;
  const sam = (id, r, x, y, st, ug = 0) => `<g transform="translate(${x + st / 2} ${y + st / 2}) rotate(${ug})">${V(samolyot(id, r), -st / 2, -st / 2, st)}</g>`;
  return `<defs><linearGradient id="nebo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc3ee"/><stop offset="1" stop-color="#d8effb"/></linearGradient></defs><rect width="540" height="360" fill="url(#nebo)"/><circle cx="480" cy="52" r="30" fill="#ffd84d"/>${[[90, 60, 2.2], [330, 40, 1.8], [470, 170, 2], [60, 226, 1.7], [276, 212, 1.9], [420, 300, 2.3]].map(([x, y, k]) => oblachko(x, y, k, C)).join('')}<path d="M0 330Q130 296 270 326T540 316V360H0Z" fill="#8fd07f"/><path d="M0 346Q180 318 330 342T540 336V360H0Z" fill="#6fbb63"/>`
    + sled('M196 92Q280 60 330 -10') + sled('M392 118Q470 90 560 20') + sled('M172 232Q260 200 300 150') + sled('M372 262Q470 236 560 210')
    + sam('dalnolyot', 'akula', 22, 14, 190) + sam('planyor', 'popugay', 226, 36, 184, -4) + sam('strela', 'ogon', 22, 170, 168, 3) + sam('yastreb', 'kosmos', 212, 176, 176, 2) + sam('buldog', 'tigr', 388, 160, 146, -6);
};
