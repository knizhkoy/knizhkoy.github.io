// Листы школьного проекта: что на каком листе и где стоит, в миллиметрах.
// Раскладка одна на всех: предпросмотр на странице, PDF и готовые листы. Содержание листов берёт и файл Word.
import { drevo, KTO, sostav } from './drevo.js';
import { slitno } from './pismo.js';
import { shirina } from './shirina.js';

export const W = 210;
export const H = 297;
const X = 22; // слева запас под дырокол
const SH = 176;
const NIZ = 280; // ниже номер страницы
/** Картинка листа: рисунок 297 × 181 во всю ширину. */
export const KART = [SH, (SH * 181) / 297];
const VERH = 42;
const [CHYORNYJ, SERYJ, LINIYA] = ['#222222', '#5b5b5b', '#8f8f8f'];

/** Что войдёт в проект. D — данные страницы (proekt.json); o — выбор: { listy, vidy — кто отмечен, svoi — свои страницы [{ id, chto }], imya, klass, shkola, uchitel, gorod, god,
 *  pravki — что человек поправил: { лист: { zag, bloki, fakt, kart, lenta, karty, punkty, podzag, nad, lica, chisla, ryady, razbor, bukvy } }, vysoty и lica — высота своего снимка и где на нём голова }.
 *  → [{ tip, zag, … }] по порядку; у каждого листа, кроме обложки, есть nomer. */
export function sobrat(D, o) {
  const pravki = o.pravki ?? {};
  const vysoty = { ...D.vysoty, ...o.vysoty };
  /** Правки поверх готового листа: пустой заголовок остаётся прежним, стёртый текст станет строчками. */
  const popravit = (l) => {
    const p = pravki[l.id] ?? {};
    const kart = p.kart ?? l.kart;
    const zag = p.zag?.trim();
    return { ...l, kart, nadpisi: D.nadpisi?.[kart], kegl: D.kegl, vys: vysoty[kart] ?? KART[1], ramka: !kart && (p.kart === '' || Boolean(l.svoy)), zag: zag || l.zag, korotko: zag || (l.korotko ?? l.zag), lenta: p.lenta ?? l.lenta, fakt: (p.fakt ?? l.fakt ?? '').trim(), bloki: l.bloki?.map(([k, t, n], i) => [k, (p.bloki?.[i] ?? t).trim(), n, i]) };
  };
  const vidy = Object.entries(D.vidy).filter(([id]) => o.vidy.includes(id));
  const rasskazy = [
    ...vidy.map(([id, v]) => ({ tip: 'rasskaz', id, zag: v.zag, korotko: v.korotko, kart: v.kart ?? id, lenta: v.cvet, bloki: v.bloki.map(([k, t, n]) => [k, t === '{imya}' ? o.imya ?? '' : t, n]), fakt: v.fakt })),
    ...(o.svoi ?? []).map(({ id, chto }) => ({ tip: 'rasskaz', id, svoy: true, zag: D.svoiZag?.[chto] ?? D.svoy, lenta: '', bloki: D.svoiSlova[chto].map((k) => { const [slovo, strok] = [k].flat(); return [slovo, '', strok]; }) })),
  ].map(popravit);
  const fakty = rasskazy.filter((r) => !r.svoy && r.fakt).slice(0, 2).map((r, i) => (i ? r.fakt.charAt(0).toUpperCase() + r.fakt.slice(1) : r.fakt)).join(' ');
  const vse = D.listy.flatMap((l) => {
    if (l.tip === 'vidy') return rasskazy;
    if (!o.listy.includes(l.id)) return [];
    const p = pravki[l.id] ?? {};
    const list = popravit({ ...l, zag: l.name, bloki: l.bloki?.map(([k, t, n]) => [k, t === '{fakty}' ? fakty : t, n]) });
    if (l.bloki) list.bloki = list.bloki.filter(([, t], i) => t || l.bloki[i][1] !== '{fakty}');
    if (l.tip === 'oblozhka') Object.assign(list, { korotko: l.name, krupno: D.krupno, kart: p.kart ?? l.kart ?? l.id, tema: p.zag?.trim() || D.tema, podzag: (p.podzag ?? D.podzag ?? '').trim(), nad: (p.nad ?? D.nad ?? '').trim(), ...Object.fromEntries(['imya', 'klass', 'shkola', 'uchitel', 'gorod', 'god'].map((k) => [k, (o[k] ?? '').trim()])) });
    if (l.karty) { list.znachkov = l.karty.length; list.karty = (p.karty ?? l.karty).map(([k, t], i) => [k.trim(), t.trim(), l.znaki ? l.karty[i]?.[2] : i]).filter(([k]) => k); }
    if (l.tip === 'padezhi') Object.assign(list, { chisla: l.chisla.map(([k, t], i) => [k, (p.chisla?.[i] ?? t).trim()]), razbor: (p.razbor ?? l.razbor).trim(), ryady: l.ryady.map(([k, v, ...slova], i) => [k, v, ...slova.map((t, j) => (p.ryady?.[i]?.[j] ?? t).trim())]) });
    if (l.tip === 'bukvy') list.bukvy = l.bukvy.map(([b, t], i) => [b, (p.bukvy?.[i] ?? t).trim()]);
    if (l.punkty) list.punkty = (p.punkty ?? l.punkty).map((t) => t.trim()).filter(Boolean);
    if (l.tip === 'drevo') list.lyudi = rodnya(D, rasskazy, p.lica === 'net' ? {} : { ...D.lica, ...o.lica });
    if (l.tip === 'cveta') list.cveta = Object.entries(D.cveta).map(([id, [cvet, name, , chto]]) => ({ cvet, name, chto, kto: rasskazy.filter((r) => r.lenta === id).map((r) => malaya(r.korotko)) }));
    return [list];
  });
  vse.forEach((l, i) => { l.nomer = l.tip === 'oblozhka' ? 0 : i + 1; });
  for (const l of vse) if (l.tip === 'soderzhanie') l.punkty = vse.slice(vse.indexOf(l) + 1).map((q) => [q.korotko || q.zag, q.nomer]);
  return vse;
}
/** Семейное древо: кто отмечен, с именем из первой строчки его листа и лицом с его картинки. Ребёнок на древе всегда. */
function rodnya(D, rasskazy, lica) {
  const list = (id) => rasskazy.find((l) => l.id === id);
  const lyudi = sostav().filter((q) => q.id === 'ya' || list(q.id));
  for (const [id, v] of Object.entries(D.vidy)) if (v.vDreve && list(id)) lyudi.push({ id, kto: id, pok: 0, podpis: v.vDreve });
  return lyudi.map((q) => ({ podpis: KTO.ru[q.kto], ...q, imya: list(q.id)?.bloki[0][1] ?? '', kart: list(q.id)?.kart, vys: list(q.id)?.vys, lico: lica[list(q.id)?.kart] }));
}
const malaya = (t) => t.charAt(0).toLowerCase() + t.slice(1);

/* ---------- Кирпичики: строка, линия, фигура, картинка ---------- */

const tekst = (t, x, y, size, { b = false, c = CHYORNYJ, gde = 'l', kontur } = {}) => { const w = shirina(t, size, b); return { t, x: gde === 'l' ? x : gde === 'c' ? x - w / 2 : x - w, y, size, b, c, w, kontur }; };
const liniya = (x1, x2, y) => ({ d: `M${f(x1)} ${f(y)}H${f(x2)}`, l: LINIYA, lw: 0.35 });
const f = (n) => String(Math.round(n * 100) / 100);
const ryad = (x1, x2, y, n, shag) => Array.from({ length: n }, (_, i) => liniya(x1, x2, y + i * shag));
/** Закладка с вырезом внизу. */
const lenta = (x, y, w, h, c) => ({ d: `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}L${f(x + w / 2)} ${f(y + h - w * 0.42)}L${f(x)} ${f(y + h)}Z`, c, l: CHYORNYJ, lw: 0.6 });
const korobka = (x, y, w, h, r, c) => ({ d: `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`, c, l: CHYORNYJ, lw: 0.6 });

/** Абзац из кусков [текст, жирный] строками не шире w → [[{ t, b, x }]]. */
function abzac(kuski, size, w) {
  const out = [[]];
  let x = 0;
  for (const [t, b] of kuski) {
    for (const s of slitno(t)) {
      const dl = shirina(s, size, b);
      if (x && x + dl > w) { out.push([]); x = 0; }
      const pred = out.at(-1).at(-1);
      if (pred && pred.b === b) pred.t += ` ${s}`; else out.at(-1).push({ t: s, b, x });
      x += dl + shirina(' ', size, b);
    }
  }
  return out;
}
/** Текст не длиннее n строк: не поместился — мельче. → [строки, размер] */
function vmestit(t, size, w, n) {
  let a = abzac([[t, false]], size, w);
  while (a.length > n && size > 4) { size -= 0.2; a = abzac([[t, false]], size, w); }
  return [a, size];
}
const poShirine = (t, size, w, b = true) => Math.min(size, (size * w) / shirina(t, size, b));
/** Слова поверх рисунка: [что, середина x, низ букв y, размер, не шире] в миллиметрах рисунка 297 × 181; k — во сколько раз он на листе меньше. */
export const nadpisat = (vse, x0, y0, k) => (vse ?? []).map(([t, x, y, size, w]) => ({ ...tekst(t, x0 + x * k, y0 + y * k, poShirine(t, size, w) * k, { b: true, gde: 'c' }), naKart: true }));
const postavit = (stroki, x, y, size, shag, akcent) => stroki.flatMap((s, i) => s.map((q) => tekst(q.t, x + q.x, y + i * shag, size, { b: q.b, c: q.b ? akcent : CHYORNYJ })));

/** Заголовок слева сверху: длинный мельче, очень длинный в две строки. */
function zagolovok(t, w, akcent) {
  const size = Math.min(11, Math.max(8.4, (11 * w) / shirina(t, 11, true)));
  const stroki = abzac([[t, true]], size, w).slice(0, 2);
  return stroki.map((s, i) => tekst(s[0].t, X, (stroki.length > 1 ? 18 : 26) + i * size * 1.05, size, { b: true, c: akcent }));
}

/* ---------- Листы ---------- */

function rasskaz(l, { cvetno, gotovo, cveta, akcent }) {
  const [zalivka, nazvanie, korotko] = cveta?.[l.lenta] ?? [];
  const out = zagolovok(l.zag, zalivka ? 148 : SH, akcent);
  if (zalivka) out.push(lenta(180, -1, 14, 35, cvetno ? zalivka : '#ffffff'), tekst(`${nazvanie}: ${korotko}`, X, 35.500, 4.8, { c: SERYJ }));
  const sKart = l.kart || l.ramka;
  if (l.kart) out.push({ kart: l.kart, x: X, y: VERH, w: SH, h: l.vys }, ...nadpisat(l.nadpisi, X, VERH, SH / 297));
  else if (l.ramka) out.push(korobka(X, VERH, SH, l.vys, 5, '#ffffff'), tekst('Место для рисунка или фото', X + SH / 2, VERH + l.vys / 2, 5, { gde: 'c', c: '#9a9a9a' }));
  const verh = sKart ? VERH + l.vys + 5 : VERH;
  const mesto = NIZ - verh;
  const bloki = gotovo ? l.bloki : [...l.bloki.map(([k, , n]) => [k, '', n]), ...(l.fakt || l.svoy ? [['Интересно', '']] : [])];
  // Где текста нет, остаются строчки: их допишут ручкой
  const pusto = bloki.filter(([, t]) => !t).map(([k, , n]) => [k, n]);
  const stroki = pusto.reduce((s, [, n]) => s + (n ?? 2), 0) * 9.5;
  let size = l.kegl ?? (sKart ? 6.2 : 7); // малышам крупнее
  let abz; let fakt; let zanyato;
  for (; ; size -= 0.1) {
    abz = bloki.map(([k, t]) => (t ? abzac([[`${k}:`, true], [t, false]], size, SH) : null));
    fakt = gotovo && l.fakt ? abzac([['Интересно:', true], [l.fakt, false]], size, SH - 12) : null;
    zanyato = abz.reduce((s, a) => s + (a ? a.length * size * 1.32 : 0), 0) + (pusto.length < bloki.length ? bloki.length - 1 : 0) * size * 0.55 + (fakt ? fakt.length * size * 1.32 + 12 : 0);
    if (zanyato + stroki <= mesto || size < 4) break;
  }
  const [shag, prosvet] = [size * 1.32, pusto.length === bloki.length ? 0 : size * 0.55 + (pusto.length ? 0 : Math.min(2.4, (mesto - zanyato) / (abz.length + 1)))];
  const [skolko, shagStrok] = razdelit(pusto, mesto - zanyato);
  let y = verh;
  bloki.forEach(([k], i) => {
    if (abz[i]) { out.push(...postavit(abz[i], X, y + size * 0.95, size, shag, akcent)); y += abz[i].length * shag + prosvet; return; }
    const n = skolko.shift();
    out.push(...strochki(k, n, y, shagStrok, akcent, l.kegl && size));
    y += n * shagStrok + prosvet;
  });
  if (fakt) {
    const h = fakt.length * shag + 7;
    const sverhu = Math.min(y + 2, NIZ - h);
    out.push(korobka(X, sverhu, SH, h, 4, cvetno ? '#fff3c4' : '#ffffff'), ...postavit(fakt, X + 6, sverhu + 3.500 + size * 0.95, size, shag, akcent));
  }
  return out;
}
/** Сколько строчек дать каждому слову [слово, сколько просит] и какой между ними шаг, чтобы занять всё место. */
function razdelit(slova, mesto) {
  const zadano = slova.reduce((s, [, n]) => s + (n ?? 0), 0);
  const prosto = slova.filter(([, n]) => !n).length;
  const skolko = slova.map(([, n]) => n ?? Math.min(6, Math.max(2, Math.floor((mesto / 10 - zadano) / prosto))));
  // Место внизу осталось — добавим строчек последним словам: там пишут больше всего
  if (zadano) for (let i = slova.length - 1, est = Math.floor(mesto / 10.5) - skolko.reduce((a, b) => a + b, 0); i >= 0 && est > 0; i -= 1) if (!slova[i][1]) { skolko[i] += 1; est -= 1; }
  return [skolko, Math.min(10.5, mesto / (skolko.reduce((a, b) => a + b, 0) + 0.2))];
}
/** «Где живёт: ______» — строчки, чтобы написать самому. */
function strochki(slovo, n, verh, shag, akcent, size) {
  const y = verh + shag * 0.85;
  const k = tekst(`${slovo}:`, X, y, size || 5.6, { b: true, c: akcent });
  return [k, liniya(X + k.w + 2, X + SH, y + 0.8), ...ryad(X, X + SH, y + shag + 0.8, n - 1, shag)];
}
/** Картинки столбиком, рядом с каждой слово и пояснение. Все на месте — это одна картинка, часть убрали — берём нужные куски. znaki — у каждой строки своя картинка. */
function karty(l, { gotovo, akcent }) {
  const n = l.karty.length;
  const stolbik = !l.znaki && n === l.znachkov;
  const dy = stolbik ? 234 / n : Math.min(46, 234 / n);
  const x = X + 45;
  const w = X + SH - x;
  const kart = (i, y) => (l.znaki ? { kart: i, x: X, y, w: 36, h: 36 } : { kart: l.id, x: X, y: y - (234 / l.znachkov) * i, w: 36, h: 234, klip: [X, y, 36, 36] });
  return [...zagolovok(l.zag, SH, akcent), ...eshcheStrochki(l, VERH + dy * n, akcent), ...(stolbik ? [{ kart: l.id, x: X, y: VERH, w: 36, h: 234 }] : []), ...l.karty.flatMap(([k, t, i], nomer) => {
    const seredina = VERH + dy * nomer + dy / 2 - 1.5;
    const out = stolbik ? [] : [kart(i, seredina - 18)];
    if (!gotovo || !t) return [...out, tekst(k, x, seredina - 7, poShirine(k, 6.4, w), { b: true, c: akcent }), ...ryad(x, x + w, seredina + 4, 2, 10)];
    const [a, size] = vmestit(t, 5.8, w, 3);
    const shag = (size * 7.8) / 5.8;
    const y = seredina - (a.length * shag + 9) / 2 + 6;
    return [...out, tekst(k, x, y, poShirine(k, 6.8, w), { b: true, c: akcent }), ...postavit(a, x, y + 9, size, shag, akcent)];
  })];
}
/** Под карточками осталось место — строчки, чтобы дописать своё. */
function eshcheStrochki(l, verh, akcent) {
  const n = Math.min(10, Math.floor((NIZ - verh - 8) / 11));
  return l.eshche && n > 1 ? [tekst(l.eshche, X, verh + 8, 5.6, { b: true, c: akcent }), ...ryad(X, X + SH, verh + 19, n - 1, 11)] : [];
}
/** Имя на уроке русского: сколько букв и звуков, таблица падежей, разбор. */
function padezhi(l, { cvetno, gotovo, akcent }) {
  const out = zagolovok(l.zag, SH, akcent);
  const w = (SH - 12) / 4;
  l.chisla.forEach(([k, t], i) => {
    const x = X + i * (w + 4);
    out.push(korobka(x, VERH, w, 25, 4, cvetno ? '#fff3c4' : '#ffffff'), gotovo && t ? tekst(t, x + w / 2, VERH + 13, 11, { b: true, c: akcent, gde: 'c' }) : liniya(x + 9, x + w - 9, VERH + 13.500), tekst(k, x + w / 2, VERH + 20.500, 4.8, { gde: 'c' }));
  });
  const [verh, dy, x] = [75, 27, X + 52];
  out.push(liniya(X, X + SH, verh));
  l.ryady.forEach(([k, vopros, forma, slova], i) => {
    const y = verh + i * dy;
    out.push(tekst(k, X, y + 11, 5.6, { b: true }), tekst(vopros, X, y + 19.500, 5.2, { c: SERYJ }), liniya(X, X + SH, y + dy));
    if (!gotovo || !forma) { out.push(...ryad(x, X + SH - 2, y + 11.500, 2, 10)); return; }
    out.push(tekst(forma, x, y + 11, poShirine(forma, 7.4, X + SH - x), { b: true, c: akcent }));
    if (slova) { const [a, size] = vmestit(slova, 5.6, X + SH - x, 1); out.push(...postavit(a, x, y + 19.500, size, size * 1.15, akcent)); }
  });
  if (!gotovo || !l.razbor) return [...out, ...strochki('Разбор', 3, 239, 11, akcent)];
  const a = abzac([['Разбор:', true], [l.razbor, false]], 5.8, SH - 12);
  return [...out, korobka(X, 244, SH, a.length * 7.7 + 7, 4, cvetno ? '#fff3c4' : '#ffffff'), ...postavit(a, X + 6, 253.200, 5.8, 7.7, akcent)];
}
/** Имя по буквам: большая буква на карточке и слово, в котором она видна. */
const KARTOCHKI = ['#ffd84d', '#ff9db2', '#8fd0f0', '#a8d98a', '#ffb067', '#c9aee8'];
function bukvy(l, { cvetno, gotovo, akcent }) {
  const n = l.bukvy.length;
  const dy = Math.min(46, 234 / n);
  const k = dy - 4;
  const x = X + k + 9;
  const out = [...zagolovok(l.zag, SH, akcent), ...eshcheStrochki(l, VERH + dy * n, akcent)];
  l.bukvy.forEach(([b, t], i) => {
    const y = VERH + dy * i;
    out.push(korobka(X, y, k, k, k * 0.16, cvetno ? KARTOCHKI[i % KARTOCHKI.length] : '#ffffff'));
    if (b) out.push(tekst(b, X + k / 2, y + k * 0.79, k * 0.8, { b: true, gde: 'c', c: '#ffffff', kontur: 0.8 }));
    if (!gotovo || !t) { out.push(liniya(x, X + SH, y + k / 2 + 4)); return; }
    const size = Math.min(poShirine(t, 11, X + SH - x), k * 0.5);
    let gde = x;
    for (const [s, zhirno] of poBukve(t, b)) { out.push(tekst(s, gde, y + k / 2 + size * 0.35, size, zhirno ? { b: true, c: akcent } : {})); gde += shirina(s, size, zhirno); }
  });
  return out;
}
/** Слово → куски [текст, выделить ли]: выделена буква имени. */
export function poBukve(t, b) {
  const j = b ? t.toLowerCase().indexOf(b.toLowerCase()) : -1;
  return (j < 0 ? [[t, false]] : [[t.slice(0, j), false], [t[j], true], [t.slice(j + 1), false]]).filter(([s]) => s);
}
/** Семейное древо чуть уменьшено, чтобы сверху поместился заголовок. Лицо в кружке — кусок картинки с листа этого человека. */
function semeynoeDrevo(l, { cvetno, akcent }) {
  const k = 0.92;
  const [dx, dy] = [105 * (1 - k), 285 * (1 - k) - 3]; // под травой номер страницы
  return [...zagolovok(l.zag, SH, akcent), ...drevo({ lyudi: l.lyudi, stil: cvetno ? 'leto' : 'raskraska', nazvanie: '' }).chto.flatMap((q) => {
    if (q.foto) {
      const { kart, vys, lico } = l.lyudi.find((c) => c.id === q.foto);
      if (!lico) return [];
      const [x, y, r] = [dx + q.x * k, dy + q.y * k, q.r * k];
      const m = r / lico[2];
      return { kart, x: x - lico[0] * m, y: y - lico[1] * m, w: 297 * m, h: ((297 * vys) / SH) * m, klip: [x, y, r] };
    }
    if (q.t) return tekst(q.t, dx + q.x * k, dy + q.y * k, q.size * k, { b: q.bold, c: q.color, gde: 'c' });
    return { d: q.d, m: [dx, dy, k], c: q.fill, l: q.stroke, lw: q.lw };
  })];
}
/** Какая часть листа с древом идёт картинкой в Word: слева, сверху, ширина, высота. */
export const OKNO_DREVA = [10, 42, 190, 245];
function cvetaStranic(l, { cvetno, gotovo, akcent }) {
  const dy = 232 / l.cveta.length;
  return [...zagolovok(l.zag, SH, akcent), ...l.cveta.flatMap(({ cvet, name, chto, kto }, i) => {
    const y = VERH + dy * i;
    const out = [lenta(X, y, 16, 29, cvetno ? cvet : '#ffffff'), tekst(name, X + 24, y + 7, 6.8, { b: true })];
    if (!gotovo) return [...out, ...ryad(X + 24, X + SH, y + 17, 2, 10)];
    const a = abzac([[chto, false]], 5.6, SH - 24);
    out.push(...postavit(a, X + 24, y + 15.500, 5.6, 7.4, akcent));
    if (kto.length) {
      let size = 5;
      let k = abzac([['В этом проекте:', true], [`${kto.join(', ')}.`, false]], size, SH - 24);
      while (k.length > 2 && size > 3.4) { size -= 0.2; k = abzac([['В этом проекте:', true], [`${kto.join(', ')}.`, false]], size, SH - 24); }
      out.push(...postavit(k, X + 24, y + 15.500 + a.length * 7.4 + 0.6, size, size * 1.3, SERYJ));
    }
    return out;
  })];
}
function soderzhanie(l, { akcent }) {
  const shag = Math.min(11, 236 / Math.max(1, l.punkty.length));
  const size = Math.min(6.2, Math.max(shag * 0.68, Math.min(3.5, shag * 0.76))); // полсотни строк: теснее, но не мельче
  const tochka = shirina('. ', size);
  return [...zagolovok(l.zag, SH, akcent), ...l.punkty.flatMap(([t, n], i) => {
    const y = VERH + shag * (i + 0.7);
    const [a, b] = [tekst(t, X, y, poShirine(t, size, SH - 14, false)), tekst(String(n), X + SH, y, size, { gde: 'r' })];
    const k = Math.floor((b.x - 3 - a.x - a.w - 2) / tochka);
    return k > 0 ? [a, tekst('. '.repeat(k).trim(), b.x - 3, y, size, { gde: 'r', c: SERYJ }), b] : [a, b];
  })];
}
function spisok(l, { akcent }) {
  let size = l.kegl ? 6.4 : 5.6;
  const vysota = () => l.punkty.reduce((s, t) => s + abzac([[t, false]], size, SH - 9).length * ((size * 7.6) / 5.6) + 3.4, 6 + (l.eshche ? 24 : 0));
  while (vysota() > NIZ - VERH && size > 4) size -= 0.1; // строк много — буквы мельче
  const shag = (size * 7.6) / 5.6;
  const out = zagolovok(l.zag, SH, akcent);
  let y = VERH + 6;
  l.punkty.forEach((t, i) => {
    const a = abzac([[t, false]], size, SH - 9);
    out.push(tekst(`${i + 1}.`, X, y, size), ...postavit(a, X + 9, y, size, shag, akcent));
    y += a.length * shag + 3.4;
  });
  if (l.eshche) out.push(tekst(l.eshche, X, y + 5, 5.6, { b: true, c: akcent }), ...ryad(X, X + SH, y + 16, Math.min(6, Math.floor((NIZ - y - 14) / 11) + 1), 11));
  return out;
}
function oblozhka(l, { cvetno, akcent }) {
  const cx = X + SH / 2;
  const out = [];
  const shk = abzac([[l.shkola, false]], 5, SH).filter((s) => s.length).slice(0, 3);
  shk.forEach((s, i) => out.push(tekst(s[0].t, cx, 22 + i * 7, 5, { gde: 'c' })));
  if (!shk.length) out.push(liniya(X + 16, X + SH - 16, 23));
  if (l.nad) out.push(tekst(l.nad, cx, 48, 7, { gde: 'c' }));
  const size = Math.min(24, (24 * (SH - 4)) / shirina(l.tema, 24, true));
  const niz = 53 + size * 0.86;
  out.push(tekst(l.tema, cx, niz, size, cvetno ? { b: true, gde: 'c', c: akcent } : { b: true, gde: 'c', c: '#ffffff', kontur: 0.7 }));
  if (l.krupno) { // имя на табличке, как на бейджике; пусто — впишут сами
    const s = poShirine(l.podzag, 13, 140);
    const pw = l.podzag ? Math.max(60, shirina(l.podzag, s, true) + 18) : 120;
    out.push(korobka(cx - pw / 2, niz + 5, pw, 18, 6, cvetno ? '#ffe27a' : '#ffffff'));
    if (l.podzag) out.push(tekst(l.podzag, cx, niz + 14 + s * 0.35, s, cvetno ? { b: true, gde: 'c' } : { b: true, gde: 'c', c: '#ffffff', kontur: 0.5 }));
  } else if (l.podzag) out.push(tekst(l.podzag, cx, niz + 12.500, 7.6, { gde: 'c' }));
  const [kw, kh, ky] = [160, (160 * 210) / 297, l.krupno ? 101 : 98];
  out.push(l.kart ? { kart: l.kart, x: cx - kw / 2, y: ky, w: kw, h: kh } : korobka(cx - kw / 2, ky, kw, kh, 5, '#ffffff'));
  [['Автор', l.imya], ['Класс', l.klass], ['Учитель', l.uchitel]].forEach(([k, v], i) => {
    const y = 226 + i * 11.500;
    const s = tekst(`${k}:`, 96, y, 5.8, { b: true });
    out.push(s, v ? tekst(v, 96 + 27, y, Math.min(5.8, (5.8 * 75) / shirina(v, 5.8))) : liniya(96 + 27, X + SH, y + 0.8));
  });
  const gde = [l.gorod, l.god].filter(Boolean).join(', ');
  if (gde) out.push(tekst(gde, cx, 279, 5.4, { gde: 'c' }));
  return out;
}
/** Карточки на вырезание, по 12 на листе: [название группы, цвет, что сделать]. Пустые впишут сами. */
export const NA_LISTE = 12;
function banka(l, { cvetno, akcent }) {
  const [w, h, x0, y0] = [62, 66, 12, 14];
  return [
    { d: `M${f(x0)} ${f(y0)}H${f(x0 + w * 3)}V${f(y0 + h * 4)}H${f(x0)}Z${[1, 2].map((i) => `M${f(x0 + w * i)} ${f(y0)}V${f(y0 + h * 4)}`).join('')}${[1, 2, 3].map((i) => `M${f(x0)} ${f(y0 + h * i)}H${f(x0 + w * 3)}`).join('')}`, l: LINIYA, lw: 0.35 },
    ...l.karty.flatMap(([gruppa, cvet, chto], i) => {
      const [x, y] = [x0 + w * (i % 3), y0 + h * Math.floor(i / 3)];
      const out = [korobka(x + 3, y + 3, w - 6, h - 6, 5, '#ffffff'), korobka(x + 3, y + 3, w - 6, 13, 5, cvetno ? cvet : '#ffffff')];
      if (gruppa) out.push(tekst(gruppa, x + w / 2, y + 11.4, poShirine(gruppa, 5, w - 12), { b: true, gde: 'c' }));
      if (!chto) return [...out, ...ryad(x + 8, x + w - 8, y + 29, 3, 11)];
      const [a, size] = vmestit(chto, 5.4, w - 13, 5);
      const verh = y + 39.5 - ((a.length - 1) * size * 1.25) / 2 + size * 0.35;
      return [...out, ...a.map((s, j) => tekst(s[0].t, x + w / 2, verh + j * size * 1.25, size, { gde: 'c' }))];
    }),
  ];
}
const LISTY = { banka, rasskaz, karty, cveta: cvetaStranic, soderzhanie, spisok, oblozhka, drevo: semeynoeDrevo, padezhi, bukvy };

/** Лист из sobrat() → [{ t, x, y, size, b, c, w, kontur? } | { d, c?, l?, lw, m? } | { kart, x, y, w, h, klip? }].
 *  m — сдвиг и масштаб [x, y, k]; klip — видна только часть картинки: круг [x, y, r] или прямоугольник [x, y, w, h].
 *  o: cvetno — цветной или раскраска; gotovo — готовый текст или строчки; cveta — цвета страниц; akcent — цвет заголовков. */
export function razlozhit(l, { cvetno = true, gotovo = true, cveta, akcent = '#c8102e' } = {}) {
  const out = LISTY[l.tip](l, { cvetno, gotovo, cveta, akcent: cvetno ? akcent : CHYORNYJ });
  if (l.nomer) out.push(tekst(String(l.nomer), X + SH / 2, 289, 4.8, { gde: 'c', c: SERYJ }));
  out.push(tekst('книжкой.рф', X + SH, 289, 3, { gde: 'r', c: '#8b8b8b' }));
  return out;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** Рисунок листа. kartinka(q) → разметка картинки q.kart в прямоугольнике q. */
let klipov = 0;
export const vSvg = (chto, kartinka) => chto.map((q) => {
  if (q.klip) { const [x, y, r, h] = q.klip; klipov += 1; return `<clipPath id="klip${klipov}">${h ? `<rect x="${f(x)}" y="${f(y)}" width="${f(r)}" height="${f(h)}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`}</clipPath><g clip-path="url(#klip${klipov})">${kartinka(q)}</g>`; }
  if (q.kart) return kartinka(q);
  if (q.d) return `<path d="${q.d}"${q.m ? ` transform="translate(${f(q.m[0])} ${f(q.m[1])}) scale(${q.m[2]})"` : ''} fill="${q.c ?? 'none'}"${q.l ? ` stroke="${q.l}" stroke-width="${q.lw}" stroke-linejoin="round"` : ''}/>`;
  return `<text x="${f(q.x)}" y="${f(q.y)}" font-size="${f(q.size)}" textLength="${f(q.w)}" lengthAdjust="spacingAndGlyphs" style="text-anchor:start;font-weight:${q.b ? 700 : 400};fill:${q.c}${q.kontur ? `;stroke:${CHYORNYJ};stroke-width:${q.kontur}` : ''}">${esc(q.t)}</text>`;
}).join('');
