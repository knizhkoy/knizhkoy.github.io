// Страница «Развёртка призмы»: что на ней лежит.
import { klej, soedini, telo } from './razvertki-listy.mjs';
import { belaya, cirkul, dva, fon, imyaf, klapan, listochek, pari, putD, rus, setka, strelka, t, ten, TSV, zadachiList } from './razvertki-obshchee.mjs';
import { kartKorpusa, listKorpusa, naStole, PRIZMY } from './korpusa.mjs';
import { P, sheet, text } from './listy.mjs';
import { chertezh, listy, razvernut, sobrat, svgLista } from '../../site/js/engine/razvertki.js';
import { nozhnicy } from './ukrasheniya.mjs';

export const DIR = 'site/shablony/razvertka-prizmy/';
const { PI, sin, cos, sqrt } = Math;
const f = (v) => Number(v.toFixed(2));
const GOLUBOY = '#93d3f2';

/* ---------- Срезанные и наклонные призмы: верхнее основание своё ---------- */
let nomer = 11000;
/** tochka([x, y]) — куда приходит верхняя вершина над точкой нижнего основания. */
const osobaya = (n, a, tochka, povorot = 0) => {
  const R = a / (2 * sin(PI / n));
  const niz = pari(n).map((i) => [R * cos((2 * PI * i) / n + povorot), R * sin((2 * PI * i) / n + povorot), 0]);
  const s = (n - 1) >> 1;
  const F = [...pari(n).map((i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i]), pari(n), pari(n).map((i) => n + i)];
  const G = razvernut({ V: [...niz, ...niz.map(tochka)], F }, [...pari(n).map((i) => (i === s ? -1 : i < s ? i + 1 : i - 1)), s, s]);
  return { id: 'prizma', r: { n, a }, niz: n, G, chert: chertezh(G, true, 9) };
};
const osobayaStroka = (id, net, cvet, podpis, naListe, alt, vid) => ['osobye', id,
  () => listy(net().chert, { cvet: '', podpis: naListe }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false)),
  () => { const q = net(); return `<rect width="100" height="100" fill="#eef4f8"/><g transform="rotate(-4 32 32)"><rect x="6.600" y="6.600" width="52" height="52" rx="1" fill="#00000018"/><rect x="5" y="5" width="52" height="52" rx="1" fill="#fff" stroke="#222" stroke-width=".5"/>${telo(q, 8, 8, 46, 46, { t: 0, yaw: 0, pitch: 0, cvet })}</g><ellipse cx="65" cy="93" rx="25" ry="4" fill="#0000001c"/>${telo(q, 35, 34, 60, 61, { cvet, vniz: true, pitch: 18, ...vid })}`; },
  podpis, alt];
const srez = (n, a, h1, h2, cvet, povorot, vid) => {
  const R = (a * 10) / (2 * sin(PI / n));
  const X = pari(n).map((i) => R * cos((2 * PI * i) / n + povorot));
  const [x0, x1] = [Math.min(...X), Math.max(...X)];
  return osobayaStroka(`usechennaya-prizma-${n}-${a}-${h1}-${h2}`, () => osobaya(n, a * 10, ([x, y]) => [x, y, 10 * (h1 + ((h2 - h1) * (x - x0)) / (x1 - x0))], povorot), cvet, `Усечённая, ${uglov(n)}: ${h1}–${h2} см`, `Усечённая ${UG[n][1]} призма: сторона ${a} см, высота от ${h1} до ${h2} см`, `Развёртка усечённой ${UG[n][2]} призмы: сторона ${a} см, высота от ${h1} до ${h2} см`, vid);
};
const naklon = (n, a, h, sdvig, cvet, povorot, vid) => osobayaStroka(`naklonnaya-prizma-${n}-${imyaf(a)}-${h}`, () => osobaya(n, a * 10, ([x, y]) => [x + sdvig * 10, y, h * 10], povorot), cvet, `Наклонная, ${uglov(n)}: ${h} см`, `Наклонная ${UG[n][1]} призма: сторона ${rus(a)} см, высота ${h} см`, `Развёртка наклонной ${UG[n][2]} призмы: сторона ${rus(a)} см, высота ${h} см`, vid);

/* ---------- Белые шаблоны ---------- */
const UG = { 3: ['treugolnaya', 'треугольная', 'треугольной'], 4: ['chetyryohugolnaya', 'четырёхугольная', 'четырёхугольной'], 5: ['pyatiugolnaya', 'пятиугольная', 'пятиугольной'], 6: ['shestiugolnaya', 'шестиугольная', 'шестиугольной'], 8: ['vosmiugolnaya', 'восьмиугольная', 'восьмиугольной'] };
const uglov = (n) => `${n} ${n < 5 ? 'угла' : 'углов'}`;
const belyy = (n, a, h) => belaya(n === 3 || n === 6 ? UG[n][0] : 'drugie', `${UG[n][0]}-prizma-${imyaf(a)}-na-${imyaf(h)}`, 'prizma', { n, a: a * 10, h: h * 10 }, TSV[Math.round(n + a + h) % 6], `${n === 3 || n === 6 ? '' : `${uglov(n)}: `}${n === 3 || n === 6 ? 'С' : 'с'}торона ${rus(a)}, высота ${rus(h)} см`, `Шаблон ${UG[n][2]} призмы: сторона основания ${rus(a)} см, высота ${rus(h)} см`, { vid: { pitch: 18 } });

/* ---------- Задания ---------- */
const zadachi = zadachiList('Развёртка призмы', [
  [['Правильная треугольная призма: сторона основания 6 см, высота 10 см.', 'Найдите площадь боковой поверхности.'], 'S = 3 × 6 × 10 = 180 см²'],
  [['Прямая призма высотой 10 см. В основании прямоугольный треугольник', 'с катетами 3 и 4 см. Найдите площадь всей поверхности.'], 'Третья сторона 5 см. S = (3 + 4 + 5) × 10 + 2 × 6 = 132 см²'],
  [['Боковая поверхность правильной четырёхугольной призмы развернулась', 'в квадрат со стороной 12 см. Найдите сторону основания и объём.'], 'Сторона 12 : 4 = 3 см, высота 12 см, V = 3 × 3 × 12 = 108 см³'],
  [['У призмы 18 рёбер.', 'Сколько у неё граней и сколько вершин?'], '18 : 3 = 6, призма шестиугольная. Граней 6 + 2 = 8, вершин 6 × 2 = 12'],
  [['Правильная шестиугольная призма: сторона основания 2 см, высота 5 см.', 'Какой прямоугольник закроет все её бока?'], 'Длина 6 × 2 = 12 см, высота 5 см, площадь 60 см²'],
  [['Палатка-домик длиной 3 м. Вход: треугольник, все стороны которого по 2 м.', 'Сколько ткани пойдёт на два ската крыши?'], 'Два прямоугольника 2 × 3 м: 2 × 2 × 3 = 12 м²'],
]);
/** По клеткам: в основании треугольник 3, 4, 5, высота 6. */
const nachertite = (otvet) => {
  const [X, Y] = [15, 47];
  const [x0, y0] = [X + 30, Y + 80]; // левый верхний угол полосы
  const tr = (niz) => { const z = niz ? 1 : -1; const y = niz ? y0 + 60 : y0; return `<path d="M${x0 + 50} ${y}h40v${z * 30}Z" fill="${niz ? '#dff3d0' : '#fff3b0'}" stroke="#222" stroke-width=".8" stroke-linejoin="round"/>`; };
  return sheet(P, `${text(otvet ? 'Начертите призму: ответ' : 'Начертите развёртку призмы', 105, 17, 7.4)}${text(otvet ? 'Полоса 3 + 4 + 5 = 12 см в длину, 6 см в высоту. Второе основание зеркальное.' : 'Основание готово: треугольник со сторонами 3, 4 и 5 см. Высота призмы 6 см.', 105, 27, 4.8, '')}${text(otvet ? 'Соседние стороны сойдутся: 3 см с 3 см, 5 см с 5 см.' : 'Дочертите под ним три прямоугольника в ряд и второе основание.', 105, 34.5, 4.8, '')}${setka(X, Y, 18, 23)}${tr(false)}${text('4 см', x0 + 74, y0 - 3, 4.6, '')}${text('3 см', x0 + 98, y0 - 13, 4.6, '')}${text('5 см', x0 + 62, y0 - 18, 4.6, '')}${otvet ? `${[[0, 50], [50, 40], [90, 30]].map(([x, w], i) => `<rect x="${x0 + x}" y="${y0}" width="${w}" height="60" fill="#dff3d0" stroke="#222" stroke-width=".8"/>${text(`${[5, 4, 3][i]} см`, x0 + x + w / 2, y0 + 57, 4.6, '')}`).join('')}${tr(true)}${text('6 см', x0 + 10, y0 + 30, 5, '')}` : `<path d="M${x0 + 50} ${y0}v20M${x0 + 90} ${y0}v20" stroke="#222" stroke-width=".8"/>`}`);
};
/** Сложится ли треугольная призма: сколько прямоугольников в полосе и над какими стоят треугольники сверху и снизу. */
const RYADY = [[3, [1], [1]], [3, [0, 2], []], [3, [0], [2]], [4, [1], [1]], [3, [2], [2]], [2, [0], [1]]];
const OTV = ['Да', 'Нет: оба треугольника с одной стороны', 'Да', 'Нет: один прямоугольник лишний', 'Да', 'Нет: одного прямоугольника не хватает'];
const slozhitsya = (otvet) => sheet(P, `${text(otvet ? 'Сложится ли призма? Ответы' : 'Сложится ли треугольная призма?', 105, 18, 7.4)}${text(otvet ? 'Нужны три прямоугольника в ряд и по одному треугольнику с двух сторон полосы.' : 'Подпишите «да» или «нет». Проверить можно ножницами.', 105, 27, 4.6, '')}${RYADY.map(([n, verh, niz], i) => {
  const [a, h] = [17, 28];
  const [cx, cy] = [58 + (i % 2) * 94, 72 + Math.floor(i / 2) * 82];
  const [x0, y0] = [cx - (n * a) / 2, cy - h / 2];
  const da = OTV[i] === 'Да';
  const c = otvet ? (da ? '#dff3d0' : '#fbdcdc') : '#ffffff';
  const st = `fill="${c}" stroke="#222" stroke-width=".6" stroke-linejoin="round"`;
  const v = (a * sqrt(3)) / 2;
  return `${pari(n).map((j) => `<rect x="${x0 + j * a}" y="${y0}" width="${a}" height="${h}" ${st}/>`).join('')}${verh.map((j) => `<path d="M${x0 + j * a} ${y0}h${a}L${f(x0 + (j + 0.5) * a)} ${f(y0 - v)}Z" ${st}/>`).join('')}${niz.map((j) => `<path d="M${x0 + j * a} ${y0 + h}h${a}L${f(x0 + (j + 0.5) * a)} ${f(y0 + h + v)}Z" ${st}/>`).join('')}${text(String(i + 1), cx - 40, cy - 22, 6)}${otvet ? text(OTV[i], cx, cy + 37, 4.4) : `<path d="M${cx - 16} ${cy + 37}h32" stroke="#888" stroke-width=".4"/>`}`;
}).join('')}`);
const NABOR = [[['prizma', { n: 3, a: 40, h: 70 }], ['prizma', { n: 6, a: 25, h: 60 }], ['piramida', { n: 4, a: 45, h: 60 }], ['prizma', { n: 5, a: 28, h: 40 }], ['prizma', { n: 4, a: 34, h: 70 }]], 'Найдите развёртку призмы', [3, 0, 4, 1, 2]];

/* ---------- Как сделать: картинки шагов ---------- */
const shagShablon = () => {
  const net = sobrat('prizma', { n: 3, a: 50, h: 80 });
  return [
    fon(`${listochek(net, GOLUBOY, 14, 2, 68)}${nozhnicy(80, 30, 150, 0.6)}`),
    fon(`${telo(net, 6, 8, 88, 84, { t: 0.5, yaw: 0, pitch: 20, cvet: GOLUBOY })}`),
    fon(`${telo(net, 8, 8, 62, 84, { t: 0.82, yaw: -30, pitch: 20, cvet: GOLUBOY })}${klej(84, 40, 24)}`),
    fon(`${ten(54, 90, 32)}${telo(net, 14, 6, 72, 86, { pitch: 18, cvet: GOLUBOY, vniz: true })}`),
  ];
};
const [A, H, X0, Y0] = [18, 30, 23, 41]; // сторона 3 см и высота 5 см в поле 100 × 100
const pryamye = pari(3).map((j) => `<rect x="${X0 + j * A}" y="${Y0}" width="${A}" height="${H}" fill="#dff1fb" stroke="#222" stroke-width=".9"/>`).join('');
const V = (A * sqrt(3)) / 2;
const vershina = (niz) => [X0 + 1.5 * A, niz ? Y0 + H + V : Y0 - V];
const treug = (niz) => `<path d="M${X0 + A} ${niz ? Y0 + H : Y0}h${A}L${vershina(niz).map(f).join(' ')}Z" fill="#dff1fb" stroke="#222" stroke-width=".9" stroke-linejoin="round"/>`;
const shagNachertit = () => {
  const [x, y] = vershina(false);
  const kl = (p, q, o) => klapan(p, q, o, { h: 5, lw: 0.8, skos: 5 });
  const u = [[X0, Y0], [X0 + A, Y0], [X0 + 2 * A, Y0], [X0 + 3 * A, Y0]];
  const n = u.map(([a, b]) => [a, b + H]);
  const c = (niz) => [X0 + 1.5 * A, niz ? Y0 + H + 5 : Y0 - 5];
  return [
    fon(`${pryamye}${t('3 см', X0 + A / 2, Y0 + H + 9, 7, '#b30062')}${t('3 см', X0 + 1.5 * A, Y0 + H + 9, 7, '#b30062')}${t('3 см', X0 + 2.5 * A, Y0 + H + 9, 7, '#b30062')}${t('5 см', X0 - 10, Y0 + H / 2 + 2, 7)}`),
    fon(`${pryamye}<path d="M${f(x - 6)} ${f(y + 1.6)}Q${x} ${f(y - 1)} ${f(x + 5)} ${f(y - 5)}M${f(x + 6)} ${f(y + 1.6)}Q${x} ${f(y - 1)} ${f(x - 5)} ${f(y - 5)}" fill="none" stroke="#b4bac2" stroke-width="1"/><path d="M${X0 + A} ${Y0}L${x} ${f(y)}" stroke="#0a7ea8" stroke-width="1.200"/>${t('3 см', x - 23, y + 8, 6.6, '#0a7ea8')}${cirkul([X0 + A, Y0], [x, y], 17)}`),
    fon(`${treug(false)}${treug(true)}${pryamye}`),
    fon(`${kl(u[0], u[1], [X0, Y0 + 9])}${kl(u[2], u[3], [X0 + 50, Y0 + 9])}${kl(n[0], n[1], [X0, Y0 + 9])}${kl(n[2], n[3], [X0 + 50, Y0 + 9])}${kl(u[3], n[3], [X0, Y0 + 15])}${kl(u[1], vershina(false), c(false))}${kl(vershina(false), u[2], c(false))}${kl(n[1], vershina(true), c(true))}${kl(vershina(true), n[2], c(true))}${treug(false)}${treug(true)}${pryamye}${nozhnicy(84, 26, 150, 0.5)}`),
  ];
};
const shagShest = () => {
  const [cx, cy, r] = [48, 58, 32];
  const v = pari(6).map((i) => [cx + r * cos((PI * i) / 3), cy + r * sin((PI * i) / 3)]);
  const krug = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#222" stroke-width=".9"/>`;
  const metki = v.map((p, i) => { const q = (PI * i) / 3; return `<path d="M${f(cx + (r - 3) * cos(q))} ${f(cy + (r - 3) * sin(q))}L${f(cx + (r + 3) * cos(q))} ${f(cy + (r + 3) * sin(q))}" stroke="#e5007d" stroke-width="1.400"/>`; }).join('');
  const [a, h] = [14, 24];
  const shest = (y0) => putD(pari(6).map((i) => [50 + a * cos((PI * i) / 3), y0 + a * sin((PI * i) / 3)]));
  const st = 'fill="#dff1fb" stroke="#222" stroke-width=".8" stroke-linejoin="round"';
  const [y0, vh] = [38, (a * sqrt(3)) / 2];
  return [
    fon(`${krug}<path d="M${cx} ${cy}h${r}" stroke="#0a7ea8" stroke-width="1.200"/>${t('3 см', cx + 15, cy + 10, 7, '#0a7ea8')}${cirkul([cx, cy], [cx + r, cy], 42)}`),
    fon(`${krug}${metki}<path d="M${v[5].map(f).join(' ')}L${v[4].map(f).join(' ')}" stroke="#0a7ea8" stroke-width="1.200" stroke-dasharray="3 2"/>${cirkul(v[4], v[5], 18)}${strelka('M88 44Q94 58 88 72', 88, 72, 115)}`),
    fon(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#b4bac2" stroke-width=".8"/><path d="${putD(v)}Z" fill="#dff1fb" stroke="#222" stroke-width="1.200" stroke-linejoin="round"/>${t('3 см', cx, cy + r * 0.866 + 9, 7)}`),
    fon(`<path d="${shest(y0 - vh)}Z" ${st}/><path d="${shest(y0 + h + vh)}Z" ${st}/>${pari(6).map((j) => `<rect x="${1 + j * a + a / 2}" y="${y0}" width="${a}" height="${h}" ${st}/>`).join('')}`),
  ];
};

/* ---------- Что на странице ---------- */
export const SPISOK = [
  ...[[3, 5], [4, 8], [5, 10], [6, 6], [6, 10], [3, 12]].map(([a, h]) => belyy(3, a, h)),
  ...[[2, 5], [3, 6], [3, 10], [2.5, 12]].map(([a, h]) => belyy(6, a, h)),
  ...[[4, 3, 8], [4, 5, 9], [5, 3, 7], [5, 4, 5], [8, 2, 7]].map(([n, a, h]) => belyy(n, a, h)),
  srez(3, 4, 4, 8, TSV[0], 0, { yaw: 60 }), srez(4, 4, 4, 7, TSV[1], PI / 4, { yaw: -30 }), srez(6, 3, 4, 8, TSV[4], 0, { yaw: 25 }),
  naklon(3, 4, 7, 3, TSV[5], PI, { yaw: -60 }), naklon(4, 3.5, 7, 3, TSV[3], PI / 4, { yaw: -30 }),
  ...Object.entries(PRIZMY).flatMap(([id, k]) => [false, true].map((chb) => ['igrushki', `prizma-${id}${chb ? '-raskraska' : ''}`, () => listKorpusa(k, chb), () => kartKorpusa(k, chb), `${k.imya}${chb ? ', раскраска' : ''}`, `${k.imya} из бумаги: развёртка призмы${chb ? ', раскраска' : ''}`])),
  dva('nachertite-prizmu', nachertite, 'Начертите сами, по клеткам', 'Развёртка призмы по клеткам: дочертить три прямоугольника и основание'),
  dva('slozhitsya-li-prizma', slozhitsya, 'Сложится ли призма?', 'Задание: какие развёртки сложатся в треугольную призму'),
  dva('naydi-razvertku-prizmy', (o) => soedini(...NABOR, 'chb', o), 'Найдите развёртку', 'Задание: соединить призму с её развёрткой'),
  dva('zadachi-razvertka-prizmy', zadachi, 'Шесть задач с ответами', 'Задачи на развёртку призмы'),
];
export const SHAGI = [['shablon', shagShablon], ['nachertit', shagNachertit], ['shestiugolnik', shagShest]];

/** Большая картинка: призмы на столе. */
const stol = () => {
  const k = (id, x, y, w, h) => `<ellipse cx="${x + w / 2 + 6}" cy="${y + h - 5}" rx="${w * 0.48}" ry="${w * 0.08}" fill="#00000022"/>${naStole(PRIZMY[id], x, y, w, h)}`;
  const l = listKorpusa(PRIZMY.tort, false)[0].replace('<svg', '<svg x="0" y="0"').replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="117" height="166"');
  return `<rect width="540" height="360" fill="#eaf1f6"/>${[70, 142, 214, 286].map((y) => `<path d="M0 ${y}H540" stroke="#d9e4ec" stroke-width="1.500"/>`).join('')}
<g transform="translate(18 16) rotate(-4)"><rect x="4" y="5" width="117" height="166" fill="#0000001c"/><rect width="117" height="166" fill="#fff" stroke="#222"/>${l}</g>
${k('bashnya', 156, 4, 90, 186)}${k('uley', 262, 44, 126, 144)}${k('fonar', 416, 14, 100, 174)}
${k('syr', 12, 226, 160, 118)}${k('tort', 186, 206, 160, 142)}${k('podarok', 364, 204, 156, 144)}`;
};
export const SCENA = ['razvertka-prizmy', stol];
