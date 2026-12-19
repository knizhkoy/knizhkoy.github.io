// Картинка-образец для страницы site/shablony/beregite-rasteniya/: восемь заполненных страниц по порядку.
// Рисунки — простые фигуры с лёгким дрожанием линий, подписи — рукописным шрифтом Windows (Segoe Print).
// Запуск: node scripts/primer-rasteniya.mjs (нужен установленный Edge).
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { THEMES } from '../site/js/engine/templates.js';

const OUT = 'site/shablony/beregite-rasteniya/primer.webp';
const { title, pages, back } = THEMES.rasteniya;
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

// Рисунок в рамке 252 × 200 и четыре строки текста
const ART = [
  sky + sun(212, 40) + grass + tree(60, 176, 0.95) + flower(130, 182, '#e5007d', 1.1) + flower(172, 186, '#ff8a3c', 0.9) + flower(210, 182, '#8b5cc9', 1),
  sky + sun(38, 38) + grass + tree(126, 180, 1.35) + '<g fill="#d3222a"><circle cx="100" cy="72" r="8"/><circle cx="140" cy="60" r="8"/><circle cx="156" cy="88" r="8"/><circle cx="118" cy="98" r="8"/></g><circle cx="196" cy="178" r="8" fill="#d3222a"/><circle cx="62" cy="181" r="8" fill="#d3222a"/>',
  sky + grass + birch(56, 180) + '<g transform="translate(130 184)"><path d="M0 0 V-100" stroke="#3f8f3f" stroke-width="6"/><path d="M0 -40 q28 -18 34 2 q-18 12 -34 -2" fill="#5fae57"/>' + Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-132" rx="8" ry="17" fill="#ffc400" transform="rotate(${i * 30} 0 -106)"/>`).join('') + '<circle cx="0" cy="-106" r="19" fill="#6b4423"/></g>' + flower(190, 184, '#fff', 1.15) + flower(222, 186, '#fff', 0.9),
  '<rect width="252" height="200" fill="#fdf3e3"/><g transform="translate(126 102) rotate(-4)"><rect x="-74" y="-82" width="148" height="164" rx="6" fill="#c81e2b"/><path d="M-62 -82 V82" stroke="#8f121c" stroke-width="5"/><text x="8" y="-52" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">Красная книга</text></g>' + '<g transform="translate(132 170) scale(1.1)"><path d="M0 0 V-40" stroke="#d8f0c0" stroke-width="5"/><path d="M0 -8 l-26 -14 M0 -12 l26 -16 M0 -20 l-20 -18 M0 -20 l20 -20" stroke="#d8f0c0" stroke-width="3"/><circle cx="-13" cy="-54" r="15" fill="#ff5a7a"/><circle cx="13" cy="-54" r="15" fill="#ff5a7a"/><circle cx="0" cy="-66" r="15" fill="#ff7d96"/><circle cx="0" cy="-48" r="8" fill="#ffd200"/></g>',
  '<rect width="252" height="200" fill="#e9e6df"/><path d="M0 156 H252 V200 H0 Z" fill="#b9b58f"/><g transform="translate(-38 -62) scale(1.35)"><path d="M60 178 L64 112 H78 L82 178 Z" fill="#8a5a35"/><path d="M60 112 L70 100 L82 112 Z" fill="#d9b48a"/><g transform="translate(158 178)"><path d="M-26 0 L26 -10 M-26 -10 L26 0" stroke="#6b4423" stroke-width="8"/><path d="M-18 -10 Q-22 -40 0 -62 Q0 -44 12 -46 Q24 -26 16 -10 Z" fill="#ff7a1a"/><path d="M-8 -10 Q-10 -28 2 -38 Q10 -22 8 -10 Z" fill="#ffd200"/></g><g transform="translate(216 178) rotate(-70)"><path d="M0 0 V-30" stroke="#3f8f3f" stroke-width="4"/><circle cx="0" cy="-36" r="10" fill="#a98"/></g><rect x="36" y="164" width="18" height="24" rx="3" fill="#7db7d8"/><path d="M98 190 h22 l-3 -14 h-16 z" fill="#c9c9c9"/></g>',
  sky + grass + flower(70, 180, '#e5007d', 1.5) + no(70, 100, 46) + '<g transform="translate(186 112)"><rect x="-38" y="-24" width="76" height="52" rx="7" fill="#333"/><rect x="-14" y="-34" width="28" height="12" fill="#333"/><circle cx="0" cy="2" r="18" fill="#9fd0ea" stroke="#fff" stroke-width="4"/></g><path d="M176 60 l8 10 l18 -22" fill="none" stroke="#2f9e44" stroke-width="7"/>',
  sky + sun(38, 40) + grass + '<g transform="translate(168 182)"><path d="M0 0 V-56" stroke="#8a5a35" stroke-width="6"/><path d="M0 -36 q-28 -20 -32 2 q16 14 32 -2 M0 -50 q28 -22 34 0 q-18 14 -34 0" fill="#5fae57"/></g><g transform="translate(84 102) rotate(16)"><path d="M-26 -18 H26 L20 30 H-20 Z" fill="#2b8fd0"/><path d="M24 14 L58 -10" stroke="#2b8fd0" stroke-width="9"/><path d="M-26 -10 q-26 8 -8 34" fill="none" stroke="#2b8fd0" stroke-width="7"/></g><g stroke="#2b8fd0" stroke-width="4"><path d="M150 116 v10M162 112 v12M174 118 v10M156 134 v10M168 136 v10"/></g>',
];
const TEXT = [
  [],
  ['Растения дают нам', 'кислород, еду и тень.', 'Без них не выживут', 'ни звери, ни люди.'],
  ['У нас растут берёза,', 'подсолнух и ромашка.', 'Берёзу видно издалека:', 'у неё белый ствол.'],
  ['Пион тонколистный', 'растёт в степи. Его рвали', 'на букеты, и он стал', 'редким. Его охраняют.'],
  ['Рвут цветы охапками.', 'Ломают ветки.', 'Жгут костры у деревьев.', 'Бросают мусор.'],
  ['Не рви цветок,', 'а сфотографируй.', 'Ходи по тропинкам.', 'Мусор уноси с собой.'],
  ['Я посажу дерево', 'во дворе и буду', 'его поливать.', 'Позову друзей помогать!'],
];

const page = (i) => {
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
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}"><defs><filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence baseFrequency="0.03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></defs>
<style>.t{font:700 17px 'Segoe UI';fill:#8f121c;text-anchor:middle}.big{font-size:25px}.h{font:16px 'Segoe Print';fill:#1d3f8f}.n{font:13px 'Segoe UI';fill:#555;text-anchor:middle}</style>
<rect width="100%" height="100%" fill="#f5f4ef"/>${Array.from({ length: 8 }, (_, i) => page(i)).join('')}</svg>`;

const browser = await chromium.launch({ channel: 'msedge' });
const p = await browser.newPage({ viewport: { width: VW, height: VH } });
await p.setContent(`<body style="margin:0">${svg}`);
const png = (await p.screenshot()).toString('base64');
const webp = await p.evaluate(async (b64) => {
  const img = new Image();
  img.src = `data:image/png;base64,${b64}`;
  await img.decode();
  const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
  c.getContext('2d').drawImage(img, 0, 0);
  return c.toDataURL('image/webp', 0.82).split(',')[1];
}, png);
await browser.close();
writeFileSync(OUT, Buffer.from(webp, 'base64'));
console.log(`${OUT} — ${VW}×${VH}, ${Math.round((webp.length * 0.75) / 1024)} КБ`);
