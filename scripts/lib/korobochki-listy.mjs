// Листы страницы «Коробочка из бумаги»: крышки и донышки с рисунком, шаблоны со сгибами, картинки карточек.
import { L, P, sheet, text } from './listy.mjs';
import { kartinka, vmestit } from './skladki.mjs';
import { legenda, linii, nomera, ryad } from './origami-listy.mjs';
import { bortiki, izA4, izKvadrata, kryshka, obyom, otkrytaya, razmeryA4, razmeryKv, sKleem } from './korobochki.mjs';
import { A4, KVADRAT } from './korobochki-okraski.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
export const CVETA_SHEM = { a4: 'goluboy', kvadrat: 'rozovyy', klej: 'zelenyy' };
export const MODELI = { a4: izA4({ cvet: CVETA_SHEM.a4 }), kvadrat: izKvadrata({ cvet: CVETA_SHEM.kvadrat }), klej: sKleem({ cvet: CVETA_SHEM.klej }) };
/** Печатные размеры: крышка чуть больше дна. */
const KV = { kryshka: 186, dno: 178 }; const LI = { kryshka: [276, 186], dno: [268, 178] };
const belyy = (m, c) => (m === C ? c : '#fff');

/* ---------- Рисунок на развёрнутом листе ---------- */
/** Донышко w × l и четыре стенки h вокруг него, середина в (0, 0). naoborot — стенки рисунком верх от дна (для нижней детали). */
const krestom = ({ w, l, h }, { verh, bok }, naoborot) => (verh ? `<svg x="${f(-w / 2)}" y="${f(-l / 2)}" width="${f(w)}" height="${f(l)}" viewBox="${f(-w / 2)} ${f(-l / 2)} ${f(w)} ${f(l)}">${verh}</svg>` : '') + [0, 1, 2, 3].map((i) => { const [dl, ot] = i % 2 ? [l, w / 2] : [w, l / 2]; return `<g transform="rotate(${-90 * i}) translate(0 ${f(naoborot ? ot + h : ot)})${naoborot ? ' rotate(180)' : ''}"><svg x="${f(-dl / 2)}" y="0" width="${f(dl)}" height="${f(h)}" viewBox="${f(-dl / 2)} 0 ${f(dl)} ${f(h)}">${bok(dl, h, i)}</svg></g>`; }).join('');
const risunok = (q, m, r, dno) => krestom(r, dno ? { bok: (dl, h) => q.uzor(m, dl, h) } : { verh: q.verh(m, r.w, r.l), bok: (dl, h, i) => q.bok(m, dl, h, i) }, dno);
const PODSKAZKA = 'Вырежьте, переверните рисунком вниз и сложите по схеме.';
const uglom = (S, cx, cy, zerk) => { const h = Math.SQRT1_2; const s = zerk ? -1 : 1; return [s * h, s * h, -h, h, cx, cy]; };

export const listyKvadrat = (id, m) => { const q = KVADRAT[id]; return ['kryshka', 'dno'].map((chto) => { const dno = chto === 'dno'; const S = KV[chto]; const [cx, cy] = [105, 12 + S / 2]; const fon = belyy(m, dno ? q.dno : q.fon); const ram = `x="${f(cx - S / 2)}" y="${f(cy - S / 2)}" width="${S}" height="${S}"`;
  return sheet(P, `<rect ${ram} fill="${fon}"/><g transform="translate(${cx} ${cy}) rotate(45)">${risunok(q, m, razmeryKv(S), dno)}</g>${linii(izKvadrata({ S }), uglom(S, cx, cy, true), { zerk: true, tonko: true }).svg}<rect ${ram} fill="none" stroke="#222" stroke-width=".5"/>` + text(dno ? 'Коробочка' : `Крышка «${q.name}»`, 105, 212, 7.4) + text(PODSKAZKA, 105, 218.5, 3.8, 's') + ryad(malenkie('kvadrat', m), 12, 224, 186, 60)); }); };
export const listyA4 = (id, m) => { const q = A4[id]; return ['kryshka', 'dno'].map((chto) => { const dno = chto === 'dno'; const [X, Y] = LI[chto]; const [x, y] = [(297 - X) / 2, 8]; const r = razmeryA4(X, Y); const ram = `x="${f(x)}" y="${f(y)}" width="${X}" height="${Y}"`;
  return sheet(L, `<rect ${ram} fill="${belyy(m, dno ? q.dno : q.fon)}"/><g transform="translate(${f(x + X / 2)} ${f(y + Y / 2)})">${risunok(q, m, r, dno)}</g>${linii(izA4({ X, Y }), [-1, 0, 0, 1, x + X, y], { zerk: true, tonko: true }).svg}<rect ${ram} fill="none" stroke="#222" stroke-width=".5"/>` + text(`${dno ? 'Коробочка' : `Крышка «${q.name}»`}. ${PODSKAZKA}`, 148.5, 199.3, 4.2, 's')); }); };

/* ---------- Шаблоны ---------- */
const malenkie = (id, m) => { const s = MODELI[id].shagi; const k0 = vmestit(s[0].st, { pole: 78 }).k; return s.map((q) => kartinka(q, { cvet: CVETA_SHEM[id], m: m === C ? C : 'chb', k0 })); };
export const shablonA4 = () => { const [X, Y] = LI.kryshka; const [x, y] = [10.5, 8]; const { vse, svg } = linii(izA4({ X, Y }), [1, 0, 0, 1, x, y], { zerk: false }); return sheet(L, svg + nomera(vse, x, y, X, [], Y) + `<rect x="${x}" y="${y}" width="${X}" height="${Y}" fill="none" stroke="#222" stroke-width=".5"/>` + legenda(20, 198.5) + text('Коробочка из А4. Линии держите к себе, цифры это номера шагов.', 176, 199.8, 4, 's')); };
export const shablonKvadrat = () => { const S = KV.kryshka; const [cx, cy] = [105, 12 + S / 2]; const { vse, svg } = linii(izKvadrata({ S }), uglom(S, cx, cy), { zerk: false }); return sheet(P, svg + nomera(vse, cx - S / 2, cy - S / 2, S) + `<rect x="${cx - S / 2}" y="${cy - S / 2}" width="${S}" height="${S}" fill="none" stroke="#222" stroke-width=".5"/>` + text('Коробочка из квадрата', 105, 212, 7.4) + legenda(56, 217.5) + ryad(malenkie('kvadrat', C), 12, 224, 186, 60)); };
/** Лоток с клеем: квадрат, стенка 45 мм, уголки намазать. */
export const shablonKlej = (m) => { const [a, h, x, y] = [186, 45, 12, 12]; const b = a - h; const fon = m === C ? ['#ffd97a', '#fff3cf', '#ff9f3b'] : ['#fff', '#fff', '#fff']; const ug = [[0, 0, 1, 1], [a, 0, -1, 1], [0, a, 1, -1], [a, a, -1, -1]];
  return sheet(P, `<g transform="translate(${x} ${y})"><path d="M${h} 0H${b}V${a}H${h}ZM0 ${h}H${a}V${b}H0Z" fill="${fon[0]}"/><path d="M${h} ${h}H${b}V${b}H${h}Z" fill="${fon[1]}"/>` + [0, 1, 2, 3].map((i) => `<g transform="translate(${a / 2} ${a / 2}) rotate(${i * 90}) translate(0 ${a / 2 - h / 2})">${[-2, -1, 0, 1, 2].map((n) => `<circle cx="${n * 18}" cy="${n % 2 ? 7 : -7}" r="5" fill="${fon[2]}"${m === C ? '' : ' stroke="#222" stroke-width=".6"'}/>`).join('')}</g>`).join('')
    + ug.map(([u, v, sx, sy]) => `<path d="M${u + sx * 6} ${v + sy * 8}V${v + sy * h}H${u + sx * h}V${v}H${u + sx * h}V${v + sy * 4}Z" fill="#fff"/><path d="M${u + sx * 7} ${v + sy * h}V${v + sy * 11}L${u + sx * (h - 1.5)} ${v + sy * 7}V${v + sy * h}" fill="#fff" stroke="#222" stroke-width=".5"/>` + text('клей', u + sx * 25, v + sy * 28 + 1.6, 5, 's')).join('')
    + `<path d="M${h} 0H${b}V${h}M${b} ${b}V${a}H${h}V${b}M${h} ${h}V0M0 ${h}V${b}M${a} ${h}V${b}" fill="none" stroke="#222" stroke-width=".6"/><path d="M${h} ${h}V${b}M${b} ${h}V${b}M0 ${h}H${a}M0 ${b}H${a}" fill="none" stroke="#2f6fb5" stroke-width=".6" stroke-dasharray="3 2"/></g>` + text('Коробочка с клеем', 105, 212, 7.4) + text('Вырежьте по сплошной линии, согните по пунктиру. Уголки «клей» спрячьте внутрь.', 105, 218.5, 3.8, 's') + ryad(malenkie('klej', m), 12, 224, 186, 60)); };

/* ---------- Готовый вид ---------- */
const okrVida = (q, m) => ({ fon: belyy(m, q.fon), vn: '#fff', verh: (w, l) => q.verh(m, w, l), bokX: (dl, h) => q.bok(m, dl, h, 1), bokY: (dl, h) => q.bok(m, dl, h, 0) });
const okrDna = (q, m, vn) => ({ fon: belyy(m, q.dno), vn, bokX: (dl, h) => q.uzor(m, dl, h), bokY: (dl, h) => q.uzor(m, dl, h) });
/** Коробочка с приподнятой крышкой. */
export const vidKvadrat = (id, m, dop = {}) => { const q = KVADRAT[id]; const [r, k] = [razmeryKv(KV.dno), razmeryKv(KV.kryshka)]; return obyom([...otkrytaya(r, okrDna(q, m, belyy(m, q.dno)), { shvy: true }), ...kryshka(k, okrVida(q, m), { z: k.h * 0.62 })], { m, yaw: 27, pitch: 52, pole: 84, ...dop }); };
export const vidA4 = (id, m, dop = {}) => { const q = A4[id]; const [r, k] = [razmeryA4(...LI.dno), razmeryA4(...LI.kryshka)]; const [bk, bd] = [bortiki(k, true), bortiki(r, false)]; const [ov, od] = [okrVida(q, m), okrDna(q, m, '#fff')];
  const bezShva = (s) => s.replace(/<path d="M[^"]*" fill="none"[^>]*>/g, '');
  return obyom([...otkrytaya(r, { ...od, bokX: (dl, h) => od.bokX(dl, h) + bd.x(dl, h), bokY: (dl, h) => od.bokY(dl, h) + bezShva(bd.y(dl, h)) }), ...kryshka(k, { ...ov, bokX: (dl, h) => ov.bokX(dl, h) + bk.x(dl, h), bokY: (dl, h) => ov.bokY(dl, h) + bezShva(bk.y(dl, h)) }, { z: k.h * 0.6 })], { m, yaw: 24, pitch: 50, pole: 88, ...dop }); };
const podlozhka = (m, c) => `<rect width="100" height="100" fill="${belyy(m, c)}"/>`;
export const kartKvadrat = (id, m) => podlozhka(m, '#eef5fb') + vidKvadrat(id, m);
export const kartA4 = (id, m) => podlozhka(m, '#fdf5e6') + vidA4(id, m);
