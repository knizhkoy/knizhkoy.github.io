// Движок страницы «Проекты для 1 класса»: подбор тем, сборка проекта, страница А4 и тренажёр речи.
import { shirina } from './shirina.js';
import { IMENA, LYUBIT, OFORMLENIYA, PREDMETY, TEMY, VIKTORINA } from './pr1kl-slova.js';

export { IMENA, LYUBIT, OFORMLENIYA, PREDMETY, TEMY, VIKTORINA };

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function tochka(s) {
  let t = String(s ?? '').trim().replace(/\s+/g, ' ');
  t = t.replace(/\.{2,}/g, '.').replace(/([!?])\./g, '$1').replace(/\.([!?])/g, '$1');
  if (!t) return '';
  if (!/[.!?]$/.test(t)) t += '.';
  return t;
}

export function chistoeImya(raw, fallback = 'Коля') {
  const s = String(raw ?? '').replace(/[<>[\]{}]/g, '').replace(/\s+/g, ' ').trim();
  if (!s) return fallback;
  return s.length > 32 ? s.slice(0, 32).trim() : s;
}

export function chistyyKlass(raw, fallback = '1 «А»') {
  const s = String(raw ?? '').replace(/[<>[\]{}]/g, '').replace(/\s+/g, ' ').trim();
  if (!s) return fallback;
  return s.length > 16 ? s.slice(0, 16).trim() : s;
}

export function chistyyOtvet(raw, fallback = '') {
  const s = String(raw ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').replace(/\u2014/g, '–').trim();
  if (!s) return fallback;
  return s.length > 120 ? s.slice(0, 120).trim() : s;
}

export function okonchanie(n, one, two, five) {
  const k = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  if (k >= 11 && k <= 19) return five;
  const d = k % 10;
  if (d === 1) return one;
  if (d >= 2 && d <= 4) return two;
  return five;
}

export const dneySlovom = (n) => `${n} ${okonchanie(n, 'день', 'дня', 'дней')}`;
export const slovSlovom = (n) => `${n} ${okonchanie(n, 'слово', 'слова', 'слов')}`;
export const predlozheniySlovom = (n) => `${n} ${okonchanie(n, 'предложение', 'предложения', 'предложений')}`;

export const temaPoId = (id) => TEMY.find((t) => t.id === id) ?? TEMY[0];
export const oformleniePoId = (id) => OFORMLENIYA.find((o) => o.id === id) ?? OFORMLENIYA[0];
export const predmetImya = (id) => PREDMETY.find((p) => p.id === id)?.n ?? 'Разное';

/** Подбор трёх лучших тем по предмету, сроку и интересу ребёнка. */
export function podborTem({ predmet = 'vse', dney = 0, lyubit = 'vse' } = {}) {
  const limit = Number(dney) || 0;
  const scored = TEMY.map((t, idx) => {
    let score = 0;
    const matchPred = predmet === 'vse' || t.predmet === predmet;
    const matchDney = !limit || t.dney <= limit;
    const matchLyub = lyubit === 'vse' || t.lyubit.includes(lyubit);
    if (matchPred) score += 10;
    if (matchDney) score += 6;
    if (matchLyub) score += 5;
    if (limit && t.dney === limit) score += 1;
    // Небольшой устойчивый сдвиг, чтобы не менять порядок хаотично.
    return { t, score, idx };
  });
  scored.sort((a, b) => b.score - a.score || a.t.trudnost - b.t.trudnost || a.idx - b.idx);
  return scored.slice(0, 3).map((x) => x.t);
}

/** Простые проекты за 1 вечер (1 день). */
export const zaVecher = () => TEMY.filter((t) => t.dney === 1);

/** Группировка тем по предметам. */
export function temyPoPredmetam() {
  return PREDMETY.map((p) => ({
    ...p,
    temy: TEMY.filter((t) => t.predmet === p.id),
  }));
}

/** Рассказ от девочки: «я сделал» → «я сделала». Меняем только слова самого рассказчика. */
const BEZ_YA = /^(Взял|Раскладывал|Вырезал|Краску брал|Просто положил|Сначала сложил|На краях бумаги сделал|Снаружи добавил|Лампу проверил|Внутри указал|Чтобы зверь|Потом (?:прибавил|вырезал|добавил|нарисовал|сложил|расставил|выбрал))(?=[ ,])/;
export function otDevochki(s) {
  const slova = String(s).split(/([а-яё]+)/i);
  if (!slova.some((w) => /^я$/i.test(w)) && !BEZ_YA.test(s)) return String(s);
  return slova.map((w, i) => {
    if (/^(он|герой)$/i.test(slova[i - 2] ?? '') || /^(чисел|стоял)$/i.test(w)) return w;
    if (/^сам$/i.test(w)) return `${w}а`;
    if (/^нашёл$/i.test(w)) return `${w.slice(0, -2)}ла`;
    if (/^.*(вёл|плёл)$/i.test(w)) return `${w.slice(0, -2)}ела`;
    if (/^.{2,}[аяиеыу]л$/i.test(w)) return `${w}а`;
    if (/^.{2,}[аяиеыу]лся$/i.test(w)) return `${w.slice(0, -2)}ась`;
    return w;
  }).join('');
}

/** Готовый рассказ темы строками: первую «Мой проект о…» убираем, название и так звучит. */
export function rasskazTemy(temaId, rod = 'm') {
  const r = temaPoId(temaId).rasskaz.filter((s, i) => i > 0 || !/^Мой проект /.test(s));
  return rod === 'd' ? r.map(otDevochki) : [...r];
}

/** Сборка текста выступления и карточки проекта по ответам пользователя. */
export function sobratProekt({ imya = 'Коля', klass = '1 «А»', temaId = TEMY[0].id, rod = 'm', tekst = '', ktoPomog = '', chtoPokazhu = '', oformlenie = 'solnce' } = {}) {
  const tema = temaPoId(temaId);
  const cleanName = chistoeImya(imya, rod === 'd' ? 'Лена' : 'Коля');
  const cleanClass = chistyyKlass(klass, '1 «А»');
  const svoi = String(tekst ?? '').split(/\n+/).map((s) => tochka(chistyyOtvet(s))).filter(Boolean).slice(0, 8);
  const pomog = chistyyOtvet(ktoPomog).replace(/[.!?]+$/, '');
  const pokazhu = chistyyOtvet(chtoPokazhu, tema.chtoPokazat);
  return {
    imya: cleanName,
    klass: cleanClass,
    tema,
    oformlenie: oformleniePoId(oformlenie),
    pokazhu: tochka(pokazhu),
    predlozheniya: [
      tochka(`Меня зовут ${cleanName}, я учусь в ${cleanClass} классе`),
      tochka(`Мой проект называется «${tema.nazv}»`),
      ...(svoi.length ? svoi : rasskazTemy(tema.id, rod)),
      ...(pomog ? [tochka(`Мне помогали: ${pomog}`)] : []),
    ],
    get rasskaz() { return this.predlozheniya.join(' '); },
  };
}

/** Разбивка строки по ширине w в миллиметрах для list.js. */
export function razbitStroki(t, w, size, zhirno = false) {
  const clean = String(t ?? '').replace(/\u2014/g, '–').replace(/\s+/g, ' ').trim();
  if (!clean) return [''];
  const out = [''];
  for (const slovo of clean.split(' ')) {
    const cur = out[out.length - 1];
    const next = cur ? `${cur} ${slovo}` : slovo;
    if (cur && shirina(next, size, zhirno) > w) out.push(slovo);
    else out[out.length - 1] = next;
  }
  return out;
}

const pr = (x, y, w, h, fill = 'none', stroke = '', lw = 0) => ({
  d: `M${x} ${y}h${w}v${h}h${-w}Z`,
  m: [0, 0, 1],
  ...(fill && fill !== 'none' ? { fill } : {}),
  ...(stroke ? { stroke, lw } : {}),
});

const lin = (x1, y1, x2, y2, lw = 0.3, stroke = '#222222') => ({
  d: `M${x1} ${y1}L${x2} ${y2}`,
  m: [0, 0, 1],
  stroke,
  lw,
});

const txt = (t, x, y, size, o = {}) => ({
  t: String(t ?? '').replace(/\u2014/g, '–'),
  x,
  y,
  size,
  ...o,
});

const abzacList = (t, x, y, w, size, o = {}) => {
  const st = razbitStroki(t, w, size, Boolean(o.zhirno));
  const shag = o.shag ?? size * 1.42;
  return {
    items: st.map((s, i) => txt(s, x, y + i * shag, size, { sleva: true, ...o })),
    niz: y + st.length * shag,
  };
};

/** Сборка одного листа А4 (210 × 297 мм) в формате list.js для экрана и PDF. */
export function listProekta(proekt) {
  const st = proekt.oformlenie ?? OFORMLENIYA[0];
  const t = proekt.tema;
  const out = [];

  // Фон и внешняя рамка (заканчивается на y = 280 мм, выше подписи сайта).
  out.push(pr(0, 0, 210, 297, '#ffffff'));
  out.push(pr(10, 10, 190, 270, st.fon, st.ramka, 0.9));
  out.push(pr(14, 14, 182, 26, st.polosa, st.ramka, 0.4));

  // Заголовок.
  const zagLines = razbitStroki(t.nazv, 168, 7.2, true).slice(0, 2);
  if (zagLines.length === 1) {
    out.push(txt(zagLines[0], 105, 25, 7.2, { c: '#121212', zhirno: true }));
  } else {
    out.push(txt(zagLines[0], 105, 22.5, 6.4, { c: '#121212', zhirno: true }));
    out.push(txt(zagLines[1], 105, 30, 6.4, { c: '#121212', zhirno: true }));
  }
  out.push(txt(`Автор: ${proekt.imya}, ${proekt.klass} класс   |   ${predmetImya(t.predmet)}   |   ${dneySlovom(t.dney)}`, 105, 36.2, 4.0, { c: st.akcent, zhirno: true }));

  let y = 48;
  // Блок «Мой вопрос и цель».
  out.push(txt('Мой вопрос', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 6.2;
  const vop = abzacList(t.vopros, 18, y, 174, 4.6, { zhirno: true, c: '#222222' });
  out.push(...vop.items);
  y = vop.niz + 2;

  out.push(txt('Цель проекта', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 6.2;
  const cel = abzacList(t.cel, 18, y, 174, 4.4, { c: '#222222' });
  out.push(...cel.items);
  y = cel.niz + 4;

  // Рассказ мерим заранее: сколько он займёт, столько останется рисунку.
  const stroki = proekt.predlozheniya.map((s) => razbitStroki(s, 168, 4.6));
  const shag = 6.4;
  const vysota = stroki.reduce((n, st2) => n + st2.length * shag + 1, 0);
  const niz = 252;
  const risH = Math.max(34, Math.min(100, niz - vysota - 15 - y));
  out.push(pr(18, y, 174, risH, '#ffffff', st.ramka, 0.5));
  out.push(txt('Место для рисунка или снимка', 105, y + risH / 2 + 1.5, 4.5, { c: '#999999' }));
  y += risH + 9;

  out.push(txt('Мой рассказ для класса', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 7;
  for (const kus of stroki) {
    if (y + (kus.length - 1) * shag > 256) break;
    out.push(txt('•', 18, y, 4.6, { sleva: true, c: st.akcent, zhirno: true }));
    kus.forEach((s, i) => out.push(txt(s, 22, y + i * shag, 4.6, { sleva: true, c: '#222222' })));
    y += kus.length * shag + 1;
  }

  // Внизу – что показать классу.
  out.push(pr(18, 259, 174, 16, st.polosa, st.ramka, 0.4));
  const pok = razbitStroki(`Покажу классу: ${proekt.pokazhu}`, 160, 4.4, true).slice(0, 2);
  pok.forEach((s, i) => out.push(txt(s, 22, (pok.length === 1 ? 268.6 : 265.6) + i * 6, 4.4, { sleva: true, zhirno: true, c: '#222222' })));

  return out;
}

/** Текст рассказа с разбивкой для тренажёра выступления. */
export function shagiVystupleniya(proekt) {
  return proekt.predlozheniya.map((s, i) => ({
    nomer: i + 1,
    vsego: proekt.predlozheniya.length,
    tekst: s,
    slov: s.trim().split(/\s+/).length,
  }));
}
