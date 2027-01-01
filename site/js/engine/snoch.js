// Чистый движок страницы «Короткие сказки на ночь: читать и слушать». Без DOM и сети.
import { SKAZKI_34 } from './snoch-34.js';
import { SKAZKI_56 } from './snoch-56.js';
import { SKAZKI_78 } from './snoch-78.js';
import { risParts } from './snoch-ris.js';
import { shirina } from './shirina.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function padezh(n, f1, f2, f5) {
  const a = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return f5;
  if (b === 1) return f1;
  if (b >= 2 && b <= 4) return f2;
  return f5;
}

export const slovaChislom = (n) => `${n}\u00a0${padezh(n, 'слово', 'слова', 'слов')}`;
export const minutyChislom = (n) => `${n}\u00a0${padezh(n, 'минута', 'минуты', 'минут')}`;
export const skazokChislom = (n) => `${n}\u00a0${padezh(n, 'сказка', 'сказки', 'сказок')}`;

const MESYACY = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export const formatirovatDatu = (d = new Date()) => `${d.getDate()} ${MESYACY[d.getMonth()]}`;

/** Число слов: слово через дефис – одно, тире и знаки не считаются. */
export const podschetSlov = (paragraphs) => (paragraphs.join(' ').match(/[\p{L}\d]+(?:-[\p{L}\d]+)*/gu) ?? []).length;

/** Время чтения вслух: 110 слов в минуту, с округлением вверх – на паузы. */
export const raschetMinut = (words) => Math.max(1, Math.ceil(words / 110));

const AGE = { '3-4': '3–4 года', '5-6': '5–6 лет', '7-8': '7–8 лет' };
export const VOZRAST = [['all', 'Все возрасты'], ...Object.entries(AGE)];
const TIME = { short: 'До 2 минут', medium: '3–4 минуты', long: '5–6 минут' };
export const VREMYA = [['all', 'Любое время'], ...Object.entries(TIME)];
const timeGroupOf = (m) => (m <= 2 ? 'short' : m <= 4 ? 'medium' : 'long');

export const SKAZKI = [...SKAZKI_34, ...SKAZKI_56, ...SKAZKI_78].map((raw) => {
  const words = podschetSlov(raw.paragraphs);
  const minutes = raschetMinut(words);
  return { ...raw, words, minutes, timeGroup: timeGroupOf(minutes), ageLabel: AGE[raw.age] };
});

export const naytiSkazku = (id) => SKAZKI.find((s) => s.id === id) ?? null;

export const filtrSkazok = ({ age = 'all', time = 'all' } = {}) =>
  SKAZKI.filter((s) => (age === 'all' || s.age === age) && (time === 'all' || s.timeGroup === time));

/** Одна сказка на календарный день: весь день одна и та же, завтра следующая. */
export function skazkaNaSegodnya(date = new Date(), uslovie = {}) {
  const list = filtrSkazok(uslovie);
  const src = list.length ? list : SKAZKI;
  const day = Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  // Шаг 5 взаимно прост с 24 и 8: возраст меняется каждый день или через день, повторов нет до конца круга.
  return src[(day * (src.length % 5 ? 5 : 1)) % src.length];
}

/** Абзацы → предложения для чтения вслух. Слова автора после реплики («– Где? – спросил ёжик») не отрываем. */
export function razbitPredlozheniya(paragraphs) {
  return paragraphs.flatMap((t) => String(t).replace(/\u00a0/g, ' ')
    .replace(/([.!?…][»)]?)\s+(?=(?:–\s+)?[«(]?[\p{Lu}\d])/gu, '$1\u0000').split('\u0000')
    .map((s) => s.replace(/^–\s+/, '').trim()).filter(Boolean));
}

/** Тире не начинает строку, реплика не отрывается от своего тире, предлог в одну букву – от слова. */
export const neraz = (t) => String(t).replace(/ –/g, '\u00a0–').replace(/^– /, '–\u00a0').replace(/(^|[\s«(])([вксуоиая]) (?=\S)/giu, '$1$2\u00a0');

/* ---------- Печатные листы: данные для vSvg и listyPdf ---------- */
const X = 14;
const W = 182;
const NIZ = 281; // ниже ничего не печатаем
const CV = '#2e3b5e';
const SER = '#555555';

/** Перенос по словам; otstup – красная строка. */
const razbit = (t, w, size, { zhirno = false, otstup = 0 } = {}) => {
  const st = [''];
  for (const s of neraz(t).split(/ +/)) {
    const pr = st.at(-1) ? `${st.at(-1)} ${s}` : s;
    if (st.at(-1) && shirina(pr, size, zhirno) > w - (st.length === 1 ? otstup : 0)) st.push(s);
    else st[st.length - 1] = pr;
  }
  return st;
};
const levo = (t, x, y, size, o = {}) => ({ t, x, y, size, sleva: true, ...o });
const centr = (t, x, y, size, o = {}) => ({ t, x, y, size, ...o });
const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const liniya = (x1, y1, x2, y2, lw = 0.3, c = '#c8cfdb') => put(`M${x1} ${y1}L${x2} ${y2}`, { stroke: c, lw });
const ramka = (x, y, w, h, fill, stroke, lw = 0.35) => put(`M${x} ${y}h${w}v${h}h${-w}Z`, { fill, stroke, lw });

const OTST = 6;
const nabrat = (abzacy, size) => abzacy.map((a) => razbit(a, W, size, { otstup: OTST }));
const strok = (n) => n.reduce((s, a) => s + a.length, 0);
/** Кегли от крупного к мелкому; межстрочный шаг ужимается, только когда кегль уже 5 мм. Мельче 5 мм не бывает. */
const KEGLI = [
  ...Array.from({ length: 20 }, (_, i) => [Math.round((6.9 - i * 0.1) * 10) / 10, 1.28]),
  [5, 1.24], [5, 1.2], [5, 1.17],
];
const VERH1 = 45; // первая строка под шапкой

/** Шапка: рисунок слева, название, подзаголовок и возраст справа от него. */
function shapka(sk, out) {
  const x = X + 32;
  const w = X + W - x;
  out.push(...risParts(sk.hero, X, 8.5, 27));
  const kegl = Math.min(8.6, 8.6 * (w / shirina(sk.title, 8.6, true)));
  out.push(levo(neraz(sk.title), x, 17.5, Math.round(kegl * 10) / 10 - 0.1, { zhirno: true, c: CV }));
  out.push(levo(neraz(sk.subtitle), x, 25.6, Math.min(5.3, Math.floor(53 * (w / shirina(sk.subtitle, 5.3))) / 10), { c: SER }));
  out.push(levo(`${sk.ageLabel}, вслух ${minutyChislom(sk.minutes)}`, x, 32.8, 5, { c: SER }));
  out.push(liniya(X, 37.8, X + W, 37.8));
}

/** Рамка с вопросами; без out только считает высоту. */
function voprosy(sk, y, out) {
  const st = sk.questions.map((q) => razbit(q, W - 16, 5));
  if (out) {
    out.push(ramka(X, y, W, 10.8 + strok(st) * 6.1, '#fdf6e3', '#d9c48f'));
    out.push(levo('Поговорить после сказки', X + 5, y + 6.6, 5, { zhirno: true, c: CV }));
    let q = y + 13.2;
    for (const s of st) s.forEach((t, i) => { if (!i) out.push(levo('•', X + 5, q, 5)); out.push(levo(t, X + 9, q, 5)); q += 6.1; });
  }
  return 10.8 + strok(st) * 6.1;
}

/** Абзацы с красной строкой; возвращает базовую линию последней строки. */
function nabor(n, y, size, shag, out) {
  for (const a of n) a.forEach((t, i) => { out.push(levo(t, X + (i ? 0 : OTST), y, size)); y += shag; });
  return y - shag;
}

/** Сказка целиком: до 6 лет один лист А4, для 7–8 лет два. Берётся самый крупный кегль, который помещается. */
export function listySkazkiData(sk) {
  const hv = voprosy(sk, 0);
  for (const [size, k] of KEGLI) {
    const n = nabrat(sk.paragraphs, size);
    const shag = size * k;
    if (sk.age !== '7-8') {
      const mesto = NIZ - hv - 4.5 - VERH1;
      const stroki = strok(n) - 1;
      if (stroki * shag > mesto) continue;
      const out = [];
      shapka(sk, out);
      const y = nabor(n, VERH1, size, Math.min(size * 1.45, mesto / stroki), out);
      voprosy(sk, Math.min(y + 8, NIZ - hv), out);
      return [out];
    }
    const vlezet = Math.floor((272 - VERH1) / shag) + 1;
    let m = 0;
    let s = 0;
    while (m < n.length && s + n[m].length <= vlezet) s += n[m++].length;
    const n2 = n.slice(m);
    if (size > 6 || 34 + (strok(n2) - 1) * shag + 6 + hv > NIZ) continue;
    const a = [];
    shapka(sk, a);
    nabor(n.slice(0, m), VERH1, size, Math.min(size * 1.36, (272 - VERH1) / (s - 1)), a);
    a.push(centr('продолжение на втором листе', 105, NIZ - 1.2, 5, { c: SER }));
    const b = [levo(neraz(sk.title), X, 20, 6.4, { zhirno: true, c: CV }), levo('лист 2', X + W - shirina('лист 2', 5), 20, 5, { c: SER }), liniya(X, 24.5, X + W, 24.5)];
    let y = nabor(n2, 34, size, shag, b) + 6;
    voprosy(sk, y, b);
    y += hv + 6;
    if (NIZ - y > 45) { // остался большой кусок листа – место для рисунка
      b.push(ramka(X, y, W, NIZ - y, '#ffffff', '#c8cfdb'));
      b.push(centr('Здесь можно нарисовать картинку к сказке', 105, y + 8, 5, { c: SER }));
    }
    return [a, b];
  }
  throw new Error(`${sk.id}: сказка не помещается кеглем 5 мм`);
}

/** Лист «Наш список сказок»: 24 названия, клеточки и место для даты. */
export function spisokSkazokData() {
  const out = [
    ...risParts('mesyac', X, 9, 24),
    levo('Наш список сказок', 46, 20, 9, { zhirno: true, c: CV }),
    levo('Прочитали – поставьте галочку и дату', 46, 28.5, 5.2, { c: SER }),
  ];
  let y = 43;
  for (const [age, nazv] of Object.entries(AGE)) {
    out.push(levo(nazv, X, y, 5.8, { zhirno: true, c: CV }), liniya(X, y + 2.4, X + W, y + 2.4, 0.4, CV));
    y += 10;
    for (const s of SKAZKI.filter((q) => q.age === age)) {
      out.push(ramka(X, y - 4.4, 5.2, 5.2, '#ffffff', CV, 0.4), levo(s.title, X + 9, y, 5.2), liniya(X + W - 38, y + 0.8, X + W, y + 0.8, 0.25, '#888888'));
      y += 8.2;
    }
    y += 4.4;
  }
  return [out];
}
