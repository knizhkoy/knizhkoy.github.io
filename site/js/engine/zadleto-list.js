// Листы «Заданий на лето»: одна и та же вёрстка для готовых листов А4 и для своей тетради в PDF.
import { shirina } from './shirina.js';
import { diktantyKlassa, nedelya, PLAN_NEDEL, skl, tekstyKlassa } from './zadleto.js';

const OTV = '#b30062';
const SERYY = '#555555';
const NIZ = 280;
const RYAD = 8.2; // между строками для ответа
const LEVO = 12;
const PRAVO = 198;
const IMENA = { mat: 'М', ru: 'Р', chtenie: 'Ч' };
export const PREDMETY = ['mat', 'ru', 'chtenie', 'delo'];

const slovo = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, sleva: true, ...o });
const seredina = (t, y, size, o = {}) => ({ t: String(t), x: 105, y, size, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const pole = (x, y, w, h, fill, stroke) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(stroke ? { stroke, lw: 0.3 } : {}) });
const dlina = (t, size, zhirno = false) => shirina(t, size, zhirno) * 1.02;

/** Перенос по словам; otstup – сколько уже занято в первой строке. */
export function perenos(t, w, size, otstup = 0) {
  const out = [''];
  for (const s of String(t).split(' ')) {
    const p = out[out.length - 1] ? `${out[out.length - 1]} ${s}` : s;
    if (dlina(p, size) > w - (out.length === 1 ? otstup : 0) && (out[out.length - 1] || (otstup && out.length === 1))) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
}

/** Недели словами: 1–3 или 1, 3, 5. */
const ryadNedel = (n) => (n[n.length - 1] - n[0] === n.length - 1 ? `${n[0]}–${n[n.length - 1]}` : n.join(', '));

/* ---------- Лист с заданиями ---------- */

const TX = 21.5;
const TW = PRAVO - TX;

/** plotno – строки ближе друг к другу: для крупных букв после 1 класса. */
function razmery(nedeli, predmety, size, plotno = false) {
  const shag = size * (plotno ? 1.2 : 1.3);
  const zazor = plotno ? 1 : 2;
  const den = plotno ? 7.8 : 9;
  const zad = [];
  let h = 0;
  nedeli.forEach((dni, k) => {
    if (nedeli.length > 1) { zad.push({ vid: 'nedelya', n: dni[0].nedelya, h: 8.5 }); h += 8.5 + (k ? 2 : 0); }
    for (const d of dni) {
      const svoi = predmety.filter((x) => IMENA[x]);
      if (svoi.length) { zad.push({ vid: 'den', d, h: den }); h += den; }
      for (const x of svoi) {
        const stroki = perenos(d[x].vopros, TW, size);
        const hvost = dlina(stroki[stroki.length - 1], size);
        const ryadom = hvost < TW - 48;
        const z = { vid: 'zadanie', x, stroki, hvost, ryadom, linii: ryadom ? 0 : 1, h: stroki.length * shag + (ryadom ? 0 : RYAD) + zazor };
        zad.push(z);
        h += z.h;
      }
      if (d.delo && predmety.includes('delo')) {
        const stroki = perenos(d.delo.opisanie, 172, size);
        zad.push({ vid: 'delo', d, stroki, h: (stroki.length + 1) * shag + 5.5 });
        h += (stroki.length + 1) * shag + 5.5;
      }
    }
  });
  return { zad, h, shag };
}

const VERH = 35;
const MIN = { 1: 6, 2: 5, 3: 5, 4: 5 };
const MAX = { 1: 6.6, 2: 6, 3: 5.8, 4: 5.8 };

function listZadaniy(g, nedeli, predmety) {
  let size = MAX[g];
  let r = razmery(nedeli, predmety, size);
  while (VERH + r.h > NIZ && size > MIN[g] + 0.01) { size = Math.round((size - 0.1) * 10) / 10; r = razmery(nedeli, predmety, size); }
  if (VERH + r.h > NIZ) r = razmery(nedeli, predmety, size, true);
  if (VERH + r.h > NIZ) return null;
  const { zad, shag } = r;
  // Свободное место отдаём строкам для ответа: сначала математике, потом русскому и чтению.
  let svobodno = NIZ - VERH - r.h;
  for (let krug = 0; krug < 6; krug++) {
    for (const x of ['mat', 'ru', 'chtenie']) {
      for (const z of zad) if (z.x === x && svobodno >= RYAD && z.linii < (x === 'mat' ? krug + 2 : krug + 1)) { z.linii++; z.h += RYAD; svobodno -= RYAD; }
    }
  }
  const pauza = Math.min(5, svobodno / Math.max(1, zad.length - 1));

  const n = nedeli.map((d) => d[0].nedelya);
  const out = [
    seredina(nedeli.length > 1 ? `После ${g} класса · недели ${ryadNedel(n)}` : `После ${g} класса · неделя ${n[0]}`, 17, 7.4),
    seredina(nedeli.length > 1 ? 'Задания на лето' : PLAN_NEDEL[n[0] - 1][1], 24.5, 5.4, { c: OTV }),
  ];
  const chto = predmety.filter((x) => IMENA[x]).map((x) => ({ mat: 'М – математика', ru: 'Р – русский язык', chtenie: 'Ч – чтение' })[x]).join(', ');
  if (chto) out.push(slovo(`${chto}. ${predmety.includes('mat') ? 'Считай в тетради, ответ пиши' : 'Ответ пиши'} на строчке.`, LEVO, 31.5, 4.4, { c: SERYY }));
  let y = VERH;
  zad.forEach((z, i) => {
    if (i) y += pauza;
    if (z.vid === 'nedelya') {
      if (i) y += 2;
      out.push(slovo(`Неделя ${z.n}. ${PLAN_NEDEL[z.n - 1][1]}`, LEVO, y + 6, 5.6, { zhirno: true, c: OTV }));
    } else if (z.vid === 'den') {
      out.push(pole(LEVO, y, PRAVO - LEVO, 6.8, '#fff0b8'), slovo(`День ${z.d.den}`, LEVO + 2, y + 5, 5, { zhirno: true }));
      out.push(slovo('сделано', 175, y + 4.9, 4, { c: SERYY }), pole(191, y + 1.2, 4.4, 4.4, '#ffffff', '#222222'));
    } else if (z.vid === 'zadanie') {
      out.push(slovo(IMENA[z.x], LEVO + 2, y + size, size, { zhirno: true, c: OTV }));
      z.stroki.forEach((s, k) => out.push(slovo(s, TX, y + size + k * shag, size)));
      const niz = y + size + (z.stroki.length - 1) * shag;
      if (!z.linii) out.push(liniya(TX + z.hvost + 4, niz + 0.8, PRAVO, niz + 0.8));
      for (let k = 0; k < z.linii; k++) out.push(liniya(TX, niz + 9 + k * RYAD, PRAVO, niz + 9 + k * RYAD));
    } else {
      out.push(pole(LEVO, y + 1, PRAVO - LEVO, z.h - 1.5, '#edf6e8', '#1d7a37'));
      out.push(slovo(`Дело без бумаги: ${z.d.delo.nazvanie}`, LEVO + 4, y + 2 + size, size, { zhirno: true, c: '#1d7a37' }));
      z.stroki.forEach((s, k) => out.push(slovo(s, LEVO + 4, y + 2 + size + (k + 1) * shag, size)));
    }
    y += z.h;
  });
  return out;
}

/* ---------- Лист с ответами: ответы, диктант и текст для чтения ---------- */

const BX = 37; // буква предмета
const OX = 44; // сам ответ

function blokiOtvetov(g, nedeli, predmety, size) {
  const shag = size * 1.32;
  const bloki = [];
  const svoi = predmety.filter((x) => IMENA[x]);
  const abzac = (t, x, w, y, o = {}, otstup = 0) => perenos(t, w, size, otstup).map((s, k) => slovo(s, x + (k ? 0 : otstup), y + k * shag, size, o)).filter((q) => q.t);
  for (const dni of nedeli) {
    const w = dni[0].nedelya;
    if (nedeli.length > 1) bloki.push({ h: 7.5, chasti: [slovo(`Неделя ${w}. ${PLAN_NEDEL[w - 1][1]}`, LEVO, 5.5, 5, { zhirno: true, c: OTV })] });
    if (svoi.length) for (const d of dni) {
      const chasti = [slovo(`День ${d.den}`, LEVO, size, size, { zhirno: true })];
      let y = size;
      for (const x of svoi) {
        const otv = d[x].otvet;
        chasti.push(slovo(IMENA[x], BX, y, size, { zhirno: true }), slovo(otv, OX, y, size, { zhirno: true, c: OTV }));
        const zanyato = dlina(otv, size, true) + 1.5;
        const st = abzac(` ${d[x].poyasnenie}`.trim(), OX, PRAVO - OX, y, {}, zanyato);
        chasti.push(...st);
        y = Math.max(y, ...st.map((q) => q.y)) + shag;
      }
      bloki.push({ h: y - size + 1.6, chasti: [...chasti, liniya(LEVO, y - size + 0.8, PRAVO, y - size + 0.8, 0.15, '#bbbbbb')] });
    }
    if (predmety.includes('ru')) {
      const dk = diktantyKlassa(g)[w - 1];
      const st = abzac(dk.tekst, LEVO + 4, 178, 3 + size + shag);
      const h = (st.length + 1) * shag + 5.5;
      bloki.push({ h: h + 2, chasti: [pole(LEVO, 1, 186, h - 1, '#fff8dc', '#c9a400'), slovo(`Диктант недели: «${dk.nazvanie}», ${dk.slov} ${skl(dk.slov, 'слово', 'слова', 'слов')}`, LEVO + 4, 2.5 + size, size, { zhirno: true }), ...st] });
    }
    if (predmety.includes('chtenie')) {
      const tk = tekstyKlassa(g)[w - 1];
      const st = abzac(tk.tekst, LEVO + 4, 178, 3 + size + shag);
      let y = 3 + size + (st.length + 1) * shag + 1;
      const vop = [];
      tk.voprosy.forEach((q, i) => {
        const a = perenos(`${i + 1}. ${q.vopros}`, 178, size);
        a.forEach((s, k) => vop.push(slovo(s, LEVO + 4, y + k * shag, size)));
        const hvost = dlina(a[a.length - 1], size) + 2;
        const pos = y + (a.length - 1) * shag;
        const b = perenos(q.otvet, 178, size * 1.04, hvost);
        b.forEach((s, k) => s && vop.push(slovo(s, LEVO + 4 + (k ? 0 : hvost), pos + k * shag, size, { zhirno: true, c: OTV })));
        y = pos + b.length * shag;
      });
      const h = y - size + 1.5;
      bloki.push({ h: h + 2, chasti: [pole(LEVO, 1, 186, h - 1, '#eef4fb', '#2a5db0'), slovo(`Почитайте вместе: «${tk.zag}»`, LEVO + 4, 2.5 + size, size, { zhirno: true }), ...st, ...vop] });
    }
  }
  return bloki;
}

const sdvinut = (q, y) => (q.t ? { ...q, y: q.y + y } : { ...q, m: [q.m[0], q.m[1] + y, q.m[2]] });

function listyOtvetov(g, nedeli, predmety) {
  const shapka = (n) => [
    seredina(n.length > 1 ? `После ${g} класса: ответы` : `После ${g} класса · неделя ${n[0]}: ответы`, 17, 7),
    slovo(predmety.includes('ru') ? 'Для взрослого. Диктант сначала прочитайте целиком, потом диктуйте по предложению.' : 'Для взрослого.', LEVO, 25, 4.4, { c: SERYY }),
  ];
  const VER = 30;
  const n = nedeli.map((d) => d[0].nedelya);
  let size = 5.8;
  let bloki = blokiOtvetov(g, nedeli, predmety, size);
  const summa = (b) => b.reduce((s, x) => s + x.h, 0);
  while (VER + summa(bloki) > NIZ && size > 4.21) { size = Math.round((size - 0.1) * 10) / 10; bloki = blokiOtvetov(g, nedeli, predmety, size); }
  if (VER + summa(bloki) > NIZ) return null;
  const pauza = Math.min(5, (NIZ - VER - summa(bloki)) / Math.max(1, bloki.length - 1));
  const out = shapka(n);
  let y = VER;
  for (const b of bloki) { out.push(...b.chasti.map((q) => sdvinut(q, y))); y += b.h + pauza; }
  return out;
}

/** Недели по листам: на лист кладём столько недель подряд, сколько помещается. */
function razlozhit(nedeli, sobrat) {
  const out = [];
  for (let i = 0; i < nedeli.length;) {
    let k = 1;
    let list = sobrat(nedeli.slice(i, i + 1));
    if (!list) throw new Error(`Неделя ${nedeli[i][0].nedelya} не помещается на лист`);
    while (i + k < nedeli.length) { const dalshe = sobrat(nedeli.slice(i, i + k + 1)); if (!dalshe) break; list = dalshe; k++; }
    out.push(list);
    i += k;
  }
  return out;
}

/** Своя тетрадь: сначала листы с заданиями, потом отдельные листы с ответами. */
export function sobratTetrad({ klass = 1, nedeli = [1, 2], predmety = PREDMETY } = {}) {
  const g = Number(klass);
  const n = [...new Set(nedeli.map(Number))].filter((x) => x >= 1 && x <= 10).sort((a, b) => a - b);
  const pr = PREDMETY.filter((x) => predmety.includes(x));
  const dni = n.map((w) => nedelya(g, w));
  const zadaniya = n.length && pr.length ? razlozhit(dni, (d) => listZadaniy(g, d, pr)) : [];
  const otvety = pr.some((x) => IMENA[x]) && n.length ? razlozhit(dni, (d) => listyOtvetov(g, d, pr)) : [];
  return { klass: g, nedeli: n, predmety: pr, zadaniya, otvety, listy: [...zadaniya, ...otvety] };
}

/** Готовый лист одной недели для набора А4. */
export const listNedeli = (g, w, otvety) => sobratTetrad({ klass: g, nedeli: [w] })[otvety ? 'otvety' : 'zadaniya'][0];
