// Общее для тем самостоятельных работ 5–6 классов: случайные числа, запись чисел, склонения, заготовки заданий.
// Все вычисления – в целых числах: десятичная дробь хранится как целое и число знаков.

export function rng(seed) {
  let a = (Number(seed) || 1) >>> 0;
  const x = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const n = (lo, hi) => lo + Math.floor(x() * (hi - lo + 1));
  const p = (arr) => arr[Math.floor(x() * arr.length)];
  /** Случайное число из отрезка, подходящее под условие. */
  const gde = (lo, hi, ok) => {
    const vse = [];
    for (let i = lo; i <= hi; i += 1) if (ok(i)) vse.push(i);
    if (!vse.length) throw new Error(`нет числа в ${lo}..${hi}`);
    return p(vse);
  };
  const mesh = (arr) => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(x() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { n, p, gde, mesh, da: () => x() < 0.5 };
}

export const nod = (a, b) => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
};
export const nok = (a, b) => Math.abs(a * b) / nod(a, b);

/** Склонение: sklon(5, 'балл', 'балла', 'баллов'). */
export function sklon(k, odin, dva, pyat) {
  const m = Math.abs(k) % 100;
  const d = m % 10;
  if (m >= 11 && m <= 14) return pyat;
  if (d === 1) return odin;
  return d >= 2 && d <= 4 ? dva : pyat;
}
/** «5 книг» с неразрывным пробелом. */
export const sk = (k, odin, dva, pyat) => `${f(k)}\u00a0${sklon(k, odin, dva, pyat)}`;

/** Целое число: знак «−», пробел между разрядами у чисел от 5 цифр. */
export function f(k) {
  const s = String(Math.abs(k));
  const g = s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : s;
  return k < 0 ? `−${g}` : g;
}
/** Отрицательное число в скобках. */
export const sk0 = (k) => (k < 0 ? `(${f(k)})` : f(k));
/** Десятичная дробь m / 10^z: dz(305, 2) = «3,05»; нули на конце убираются. */
export function dz(m, z) {
  const s = String(Math.abs(m)).padStart(z + 1, '0');
  const c = z ? s.slice(0, -z) : s;
  const d = z ? s.slice(-z).replace(/0+$/, '') : '';
  return `${m < 0 ? '−' : ''}${f(Number(c))}${d ? `,${d}` : ''}`;
}
/** Обыкновенная несократимая дробь «−3/4» или целое. */
export function fr(a, b) {
  const g = nod(a, b);
  const x = (b < 0 ? -a : a) / g;
  const y = Math.abs(b) / g;
  return y === 1 ? f(x) : `${x < 0 ? '−' : ''}${Math.abs(x)}/${y}`;
}
/** Смешанное число «2 1/3», правильная дробь или целое. */
export function mx(a, b) {
  const g = nod(a, b);
  const x = (b < 0 ? -a : a) / g;
  const y = Math.abs(b) / g;
  const m = Math.abs(x);
  const zn = x < 0 ? '−' : '';
  if (y === 1) return f(x);
  return m < y ? `${zn}${m}/${y}` : `${zn}${Math.floor(m / y)} ${m % y}/${y}`;
}

const M = ['Коля', 'Петя', 'Миша', 'Игорь'];
const M_ROD = ['Коли', 'Пети', 'Миши', 'Игоря'];
const ZH = ['Лена', 'Оля', 'Катя', 'Света'];
const ZH_ROD = ['Лены', 'Оли', 'Кати', 'Светы'];
export const IMENA = [...M, ...ZH];
export const malchik = (r) => { const i = r.n(0, 3); return { im: M[i], rod: M_ROD[i] }; };
export const devochka = (r) => { const i = r.n(0, 3); return { im: ZH[i], rod: ZH_ROD[i] }; };

/** Задание с числовым ответом a/b. o: { ed, vid: 'des'|'nesokr'|'neprav'|'smesh', otvet, ris }. */
export function Z(vopros, a, podskazka, razbor, o = {}) {
  const [p, q] = Array.isArray(a) ? a : [a, 1];
  const g = nod(p, q);
  const v = [p / g, q / g];
  const otvet = o.otvet ?? (o.vid === 'neprav' ? `${p / g}/${q / g}` : o.vid === 'nesokr' ? fr(p, q) : mx(p, q));
  return { vopros, otvet, v, vid: o.vid ?? 'chislo', ed: o.ed, ris: o.ris, podskazka, razbor };
}
/** Ответ – десятичная дробь m / 10^z. */
export const D = (vopros, m, z, podskazka, razbor, o = {}) => Z(vopros, [m, 10 ** z], podskazka, razbor, { otvet: dz(m, z), ...o });
/** Ответ – слово или знак; prinyat – другие допустимые записи. */
export const S = (vopros, otvet, podskazka, razbor, prinyat = [], o = {}) => ({ vopros, otvet, vid: 'slovo', prinyat: [otvet, ...prinyat], ris: o.ris, podskazka, razbor });
/** Ответ – пара координат. */
export const P = (vopros, x, y, podskazka, razbor, o = {}) => ({ vopros, otvet: `${f(x)}; ${f(y)}`, vid: 'para', v: [x, y], ris: o.ris, podskazka, razbor });

/* Разборы вычислений по шагам. */
const razryady = (b) => String(b).split('').map((c, i, a) => Number(c) * 10 ** (a.length - 1 - i)).filter(Boolean);
function poShagam(a, b, znak) {
  let t = a;
  return razryady(b).map((x) => { const s = `${f(t)} ${znak} ${f(x)} = ${f(znak === '+' ? t + x : t - x)}`; t = znak === '+' ? t + x : t - x; return s; }).join('; ');
}
export const rPlus = (a, b) => `По разрядам: ${poShagam(a, b, '+')}.`;
export const rMinus = (a, b) => `По разрядам: ${poShagam(a, b, '−')}.`;
/** Умножение на двузначное или однозначное по разрядам. */
export function rUmn(a, b) {
  const [ch, k] = b > 9 ? [razryady(b), a] : [razryady(a), b];
  if (ch.length < 2) return `${a} · ${b} = ${f(a * b)}.`;
  return `${a} · ${b} = ${ch.map((x) => `${k} · ${x}`).join(' + ')} = ${ch.map((x) => f(k * x)).join(' + ')} = ${f(a * b)}.`;
}
/** Деление: делимое раскладываем на два удобных слагаемых. */
export function rDel(n, d) {
  const q = n / d;
  const g = q >= 100 ? Math.floor(q / 100) * 100 : Math.floor(q / 10) * 10;
  const prov = `Проверка: ${q} · ${d} = ${f(n)}.`;
  if (!g || g === q) return `Подбираем частное: ${d} · ${q} = ${f(n)}. ${prov}`;
  return `${f(n)} = ${f(d * g)} + ${f(d * (q - g))}; ${f(d * g)} : ${d} = ${g}; ${f(d * (q - g))} : ${d} = ${q - g}; всего ${g} + ${q - g} = ${q}.`;
}
