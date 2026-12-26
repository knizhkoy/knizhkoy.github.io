// Наклейки — site/shablony/nakleyki/. Запуск: node scripts/make-nakleyki.mjs [имя] (нужен Edge).
import { readFileSync } from 'node:fs';
import { P, text, sheet, publish, fillCards } from './lib/listy.mjs';

const kartinka = (put) => `data:image/jpeg;base64,${readFileSync(`scripts/risunki/nakleyki/${put}.jpg`).toString('base64')}`;
const razmer = (put) => { const b = readFileSync(`scripts/risunki/nakleyki/${put}.jpg`); for (let i = 2; i < b.length;) { if (b[i] !== 255) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } throw new Error(put); };
/** Картинка по центру прямоугольника; вставлена в файл один раз. */
const img = (put, x, y, w, h) => { const [a, b] = razmer(put), k = Math.min(w / a, h / b); return `<use href="#k" transform="translate(${(x + (w - a * k) / 2).toFixed(2)} ${(y + (h - b * k) / 2).toFixed(2)}) scale(${(a * k).toFixed(3)} ${(b * k).toFixed(3)})"/>`; };
const opis = (id, put) => `<defs><image id="${id}" width="1" height="1" preserveAspectRatio="none" href="${kartinka(put)}"/></defs>`;

/** Два листа: 12 крупных и 48 маленьких (та же картинка четыре раза вполовину). */
const nabor = (id) => [
  sheet(P, opis('k', id) + img(id, 11, 12, 188, 264)),
  sheet(P, opis('k', id) + [0, 1, 2, 3].map((i) => img(id, 11 + (i % 2) * 96, 12 + Math.floor(i / 2) * 133, 92, 129)).join('')),
];

// ——— Наклейки с подписью: рисунок слева, строчки справа
const vpisat = (put, x, y, w, h) => { const [a, b] = razmer(put), k = Math.min(w / a, h / b); return `<image x="${(x + (w - a * k) / 2).toFixed(2)}" y="${(y + (h - b * k) / 2).toFixed(2)}" width="${(a * k).toFixed(2)}" height="${(b * k).toFixed(2)}" href="${kartinka(put)}"/>`; };
const CVETA = ['#e4572e', '#2e86ab', '#6a4c93', '#3a7d44', '#d6336c', '#b36a00', '#1b6ca8', '#7a5c00'];
const cherta = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" stroke="#777" stroke-width=".35"/>`;
const ZVERI = ['odna-1', 'odna-2', 'odna-3', 'odna-4', 'odna-5', 'odna-6', 'odna-7', 'odna-8'];
const tetrad = (put, i, x, y) => {
  const c = CVETA[i], l = (t, yy) => text(t, x + 32, y + yy, 3.9, 'l');
  return `<rect x="${x}" y="${y}" width="92" height="62" rx="5" fill="#fff" stroke="${c}" stroke-width="1.2"/><rect x="${x + 2}" y="${y + 2}" width="88" height="58" rx="3.6" fill="none" stroke="${c}" stroke-width=".4" stroke-dasharray="1.6 1.4"/>` +
    vpisat(put, x + 4, y + 13, 26, 36) + text('Тетрадь', x + 60, y + 14, 6.4, 'b', ` style="fill:${c}"`) +
    l('по', 24) + cherta(x + 38, x + 87, 0 + y + 24.6) + l('класс', 34) + cherta(x + 43, x + 87, y + 34.6) + l('имя', 44) + cherta(x + 40, x + 87, y + 44.6) + cherta(x + 32, x + 87, y + 54.6);
};
const veshch = (put, i, x, y) => {
  const c = CVETA[i % 8];
  return `<rect x="${x}" y="${y}" width="60" height="30" rx="4" fill="#fff" stroke="${c}" stroke-width="1"/>` + vpisat(put, x + 2, y + 3, 20, 24) + text('Моё имя', x + 40, y + 9, 3.4, '', ` style="fill:${c}"`) + cherta(x + 24, x + 56, y + 17) + cherta(x + 24, x + 56, y + 25);
};

const TEMY = ['kotiki', 'shchenki', 'kapibary', 'eda', 'cvety', 'kosmos', 'dinozavry', 'edinorogi', 'transport', 'shkola', 'les', 'more'];
const SETS = {
  ...Object.fromEntries(TEMY.map((t) => [`nakleyki-${t}`, nabor(t)])),
  'nakleyki-na-tetrad': [sheet(P, ZVERI.map((p, i) => tetrad(p, i, 11 + (i % 2) * 96, 14 + Math.floor(i / 2) * 66)).join(''))],
  'nakleyki-s-imenem': [sheet(P, Array.from({ length: 24 }, (_, i) => veshch(ZVERI[i % 8], i, 11 + (i % 3) * 64, 14 + Math.floor(i / 3) * 33.5)).join(''))],
};

const only = process.argv[2];
await publish('site/shablony/nakleyki/', SETS, only);
if (!only) {
  const d = '2 листа А4: 12 крупных и 48 маленьких';
  fillCards('site/shablony/nakleyki/index.html', {
    zveri: [
      ['nakleyki-kotiki', 'Наклейки с котятами', d, 'Рыжий, полосатый, чёрно-белый, сиамский, с клубком и в коробке.'],
      ['nakleyki-shchenki', 'Наклейки со щенками', d, 'Корги, такса, мопс, далматинец, бигль, шпиц и другие.'],
      ['nakleyki-kapibary', 'Наклейки с капибарами', d, 'С мандарином на голове, с цветком, в шапке, с чашкой, спит.'],
      ['nakleyki-les', 'Наклейки с лесными зверятами', d, 'Лиса, заяц, ёжик, медвежонок, белка, сова, гриб и жёлудь.'],
      ['nakleyki-more', 'Наклейки с морскими зверятами', d, 'Дельфин, кит, осьминог, черепаха, краб, медуза, пингвин.'],
      ['nakleyki-dinozavry', 'Наклейки с динозаврами', d, 'Динозавры, птерозавр и плезиозавр, один малыш ещё в яйце.'],
    ],
    milye: [
      ['nakleyki-eda', 'Милая еда с личиками', d, 'Пончик, пицца, авокадо, тост, кекс, суши, клубника, чай.'],
      ['nakleyki-cvety', 'Наклейки с цветами', d, 'Ромашка, тюльпан, подсолнух, роза, кактус, бабочка, пчела.'],
      ['nakleyki-edinorogi', 'Единороги и радуга', d, 'Единороги, облачко, звезда, корона, волшебная палочка.'],
    ],
    temy: [
      ['nakleyki-kosmos', 'Наклейки про космос', d, 'Ракета, планеты, луна, космонавт, спутник, инопланетянин.'],
      ['nakleyki-transport', 'Наклейки с машинами', d, 'Пожарная, автобус, трактор, самолёт, поезд, экскаватор.'],
      ['nakleyki-shkola', 'Наклейки для школы', d, 'Карандаш, рюкзак, книга, глобус, кубок, сова, звезда.'],
    ],
    podpisi: [
      ['nakleyki-na-tetrad', 'Наклейки на тетрадь для подписи', '8 штук на листе А4', 'Строчки: предмет, класс, имя. Размер 9 × 6 см.'],
      ['nakleyki-s-imenem', 'Наклейки с именем', '24 штуки на листе А4', 'На шкафчик, бутылочку, папку и форму. Размер 6 × 3 см.'],
    ],
  }, 'распечатать на А4 и вырезать');
  console.log('  карточки обновлены');
}
