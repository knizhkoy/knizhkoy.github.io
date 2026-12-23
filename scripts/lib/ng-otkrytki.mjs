// Новогодние открытки своими руками: объёмные со ступеньками, ёлка-гармошка, шуба, шар, снеговик, окошко, складные вчетверо.
// У каждой: listy(m) — листы для печати, gotov(m) — [рисунок, [x, y, ширина, высота]], как выйдет.
import { P, rule, sheet, text } from './listy.mjs';
import { f, krivaya, krug, put, vpisat } from './kontury.mjs';
import { cv, klip, lico, o, ORAN, snezhok, zvyozdochka } from './ukrasheniya.mjs';
import { ADRES, at, det, kak, lin, okrugl, rez, sgib, slovo, vPole } from './podelki.mjs';
import { risovannaya } from './risovannye.mjs';
import { KTO, R } from './ded-podelki.mjs';
import { UZOR } from './girlyandy.mjs';
import { otkrytka } from './otkrytka.mjs';

const C = 'cvet';
const G = { ...R, ...Object.fromEntries(['kozlik', 'ognennaya', 'ovechka', 'kolokolchik', 'golova'].map((n) => [n, risovannaya('kozy', n)])) };
const [KR, ZE, SI, ZH] = ['#e0382f', '#4bab78', '#3f86c9', '#ffd23f'];
const sl = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const sneg = (n, x, y, w, h, m, z = 1) => (m === C ? Array.from({ length: n }, (_, i) => `<circle cx="${f(x + sl(i + z) * w)}" cy="${f(y + sl(i + z + 200) * h)}" r="${f(0.7 + sl(i + z + 400) * 1.3)}" fill="#fff"/>`).join('') : '');
const elka = (x, y, k, m, c = ZE) => at(x, y, det('M-3 -4H3V6H-3Z', '#9b6a42', m, 0.7) + [[-58, 15], [-44, 20], [-28, 25]].map(([a, w]) => det(`M0 ${a}L${w} ${a + 25}H${-w}Z`, c, m, 0.7)).join('') + [[-6, -14, KR], [9, -13, ZH], [3, -34, '#7cc4ee'], [-5, -46, '#ff8fb0']].map(([a, b, q]) => det(krug(a, b, 2.6), q, m, 0.5)).join('') + zvyozdochka(0, -60, 6, ZH, m, 0.6), 0, k);
const ELKA = { w: 60, h: 80, x: -30, y: -70, risunok: (m) => elka(0, 0, 1.12, m), kayma: () => '' };
const stoit = (fig, x, y, h, m, lw = 0.6) => { const w = (fig.w * h) / fig.h; return vpisat(fig, x - w / 2, y - h, w, h, m, lw); };
const kaymoj = (fig, x, y, h, m, r = 1.8) => { const k = h / fig.h; return `<g transform="translate(${f(x - (fig.x + fig.w / 2) * k)} ${f(y - (fig.y + fig.h) * k)}) scale(${Number(k.toFixed(5))})">${fig.kayma(r / k)}</g>` + stoit(fig, x, y, h, m); };

/* ---------- Объёмные: лист пополам, три ступеньки ---------- */
const FL = 148.5;
const STUP = [[19, 44, 30, 22], [77, 56, 36, 36], [147, 44, 30, 22]]; // x, ширина, высота, вылет
export const TEMY = {
  ded: { name: 'Дед Мороз и Снегурочка', stena: ['#4f8fd0', '#cfe7f8'], figury: [[ELKA, 74], [G.ded, 96], [G.snegurochka, 82]], zad: (m) => elka(30, 146, 0.9, m, '#6fb39a') + elka(180, 146, 0.9, m, '#6fb39a') },
  koza: { name: 'Козочки, 2027', stena: ['#f7b267', '#fff0cf'], figury: [[G.ovechka, 52], [G.kozlik, 98], [G.ognennaya, 58]], zad: (m) => [[42, 72, 6], [168, 72, 6], [80, 58, 5], [130, 58, 5]].map(([x, y, r]) => zvyozdochka(x, y, r, ZH, m, 0.6)).join('') },
  terem: { name: 'Терем и зверята', stena: ['#2b5f9e', '#bfe0f7'], figury: [[G.zayac, 78], [G.terem, 58], [G.snegir, 46]], zad: (m) => elka(40, 146, 1.1, m, '#5b9fb0') + elka(170, 146, 1.1, m, '#5b9fb0') + elka(105, 146, 1.3, m, '#6fb39a') },
};
let nomer = 0;
/** melochi — свои мелочи на стене вместо снега. */
const stenaS = ([a, b], m, melochi) => { const id = `ng${++nomer}`; return m === C ? `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect x="9" y="9" width="192" height="${FL - 9}" fill="url(#${id})"/>` + (melochi ? melochi(m) : sneg(56, 12, 46, 186, 94, m)) : `<rect x="9" y="9" width="192" height="${FL - 9}" fill="#fff"/>` + (melochi ? melochi(m) : [[24, 60, 5], [186, 60, 5], [60, 74, 4], [150, 74, 4], [105, 62, 4]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.6)).join('')); };
const zagolovok = (m, titul = 'С НОВЫМ ГОДОМ!') => slovo(titul, 105, 38, 21, m, '#fff').replace('stroke:#222', m === C ? 'stroke:#24425c' : 'stroke:#222');
const gotovaO = (t, m, est = [0, 1, 2]) => {
  const PG = 0.46;
  return stenaS(t.stena, m, t.melochi) + t.zad(m) + lin(`M9 9H201V${FL}H9Z`, 0.9) + zagolovok(m, t.titul) + det(`M9 ${FL}H201L213 ${f(FL + 139.5 * PG)}H-3Z`, t.pol?.[0] ?? '#f2f8fd', m, 0.9) +
    [0, 2, 1].map((i) => { const [x, w, h, d] = STUP[i]; const y = FL + d * PG; const [fig, rost] = t.figury[i]; return `<path d="M${x} ${FL - h}H${x + w}L${x + w} ${f(y - h)}H${x}Z" fill="${cv(m, '#ffffff')}" ${o(0.7)}/><path d="M${x} ${f(y - h)}H${x + w}V${f(y)}H${x}Z" fill="${cv(m, t.pol?.[1] ?? '#dcedfa')}" ${o(0.7)}/>` + (est.includes(i) ? (m === C ? `<path d="M${x - 5} ${f(y)}H${x + w + 5}L${x + w + 9} ${f(y + 6)}H${x - 1}Z" fill="#24425c" opacity=".14"/>` : '') + kaymoj(fig, x + w / 2, y + 1, rost, m) : ''); }).join('');
};
/** Второй лист: фигурки, надпись на обложку и как собрать. Широкая средняя фигурка уходит в свой ряд. */
const listFigurok = (t, m) => {
  const [a, b, c] = t.figury;
  const shiroko = (b[0].w * b[1]) / b[0].h > 75;
  const [y, h] = shiroko ? [156, 60] : [122, 72];
  const r = shiroko ? 21 : 25;
  return sheet(P, stoit(a[0], 42, 12 + a[1], a[1], m) + stoit(b[0], 105, shiroko ? 152 : 12 + b[1], b[1], m) + stoit(c[0], 168, 12 + c[1], c[1], m) +
    det(okrugl(32, y, 146, h, 10), t.stena[0], m, 0.7) + slovo(t.oblozhka?.[0] ?? 'С НОВЫМ', 105, y + h * 0.42, r, m, '#fff') + slovo(t.oblozhka?.[1] ?? 'ГОДОМ!', 105, y + h * 0.83, r, m, '#fff') + [[46, 14], [164, 14], [46, h - 12], [164, h - 12]].map(([x, d]) => (t.znak ?? snezhok)(x, y + d, 6, '#fff', m, 0.7)).join('') + text('на обложку', 105, y + h + 6, 3.6, 's') +
    kak(['1. На первом листе прорежьте розовые линии. Это делает взрослый.', '2. Согните лист пополам рисунком внутрь. Полоски вытолкните вперёд:', '    встанут три ступеньки.', '3. Вырежьте фигурки и приклейте каждую на свою ступеньку.', `4. Закройте открытку, на обложку приклейте ${t.titul ? 'надпись' : '«С Новым годом!»'}.`], 14, shiroko ? 232 : 216, 4.8, 8.6) + `<g transform="translate(${shiroko ? '84 14' : '152 240'}) scale(.2)">${gotovaO(t, m)}</g>`);
};
/** t: { stena, figury, zad, titul, oblozhka, slovo, pol, melochi(m), znak } — лишнее можно не задавать, тогда по-новогоднему. */
export const obyomnayaO = (t) => { return {
  listy: (m) => [
    sheet(P, stenaS(t.stena, m, t.melochi) + t.zad(m) + `<rect x="9" y="${FL}" width="192" height="${288 - FL}" fill="${cv(m, t.pol?.[0] ?? '#eef6fd')}"/>` + zagolovok(m, t.titul) +
      STUP.map(([x, w, h, d]) => det(`M${x} ${FL - h}H${x + w}V${FL - h + d}H${x}Z`, '#ffffff', m, 0.01) + det(`M${x} ${FL - h + d}H${x + w}V${FL + d}H${x}Z`, t.pol?.[1] ?? '#dcedfa', m, 0.01) + text('сюда', x + w / 2, FL + d - h / 2 - 1, 5, 's') + text('фигурку', x + w / 2, FL + d - h / 2 + 5, 5, 's') + rez(`M${x} ${FL - h}V${FL + d}M${x + w} ${FL - h}V${FL + d}`) + sgib(`M${x} ${FL - h}H${x + w}M${x} ${FL - h + d}H${x + w}M${x} ${FL + d}H${x + w}`)).join('') + sgib(`M9 ${FL}H18M64 ${FL}H76M134 ${FL}H146M192 ${FL}H201`) + text(t.slovo ?? 'Поздравляю!', 105, 212, 9) + [228, 242, 256, 270].map((y) => rule(24, 186, y)).join('') + ADRES, false),
    listFigurok(t, m),
  ],
  gotov: (m) => [gotovaO(t, m), [-3, 5, 216, 212]],
}; };

/* ---------- Ёлка-гармошка ---------- */
const SKL = [0, 16, 27, 43, 56, 74, 89, 109, 126, 148, 167, 191]; // где сгибать, от верхушки
const TW = (y) => 8 + (y * 132) / 191; // ширина треугольника
const treug = (m) => { const d = `M${f(-TW(0) / 2)} 0H${f(TW(0) / 2)}L${f(TW(191) / 2)} 191H${f(-TW(191) / 2)}Z`; return det(d, ZE, m, 0.7) + klip(d, SKL.slice(0, -1).map((y, i) => (i % 2 ? '' : Array.from({ length: 1 + Math.floor(i * 0.9) }, (_, j) => { const n = 1 + Math.floor(i * 0.9); const yy = (SKL[i] + SKL[i + 1]) / 2 + 1; const x = n === 1 ? 0 : -TW(yy) * 0.4 + (j * TW(yy) * 0.8) / (n - 1); return det(krug(f(x), f(yy), 3.4), [KR, ZH, '#7cc4ee', '#ff8fb0', '#ff9f3b'][(i + j) % 5], m, 0.5); }).join(''))).join('')) + lin(d, 0.7) + sgib(SKL.slice(1, -1).map((y) => `M${f(-TW(y) / 2)} ${y}H${f(TW(y) / 2)}`).join('')); };
/** Как стоит на открытке: видны широкие полосы, узкие ушли назад. */
const garmGotova = (m, k = 1) => { let y = 0; const out = []; for (let i = 0; i + 1 < SKL.length; i++) { const vys = i % 2 ? 4 : 17 + i * 0.5; const [a, b] = [TW(SKL[i]) / 2, TW(SKL[i + 1]) / 2]; const d = `M${f(-a)} ${f(y)}H${f(a)}L${f(b)} ${f(y + vys)}H${f(-b)}Z`; out.push([i, det(d, i % 2 ? '#2f7d55' : ZE, m, 0.7 / k) + (i % 2 ? '' : Array.from({ length: 1 + Math.floor(i * 0.9) }, (_, j) => { const n = 1 + Math.floor(i * 0.9); const x = n === 1 ? 0 : -(a + b) * 0.4 + (j * (a + b) * 0.8) / (n - 1); return det(krug(f(x), f(y + vys * 0.55), 3.4), [KR, ZH, '#7cc4ee', '#ff8fb0', '#ff9f3b'][(i + j) % 5], m, 0.5 / k); }).join(''))]); y += vys; } return [out.map((q) => q[1]).join(''), y]; };
const garmFon = (x, w, m) => { const d = okrugl(x, 9, w, 279, 6); const cx = x + w / 2; return klip(d, `<rect x="${x}" y="9" width="${w}" height="279" fill="${cv(m, '#5a9bd8')}"/>` + sneg(66, x, 46, w, 212, m, 40) + det(`M${x - 5} 250Q${cx} 236 ${x + w + 5} 248V300H${x - 5}Z`, '#ffffff', m, 0.6) + det(`M${cx - 8} 216H${cx + 8}V256H${cx - 8}Z`, '#9b6a42', m, 0.7)) + lin(d, 0.8) + slovo('С НОВЫМ ГОДОМ!', cx, 34, w > 150 ? 21 : 11, m, '#fff'); };
export const garmoshkaE = {
  listy: (m) => [
    sheet(P, garmFon(9, 192, m) + zvyozdochka(105, 68, 15, ZH, m, 0.8) + `<path d="M105 86L60 222H150Z" fill="#fff" fill-opacity=".75" stroke="#777" stroke-width=".6" stroke-dasharray="2.4 2"/>` + text('сюда ёлку', 105, 176, 7, 's') + text('клей только на верхушку и низ', 105, 188, 5, 's') + ADRES, false),
    sheet(P, at(82, 10, treug(m)) + kak(['1. Вырежьте', 'треугольник.', '2. Сложите его', 'гармошкой', 'по пунктирам:', 'первый сгиб', 'на себя, второй', 'от себя и так', 'до конца.', '3. Намажьте клеем', 'верхушку и нижний', 'край, приклейте', 'на первый лист.', '4. Поправьте складки,', 'и ёлка станет', 'объёмной.'], 160, 20, 4.6, 7.2) + text('Из фольги или обёрточной бумаги получится ещё наряднее: обведите этот треугольник.', 12, 216, 4.4, 'l') + text('Лист с рисунком можно сложить пополам, тогда внутри будет место для поздравления.', 12, 224, 4.4, 'l')),
  ],
  gotov: (m) => { const [g, h] = garmGotova(m); const k = 148 / h; return [garmFon(9, 192, m) + zvyozdochka(105, 68, 15, ZH, m, 0.9) + at(105, 80, g, 0, f(k)), [9, 9, 192, 279]]; },
};

/* ---------- Шуба Деда Мороза: створки распахиваются ---------- */
const [SHW, SHH] = [92, 124];
const pola = (q, m) => { // левая пола: край у середины справа
  const w = SHW / 2; const d = `M0 6Q0 0 6 0H${w}V${SHH}H0Z`;
  return `<path d="${d}" fill="${cv(m, q.shuba)}"/>` + klip(d, det(`M-2 ${SHH - 15}H${w + 2}V${SHH + 2}H-2Z`, '#fff', m, 0.7) + det(`M${w - 8} -2H${w + 2}V${SHH + 2}H${w - 8}Z`, '#fff', m, 0.7) + [[17, 34, 7], [27, 62, 5], [15, 88, 7]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.7)).join('')) + lin(d, 0.8);
};
const varezhka = (q, m) => det('M-9 -10H8Q12 4 7 12Q0 18 -7 12Q-10 8 -10 4Q-18 4 -17 -3Q-14 -7 -9 -3Z', q.varezhka, m, 0.7) + det(okrugl(-12, -17, 23, 9, 4), '#fff', m, 0.7);
const vkladka = (m, c) => det(okrugl(0, 0, 78, 104, 4), '#fffaf0', m, 0.7) + slovo('С Новым годом!', 39, 17, 9.4, m, c) + [32, 46, 60, 74, 88].map((y) => rule(8, 70, y)).join('');
const golovaS = (kto, x, y, h, m) => { const g = KTO[kto].golova; const w = (g.w * h) / g.h; return vpisat(g, x - w / 2, y, w, h, m, 0.7); };
const shubaGotova = (kto, m, otkryta) => { const q = KTO[kto]; const w = SHW / 2; const pr = `<g transform="translate(${SHW} 0) scale(-1 1)">${pola(q, m)}</g>`; return (otkryta ? det(`M0 6Q0 0 6 0H${SHW - 6}Q${SHW} 0 ${SHW} 6V${SHH}H0Z`, '#fff', m, 0.8) + at(7, 12, vkladka(m, kto === 'ded' ? KR : SI)) + `<g transform="translate(0 0) skewY(16) scale(-.62 1)">${pola(q, m)}</g><g transform="translate(${SHW} 0) skewY(-16) scale(.62 1)">${`<g transform="translate(${w} 0) scale(-1 1)">${pola(q, m)}</g>`}</g>` : pola(q, m) + pr + at(24, 88, varezhka(q, m), -14) + `<g transform="translate(${SHW - 24} 88) scale(-1 1)">${at(0, 0, varezhka(q, m), -14)}</g>`) + golovaS(kto, w, -78, 98, m); };
const shuba = (kto) => ({
  listy: (m) => { const q = KTO[kto]; const [x, y] = [59, 12]; const w = SHW / 2; return [
    sheet(P, at(x, y, det(`M0 0H${SHW}V${SHH}H0Z`, q.shuba, m, 0.7) + `<path d="${okrugl(12, 36, 68, 40, 5)}" fill="#fff" ${o(0.4)}/>` + text('Сделал(а)', w, 50, 4.6, 's') + rule(20, 72, 64)) + at(x + SHW, y, pola(q, m)) + `<g transform="translate(${x} ${y}) scale(-1 1)">${pola(q, m)}</g>` + sgib(`M${x} ${y}V${y + SHH}M${x + SHW} ${y}V${y + SHH}`) + at(14, 146, vkladka(m, kto === 'ded' ? KR : SI)) + text('вкладыш', 53, 256, 3.6, 's') +
      kak([`1. Вырежьте ${kto === 'ded' ? 'шубу' : 'шубку'} одним куском, вкладыш,`, '    голову и варежки со второго листа.', '2. Согните полы назад по пунктиру: они сойдутся', '    посередине.', '3. Откройте и приклейте внутрь вкладыш', '    с поздравлением.', '4. Голову приклейте изнутри к верхнему краю,', '    варежки к полам снаружи.', `5. ${kto === 'ded' ? 'Распахните шубу' : 'Распахните шубку'}, а там поздравление!`], 100, 158, 4.4, 8.4)),
    sheet(P, golovaS(kto, 56, 12, 106, m) + at(140, 40, varezhka(q, m), 0, 1.35) + `<g transform="translate(180 40) scale(-1.35 1.35)">${varezhka(q, m)}</g>` + at(118, 84, `<g transform="scale(.62)">${shubaGotova(kto, m)}</g>`).replace('translate(118 84)', 'translate(122 126)') + text('так получится', 150, 212, 4, 's') + text('Мех можно сделать пушистым: приклейте вату.', 14, 226, 4.8, 'l') + text('Вместо вкладыша поместится и маленькая шоколадка.', 14, 235, 4.8, 'l')),
  ]; },
  gotov: (m) => [shubaGotova(kto, m), [-4, -82, 100, 208]],
  otkryta: (m) => [shubaGotova(kto, m, true), [-34, -82, 160, 232]],
});

/* ---------- Шар и снеговик: две половинки со сгибом сверху ---------- */
const RSH = 46;
const sharO = (c, u, c2, nadp, m) => { const d = krug(0, 0, RSH); return `<path d="${d}" fill="${cv(m, c)}"/>` + (u ? klip(d, at(-RSH, -RSH, UZOR[u](RSH * 2, RSH * 2, m, 0.45, c2))) : '') + (nadp ? klip(d, det(`M-50 -15H50V17H-50Z`, '#fff', m, 0.6)) + slovo('С Новым', 0, -2.5, 12, m, c) + slovo('годом!', 0, 12, 12, m, c) : '') + lin(d, 0.8); };
const kolpak = (y, m) => det(`M-13 ${y}H13V${y + 16}H-13Z`, '#f2c14e', m, 0.7) + lin(`M-6 ${y + 1}V${y + 15}M0 ${y + 1}V${y + 15}M6 ${y + 1}V${y + 15}`, 0.4);
export const shary = {
  listy: (m) => [sheet(P, [[57, KR, 'sneg', '#fff'], [153, SI, 'zvyozdy', ZH]].map(([x, c, u, c2]) => at(x, 143, `<g transform="translate(0 ${-RSH - 7}) scale(1 -1)">${sharO(c, '', c2, false, m)}</g>` + at(0, RSH + 7, sharO(c, u, c2, true, m)) + kolpak(-8, m) + sgib('M-13 0H13'))).join('') + kak(['1. Вырежьте оба шара вместе с колпачком, одним куском. На листе две открытки.', '2. Согните колпачок пополам рисунком наружу. Между шарами напишите поздравление.', '3. Проденьте в сгиб ленточку: такую открытку можно повесить на ёлку.'], 14, 258, 4.6, 8.6))],
  gotov: (m) => [`${at(6, -5, sharO('#ffffff', '', '', false, m), 5)}<path d="M0 -${RSH + 8}Q-16 -72 0 -76Q16 -72 0 -${RSH + 8}" fill="none" stroke="${m === C ? KR : '#222'}" stroke-width="2"/>${kolpak(-RSH - 9, m)}${sharO(KR, 'sneg', '#fff', true, m)}`, [-52, -80, 110, 130]],
};
const snegB = (m, licom) => { const w = [krug(0, 88, 33), krug(0, 39, 23)]; return `<g fill="#222" stroke="#222" stroke-width="1.6">${w.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="${cv(m, '#ffffff')}">${w.map((d) => `<path d="${d}"/>`).join('')}</g>` + (licom ? det('M-20 52Q0 66 20 52V62Q0 76 -20 62Z', KR, m, 0.7) + det('M8 62L20 60L23 86L11 88Z', KR, m, 0.7) + lico(0, 34, 6, m, 0.6) + det('M0 39L17 42.500L0 45Z', ORAN, m, 0.6) + [80, 93, 106].map((y) => det(krug(0, y, 3), '#3f4a55', m, 0.5)).join('') : `<path d="${okrugl(-20, 76, 40, 26, 4)}" fill="#fff" ${o(0.4)}/>` + text('от кого', 0, 84, 4, 's') + rule(-15, 15, 95)); };
const shlyapa = (m) => det('M-24 20H24V26H-24Z', '#3f4a55', m, 0.7) + det('M-15 0H15V20H-15Z', '#3f4a55', m, 0.7) + det('M-15 13H15V20H-15Z', KR, m, 0.6);
export const snegovikO = {
  listy: (m) => [sheet(P, [57, 153].map((x) => at(x, 134, `<g transform="scale(1 -1)">${snegB(m, false)}${shlyapa(m)}</g>` + snegB(m, true) + shlyapa(m) + `<path d="M-14.500 0H14.500" stroke="${m === C ? '#3f4a55' : '#fff'}" stroke-width="2.400"/>` + `<path d="M-15 0H15" stroke="${m === C ? '#fff' : '#777'}" stroke-width=".5" stroke-dasharray="2 1.6"/>`)).join('') + kak(['1. Вырежьте снеговика вместе со спинкой, одним куском. На листе две открытки.', '2. Согните по верху шляпы рисунком наружу. Внутри напишите поздравление.'], 14, 270, 4.6, 8))],
  gotov: (m) => [at(6, -3, `${det(krug(0, 88, 33), '#fff', m, 0.8)}${det(krug(0, 39, 23), '#fff', m, 0.8)}`, 4) + snegB(m, true) + shlyapa(m), [-36, -4, 82, 128]],
};

/* ---------- Окошко со ставнями ---------- */
const [OX, OY, OW, OH] = [49, 78, 112, 124];
const brevna = (m) => `<rect x="9" y="9" width="192" height="279" fill="${cv(m, '#d8a56d')}"/>` + Array.from({ length: 14 }, (_, i) => lin(`M9 ${9 + i * 20}H201`, 0.7) + (m === C ? `<path d="M9 ${14 + i * 20}H201" stroke="#c48f57" stroke-width="1.200" opacity=".6"/>` : '')).join('');
const stavnya = (s, m) => { const x = s < 0 ? OX : OX + OW / 2; const w = OW / 2; return det(`M${x} ${OY}h${w}v${OH}h${-w}Z`, '#5ba3d9', m, 0.7) + det(okrugl(x + 7, OY + 8, w - 14, OH / 2 - 12, 3), '#7cc4ee', m, 0.6) + det(okrugl(x + 7, OY + OH / 2 + 4, w - 14, OH / 2 - 12, 3), '#7cc4ee', m, 0.6) + snezhok(x + w / 2, OY + OH / 4 + 2, 14, '#fff', m, 0.8) + snezhok(x + w / 2, OY + (OH * 3) / 4 - 2, 14, '#fff', m, 0.8); };
const naligh = (m) => det(`M${OX - 12} ${OY - 12}H${OX + OW + 12}V${OY + OH + 12}H${OX - 12}Z`, '#f7efe0', m, 0.8) + det(`M${OX - 20} ${OY - 12}L105 ${OY - 34}L${OX + OW + 20} ${OY - 12}Z`, '#f7efe0', m, 0.8) + snezhok(105, OY - 19, 6, SI, m, 0.7) + det(put([[OX - 22, OY + OH + 12], ...krivaya([OX - 22, OY + OH + 12], [OX - 20, OY + OH + 2], [OX, OY + OH + 4], 6), ...krivaya([OX, OY + OH + 4], [105, OY + OH - 4], [OX + OW, OY + OH + 4], 10), ...krivaya([OX + OW, OY + OH + 4], [OX + OW + 20, OY + OH + 2], [OX + OW + 22, OY + OH + 12], 6), [OX + OW + 22, OY + OH + 22], [OX - 22, OY + OH + 22]]), '#ffffff', m, 0.8);
const vOkne = (kto, m) => { const d = okrugl(OX - 8, OY - 8, OW + 16, OH + 16, 2); return klip(d, `<rect x="${OX - 8}" y="${OY - 8}" width="${OW + 16}" height="${OH + 16}" fill="${cv(m, '#2b4f86')}"/>` + sneg(40, OX - 6, OY - 6, OW + 12, OH + 10, m, 90) + (kto === 'ded' ? elka(OX + 8, OY + OH + 10, 1.3, m, '#5b9fb0') + stoit(G.ded, 105, OY + OH + 50, 158, m, 0.8) : elka(OX + 8, OY + OH + 10, 1.2, m, '#5b9fb0') + elka(OX + OW - 4, OY + OH + 10, 1.2, m, '#5b9fb0') + stoit(G.kozlik, 105, OY + OH + 34, 146, m, 0.8))) + lin(d, 0.6); };
const okno = (kto) => ({
  listy: (m) => [
    sheet(P, klip(okrugl(9, 9, 192, 279, 6), brevna(m)) + lin(okrugl(9, 9, 192, 279, 6), 0.8) + slovo('ТУК-ТУК! КТО ТАМ?', 105, 34, 17, m, '#fff') + naligh(m) + stavnya(-1, m) + stavnya(1, m) + rez(`M${OX} ${OY}H${OX + OW}M${OX} ${OY + OH}H${OX + OW}M105 ${OY}V${OY + OH}`) + sgib(`M${OX} ${OY}V${OY + OH}M${OX + OW} ${OY}V${OY + OH}`) + slovo('С НОВЫМ ГОДОМ!', 105, 262, 20, m, '#fff') + ADRES, false),
    sheet(P, `<g transform="translate(0 ${-OY + 18})">${vOkne(kto, m)}</g>` + kak(['1. На первом листе прорежьте розовые линии, это делает взрослый.', '2. Ставни согните наружу по пунктиру.', '3. Вырежьте картинку и приклейте сзади, за окошком.', '    Клей только по краям.', '4. Закройте ставни. Постучали, открыли, а там гость!'], 14, 178, 5, 9) + `<g transform="translate(150 206) scale(.24)">${oknoGotovo(kto, m)}</g>`),
  ],
  gotov: (m) => [oknoGotovo(kto, m), [9, 9, 192, 279]],
});
function oknoGotovo(kto, m) { return klip(okrugl(9, 9, 192, 279, 6), brevna(m)) + lin(okrugl(9, 9, 192, 279, 6), 0.9) + slovo('ТУК-ТУК! КТО ТАМ?', 105, 34, 17, m, '#fff') + naligh(m) + klip(`M${OX} ${OY}H${OX + OW}V${OY + OH}H${OX}Z`, vOkne(kto, m)) + lin(`M${OX} ${OY}H${OX + OW}V${OY + OH}H${OX}Z`, 0.9) + [-1, 1].map((s) => `<g transform="translate(${s < 0 ? OX : OX + OW} ${OY}) skewY(${s * -14}) scale(-.55 1) translate(${s < 0 ? -OX : -OX - OW} ${-OY})">${stavnya(s, m)}</g>`).join('') + slovo('С НОВЫМ ГОДОМ!', 105, 262, 20, m, '#fff'); }

/* ---------- Складные вчетверо ---------- */
const OBL = {
  ded: ['С Новым годом!', '#cfe5fa', (m) => stoit(G.ded, 52.5, 136, 100, m)],
  snegurochka: ['С Новым годом!', '#dceefb', (m) => stoit(G.snegurochka, 52.5, 136, 102, m)],
  sani: ['С Новым годом!', '#cfe5fa', (m) => elka(22, 74, 0.55, m) + elka(80, 72, 0.58, m) + stoit(G.sani, 52.5, 116, 38, m) + (m === C ? '<path d="M8 116Q52 110 97 116V141H8Z" fill="#fff"/>' : lin('M8 116Q52 110 97 116', 0.5)) + text('Счастья, здоровья', 52.5, 126, 6.4) + text('и много подарков!', 52.5, 134, 6.4)],
  kozlik: ['С годом Козы!', '#fff1d2', (m) => stoit(G.kozlik, 52.5, 137, 104, m)],
  koza: ['С Новым 2027 годом!', '#fff1d2', (m) => stoit(G.ognennaya, 52.5, 126, 84, m) + [[20, 38, 4], [86, 40, 4], [18, 128, 4], [88, 126, 4]].map(([x, y, r]) => zvyozdochka(x, y, r, ZH, m, 0.5)).join('')],
  ovechka: ['С Новым годом!', '#dceefb', (m) => stoit(G.ovechka, 52.5, 124, 78, m) + [[20, 40, 5], [86, 42, 5], [52, 36, 4]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.6)).join('')],
  snegir: ['С Новым годом!', '#eaf3fb', (m) => (m === C ? '<path d="M8 108Q52 98 97 106" fill="none" stroke="#8a5a3a" stroke-width="4"/>' : lin('M8 106Q52 96 97 104M8 110Q52 100 97 108', 0.5)) + stoit(G.snegir, 52.5, 106, 62, m) + [[26, 116], [32, 121], [74, 114], [80, 120]].map(([x, y]) => det(krug(x, y, 4), KR, m, 0.6)).join('')],
  terem: ['С Рождеством!', '#2b4f86', (m) => sneg(30, 9, 30, 87, 60, m, 7) + zvyozdochka(52.5, 40, 8, ZH, m, 0.6) + stoit(G.terem, 52.5, 122, 44, m) + (m === C ? '<path d="M8 121Q52 114 97 121V141H8Z" fill="#fff"/>' : '')],
};
const SOLDAT = {
  snegir: ['С Новым годом, солдат!', '#eaf3fb', OBL.snegir[2], 'Дорогой солдат!'],
  sani: ['Солдату от всей души', '#cfe5fa', (m) => OBL.sani[2](m).replace('Счастья, здоровья', 'Возвращайтесь домой').replace('и много подарков!', 'с победой и здоровыми!').replace('с победой и здоровыми!', 'живыми и здоровыми!'), 'Дорогой солдат!'],
};
const slozhit = (q, start) => (m) => { const [title, fon, art] = q; return otkrytka({ title, art: art(m), start, fon: m === C ? `<rect x="7" y="7" width="91" height="134.500" rx="5" fill="${fon}"/>` : '', cvet: m === C ? (fon === '#2b4f86' ? '#ffd23f' : KR) : '#fff', podpis: 'Открытку сделал(а)' }); };
export const SKLADNYE = Object.fromEntries(Object.entries(OBL).map(([id, q]) => [id, slozhit(q, 'Поздравляю тебя!')]));
export const SOLDATU = Object.fromEntries(Object.entries(SOLDAT).map(([id, q]) => [id, slozhit(q, q[3])]));

export const OBYOMNYE = Object.fromEntries(Object.entries(TEMY).map(([id, t]) => [id, obyomnayaO(t)]));
export const SHUBY = { ded: shuba('ded'), sneg: shuba('sneg') };
export const OKNA = { ded: okno('ded'), koza: okno('koza') };
export const kvadrat = (g, m, fon = '#eaf3fb', pole = 5) => `<rect width="100" height="100" fill="${m === C ? fon : '#fff'}"/>${vPole(g[0], g[1], pole)}`;
/** Шаги объёмной открытки. */
export const shagiObyomnoj = (nozhnicy) => { const t = TEMY.ded; const q = (s, p) => kvadrat([s, p], C); return [
  q(`<svg x="0" y="0" width="210" height="297" viewBox="0 0 210 297">${OBYOMNYE.ded.listy(C)[0].replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg><rect width="210" height="297" fill="none" stroke="#5a6b7a" stroke-width="1.600"/>${STUP.map(([x, w, h, d]) => `<path d="M${x} ${FL - h}V${FL + d}M${x + w} ${FL - h}V${FL + d}" fill="none" stroke="#d6006f" stroke-width="3.400"/>`).join('')}${nozhnicy(134, FL + 96, -90, 2.1)}`, [0, 0, 210, 297]),
  q(gotovaO(t, C, []), [-6, 4, 222, 214]),
  q(gotovaO(t, C, [0, 2]) + at(105, 296, stoit(G.ded, 0, 0, 96, C)) + '<path d="M150 250Q176 214 138 186" fill="none" stroke="#ff7a1a" stroke-width="4" stroke-linecap="round"/><path transform="translate(136 184) rotate(116)" d="M-7 -8L0 0L7 -8" fill="none" stroke="#ff7a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>', [-6, 4, 222, 296]),
  q(gotovaO(t, C), [-6, 4, 222, 214]),
]; };

