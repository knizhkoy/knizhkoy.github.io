// Движок страницы «Анализ стихотворения»: строфы и слоги, рифмовка, размер по отмеченным ударениям, черновик и PDF.
import { shirina } from './shirina.js';
import { RAZBORY_1 } from './stih-razbory.js';
import { RAZBORY_2 } from './stih-razbory-2.js';
import { OSHIBKI, PLANY, RAZMERY, SREDSTVA, TREN_RAZMER, TREN_SREDSTVO, TREN_TEMA, VECHER, VOPROSY } from './stih-dannye.js';

export { PLANY, RAZMERY, SREDSTVA, TREN_RAZMER, TREN_SREDSTVO, TREN_TEMA, VECHER, OSHIBKI, VOPROSY };
export const RAZBORY = [...RAZBORY_1, ...RAZBORY_2];
export const RAZBOR_BY_ID = Object.fromEntries(RAZBORY.map((r) => [r.id, r]));

const GLASNYE = 'аеёиоуыэюя';
const isGlasnaya = (ch) => GLASNYE.includes(ch.toLowerCase());
export const PROPUSK = '[…]';

export function podschetSlov(s) {
  const m = String(s ?? '').match(/[А-Яа-яЁёA-Za-z]+(?:-[А-Яа-яЁёA-Za-z]+)*/g);
  return m ? m.length : 0;
}

/** «1 строфа», «3 строфы», «5 строф». */
export function chislom(n, odin, dva, pyat) {
  const [a, b] = [n % 10, n % 100];
  return `${n} ${a === 1 && b !== 11 ? odin : a >= 2 && a <= 4 && (b < 12 || b > 14) ? dva : pyat}`;
}

/** Строфы (массив массивов строк) и все строки подряд. Знак пропуска «[…]» – граница, а не строка. */
export function razbitStih(tekst) {
  const strofy = [];
  let tek = [];
  for (const s of [...String(tekst ?? '').split(/\r?\n/).map((x) => x.trim()), '']) {
    if (s && s !== PROPUSK && s !== '...' && s !== '…') tek.push(s);
    else if (tek.length) { strofy.push(tek); tek = []; }
  }
  return { strofy, stroki: strofy.flat() };
}

/** Делит строку на слоги: в каждом куске одна гласная. */
export function slogiStroki(stroka) {
  const s = String(stroka ?? '');
  const idx = [...s].map((c, i) => (isGlasnaya(c) ? i : -1)).filter((i) => i >= 0);
  let pos = 0;
  return idx.map((g, k) => {
    let end = s.length;
    if (k < idx.length - 1) {
      const mezhdu = s.slice(g + 1, idx[k + 1]);
      const probel = mezhdu.search(/[^А-Яа-яЁё]/);
      // «й» и звонкие «л, м, н, р» перед шумной согласной остаются в своём слоге: зай-ка, солн-це.
      const hvost = mezhdu.match(/^(?:й|[лмнр]ь?)+(?=[бвгджзкпстфхцчшщ])|^й(?=.)|^[лр]ь(?=[мн])/i);
      end = g + 1 + (probel >= 0 ? probel + 1 : hvost ? hvost[0].length : 0);
    }
    const kusok = { index: k, tekst: s.slice(pos, end) };
    pos = end;
    return kusok;
  });
}

/* ---------- Рифмовка ---------- */
const GLUHIE = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
/** Конец строки почти так, как он звучит: оглушение, «тся», «стн», «ё» = «о». */
function zvuchit(stroka) {
  const s = String(stroka ?? '').toLowerCase().replace(/[^а-яё]/g, '')
    .replace(/(т|ть)ся$/, 'ца').replace(/([ео])го$/, '$1во').replace(/стн/g, 'сн').replace(/здн/g, 'зн').replace(/ь/g, '');
  return s.replace(/ё/g, 'о').replace(/([бвгджз])$/, (c) => GLUHIE[c]);
}
/** Безударные гласные и мягкие окончания «-ый, -ой, -ий» в рифме звучат похоже. */
const slabye = (s) => s.replace(/[оыие]й$/, 'и').replace(/й/g, '').replace(/[оая]/g, 'а').replace(/[еиыэ]/g, 'и').replace(/ю/g, 'у');
const PARY = { я: 'а', ю: 'у', ы: 'и', э: 'е' };
const udarnaya = (c) => PARY[c] ?? c;
function hvosty(stroka) {
  const z = zvuchit(stroka);
  const g = [...z].map((c, i) => (isGlasnaya(c) ? i : -1)).filter((i) => i >= 0);
  const slovo = String(stroka ?? '').toLowerCase().match(/[а-яё]+(?=[^а-яё]*$)/)?.[0] ?? '';
  // «чудесный», «ясная»: окончание почти всегда безударное, мужской рифмы не даст
  const slaboe = /[ыи]й$/.test(slovo) || (/(ая|яя|ое|ее|ые|ие|ую|юю)$/.test(slovo) && [...slovo].filter(isGlasnaya).length > 2);
  return { z, g, n: g.length, slaboe };
}
/** 0 – не рифма, 1 – похоже на мужскую, 2 – женская или длиннее. */
function shozhest(a, b) {
  const raznica = Math.abs(a.n - b.n);
  if (!a.n || !b.n || raznica === 1 || raznica === 5) return 0;
  const hv = (x, k) => (x.g.length >= k ? x.z.slice(x.g.at(-k)) : null);
  for (const k of [2, 3]) {
    const [p, q] = [hv(a, k), hv(b, k)];
    if (!p || !q || udarnaya(p[0]) !== udarnaya(q[0])) continue;
    const [p1, q1] = [slabye(p.slice(1)), slabye(q.slice(1))];
    if (p1 === q1 && (k === 2 || /[^аиу]/.test(p1))) return 2;
    if (k === 3 && p1.replace(/[аиу]/g, '') === q1.replace(/[аиу]/g, '') && p1.replace(/[аиу]/g, '').length > 1) return 2;
  }
  const [p, q] = [hv(a, 1), hv(b, 1)];
  if (udarnaya(p[0]) !== udarnaya(q[0])) return 0;
  if (a.slaboe || b.slaboe) return 0;
  if (p.length > 1) return p.slice(1) === q.slice(1) ? 1 : 0;
  const [o1, o2] = [a.z[a.g.at(-1) - 1] ?? '', b.z[b.g.at(-1) - 1] ?? ''];
  return o1 === o2 || (p[0] === q[0] && 'яюеи'.includes(p[0]) && (isGlasnaya(o1) || isGlasnaya(o2))) ? 1 : 0;
}
const BUKVY = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ';
/** Схема строфы по созвучиям на концах строк: «АБАБ», «ААБВВБ». */
export function shemaStrofy(stroki) {
  const h = stroki.map(hvosty);
  const nomera = [];
  let vsego = 0;
  h.forEach((x, i) => {
    let luchshiy = -1; let ochki = 0;
    for (let j = i - 1; j >= Math.max(0, i - 4); j -= 1) {
      if (nomera.filter((n) => n === nomera[j]).length > 2) continue;
      const o = shozhest(h[j], x);
      if (o > ochki) { ochki = o; luchshiy = j; }
    }
    if (luchshiy >= 0) nomera.push(nomera[luchshiy]);
    else { nomera.push(vsego); vsego += 1; }
  });
  return nomera.map((n) => BUKVY[n] ?? '?').join('');
}
const TIPY = {
  АБАБ: ['Перекрёстная', 'рифмуются строки через одну: 1-я с 3-й, 2-я с 4-й'],
  ААББ: ['Парная', 'рифмуются соседние строки: 1-я со 2-й, 3-я с 4-й'],
  АББА: ['Кольцевая', 'крайние строки обнимают средние: 1-я с 4-й, 2-я с 3-й'],
  АБВБ: ['Рифмуются только чётные строки', 'вторая и четвёртая созвучны, первая и третья без пары'],
  ААБВВБ: ['Шестистишия ААБВВБ', 'две пары соседних строк, а 3-я строка рифмуется с 6-й'],
  ААББВВ: ['Парная', 'рифмуются соседние строки'],
  АА: ['Парная', 'рифмуются соседние строки'],
};
export const nazvanieShemy = (s) => TIPY[s]?.[0] ?? null;
/** Рифмовка первой строфы своего текста. Программа слышит только буквы, поэтому это предположение. */
export function opredelitRifmu(strofy) {
  const pervaya = strofy[0] ?? [];
  if (pervaya.length < 2) return { tip: 'Пока не видно', shema: '', poyasnenie: 'Нужны хотя бы две строки подряд, без пустой строки между ними.' };
  const stroki = pervaya.length > 8 ? pervaya.slice(0, 4) : pervaya;
  const shema = shemaStrofy(stroki);
  const t = TIPY[shema];
  if (t) return { tip: t[0], shema, poyasnenie: `В первой строфе ${t[1]}. Программа сравнивает буквы на концах строк, поэтому проверьте на слух.` };
  return { tip: 'Простая схема не сложилась', shema, poyasnenie: 'Одинаковыми буквами отмечены созвучные строки. Прочитайте концы строк вслух и поправьте схему.' };
}

/* ---------- Размер ---------- */
const RAZMER = [
  { nazvanie: 'ямб', shag: 2, ost: 1 },
  { nazvanie: 'хорей', shag: 2, ost: 0 },
  { nazvanie: 'дактиль', shag: 3, ost: 0 },
  { nazvanie: 'амфибрахий', shag: 3, ost: 1 },
  { nazvanie: 'анапест', shag: 3, ost: 2 },
];
const STOPY = ['', 'одностопный', 'двухстопный', 'трёхстопный', 'четырёхстопный', 'пятистопный', 'шестистопный', 'семистопный', 'восьмистопный'];
const net = (nazvanie, poyasnenie, vsego) => ({ slozhilos: false, nazvanie, polnoe: nazvanie, stop: 0, vsego, poyasnenie });

/** Сколько стоп помещается в строке из n слогов. */
const skolkoStop = (n, r) => Math.max(1, Math.floor((n - 1 - r.ost) / r.shag) + 1);

/**
 * Размер только по ударениям, которые отметил человек.
 * otmetki: [{ slogov, udarnye: [номера с нуля] }]; vseSlogi – число слогов во всех строках текста.
 */
export function opredelitRazmer(otmetki, vseSlogi = null) {
  const aktiv = (otmetki ?? []).filter((x) => x?.udarnye?.length && x.slogov > 0);
  const udary = aktiv.flatMap((x) => x.udarnye);
  const vsego = udary.length;
  if (vsego < 3) return net('Отметьте ударения', 'Нужно хотя бы три ударных слога, лучше в двух строках. Сама программа ударения не угадывает.', vsego);
  const ocenki = RAZMER.map((r) => ({ ...r, ok: udary.filter((u) => u % r.shag === r.ost).length })).sort((a, b) => b.ok - a.ok);
  const [best, vtoroy] = ocenki;
  if (best.ok / vsego < 0.75) return net('Схема не сложилась', `Ближе всего ${best.nazvanie}, но подходят только ${best.ok} из ${chislom(vsego, 'отметки', 'отметок', 'отметок')}. Проверьте ударения. Бывает и так, что стихотворение не укладывается ни в один из пяти размеров.`, vsego);
  if (vtoroy.ok === best.ok) return net('Подходят два размера', `Пока годятся и ${best.nazvanie}, и ${vtoroy.nazvanie}. Отметьте ударения ещё в одной строке.`, vsego);
  const dliny = [...new Set((vseSlogi?.length ? vseSlogi : aktiv.map((x) => x.slogov)).filter(Boolean).map((n) => skolkoStop(n, best)))].sort((a, b) => a - b);
  const stop = skolkoStop(aktiv[0].slogov, best);
  const raznye = dliny.length > 1;
  const polnoe = `${raznye ? 'разностопный' : STOPY[stop] ?? `${stop}-стопный`} ${best.nazvanie}`;
  const s = raznye ? ` Строки разной длины: стоп в них ${dliny.length === 2 ? dliny.join(' и ') : `от ${dliny[0]} до ${dliny.at(-1)}`}.` : '';
  const mimo = vsego - best.ok;
  return {
    slozhilos: true, nazvanie: best.nazvanie, stop, vsego,
    polnoe: polnoe[0].toUpperCase() + polnoe.slice(1),
    poyasnenie: `${mimo ? `Подходят ${best.ok} из ${vsego} отмеченных ударений.` : 'Подходят все отмеченные ударения.'}${s}`,
  };
}

/* ---------- Черновик и PDF ---------- */
export const slogovOtDo = (stroki) => { const a = stroki.map((s) => slogiStroki(s).length); if (!a.length) return '0'; const [m, n] = [Math.min(...a), Math.max(...a)]; return m === n ? String(m) : `${m}–${n}`; };
const zaglavie = (n) => (n ? `«${n.replace(/[«»]/g, '')}»` : '');
const spiska = (d) => [
  `${d.otryvok ? 'В отрывке' : 'В тексте'} ${chislom(d.strofy.length, 'строфа', 'строфы', 'строф')}, ${chislom(d.stroki.length, 'строка', 'строки', 'строк')}. Слогов в строке: ${slogovOtDo(d.stroki)}.`,
  `Рифмовка: ${d.rifma.tip[0].toLowerCase()}${d.rifma.tip.slice(1)}${d.rifma.shema && !d.rifma.tip.includes(d.rifma.shema) ? ` (${d.rifma.shema})` : ''}.`,
  `Размер: ${d.razmer.slozhilos ? d.razmer.polnoe.toLowerCase() : 'пока не определён, нужны ударения'}.`,
];

/** Черновик: сведения о тексте и ответы по плану, каждый с нового абзаца. */
export function sobratChernovik(d) {
  const shapka = [d.avtor, zaglavie(d.nazvanie)].filter(Boolean).join(', ');
  const chasti = [];
  if (shapka) chasti.push(`${shapka}.`);
  if (d.stroki.length) chasti.push(spiska(d).join(' '));
  for (const [punkt, otvet] of d.otvety ?? []) if (String(otvet ?? '').trim()) chasti.push(`${punkt}. ${String(otvet).trim()}`);
  const tekst = chasti.join('\n\n');
  return { tekst, slov: podschetSlov(tekst) };
}

export function razbit(t, w, size, zhirno = false) {
  const out = [''];
  for (const s of String(t).split(/\s+/).filter(Boolean)) {
    const p = `${out.at(-1)} ${s}`.trim();
    if (out.at(-1) && shirina(p, size, zhirno) > w) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
}

/** Листы А4 для кнопки «Скачать PDF»: сведения, ответы по плану, под пустыми пунктами строчки для записи. */
export function stranicyPdf(d) {
  const [X, W, NIZ] = [19, 172, 276];
  const listy = [[]];
  let y = 18;
  const slovo = (t, x, yy, size, o = {}) => listy.at(-1).push({ t: String(t), x, y: yy, size, c: '#111', ...o });
  const cherta = (yy, c = '#999') => listy.at(-1).push({ d: `M${X} ${yy}L${X + W} ${yy}`, m: [0, 0, 1], stroke: c, lw: 0.25 });
  const novyy = (nado) => { if (y + nado > NIZ) { listy.push([]); y = 20; } };
  const abzac = (t, size = 4.8, o = {}) => { for (const s of razbit(t, o.w ?? W, size, o.zhirno)) { novyy(0); slovo(s, X, y, size, { sleva: true, ...o }); y += size * 1.42; } };

  for (const s of razbit(d.nazvanie ? zaglavie(d.nazvanie) : 'Анализ стихотворения', W, 7, true)) { slovo(s, 105, y, 7, { zhirno: true }); y += 8.5; }
  if (d.avtor) { slovo(d.avtor, 105, y, 4.8, { c: '#444' }); y += 7; }
  y -= 2; cherta(y, '#222'); y += 8;
  for (const s of spiska(d)) abzac(s);
  y += 4;
  for (const [punkt, otvet] of d.otvety ?? []) {
    const t = String(otvet ?? '').trim();
    novyy(24);
    abzac(punkt, 5, { zhirno: true, c: '#b30062' });
    if (t) abzac(t); else { for (let i = 0; i < 2; i += 1) { cherta(y + 2 + i * 8.5); } y += 17; }
    y += 3.5;
  }
  for (let q = y + 4; q <= NIZ; q += 8.5) cherta(q);
  return listy;
}
