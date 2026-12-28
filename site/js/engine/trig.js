// Синус, косинус, тангенс и котангенс: точные значения для основных углов, разбор по четвертям, перевод в радианы.
const SIN = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' };
const TG = { 0: '0', 30: '√3/3', 45: '1', 60: '√3', 90: '' };
export const NET = 'не существует';
/** Основные углы круга. */
export const UGLY = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
export const FUNKCII = [['sin', 'sin'], ['cos', 'cos'], ['tg', 'tg'], ['ctg', 'ctg']];

export const krugom = (d) => ((d % 360) + 360) % 360;
const nod = (a, b) => (b ? nod(b, a % b) : Math.abs(a));
/** Число русской записью: до n знаков, минус типографский. */
export const chislom = (x, n = 4) => { const t = String(Number(x.toFixed(n))).replace('.', ','); return t === '-0' ? '0' : t.replace('-', '−'); };
/** Градусы в радианах через π: 150 → 5π/6. Только для целых градусов. */
export function radiany(d) {
  if (!Number.isInteger(d)) return `${chislom((d * Math.PI) / 180)}`;
  if (!d) return '0';
  const k = nod(d, 180); const p = Math.abs(d) / k; const q = 180 / k;
  return `${d < 0 ? '−' : ''}${p === 1 ? '' : p}π${q === 1 ? '' : `/${q}`}`;
}
/** Острый угол с теми же значениями без учёта знака, четверть (0 – угол на оси). */
export function ostryy(d) {
  const a = krugom(d); const ch = a % 90 ? Math.floor(a / 90) + 1 : 0;
  return { a, ch, o: a <= 90 ? a : a <= 180 ? 180 - a : a <= 270 ? a - 180 : 360 - a };
}
export function znaki(d) {
  const { a } = ostryy(d); const s = a % 180 === 0 ? 0 : a < 180 ? 1 : -1; const c = a === 90 || a === 270 ? 0 : a < 90 || a > 270 ? 1 : -1;
  return { sin: s, cos: c, tg: s * c, ctg: s * c };
}
const soZnakom = (t, z) => (t === '0' || z >= 0 ? t : `−${t}`);
/** Точное значение словом («√3/2», «не существует») или null, если угол не из таблицы. */
export function tochno(f, d) {
  const { o } = ostryy(d); const z = znaki(d)[f];
  if (!(o in SIN)) return null;
  if (f === 'sin') return soZnakom(SIN[o], z);
  if (f === 'cos') return soZnakom(SIN[90 - o], z);
  const t = TG[f === 'tg' ? o : 90 - o];
  return t ? soZnakom(t, z) : NET;
}
export function priblizhenno(f, d) {
  const { o } = ostryy(d); const z = znaki(d)[f]; const r = (o * Math.PI) / 180;
  if ((f === 'tg' && o === 90) || (f === 'ctg' && o === 0)) return NaN;
  const x = { sin: o === 90 ? 1 : Math.sin(r), cos: o === 90 ? 0 : Math.cos(r), tg: Math.tan(r), ctg: o === 90 ? 0 : 1 / Math.tan(r) }[f];
  return z < 0 ? -x : x;
}
/** Значение для показа: точное, а если его нет – до четырёх знаков. */
export const znachenie = (f, d) => tochno(f, d) ?? `≈ ${chislom(priblizhenno(f, d))}`;

/** Разобрать запись угла: 30, −45°, 5π/6, 3/4π, 1,2 рад. */
export function ugol(v) {
  const t = String(v ?? '').toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–—]/g, '-').replace(/pi|пи/g, 'π').replace(/[*·]/g, '');
  const oshibka = 'Введите угол в градусах, например 150, или в радианах, например 5π/6.';
  let m = t.match(/^([+-]?)(\d+(?:\.\d+)?)?(?:\/(\d+))?π(?:\/(\d+))?$/); let d;
  if (m) { if (Number(m[3]) === 0 || Number(m[4]) === 0 || (m[3] && m[4]) || (m[3] && !m[2])) throw new Error(oshibka); d = ((m[1] === '-' ? -1 : 1) * Number(m[2] ?? 1) * 180) / Number(m[3] ?? m[4] ?? 1); } else {
    m = t.match(/^([+-]?\d+(?:\.\d+)?)(°|градус(?:ов|а)?|рад(?:иан(?:а|ов)?)?)?$/); if (!m) throw new Error(oshibka);
    d = Number(m[1]); if (m[2]?.startsWith('рад')) d = (d * 180) / Math.PI;
  }
  if (Math.abs(d) > 100000) throw new Error('Слишком большой угол. Введите число до 100 000 градусов.');
  const c = Math.round(d); return Math.abs(d - c) < 1e-9 ? c : d;
}
const RIM = ['', 'I', 'II', 'III', 'IV'];
const NAZV = { sin: 'синус', cos: 'косинус', tg: 'тангенс', ctg: 'котангенс' };
/** Решение по шагам: оборот, четверть, острый угол, значения. */
export function razbor(d) {
  const g = (x) => `${chislom(x)}°`; const { a, ch, o } = ostryy(d); const sh = [];
  if (d !== a) { const k = Math.round((d - a) / 360); sh.push(`Полный оборот не меняет значений, поэтому ${k > 0 ? 'убираем' : 'добавляем'} ${Math.abs(k) === 1 ? '360°' : `${Math.abs(k)} · 360°`}: ${g(d)} ${k > 0 ? '−' : '+'} ${chislom(Math.abs(k) * 360)}° = ${g(a)}.`); }
  if (!ch) { const [x, y] = [tochno('cos', a), tochno('sin', a)]; sh.push(`Угол ${g(a)} лежит на оси. Точка круга имеет координаты (${x}; ${y}): первая – косинус, вторая – синус.`); } else {
    const z = znaki(a); const sl = (n) => (n > 0 ? 'плюс' : 'минус');
    sh.push(`${g(a)} – это ${RIM[ch]} четверть. Здесь у синуса знак «${sl(z.sin)}», у косинуса «${sl(z.cos)}», у тангенса и котангенса «${sl(z.tg)}».`);
    if (ch > 1) sh.push(`Острый угол для таблицы: ${ch === 2 ? `180° − ${g(a)}` : ch === 3 ? `${g(a)} − 180°` : `360° − ${g(a)}`} = ${g(o)}.`);
    sh.push(FUNKCII.map(([f]) => `${f} ${g(a)}${ch > 1 ? ` = ${z[f] < 0 ? '−' : ''}${f} ${g(o)}` : ''} ${tochno(f, a) === null ? '' : '= '}${znachenie(f, a)}`).join('; ') + '.');
  }
  return sh;
}
/** Вопрос тренажёра. uroven: 1 – острые углы, 2 – весь круг. */
export function vopros(rnd = Math.random, uroven = 1) {
  const f = ['sin', 'cos', 'tg', 'ctg'][Math.floor(rnd() * 4)]; const u = UGLY.filter((x) => (uroven === 1 ? x <= 90 : x > 90) && tochno(f, x) !== NET);
  const d = u[Math.floor(rnd() * u.length)]; return { f, d, nazv: NAZV[f], otvet: tochno(f, d) };
}
/** Сравнить ответ ученика с точным: «корень3/2», «√3 / 2», «0,5», «-1». */
export function verno(s, otvet) {
  const chit = (v) => { const t = String(v).toLowerCase().replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/корень(?:из)?|sqrt|v(?=\d)/g, '√').replace(/[()]/g, '').replace(/,/g, '.'); const m = t.match(/^(-?)(\d+(?:\.\d+)?)?(?:√(\d+))?(?:\/(?:(\d+)|√(\d+)))?$/); if (!m || (!m[2] && !m[3])) return NaN; const n = Number(m[2] ?? 1) * Math.sqrt(Number(m[3] ?? 1)); const z = m[4] ? Number(m[4]) : m[5] ? Math.sqrt(Number(m[5])) : 1; return ((m[1] ? -1 : 1) * n) / z; };
  return Math.abs(chit(s) - chit(otvet)) < 0.0006;
}
