// Листы А4 для страниц «Тесты по географии 5, 6, 7 класс»:
// по листу на тему, итоговые в двух вариантах, памятка с главными фактами, словарь терминов. Ответы – отдельным листом.
import { imyaTemy, KLASSY, temy, voprosy } from '../../site/js/engine/geok57.js';
import { listOtvetov, listVoprosov } from '../../site/js/engine/geok57-list.js';
import { abzac, levo, listy, OTV, pole, zagolovok } from './chasti-lista.mjs';
import { FAKTY, TERMINY } from './geok57-slovar.mjs';
import { nabor } from './shkola-listy.mjs';

/** Из очереди берём до 10 вопросов: рисунков не больше двух и все разные; если не помещаются – меньше, но не меньше восьми. */
function podobrat(ochered, nazv, pod) {
  for (let skolko = 10; skolko >= 8; skolko--) {
    for (const ris of [2, 1]) {
      const sp = [];
      for (const q of ochered) {
        if (sp.length === skolko) break;
        if (q.shema && (sp.filter((x) => x.shema).length >= ris || sp.some((x) => x.shema === q.shema))) continue;
        sp.push(q);
      }
      if (sp.length < skolko) continue;
      const [vopr, otv] = [listVoprosov(sp, nazv, pod), listOtvetov(sp, nazv)];
      if (vopr && otv) return { sp, listy: listy(() => vopr, () => otv) };
    }
  }
  throw new Error(`не помещается: ${nazv}`);
}
const slovami = (n) => `${n} заданий`;

const naListeTemy = {}; // какие вопросы уже стоят на листах тем: в итоговые сначала идут остальные
function listTemy(g, tk) {
  const nazv = `${imyaTemy(g, tk)}, ${g} класс`;
  const vse = voprosy(g, tk);
  // порядок, несколько ответов и «верно – неверно» должны попасть на каждый лист; на соседних листах верное утверждение стоит то первым, то вторым
  const vid = (t) => vse.filter((q) => q.typ === t);
  const ochered = [...vid('one').slice(0, 6), vid('multi')[0], vid('order')[0], ...(temy(g).findIndex(([k]) => k === tk) % 2 ? vid('tf').slice(0, 2).reverse() : vid('tf').slice(0, 2)), ...vid('one').slice(6)];
  const { sp, listy: l } = podobrat(ochered, nazv, 'Отметь или запиши верный ответ');
  sp.forEach((q) => { naListeTemy[q.q] = true; });
  return { id: `tema-${tk}`, n: `${nazv}: тест`, alt: `${slovami(sp.length)} по теме «${imyaTemy(g, tk)}» для ${g} класса с ответами`, t: imyaTemy(g, tk), listy: l };
}

/** Очереди вопросов по темам: сначала те, которых нет на листах тем; взятое на один итоговый лист уходит в конец. */
function itogovye(g) {
  const ocheredi = Object.fromEntries(temy(g).map(([tk]) => [tk, [...voprosy(g, tk)].sort((a, b) => (naListeTemy[a.q] ? 1 : 0) - (naListeTemy[b.q] ? 1 : 0))]));
  return (klyuchi, id, nazv, t, sdvig = 0) => {
    const krug = [...klyuchi.slice(sdvig), ...klyuchi.slice(0, sdvig)];
    const ochered = [];
    for (let i = 0; i < 14; i++) for (const tk of krug) if (ocheredi[tk][i]) ochered.push(ocheredi[tk][i]);
    const zag = `${nazv} · ${g} класс`;
    const { sp, listy: l } = podobrat(ochered, zag, 'Итоговая работа: отметь или запиши ответы');
    for (const q of sp) { const o = ocheredi[q.t]; o.push(...o.splice(o.indexOf(q), 1)); }
    return { id, n: `${nazv}, ${g} класс`, alt: `${slovami(sp.length)}: ${nazv[0].toLowerCase()}${nazv.slice(1)}, ${g} класс, с ответами`, t, listy: l };
  };
}

/** Памятка: у каждой темы один главный факт, остальные добавляем по кругу, пока хватает места; потом берём самый крупный шрифт. */
function pamyatka(g) {
  const Y = 33; const NIZ = 281;
  const bloki = (skolko, k) => FAKTY[g].map(([z, f], i) => {
    const out = [levo(`${i + 1}. ${z}`, 14, 0, k * 1.06, { zhirno: true, c: OTV })];
    let y = k * 1.4;
    for (const x of f.slice(0, skolko[i])) { const a = abzac(x, 14, y, 182, k, { shag: k * 1.25 }); out.push(...a.chasti); y = a.niz + k * 0.12; }
    return { out, h: y };
  });
  const ost = (b) => NIZ - Y - b.reduce((s, x) => s + x.h, 0) - b.length * 2.4;
  const skolko = FAKTY[g].map(() => 1);
  for (let n = 2; n <= 4; n++) skolko.forEach((_, i) => { skolko[i]++; if (skolko[i] !== n || ost(bloki(skolko, 4.4)) < 0) skolko[i]--; });
  let k = 5.2;
  while (ost(bloki(skolko, k)) < 0) k -= 0.1;
  const gotovye = bloki(skolko, k);
  const prom = 2.4 + ost(gotovye) / gotovye.length;
  const out = zagolovok(`География, ${g} класс: главное за год`, 'Повтори перед проверочной работой');
  let y = Y;
  gotovye.forEach((b, i) => { const h = b.h + prom; out.push(pole(10, y, 190, h - 1.4, i % 2 ? '#fff' : '#fffdf3', 0.25), ...b.out.map((q) => ({ ...q, y: q.y + y + prom / 2 + k * 0.72 }))); y += h; });
  return out;
}
function slovar(g) {
  const out = zagolovok(`Словарь терминов · ${g} класс`, 'Закрой правую часть листом и проверь себя');
  const h = 248 / TERMINY[g].length;
  TERMINY[g].forEach(([term, opr], i) => {
    const y = 33 + i * h;
    out.push(pole(10, y, 190, h, i % 2 ? '#fff' : '#fffdf3', 0.25), levo(term, 14, y + h / 2 + 1.6, 4.6, { zhirno: true, c: OTV }), levo(opr, 72, y + h / 2 + 1.6, 4.5));
  });
  return out;
}

const znak = (g) => `<rect x="20" y="16" width="80" height="58" rx="4" fill="#e6f2ff" stroke="#222" stroke-width="2"/><circle cx="60" cy="39" r="14" fill="#ffe27a" stroke="#222" stroke-width="1.5"/><path d="M46 39H74M60 25V53M49 31Q60 35 71 31M49 47Q60 43 71 47" fill="none" stroke="#1f5fae" stroke-width="1.5"/><text x="60" y="68" font-size="11" font-weight="700" text-anchor="middle" fill="#1f5fae">${g} класс</text>`;

function sobratKlass(g) {
  const all = temy(g).map((x) => x[0]);
  const p = Math.ceil(all.length / 2);
  const [pervoe, vtoroe] = [all.slice(0, p), all.slice(p)];
  const items = all.map((tk) => listTemy(g, tk));
  const itog = itogovye(g);
  items.push(itog(pervoe, 'polugodie-1', 'Тест за первое полугодие, вариант 1', 'Первое полугодие, вариант 1'));
  items.push(itog(pervoe, 'polugodie-2', 'Тест за первое полугодие, вариант 2', 'Первое полугодие, вариант 2'));
  if (g === 6) {
    items.push(itog(vtoroe, 'povtor-2-1', 'Тест за второе полугодие, вариант 1', 'Второе полугодие, вариант 1'));
    items.push(itog(vtoroe, 'povtor-2-2', 'Тест за второе полугодие, вариант 2', 'Второе полугодие, вариант 2'));
  }
  items.push(itog(all, 'god-1', 'Итоговый тест за год, вариант 1', 'За год, вариант 1'));
  items.push(itog(all, 'god-2', 'Итоговый тест за год, вариант 2', 'За год, вариант 2', p));
  items.push({ id: 'pamyatka-tem', n: `Памятка: главное за год, ${g} класс`, alt: `памятка с главными фактами по географии для ${g} класса`, t: 'Памятка: главное за год', listy: listy(() => pamyatka(g)) });
  items.push({ id: 'slovar-terminov', n: `Словарь терминов, ${g} класс`, alt: `${TERMINY[g].length} термина по географии для ${g} класса с определениями`, t: 'Словарь терминов', listy: listy(() => slovar(g)) });
  return nabor(`testy-po-geografii-${g}-klass`, items, [0, items.length - 3, items.length - 2, '#1f5fae'], ['География', `${g} класс · тесты`, znak(g)]);
}

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`geok57${g}`, sobratKlass(g)]));
