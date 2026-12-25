// Задания по сборникам: фразеологизмы, загадки, пословицы. Один верный вариант и неверные, которые с ним не спутать.
import { peremeshat } from './alfavit.js';

export const bol = (t) => t[0].toUpperCase() + t.slice(1);
/** n неверных вариантов из vse: можно брать только то, что пропускает mozhno, надписи не повторяются. */
const lishnie = (vse, n, mozhno, nadpis, uzhe) => { const est = new Set([uzhe]); const out = []; for (const q of peremeshat(vse)) { if (out.length === n) break; const t = nadpis(q); if (!mozhno(q) || est.has(t)) continue; est.add(t); out.push(q); } return out; };
const varianty = (da, net, nadpis, h) => peremeshat([{ t: nadpis(da), verno: true }, ...net.map((q) => ({ t: nadpis(q), verno: false, h: h(q) }))]);
const obshchee = (a = [], b = []) => a.some((x) => b.includes(x));

/** Викторина: верный ответ стоит то первым, то вторым, то третьим, но для одного вопроса всегда одинаково. */
export const triVarianta = (q) => { const v = [q.da, ...q.net]; const s = (q.v.length + q.f.length) % 3; return [...v.slice(s), ...v.slice(0, s)]; };

/* ---------- Фразеологизмы ---------- */
const drugoySmysl = (q) => (x) => x.f !== q.f && x.s !== q.s && !obshchee(x.g, q.g);
/** Последнее слово и всё, что перед ним. Короткое начало («на совесть») для задания не годится. */
export const bezSlova = (f) => { const i = f.lastIndexOf(' '); return [f.slice(0, i), f.slice(i + 1)]; };
export const sPropuskom = (vse) => vse.filter((q) => bezSlova(q.f)[0].length > 3 && !/либо/.test(q.f));
export const FRAZ = {
  znach: (q, vse) => varianty(q, lishnie(vse, 2, drugoySmysl(q), (x) => x.z, q.z), (x) => bol(x.z), (x) => `Так объясняют другое выражение: «${x.f}».`),
  slovo: (q, vse) => { const nach = bezSlova(q.f)[0]; return varianty(q, lishnie(sPropuskom(vse), 2, (x) => x.t !== q.t && !obshchee(x.g, q.g), (x) => bezSlova(x.f)[1], bezSlova(q.f)[1]), (x) => bezSlova(x.f)[1], (x) => `«${bol(nach)} ${bezSlova(x.f)[1]}» не говорят.`); },
  zamena: (q, vse) => varianty(q, lishnie(vse, 3, drugoySmysl(q), (x) => x.s, q.s), (x) => x.s, (x) => `Это ближе к выражению «${x.f}».`),
  kartinka: (q, vse) => varianty(q, lishnie(vse.filter((x) => x.r), 2, (x) => x.f !== q.f, (x) => x.f, q.f), (x) => bol(x.f), (x) => `«${bol(x.f)}» – ${x.z}. На картинке другое.`),
};
/** Ряды близких по смыслу выражений: [что общего, фразеологизмы]. */
export const ryady = (vse, nazvaniya) => nazvaniya.map((n, i) => [n, vse.filter((q) => q.g?.includes(i))]).filter(([, v]) => v.length > 1);

/* ---------- Загадки ---------- */
/** Отгадка картинкой: одна соседка из той же темы, две из других. */
export const otgadki = (q, vse, foto) => { const chuzhaya = (x) => x.o !== q.o && x.r !== q.r; const sosed = lishnie(vse, 1, (x) => chuzhaya(x) && x.t === q.t, (x) => x.o, q.o); return varianty(q, [...sosed, ...lishnie(vse, 2, (x) => chuzhaya(x) && x.t !== q.t, (x) => x.o, q.o)], (x) => `${foto(x.r)}<span>${bol(x.o)}</span>`, () => 'Проверьте каждую строчку: какая-то примета не подходит.'); };

/* ---------- Пословицы ---------- */
const tochno = (t) => t.replace(/[.!?]$/, '');
export const POSL = {
  konec: (q, vse) => varianty(q, lishnie(vse.filter((x) => x.n), 2, (x) => x.t !== q.t, (x) => x.n[1], q.n[1]), (x) => `…${x.n[1]}`, (x) => `Это конец другой пословицы: «${tochno(x.p)}».`),
  smysl: (q, vse) => varianty(q, lishnie(vse, 2, (x) => x.t !== q.t, (x) => x.o, q.o), (x) => x.o, (x) => `Так объясняют другую: «${tochno(x.p)}».`),
  sluchay: (q, vse) => varianty(q, lishnie(vse, 2, (x) => x.t !== q.t, (x) => x.p, q.p), (x) => x.p, (x) => `Она о другом. ${x.o}`),
  kartinka: (q, vse) => varianty(q, lishnie(vse.filter((x) => x.r), 2, (x) => x.t !== q.t, (x) => x.p, q.p), (x) => x.p, () => 'Посмотрите ещё раз, что нарисовано: в пословице это есть.'),
};
