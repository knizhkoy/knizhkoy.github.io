// Построитель печатных листов А4 для задач по физике 7–8 классов.
// Работает и в браузере (engine/list-pdf.js), и в сборщике листов (chasti-lista.mjs).
import { shirina } from './shirina.js';

const OTV = '#b30062';

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.25, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const pole = (x, y, w, h, fill = 'none', lw = 0) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke: '#222', lw } : {}) });

/** Очищает строку от символов, которых может не быть в базовом шрифте PDF. */
function chisto(s) {
  return String(s ?? '')
    .replace(/\u2014/g, '–')
    .replace(/_/g, '');
}

function razbit(text, maxW, size, zhirno = false) {
  const words = chisto(text).split(/[ \t\n]+/).filter(Boolean); // неразрывный пробел не делим
  const lines = [''];
  for (const w of words) {
    const cand = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
    if (lines[lines.length - 1] && shirina(cand, size, zhirno) > maxW) {
      lines.push(w);
    } else {
      lines[lines.length - 1] = cand;
    }
  }
  return lines;
}

function abzac(text, x, y, maxW, size, o = {}) {
  const lines = razbit(text, maxW, size, !!o.zhirno);
  const shag = o.shag ?? size * 1.4;
  return {
    chasti: lines.map((line, i) => levo(line, x, y + i * shag, size, {
      ...(o.zhirno ? { zhirno: true } : {}),
      ...(o.c ? { c: o.c } : {}),
    })),
    niz: y + lines.length * shag,
  };
}

function zagolovok(nazv, pod) {
  const n = chisto(nazv);
  const out = [T(n, 105, 17, n.length > 36 ? 5.9 : 6.8, { zhirno: true })];
  if (pod) out.push(T(chisto(pod), 105, 24.5, 4.0, { c: '#444' }));
  return out;
}

const PODVAL = {
  zadachi: 'Сначала запиши «Дано» и переведи величины в СИ. Где нужно g, бери 10 Н/кг.',
  otvety: 'Проверь число и единицу измерения. Знак ≈ значит, что ответ округлён.',
};
const NIZ = 270;

// На сайте обращение на «вы», на печатных листах – на «ты».
const TY = { Найдите: 'Найди', Определите: 'Определи', Выразите: 'Вырази', Примите: 'Прими', округлите: 'округли', считайте: 'считай', дайте: 'дай' };
export const naTy = (s) => String(s).replace(/[А-Яа-яЁё]+/g, (w) => TY[w] ?? w);

/** Ответы: текст идёт сверху вниз, кегль не меньше 4 мм. */
function listOtvetov(nazv, zadachi) {
  for (const [size, shag] of [[4.3, 5.8], [4.1, 5.2], [4, 4.8], [4, 4.5]]) {
    const out = zagolovok(`${nazv}: ответы`, 'Сверь свой ход решения с образцом');
    const bloki = zadachi.map((z, i) => {
      const chasti = [];
      let y = 0;
      for (const [t, o] of [
        [`${i + 1}. Дано: ${z.dano.join('; ')}. Найти: ${z.nayti}.`, {}],
        [`Формула: ${z.formula}. Расчёт: ${z.podstanovka}.`, {}],
        [`Ответ: ${z.otvetZnak ? `${z.otvetZnak}\u00a0` : ''}${z.otvetTekst}`, { zhirno: true, c: OTV }],
      ]) {
        const a = abzac(t, 12, y, 186, size, { ...o, shag });
        chasti.push(...a.chasti);
        y = a.niz;
      }
      return { chasti, h: y };
    });
    const vysota = bloki.reduce((s, b) => s + b.h, 0);
    const zazor = Math.min(9, (NIZ - 36 - vysota) / Math.max(1, bloki.length - 1));
    if (zazor < 1.5) continue;
    let y = 36;
    for (const b of bloki) {
      out.push(...b.chasti.map((q) => ({ ...q, y: q.y + y })));
      y += b.h + zazor;
    }
    return out;
  }
  throw new Error(`Ответы не помещаются на лист: ${nazv}`);
}

/**
 * Строит элементы одного листа А4 с задачами (или ответами).
 * Возвращает массив элементов для vSvg / list-pdf.js.
 */
export function listZadachFiz(nazv, pod, zadachi, otvety = false, nachalo = 1) {
  if (otvety) return [...listOtvetov(nazv, zadachi), ...podval(PODVAL.otvety)];

  const out = [
    ...zagolovok(nazv, pod),
    levo('Имя', 12, 33.5, 4.2),
    liniya(22, 34.5, 122, 34.5, 0.25, '#555'),
    levo('Класс', 132, 33.5, 4.2),
    liniya(146, 34.5, 166, 34.5, 0.25, '#555'),
    levo('Дата', 171, 33.5, 4.2),
    liniya(182, 34.5, 198, 34.5, 0.25, '#555'),
  ];
  const startY = 43;
  const slotH = (NIZ + 2 - startY) / Math.max(1, zadachi.length);

  zadachi.forEach((z, idx) => {
    const y0 = startY + idx * slotH;
    const q = abzac(`${idx + nachalo}. ${naTy(z.uslovie)}`, 12, y0, 184, 4.3, { shag: 5.7 });
    out.push(...q.chasti);
    // Строки для решения заполняют место до следующей задачи.
    const konec = y0 + slotH - 7;
    let y = q.niz + 3;
    for (; y + 8 <= konec; y += 8) out.push(liniya(12, y, 198, y, 0.2, '#999'));
    if (konec < q.niz + 1) throw new Error(`Задача не помещается: ${nazv}`);
    out.push(
      levo('Ответ:', 122, konec, 4.2, { zhirno: true }),
      liniya(137, konec + 1, 198, konec + 1, 0.3, '#222'),
    );
  });

  return [...out, ...podval(PODVAL.zadachi)];
}

const podval = (t) => [pole(12, 273, 186, 8, '#fffdf3', 0.2), levo(t, 16, 278.4, 4, { c: '#333' })];

const SLOVAMI = { 'λ': 'лямбда', 'ρ': 'ро', 'η': 'КПД', 'φ': 'фи', 'α': 'альфа', 'β': 'бета', 'γ': 'гамма', '₀': '0' };
// Замена делается до разбивки на строки, чтобы ширина считалась по настоящим словам.
const slovami = (s) => String(s).replace(/[λρηφαβγ₀]/g, (c) => SLOVAMI[c]);
const bezGrecheskih = (z) => ({
  ...z,
  ...Object.fromEntries(['uslovie', 'nayti', 'formula', 'podstanovka', 'otvetTekst'].map((k) => [k, slovami(z[k])])),
  dano: z.dano.map(slovami),
});

/** Листы для PDF на странице: задачи по четыре на листе, если их больше шести. Внизу – знак сайта. */
export function listyZadachFiz(nazv, pod, zadachi, otvety = false) {
  const po = !otvety && zadachi.length > 6 ? 4 : zadachi.length;
  const out = [];
  const slovesnye = zadachi.map(bezGrecheskih);
  for (let i = 0; i < zadachi.length; i += po) {
    out.push([...listZadachFiz(nazv, pod, slovesnye.slice(i, i + po), otvety, i + 1), T('книжкой.рф', 185, 289.6, 3)]);
  }
  return out;
}
