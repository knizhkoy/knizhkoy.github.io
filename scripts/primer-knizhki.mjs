// Картинки-образцы для страниц site/shablony/beregite-rasteniya/ и beregite-zhivotnyh/: восемь заполненных страниц по порядку.
// Рисунки — простые фигуры с лёгким дрожанием линий, подписи — рукописным шрифтом Windows (Segoe Print).
// Запуск: node scripts/primer-knizhki.mjs (нужен установленный Edge).
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { THEMES } from '../site/js/engine/templates.js';

const W = 300;
const H = 424;

const tree = (x, y, k = 1, crown = '#5fae57') =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7 0 L-5 -60 H5 L7 0 Z" fill="#8a5a35"/><circle cx="-22" cy="-74" r="26" fill="${crown}"/><circle cx="20" cy="-72" r="27" fill="${crown}"/><circle cx="0" cy="-98" r="28" fill="${crown}"/></g>`;
const birch = (x, y) =>
  `<g transform="translate(${x} ${y})"><path d="M-6 0 L-4 -110 H4 L6 0 Z" fill="#fff" stroke="#777" stroke-width="1.5"/><path d="M-5 -20h6M0 -40h5M-4 -62h6M0 -84h4" stroke="#333" stroke-width="4"/><ellipse cx="0" cy="-118" rx="34" ry="46" fill="#8cc561"/></g>`;
const flower = (x, y, c = '#e5007d', k = 1, mid = '#ffd200') =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 V-46" stroke="#3f8f3f" stroke-width="4"/><path d="M0 -14 q16 -14 20 -2 q-10 8 -20 2" fill="#5fae57"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-60" rx="7" ry="12" fill="${c}" transform="rotate(${a} 0 -48)"/>`).join('')}<circle cx="0" cy="-48" r="7" fill="${mid}"/></g>`;
const sun = (x, y) =>
  `<g stroke="#f5b400" stroke-width="4"><circle cx="${x}" cy="${y}" r="17" fill="#ffd200" stroke="none"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${x} ${y - 23} v-10" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
const grass = '<path d="M0 168 Q60 156 126 166 T252 162 V200 H0 Z" fill="#a9d66f"/>';
const sky = '<rect width="252" height="200" fill="#dff1fb"/>';
const no = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#d3222a" stroke-width="7"/><path d="M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7}" stroke="#d3222a" stroke-width="7"/>`;

const ezh = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 0 L-40 -14 L-30 -14 L-34 -30 L-22 -26 L-20 -42 L-9 -32 L-2 -46 L6 -32 L18 -38 L18 -24 L28 -22 L24 0 Z" fill="#6b4a33"/><path d="M14 0 Q16 -22 30 -18 L48 -6 Q46 0 40 0 Z" fill="#e3bd94"/><circle cx="48" cy="-6" r="4" fill="#222"/><circle cx="32" cy="-12" r="2.6" fill="#222"/><path d="M-20 0v6M-4 0v6M14 0v6M28 0v6" stroke="#6b4a33" stroke-width="5"/></g>`;
const sinica = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 8 L-14 -6 L-16 6 Z" fill="#4a6a8a"/><ellipse cx="0" cy="0" rx="22" ry="16" fill="#ffd200"/><path d="M-20 -6 Q-2 -22 12 -10 Q0 4 -20 -6" fill="#5f8fb5"/><circle cx="20" cy="-14" r="12" fill="#1d1d1d"/><ellipse cx="19" cy="-11" rx="6" ry="5" fill="#fff"/><path d="M31 -16 L40 -12 L31 -9 Z" fill="#444"/><circle cx="23" cy="-18" r="1.8" fill="#fff"/><path d="M-2 15v8M6 15v8" stroke="#555" stroke-width="3"/></g>`;
const belka = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12 -4 Q-52 -10 -44 -52 Q-38 -76 -20 -62 Q-34 -48 -22 -34 Q-12 -24 -8 -14 Z" fill="#d9641f"/><ellipse cx="0" cy="-20" rx="16" ry="22" fill="#e8772e"/><ellipse cx="4" cy="-16" rx="8" ry="14" fill="#fff1e0"/><circle cx="8" cy="-48" r="13" fill="#e8772e"/><path d="M0 -58 L-1 -72 L8 -61 Z M10 -60 L15 -73 L18 -57 Z" fill="#e8772e"/><circle cx="12" cy="-50" r="2.4" fill="#222"/><circle cx="21" cy="-46" r="2.6" fill="#222"/><circle cx="20" cy="-26" r="7" fill="#8a5a35"/></g>`;
const pchela = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-4" cy="-12" rx="8" ry="11" fill="#fff" stroke="#9cc" stroke-width="1.5" transform="rotate(-20)"/><ellipse cx="8" cy="-12" rx="8" ry="11" fill="#fff" stroke="#9cc" stroke-width="1.5" transform="rotate(20)"/><ellipse rx="17" ry="11" fill="#ffc400"/><path d="M-6 -10v20M3 -11v22" stroke="#222" stroke-width="5"/><circle cx="17" cy="-1" r="7" fill="#222"/></g>`;
const ryba = (x, y, c, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M18 0 L38 -13 L38 13 Z" fill="${c}"/><ellipse rx="24" ry="13" fill="${c}"/><circle cx="-13" cy="-3" r="3" fill="#222"/></g>`;
const redBook = '<rect width="252" height="200" fill="#fdf3e3"/><g transform="translate(126 102) rotate(-4)"><rect x="-74" y="-82" width="148" height="164" rx="6" fill="#c81e2b"/><path d="M-62 -82 V82" stroke="#8f121c" stroke-width="5"/><text x="8" y="-52" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">Красная книга</text></g>';

// Рисунок в рамке 252 × 200 и четыре строки текста
const PLANTS = [
  sky + sun(212, 40) + grass + tree(60, 176, 0.95) + flower(130, 182, '#e5007d', 1.1) + flower(172, 186, '#ff8a3c', 0.9) + flower(210, 182, '#8b5cc9', 1),
  sky + sun(38, 38) + grass + tree(126, 180, 1.35) + '<g fill="#d3222a"><circle cx="100" cy="72" r="8"/><circle cx="140" cy="60" r="8"/><circle cx="156" cy="88" r="8"/><circle cx="118" cy="98" r="8"/></g><circle cx="196" cy="178" r="8" fill="#d3222a"/><circle cx="62" cy="181" r="8" fill="#d3222a"/>',
  sky + grass + birch(56, 180) + '<g transform="translate(130 184)"><path d="M0 0 V-100" stroke="#3f8f3f" stroke-width="6"/><path d="M0 -40 q28 -18 34 2 q-18 12 -34 -2" fill="#5fae57"/>' + Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-132" rx="8" ry="17" fill="#ffc400" transform="rotate(${i * 30} 0 -106)"/>`).join('') + '<circle cx="0" cy="-106" r="19" fill="#6b4423"/></g>' + flower(190, 184, '#fff', 1.15) + flower(222, 186, '#fff', 0.9),
  sky + sun(212, 36) + grass + '<g transform="translate(112 186) scale(1.75)"><path d="M0 0 V-52" stroke="#3f8f3f" stroke-width="3.4"/><path d="M0 -6 l-30 -16 M0 -6 l30 -16 M0 -14 l-34 -10 M0 -14 l34 -10 M0 -22 l-30 -18 M0 -22 l30 -18 M0 -30 l-22 -18 M0 -30 l22 -18 M-12 -12 l-8 -14 M12 -12 l8 -14 M-14 -20 l-12 -14 M14 -20 l12 -14" stroke="#3f8f3f" stroke-width="2"/><circle cx="-15" cy="-62" r="13" fill="#d3222a"/><circle cx="15" cy="-62" r="13" fill="#d3222a"/><circle cx="-8" cy="-74" r="13" fill="#e0343c"/><circle cx="8" cy="-74" r="13" fill="#e0343c"/><circle cx="0" cy="-58" r="13" fill="#e0343c"/><circle cx="0" cy="-64" r="8" fill="#ffd200"/></g><path d="M34 190 q-4 -50 -18 -66 M44 190 q0 -44 12 -62 M206 190 q4 -46 18 -62 M216 190 q-2 -40 -12 -54" fill="none" stroke="#c9b36a" stroke-width="3"/>',
  '<rect width="252" height="200" fill="#e9e6df"/><path d="M0 156 H252 V200 H0 Z" fill="#b9b58f"/><g transform="translate(-38 -62) scale(1.35)"><path d="M60 178 L64 112 H78 L82 178 Z" fill="#8a5a35"/><path d="M60 112 L70 100 L82 112 Z" fill="#d9b48a"/><g transform="translate(158 178)"><path d="M-26 0 L26 -10 M-26 -10 L26 0" stroke="#6b4423" stroke-width="8"/><path d="M-18 -10 Q-22 -40 0 -62 Q0 -44 12 -46 Q24 -26 16 -10 Z" fill="#ff7a1a"/><path d="M-8 -10 Q-10 -28 2 -38 Q10 -22 8 -10 Z" fill="#ffd200"/></g><g transform="translate(216 178) rotate(-70)"><path d="M0 0 V-30" stroke="#3f8f3f" stroke-width="4"/><circle cx="0" cy="-36" r="10" fill="#a98"/></g><rect x="36" y="164" width="18" height="24" rx="3" fill="#7db7d8"/><path d="M98 190 h22 l-3 -14 h-16 z" fill="#c9c9c9"/></g>',
  sky + grass + flower(70, 180, '#e5007d', 1.5) + no(70, 100, 46) + '<g transform="translate(186 112)"><rect x="-38" y="-24" width="76" height="52" rx="7" fill="#333"/><rect x="-14" y="-34" width="28" height="12" fill="#333"/><circle cx="0" cy="2" r="18" fill="#9fd0ea" stroke="#fff" stroke-width="4"/></g><path d="M176 60 l8 10 l18 -22" fill="none" stroke="#2f9e44" stroke-width="7"/>',
  sky + sun(38, 40) + grass + '<g transform="translate(168 182)"><path d="M0 0 V-56" stroke="#8a5a35" stroke-width="6"/><path d="M0 -36 q-28 -20 -32 2 q16 14 32 -2 M0 -50 q28 -22 34 0 q-18 14 -34 0" fill="#5fae57"/></g><g transform="translate(84 102) rotate(16)"><path d="M-26 -18 H26 L20 30 H-20 Z" fill="#2b8fd0"/><path d="M24 14 L58 -10" stroke="#2b8fd0" stroke-width="9"/><path d="M-26 -10 q-26 8 -8 34" fill="none" stroke="#2b8fd0" stroke-width="7"/></g><g stroke="#2b8fd0" stroke-width="4"><path d="M150 116 v10M162 112 v12M174 118 v10M156 134 v10M168 136 v10"/></g>',
];
const ANIMALS = [
  sky + sun(212, 38) + grass + tree(48, 176, 0.9) + sinica(120, 62, 1) + ezh(150, 178, 1.25) + flower(222, 184, '#e5007d', 0.8),
  sky + sun(34, 36) + grass + flower(80, 184, '#e5007d', 1.7) + flower(186, 186, '#8b5cc9', 1.35) + pchela(128, 62, 1.15) + pchela(206, 66, 0.9),
  sky + grass + '<path d="M18 178 L24 40 H40 L46 178 Z" fill="#8a5a35"/><path d="M36 74 H140" stroke="#8a5a35" stroke-width="9"/><circle cx="30" cy="22" r="38" fill="#5fae57"/>' + sinica(104, 50, 0.95) + belka(206, 178, 1.2) + ezh(104, 180, 0.95),
  redBook + '<g transform="translate(134 124)"><circle cx="-26" cy="-28" r="11" fill="#f08a24"/><circle cx="26" cy="-28" r="11" fill="#f08a24"/><circle r="36" fill="#f08a24"/><ellipse cx="0" cy="14" rx="20" ry="15" fill="#fff"/><path d="M0 -35v14M-12 -33l3 11M12 -33l-3 11M-35 -4l13 2M-34 8l12 -1M35 -4l-13 2M34 8l-12 -1" stroke="#222" stroke-width="4.5"/><circle cx="-12" cy="-6" r="4" fill="#222"/><circle cx="12" cy="-6" r="4" fill="#222"/><path d="M-6 6 H6 L0 13 Z" fill="#222"/></g>',
  '<rect width="252" height="200" fill="#e9e6df"/><path d="M0 92 Q60 80 126 92 T252 90 V200 H0 Z" fill="#8fb9cf"/>' + ryba(84, 150, '#8d99a3', 1.15) + ryba(196, 172, '#a8927c', 0.85) + '<g transform="translate(168 112) rotate(14)"><path d="M-30 -10 H14 Q22 -10 24 -5 H36 V5 H24 Q22 10 14 10 H-30 Z" fill="#cfe9d6" stroke="#6da27c" stroke-width="2"/></g><g transform="translate(52 100) rotate(-12)"><path d="M-14 -16 H14 L10 16 H-10 Z" fill="#c9553d"/></g><path d="M196 88 v-34 M196 70 l-20 -18 M196 62 l18 -18" stroke="#6b4423" stroke-width="7"/>',
  sky + '<path d="M0 148 H252" stroke="#8a5a35" stroke-width="12"/><path d="M60 148 Q98 186 136 148 Z" fill="#a9805a"/><path d="M54 144 H142" stroke="#8a6a44" stroke-width="7"/><ellipse cx="80" cy="134" rx="10" ry="13" fill="#bfe3ee"/><ellipse cx="100" cy="131" rx="10" ry="13" fill="#bfe3ee"/><ellipse cx="119" cy="134" rx="10" ry="13" fill="#bfe3ee"/>' + no(98, 130, 48) + sinica(204, 120, 1.05),
  '<rect width="252" height="200" fill="#dbe9f4"/><path d="M0 164 Q60 152 126 162 T252 158 V200 H0 Z" fill="#fff"/><path d="M14 180 L20 30 H38 L46 180 Z" fill="#8a5a35"/><path d="M32 54 H186" stroke="#8a5a35" stroke-width="9"/><path d="M146 56 V82" stroke="#555" stroke-width="3"/><path d="M96 84 L146 62 L196 84 Z" fill="#c9553d"/><path d="M104 84 V132 M188 84 V132" stroke="#b07b48" stroke-width="6"/><rect x="94" y="128" width="104" height="10" fill="#b07b48"/><path d="M112 126 h60" stroke="#444" stroke-width="5" stroke-dasharray="4 5"/>' + sinica(146, 106, 0.85) + sinica(226, 138, 0.75) + '<g fill="#fff"><circle cx="70" cy="90" r="4"/><circle cx="222" cy="60" r="4"/><circle cx="66" cy="140" r="4"/><circle cx="214" cy="28" r="4"/><circle cx="90" cy="24" r="4"/></g>',
];
const PLANTS_TEXT = [
  [],
  ['Растения дают нам', 'кислород, еду и тень.', 'Без них не выживут', 'ни звери, ни люди.'],
  ['У нас растут берёза,', 'подсолнух и ромашка.', 'Берёзу видно издалека:', 'у неё белый ствол.'],
  ['Пион тонколистный', 'растёт в степи. Его рвали', 'на букеты, и он стал', 'редким. Его охраняют.'],
  ['Рвут цветы охапками.', 'Ломают ветки.', 'Жгут костры у деревьев.', 'Бросают мусор.'],
  ['Не рви цветок,', 'а сфотографируй.', 'Ходи по тропинкам.', 'Мусор уноси с собой.'],
  ['Я посажу дерево', 'во дворе и буду', 'его поливать.', 'Позову друзей помогать!'],
];
const ANIMALS_TEXT = [
  [],
  ['Пчёлы опыляют цветы,', 'и созревают плоды.', 'Птицы едят вредных', 'насекомых.'],
  ['У нас живут ёж, белка', 'и синица. Белка рыжая.', 'Осенью она запасает', 'орехи и грибы.'],
  ['Амурский тигр живёт', 'на Дальнем Востоке.', 'Его убивали ради шкуры.', 'Теперь охота запрещена.'],
  ['Разоряют гнёзда.', 'Ставят ловушки.', 'Бросают мусор в реку.', 'Рубят лес, где живут звери.'],
  ['Не трогай гнёзда.', 'Не забирай домой ежей', 'и птенцов.', 'Не шуми в лесу.'],
  ['Я повешу кормушку', 'и буду сыпать семечки', 'всю зиму. Папа поможет', 'её сделать.'],
];

const page = (i, { title, pages, back }, ART, TEXT) => {
  const x = 20 + (i % 4) * (W + 20);
  const y = 20 + Math.floor(i / 4) * (H + 20);
  let s = `<rect width="${W}" height="${H}" fill="#fff" stroke="#121212" stroke-width="2"/>`;
  const art = (top) => `<svg x="24" y="${top}" width="252" height="200" viewBox="0 0 252 200"><g filter="url(#w)">${ART[i]}</g></svg><rect x="24" y="${top}" width="252" height="200" fill="none" stroke="#555" stroke-width="1.5"/>`;
  if (i === 0) s += `<text x="150" y="56" class="t big">${title}</text>${art(86)}<text x="28" y="352" class="h">Автор: Оля, 3 «Б»</text>`;
  else if (i === 7) s += `<text x="150" y="190" class="t big">${back}</text><g transform="translate(150 290)" filter="url(#w)"><path d="M0 34 C-60 -6 -34 -50 0 -22 C34 -50 60 -6 0 34 Z" fill="#5fae57"/></g>`;
  else {
    s += `<text x="150" y="34" class="t">${pages[i - 1]}</text>${art(48)}`;
    TEXT[i].forEach((line, k) => (s += `<path d="M24 ${288 + k * 30} H276" stroke="#bbb"/><text x="28" y="${282 + k * 30}" class="h">${line}</text>`));
    s += `<text x="150" y="412" class="n">${i + 1}</text>`;
  }
  return `<g transform="translate(${x} ${y})">${s}</g>`;
};

const VW = 4 * (W + 20) + 20;
const VH = 2 * (H + 20) + 20;
const picture = (theme, art, text) => `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}"><defs><filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence baseFrequency="0.03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></defs>
<style>.t{font:700 17px 'Segoe UI';fill:#8f121c;text-anchor:middle}.big{font-size:25px}.h{font:16px 'Segoe Print';fill:#1d3f8f}.n{font:13px 'Segoe UI';fill:#555;text-anchor:middle}</style>
<rect width="100%" height="100%" fill="#f5f4ef"/>${Array.from({ length: 8 }, (_, i) => page(i, theme, art, text)).join('')}</svg>`;

const browser = await chromium.launch({ channel: 'msedge' });
const p = await browser.newPage({ viewport: { width: VW, height: VH } });
for (const [key, dir, art, text] of [
  ['rasteniya', 'beregite-rasteniya', PLANTS, PLANTS_TEXT],
  ['zhivotnye', 'beregite-zhivotnyh', ANIMALS, ANIMALS_TEXT],
]) {
await p.setContent(`<body style="margin:0">${picture(THEMES[key], art, text)}`);
const png = (await p.screenshot()).toString('base64');
const webp = await p.evaluate(async (b64) => {
  const img = new Image();
  img.src = `data:image/png;base64,${b64}`;
  await img.decode();
  const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
  c.getContext('2d').drawImage(img, 0, 0);
  return c.toDataURL('image/webp', 0.82).split(',')[1];
}, png);
const out = `site/shablony/${dir}/primer.webp`;
writeFileSync(out, Buffer.from(webp, 'base64'));
console.log(`${out} — ${VW}×${VH}, ${Math.round((webp.length * 0.75) / 1024)} КБ`);
}
await browser.close();
