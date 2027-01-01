// Листы А4 для страниц «Тесты по биологии 8 и 9 класс»: лист на тему, две работы за год, памятка по темам,
// термины и «Подпиши схемы». На листах обращение на «ты», кегль не мельче 4 мм, ответы – на отдельном листе.
import { imyaTemy, KLASSY, shemyKlassa, temy, vernyyTekst, voprosy } from '../../site/js/engine/biok89.js';
import { INFO_8, INFO_9 } from '../../site/js/engine/biok89-info.js';
import { shemaNaList } from '../../site/js/engine/biok89-shemy.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const TIP = { multi: 'Отметь все верные ответы.', order: 'Поставь номера по порядку: 1, 2, 3…', tf: 'Обведи: верно или неверно.' };
const KEGL_MIN = 4, NIZ = 280;
const nr = (s) => String(s).replace(/ – /g, '\u00a0– ');
const naTy = (s) => s.replace(/^Расположите /, 'Расположи ').replace(/^Проследите /, 'Проследи ').replace(/\. Расположите /, '. Расположи ');

/** Один вопрос: части листа и нижняя граница. w – ширина, доступная вопросу (рядом может стоять рисунок). */
function vopros(q, n, y, k, w) {
  const out = [];
  const a = abzac(nr(`${n}. ${naTy(q.q)}`), 12, y, w, k, { zhirno: true, shag: k * 1.24 });
  out.push(...a.chasti);
  let yy = a.niz + 0.6;
  if (TIP[q.typ]) { out.push(levo(TIP[q.typ], 18, yy, 4, { c: '#555' })); yy += k * 1.24; }
  if (q.typ === 'tf') { out.push(levo('Верно', 18, yy + 0.4, k), levo('Неверно', 50, yy + 0.4, k)); return { out, niz: yy + k * 1.3 }; }
  const v = q.typ === 'order' ? q.items : q.o.map((x, m) => `${'АБВГ'[m]}) ${x}`);
  const otstup = q.typ === 'order' ? 7 : 0;
  const shag = (w - 6) / 2;
  const stolb = v.every((x) => shirina(x, k) + otstup < shag - 3) ? 2 : 1;
  let niz = yy;
  v.forEach((x, m) => {
    if (stolb === 1 && m) yy = niz;
    const xx = 18 + (m % stolb) * shag, y1 = stolb === 2 ? yy + Math.floor(m / 2) * k * 1.4 : yy;
    if (otstup) out.push(pole(xx, y1 - k * 0.86, k * 1.05, k * 1.05, '#fff', 0.3));
    const b = abzac(x, xx + otstup, y1 + 0.2, (stolb === 2 ? shag - 2 : w - 8) - otstup, k, { shag: k * 1.24 });
    out.push(...b.chasti);
    niz = Math.max(niz, b.niz + k * 0.16);
  });
  return { out, niz };
}

const RIS = { x: 126, m: 0.33, vys: 57 };
/** Лист вопросов: рисунки с цифрами – справа, вопросы по ним идут первыми; кегль самый крупный, при котором всё помещается. */
function voprosyNaList(sp, nazv, pod) {
  const shapka = [...zagolovok(nazv, pod), levo('Имя', 12, 34, 4.2), liniya(23, 35, 118, 35), levo('Дата', 126, 34, 4.2), liniya(139, 35, 196, 35)];
  const sh = [...new Set(sp.filter((q) => q.s).map((q) => q.s))];
  const nizRis = sh.length ? 38 + sh.length * RIS.vys + 5 : 0;
  const risunki = sh.flatMap((id, i) => [...shemaNaList(id, RIS.x, 40 + i * RIS.vys, RIS.m), ...(sh.length > 1 ? [T(`Рисунок ${i + 1}`, RIS.x + 36, 40 + i * RIS.vys + 54, 4, { c: '#444' })] : [])]);
  for (let k = 5.2; k >= KEGL_MIN; k = +(k - 0.1).toFixed(1)) {
    for (let prom = 12; prom >= 2.4; prom -= 0.4) {
      let y = 44;
      const out = [...shapka, ...risunki];
      sp.forEach((q, m) => { const r = vopros(q, m + 1, y, k, y < nizRis ? 108 : 184); out.push(...r.out); y = r.niz + prom; });
      if (y - prom - k < NIZ) return out;
    }
  }
  return null;
}

function otvetyNaList(sp, nazv) {
  for (let k = 5.2; k >= KEGL_MIN; k = +(k - 0.1).toFixed(1)) {
    for (let prom = 8; prom >= 1.6; prom -= 0.4) {
      const out = zagolovok(`${nazv}: ответы`, 'Проверь себя и разбери, где были ошибки');
      let y = 38;
      sp.forEach((q, i) => {
        const a = abzac(nr(`${i + 1}. ${vernyyTekst(q)}`), 12, y, 184, k, { zhirno: true, c: OTV, shag: k * 1.24 });
        const b = abzac(nr(q.e), 18, a.niz + 0.4, 178, Math.max(4, k * 0.95), { shag: k * 1.2 });
        out.push(...a.chasti, ...b.chasti);
        y = b.niz + prom;
      });
      if (y - prom - k < NIZ) return out;
    }
  }
  return null;
}

/** Лист вопросов и лист ответов; если задания не помещаются, последнее задание без рисунка убирается. */
function pechat(sp, nazv, pod) {
  let s = sp.slice();
  while (!voprosyNaList(s, nazv, pod) || !otvetyNaList(s, nazv)) {
    const i = s.findLastIndex((q) => q.typ === 'one' && !q.s);
    if (i < 0 || s.length < 8) throw new Error(`не помещается: ${nazv}`);
    s = s.filter((_, m) => m !== i);
  }
  return { skolko: s.length, listy: listy(() => voprosyNaList(s, nazv, pod), () => otvetyNaList(s, nazv)) };
}

/** На лист темы – 7 вопросов с одним ответом (сначала по рисунку), 1 с несколькими, порядок и «верно – неверно»; остаток идёт в работы за год. */
function razdelit(g, tk) {
  const v = voprosy(g, tk), po = (t) => v.filter((q) => q.typ === t);
  const one = [...po('one').filter((q) => q.s), ...po('one').filter((q) => !q.s)], multi = po('multi'), tf = po('tf');
  const list = [...one.slice(0, 7), multi[0], ...po('order'), tf[0]];
  // Если рисунков два, вопрос говорит, по какому из них отвечать.
  const ris = [...new Set(list.filter((q) => q.s).map((q) => q.s))];
  const podpis = (q) => (q.s && ris.length > 1 ? { ...q, q: q.q.replace(/на схеме( рыбы| насекомого)?/, `на рисунке ${ris.indexOf(q.s) + 1}`) } : q);
  return { list: list.map(podpis), one: one.slice(7), multi: multi.slice(1), tf: tf.slice(1) };
}

function listTemy(g, tk) {
  const imya = imyaTemy(g, tk), nazv = `${imya}, ${g} класс`;
  const p = pechat(razdelit(g, tk).list, nazv, 'Обведи букву верного ответа');
  return { id: `tema-${tk}`, n: `${nazv}: тест`, alt: `${p.skolko} заданий по теме «${imya}» для ${g} класса с ответами`, t: imya, listy: p.listy };
}

/** Работы за год: 10 вопросов, которых нет на листах тем и в другом варианте. Вариант 2 начинается с тем, не попавших в вариант 1. */
function zaGod(g, variant) {
  const all = temy(g).map((q) => q[0]), chet = all.filter((_, i) => i % 2 === 0), nechet = all.filter((_, i) => i % 2);
  const desyat = (a, b) => [...a, ...b].slice(0, 10).sort((p, q) => all.indexOf(p) - all.indexOf(q));
  const vzyato = new Set();
  const rabota = (sp, sdvig) => sp.map((tk, i) => {
    const r = razdelit(g, tk), vidy = [r.one, r.multi, r.tf];
    const q = [0, 1, 2].flatMap((m) => vidy[(i + sdvig + m) % 3]).find((v) => !vzyato.has(v));
    vzyato.add(q);
    return q;
  });
  const pervaya = rabota(desyat(chet, nechet), 0);
  return variant === 1 ? pervaya : rabota(desyat(nechet, chet.slice().reverse()), 1);
}
function listItog(g, variant) {
  const nazv = `Итоговый тест за год, вариант ${variant}`;
  const p = pechat(zaGod(g, variant), `${nazv} · ${g} класс`, 'Итоговая работа: отметь или запиши ответы');
  return { id: `god-${variant}`, n: `${nazv}, ${g} класс`, alt: `итоговый тест за год по биологии для ${g} класса, вариант ${variant}`, t: `За год, вариант ${variant}`, listy: p.listy };
}

/** Рамки со строками: заголовок рамки цветной, свободное место делится поровну. */
function ramki(nazv, pod, bloki, kegl = 4.4) {
  for (let k = kegl; k >= KEGL_MIN; k = +(k - 0.1).toFixed(1)) {
    const vys = bloki.map(([, st]) => k * 1.9 + st.reduce((s, x) => s + abzac(nr(x), 16, 0, 176, k, { shag: k * 1.24 }).niz, 0) + 1.5);
    const zapas = (NIZ - 34 - vys.reduce((a, b) => a + b, 0)) / bloki.length;
    if (zapas < 1.6) continue;
    const out = zagolovok(nazv, pod);
    let y = 34;
    const dob = Math.min(9, zapas);
    bloki.forEach(([z, st], i) => {
      const h = vys[i] + dob;
      out.push(pole(12, y, 186, h - 1.6, i % 2 ? '#fff' : '#fffdf3', 0.25));
      let yy = y + k * 1.25 + (dob - 1.6) / 2;
      out.push(levo(z, 16, yy, k * 1.08, { zhirno: true, c: OTV }));
      yy += k * 1.32;
      for (const x of st) { const a = abzac(nr(x), 16, yy, 176, k, { shag: k * 1.24 }); out.push(...a.chasti); yy = a.niz; }
      y += h;
    });
    return out;
  }
  throw new Error(`не помещается: ${nazv}`);
}
const info = (g) => (g === 8 ? INFO_8 : INFO_9);
const popolam = (sp) => { const n = Math.ceil(sp.length / 2); return [sp.slice(0, n), sp.slice(n)]; };

/** «Подпиши схемы»: четыре рисунка, под каждым строчки для названий или ответы. */
function listShemy(g, otvety) {
  const out = zagolovok(`Подпиши схемы · ${g} класс${otvety ? ': ответы' : ''}`, otvety ? 'Проверь названия всех частей' : 'Запиши, что отмечено цифрами 1–4');
  shemyKlassa(g).forEach((s, i) => {
    const x = i % 2 ? 107 : 12, y = 33 + Math.floor(i / 2) * 124;
    out.push(pole(x, y, 91, 120, '#fff', 0.3), T(s.nazv, x + 45.5, y + 7, Math.min(4.6, (4.6 * 86) / shirina(s.nazv, 4.6, true)), { zhirno: true }), ...shemaNaList(s.id, x + 2, y + 11, 0.395));
    s.parts.forEach((p, m) => {
      const yy = y + 82 + m * 10;
      out.push(levo(`${p.n}.`, x + 5, yy, 4.8, { zhirno: true }));
      out.push(otvety ? levo(p.name, x + 12, yy, 4.8, { zhirno: true, c: OTV }) : liniya(x + 12, yy + 1, x + 86, yy + 1, 0.25, '#666'));
    });
  });
  return out;
}

const znak = (g) => `<rect x="20" y="16" width="80" height="58" fill="#dff3e4" stroke="#222" stroke-width="2"/><circle cx="60" cy="39" r="14" fill="#ffe27a" stroke="#222" stroke-width="1.5"/><path d="M48 39 Q60 28 72 39" fill="none" stroke="#1d7a37" stroke-width="2"/><text x="60" y="66" font-size="11" font-weight="700" text-anchor="middle" fill="#1d7a37">${g} класс</text>`;

function sobratKlass(g) {
  const [f1, f2] = popolam(info(g).fakty.map(([z, st]) => [z, st.slice(0, 2)]));
  const [t1, t2] = popolam(info(g).terminy.map(([z, s]) => [z, [s]]));
  const items = [
    ...temy(g).map(([tk]) => listTemy(g, tk)),
    listItog(g, 1),
    listItog(g, 2),
    { id: 'pamyatka-tem', n: `Памятка по всем темам, ${g} класс`, alt: `главные факты по всем темам биологии ${g} класса на двух листах`, t: 'Памятка: темы года', listy: listy(() => ramki(`Главное по темам · ${g} класс, лист 1`, 'Прочитай перед контрольной', f1), () => ramki(`Главное по темам · ${g} класс, лист 2`, 'Прочитай перед контрольной', f2)) },
    { id: 'terminy', n: `Термины с определениями, ${g} класс`, alt: `термины по биологии ${g} класса с короткими определениями на двух листах`, t: 'Термины', listy: listy(() => ramki(`Термины · ${g} класс, лист 1`, 'Закрой определения и объясни слова по памяти', t1), () => ramki(`Термины · ${g} класс, лист 2`, 'Закрой определения и объясни слова по памяти', t2)) },
    { id: 'shemy', n: `Подпиши схемы, ${g} класс`, alt: `четыре рисунка с цифрами для ${g} класса и лист ответов`, t: 'Подпиши схемы', listy: listy(() => listShemy(g, false), () => listShemy(g, true)) },
  ];
  return nabor(`testy-po-biologii-${g}-klass`, items, [0, items.length - 5, items.length - 1, '#1d7a37'], ['Биология', `${g} класс · тесты`, znak(g)]);
}

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`biok89${g}`, sobratKlass(g)]));
