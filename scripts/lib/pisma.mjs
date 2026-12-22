// Письма от Деда Мороза и к нему: шесть оформлений листа (цветное и раскраска), бланки, конверты, марки, грамота.
import { P, sheet, text } from './listy.mjs';
import { f, gladko, krug, krugT, put, vpisat } from './kontury.mjs';
import { cv, klip, o, snezhok, zvyozdochka } from './ukrasheniya.mjs';
import { at, det, lin, okrugl } from './podelki.mjs';
import { risovannaya } from './risovannye.mjs';
import { FONY, razlozhit } from '../../site/js/engine/pismo.js';
import { shirina } from '../../site/js/engine/shirina.js';

const C = 'cvet';
const geroi = {};
/** Герой по имени: сначала новогодние, потом козы. */
export const G = (n) => (geroi[n] ??= risovannaya(['kozlik', 'ognennaya', 'ovechka', 'kolokolchik', 'golova'].includes(n) ? 'kozy' : 'dedmoroz', n));
/** Поставить героя: x — середина, y — земля, h — рост. */
const stoit = (n, x, y, h, m) => { const fig = G(n); const w = (fig.w * h) / fig.h; return vpisat(fig, x - w / 2, y - h, w, h, m, 0.7); };

/* ---------- Мелочи ---------- */
let nomer = 0;
const sosna = (x, y, k, m, c = '#3f9d6b') => at(x, y, det('M-4 -8H4V4H-4Z', '#8a5a3a', m, 0.5) + [[-78, 20], [-58, 27], [-36, 34]].map(([b, w]) => det(`M0 ${b}L${w} ${b + 32}H${-w}Z`, c, m, 0.7) + det(`M0 ${b}L${f(w * 0.45)} ${f(b + 14.4)}Q0 ${b + 20} ${f(-w * 0.45)} ${f(b + 14.4)}Z`, '#fff', m, 0.5)).join(''), 0, k);
const sl = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** Снег вразброс: в раскраске его нет, чтобы не раскрашивать точки. */
const sneg = (n, x, y, w, h, m, mimo = [0, 0, 0, 0], zerno = 1) => (m === C ? Array.from({ length: n }, (_, i) => [x + sl(i + zerno) * w, y + sl(i + zerno + 300) * h, 0.5 + sl(i + zerno + 600) * 0.9]).filter(([a, b]) => a < mimo[0] || a > mimo[2] || b < mimo[1] || b > mimo[3]).map(([a, b, r]) => `<circle cx="${f(a)}" cy="${f(b)}" r="${f(r)}" fill="#fff"/>`).join('') : ''); // mimo — где стоит заголовок
const nebo = (x, y, w, h, a, b, m) => { if (m !== C) return ''; const id = `pn${++nomer}`; return `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`; };
/** Сугроб: в цвете без линии, в раскраске — только линия верха. */
const sugrob = (verh, niz, c, m) => (m === C ? `<path d="${verh}V${niz}H0Z" fill="${c}"/>` : `<path d="${verh}V${niz}H0Z" fill="#fff"/>` + lin(verh, 0.6));
const duga = (s, cx, cy, r, a0, a1, size, c, niz = false) => { const id = `pd${++nomer}`; const t = (a) => `${f(cx + r * Math.cos((a * Math.PI) / 180))} ${f(cy + r * Math.sin((a * Math.PI) / 180))}`; return `<path id="${id}" d="M${t(a0)}A${r} ${r} 0 0 ${niz ? 0 : 1} ${t(a1)}" fill="none"/><text font-size="${size}" style="font-weight:700;fill:${c};letter-spacing:.04em"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${s}</textPath></text>`; };
export const shtamp = (x, y, r, m, a = -12) => { const c = m === C ? '#2f6fb5' : '#222'; const k = r / 18; return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${f(k)})" fill="none" stroke="${c}"><circle r="18" stroke-width="1"/><circle r="11.6" stroke-width=".5"/><path d="M19.500 -6q4 -3 8 0t8 0M19.500 0q4 -3 8 0t8 0M19.500 6q4 -3 8 0t8 0" stroke-width=".9"/><g stroke="none">${duga('ПОЧТА ДЕДА МОРОЗА', 0, 0, 13.1, 170, 370, 3.5, c)}${duga('ВЕЛИКИЙ УСТЮГ', 0, 0, 15.7, 150, 30, 3.1, c, true)}<text y="-.4" font-size="5" style="font-weight:700;fill:${c}">31.12</text><text y="5.200" font-size="4.600" style="font-weight:700;fill:${c}">2026</text></g></g>`; };
/** Марка с зубчиками. */
export const marka = (x, y, w, h, m, fon, inner) => { const bok = (L, dx, dy) => { const n = Math.round(L / 3); const s = L / n - 2; return Array.from({ length: n }, () => `l${f((dx * s) / 2)} ${f((dy * s) / 2)}a1 1 0 0 0 ${2 * dx} ${2 * dy}l${f((dx * s) / 2)} ${f((dy * s) / 2)}`).join(''); }; return `<g transform="translate(${x} ${y})"><path d="M0 0${bok(w, 1, 0)}${bok(h, 0, 1)}${bok(w, -1, 0)}${bok(h, 0, -1)}Z" fill="#fff" ${o(0.35)}/><rect x="2.500" y="2.500" width="${w - 5}" height="${h - 5}" fill="${cv(m, fon)}" ${o(0.4)}/>${klip(okrugl(2.5, 2.5, w - 5, h - 5, 0.1), inner)}</g>`; };
const SURGUCH = gladko(Array.from({ length: 14 }, (_, i) => { const a = (i * 2 * Math.PI) / 14; const r = 12.4 + sl(i + 40) * 2.2; return [r * Math.cos(a), r * Math.sin(a)]; }), 6);
export const pechat = (x, y, r, m) => at(x, y, det('M-7 6L-11 25L-4 21L0 26L3 6ZM7 6L11 25L5 21L1 26L-2 6Z', '#e5484d', m, 0.6) + det(put(SURGUCH), '#c22f38', m, 0.7) + det(krug(0, 0, 9.4), '#d8434c', m, 0.6) + snezhok(0, 0, 6.6, '#fff', m, 1.1), 0, f(r / 14));
/** Полоса с узором: ромбы и снежинки. */
const uzor = (y, h, m) => `<rect y="${y}" width="210" height="${h}" fill="${cv(m, '#c8313a')}"/>` + lin(`M0 ${y}H210M0 ${y + h}H210`, 0.6) + Array.from({ length: 14 }, (_, i) => { const x = 7.5 + i * 15; const s = y + h / 2; return i % 2 ? snezhok(x, s, h * 0.36, '#fff', m, 0.7) : det(`M${x} ${f(s - h * 0.36)}L${x + 4.5} ${s}L${x} ${f(s + h * 0.36)}L${x - 4.5} ${s}Z`, '#fff', m, 0.5) + det(`M${x} ${f(s - h * 0.17)}L${x + 2.2} ${s}L${x} ${f(s + h * 0.17)}L${x - 2.2} ${s}Z`, '#c8313a', m, 0.4); }).join('');
/** Гирлянда лампочек вдоль верха. */
const ogonki = (m) => { const y = (x) => 11 + 7 * Math.sin(((x % 70) / 70) * Math.PI); return `<path d="M0 11${[0, 70, 140].map((x) => `Q${x + 35} 25 ${x + 70} 11`).join('')}" fill="none" ${o(0.7)}/>` + Array.from({ length: 17 }, (_, i) => { const x = 9 + i * 12; return det(`M${x} ${f(y(x) + 0.8)}c4 3 3.600 8 0 10c-3.600 -2 -4 -7 0 -10Z`, ['#ffd23f', '#e5484d', '#4aa8e8', '#4bab78', '#ff9f3b'][i % 5], m, 0.6) + `<rect x="${x - 1.4}" y="${f(y(x) - 0.8)}" width="2.800" height="2.600" fill="${m === C ? '#4b5a68' : '#fff'}" ${o(0.4)}/>`; }).join(''); };
/** Флажки с цифрами 2027. */
const flazhki = (m) => { const s = ['*', '2', '0', '2', '7', '*']; const y = (x) => 8 + 9 * Math.sin((x / 210) * Math.PI); return '<path d="M0 8Q105 26 210 8" fill="none" stroke="#222" stroke-width=".7"/>' + s.map((t, i) => { const x = 22 + i * 33.2; return at(x, f(y(x)), det('M-12 0H12V20L0 27L-12 20Z', ['#4aa8e8', '#e5484d', '#ffb93f', '#4bab78', '#e5484d', '#4aa8e8'][i], m, 0.7) + (t === '*' ? snezhok(0, 11, 7, '#fff', m, 0.9) : `<text y="17.500" font-size="18" style="font-weight:700;fill:#fff;stroke:#222;stroke-width:${m === C ? 0.01 : 0.6}">${t}</text>`)); }).join(''); };

/* ---------- Шесть оформлений ---------- */
const polosy = (m) => { // красно-синяя кайма, как на почтовом конверте
  const kol = 'M4 4H206V293H4ZM11 11V286H199V11Z';
  const s = Array.from({ length: 64 }, (_, i) => det(`M${f(i * 8 - 300)} 297L${f(i * 8 - 3)} 0h4L${f(i * 8 - 296)} 297Z`, i % 2 ? '#3f86c9' : '#d9414b', m, m === C ? 0.01 : 0.35)).join('');
  const id = `pk${++nomer}`;
  return `<clipPath id="${id}"><path d="${kol}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
};
export const FON = {
  les: (m) => nebo(0, 0, 210, 98, '#2f66a8', '#bfe0f7', m) + sneg(80, 0, 0, 210, 84, m, [74, 20, 162, 50]) + (m === C ? '' : [[84, 14, 4], [150, 12, 3.4], [196, 22, 4], [10, 14, 3.6]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.6)).join('')) +
    [[92, 0.42], [112, 0.5], [132, 0.44], [150, 0.5]].map(([x, k]) => sosna(x, 87, k, m, '#6fb39a')).join('') + sosna(12, 88, 0.72, m) + sosna(199, 90, 0.8, m) + sugrob('M0 86Q50 77 105 84T210 82', 100, '#ffffff', m) + stoit('ded', 44, 98, 78, m) + stoit('snegurochka', 176, 98, 66, m) +
    sugrob('M0 276Q50 264 105 273T210 268', 297, '#dcedfa', m) + sosna(16, 279, 0.36, m) + sosna(31, 281, 0.26, m) + sosna(60, 275, 0.2, m) + stoit('zayac', 188, 289, 31, m),
  sani: (m) => nebo(0, 0, 210, 104, '#bfdcf6', '#ffffff', m) + sneg(66, 0, 0, 210, 84, m, [50, 4, 160, 18]) + (m === C ? '' : [[14, 30, 4], [28, 50, 3], [198, 30, 4], [190, 52, 3]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.6)).join('')) + sosna(10, 88, 0.55, m) + sosna(27, 91, 0.4, m) + sosna(201, 90, 0.5, m) + sugrob('M0 92Q60 86 110 91T210 88', 106, '#ffffff', m) + (m === C ? '<path d="M8 97Q80 92 202 95" fill="none" stroke="#cfe3f3" stroke-width="1.200"/>' : '') + stoit('sani', 108, 97, 76, m) + uzor(270, 14, m),
  pochta: (m) => polosy(m) + stoit('snegir', 44, 60, 38, m) + marka(162, 17, 31, 39, m, '#cfe5fa', stoit('ded', 16.5, 58, 53, m)) + shtamp(146, 37, 14, m) + stoit('zayac', 172, 282, 48, m) + (m === C ? '<path d="M20 282H150" stroke="#cfe0ee" stroke-width=".6"/>' : ''),
  svitok: (m) => {
    const kraj = (s) => Array.from({ length: 24 }, (_, i) => `${s > 0 ? 196 + sl(i + 9) * 1.8 : 14 - sl(i + 70) * 1.8} ${f(s > 0 ? 26 + i * 10.4 : 266 - i * 10.4)}`).join('L');
    const valik = (y) => det(okrugl(9, y, 192, 15, 7), '#f0dcae', m, 0.7) + lin(`M9 ${y + 7.5}a4.500 4.500 0 1 1 6 4M201 ${y + 7.5}a4.500 4.500 0 1 0 -6 4`, 0.6) + lin(`M22 ${y + 4.5}H120M150 ${y + 11}H188`, m === C ? 0.01 : 0.3);
    const zoloto = m === C ? '#c9973a' : '#222';
    return det(`M14 24L${kraj(1)}L${kraj(-1)}Z`, '#fbf2dc', m, 0.6) + (m === C ? '<path d="M14 30H30V264H14ZM180 30H196V264H180Z" fill="#f3e3bd" opacity=".45"/>' : '') + valik(12) + valik(262) + `<path d="M46 55H92M118 55H164" stroke="${zoloto}" stroke-width=".7"/>` + det('M105 51.500L110 55L105 58.500L100 55Z', '#e5b957', m, 0.5) + [[32, 44], [178, 44]].map(([x, y]) => snezhok(x, y, 6, '#d9ab4c', m, 0.8)).join('') + pechat(50, 236, 14, m);
  },
  terem: (m) => ogonki(m) + (m === C ? nebo(0, 196, 210, 101, '#ffffff', '#cfe5f8', m) + sneg(40, 0, 214, 210, 60, m) : '') + sugrob('M0 276Q50 266 105 274T210 270', 297, '#ffffff', m) + stoit('terem', 105, 288, 78, m),
  koza: (m) => flazhki(m) + sugrob('M0 262Q50 250 105 259T210 254', 297, '#dcedfa', m) + sosna(94, 262, 0.44, m) + sosna(200, 258, 0.5, m) + stoit('ovechka', 172, 284, 42, m) + stoit('ognennaya', 116, 286, 58, m) + stoit('kozlik', 44, 288, 82, m),
};

/* ---------- Листы ---------- */
/** Адрес сайта посередине внизу: по углам стоят герои. */
const list = (id, inner) => sheet(P, inner + text('книжкой.рф', 105, id === 'pochta' ? 283.6 : 292.6, 3, 's'), false);
const slovo = ({ t, x, y, size, bold }, c, anchor = 'start') => `<text x="${f(x)}" y="${f(y)}" font-size="${f(size)}" style="text-anchor:${anchor};font-weight:${bold ? 700 : 400};fill:${c}">${t}</text>`;
const ZAG = { ot: ['ПИСЬМО', 'ОТ ДЕДА МОРОЗА'], k: ['ПИСЬМО', 'ДЕДУ МОРОЗУ'] };
/** Фон и заголовок. kuda: 'ot' — от Деда Мороза, 'k' — ему. */
export const oformlenie = (id, m, kuda) => { const { zag } = FONY[id]; const list = zag.y.length === 1 ? [ZAG[kuda].join(' ')] : ZAG[kuda]; return FON[id](m) + list.map((t, i) => slovo({ t, x: zag.x, y: zag.y[i], size: zag.size, bold: true }, m === C ? zag.cvet : '#222', 'middle')).join(''); };
export const pismo = (id, m, kuda, chto) => list(id, oformlenie(id, m, kuda) + razlozhit(chto, FONY[id].pole).map((q) => slovo(q, q.role === 'title' ? (m === C ? FONY[id].cvet : '#222') : q.role === 'data' ? '#555' : '#222')).join(''));
const linejki = (x, w, y1, y2, shag = 11) => { let s = ''; for (let y = y1; y <= y2; y += shag) s += `<path d="M${x} ${f(y)}H${x + w}" stroke="#a9b8c6" stroke-width=".4"/>`; return s; };
/** Пустой бланк; s === 'linii' — со строчками. */
export const blank = (id, m, kuda, s = 'linii') => {
  const { x, y, w, h } = FONY[id].pole;
  const c = m === C ? FONY[id].cvet : '#222';
  const b = (t, xx, yy, size, anchor) => slovo({ t, x: xx, y: yy, size, bold: true }, c, anchor);
  if (s === 'chisto') return list(id, oformlenie(id, m, kuda));
  const verh = kuda === 'ot' ? b('Здравствуй,', x, y + 8, 8.4) + `<path d="M${x + 53} ${y + 9}H${x + w}" stroke="#a9b8c6" stroke-width=".5"/>` : b('Здравствуй, Дедушка Мороз!', x, y + 8, 8.4);
  const niz = kuda === 'ot' ? b('Твой Дед Мороз', x + w, y + h - 1, 7.4, 'end') : slovo({ t: 'Моё имя', x: x + w - 78, y: y + h - 1, size: 6 }, '#222') + `<path d="M${x + w - 53} ${y + h}H${x + w}" stroke="#a9b8c6" stroke-width=".5"/>`;
  return list(id, oformlenie(id, m, kuda) + verh + linejki(x, w, y + 22, y + h - 12) + niz);
};
/** «Впиши слова»: письмо, в котором осталось дописать своё. */
export const vpishi = (id, m) => {
  const { x, y, w, h } = FONY[id].pole;
  const ryady = [[['Меня зовут', 88], ['Мне', 118], ['лет.']], [['Я живу', w]], [['В этом году я', w]], [['Ещё я помогаю', w]], [['Я очень хочу', w]], [['Моим родным подари', w]], [['Спасибо тебе за', w]]];
  const shag = (h - 30) / ryady.length;
  const strok = ryady.map((r, i) => { const yy = y + 8 + shag * (i + 1); let xx = x; return r.map(([t, do_]) => { const s = slovo({ t, x: xx, y: yy, size: 6.3 }, '#222'); const n = xx + shirina(t, 6.3) + 2; if (do_) { xx = x + do_ + 4; return s + `<path d="M${f(n)} ${f(yy + 1)}H${x + do_}" stroke="#8fa2b3" stroke-width=".5"/>`; } return s; }).join(''); }).join('');
  return list(id, oformlenie(id, m, 'k') + slovo({ t: 'Здравствуй, Дедушка Мороз!', x, y: y + 8, size: 8.4, bold: true }, m === C ? FONY[id].cvet : '#222') + strok + slovo({ t: 'С Новым годом! Приезжай в гости.', x, y: y + h - 3, size: 6.3, bold: true }, m === C ? FONY[id].cvet : '#222'));
};
/** Конверт 162 × 114 мм из листа А4. */
export const konvert = (m, kuda) => {
  const [x, y, w, h] = [24, 46, 162, 114];
  const t = (s, a, b, size = 5.2, bold = false) => slovo({ t: s, x: x + a, y: y + b, size, bold }, '#222');
  const r = (a, b, c) => `<path d="M${x + a} ${y + b}H${x + c}" stroke="#8fa2b3" stroke-width=".5"/>`;
  const dm = ['Дед Мороз', 'Вологодская область,', 'г. Великий Устюг, Дом Деда Мороза', '162390'];
  const svoy = (a, b, slovoK, slovoG) => t(slovoK, a, b, 5.2, true) + r(a + 17, b + 1, a + 82) + t(slovoG, a, b + 11, 5.2, true) + r(a + 17, b + 12, a + 82) + r(a, b + 22, a + 82);
  const deda = (a, b, k) => t(`${k} ${k === 'Кому:' ? 'Деду Морозу' : dm[0]}`, a, b, 5.2, true) + dm.slice(1).map((s, i) => t(s, a, b + 8.4 + i * 7.6, 4.6)).join('');
  const kajma = m === C ? '#3f86c9' : '#222';
  const lico = `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="4" fill="${cv(m, '#f3f9ff')}" stroke="${kajma}" stroke-width=".9"/>` + (kuda === 'ot' ? deda(11, 17, 'От кого:') : svoy(11, 17, 'От кого', 'Откуда')) + (kuda === 'ot' ? svoy(68, 74, 'Кому', 'Куда') : deda(68, 72, 'Кому:')) +
    marka(x + w - 38, y + 9, 28, 34, m, '#cfe5fa', stoit(kuda === 'ot' ? 'ded' : 'snegurochka', 15, 51, 46, m)) + (kuda === 'ot' ? shtamp(x + w - 54, y + 30, 13, m) : '') + stoit(kuda === 'ot' ? 'ded' : 'zayac', x + 36, y + h - 7, kuda === 'ot' ? 56 : 50, m) + [[108, 58, 4], [150, 56, 3], [92, 12, 3]].map(([a, b, q]) => snezhok(x + a, y + b, q, '#9cc8ea', m, 0.5)).join('');
  return sheet(P, `<path d="M${x} ${y}L${x + 22} 10H${x + w - 22}L${x + w} ${y}L${x + w + 18} ${y + 8}V${y + h - 8}L${x + w} ${y + h}V${y + 2 * h}H${x}V${y + h}L${x - 18} ${y + h - 8}V${y + 8}Z" fill="#fff" stroke="#222" stroke-width=".7"/><path class="cut" d="M${x} ${y}H${x + w}M${x} ${y + h}H${x + w}M${x} ${y}V${y + h}M${x + w} ${y}V${y + h}"/>` + lico +
    `<g transform="rotate(180 ${x + w / 2} 29)">${pechat(x + w / 2, 26, 9, m)}</g>` + `<text class="s" font-size="4" transform="translate(${x - 9} ${y + h / 2}) rotate(-90)">клей</text><text class="s" font-size="4" transform="translate(${x + w + 9} ${y + h / 2}) rotate(90)">клей</text>` +
    text('Это обратная сторона. Вырежьте по сплошной линии, согните по пунктиру,', x + w / 2, y + h + 20, 4.4, 's') + text('боковые клапаны заверните внутрь и приклейте к ним эту часть.', x + w / 2, y + h + 27, 4.4, 's') + `<g transform="rotate(180 ${x + w / 2} ${y + h + 72})">${stoit('sani', x + w / 2, y + h + 104, 60, m)}</g>`);
};
/** Марки, штампы и печати на конверт. */
export const marki = (m) => {
  const v = [['ded', '#cfe5fa', 60], ['snegurochka', '#ffe3ec', 60], ['kozlik', '#fff1c9', 58], ['snegir', '#dff2e3', 34], ['zayac', '#ffe8cf', 40], ['ognennaya', '#d9ecfb', 34]];
  const list = [...v, ...v].map(([n, fon, rost], i) => { const fig = G(n); const h = Math.min(rost, (30 * fig.h) / fig.w); return marka(f(14 + (i % 4) * 47), 12 + Math.floor(i / 4) * 53, 41, 47, m, fon, stoit(n, 20.5, h > 50 ? h + 4 : 24 + h / 2, h, m) + slovo({ t: String([5, 10, 15, 20, 25, 30][i % 6]), x: 37, y: 42, size: 6, bold: true }, m === C ? '#2b5f9e' : '#222', 'end')); }).join('');
  return sheet(P, list + [[36, 196], [104, 196], [168, 196]].map(([x, y], i) => shtamp(x - 6, y, 17, m, [-10, 6, -4][i])).join('') + [[30, 240], [68, 240], [106, 240], [144, 240], [182, 240]].map(([x, y]) => pechat(x, y, 14, m)).join('') + text('Марки, штампы и печати для конверта: вырежьте и приклейте.', 105, 280, 4.8));
};
/** Грамота от Деда Мороза. */
export const gramota = (m) => { const c = m === C ? '#b3202a' : '#222'; const b = (t, y, size, cc = c) => slovo({ t, x: 105, y, size, bold: true }, cc, 'middle'); const r = (y, a = 40, z = 170) => `<path d="M${a} ${y}H${z}" stroke="#a08a5c" stroke-width=".5"/>`; return sheet(P, FON.svitok(m) + b('ГРАМОТА', 48, 15) + b('от Деда Мороза', 72, 9) + slovo({ t: 'вручается', x: 105, y: 84, size: 6.4 }, '#222', 'middle') + r(102) + slovo({ t: 'за добрые дела, помощь дома', x: 105, y: 116, size: 6.8 }, '#222', 'middle') + slovo({ t: 'и хорошее настроение', x: 105, y: 126, size: 6.8 }, '#222', 'middle') + slovo({ t: 'Особенно за то, что', x: 105, y: 139, size: 6 }, '#222', 'middle') + r(152) + r(164) + stoit('ded', 146, 258, 84, m) + slovo({ t: '31 декабря 2026 года', x: 36, y: 200, size: 5.6 }, '#222') + slovo({ t: 'Дед Мороз', x: 36, y: 211, size: 8, bold: true }, c)); };
export const krugi = krugT;
