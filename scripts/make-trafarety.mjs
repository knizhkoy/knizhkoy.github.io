// Трафареты для вырезания — site/shablony/trafarety/. Запуск: node scripts/make-trafarety.mjs [имя] (нужен Edge).
import { readFileSync } from 'node:fs';
import { P, text, sheet, publish, fillCards } from './lib/listy.mjs';

const VID = 'fill="#e6e6e6" stroke="#222" stroke-linejoin="round"';
const T = JSON.parse(readFileSync('scripts/risunki/trafarety.json', 'utf8'));

// ——— Простые фигуры считаем сами, размер каждой 300 × 300
const mnogougolnik = (n, r1, r2 = r1, ugol = -90) => `M${Array.from({ length: r2 === r1 ? n : n * 2 }, (_, i) => { const r = i % 2 && r2 !== r1 ? r2 : r1, a = ((ugol + (i * 360) / (r2 === r1 ? n : n * 2)) * Math.PI) / 180; return `${(150 + r * Math.cos(a)).toFixed(1)} ${(150 + r * Math.sin(a)).toFixed(1)}`; }).join('L')}Z`;
const F = {
  krug: 'M150 10A140 140 0 1 1 149.9 10Z',
  kvadrat: 'M20 20H280V280H20Z',
  treugolnik: 'M150 25L290 268H10Z',
  zvezda: mnogougolnik(5, 145, 58),
  serdce: 'M150 280C60 205 10 160 10 95C10 45 45 15 85 15C115 15 140 32 150 58C160 32 185 15 215 15C255 15 290 45 290 95C290 160 240 205 150 280Z',
  romb: 'M150 8L262 150L150 292L38 150Z',
};
const figura = (d) => ({ w: 300, h: 300, d });

/** Фигура, вписанная в прямоугольник по центру; толщина линии всегда одинаковая. */
const vpisat = (f, x, y, w, h, tolshchina) => {
  const k = Math.min(w / f.w, h / f.h);
  return `<g transform="translate(${(x + (w - f.w * k) / 2).toFixed(2)} ${(y + (h - f.h * k) / 2).toFixed(2)}) scale(${k.toFixed(4)})"><path d="${f.d}" ${VID} stroke-width="${(tolshchina / k).toFixed(2)}"/></g>`;
};
const shapka = (t) => text(`${t}: серое вырезать`, 105, 18, 5.6);

/** Четыре листа: шесть фигур по 8 см и те же фигуры крупно, по две на листе. */
const nabor = (nazvanie, six) => [
  sheet(P, shapka(nazvanie) + six.map((f, i) => vpisat(f, 14 + (i % 2) * 94, 28 + Math.floor(i / 2) * 86, 88, 78, 0.5)).join('')),
  ...[0, 2, 4].map((n) => sheet(P, shapka(nazvanie) + six.slice(n, n + 2).map((f, i) => vpisat(f, 14, 28 + i * 130, 182, 122, 0.6)).join(''))),
];
/** Одна фигура в разных размерах, от 10 до 2 см. */
const razmery = (nazvanie, d) => {
  const mesta = [[14, 28, 100], [122, 28, 74], [128, 112, 60], [14, 138, 50], [72, 140, 40], [14, 198, 36], [60, 198, 30], [100, 198, 26], [136, 186, 24], [168, 184, 22], [136, 220, 20], [164, 218, 20], [100, 236, 24], [14, 244, 30], [56, 244, 30], [134, 250, 26], [168, 248, 26]];
  return sheet(P, shapka(nazvanie) + mesta.map(([x, y, s]) => vpisat(figura(d), x, y, s, s, 0.5)).join(''));
};

const SETS = {
  ...Object.fromEntries([['babochki', 'Бабочки'], ['cvety', 'Цветы'], ['domashnie', 'Домашние животные'], ['lesnye', 'Лесные звери'], ['pticy', 'Птицы'], ['more', 'Морские животные'], ['dinozavry', 'Динозавры'], ['transport', 'Транспорт'], ['listya', 'Листья'], ['novyygod', 'Новый год'], ['frukty', 'Фрукты и ягоды'], ['igrushki', 'Игрушки и предметы']]
    .map(([id, t]) => [`trafaret-${id}`, nabor(t, T[`traf-${id}`])])),
  'trafaret-figury': nabor('Простые фигуры', Object.values(F).map(figura)),
  'trafaret-zvyozdy-serdechki': [razmery('Звёзды', F.zvezda), razmery('Сердечки', F.serdce), razmery('Кружки', F.krug)],
};

const only = process.argv[2];
await publish('site/shablony/trafarety/', SETS, only);
if (!only) {
  const l4 = '4 листа А4: мелко и крупно';
  fillCards('site/shablony/trafarety/index.html', {
    zhivotnye: [
      ['trafaret-babochki', 'Трафареты бабочек', l4, 'Шесть бабочек с разными крыльями: на стену, окно и открытку.'],
      ['trafaret-domashnie', 'Трафареты домашних животных', l4, 'Кошка, собака, лошадь, корова, петух, утка.'],
      ['trafaret-lesnye', 'Трафареты лесных зверей', l4, 'Заяц, лиса, медведь, ёж, белка, олень.'],
      ['trafaret-pticy', 'Трафареты птиц', l4, 'Голубь, сова, снегирь, ласточка, лебедь, гусь.'],
      ['trafaret-more', 'Трафареты морских животных', l4, 'Рыбка, дельфин, кит, черепаха, осьминог, морской конёк.'],
      ['trafaret-dinozavry', 'Трафареты динозавров', l4, 'Тираннозавр, трицератопс, стегозавр и другие, летит птерозавр.'],
    ],
    priroda: [
      ['trafaret-cvety', 'Трафареты цветов', l4, 'Ромашка, тюльпан, роза, подсолнух, колокольчик, мак.'],
      ['trafaret-listya', 'Трафареты листьев', l4, 'Клён, дуб, берёза, рябина, липа, ива.'],
      ['trafaret-frukty', 'Трафареты фруктов и ягод', l4, 'Яблоко, груша, вишня, морковь, гриб, клубника.'],
    ],
    predmety: [
      ['trafaret-transport', 'Трафареты транспорта', l4, 'Машина, грузовик, автобус, самолёт, парусник, ракета.'],
      ['trafaret-igrushki', 'Трафареты игрушек', l4, 'Мишка, корона, воздушный шар, пирамидка, зонтик, чайник.'],
      ['trafaret-novyygod', 'Новогодние трафареты', l4, 'Ёлка, снеговик, олень, колокольчик, домик, варежка.'],
      ['trafaret-figury', 'Трафареты фигур', l4, 'Круг, квадрат, треугольник, звезда, сердце, ромб.'],
      ['trafaret-zvyozdy-serdechki', 'Звёзды, сердечки, кружки', '3 листа А4', 'По 17 штук на листе, от 2 до 10 см.'],
    ],
  }, 'трафарет для вырезания из бумаги');
  console.log('  карточки обновлены');
}
