// Солнце, планеты, Луна и Плутон: числа и рисунки. Одни и те же на листах, в карточках и в модели на экране.
// Числа: NASA Planetary Fact Sheet (экваториальный диаметр, среднее расстояние, тяжесть, средняя температура), период обращения звёздный.
// d — диаметр, км; a — расстояние от Солнца, млн км; god — год в земных сутках; tyaga — тяжесть, Земля = 1; telo — радиус шара в поле 100 × 100.
export const NEBO = [
  { id: 'solnce', n: 'Солнце', r: 'Солнца', telo: 40, d: 1392700, god: 0, a: 0, chto: 'звезда', sutki: 'около 25 земных суток', godom: 'нет: вокруг Солнца ходим мы', luny: 'восемь планет', gradusy: 'около 5500 °C на поверхности', fakt: 'Это звезда. Поперёк Солнца уместилось бы 109 таких планет, как Земля.' },
  { id: 'merkuriy', n: 'Меркурий', r: 'Меркурия', telo: 50, d: 4879, a: 57.9, god: 87.97, tyaga: 0.38, chto: 'самая маленькая планета', sutki: '176 земных суток от рассвета до рассвета', godom: '88 земных суток', luny: 'нет', gradusy: 'днём до +430 °C, ночью до −180 °C', fakt: 'Самый короткий год: пока у нас проходит зима, Меркурий успевает обежать Солнце.' },
  { id: 'venera', n: 'Венера', r: 'Венеры', telo: 50, d: 12104, a: 108.2, god: 224.7, tyaga: 0.91, chto: 'самая жаркая планета', sutki: '117 земных суток от рассвета до рассвета', godom: '225 земных суток', luny: 'нет', gradusy: 'около +464 °C днём и ночью', fakt: 'Крутится в другую сторону: Солнце там встаёт на западе.' },
  { id: 'zemlya', n: 'Земля', r: 'Земли', telo: 50, d: 12756, a: 149.6, god: 365.25, tyaga: 1, chto: 'наша планета', sutki: '24 часа', godom: '365 суток', luny: 'один, Луна', gradusy: 'в среднем +15 °C', fakt: 'Единственная планета, где нашли жизнь. Две трети поверхности занимает вода.' },
  { id: 'mars', n: 'Марс', r: 'Марса', telo: 50, d: 6792, a: 228, god: 687, tyaga: 0.38, chto: 'красная планета', sutki: '24 часа 40 минут', godom: '687 земных суток', luny: 'два, Фобос и Деймос', gradusy: 'в среднем −65 °C', fakt: 'Красный от ржавчины в песке. Там стоит Олимп, самый высокий вулкан среди планет.' },
  { id: 'yupiter', n: 'Юпитер', r: 'Юпитера', telo: 50, d: 142984, a: 778.5, god: 4333, tyaga: 2.36, chto: 'самая большая планета', sutki: 'меньше 10 часов', godom: '12 земных лет', luny: 'больше ста', gradusy: 'около −110 °C в облаках', fakt: 'Большое красное пятно на нём это буря шире всей Земли.' },
  { id: 'saturn', n: 'Сатурн', r: 'Сатурна', telo: 22, d: 120536, a: 1432, god: 10759, tyaga: 0.92, chto: 'планета с кольцами', sutki: '10 часов 40 минут', godom: '29 земных лет', luny: 'больше 280', gradusy: 'около −140 °C в облаках', fakt: 'Кольца сложены из кусков льда и камня. А сам Сатурн легче воды.' },
  { id: 'uran', n: 'Уран', r: 'Урана', telo: 30, d: 51118, a: 2867, god: 30687, tyaga: 0.89, chto: 'планета на боку', sutki: '17 часов', godom: '84 земных года', luny: 'больше 25', gradusy: 'около −195 °C в облаках', fakt: 'Катится по орбите, лёжа на боку. День и ночь на полюсе длятся по 42 года.' },
  { id: 'neptun', n: 'Нептун', r: 'Нептуна', telo: 50, d: 49528, a: 4515, god: 60190, tyaga: 1.12, chto: 'самая далёкая планета', sutki: '16 часов', godom: '165 земных лет', luny: '16', gradusy: 'около −200 °C в облаках', fakt: 'Его сначала вычислили, а потом увидели в телескоп. Ветры там быстрее самолёта.' },
  { id: 'luna', n: 'Луна', r: 'Луны', telo: 50, d: 3475, a: 0.384, god: 27.3, tyaga: 0.17, chto: 'спутник Земли', sutki: '29 с половиной земных суток', godom: 'за 27 земных суток', luny: 'нет', gradusy: 'днём до +120 °C, ночью до −130 °C', fakt: 'Всегда повёрнута к нам одной стороной. Светит отражённым светом Солнца.' },
  { id: 'pluton', n: 'Плутон', r: 'Плутона', telo: 50, d: 2376, a: 5906, god: 90560, tyaga: 0.06, chto: 'карликовая планета', sutki: '6 земных суток', godom: '248 земных лет', luny: 'пять', gradusy: 'около −225 °C', fakt: 'До 2006 года считался девятой планетой. Он меньше нашей Луны.' },
];
export const PLANETY = NEBO.slice(1, 9);
export const nebo = (id) => NEBO.find((q) => q.id === id);

// Линия рисунка не толще 1,1 мм: на больших шарах обводка не жиреет.
const krug = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
/** Волнистая полоса от верхнего края y1 до нижнего y2. */
const polosa = (y1, y2, v = 2, sdvig = 0) => { const kray = (y, tuda) => { const x = [-54, -27, 0, 27, 54]; if (!tuda) x.reverse(); return x.slice(1).map((q, i) => `Q${(x[i] + q) / 2} ${y + (((i + sdvig) % 2) ? v : -v)} ${q} ${y}`).join(''); }; return `M-54 ${y1}${kray(y1, true)}L54 ${y2}${kray(y2, false)}Z`; };
/** Половина кольца: дальняя (за шаром) или ближняя. */
const kolco = (r1, r2, k, blizhe) => `M${-r2} 0A${r2} ${r2 * k} 0 0 ${blizhe ? 0 : 1} ${r2} 0L${r1} 0A${r1} ${r1 * k} 0 0 ${blizhe ? 1 : 0} ${-r1} 0Z`;
/** Края половины кольца без стыка посередине. */
const kraya = (r1, r2, k, blizhe) => [r1, r2].map((r) => `M${-r} 0A${r} ${(r * k).toFixed(2)} 0 0 ${blizhe ? 0 : 1} ${r} 0`).join('');

// Каждая деталь: [цвет, путь]; кратеры и пятна лежат поверх полос.
const KRATERY = [[-18, -17, 10], [15, -28, 6], [22, 8, 12], [-9, 21, 8], [-33, 12, 5], [3, -4, 4], [12, 35, 5], [-20, 38, 4], [37, -12, 4]];
const VID = {
  merkuriy: { osnova: '#c3b8ab', kray: '#5e554c', detali: KRATERY.flatMap(([x, y, r]) => [['#a3978a', krug(x, y, r)], ['#b5aa9d', krug(x + r * 0.18, y + r * 0.2, r * 0.66)]]) },
  venera: { osnova: '#f2d08b', kray: '#8a5f22', detali: [['#e6b765', polosa(-34, -24, 5)], ['#f9e6bd', polosa(-18, -9, 5, 1)], ['#e6b765', polosa(-2, 8, 6)], ['#f9e6bd', polosa(16, 24, 5, 1)], ['#dca550', polosa(31, 40, 4)]] },
  zemlya: { osnova: '#49a3e6', kray: '#1c4a7d', detali: [
    ['#71c05e', 'M-10-7C-17-5-21 4-18 10C-14 14-6 12-3 15C-1 20-1 28 3 34C6 39 11 36 13 30C15 25 18 22 18 17C20 12 25 8 23 5C19 6 16 2 14-3C11-8 3-6 0-8Z'],
    ['#71c05e', 'M-14-14C-17-18-12-21-9-20C-10-25-4-27-3-33C2-40 10-38 14-43C22-50 48-40 50-20C48-12 39-10 36-4C34 2 30-2 28-6C24-8 22-2 18-6C14-12 8-12 4-13C0-16-4-12-8-12Z'],
    ['#71c05e', 'M-54 6C-44 1-35 6-35 14C-37 22-43 26-45 36L-58 36Z'], ['#71c05e', 'M-46-30C-38-34-30-32-29-27C-31-21-36-22-38-16L-54-14Z'],
    ['#ffffff', 'M-32 46C-14 39 10 41 30 44L20 58L-24 58Z'], ['#ffffff', 'M-14-48C-6-43 4-44 10-49L4-56L-10-56Z']] },
  mars: { osnova: '#e0703f', kray: '#7d2f15', detali: [
    ['#bf5630', 'M-54-8C-40-16-30-6-20-10C-10-14-4-4-12 2C-22 8-36 0-54 8Z'], ['#bf5630', 'M8 6C18-2 34 2 54-6L54 14C40 18 28 12 20 16C12 18 4 12 8 6Z'], ['#bf5630', 'M-24 28C-14 22 4 26 12 32C4 40-18 40-24 28Z'],
    ['#8f3a1c', 'M-26-24C-16-28-4-22 8-26C12-24 8-20 0-19C-10-18-20-19-26-24Z'], ['#c9612f', krug(28, -24, 7)], ['#e99a72', krug(28, -24, 3)], ['#ffffff', 'M-22-50C-12-39 12-39 22-50L10-58L-10-58Z']] },
  yupiter: { osnova: '#eed3ab', kray: '#7a4b2a', detali: [['#b98a64', polosa(-54, -39, 1.5)], ['#cf9365', polosa(-31, -21, 2, 1)], ['#f8ead2', polosa(-21, -10, 2)], ['#bb7447', polosa(-10, 3, 2.4, 1)], ['#f8ead2', polosa(3, 12, 2)], ['#cf9365', polosa(12, 23, 2.4, 1)], ['#dfb88a', polosa(29, 36, 1.6)], ['#a97d5b', polosa(41, 54, 1.5)], ['#f8ead2', 'M5 19a14 9 0 1 0 28 0a14 9 0 1 0-28 0Z'], ['#d64f2e', 'M8.500 19a10.500 6.200 0 1 0 21 0a10.500 6.200 0 1 0-21 0Z']] },
  neptun: { osnova: '#4a72e0', kray: '#1a2c74', detali: [['#6c91f0', polosa(-36, -27, 3)], ['#3a5dc6', polosa(-14, 0, 3, 1)], ['#6c91f0', polosa(20, 28, 3)], ['#2b4aa8', 'M-26 4a13 7.500 0 1 0 26 0a13 7.500 0 1 0-26 0Z'], ['#ffffff', 'M-24 14C-14 18-4 17 4 13C0 20-14 22-24 14Z'], ['#ffffff', 'M10-22C18-26 28-25 36-20C28-20 18-18 10-22Z'], ['#ffffff', 'M8 34C14 31 22 32 28 35C20 37 13 37 8 34Z']] },
  luna: { osnova: '#dcdcd6', kray: '#5d5e60', detali: [['#b9bab8', 'M-34-22C-24-38-6-34-4-24C2-14-8-4-20-6C-32-6-40-12-34-22Z'], ['#b9bab8', 'M6-14C14-22 30-18 32-8C34 2 22 8 14 2C6 0 2-8 6-14Z'], ['#b9bab8', 'M-22 8C-12 4-2 10-4 18C-8 26-22 24-26 18C-28 12-26 10-22 8Z'], ['#c9cac6', krug(12, 30, 8)], ['#f1f1ec', krug(12, 30, 4)], ['#c9cac6', krug(34, 18, 5)], ['#c9cac6', krug(-34, 26, 4)], ['#c9cac6', krug(16, -38, 5)]] },
  pluton: { osnova: '#dcbf9c', kray: '#6d4a30', detali: [['#96664a', 'M-54 4C-44-2-32 4-26 0C-22 8-30 20-54 22Z'], ['#96664a', 'M36 6C44 2 50 6 54 2L54 18C44 22 34 16 36 6Z'], ['#f8efe0', 'M4 34C-16 22-24 6-16-4C-10-11 0-9 5-1C10-10 22-11 27-3C33 8 22 24 4 34Z'], ['#c7a17c', krug(-20, -30, 7)], ['#c7a17c', krug(14, -34, 4)], ['#f8efe0', 'M-16-50C-6-44 10-44 18-49L8-57L-8-57Z']] },
};
const ten = (r) => `<path d="M-60-60H60V60H-60Z${krug(-r * 0.24, -r * 0.22, r * 1.12)}" fill="#0b1437" fill-rule="evenodd" opacity=".2"/>`;
const shar = (u, r, osnova, kray, vnutri, kontur, lw = 1) => `<clipPath id="shar-${u}"><circle r="${r}"/></clipPath><circle r="${r}" fill="${kontur ? '#fff' : osnova}"/><g clip-path="url(#shar-${u})">${vnutri}${kontur ? '' : ten(r)}</g><circle r="${r - lw}" fill="none" stroke="${kontur ? '#222' : kray}" stroke-width="${2 * lw}"/>`;

let schet = 0;
/** Рисунок в поле от −50 до 50. kontur — раскраска, u — своя метка, если рисунков на странице несколько, lw — во сколько раз тоньше линии. */
export function planeta(id, { kontur = false, u = `${id}-${++schet}`, lw = 1 } = {}) {
  const chast = ([c, d]) => (kontur ? `<path d="${d}" fill="#fff" stroke="#222" stroke-width="${(1.3 * lw).toFixed(3)}" stroke-linejoin="round"/>` : `<path d="${d}" fill="${c}"/>`);
  if (id === 'solnce') {
    const luchi = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; const [r1, r2, s] = [39, i % 2 ? 46.5 : 50, 0.13]; const t = (r, b) => `${(r * Math.cos(b)).toFixed(2)} ${(r * Math.sin(b)).toFixed(2)}`; return `M${t(r1, a - s)}L${t(r2, a)}L${t(r1, a + s)}Z`; }).join('');
    return `<path d="${luchi}" fill="${kontur ? '#fff' : '#ffb01f'}" stroke="${kontur ? '#222' : '#c26a00'}" stroke-width="${(1.2 * lw).toFixed(3)}" stroke-linejoin="round"/>${shar(u, 40, '#ffc933', '#c26a00', [['#ffe079', krug(-13, -12, 15)], ['#ffb01f', krug(16, 14, 11)], ['#ffe079', krug(18, -20, 6)], ['#ffb01f', krug(-16, 22, 6)], ['#ff9414', krug(16, 14, 5)]].map(chast).join(''), kontur, lw)}`;
  }
  if (id === 'saturn') {
    const chasti = [[27.300, 33, '#cdb084'], [33.600, 42.900, '#ecd6a8'], [44.600, 50, '#d3b588']];
    const polovina = (b) => chasti.map(([r1, r2, c]) => `<path d="${kolco(r1, r2, 0.3, b)}" fill="${kontur ? '#fff' : c}"/><path d="${kraya(r1, r2, 0.3, b)}" fill="none" stroke="${kontur ? '#222' : '#7b5c2e'}" stroke-width="${((kontur ? 1 : 0.7) * lw).toFixed(3)}"/>`).join('');
    const m = 22 / 50;
    const polosy = [['#d9b377', polosa(-34, -24)], ['#f6e4bd', polosa(-14, -4, 2, 1)], ['#d9b377', polosa(6, 16)], ['#c79c60', polosa(28, 50, 2, 1)]].map(([c, d]) => (kontur ? `<path d="${d}" fill="#fff" stroke="#222" stroke-width="${(2.2 * lw).toFixed(3)}"/>` : `<path d="${d}" fill="${c}"/>`)).join('');
    return `<g transform="rotate(-16)">${polovina(false)}${shar(u, 22, '#ecc98d', '#7b5c2e', `<g transform="scale(${m})">${polosy}</g>`, kontur, lw)}${polovina(true)}</g>`;
  }
  if (id === 'uran') {
    const polovina = (b) => `<path d="${kolco(45.500, 49, 0.22, b)}" fill="${kontur ? '#fff' : '#cfe9ee'}"/><path d="${kraya(45.500, 49, 0.22, b)}" fill="none" stroke="${kontur ? '#222' : '#4d8f98'}" stroke-width="${(0.8 * lw).toFixed(3)}"/>`;
    const polosy = [['#c5eef0', polosa(-40, -14, 2)], ['#8fd3da', polosa(14, 34, 2, 1)]].map(chast).join('');
    return `<g transform="rotate(-78)">${polovina(false)}${shar(u, 30, '#a9e2e7', '#377680', polosy, kontur, lw)}${polovina(true)}</g>`;
  }
  const v = VID[id];
  return shar(u, 50, v.osnova, v.kray, v.detali.map(chast).join(''), kontur, lw);
}
/** Планета с шаром радиусом r мм в точке x, y; у Сатурна и Урана кольца выходят за шар. */
export const naMeste = (id, x, y, r, opcii) => { const k = r / nebo(id).telo; return `<g transform="translate(${x} ${y}) scale(${k.toFixed(5)})">${planeta(id, { lw: Math.min(1, 0.55 / k), ...opcii })}</g>`; };

const f1 = (v) => Number(v.toFixed(2));
/** Звёзды по своему порядку: каждый раз одни и те же. mimo — круги [x, y, r], куда звёзды не ставим. */
export function zvezdy(w, h, n, { mimo = [], c = '#fff', zerno = 7, pole = 4, k = 1 } = {}) {
  let s = zerno; const sl = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let t = '';
  for (let i = 0, p = 0; i < n && p < n * 20; p++) { const [x, y, r] = [pole + sl() * (w - pole * 2), pole + sl() * (h - pole * 2), (0.25 + sl() * 0.55) * k]; if (mimo.some(([a, b, q]) => Math.hypot(x - a, y - b) < q)) continue; t += `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(r * 2)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-r * 2)} 0Z`; i++; }
  return `<path d="${t}" fill="${c}"/>`;
}

export const chislo = (v) => String(v).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
export const okon = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
/** Строки карточки: [что, сколько]. */
export const stroki = (p) => {
  const mln = Math.round(p.a);
  return [
    ['Поперечник', `${chislo(p.d)} ${okon(p.d, 'километр', 'километра', 'километров')}`],
    p.id === 'solnce' ? ['До Земли', '150 миллионов километров'] : p.id === 'luna' ? ['До Земли', '384 тысячи километров'] : ['От Солнца', `${chislo(mln)} ${okon(mln, 'миллион', 'миллиона', 'миллионов')} километров`],
    ['Сутки', p.sutki], ...(p.id === 'solnce' ? [] : [[p.id === 'luna' ? 'Вокруг Земли' : 'Год', p.godom]]),
    [p.id === 'solnce' ? 'Вокруг ходят' : 'Спутники', p.luny], ['Температура', p.gradusy],
  ];
};
/** Место планеты на небосводе Солнца в этот день, в градусах. Элементы орбит: JPL, на 2000 год. */
const ORBITY = { // вытянутость, долгота на 1 января 2000, градусов в сутки, ближняя к Солнцу точка
  merkuriy: [0.20564, 252.2503, 4.09233445, 77.4578], venera: [0.00678, 181.9791, 1.60213034, 131.6025], zemlya: [0.01671, 100.4646, 0.98560910, 102.9377], mars: [0.09339, 355.4466, 0.52403300, 336.0564],
  yupiter: [0.04839, 34.3964, 0.08308681, 14.7285], saturn: [0.05386, 49.9542, 0.03347021, 92.5989], uran: [0.04726, 313.2381, 0.01173123, 170.9543], neptun: [0.00859, 304.8800, 0.00598110, 44.9648],
};
export const dney = (data) => (data - Date.UTC(2000, 0, 1, 12)) / 864e5;
export function dolgota(id, sutok) {
  const [e, L, hod, w] = ORBITY[id];
  const M = ((L + hod * sutok - w) * Math.PI) / 180;
  const g = w + ((M + (2 * e - e ** 3 / 4) * Math.sin(M) + 1.25 * e * e * Math.sin(2 * M) + (13 / 12) * e ** 3 * Math.sin(3 * M)) * 180) / Math.PI;
  return ((g % 360) + 360) % 360;
}

/** Вес пружинными весами. */
export const vesNa = (p, kg) => kg * p.tyaga;
/** Возраст в местных годах и сутки земной даты, когда там исполнится следующий год. rozhdenie и segodnya — сутки от dney(). */
export const letNa = (p, rozhdenie, segodnya) => (segodnya - rozhdenie) / p.god;
export const sleduyushchiy = (p, rozhdenie, segodnya) => rozhdenie + (Math.floor(letNa(p, rozhdenie, segodnya)) + 1) * p.god;
