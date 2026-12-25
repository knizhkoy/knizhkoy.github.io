// Открытки солдату: лист А4 печатают с двух сторон и складывают пополам, получается открытка А5. Цветная и раскраска.
// Отдельно от pisma-soldatu.mjs: здесь рукописный шрифт из Windows, а письма проверяются и там, где его нет.
import { L, rule, sheet, text } from './listy.mjs';
import { nazvanie } from './konverty-listy.mjs';
import { slitno } from '../../site/js/engine/pismo.js';
import { cvet, krug, kudri, lin, luchi, na, oblako, pr, scena, serdce, tyulpan, volna, zvezda } from './poetapno.mjs';
import { elka, snegovik } from './pticy-fony.mjs';
import { ris } from './vse-risunki.mjs';
import { domik, golub, klever, kolos, mak, romashkaS, salyut, trava, vasilyok } from './pisma-soldatu.mjs';

const C = 'cvet';
const [BEL, KRAS, ROZ, ZHEL, ZEL, ZEL2, SIN, KOR] = ['#fff', '#e0354a', '#ff8fab', '#ffcf3d', '#8cc573', '#4f9a5b', '#4a86c8', '#8a5a3c'];
const RIS = Object.fromEntries(['23:mishka', '23:kotik', 'sobaka:shchenok'].map((a) => [a, ris(a)]));
const [W, H] = [148.5, 210];
const zemlya = (y, c) => na(`M-4 ${y}C40 ${y - 7} 100 ${y + 7} 153 ${y - 2}V214H-4Z`, c);
const oblaka = (vse) => na(vse.map(([x, y, k]) => oblako(x, y, k)).join(''), BEL);
const serdechki = (vse) => vse.map(([x, y, w, c]) => na(serdce(x, y, w), c));

/** t — слова на обложке, fon и c — цвета, r — рисунок, vnutri — пожелание внутри. */
export const OTKRYTKI = {
  spasibo: { t: ['Спасибо', 'за службу!'], name: 'Спасибо за службу', fon: '#dbeccf', c: '#3f6a34',
    r: { niz: [zemlya(176, '#b9dda0'), serdechki([[24, 92, 11, ROZ], [124, 98, 11, ROZ], [18, 140, 8, KRAS], [132, 146, 8, KRAS]])], sostav: [['23:mishka', 24, 80, 100]], verh: [trava([[14, 196], [30, 204], [120, 202], [136, 194]])] },
    vnutri: ['Спасибо тебе за службу!', 'Желаю здоровья, верных друзей и добрых вестей из дома.'] },
  mira: { t: ['Мира', 'и добра!'], name: 'Мира и добра', fon: '#dff0fb', c: '#2b5f9e',
    r: { niz: [na(krug(74, 172, 28), '#ffd34d'), lin(luchi(74, 172, 33, 42, 20), '#e8a81c'), golub(72, 118, 0.9), na(oblako(30, 194, 3) + oblako(120, 196, 3) + oblako(74, 206, 3.4), BEL), cvet('M0 207H148.5V210H0Z', BEL)], sostav: [], verh: [] },
    vnutri: ['Желаю тебе мира и добра!', 'Пусть небо будет спокойным, а дорога домой короткой.'] },
  'zhdut-doma': { t: ['Тебя ждут', 'дома!'], name: 'Тебя ждут дома', fon: '#dff0fb', c: '#c2263f',
    r: { niz: [oblaka([[26, 92, 1.1], [124, 86, 1.2]]), zemlya(166, '#c6e3ab'), lin('M104 98C98 92 112 88 105 82', '#8d98a6'), na(pr(100, 98, 10, 20), '#d3dae1'), domik(80, 172, 1.7, '#e3b98a', KRAS), na(pr(128, 128, 5, 44), KOR), na(kudri(130.5, 116, 19, 9, 0.2), ZEL), zemlya(180, '#a8d48d')], sostav: [['sobaka:shchenok', 14, 140, 52]], verh: [romashkaS(82, 188, 7, 210, 2), romashkaS(134, 186, 8, 210, -2), vasilyok(116, 193, 7, 210, 2), trava([[98, 208], [70, 206]])] },
    vnutri: ['Дома тебя очень ждут!', 'Береги себя и возвращайся скорее. Чайник уже греется.'] },
  'novyy-god': { t: ['С Новым', 'годом!'], name: 'С Новым годом', fon: '#34467c', c: '#ffffff', chb: '#222',
    r: { niz: [cvet([[10, 12], [20, 74], [138, 50], [120, 76], [14, 96], [138, 96], [44, 82], [96, 84], [8, 124], [142, 126]].map(([x, y], i) => krug(x, y, 1 + (i % 3) * 0.4)).join(''), '#ffe9a8'), zemlya(160, '#dcebf8'), elka(136, 166, 0.5), domik(106, 164, 0.9, '#e3b98a', KRAS), na(pr(82, 139, 48, 5, 2), BEL), elka(60, 176, 1.5, '#4f9a6b'), na(zvezda(60, 84, 8), ZHEL), [[KRAS, [[52, 116], [70, 138], [44, 160]]], [ZHEL, [[68, 114], [48, 142], [78, 164]]], ['#6fb8ea', [[60, 126], [60, 158]]]].map(([c, v]) => na(v.map(([x, y]) => krug(x, y, 3.600)).join(''), c)), zemlya(186, BEL), snegovik(118, 200, 1.06)], sostav: [], verh: [] },
    vnutri: ['С Новым годом!', 'Пусть сбудется главное желание: все вернутся домой живыми и здоровыми.'] },
  '23-fevralya': { t: ['С 23', 'Февраля!'], name: 'С 23 Февраля', fon: '#d6e8f8', c: '#b3202a',
    r: { niz: [salyut(24, 96, 13, KRAS), salyut(126, 92, 14, '#ffb52e'), oblaka([[20, 140, 1], [130, 134, 1.1]]), na(`${volna(180, -8, 7, 24, 5)}V214H-8Z`, '#8cc4ea')], sostav: [['23:kotik', 24, 84, 100]], verh: [na(`${volna(192, -14, 8, 24, 5)}V214H-14Z`, SIN)] },
    vnutri: ['С Днём защитника Отечества!', 'Желаю крепкого здоровья, надёжных товарищей и мирного неба.'] },
  'beregi-sebya': { t: ['Береги', 'себя!'], name: 'Береги себя', fon: '#fff3cf', c: '#a0461f',
    r: { niz: [zemlya(192, '#d9efc4')], sostav: [], verh: [kolos(18, 116, 210, -4), kolos(130, 112, 210, 4), mak(24, 150, 13, 210, 3), vasilyok(48, 122, 15, 210, 4), romashkaS(76, 98, 17, 210, -4), vasilyok(104, 126, 15, 210, -4), mak(126, 150, 13, 210, -3), romashkaS(42, 164, 13, 210, 2), romashkaS(108, 166, 13, 210, -2), [lin('M75 148V210', ZEL2), tyulpan(75, 142, 1.3, ROZ)], klever(60, 186, 210), klever(92, 186, 210), trava([[14, 209, 12], [34, 209, 14], [75, 209, 12], [120, 209, 14], [138, 209, 12]])] },
    vnutri: ['Береги себя!', 'Не мёрзни, не болей и помни: о тебе думают.'] },
};
const oblozhka = (q, m) => {
  const c = m === C ? q.c : q.chb ?? q.c; const dve = q.t.length > 1;
  return `${m === C ? `<rect width="${W}" height="${H}" fill="${q.fon}"/>` : ''}<g clip-path="url(#obl)">${scena(q.r, RIS, m === C, 0.9)}</g>` + (dve ? nazvanie(q.t[0], W / 2, 36, 27, 124, 'ruka', m, c) + nazvanie(q.t[1], W / 2, 64, 27, 124, 'ruka', m, c) : nazvanie(q.t[0], W / 2, 46, 27, 126, 'ruka', m, c));
};
let nomer = 0;
/** Снаружи: справа обложка, слева задняя сторона. */
const snaruzhi = (q, m) => { const id = `obl${++nomer}`; return sheet(L, `<clipPath id="${id}"><path d="M0 0H${W}V${H}H0Z"/></clipPath><g transform="translate(${W} 0)">${oblozhka(q, m).replace('url(#obl)', `url(#${id})`)}</g>` + text('Автор открытки', W / 2, 176, 4.6, 's') + rule(38, 110, 188) + text('книжкой.рф', W / 2, 201, 3, 's') + `<path class="cut" d="M${W} 0V6M${W} 204V210"/>`, false); };
const vnutri = (q, m) => { const c = m === C && q.c !== '#ffffff' ? q.c : m === C ? '#2b5f9e' : '#222'; const slova = slitno(q.vnutri[1]).reduce((r, w) => { if (`${r.at(-1)} ${w}`.trim().length <= 34) r[r.length - 1] = `${r.at(-1)} ${w}`.trim(); else r.push(w); return r; }, ['']); const x = W + 14; return sheet(L, text('Здравствуй,', x, 30, 7.4, 'b l', ` style="fill:${c}"`) + rule(x + 48, 283, 31) + text(q.vnutri[0], x, 46, 7, 'b l', ` style="fill:${c}"`) + slova.map((t, i) => text(t, x, 57 + i * 8.4, 6.2, 'l')).join('') + Array.from({ length: 7 }, (_, i) => rule(x, 283, 90 + i * 12)).join('') + text('От кого', x, 184, 5.4, 'l') + rule(x + 21, 283, 185) + `<path class="cut" d="M${W} 0V6M${W} 204V210"/>`, false); };
export const otkrytka = (id, m) => [snaruzhi(OTKRYTKI[id], m), vnutri(OTKRYTKI[id], m)];
/** Карточка: обложка целиком. */
export const kartOtkrytki = (id, m) => { const q = OTKRYTKI[id]; const k = 92 / H; const cid = `obl${++nomer}`; return `<rect width="100" height="100" fill="${m === C ? '#eef4fb' : '#fff'}"/><g transform="translate(${(50 - (W * k) / 2).toFixed(2)} 4) scale(${k.toFixed(4)})"><path d="M3 4H${W + 3}V${H + 3}H3Z" fill="#3b2a1a" opacity=".16"/><clipPath id="${cid}"><path d="M0 0H${W}V${H}H0Z"/></clipPath><path d="M0 0H${W}V${H}H0Z" fill="#fff"/>${oblozhka(q, m).replace('url(#obl)', `url(#${cid})`)}<path d="M0 0H${W}V${H}H0Z" fill="none" stroke="#222" stroke-width="1.200"/></g>`; };
