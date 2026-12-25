// Правила чтения ребусов с примерами, памятка на листе А4 и картинки страниц «Ребусы» и «Генератор ребусов».
import { readFileSync } from 'node:fs';
import { narisovat, NOTY, razbor, vSvg } from '../../site/js/engine/rebus.js';
import { H, stroki, W } from '../../site/js/engine/rebus-list.js';

export const R = JSON.parse(readFileSync(new URL('../../site/shablony/generator-rebusov/kartinki.json', import.meta.url), 'utf8'));

/** id, заголовок, объяснение, пример и ответ. */
export const PRAVILA = [
  ['kartinka', 'Картинка и буквы', 'Назовите картинку и читайте всё подряд, слева направо.', 'дом +ик', 'домик'],
  ['zapyataya-szadi', 'Запятая после картинки', 'Уберите букву в конце слова. Две запятые убирают две буквы.', "гора' +ка", 'горка'],
  ['zapyataya-speredi', 'Запятая перед картинкой', 'Уберите букву в начале слова: из сушки остаётся «ушка».', "рак 'сушка", 'ракушка'],
  ['chislo', 'Число', 'Читайте его словом: 7 — это «семь», 100 — это «сто», 40 — это «сорок».', '#7 +я', 'семья'],
  ['zamena', 'Знак равенства', 'К = П: в слове «куст» вместо «к» читайте «п».', "куст:к=п 'дыня", 'пустыня'],
  ['vverh-nogami', 'Картинка вверх ногами', 'Читайте слово с конца: из «кот» выходит «ток».', '+по ~кот', 'поток'],
  ['vnutri', 'Что-то внутри буквы', 'Добавьте «в»: рот нарисован в букве О, выходит «в-о-рот».', 'в(о|рот) +ник', 'воротник'],
  ['na-i-pod', 'Одно над другим', 'Добавьте «под» или «на»: под У стоит ШКА, выходит «под-у-шка».', 'под(+у|+шка)', 'подушка'],
  ['noty', 'Ноты', 'Читайте название ноты. В скрипичном ключе нота на нижней добавочной линейке зовётся «до».', '@до рога', 'дорога'],
].map(([id, n, t, z, slovo]) => ({ id, n, t, z, slovo, chasti: razbor(z) }));

/** На странице съёмки у text свои стили, атрибуты им уступают. */
export const tekst = (s) => s.replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g, 'style="text-anchor:$1;font-weight:$2;fill:$3"');
const svg = (list, okno, w, h, cherez = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${okno.join(' ')}" style="font-family:PT">${cherez}${tekst(vSvg(list))}</svg>`;
export const svgLista = (list, w = 480, h = 679) => svg(list, [0, 0, W, H], w, h, `<rect width="${W}" height="${H}" fill="#fff"/>`);
/** Пример к правилу: ребус и ответ под ним, 640 × 360. */
export const svgPravila = ({ chasti, slovo }) => svg([...narisovat(chasti, R, [6, 5, 116, 43], { bolshe: 40, lw: 0.7 }), { t: slovo.toUpperCase(), x: 64, y: 64.5, size: 9.5, c: '#c2185b' }], [0, 0, 128, 72], 640, 360, '<rect width="128" height="72" fill="#fff"/>');
const ramka = (y, h) => `<rect x="3" y="${y}" width="94" height="${h}" rx="2.500" fill="#fff" stroke="#222" stroke-width=".8"/>`;
const nachalo = (w, h, vys, fon) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 100 ${vys}" style="font-family:PT"><rect width="100" height="${vys}" fill="${fon}"/>`;
/** Квадратная карточка: два ребуса один под другим. */
export const svgKarty = (dva, fon) => `${nachalo(480, 480, 100, fon)}${dva.map((z, i) => `${ramka(3.5 + i * 47.5, 45.500)}${tekst(vSvg(narisovat(razbor(z), R, [8, 7 + i * 47.5, 84, 38.500], { bolshe: 36, lw: 0.7 })))}`).join('')}</svg>`;
/** Картинка генератора: слово в поле, стрелка, готовый ребус. */
export function svgGeneratora(slovo, z, [w, h] = [1200, 800]) {
  const vys = (100 * h) / w;
  const pole = vys * 0.2; // высота поля со словом
  const y = vys * 0.44; // верх рамки с ребусом
  return `${nachalo(w, h, vys, '#a9d5f2')}<rect x="14" y="4" width="72" height="${pole}" rx="1.500" fill="#fff" stroke="#222" stroke-width=".8"/><text x="50" y="${4 + pole / 2 + 3.2}" font-size="9.500" style="font-weight:700;fill:#222">${slovo}</text><path transform="translate(0 ${(4 + pole + y) / 2})" d="M50 -2.800V2.200M46.600 -1.200L50 2.500L53.400 -1.200" fill="none" stroke="#222" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>${ramka(y, vys - y - 4)}${tekst(vSvg(narisovat(razbor(z), R, [8, y + 3, 84, vys - y - 10], { bolshe: 32, lw: 0.6 })))}</svg>`;
}
/** Семь нот с подписями, 1200 × 300. */
export function svgNoty() {
  const list = NOTY.flatMap((nota, i) => [...narisovat([{ nota }], R, [3 + i * 28, 4, 25, 26], { bolshe: 24, lw: 0.5 }), { t: nota, x: 15.5 + i * 28, y: 43, size: 8.5, c: '#c2185b' }]);
  return svg(list, [0, 0, 198, 49.5], 1200, 300, '<rect width="198" height="49.5" fill="#fff"/>');
}

const TUSH = '#222222';
const SER = '#8d8a80';
const liniya = (d, stroke = '#dcd9cd', lw = 0.25) => ({ d, m: [0, 0, 1], stroke, lw });
/** Памятка: девять правил и ноты на одном листе. */
export function pamyatka(cvetno = true) {
  const list = [{ t: 'Как разгадывать ребусы', x: W / 2, y: 18, size: 9, c: TUSH }];
  const h = 25;
  PRAVILA.forEach(({ n, t, chasti, slovo }, i) => {
    const y = 24 + i * h;
    if (i) list.push(liniya(`M12 ${y}H198`));
    list.push({ t: n, x: 13, y: y + 8.5, size: 5.4, c: cvetno ? '#c2185b' : TUSH, sleva: true, zhirno: true });
    stroki(t, 92, 4.2).forEach((s, j) => list.push({ t: s, x: 13, y: y + 14.5 + j * 5, size: 4.2, c: TUSH, sleva: true }));
    list.push(...narisovat(chasti, R, [110, y + 2.5, 52, h - 5], { cvetno, bolshe: 18, lw: 0.45 }), { t: `= ${slovo}`, x: 166, y: y + h / 2 + 2, size: 5.4, c: TUSH, sleva: true, zhirno: true });
  });
  const y = 24 + PRAVILA.length * h;
  list.push(liniya(`M12 ${y}H198`), { t: 'Ноты по порядку', x: 13, y: y + 8, size: 5.4, c: cvetno ? '#c2185b' : TUSH, sleva: true, zhirno: true });
  NOTY.forEach((nota, i) => { const x = 14 + i * 26.4; list.push(...narisovat([{ nota }], R, [x, y + 11, 23, 17], { cvetno, bolshe: 17, lw: 0.4 }), { t: nota, x: x + 11.5, y: y + 35, size: 5.4, c: TUSH }); });
  return [...list, { t: 'книжкой.рф', x: W / 2, y: 291, size: 3, c: SER }];
}
