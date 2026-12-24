// Картинка наверху страницы «Коробочка из бумаги»: стол с готовыми коробочками, поле 540 × 360.
import { vidA4, vidKvadrat } from './korobochki-listy.mjs';
import { vidDoma, vidKuska, vidPiramidy, vidTorta } from './korobochki-skleit.mjs';
import { text } from './listy.mjs';
import { serdce } from './ukrasheniya.mjs';

const C = 'cvet';
const V = (s, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100">${s}</svg>`;
const ten = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#6b4a2a" opacity=".16"/>`;
/** Торт из двенадцати кусочков и записки рядом. */
export const scenaTorta = () => { const zapiska = (x, y, u, c, t) => `<g transform="translate(${x} ${y}) rotate(${u})"><rect x="-47" y="-21" width="94" height="42" fill="#6b2a40" opacity=".12" transform="translate(-2 3)"/><rect x="-47" y="-21" width="94" height="42" fill="${c}" stroke="#222" stroke-width="1.200"/>${serdce(-38, -12, 4, '#e8506a', C, 0.7)}${serdce(38, 12, 4, '#e8506a', C, 0.7)}${text(t, 0, 4, 12, 'b')}</g>`;
  return `<rect width="540" height="360" fill="#fdeef3"/><rect y="150" width="540" height="210" fill="#f9dbe5"/><path d="M0 150H540" stroke="#efb9cb" stroke-width="2.500"/><ellipse cx="216" cy="238" rx="206" ry="104" fill="#fff" stroke="#222" stroke-width="1.600"/><ellipse cx="216" cy="234" rx="184" ry="90" fill="none" stroke="#f3b6c8" stroke-width="2"/>` + V(vidTorta(C), 26, -10, 404)
    + zapiska(462, 84, 7, '#fff1cc', 'Добрых снов') + zapiska(474, 152, -6, '#dff1fb', 'Новых друзей') + zapiska(480, 318, 5, '#e4f4d9', 'Весёлых дней'); };
export const scena = () => `<rect width="540" height="360" fill="#fbe3c4"/><rect y="118" width="540" height="242" fill="#f3cd9d"/><path d="M0 118H540" stroke="#d9a869" stroke-width="3"/>${[190, 262, 330].map((y) => `<path d="M0 ${y}H540" stroke="#e7bb86" stroke-width="2"/>`).join('')}`
  + `<path d="M0 26Q135 74 270 26T540 26" fill="none" stroke="#b98a5a" stroke-width="1.500"/>${Array.from({ length: 13 }, (_, i) => { const x = 20 + i * 41.5; const t = (x % 270) / 270; const y = 26 + (x < 270 ? 1 : -1) * 96 * t * (1 - t); return `<path d="M${x - 13} ${y.toFixed(1)}h26l-13 26Z" fill="${['#e5484d', '#ffd23f', '#4aa8e8', '#79c850', '#ff8fb0'][i % 5]}" stroke="#222" stroke-width="1" stroke-linejoin="round"/>`; }).join('')}`
  + ten(92, 196, 84, 19) + ten(436, 192, 82, 19) + ten(92, 319, 64, 16) + ten(362, 314, 54, 13) + ten(470, 313, 66, 16)
  + V(vidA4('podarok', C), 14, 68, 164) + V(vidDoma('pryanichnyy', C), 196, 60, 150) + V(vidA4('sunduk', C), 360, 66, 160)
  + V(vidKvadrat('kotik', C), 24, 208, 140) + V(vidKuska('klubnika', C), 168, 224, 132) + V(vidPiramidy('yolka', C), 296, 214, 130) + V(vidKvadrat('lyagushka', C), 402, 206, 134);
