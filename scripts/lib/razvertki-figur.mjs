// Страница «Развёртки фигур»: что на ней лежит.
import { B, C, kartFigury, listFigury, plakat, shagi, soedini, SOEDINI, telo, TSVET } from './razvertki-listy.mjs';
import { listikom } from './kontury.mjs';
import { sobrat } from '../../site/js/engine/razvertki.js';
import { karandash } from './stol.mjs';

export const DIR = 'site/shablony/razvertki-figur/';
/** Цветной лист и контурный: [раздел, имя файла, фигура, размеры, подпись, описание, настройки]. */
const para = (razdel, id, fig, r, name, alt, o = {}) => [C, B].map((m) => [razdel, `${id}${m === C ? '' : '-kontur'}`, () => listFigury(fig, r, m, o), () => kartFigury(fig, r, m, o), `${name}${m === C ? '' : ', контур'}`, `${alt}${m === C ? '' : ', контур без заливки'}`]);
const N = { nomera: true };
export const SPISOK = [
  ...para('kub', 'razvertka-kuba-5-cm', 'kub', { a: 50 }, 'Куб, ребро 5 см', 'Развёртка куба с клапанами, ребро 5 см'),
  ...para('kub', 'razvertka-parallelepipeda', 'paral', { a: 80, b: 40, h: 50 }, 'Параллелепипед 8 × 4 × 5 см', 'Развёртка прямоугольного параллелепипеда с клапанами'),
  ...para('prizma', 'razvertka-treugolnoy-prizmy', 'prizma', { n: 3, a: 50, h: 90 }, 'Треугольная призма', 'Развёртка треугольной призмы для склеивания'),
  ...para('prizma', 'razvertka-chetyrehugolnoy-prizmy', 'prizma', { n: 4, a: 40, h: 90 }, 'Четырёхугольная призма', 'Развёртка четырёхугольной призмы для склеивания'),
  ...para('prizma', 'razvertka-pyatiugolnoy-prizmy', 'prizma', { n: 5, a: 35, h: 80 }, 'Пятиугольная призма', 'Развёртка пятиугольной призмы для склеивания'),
  ...para('prizma', 'razvertka-shestiugolnoy-prizmy', 'prizma', { n: 6, a: 30, h: 80 }, 'Шестиугольная призма', 'Развёртка шестиугольной призмы для склеивания'),
  ...para('piramida', 'razvertka-treugolnoy-piramidy', 'piramida', { n: 3, a: 60, h: 70 }, 'Треугольная пирамида', 'Развёртка треугольной пирамиды для склеивания'),
  ...para('piramida', 'razvertka-chetyrehugolnoy-piramidy', 'piramida', { n: 4, a: 50, h: 60 }, 'Четырёхугольная пирамида', 'Развёртка четырёхугольной пирамиды для склеивания'),
  ...para('piramida', 'razvertka-pyatiugolnoy-piramidy', 'piramida', { n: 5, a: 40, h: 60 }, 'Пятиугольная пирамида', 'Развёртка пятиугольной пирамиды для склеивания'),
  ...para('piramida', 'razvertka-shestiugolnoy-piramidy', 'piramida', { n: 6, a: 35, h: 60 }, 'Шестиугольная пирамида', 'Развёртка шестиугольной пирамиды для склеивания'),
  ...para('piramida', 'razvertka-usechennoy-piramidy', 'uspiramida', { n: 4, a: 60, b: 30, h: 50 }, 'Усечённая пирамида', 'Развёртка усечённой четырёхугольной пирамиды для склеивания'),
  ...para('kruglye', 'razvertka-cilindra', 'cilindr', { d: 50, h: 80 }, 'Цилиндр 5 × 8 см', 'Развёртка цилиндра с зубчиками для склеивания'),
  ...para('kruglye', 'razvertka-konusa', 'konus', { d: 70, h: 90 }, 'Конус 7 × 9 см', 'Развёртка конуса с зубчиками для склеивания'),
  ...para('kruglye', 'razvertka-usechennogo-konusa', 'uskonus', { d: 70, d2: 40, h: 60 }, 'Усечённый конус', 'Развёртка усечённого конуса для склеивания'),
  ...para('mnogogranniki', 'razvertka-tetraedra', 'tetraedr', { a: 80 }, 'Тетраэдр', 'Развёртка тетраэдра для склеивания', N),
  ...para('mnogogranniki', 'razvertka-oktaedra', 'oktaedr', { a: 60 }, 'Октаэдр', 'Развёртка октаэдра для склеивания, клапаны с номерами', N),
  ...para('mnogogranniki', 'razvertka-dodekaedra', 'dodekaedr', { a: 32 }, 'Додекаэдр', 'Развёртка додекаэдра для склеивания, клапаны с номерами', N),
  ...para('mnogogranniki', 'razvertka-ikosaedra', 'ikosaedr', { a: 45 }, 'Икосаэдр', 'Развёртка икосаэдра для склеивания, клапаны с номерами', N),
  ...[C, B].map((m) => ['plakat', `figury-i-ih-razvertki${m === C ? '' : '-kontur'}`, () => [plakat(m)], () => listikom(plakat(m)), `Плакат: 12 фигур и развёртки${m === C ? '' : ', контур'}`, `Плакат: геометрические фигуры, их развёртки и формулы${m === C ? '' : ', чёрно-белый'}`]),
  ...SOEDINI.map(([nabor, zag, poryadok], i) => ['plakat', `naydi-razvertku-${i + 1}`, () => [soedini(nabor, zag, poryadok, B), soedini(nabor, zag, poryadok, B, true)], () => listikom(soedini(nabor, zag, poryadok, B)), i ? 'Найди развёртку, посложнее, с ответами' : 'Найди развёртку, с ответами', `Задание: соедините фигуру с её развёрткой${i ? ', шесть фигур' : ', пять фигур'}, на втором листе ответы`]),
];
export const SHAGI = [['kak-skleit', shagi]];

/** Большая картинка: фигуры на столе, рядом лист с развёрткой. */
const stol = () => {
  const ten = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.2}" fill="#00000022"/>`;
  const fig = (id, r, x, y, w, h, yaw) => `${ten(x + w / 2 + 5, y + h - 4, w * 0.46)}${telo(sobrat(id, r), x, y, w, h, { cvet: TSVET[id], pitch: 20, ...(yaw && { yaw }) })}`;
  const list = (id, r, x, y, w, h, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="4" y="5" width="${w}" height="${h}" fill="#0000001c"/><rect width="${w}" height="${h}" rx="1.500" fill="#fff" stroke="#222" stroke-width="1"/>${telo(sobrat(id, r), 6, 6, w - 12, h - 12, { t: 0, yaw: 0, pitch: 0, cvet: TSVET[id] })}</g>`;
  return `<rect width="540" height="360" fill="#f4e6cf"/>${[60, 130, 200, 270, 340].map((y) => `<path d="M0 ${y}H540" stroke="#ead7b8" stroke-width="1.500"/>`).join('')}
${list('dodekaedr', {}, 26, 22, 118, 150, -5)}${list('konus', {}, 190, 14, 150, 104, 3)}${list('kub', {}, 396, 24, 126, 96, -3)}
${fig('cilindr', { d: 50, h: 85 }, 142, 118, 74, 118)}${fig('dodekaedr', {}, 236, 126, 100, 100)}${fig('prizma', { n: 6, a: 30, h: 75 }, 352, 122, 82, 112)}${fig('ikosaedr', {}, 442, 138, 88, 92)}
${fig('kub', {}, 24, 200, 124, 124, -34)}${fig('konus', { d: 70, h: 95 }, 166, 206, 104, 130)}${fig('piramida', { n: 4, a: 60, h: 62 }, 282, 224, 122, 112, -28)}${fig('oktaedr', {}, 416, 222, 100, 118, -24)}${karandash(170, 344, -3, '#e0354a')}`;
};
export const SCENA = ['razvertki-figur', stol];
