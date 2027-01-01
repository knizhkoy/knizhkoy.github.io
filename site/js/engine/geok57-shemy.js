// Схемы и карты для тестов по географии 5–7 классов. Только path, circle и text: так рисунок переносится и на лист, и в PDF.
// Карты построены по настоящим координатам (упрощённые контуры из karta-mira.js), границ стран нет.
import { SUSHA, VODA, obrezat } from './karta-mira.js';

const W = 240;
const TUSH = '#222';
const f = (v) => Math.round(v * 10) / 10;
const put = (d, fill = 'none', stroke = '', lw = 1) => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${lw}"` : ''}/>`;
const krug = (x, y, r, fill, stroke = TUSH, lw = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${lw}"/>`;
const tekst = (t, x, y, { s = 12, a = 'middle', c = TUSH, z = true } = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${s}"${z ? ' font-weight="700"' : ''} text-anchor="${a}" fill="${c}">${t}</text>`;
const metka = (n, x, y, r = 8.5) => krug(x, y, r, '#ffe27a', TUSH, 1.1) + tekst(n, x, y + 4.2);
const ramka = (h, fill = '#fffdf3') => put(`M1 1H${W - 1}V${h - 1}H1Z`, fill, '#d8d3c4');
const svg = (h, telo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" role="img" aria-label="Схема к заданию">${telo}</svg>`;
/** Стрелка от точки к точке. */
const strelka = (x1, y1, x2, y2, c = TUSH, lw = 2) => {
  const u = Math.atan2(y2 - y1, x2 - x1);
  const k = (d) => `${f(x2 - 8 * Math.cos(u + d))} ${f(y2 - 8 * Math.sin(u + d))}`;
  return put(`M${x1} ${y1}L${x2} ${y2}M${k(0.5)}L${x2} ${y2}L${k(-0.5)}`, 'none', c, lw);
};

// ---------- Карты ----------
/** Точки на картах: номер – порядок в списке, [название, долгота, широта]; ещё два числа – куда вынести кружок, чтобы он не закрывал объект. */
export const TOCHKI = {
  mir_mat: [['Северная Америка', -100, 47], ['Южная Америка', -58, -12], ['Африка', 21, 8], ['Австралия', 134, -25]],
  mir_ok: [['Тихий океан', -135, 0], ['Атлантический океан', -36, 28], ['Индийский океан', 78, -22], ['Северный Ледовитый океан', -150, 81]],
  mir_otkr: [['Багамские острова', -76, 24.5, -60, 34], ['мыс Доброй Надежды', 18.5, -34.4, 2, -45], ['Магелланов пролив', -71, -53, -92, -46], ['побережье Индии', 75.5, 11.5, 63, 1]],
  m_afrika: [['Сахара', 10, 23], ['бассейн Конго', 22, 0], ['полуостров Сомали', 48, 8, 60, 1], ['Калахари', 22, -23]],
  m_avstraliya: [['Большая Песчаная пустыня', 124.5, -20.5], ['Большой Водораздельный хребет', 146.5, -22], ['Тасмания', 146.6, -42, 137, -42.5], ['Новая Зеландия', 171.5, -43, 163, -39.5]],
  m_yuzhnaya: [['Амазонская низменность', -61, -4], ['Бразильское плоскогорье', -46, -16], ['Атакама', -69.7, -23.5, -80, -31], ['Патагония', -69, -45]],
  m_severnaya: [['Аляска', -153, 65], ['Лабрадор', -68, 54.5], ['Флорида', -81.5, 28, -70, 31], ['полуостров Калифорния', -113, 27.5, -125, 24]],
  m_evraziya: [['Скандинавский полуостров', 15, 63, 0, 71], ['Аравийский полуостров', 47, 23], ['Индостан', 78, 18], ['Камчатка', 159.5, 55.5, 172, 48]],
  m_antarktida: [['Антарктический полуостров', -64, -67.5, -52, -62], ['Южный полюс', 0, -90], ['станция «Восток»', 106.8, -78.5], ['море Росса', -175, -74.5]],
};
const LINII = [[66.5, 'Сев. полярный круг'], [23.4, 'Сев. тропик'], [0, 'экватор'], [-23.4, 'Южн. тропик'], [-66.5, 'Южн. полярный круг']];

/** Кружок с номером: прямо на объекте или на выноске от него. */
const tochka = (n, [x, y], v, r) => (v ? put(`M${x} ${y}L${v[0]} ${v[1]}`,'none', TUSH, 1.2) + krug(x, y, 2, TUSH) + metka(n, v[0], v[1], r) : metka(n, x, y, r));
/** oblast: [запад, юг, восток, север], ky – во сколько раз градус широты длиннее градуса долготы, podpisi – { широта: долгота начала подписи }. */
function karta(klyuch, [x1, y1, x2, y2], ky, podpisi = {}, r = 8.5) {
  const k = (W - 2) / (x2 - x1);
  const H = Math.round((y2 - y1) * k * ky) + 2;
  const X = (d) => f(1 + (d - x1) * k);
  const Y = (s) => f(1 + (y2 - s) * k * ky);
  const kontur = (m) => { const p = obrezat(m, [x1, y1, x2, y2]); return p.length > 2 ? `M${p.map(([d, s]) => `${X(d)} ${Y(s)}`).join('L')}Z` : ''; };
  let t = put(`M1 1H${W - 1}V${H - 1}H1Z`, '#e3f0fb');
  for (const m of SUSHA) {
    // Чукотка в контуре идёт до 190°: на картах с западным краем её показываем и слева
    for (const s of [0, -360]) { const d = kontur(s ? m.map(([a, b]) => [a + s, b]) : m); if (d) t += put(d, '#efe6c8', '#555', 0.8); }
  }
  for (const m of VODA) { const d = kontur(m); if (d) t += put(d, '#e3f0fb', '#555', 0.6); }
  for (const [s] of LINII) if (s > y1 && s < y2) t += put(`M1 ${Y(s)}H${W - 1}`, 'none', s ? '#9a8f73' : '#b30062', s ? 0.6 : 0.9);
  for (const [s, nazv] of LINII) if (podpisi[s] !== undefined) t += tekst(nazv, X(podpisi[s]), Y(s) - 3, { a: 'start', z: false, c: s ? '#555' : '#b30062' });
  TOCHKI[klyuch].forEach(([, d, s, d2, s2], i) => { t += tochka(i + 1, [X(d), Y(s)], d2 === undefined ? null : [X(d2), Y(s2)], r); });
  return svg(H, t + put(`M1 1H${W - 1}V${H - 1}H1Z`, 'none', '#555', 1));
}

// Берег Антарктиды: [долгота, широта]
const ANTARKTIDA = [[-57, -63.3], [-61, -64.3], [-65, -66], [-67.5, -67.8], [-73, -73], [-80, -73], [-90, -72.8], [-100, -72.5], [-102, -75], [-110, -75], [-115, -74.2], [-125, -74], [-135, -74.6], [-145, -75.6], [-150, -77], [-158, -78], [-170, -78.4], [180, -78], [167, -77.5], [164, -77], [163, -75], [166, -73.5], [170, -71.3], [160, -70], [150, -68.5], [143, -67], [135, -66.2], [125, -66.7], [115, -66.5], [110, -66.2], [100, -65.5], [95, -66.6], [88, -66.8], [80, -68], [75, -69.5], [70, -69], [69, -67.8], [62, -67.5], [57, -66.8], [54, -65.9], [50, -67], [45, -67.8], [39, -69.5], [33, -68.8], [25, -70.3], [15, -70], [5, -70], [-5, -70.7], [-12, -72], [-18, -73.5], [-26, -75.8], [-30, -77], [-36, -78.2], [-45, -77.9], [-55, -76.5], [-61, -75], [-61, -73], [-61, -70.5], [-62, -68], [-61, -65.5], [-57.5, -63.7]];
/** Полярная карта: Южный полюс в центре, нулевой меридиан вверху, восточная долгота по часовой стрелке. */
function kartaPolyarnaya() {
  const [cx, cy, k] = [120, 72, 2.3];
  const T = (d, s) => { const [r, u] = [(90 + s) * k, (d * Math.PI) / 180]; return [f(cx + r * Math.sin(u)), f(cy - r * Math.cos(u))]; };
  let t = put(`M1 1H${W - 1}V143H1Z`, '#e3f0fb', '#555');
  t += put(`M${ANTARKTIDA.map(([d, s]) => T(d, s).join(' ')).join('L')}Z`, '#fff', '#555', 0.9);
  t += krug(cx, cy, f(23.5 * k), 'none', '#9a8f73', 0.6);
  t += put(`M${cx} 16V128M64 ${cy}H176`, 'none', '#9a8f73', 0.6);
  t += tekst('0°', cx, 13, { z: false }) + tekst('180°', cx, 140, { z: false }) + tekst('90° в. д.', 180, cy + 4, { a: 'start', z: false }) + tekst('90° з. д.', 60, cy + 4, { a: 'end', z: false });
  TOCHKI.m_antarktida.forEach(([, d, s, d2, s2], i) => { t += tochka(i + 1, T(d, s), d2 === undefined ? null : T(d2, s2), 7.5); });
  return svg(144, t);
}

// ---------- Климатограммы ----------
/** Климат: t – средняя температура по месяцам, os – осадки, мм, maks – верх шкалы осадков. */
export const KLIMAT = {
  klimat_ekv: { nazv: 'Пункт А', maks: 300, t: [26, 26, 27, 27, 26, 26, 25, 26, 26, 27, 26, 26], os: [190, 180, 210, 200, 190, 170, 165, 175, 185, 205, 215, 200] },
  klimat_umer: { nazv: 'Пункт Б', maks: 100, t: [-12, -10, -4, 5, 13, 18, 20, 18, 12, 5, -3, -9], os: [35, 30, 30, 40, 55, 70, 80, 65, 55, 45, 40, 38] },
  klimat_yug: { nazv: 'Пункт В', maks: 150, t: [22, 21, 19, 16, 14, 12, 11, 12, 14, 16, 18, 20], os: [45, 40, 55, 75, 100, 115, 110, 95, 75, 65, 55, 50] },
  klimat_sred: { nazv: 'Пункт Г', maks: 150, t: [11, 12, 13, 15, 18, 22, 25, 26, 23, 19, 15, 12], os: [95, 80, 70, 55, 35, 12, 3, 6, 30, 75, 95, 110] },
};
function klimatogramma({ nazv, maks, t, os }) {
  const [x0, x1, y0, y1] = [36, 204, 22, 118];
  const sh = (x1 - x0) / 12;
  const Yt = (v) => f(y1 - ((v + 20) / 60) * (y1 - y0)); // от −20 до +40 °C
  let s = ramka(140, '#fff') + tekst(nazv, 120, 14);
  for (const v of [-20, 0, 20, 40]) s += put(`M${x0} ${Yt(v)}H${x1}`, 'none', v ? '#d5d5d5' : '#888', v ? 0.6 : 0.9) + tekst(v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0', x0 - 4, Yt(v) + 4, { a: 'end', c: '#b30062', z: false });
  os.forEach((v, i) => { const h = f((v / maks) * (y1 - y0)); s += put(`M${f(x0 + i * sh + 2.5)} ${y1}v${-h}h${f(sh - 5)}v${h}Z`, '#8fc1ea', '#1f5fae', 0.5); });
  for (const p of [0, 0.5, 1]) s += tekst(maks * p, x1 + 4, y1 - p * (y1 - y0) + 4, { a: 'start', c: '#1f5fae', z: false });
  s += put(`M${x0} ${y0}V${y1}H${x1}V${y0}`, 'none', TUSH, 1);
  s += put(`M${t.map((v, i) => `${f(x0 + (i + 0.5) * sh)} ${Yt(v)}`).join('L')}`, 'none', '#b30062', 2);
  s += tekst('°C', 18, 12, { c: '#b30062', z: false }) + tekst('мм', 222, 12, { c: '#1f5fae', z: false });
  return svg(140, s + [...'ЯФМАМИИАСОНД'].map((b, i) => tekst(b, x0 + (i + 0.5) * sh, 132, { z: false })).join(''));
}

// ---------- Схемы ----------
const zvenya = (r, dx, dy) => put(`M120 ${66 - r}L${120 + dx} ${66 - dy}L120 66Z`, '#b30062', TUSH, 0.8);
const kompas = () => svg(130, ramka(130)
  + krug(120, 66, 34, '#fff', TUSH, 1.5)
  + put('M120 34V40M120 92V98M88 66H94M146 66H152', 'none', TUSH, 1.2)
  + zvenya(26, 6, 0) + zvenya(26, -6, 0)
  + put('M120 92L126 66H114Z', '#cfe3ff', TUSH, 0.8) + tekst('С', 120, 26)
  + put('M172 116V126', 'none', '#7a5230', 4) + krug(172, 110, 11, '#7fbf7b', '#3b6e38', 1.2));

const DELENIE = 30; // одно деление линейного масштаба – 50 м
export const LINEYNYY = { delenie: DELENIE, vDelenii: 50, dom: 70, kolodec: 70 + 4 * DELENIE };
const lineynyy = () => {
  const { dom, kolodec } = LINEYNYY;
  let s = ramka(130, '#f3f9ec') + put(`M${dom} 58H${kolodec}`, 'none', '#777', 1);
  s += put(`M${dom - 9} 46V30L${dom} 21L${dom + 9} 30V46Z`, '#ffe27a', TUSH, 1.2) + put(`M${kolodec - 8} 32H${kolodec + 8}V46H${kolodec - 8}Z`, '#8fc1ea', TUSH, 1.2);
  s += krug(dom, 58, 3, '#b30062', '#b30062') + krug(kolodec, 58, 3, '#b30062', '#b30062') + tekst('дом', dom, 76) + tekst('колодец', kolodec, 76);
  for (let i = 0; i < 6; i++) { const x = 26 + i * DELENIE; if (i < 5) s += put(`M${x} 96h${DELENIE}v7h${-DELENIE}Z`, i % 2 ? '#fff' : TUSH, TUSH, 1); s += tekst(i === 5 ? '250 м' : i * 50, i === 5 ? x + 6 : x, 119, { z: false }); }
  return svg(130, s);
};

const oval = (x1, x2, ry, cy = 65) => `M${x1} ${cy}A${(x2 - x1) / 2} ${ry} 0 1 0 ${x2} ${cy}A${(x2 - x1) / 2} ${ry} 0 1 0 ${x1} ${cy}Z`;
const KOR = '#8b5a2b';
const vysota = (t, x, y, fon) => put(`M${x - 12} ${y - 6}h24v12h-24Z`, fon) + tekst(t, x, y + 4.2, { c: KOR });
const gorizontali = () => svg(130, ramka(130)
  + [[36, 204, 54], [62, 178, 38], [88, 152, 21]].map(([a, b, r]) => put(oval(a, b, r), 'none', KOR, 1.4)).join('')
  + put('M36 65H29M204 65H211M120 119V125M120 11V5', 'none', KOR, 1.4)
  + vysota('100', 60, 27.5, '#fffdf3') + vysota('120', 76, 40, '#fffdf3') + vysota('140', 120, 86, '#fffdf3') + tekst('м', 225, 20, { c: KOR }));
const gorizontali2 = () => svg(130, ramka(130)
  + [[24, 206, 54], [66, 198, 38], [108, 190, 22]].map(([a, b, r]) => put(oval(a, b, r), 'none', KOR, 1.4)).join('')
  + vysota('100', 24, 65, '#fffdf3') + vysota('120', 66, 65, '#fffdf3') + vysota('140', 108, 65, '#fffdf3')
  + strelka(222, 34, 222, 18) + tekst('С', 222, 13));

const setka = () => {
  const X = (d) => 142 + d * 2;
  const Y = (s) => 66 - s * 1.25;
  let t = ramka(130, '#f0f7ff');
  for (const s of [40, 20, 0, -20]) t += put(`M88 ${Y(s)}H222`, 'none', s ? '#777' : '#b30062', s ? 0.9 : 1.8) + tekst(s ? `${Math.abs(s)}° ${s > 0 ? 'с. ш.' : 'ю. ш.'}` : '0°', 84, Y(s) + 4, { a: 'end', z: !s });
  for (const d of [-20, 0, 20]) t += put(`M${X(d)} 10V104`, 'none', d ? '#777' : '#b30062', d ? 0.9 : 1.8) + tekst(d ? `${Math.abs(d)}° ${d > 0 ? 'в. д.' : 'з. д.'}` : '0°', X(d) + (d > 0 ? 8 : d < 0 ? -4 : 0), 120, { z: !d });
  for (const [b, s, d] of [['М', 20, 20], ['К', -20, -20]]) t += krug(X(d), Y(s), 4.5, '#1f5fae', '#fff', 1) + tekst(b, X(d) + 12, Y(s) - 5, { s: 14, c: '#1f5fae' });
  return svg(130, t);
};

const sezon = () => {
  const zemlya = (x, b, noch) => {
    const [sx, sy] = [Math.sin(0.41), Math.cos(0.41)]; // наклон оси 23,5° от перпендикуляра
    const os = (r) => `${f(x + sx * r)} ${f(60 - sy * r)}`;
    return krug(x, 60, 22, '#a9d4f5') + put(`M${x} 38A22 22 0 0 ${noch} ${x} 82Z`, '#46607c')
      + put(`M${f(x - sy * 22)} ${f(60 - sx * 22)}L${f(x + sy * 22)} ${f(60 + sx * 22)}`, 'none', '#b30062', 1.4)
      + put(`M${os(-32)}L${os(32)}`, 'none', TUSH, 1.6) + tekst('С', x + sx * 40 + 2, 60 - sy * 40 + 5) + tekst(b, x, 112, { s: 14 });
  };
  let s = ramka(130, '#f6f8ff') + krug(120, 60, 17, '#ffd200', '#c98a00', 1.2) + tekst('Солнце', 120, 96, { z: false });
  s += strelka(98, 60, 78, 60, '#c98a00') + strelka(142, 60, 162, 60, '#c98a00');
  return svg(130, s + zemlya(45, 'А', 0) + zemlya(195, 'Б', 1));
};

const sloi = () => svg(130, ramka(130)
  + krug(88, 65, 58, '#8a5a34') + krug(88, 65, 54, '#f0a15a') + krug(88, 65, 30, '#ffe27a')
  + put('M96 65H196M118 38L196 28M118 114.5L196 104', 'none', TUSH, 1)
  + krug(96, 65, 2, TUSH) + krug(118, 38, 2, TUSH) + krug(118.4, 114.4, 1.6, TUSH) + metka('1', 204, 65) + metka('2', 204, 28) + metka('3', 204, 104));

const vulkan = () => svg(130, ramka(130, '#f0f7ff')
  + put('M1 92H239V129H1Z', '#d8c3a5') + put('M34 92L98 30H126L190 92Z', '#a89f91', TUSH, 1.4)
  + put('M98 30L107 40V104H117V40L126 30Z', '#e85d04', TUSH, 0.8) + put(oval(76, 148, 14, 110), '#e85d04', TUSH, 1)
  + put('M112 32L176 20M113 66L200 56M142 110L206 110', 'none', TUSH, 1) + krug(112, 32, 2, TUSH) + krug(113, 66, 2, TUSH) + krug(142, 110, 2, TUSH)
  + metka('1', 184, 20) + metka('2', 208, 56) + metka('3', 214, 110));

const reka = () => svg(130, ramka(130, '#f0f7ff')
  + put('M8 122V22L30 30C60 62 100 82 184 98L232 114V122Z', '#d8c3a5', TUSH, 1.2) + put('M184 98H232V114Z', '#6fb0e6', '#1f5fae', 1)
  + put('M30 30C60 62 100 82 184 98', 'none', '#1f78b4', 3.4) + tekst('море', 214, 90, { z: false, c: '#1f5fae' })
  + metka('1', 38, 18) + metka('2', 106, 62) + metka('3', 178, 82));

const oblako = (x, y, c) => put(`M${x} ${y}c-10 0 -10 -13 1 -13c2 -10 18 -12 22 -3c8 -6 20 0 18 8c9 1 8 8 0 8Z`, c, '#555', 1);
const krugovorot = () => svg(130, ramka(130, '#f0f7ff')
  + put('M1 98H128V129H1Z', '#8fc1ea') + put('M128 98C150 92 168 66 190 60C210 56 226 62 239 58V129H128Z', '#cdb98f', TUSH, 1)
  + put('M196 60C186 74 158 88 128 98', 'none', '#1f78b4', 3) + oblako(28, 32, '#fff') + oblako(172, 32, '#dfe7ef')
  + strelka(50, 94, 50, 42, '#b30062', 2.4) + strelka(92, 24, 156, 24, TUSH, 1.8)
  + put('M182 38L178 52M194 38L190 50M206 38L202 50', 'none', '#1f78b4', 2) + tekst('океан', 60, 118, { z: false, c: '#1f5fae' }) + tekst('суша', 206, 118, { z: false })
  + metka('1', 66, 68) + metka('2', 222, 44) + metka('3', 148, 76));

const atmosfera = () => svg(130, ramka(130, '#fff')
  + [['4', 'выше 80 км', '#3f5b86', 8], ['3', '50–80 км', '#7f9fcb', 36], ['2', '12–50 км', '#b5cfee', 64], ['1', '0–12 км', '#e3f0fb', 92]]
    .map(([n, t, c, y]) => put(`M10 ${y}H150V${y + 28}H10Z`, c, TUSH, 0.8) + metka(n, 80, y + 14) + tekst(t, 158, y + 18, { a: 'start', z: false })).join('')
  + put('M10 120H150V125H10Z', '#7a5230'));

export const ROZA = [22, 26, 48, 30, 20, 16, 24, 18]; // С, СВ, В, ЮВ, Ю, ЮЗ, З, СЗ
const roza = () => {
  const T = (r, i) => `${f(120 + r * Math.sin((i * Math.PI) / 4))} ${f(65 - r * Math.cos((i * Math.PI) / 4))}`;
  return svg(130, ramka(130) + [0, 1, 2, 3].map((i) => put(`M${T(50, i)}L${T(50, i + 4)}`, 'none', '#bbb', 0.8)).join('')
    + put(`M${ROZA.map(T).join('L')}Z`, '#cfe3ff', '#1f5fae', 1.6) + ROZA.map((r, i) => put(`M120 65L${T(r, i)}`, 'none', '#1f5fae', 0.8)).join('')
    + tekst('С', 120, 13) + tekst('Ю', 120, 126) + tekst('В', 180, 69) + tekst('З', 60, 69));
};

const pochva = () => svg(130, ramka(130)
  + put('M40 14H150V122H40Z', '#fff') + [['А', '#4a3728', 14, 34], ['Б', '#d9cbb0', 34, 58], ['В', '#a87c50', 58, 90], ['Г', '#9a9a9a', 90, 122]]
    .map(([b, c, y1, y2]) => put(`M40 ${y1}H150V${y2}H40Z`, c, TUSH, 0.9) + tekst(`слой ${b}`, 160, (y1 + y2) / 2 + 4, { a: 'start' })).join('')
  + put('M48 14V6M56 14L53 5M64 14V7M76 14L79 5M88 14V6M100 14L97 6M112 14V5M124 14L127 6M138 14V7', 'none', '#4f8f3a', 1.6)
  + krug(62, 104, 5, '#777') + krug(88, 112, 6, '#777') + krug(118, 102, 7, '#777') + krug(138, 114, 4, '#777'));

const plity = () => svg(130, ramka(130, '#f0f7ff')
  + put('M10 78H230V122H10Z', '#f0a15a') + put('M12 52H116V84H12Z', '#d9b382', TUSH, 1.3) + put('M124 52H228V84H124Z', '#c79a66', TUSH, 1.3)
  + strelka(36, 34, 92, 34, '#b30062', 3) + strelka(204, 34, 148, 34, '#b30062', 3) + tekst('плита', 64, 72, { z: false }) + tekst('плита', 176, 72, { z: false }) + tekst('мантия', 120, 108, { z: false }));

const RISOVAT = {
  kompas, lineynyy, gorizontali, gorizontali2, setka, sezon, sloi, vulkan, reka, krugovorot, atmosfera, roza, pochva, plity,
  ...Object.fromEntries(Object.entries(KLIMAT).map(([k, v]) => [k, () => klimatogramma(v)])),
  mir_mat: () => karta('mir_mat', [-172, -57, 188, 80], 1.18, {}, 8),
  mir_ok: () => karta('mir_ok', [-172, -57, 188, 89], 1.18, {}, 8),
  mir_otkr: () => karta('mir_otkr', [-172, -60, 188, 78], 1.18, {}, 8),
  m_afrika: () => karta('m_afrika', [-55, -37, 71, 38], 1, { 0: -47, 23.4: -54, '-23.4': -37 }),
  m_avstraliya: () => karta('m_avstraliya', [108, -48, 181, -9], 1.12, { '-23.4': 153.5 }),
  m_yuzhnaya: () => karta('m_yuzhnaya', [-118, -57, 0, 14], 1.05, { 0: -116, '-23.4': -116 }),
  m_severnaya: () => karta('m_severnaya', [-172, 12, -40, 74], 1.28, { 23.4: -170 }),
  m_evraziya: () => karta('m_evraziya', [-14, -4, 191, 80], 1.42, { 0: 132 }),
  m_antarktida: kartaPolyarnaya,
};
export const KLYUCHI = Object.keys(RISOVAT);

/** Рисунок по ключу; неизвестный ключ – пустая строка. */
export const poluchitShemu = (klyuch) => RISOVAT[klyuch]?.() ?? '';
