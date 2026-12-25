// Буквы и цифры для вырезания: алфавиты, готовые надписи, растяжки на флажках, трафареты, каждая буква и цифра отдельно.
// Раскладка та же, что у формы «своя надпись»: site/js/engine/nadpis.js. Контуры букв готовит make-shrifty.mjs.
// node scripts/make-nadpisi.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { f } from './lib/kontury.mjs';
import { klip, nozhnicy, o, snezhok, tenPod, zvyozdochka } from './lib/ukrasheniya.mjs';
import { LAT } from './lib/bukvy.mjs';
import { figury, ochistit, raskladka, stolbik, vSvg } from '../site/js/engine/nadpis.js';
import kruglye from '../site/js/engine/bukvy-kruglye.js';
import pechatnye from '../site/js/engine/bukvy-pechatnye.js';
import shirokie from '../site/js/engine/bukvy-shirokie.js';

const N = { kruglye, pechatnye, shirokie };
const AZBUKA = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const LATINICA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CIFRY = '0123456789';
const DIR = { bukvy: 'site/shablony/bukvy-dlya-vyrezaniya/', cifry: 'site/shablony/cifry-dlya-vyrezaniya/' };

/** Листы А4 с надписью. */
const listy = (t, sh, opt) => {
  const [s, vse] = ochistit(t, N[sh]);
  if (!vse) throw new Error(`в наборе «${sh}» нет буквы из «${t}»`);
  return raskladka(s, N[sh], opt).listy.map((l) => `<svg class="sheet" width="${l.W}mm" height="${l.H}mm" viewBox="0 0 ${l.W} ${l.H}"><rect width="${l.W}" height="${l.H}" fill="#fff"/>${vSvg(figury(l, N[sh], opt))}</svg>`);
};

/* ---------- Картинки карточек ---------- */
const FON = { kontur: '#fff', trafaret: '#fff', cvet: '#eef5fb', uzor: '#eef5fb' };
/** Ряды букв во всю карточку; m — во сколько раз рисунок крупнее карточки: так узор и линии остаются в меру. */
const tolshche = (svg, k) => svg.replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${f(v * k)}"`);
const slovom = (ryady, sh, opt, { m = opt.vid === 'uzor' ? 3 : 1.7, fon = FON[opt.vid], pole = 6 } = {}) => `<rect width="100" height="100" fill="${fon}"/><g transform="translate(${pole} ${pole}) scale(${f(1 / m)})">${tolshche(vSvg(figury({ W: 0, H: 0, bukvy: stolbik(ryady, N[sh], (100 - 2 * pole) * m, (100 - 2 * pole) * m) }, N[sh], { ...opt, podpis: false })), opt.vid === 'kontur' ? 1.8 : 1.3)}</g>`;
/** Флажки на верёвке: x1–x2 по ширине, y — где верёвка привязана, prov — провис. */
const verevka = (slovo, sh, opt, x1, x2, y, { prov = 5, maks = 26, n0 = 0, nit = '#8a6d4b', lw = 0.5 } = {}) => {
  const z = [...slovo].map((c) => (c === ' ' ? '★' : c));
  const w = Math.min(maks, ((x2 - x1) * 0.94) / z.length - 0.6);
  const h = w * 1.42;
  const nach = (x1 + x2) / 2 - (z.length * (w + 0.6)) / 2;
  const yy = (x) => { const t = (x - x1) / (x2 - x1); return y + prov * 4 * t * (1 - t); };
  const shir = Math.max(...z.map((c) => N[sh][c][0]));
  const [verh, niz] = [Math.min(0, ...z.map((c) => N[sh][c][3])), Math.max(100, ...z.map((c) => N[sh][c][4]))];
  const k = Math.min((w * 0.8) / shir, (h * 0.66) / (niz - verh));
  return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 2 * prov} ${x2} ${y}" fill="none" stroke="${nit}" stroke-width="${lw}"/>` + z.map((ch, i) => {
    const cx = nach + (i + 0.5) * (w + 0.6);
    const ugol = (Math.atan2(yy(cx + 1) - yy(cx - 1), 2) * 180) / Math.PI;
    const b = N[sh][ch];
    return `<g transform="translate(${f(cx)} ${f(yy(cx))}) rotate(${f(ugol)})">${vSvg(figury({ W: 0, H: 0, bukvy: [{ ch, n: n0 + i, k, x: (-b[0] * k) / 2, y: h * 0.49 - ((b[3] + b[4]) / 2) * k, flag: { x: -w / 2, y: 0, w, h, zagib: h * 0.07 } }] }, N[sh], { ...opt, vid: 'flazhki', podpis: false })).replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${f(v * (lw / 0.6))}"`)}</g>`;
  }).join('');
};
/** Ряды начинаются ниже лупы, она стоит справа вверху. */
const flazhkami = (ryady, sh, opt) => { let n = 0; const shag = 80 / ryady.length; return `<rect width="100" height="100" fill="#eaf3fb"/>${ryady.map((s, i) => { const g = verevka(s, sh, opt, -2, 102, ryady.length === 1 ? 37 : f(19 + i * shag), { n0: n, prov: 3.4, maks: Math.min(23, (shag - 4) / 1.42) }); n += s.length; return g; }).join('')}`; };

/** Листы стопкой: видно, сколько букв встаёт на лист. */
const pachkoy = (t, sh, opt) => {
  const l = listy(t, sh, opt).slice(0, 3);
  const [, W, H] = l[0].match(/width="([\d.]+)mm" height="([\d.]+)mm"/).map(Number);
  const k = (l.length > 1 ? 80 : 90) / Math.max(W, H);
  const [w, h, s] = [W * k, H * k, l.length - 1];
  return `<rect width="100" height="100" fill="#dfeaf3"/>${l.map((q, i) => [`<svg x="${f(50 - w / 2 - s * 4 + i * 8)}" y="${f(50 - h / 2 + s * 3 - i * 6)}" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${W} ${H}">${tolshche(q.replace(/<svg[^>]*>/, '').replace(/<\/svg>$/, ''), 2.4)}<rect width="${W}" height="${H}" fill="none" stroke="#7d8a96" stroke-width="1.8"/></svg>`, i]).sort((a, b) => b[1] - a[1]).map((q) => q[0]).join('')}`;
};

/* ---------- Список: раздел, имя файла, надпись, начертание, вид, подпись, описание, ряды на картинке (LIST — вместо них сами листы) ---------- */
const LIST = null;
// Первый ряд короче: справа вверху на карточке стоит лупа
const RYADY = ['АБВГ', 'ДЕЁЖЗИ', 'ЙКЛМНО', 'ПРСТУФ', 'ХЦЧШЩ', 'ЪЫЬЭЮЯ'];
const ANGL = ['ABCD', 'EFGHIJ', 'KLMNO', 'PQRST', 'UVWXYZ'];
const MALYE = ['абвгд', 'еёжзийк', 'лмнопрст', 'уфхцч', 'шщъыь', 'эюя'];
const NG = { cvet: 'novyygod' };
const slovo = (id, t, ryady, sh, cv, uz, alt, imya = alt) => [
  ['nadpisi', `nadpis-${id}`, t, sh, { vid: 'uzor', vysota: 120, cvet: cv, uzor: uz }, `${imya}`, `Надпись «${alt}» буквами для вырезания, цветная`, ryady],
  ['rastyazhki', `nadpis-${id}-flazhki`, t, sh, { vid: 'flazhki', vysota: 120, cvet: cv }, `${imya}`, `Растяжка «${alt}» по буквам на флажках`, ryady],
];
const BUKVY = [
  ['alfavit', 'alfavit-krupnyy', AZBUKA, 'kruglye', { vid: 'kontur', vysota: 190, poOdnoy: true }, 'Крупный, 33 листа', 'Весь алфавит для вырезания: каждая буква на листе А4', LIST],
  ['alfavit', 'alfavit-12-sm', AZBUKA, 'kruglye', { vid: 'kontur', vysota: 120 }, 'Буквы 12 см', 'Весь алфавит для вырезания, буквы 12 см', LIST],
  ['alfavit', 'alfavit-8-sm', AZBUKA, 'kruglye', { vid: 'kontur', vysota: 80 }, 'Буквы 8 см', 'Весь алфавит для вырезания, буквы 8 см', LIST],
  ['alfavit', 'alfavit-5-sm', AZBUKA, 'kruglye', { vid: 'kontur', vysota: 50 }, 'Буквы 5 см', 'Весь алфавит для вырезания, буквы 5 см', LIST],
  ['alfavit', 'alfavit-3-sm', AZBUKA, 'kruglye', { vid: 'kontur', vysota: 30 }, 'Буквы 3 см, один лист', 'Весь алфавит для вырезания на одном листе, буквы 3 см', LIST],
  ['alfavit', 'alfavit-pechatnyy', AZBUKA, 'pechatnye', { vid: 'kontur', vysota: 100 }, 'Печатные, 10 см', 'Печатный алфавит для вырезания, буквы 10 см', RYADY],
  ['alfavit', 'alfavit-strochnyy', AZBUKA.toLowerCase(), 'pechatnye', { vid: 'kontur', vysota: 120 }, 'Маленькие буквы', 'Строчные буквы для вырезания, весь алфавит', MALYE],
  ['alfavit', 'alfavit-shirokiy', AZBUKA, 'shirokie', { vid: 'kontur', vysota: 100 }, 'Широкие, 10 см', 'Широкий алфавит для вырезания, буквы 10 см', RYADY],
  ['cvetnye', 'alfavit-cvetnoy', AZBUKA, 'kruglye', { vid: 'cvet', vysota: 120 }, 'Разноцветные, 12 см', 'Разноцветный алфавит для вырезания, буквы 12 см', RYADY],
  ['cvetnye', 'alfavit-cvetnoy-5-sm', AZBUKA, 'kruglye', { vid: 'cvet', vysota: 50 }, 'Разноцветные, 5 см', 'Разноцветный алфавит для вырезания, буквы 5 см', LIST],
  ['cvetnye', 'alfavit-s-uzorom', AZBUKA, 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'raznye' }, 'С узорами, 12 см', 'Красивые буквы с узорами, весь алфавит, 12 см', RYADY],
  ['cvetnye', 'alfavit-snezhinki', AZBUKA, 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'snezhinki', ...NG }, 'Новогодние, 12 см', 'Новогодний алфавит со снежинками, буквы 12 см', RYADY],
  ['cvetnye', 'alfavit-serdechki', AZBUKA, 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'serdechki', cvet: 'rozovyy' }, 'С сердечками, 12 см', 'Розовый алфавит с сердечками, буквы 12 см', RYADY],
  ['cvetnye', 'alfavit-krasnyy', AZBUKA, 'kruglye', { vid: 'cvet', vysota: 120, cvet: 'krasnyy' }, 'Красные, 12 см', 'Красный алфавит для вырезания, буквы 12 см', RYADY],
  ['cvetnye', 'alfavit-uzor-raskrasit', AZBUKA, 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'raznye', cvet: 'bez' }, 'С узорами, раскрасить', 'Буквы с узорами без цвета, раскрасить и вырезать', RYADY],
  ['nadpisi', 'nadpis-s-novym-godom-kontur', 'С НОВЫМ ГОДОМ!', 'kruglye', { vid: 'kontur', vysota: 120 }, 'С Новым годом, контур', 'Надпись «С Новым годом» буквами для вырезания, контур', ['С НОВЫМ', 'ГОДОМ!']],
  ...slovo('s-novym-godom', 'С НОВЫМ ГОДОМ!', ['С НОВЫМ', 'ГОДОМ!'], 'kruglye', 'novyygod', 'snezhinki', 'С Новым годом'),
  ...slovo('s-novym-2027-godom', 'С НОВЫМ 2027 ГОДОМ!', ['С НОВЫМ', '2027', 'ГОДОМ!'], 'kruglye', 'novyygod', 'raznye', 'С Новым 2027 годом'),
  ['nadpisi', 'nadpis-s-dnyom-rozhdeniya-kontur', 'С ДНЁМ РОЖДЕНИЯ!', 'kruglye', { vid: 'kontur', vysota: 120 }, 'С днём рождения, контур', 'Надпись «С днём рождения» буквами для вырезания, контур', ['С ДНЁМ', 'РОЖДЕНИЯ!']],
  ...slovo('s-dnyom-rozhdeniya', 'С ДНЁМ РОЖДЕНИЯ!', ['С ДНЁМ', 'РОЖДЕНИЯ!'], 'kruglye', 'raznye', 'konfetti', 'С днём рождения'),
  ...slovo('pozdravlyaem', 'ПОЗДРАВЛЯЕМ!', ['ПОЗДРАВ', 'ЛЯЕМ!'], 'kruglye', 'raznye', 'zvyozdy', 'Поздравляем!'),
  ...slovo('s-yubileem', 'С ЮБИЛЕЕМ!', ['С', 'ЮБИЛЕЕМ!'], 'kruglye', 'zoloto', 'goroh', 'С юбилеем'),
  ...slovo('23-fevralya', 'С 23 ФЕВРАЛЯ!', ['С 23', 'ФЕВРАЛЯ!'], 'kruglye', 'trikolor', 'zvyozdy', 'С 23 Февраля'),
  ...slovo('8-marta', 'С 8 МАРТА ♥', ['С 8', 'МАРТА', '♥'], 'kruglye', 'rozovyy', 'serdechki', 'С 8 Марта'),
  ...slovo('den-pobedy', 'С ДНЁМ ПОБЕДЫ!', ['С ДНЁМ', 'ПОБЕДЫ!'], 'pechatnye', 'krasnyy', 'zvyozdy', 'С Днём Победы'),
  ...slovo('s-dnyom-materi', 'С ДНЁМ МАТЕРИ ♥', ['С ДНЁМ', 'МАТЕРИ', '♥'], 'kruglye', 'rozovyy', 'goroh', 'С Днём матери'),
  ...slovo('vypusknoy-2027', 'ВЫПУСКНОЙ 2027', ['ВЫПУСКНОЙ', '2027'], 'kruglye', 'goluboy', 'zvyozdy', 'Выпускной 2027'),
  ...slovo('s-dnyom-znaniy', 'С ДНЁМ ЗНАНИЙ!', ['С ДНЁМ', 'ЗНАНИЙ!'], 'kruglye', 'raznye', 'kletka', 'С Днём знаний'),
  ...slovo('dobro-pozhalovat', 'ДОБРО ПОЖАЛОВАТЬ!', ['ДОБРО', 'ПОЖАЛО', 'ВАТЬ!'], 'kruglye', 'raznye', 'poloski', 'Добро пожаловать'),
  ...slovo('mama', 'МАМА ♥', ['МАМА', '♥'], 'kruglye', 'krasnyy', 'serdechki', 'Мама'),
  ['rastyazhki', 'alfavit-flazhki', AZBUKA, 'kruglye', { vid: 'flazhki', vysota: 80 }, 'Весь алфавит', 'Весь алфавит на флажках, четыре на листе', ['АБВГ', 'ДЕЁЖ']],
  ['rastyazhki', 'alfavit-flazhki-raskrasit', AZBUKA, 'kruglye', { vid: 'flazhki', vysota: 80, cvet: 'bez' }, 'Алфавит, раскрасить', 'Весь алфавит на флажках без цвета, раскрасить', ['АБВГ', 'ДЕЁЖ']],
  ['trafaret', 'alfavit-trafaret-12-sm', AZBUKA, 'kruglye', { vid: 'trafaret', vysota: 120 }, 'Буквы 12 см', 'Трафарет букв, весь алфавит, 12 см', LIST],
  ['trafaret', 'alfavit-trafaret-8-sm', AZBUKA, 'kruglye', { vid: 'trafaret', vysota: 80 }, 'Буквы 8 см', 'Трафарет букв, весь алфавит, 8 см', RYADY],
  ['trafaret', 'alfavit-trafaret-4-sm', AZBUKA, 'kruglye', { vid: 'trafaret', vysota: 40 }, 'Буквы 4 см', 'Трафарет букв, весь алфавит, 4 см', LIST],
  ['trafaret', 'nadpis-s-novym-godom-trafaret', 'С НОВЫМ ГОДОМ', 'kruglye', { vid: 'trafaret', vysota: 60 }, 'С Новым годом, на окно', 'Трафарет «С Новым годом» на окно', ['С НОВЫМ', 'ГОДОМ']],
  ['angliyskie', 'alfavit-angliyskiy', LATINICA, 'kruglye', { vid: 'kontur', vysota: 120 }, 'Контур, 12 см', 'Английский алфавит для вырезания, буквы 12 см', ANGL],
  ['angliyskie', 'alfavit-angliyskiy-5-sm', LATINICA, 'kruglye', { vid: 'kontur', vysota: 50 }, 'Контур, 5 см', 'Английский алфавит для вырезания, буквы 5 см', LIST],
  ['angliyskie', 'alfavit-angliyskiy-cvetnoy', LATINICA, 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'raznye' }, 'С узорами, 12 см', 'Английские буквы с узорами, весь алфавит, 12 см', ANGL],
  ['angliyskie', 'alfavit-angliyskiy-trafaret', LATINICA, 'kruglye', { vid: 'trafaret', vysota: 80 }, 'Трафарет, 8 см', 'Трафарет английских букв, весь алфавит, 8 см', ANGL],
  ['angliyskie', 'nadpis-happy-new-year', 'HAPPY NEW YEAR!', 'kruglye', { vid: 'flazhki', vysota: 120, ...NG }, 'Happy New Year', 'Растяжка Happy New Year на флажках', ['HAPPY', 'NEW', 'YEAR!']],
  ['angliyskie', 'nadpis-happy-birthday', 'HAPPY BIRTHDAY!', 'kruglye', { vid: 'flazhki', vysota: 120 }, 'Happy Birthday', 'Растяжка Happy Birthday на флажках', ['HAPPY', 'BIRTH', 'DAY!']],
  ...[...AZBUKA].map((c) => ['otdelno', `vyrez-bukva-${LAT[c]}`, c, 'kruglye', { vid: 'kontur', vysota: 240, poOdnoy: true }, `Буква ${c}`, `Буква ${c} для вырезания: шаблон А4`, [c]]),
];

const R10 = ['012', '3456', '789'];
const UZ = ['raznye', 'goroh', 'poloski', 'kletka', 'serdechki', 'zvyozdy', 'snezhinki', 'konfetti'];
const CV = ['krasnyy', 'fioletovyy', 'goluboy', 'zelenyy', 'krasnyy', 'siniy', 'rozovyy', 'zelenyy', 'fioletovyy', 'goluboy'];
const CIFRY_VSE = [
  ['god', 'cifry-2027-kontur', '2027', 'kruglye', { vid: 'kontur', vysota: 180 }, 'Контур, 18 см', 'Цифры 2027 для вырезания, контур, 18 см', ['20', '27']],
  ['god', 'cifry-2027-snezhinki', '2027', 'kruglye', { vid: 'uzor', vysota: 180, uzor: 'snezhinki', ...NG }, 'Со снежинками, 18 см', 'Цифры 2027 со снежинками для вырезания, 18 см', ['20', '27']],
  ['god', 'cifry-2027-cvetnye', '2027', 'kruglye', { vid: 'uzor', vysota: 180, uzor: 'raznye' }, 'Разноцветные, 18 см', 'Цифры 2027 разноцветные для вырезания, 18 см', ['20', '27']],
  ['god', 'cifry-2027-zolotye', '2027', 'shirokie', { vid: 'uzor', vysota: 180, uzor: 'zvyozdy', cvet: 'zoloto' }, 'Золотые, широкие', 'Цифры 2027 золотые, широкие, для вырезания', ['20', '27']],
  ['god', 'cifry-2027-karamel', '2027', 'kruglye', { vid: 'uzor', vysota: 180, uzor: 'poloski', cvet: 'krasnyy' }, 'Как леденец, 18 см', 'Цифры 2027 в красную полоску, 18 см', ['20', '27']],
  ['god', 'cifry-2027-na-odnom-liste', '2027', 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'snezhinki', cvet: 'goluboy' }, 'На одном листе, 12 см', 'Цифры 2027 на одном листе А4, 12 см', LIST],
  ['god', 'cifry-2027-odin-list-kontur', '2027', 'kruglye', { vid: 'kontur', vysota: 120 }, 'Контур, один лист', 'Цифры 2027 на одном листе А4, контур, 12 см', LIST],
  ['god', 'cifry-2027-raskrasit', '2027', 'kruglye', { vid: 'uzor', vysota: 180, uzor: 'raznye', cvet: 'bez' }, 'С узором, раскрасить', 'Цифры 2027 с узором, раскрасить и вырезать', ['20', '27']],
  ['god', 'cifry-2027-trafaret', '2027', 'kruglye', { vid: 'trafaret', vysota: 180 }, 'Трафарет на окно, 18 см', 'Трафарет 2027 на окно, цифры 18 см', ['20', '27']],
  ['god', 'cifry-2027-trafaret-odin-list', '2027', 'kruglye', { vid: 'trafaret', vysota: 120 }, 'Трафарет, один лист', 'Трафарет 2027 на окно, один лист А4, 12 см', LIST],
  ['god', 'cifry-2027-flazhki', '★2027★', 'kruglye', { vid: 'flazhki', vysota: 120, ...NG }, 'На флажках', 'Гирлянда 2027 на флажках', ['2027']],
  ['nabory', 'cifry-krupnye', CIFRY, 'kruglye', { vid: 'kontur', vysota: 190, poOdnoy: true }, 'Крупные, 10 листов', 'Цифры от 0 до 9 для вырезания, каждая на листе А4', LIST],
  ['nabory', 'cifry-12-sm', CIFRY, 'kruglye', { vid: 'kontur', vysota: 120 }, 'Цифры 12 см', 'Цифры от 0 до 9 для вырезания, 12 см', R10],
  ['nabory', 'cifry-8-sm', CIFRY, 'kruglye', { vid: 'kontur', vysota: 80 }, 'Цифры 8 см', 'Цифры от 0 до 9 для вырезания, 8 см', LIST],
  ['nabory', 'cifry-5-sm', CIFRY.repeat(2), 'kruglye', { vid: 'kontur', vysota: 48 }, 'Цифры 5 см, два набора', 'Цифры от 0 до 9 для вырезания на одном листе, 5 см', LIST],
  ['nabory', 'cifry-3-sm', CIFRY.repeat(5), 'kruglye', { vid: 'kontur', vysota: 30 }, 'Цифры 3 см, пять наборов', 'Маленькие цифры от 0 до 9 для вырезания, 3 см', LIST],
  ['nabory', 'cifry-pechatnye', CIFRY, 'pechatnye', { vid: 'kontur', vysota: 120 }, 'Печатные, 12 см', 'Печатные цифры от 0 до 9 для вырезания, 12 см', R10],
  ['nabory', 'cifry-shirokie', CIFRY, 'shirokie', { vid: 'kontur', vysota: 120 }, 'Широкие, 12 см', 'Широкие цифры от 0 до 9 для вырезания, 12 см', R10],
  ['nabory', 'cifry-i-znaki', `${CIFRY}+-=`, 'kruglye', { vid: 'kontur', vysota: 80 }, 'Со знаками + − =', 'Цифры и знаки плюс, минус, равно для вырезания', ['01234', '56789', '+-=']],
  ['cvetnye', 'cifry-cvetnye', CIFRY, 'kruglye', { vid: 'cvet', vysota: 120 }, 'Разноцветные, 12 см', 'Цветные цифры от 0 до 9 для вырезания, 12 см', R10],
  ['cvetnye', 'cifry-s-uzorom', CIFRY, 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'raznye' }, 'С узорами, 12 см', 'Красивые цифры с узорами от 0 до 9, 12 см', R10],
  ['cvetnye', 'cifry-cvetnye-5-sm', CIFRY.repeat(2), 'kruglye', { vid: 'cvet', vysota: 48 }, 'Разноцветные, 5 см', 'Цветные цифры от 0 до 9 на одном листе, 5 см', LIST],
  ['cvetnye', 'cifry-cvetnye-i-znaki', `${CIFRY}+-=`, 'kruglye', { vid: 'cvet', vysota: 80 }, 'Цветные со знаками', 'Цветные цифры и знаки плюс, минус, равно', ['01234', '56789', '+-=']],
  ['cvetnye', 'cifry-uzor-raskrasit', CIFRY, 'kruglye', { vid: 'uzor', vysota: 120, uzor: 'raznye', cvet: 'bez' }, 'С узорами, раскрасить', 'Цифры с узорами без цвета, раскрасить и вырезать', R10],
  ['cvetnye', 'cifry-flazhki', CIFRY, 'kruglye', { vid: 'flazhki', vysota: 80 }, 'На флажках', 'Цифры от 0 до 9 на флажках', ['0123', '4567']],
  ['trafaret', 'cifry-trafaret-18-sm', CIFRY, 'kruglye', { vid: 'trafaret', vysota: 180 }, 'Цифры 18 см', 'Трафарет цифр от 0 до 9, 18 см', LIST],
  ['trafaret', 'cifry-trafaret-9-sm', CIFRY, 'kruglye', { vid: 'trafaret', vysota: 90 }, 'Цифры 9 см', 'Трафарет цифр от 0 до 9, 9 см', R10],
  ['trafaret', 'cifry-trafaret-4-sm', CIFRY.repeat(2), 'kruglye', { vid: 'trafaret', vysota: 40 }, 'Цифры 4 см', 'Трафарет цифр от 0 до 9 на одном листе, 4 см', LIST],
  ...['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '0'].map((c) => ['prazdnik', `vyrez-cifra-${c}-prazdnik`, c, 'kruglye', { vid: 'uzor', vysota: c === '10' ? 190 : 240, uzor: c === '1' ? 'goroh' : UZ[1 + (Number(c) * 3) % 7], cvet: c === '10' ? 'raznye' : CV[c] }, `${c === '10' ? 'Число' : 'Цифра'} ${c}`, `${c === '10' ? 'Число' : 'Цифра'} ${c} на день рождения: шаблон А4`, [c]]),
  ...[...CIFRY, '10'].map((c) => ['otdelno', `vyrez-cifra-${c}`, c, 'kruglye', { vid: 'kontur', vysota: c === '10' ? 190 : 240 }, `${c === '10' ? 'Число' : 'Цифра'} ${c}`, `${c === '10' ? 'Число' : 'Цифра'} ${c} для вырезания: шаблон А4`, [c]]),
];

/* ---------- Шаги и большие картинки ---------- */
/** Буква на картинке: x, y — левый верхний угол заглавной, h — её высота, m — во сколько раз мельче узор. */
const bukva = (ch, x, y, h, opt, { n = 0, a = 0, sh = 'kruglye', m = 1, lw = 1 } = {}) => { const k = h / 100; const w = N[sh][ch][0] * k; return `<g transform="translate(${f(x + w / 2)} ${f(y + h / 2)}) rotate(${a}) scale(${f(1 / m)})">${vSvg(figury({ W: 0, H: 0, bukvy: [{ ch, n, k: k * m, x: (-w * m) / 2, y: (-h * m) / 2 }] }, N[sh], { ...opt, podpis: false })).replace(/stroke-width="([\d.]+)"/g, (q, v) => `stroke-width="${f(v * lw)}"`)}</g>`; };
const fonK = (inner, fon = '#eaf3fb') => `<rect width="100" height="100" fill="${fon}"/>${inner}`;
const bumaga = (x, y, w, h, a, inner) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${1.4}" y="${1.8}" width="${w}" height="${h}" fill="#24425c" opacity=".16"/><rect width="${w}" height="${h}" fill="#fff" ${o(0.6)}/>${inner}</g>`;
const U = (uzor, cvet) => ({ vid: 'uzor', uzor, cvet });
const SHAGI = (kto) => {
  const [odna, krug, ryad, flagi] = { bukvy: ['А', 'О', 'МИР', 'УРА!'], cifry: ['5', '0', '123', '2027'] }[kto];
  const w = N.kruglye[krug][0] * 0.72;
  const h = Math.min(36, (78 - 5 * (ryad.length - 1)) / ([...ryad].reduce((n, c) => n + N.kruglye[c][0], 0) / 100));
  const shiriny = [...ryad].map((c) => (N.kruglye[c][0] * h) / 100);
  let x = 50 - (shiriny.reduce((p, q) => p + q, 0) + 5 * (ryad.length - 1)) / 2;
  return [
    fonK(bumaga(24, 8, 58, 82, -4, bukva(odna, 29 - N.kruglye[odna][0] * 0.21, 18, 42, { vid: 'kontur' }, { m: 1.6 })) + nozhnicy(66, 77, -140, 0.72)),
    // Согнута поперёк: надрез на сгибе открывает серединку
    fonK(`<g transform="translate(47 54)">${klip('M-46 -46H46V0H-46Z', `<path d="${N.kruglye[krug][1]}" transform="translate(${f(-w / 2)} -36) scale(.72)" fill="none" stroke="#8ba3b8" stroke-width="1.100" stroke-dasharray="3 2.400"/>`)}${klip('M-46 0H46V46H-46Z', `<ellipse rx="${f(w / 2 - 4)}" ry="33" fill="#fff"/>${bukva(krug, -w / 2, -36, 72, { vid: 'cvet', cvet: 'zheltyy' }, { lw: 1.5 })}`)}<path d="M${f(-w / 2)} 0H${f(w / 2)}" ${o(1.3)}/><path d="M0 0V13" stroke="#e8415a" stroke-width="1.800" stroke-dasharray="3 2"/></g>` + nozhnicy(47, 31, 90, 0.6) + '<path d="M84 26Q95 47 86 66M80 60.500L85.500 67L92 61.500" fill="none" stroke="#3a78bd" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>'),
    fonK(`<path d="M4 71H96" stroke="#e8415a" stroke-width=".9"/>${[4, 96].map((u) => `<circle cx="${u}" cy="71" r="2" fill="#e8415a" ${o(0.6)}/>`).join('')}` + [...ryad].map((c, i) => { const g = bukva(c, x, 71 - h, h, U(['serdechki', 'goroh', 'poloski'][i], ['krasnyy', 'goluboy', 'zelenyy'][i]), { m: 2, lw: 1.4 }); x += shiriny[i] + 5; return g; }).join(''), '#f6efe0'),
    fonK(verevka(flagi, 'kruglye', { cvet: 'raznye' }, -3, 103, 26, { prov: 9, maks: 23, lw: 0.9 })),
  ];
};
/** Буквы в ряд на одной линии: x0 — откуда, niz — где стоят. */
const ryadom = (list, x0, niz, h, zazor) => { let x = x0; return list.map(([c, uz, cv]) => { const g = bukva(c, x, niz - h, h, U(uz, cv), { m: 1.1, lw: 1.5 }); x += N.kruglye[c][0] * (h / 100) + zazor; return g; }).join(''); };
const SCENA = {
  bukvy: () => `<rect width="540" height="360" fill="#dcedf7"/><path d="M0 276H540V360H0Z" fill="#e8c9a0"/><path d="M0 276H540" stroke="#c99f6e" stroke-width="3"/>
  ${verevka('С НОВЫМ', 'kruglye', NG, -10, 550, 14, { prov: 15, maks: 58, lw: 1.3 })}
  ${tenPod(178, 312, 168, 9)}${ryadom([['А', 'goroh', 'krasnyy'], ['Б', 'poloski', 'goluboy'], ['В', 'zvyozdy', 'zelenyy']], 16, 310, 134, 12)}
  ${bumaga(384, 150, 116, 164, 6, bukva('Ж', 10, 36, 88, { vid: 'kontur' }, { lw: 1.4 }))}${nozhnicy(486, 306, -150, 1.4)}
  ${bukva('♥', 336, 322, 24, { vid: 'cvet', cvet: 'rozovyy' }, { a: -14, lw: 2 })}${bukva('★', 26, 322, 26, { vid: 'cvet', cvet: 'zoloto' }, { a: 12, lw: 2 })}`,
  cifry: () => `<defs><linearGradient id="noch" x2="0" y2="1"><stop stop-color="#1e3a6e"/><stop offset="1" stop-color="#5a86bf"/></linearGradient></defs><rect width="540" height="360" fill="url(#noch)"/>${Array.from({ length: 34 }, (_, i) => snezhok((i * 131) % 540, (i * 71) % 262, 2.4 + (i % 3) * 1.4, '#fff', 'cvet', 0.5)).join('')}
  <path d="M0 290H540V360H0Z" fill="#e8c9a0"/><path d="M0 290H540" stroke="#c99f6e" stroke-width="3"/>
  ${[['2', 26, 40], ['0', 152, 58], ['2', 288, 48], ['7', 414, 62]].map(([c, x, y], i) => `<path d="M${x + 48} 0V${y + 6}" stroke="#dbe6f3" stroke-width="1.2"/>${bukva(c, x, y, 146, U(['snezhinki', 'poloski', 'zvyozdy', 'goroh'][i], ['krasnyy', 'zelenyy', 'zoloto', 'goluboy'][i]), { a: [-4, 3, -2, 4][i], m: 1.1, lw: 1.5 })}`).join('')}
  ${tenPod(86, 338, 40, 7)}${bukva('5', 54, 254, 82, U('konfetti', 'fioletovyy'), { m: 1.3, lw: 1.6 })}${bumaga(214, 262, 112, 80, -3, `${['1', '2', '3'].map((c, i) => bukva(c, 12 + i * 33, 20, 38, { vid: 'kontur' }, { lw: 1.2 })).join('')}`)}${nozhnicy(356, 312, 162, 1.3)}${tenPod(462, 338, 40, 7)}${bukva('8', 428, 254, 82, U('serdechki', 'rozovyy'), { m: 1.3, lw: 1.6 })}${zvyozdochka(160, 326, 11, '#ffd23f', 'cvet', 1)}`,
};
const kartinka = ([, , t, sh, opt, , , slova]) => { const ryady = slova?.map((s) => ochistit(s, N[sh])[0]); return !ryady ? pachkoy(t, sh, opt) : opt.vid === 'flazhki' ? flazhkami(ryady, sh, opt) : slovom(ryady, sh, opt, ryady.join('').length === 1 ? { pole: 9, m: opt.vid === 'uzor' ? 2 : 1.2 } : ryady.join('').length > 30 ? { m: opt.cvet === 'bez' ? 3.4 : opt.vid === 'uzor' ? 6 : 2.4, pole: 4 } : {}); };
const NABORY = [['bukvy', BUKVY, 'bukvy-dlya-vyrezaniya'], ['cifry', CIFRY_VSE, 'cifry-dlya-vyrezaniya']];

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const kv = (svg, s = 230) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="background:#fff">${svg}</svg>`;
  const vse = NABORY.flatMap(([kto, l]) => l.map((x) => [kto, x]));
  const out = (process.argv[4] ?? '').split(',').flatMap((k) => (k === 'shagi' ? ['bukvy', 'cifry'].flatMap(SHAGI).map((s) => kv(s, 460)) : k.startsWith('scena-') ? [`<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA[k.slice(6)]()}</svg>`] : k.startsWith('=') ? vse.filter(([kto, x]) => x[1].includes(k.slice(1)) || `${kto}-${x[0]}` === k.slice(1)).map(([, x]) => kv(kartinka(x))) : vse.filter(([, x]) => x[1] === k).flatMap(([, x]) => listy(x[2], x[3], x[4]).map((s) => s.replace(/width="([\d.]+)mm" height="([\d.]+)mm"/, (m, w, h) => `width="${w * 1.3}" height="${h * 1.3}"`)))));
  await pg.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888;align-items:flex-start}</style>${out.join('')}`);
  await pg.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}

const only = process.argv[2];
const jobs = [];
const stranicy = [];
for (const [kto, spisok, imya] of NABORY) {
  const D = DIR[kto];
  mkdirSync(D, { recursive: true });
  const cards = {};
  for (const x of spisok) {
    const [razdel, id, t, sh, opt, label, alt] = x;
    (cards[razdel] ??= []).push(card(id, label, alt));
    if (only && !id.includes(only)) continue;
    jobs.push(async (pg) => { await writePdf(pg, `${D}${id}.pdf`, alt, listy(t, sh, opt)); await writeWebp(pg, `${D}${id}.webp`, kartinka(x)); });
  }
  if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${D}${imya}.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA[kto]()}</svg>`, 1200, 800));
  if (!only || only === 'shagi') SHAGI(kto).forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${D}shag-${i + 1}.webp`, s)));
  stranicy.push([`${D}index.html`, cards, spisok.length]);
}
await run(jobs);
for (const [file, cards, n] of stranicy) {
  if (existsSync(file)) fillPics(file, cards);
  console.log(file, 'карточек', n, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));
}
