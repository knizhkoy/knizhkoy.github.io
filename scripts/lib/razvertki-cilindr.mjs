// Страница «Цилиндр из бумаги»: что на ней лежит.
import { klej, telo } from './razvertki-listy.mjs';
import { belaya, cirkul, dva, fon, imyaf, listochek, pari, putD, rus, setka, strelka, t, ten, TSV, zadachiList, ZHYOLTYY } from './razvertki-obshchee.mjs';
import { CILINDRY, kartCilindra, kartShlyapy, listCilindra, listShlyapy, naStole, SHLYAPA } from './cilindry.mjs';
import { P, sheet, text } from './listy.mjs';
import { karandash } from './razvertki-konus.mjs';
import { sobrat } from '../../site/js/engine/razvertki.js';
import { nozhnicy } from './ukrasheniya.mjs';

export const DIR = 'site/shablony/cilindr-iz-bumagi/';
const { PI, sin, cos, hypot } = Math;
const f = (v) => Number(v.toFixed(2));

/* ---------- Косо срезанный цилиндр ---------- */
/** Высота стенки на расстоянии x от шва: у шва самая короткая. */
const vysota = ({ d, h1, h2 }, x) => (h1 + h2) / 2 - ((h2 - h1) / 2) * cos((2 * x) / d);
const srezannyy = (r) => {
  const { d, h1, h2 } = r;
  const D = PI * d;
  const [x0, y0] = [(297 - D - 9) / 2, 30 + h2];
  const verh = pari(121).map((i) => [x0 + (D * i) / 120, y0 - vysota(r, (D * i) / 120)]);
  /** Зубчики: каждые шесть кусочков линии — один. */
  const zub = (l, naruzhu) => pari(l.length - 1).filter((i) => i % 6 === 0).map((i) => {
    const [a, b] = [l[i], l[i + 6]];
    const dl = hypot(b[0] - a[0], b[1] - a[1]);
    const e = [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl];
    const n = [e[1] * naruzhu, -e[0] * naruzhu];
    return putD([a, [a[0] + e[0] * 1.8 + n[0] * 6, a[1] + e[1] * 1.8 + n[1] * 6], [b[0] - e[0] * 1.8 + n[0] * 6, b[1] - e[1] * 1.8 + n[1] * 6], b]);
  }).join('');
  const niz = pari(121).map((i) => [x0 + (D * i) / 120, y0]);
  const ry = hypot(d / 2, (h2 - h1) / 2);
  const yk = y0 + 12 + d / 2;
  const pravo = x0 + d + 22 + ry * 2;
  return sheet({ w: 297, h: 210 }, `${text('Цилиндр с косым срезом', 148.5, 14, 6.6)}<path d="${zub(verh, 1)}${zub(niz, -1)}M${f(x0)} ${y0}V${f(y0 - h1)}M${f(x0 + D)} ${y0}l9 -5V${f(y0 - h1 + 6)}L${f(x0 + D)} ${f(y0 - h1)}" fill="none" stroke="#222" stroke-width=".45" stroke-linejoin="round"/>
<path d="${putD(verh)}M${f(x0)} ${y0}H${f(x0 + D)}V${f(y0 - h1)}" fill="none" stroke="#6b6b6b" stroke-width=".35" stroke-dasharray="2.400 1.800"/><path d="${pari(11).map((i) => { const x = (D * (i + 1)) / 12; return `M${f(x0 + x)} ${y0}V${f(y0 - vysota(r, x))}`; }).join('')}" stroke="#b9c4d0" stroke-width=".3"/>
${pari(7).map((i) => text(rus(Number((vysota(r, (D * i) / 12) / 10).toFixed(1))), x0 + (D * i) / 12 + 4.6, y0 - 3, 3.4, '')).join('')}<circle cx="${x0 + d / 2 + 6}" cy="${yk}" r="${d / 2}" fill="none" stroke="#222" stroke-width=".45"/>${text(`d = ${rus(d / 10)} см`, x0 + d / 2 + 6, yk + 1.5, 4, '')}
<ellipse cx="${f(x0 + d + 16 + ry)}" cy="${yk}" rx="${f(ry)}" ry="${d / 2}" fill="none" stroke="#222" stroke-width=".45"/>${text('верх', x0 + d + 16 + ry, yk + 1.5, 4, '')}${['Чтобы начертить самому,', 'разделите окружность на 12 частей', 'и на каждой линии отложите', 'свою высоту в сантиметрах.'].map((s, i) => text(s, Math.max(pravo + 36, 215), yk - 8 + i * 6, 3.8, '')).join('')}`);
};
/** Он же готовый: полоски по кругу и овал сверху. */
const srezTelo = ({ d, h1, h2 }, cx, niz, k, cvet, povorot = 0.7) => {
  const [n, pitch] = [48, 0.3];
  const tk = (a, h) => [cx + (d / 2) * cos(a) * k, niz + ((d / 2) * sin(a) * sin(pitch) - h * cos(pitch)) * k];
  const h = (a) => (h1 + h2) / 2 - ((h2 - h1) / 2) * cos(a - PI / 2 - povorot);
  const ton = (m) => `#${[1, 3, 5].map((i) => Math.round(parseInt(cvet.slice(i, i + 2), 16) * m).toString(16).padStart(2, '0')).join('')}`;
  const polosy = pari(n / 2).map((i) => { const [a, b] = [i, i + 1].map((j) => (2 * PI * j) / n); const c = ton(0.98 - 0.22 * ((1 + cos(a)) / 2)); return `<path d="${putD([tk(a, 0), tk(b, 0), tk(b, h(b)), tk(a, h(a))])}Z" fill="${c}" stroke="${c}" stroke-width=".5"/>`; }).join('');
  const krug = pari(n).map((i) => { const a = (2 * PI * i) / n; return tk(a, h(a)); });
  return `${polosy}<path d="${putD(pari(n / 2 + 1).map((i) => tk((2 * PI * i) / n, 0)))}${putD([tk(0, 0), tk(0, h(0))])}${putD([tk(PI, 0), tk(PI, h(PI))])}" fill="none" stroke="#222" stroke-width=".5"/><path d="${putD(krug)}Z" fill="${ton(1)}" stroke="#222" stroke-width=".5"/>`;
};
const srez = (d, h1, h2, cvet) => {
  const r = { d: d * 10, h1: h1 * 10, h2: h2 * 10 };
  return ['srezannyy', `cilindr-s-kosym-srezom-${d}-${h1}-${h2}`, () => [srezannyy(r)], () => `<rect width="100" height="100" fill="#eef4f8"/>${ten(54, 90, 34)}${srezTelo(r, 50, 82, Math.min(66 / r.h2, 62 / r.d), cvet)}`, `Ширина ${d} см, высота от ${h1} до ${h2} см`, `Развёртка усечённого цилиндра: диаметр ${d} см, косой срез, высота от ${h1} до ${h2} см`];
};

/* ---------- Задания ---------- */
const zadachi = zadachiList('Развёртка цилиндра', [
  [['Радиус основания цилиндра 3 см, высота 10 см. Число π примите за 3,14.', 'Найдите площадь боковой поверхности.'], 'S = 2 × 3,14 × 3 × 10 = 188,4 см²'],
  [['Развёртка боковой поверхности цилиндра: квадрат со стороной 12,56 см.', 'Найдите радиус основания и высоту.'], 'Радиус 12,56 : 6,28 = 2 см, высота равна стороне квадрата, 12,56 см'],
  [['Прямоугольник 18,84 × 5 см можно свернуть в трубочку двумя способами.', 'Какой радиус и какая высота выйдут в каждом случае?'], 'Радиус 3 см и высота 5 см. Или радиус 5 : 6,28 ≈ 0,8 см и высота 18,84 см'],
  [['Радиус основания 4 см, высота 6 см.', 'Найдите площадь всей поверхности.'], 'S = 2πr × (r + h) = 2 × 3,14 × 4 × 10 = 251,2 см²'],
  [['Банка шириной 10 см и высотой 12 см. Этикетка идёт вокруг, край заходит на 1 см.', 'Какого размера вырезать этикетку?'], 'Длина 3,14 × 10 + 1 = 32,4 см, высота 12 см'],
  [['Стаканчик шириной 8 см и высотой 10 см.', 'Войдёт ли в него пол-литра воды?'], 'V = 3,14 × 4² × 10 = 502,4 см³. Войдёт, вода встанет почти вровень с краем'],
]);
/** Полоски в натуральную величину и круги вперемешку: диаметр, высота, на каком месте стоит круг. */
const POLOSKI = [[25, 22, 2], [15, 30, 0], [30, 16, 3], [20, 26, 1]];
const kakoyKrug = (otvet) => sheet(P, `${text(otvet ? 'Какой круг подойдёт? Ответы' : 'Какой круг подойдёт?', 105, 18, 7.4)}${text(otvet ? 'Длину полоски делим на 3,14: столько сантиметров в ширину должен быть круг.' : 'Полоску свернут в трубочку. Соедините её с кругом, который закроет дно.', 105, 27, 4.7, '')}${text(otvet ? '7,85 : 3,14 = 2,5; 4,71 : 3,14 = 1,5; 9,42 : 3,14 = 3; 6,28 : 3,14 = 2' : 'Подсказка: полоска в 3,14 раза длиннее ширины своего круга. Возьмите линейку.', 105, 34, 4.7, '')}${POLOSKI.map(([d, h, m], i) => {
  const [y, yk] = [72 + i * 52, 72 + m * 52];
  const w = PI * d;
  const cvet = otvet ? '#fff3b0' : '#ffffff';
  return `<rect x="14" y="${y - h / 2}" width="${f(w)}" height="${h}" fill="${cvet}" stroke="#222" stroke-width=".6"/><circle cx="172" cy="${yk}" r="${d / 2}" fill="${cvet}" stroke="#222" stroke-width=".6"/>${text(String(i + 1), 19, y + 2, 5)}${text('АБВГ'[m], 172, yk + 2, 5.4)}${otvet ? `<path d="M${f(16 + w)} ${y}L${f(172 - d / 2 - 2)} ${yk}" stroke="#e5007d" stroke-width=".9"/>` : `<circle cx="${f(18 + w)}" cy="${y}" r="1.200" fill="#222"/><circle cx="${f(168 - d / 2)}" cy="${yk}" r="1.200" fill="#222"/>`}`;
}).join('')}`);
const nachertite = (otvet) => {
  const [X, Y, d, h] = [15, 47, 40, 60];
  const [x0, y0, w] = [X + 20, Y + 80, PI * d];
  const cx = x0 + 60;
  return sheet(P, `${text(otvet ? 'Начертите цилиндр: ответ' : 'Начертите развёртку цилиндра', 105, 17, 7.4)}${text(otvet ? 'Длина полосы 3,14 × 4 = 12,56 см, на чертеже 12,6. Высота 6 см. Круга два.' : 'Дно готово: круг шириной 4 см. Высота цилиндра 6 см.', 105, 27, 4.8, '')}${text(otvet ? 'Круги можно приставить в любом месте длинной стороны.' : 'Посчитайте длину полосы и начертите её под кругом. Не забудьте второй круг.', 105, 34.5, 4.8, '')}${setka(X, Y, 18, 23)}
<circle cx="${cx}" cy="${y0 - d / 2}" r="${d / 2}" fill="#fff3b0" stroke="#222" stroke-width=".8"/><path d="M${cx - 20} ${y0 - d / 2}h40" stroke="#e5007d" stroke-width=".7" stroke-dasharray="2.400 1.600"/>${text('4 см', cx, y0 - d / 2 - 2.5, 5, '')}${otvet ? `<rect x="${x0}" y="${y0}" width="${f(w)}" height="${h}" fill="#dff3d0" stroke="#222" stroke-width=".8"/><circle cx="${cx}" cy="${y0 + h + d / 2}" r="${d / 2}" fill="#dff3d0" stroke="#222" stroke-width=".8"/>${text('12,6 см', cx, y0 + 9, 5.4, '')}${text('6 см', x0 + 11, y0 + h / 2 + 2, 5.4, '')}` : `<path d="M${x0} ${y0}h20M${x0} ${y0}v20" stroke="#222" stroke-width=".8"/>`}`);
};

/* ---------- Как сделать: картинки шагов ---------- */
const SH = { d: 50, h: 70 };
/** Круг с зубчиками, как его вырезают для дна. */
const zubchatyy = (cx, cy, r, h, cvet) => {
  const n = 18;
  const na = (u, q) => [cx + q * cos(u), cy + q * sin(u)];
  return `${pari(n).map((i) => { const [a, b] = [i, i + 1].map((j) => (2 * PI * j) / n); return `<path d="${putD([na(a, r), na(a + 0.06, r + h), na(b - 0.06, r + h), na(b, r)])}Z" fill="#fff" stroke="#222" stroke-width=".7" stroke-linejoin="round"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cvet}" stroke="#222" stroke-width=".8" stroke-dasharray="2.600 2"/>`;
};
const gotovyy = () => fon(`${ten(54, 90, 34)}${telo(sobrat('cilindr', SH), 16, 6, 68, 86, { yaw: 0, pitch: 18, cvet: ZHYOLTYY, vniz: true })}`);
const shagShablon = () => {
  const truba = sobrat('cilindr', SH, { dno: false });
  return [
    fon(`${listochek(sobrat('cilindr', SH), ZHYOLTYY, 4, 17, 92)}${nozhnicy(66, 24, 150, 0.6)}`),
    fon(`${telo(truba, 6, 12, 88, 72, { t: 0.7, yaw: 0, pitch: 14, cvet: ZHYOLTYY })}${strelka('M12 86Q50 98 86 86', 86, 86, -20)}`),
    fon(`${ten(40, 88, 26)}${telo(truba, 12, 12, 52, 78, { yaw: 0, pitch: 16, cvet: ZHYOLTYY, vniz: true })}<ellipse cx="80" cy="80" rx="15" ry="6.500" fill="${ZHYOLTYY}" stroke="#222" stroke-width=".7"/>${klej(82, 46, 24)}`),
    gotovyy(),
  ];
};
const shagBez = () => {
  const truba = sobrat('cilindr', SH, { dno: false });
  // Стакан лежит на листе у левого края
  const stakan = '<g transform="translate(34 74) rotate(-90)"><path d="M0 -14H40V14H0Z" fill="#dff1fa" stroke="#222" stroke-width=".9"/><ellipse cx="40" cy="0" rx="4.500" ry="14" fill="#f5fbfe" stroke="#222" stroke-width=".9"/><path d="M0 -14A4.500 14 0 0 0 0 14" fill="#dff1fa" stroke="#222" stroke-width=".9"/><path d="M6 -7H32" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></g>';
  return [
    fon(`<rect x="7" y="22" width="86" height="60" fill="#0000001a" transform="translate(1.500 1.500)"/><rect x="7" y="22" width="86" height="60" fill="${ZHYOLTYY}" stroke="#222" stroke-width=".8"/>${stakan}${strelka('M56 52H80', 80, 52, 0)}`),
    fon(`${ten(54, 90, 30)}${telo(truba, 18, 10, 64, 82, { yaw: 180, pitch: 16, cvet: ZHYOLTYY, vniz: true })}${[36, 62].map((y) => `<rect x="42" y="${y}" width="16" height="6" fill="#bfe3f5" fill-opacity=".9" stroke="#222" stroke-width=".5"/>`).join('')}`),
    fon(`${zubchatyy(42, 50, 25, 9, ZHYOLTYY)}${karandash(42 + 25 * cos(-0.5), 50 + 25 * sin(-0.5), 40, 0.8)}${nozhnicy(80, 84, 222, 0.55)}`),
    gotovyy(),
  ];
};
const shagNachertit = () => {
  const k = 0.62; // миллиметров картинки в миллиметре чертежа: ширина 4 см, высота 5 см
  const [w, h, r] = [PI * 40 * k, 50 * k, 20 * k];
  const [x, y] = [(100 - w) / 2, 34];
  const pr = `<rect x="${f(x)}" y="${y}" width="${f(w)}" height="${h}" fill="#fff3b0" stroke="#222" stroke-width=".9"/>`;
  const krug = (cy) => `<circle cx="50" cy="${f(cy)}" r="${f(r)}" fill="#fff3b0" stroke="#222" stroke-width=".9"/>`;
  return [
    fon(`<circle cx="44" cy="62" r="30" fill="#fff3b0" stroke="#222" stroke-width=".9"/><path d="M44 62H74" stroke="#0a7ea8" stroke-width="1.200"/>${t('2 см', 58, 72, 7, '#0a7ea8')}${cirkul([44, 62], [74, 62], 44)}`),
    fon(`${pr}<path d="M${f(x)} 74H${f(x + w)}M${f(x)} 71v6M${f(x + w)} 71v6" stroke="#b30062" stroke-width=".9"/>${t('12,6 см', 50, 85, 7.4, '#b30062')}${t('5 см', x + 11, 52, 7)}${t('4 × 3,14 ≈ 12,6', 50, 24, 7.4)}`),
    fon(`${pr}${krug(y - r)}${krug(y + h + r)}`),
    fon(`${listochek(sobrat('cilindr', { d: 40, h: 50 }), '#fff3b0', 5, 14, 90)}${nozhnicy(66, 62, 208, 0.6)}`),
  ];
};

/* ---------- Что на странице ---------- */
const belyy = (d, h) => belaya('gotovye', `cilindr-${imyaf(d)}-na-${imyaf(h)}`, 'cilindr', { d: d * 10, h: h * 10 }, TSV[Math.round(d + h) % 6], `Ширина ${rus(d)}, высота ${rus(h)} см`, `Шаблон цилиндра: ширина ${rus(d)} см, высота ${rus(h)} см, с двумя донышками`, { vid: { pitch: 16 } });
const otkrytyy = (d, h) => belaya('stakany', `stakan-${d}-na-${h}`, 'cilindr', { d: d * 10, h: h * 10 }, TSV[(d * 2 + h) % 6], `Белый, ${d} × ${h} см`, `Шаблон стаканчика без крышки: ширина ${d} см, высота ${h} см`, { dno: 'niz', vid: { pitch: 16 } });
const sRisunkom = Object.entries(CILINDRY).flatMap(([id, k]) => [false, true].map((chb) => [k.stakan ? 'stakany' : 'igrushki', `${k.stakan ? 'stakanchik' : 'cilindr'}-${id}${chb ? '-raskraska' : ''}`, () => listCilindra(k, chb), () => kartCilindra(k, chb), `${k.imya}${chb ? ', раскраска' : ''}`, `${k.imya} из бумаги: шаблон${chb ? ', раскраска' : ''}`]));
export const SPISOK = [
  ...[[3, 5], [4, 6], [5, 8], [5, 10], [6, 6], [6, 10], [7, 7], [8, 5], [4, 15], [3, 20]].map(([d, h]) => belyy(d, h)),
  ...sRisunkom, otkrytyy(7, 10), otkrytyy(8, 9),
  ...[false, true].map((chb) => ['igrushki', `shlyapa-cilindr${chb ? '-raskraska' : ''}`, () => listShlyapy(chb), () => kartShlyapy(chb), `${SHLYAPA.imya}${chb ? ', раскраска' : ''}`, `${SHLYAPA.imya} из бумаги на ободок: шаблон${chb ? ', раскраска' : ''}`]),
  srez(5, 4, 8, TSV[4]), srez(6, 3, 6, TSV[1]),
  dva('nachertite-cilindr', nachertite, 'Начертите сами, по клеткам', 'Развёртка цилиндра по клеткам: посчитать длину полосы и дочертить'),
  dva('kakoy-krug-podoydyot', kakoyKrug, 'Какой круг подойдёт?', 'Задание: соединить полоску с кругом для дна'),
  dva('zadachi-razvertka-cilindra', zadachi, 'Шесть задач с ответами', 'Задачи на развёртку цилиндра'),
];
export const SHAGI = [['shablon', shagShablon], ['bez-shablona', shagBez], ['nachertit', shagNachertit]];

/** Большая картинка: стаканчики и игрушки на столе. */
const stol = () => {
  // Карандаши стоят в стаканчике: всё, что ниже переднего края, спрятано за стенкой
  const sKarandashami = (id, x, y, w, h) => {
    const kf = Math.min((w - 3) / 70, (h - 3) / 115.4);
    const [cx, cy, rx, ry] = [x + w / 2, y + h - 1.5 - 105.8 * kf, 34 * kf, 8.6 * kf];
    return `${k(id, x, y, w, h)}<clipPath id="kr-${id}"><path d="M${f(cx - rx)} ${f(cy - 200)}V${f(cy)}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(cy)}V${f(cy - 200)}Z"/></clipPath><g clip-path="url(#kr-${id})">${[[-20, -26, 168, '#3f9fdc'], [-6, -36, 176, '#5cb85c'], [10, -30, 187, '#ff9f2e'], [23, -20, 196, '#a878d8']].map(([dx, dy, a, c]) => karandash(cx + dx * kf * 1.2, cy + dy * kf, a, 2.1 * kf).replaceAll('#e5484d', c).replaceAll('#ff9a9d', '#ffffff66')).join('')}</g>`;
  };
  const k = (id, x, y, w, h) => `<ellipse cx="${x + w / 2 + 6}" cy="${y + h - 6}" rx="${w * 0.5}" ry="${w * 0.1}" fill="#00000022"/>${naStole(CILINDRY[id], x, y, w, h)}`;
  const l = listCilindra(CILINDRY.baraban, false)[0].replace('<svg', '<svg x="0" y="0"').replace(/width="297mm" height="210mm"/, 'width="150" height="106"');
  return `<rect width="540" height="360" fill="#eef0e4"/>${[70, 142, 214, 286].map((y) => `<path d="M0 ${y}H540" stroke="#dfe3d0" stroke-width="1.500"/>`).join('')}
<g transform="translate(20 26) rotate(-5)"><rect x="4" y="5" width="150" height="106" fill="#0000001c"/><rect width="150" height="106" fill="#fff" stroke="#222"/>${l}</g>
${k('mayak', 196, 6, 66, 190)}${sKarandashami('kosmos', 280, 40, 104, 150)}${k('karandashi', 404, 40, 104, 150)}
${k('kot', 12, 184, 112, 160)}${k('robot', 136, 196, 108, 152)}${k('baraban', 256, 236, 134, 108)}${k('sova', 404, 190, 112, 158)}`;
};
export const SCENA = ['cilindr-iz-bumagi', stol];
