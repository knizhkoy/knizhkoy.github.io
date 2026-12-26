// Листы производственного календаря 2027: год, квартал, месяц, таблицы норм и «как отдыхаем». Цветные и чёрно-белые.
import { kalendar, MESYACY, NORMY } from './proizv.js';
import { stroki } from './list.js';
import { shirina } from './shirina.js';

const KR = '#c2185b';
const ROD = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const NED = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const zap = (n) => String(n).replace('.', ',');
const slovo = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c);
export const dney = (n) => `${n} ${slovo(n, 'день', 'дня', 'дней')}`;
const kratko = (iso) => `${Number(iso.slice(8))} ${ROD[Number(iso.slice(5, 7)) - 1]}`;

/* ---------- Кирпичики ---------- */
const zhir = (t, x, y, size, c) => ({ t: String(t), x, y, size, c });
const sleva = (t, x, y, size, c, zhirno = false) => ({ t: String(t), x, y, size, c, sleva: true, zhirno });
const sred = (t, x, y, size, c) => sleva(t, x - shirina(String(t), size) / 2, y, size, c);
const vlez = (t, size, w, b = true) => Math.min(size, (size * w) / shirina(String(t), size, b));
const kub = (x, y, w, h, fill, stroke, lw = 0.3) => ({ d: `M0 0H${w}V${h}H0Z`, m: [x, y, 1], fill, stroke, lw });
const lin = (d, lw = 0.3, stroke = '#8a8a8a') => ({ d, m: [0, 0, 1], stroke, lw });

const FON = { cvet: { prazdnik: '#f9bcc8', vyhodnoy: '#fde9ec', sokrashchennyy: '#ffe88a', shapka: '#fff3c9' }, chb: { prazdnik: '#d9d9d9', vyhodnoy: '#d9d9d9', shapka: '#efefef' } };

/** Сетка месяца в прямоугольнике x, y, w, h; itog — строка с днями и часами под ней. */
function mesyac(p, k, m, [x, y, w, h], { cvet, hours, itog = true }) {
  const u = h / (itog ? 8.9 : 7.9); const kw = w / 7; const F = FON[cvet ? 'cvet' : 'chb'];
  p.push(kub(x, y, w, u * 1.05, F.shapka), zhir(MESYACY[m - 1], x + w / 2, y + u * 0.8, u * 0.82));
  NED.forEach((s, i) => p.push(sred(s, x + kw * (i + 0.5), y + u * 1.72, u * 0.56, cvet && i > 4 ? KR : '#555555')));
  const dni = k.dni.filter((d) => d.mesyac === m);
  const size = Math.min(u * 0.76, kw * 0.6);
  for (const d of dni) {
    const n = d.chislo + dni[0].denNedeli - 2; const [cx, cy] = [x + kw * (n % 7), y + u * 1.95 + u * Math.floor(n / 7)];
    const otdyh = d.tip === 'prazdnik' || d.tip === 'vyhodnoy';
    if (F[d.tip]) p.push(kub(cx + 0.15, cy + 0.15, kw - 0.3, u - 0.3, F[d.tip], !cvet && d.tip === 'prazdnik' ? '#222222' : undefined, 0.45));
    const c = cvet && otdyh ? KR : '#222222'; const s = `${d.chislo}${d.tip === 'sokrashchennyy' ? '*' : ''}`;
    p.push(otdyh || d.tip === 'sokrashchennyy' ? zhir(s, cx + kw / 2, cy + u / 2 + size * 0.36, size, c) : sred(s, cx + kw / 2, cy + u / 2 + size * 0.36, size, c));
  }
  if (itog) {
    const a = k.mesyacy[m - 1]; const s = `Рабочих ${a.rabochie}, выходных ${a.vyhodnye}, ${zap(a.normy[hours])} ч`;
    p.push(sred(s, x + w / 2, y + u * 8.62, vlez(s, u * 0.6, w - 2, false), '#333333'));
  }
}
function legenda(p, x, y, cvet, size = 4) {
  const F = FON[cvet ? 'cvet' : 'chb'];
  for (const [t, tip, cifra] of [['праздник', 'prazdnik', '8'], ['выходной', 'vyhodnoy', '9'], ['на час короче', 'sokrashchennyy', '3*']]) {
    if (F[tip]) p.push(kub(x, y - size * 0.98, size * 1.8, size * 1.32, F[tip], !cvet && tip === 'prazdnik' ? '#222222' : undefined, 0.45));
    p.push(zhir(cifra, x + size * 0.9, y, size, cvet && tip !== 'sokrashchennyy' ? KR : '#222222'), sleva(t, x + size * 2.3, y, size));
    x += size * 2.3 + shirina(t, size) + size * 1.6;
  }
}
const OSN = 'Переносы утверждены: постановление Правительства РФ от 17.09.2026 № 1187.';
const gde = (k) => `${k.region === 'rf' ? '' : `${k.regionInfo.nazvanie}, `}${k.nedelya === 5 ? 'пятидневная' : 'шестидневная'} рабочая неделя`;
/** Внизу каждого листа: основание или предупреждение, что регион объявил не все даты. */
const niz = (k) => (k.status === 'confirmed' ? OSN : 'Предварительно: часть нерабочих дней регион объявит отдельно.');
const zagolovok = (p, t, k, W = 210) => { p.push(zhir(t, W / 2, 17, vlez(t, 8.6, W - 24)), sred(gde(k), W / 2, 24, vlez(gde(k), 4.6, W - 24, false), '#555555')); };
const itogGoda = (k, hours) => `За год: ${k.godItog.rabochie} ${slovo(k.godItog.rabochie, 'рабочий день', 'рабочих дня', 'рабочих дней')}, ${k.godItog.vyhodnye} выходных и праздничных, ${zap(k.godItog.normy[hours])} ${slovo(Math.floor(k.godItog.normy[hours]), 'час', 'часа', 'часов')} при ${hours}-часовой неделе`;

/* ---------- Листы ---------- */
function god(k, { cvet, hours, albom }) {
  const p = []; const [W, kol, h, y0] = albom ? [297, 4, 51.5, 28] : [210, 3, 57.5, 29];
  const w = (W - 20 - (kol - 1) * 4) / kol;
  zagolovok(p, 'Производственный календарь на 2027 год', k, W);
  for (let m = 1; m <= 12; m++) mesyac(p, k, m, [10 + ((m - 1) % kol) * (w + 4), y0 + Math.floor((m - 1) / kol) * (h + 1.5), w, h], { cvet, hours });
  const y = albom ? 191.5 : 270; const s = itogGoda(k, hours);
  if (albom) { legenda(p, 10, y, cvet, 3.8); p.push(sleva(s, 118, y, vlez(s, 4.2, 168), undefined, true), sleva(niz(k), 10, y + 7, vlez(niz(k), 3.4, 250, false), '#555555')); } else {
    legenda(p, 10, y, cvet, 4.2); p.push(sleva(s, 10, y + 8, vlez(s, 4.8, 188), undefined, true), sleva(niz(k), 10, y + 14.5, vlez(niz(k), 3.5, 160, false), '#555555'));
  }
  return [p];
}
function kvartal(k, q, { cvet, hours }) {
  const p = []; zagolovok(p, `${['Первый', 'Второй', 'Третий', 'Четвёртый'][q - 1]} квартал 2027 года`, k);
  for (let i = 0; i < 3; i++) {
    const m = q * 3 - 2 + i; const y = 30 + i * 80; const a = k.mesyacy[m - 1];
    mesyac(p, k, m, [10, y, 126, 76], { cvet, hours, itog: false });
    [[a.rabochie, slovo(a.rabochie, 'рабочий день', 'рабочих дня', 'рабочих дней')], [a.vyhodnye, 'выходных и праздничных'], [zap(a.normy[hours]), `ч при ${hours}-часовой неделе`], ...[36, 24].filter((n) => n !== hours).map((n) => [zap(a.normy[n]), `ч при ${n}-часовой неделе`])].forEach(([n, t], j) => {
      p.push(sleva(n, 142, y + 10 + j * 15, j < 3 ? 9 : 7, cvet && j < 3 ? KR : '#222222', true), sleva(t, 142, y + 15.6 + j * 15, 4.3, '#444444'));
    });
  }
  const a = k.kvartaly[q - 1]; const s = `За квартал: рабочих ${a.rabochie}, выходных ${a.vyhodnye}, ${zap(a.normy[hours])} ч`;
  legenda(p, 10, 275, cvet, 4.2); p.push(sleva(s, 10, 283, 5, undefined, true));
  return [p];
}
function odinMesyac(k, m, { cvet, hours }) {
  const p = []; const a = k.mesyacy[m - 1];
  zagolovok(p, `${MESYACY[m - 1]} 2027: рабочие и выходные дни`, k);
  mesyac(p, k, m, [12, 30, 186, 138], { cvet, hours, itog: false });
  legenda(p, 12, 177, cvet, 4.8);
  [[a.rabochie, slovo(a.rabochie, 'рабочий день', 'рабочих дня', 'рабочих дней')], [a.vyhodnye, 'выходных и праздничных'], [zap(a.normy[hours]), `ч при ${hours}-часовой неделе`]].forEach(([n, t], i) => p.push(kub(12 + i * 63, 185, 60, 24, '#ffffff', '#777777'), zhir(n, 42 + i * 63, 197, 10, cvet ? KR : '#222222'), sred(t, 42 + i * 63, 204.6, 4.3, '#444444')));
  let y = 220;
  for (const d of k.dni.filter((q) => q.mesyac === m && (q.prazdnik || q.perenos || q.tip === 'sokrashchennyy'))) {
    const t = `${kratko(d.data)}: ${opis(d)}`; if (y > 246) break;
    p.push(sleva(t, 12, y, vlez(t, 4.6, 186, false))); y += 6.6;
  }
  for (y = Math.max(y + 6, 230); y < 284; y += 10) p.push(lin(`M12 ${y}H198`, 0.25, '#b5b5b5'));
  return [p];
}
/** Что за день, словами: праздник, перенос, короткий. */
export function opis(d) {
  if (d.prazdnik) return d.nazvaniePrazdnika;
  if (d.tip === 'vyhodnoy') return d.perenos ? 'выходной по переносу' : 'выходной';
  return `${d.perenos ? 'рабочая суббота' : 'рабочий день'}${d.tip === 'sokrashchennyy' ? ' на час короче' : ''}`;
}
/** Периоды с датами: месяцы, после них кварталы и полугодия, год. */
export const periody = (k) => MESYACY.flatMap((n, i) => [[n, k.mesyacy[i], 0], ...((i + 1) % 3 ? [] : [[`${['I', 'II', 'III', 'IV'][(i + 1) / 3 - 1]} квартал`, k.kvartaly[(i + 1) / 3 - 1], 1]]), ...((i + 1) % 6 ? [] : [[`${['I', 'II'][(i + 1) / 6 - 1]} полугодие`, k.polugodiya[(i + 1) / 6 - 1], 1]])]).concat([['2027 год', k.godItog, 2]]);
function tablica(k, zag, shapka, sh, znach, { cvet }) {
  const p = []; zagolovok(p, zag, k); const R = periody(k); const h = (270 - 46) / R.length; const xs = sh.reduce((s, w) => [...s, s.at(-1) + w], [10]); const y0 = 30;
  p.push(kub(10, y0, 190, 16, cvet ? '#fff3c9' : '#e4e4e4'));
  shapka.forEach((t, i) => { const r = t.split('|'); r.forEach((s, j) => p.push(zhir(s, (xs[i] + xs[i + 1]) / 2, y0 + (r.length > 1 ? 7 : 9.6) + j * 5.4, vlez(s, 4.4, sh[i] - 2)))); });
  R.forEach(([n, a, vid], i) => {
    const y = y0 + 16 + i * h; if (vid) p.push(kub(10, y, 190, h, vid === 2 ? (cvet ? '#ffe88a' : '#d9d9d9') : cvet ? '#fff9e3' : '#f0f0f0'));
    p.push(sleva(n, 12, y + h * 0.66, vlez(n, 5, sh[0] - 3), undefined, vid > 0));
    znach(a).forEach((v, j) => p.push((vid ? zhir : sred)(zap(v), (xs[j + 1] + xs[j + 2]) / 2, y + h * 0.66, vlez(zap(v), 5, sh[j + 1] - 2))));
  });
  const y1 = y0 + 16 + R.length * h;
  p.push(lin(`M10 ${y0}H200${R.map((_, i) => `M10 ${y0 + 16 + i * h}H200`).join('')}M10 ${y1}H200${xs.map((x) => `M${x} ${y0}V${y1}`).join('')}`));
  stroki(`${niz(k)} Норма часов считается по пятидневной неделе при любом графике.`, 165, 3.6).forEach((s, i) => p.push(sleva(s, 10, 277 + i * 5, 3.6, '#555555')));
  return p;
}
const normy = (k, o) => [
  tablica(k, 'Рабочие дни и нормы часов в 2027 году', ['Период', 'Всего|дней', 'Рабочих', 'Выходных', 'На час|короче', '40 ч|в неделю', '36 ч|в неделю', '24 ч|в неделю'], [38, 19, 20, 22, 19, 24, 24, 24], (a) => [a.kalendarnye, a.rabochie, a.vyhodnye, a.sokrashchennye, a.normy[40], a.normy[36], a.normy[24]], o),
  tablica(k, 'Норма часов 2027 при разной рабочей неделе', ['Период', ...NORMY.map((n) => `${n} ч`)], [37, ...NORMY.map(() => 17)], (a) => NORMY.map((n) => a.normy[n]), o),
];
/** Отрезки подряд идущих нерабочих дней не короче min. */
export function otdyhPodryad(k, min = k.nedelya === 5 ? 3 : 2) {
  const out = []; let s = [];
  for (const d of [...k.dni, null]) { if (d && !d.rabochiy) { s.push(d); continue; } if (s.length >= min || s.at(-1)?.data === '2027-12-31') out.push(s); s = []; }
  return out.map((q) => { const [a, b] = [q[0], q.at(-1)]; const n = [...new Set(q.filter((d) => d.prazdnik).flatMap((d) => d.nazvaniePrazdnika.split('; ')))]; return { ot: a.data, po: b.data, dney: q.length, kogda: q.length === 1 ? kratko(a.data) : a.mesyac === b.mesyac ? `${a.chislo}–${kratko(b.data)}` : `${kratko(a.data)} – ${kratko(b.data)}`, chto: n.join(', ') || 'выходной по переносу' }; });
}
function otdyh(k, { cvet }) {
  const p = []; zagolovok(p, 'Как отдыхаем в 2027 году', k); const R = otdyhPodryad(k); const h = Math.min(24, 214 / R.length);
  R.forEach((r, i) => {
    const y = 31 + i * h;
    p.push(kub(12, y, 186, h - 2, i % 2 ? '#ffffff' : cvet ? '#fff3c9' : '#f0f0f0', '#8a8a8a'), sleva(r.kogda, 17, y + h * 0.42, vlez(r.kogda, h * 0.36, 118), cvet ? KR : '#222222', true), sleva(r.chto, 17, y + h * 0.75, vlez(r.chto, h * 0.23, 130, false), '#333333'));
    p.push(zhir(r.dney, 169, y + h * 0.47, h * 0.42), sred(slovo(r.dney, 'день', 'дня', 'дней'), 169, y + h * 0.75, h * 0.22, '#444444'));
  });
  let y = 31 + R.length * h + 7; const kor = k.dni.filter((d) => d.tip === 'sokrashchennyy').map((d) => kratko(d.data)).join(', ');
  for (const t of [`Новогодний отдых начинается 31 декабря 2026 года.`, `На час короче: ${kor}.`, ...k.dni.filter((d) => d.rabochiy && d.perenos).map((d) => `Рабочая суббота: ${kratko(d.data)}.`)]) for (const s of stroki(t, 184, 5)) { p.push(sleva(s, 13, y, 5)); y += 7.4; }
  p.push(sleva(niz(k), 13, 285, vlez(niz(k), 3.5, 158, false), '#555555'));
  return [p];
}

/** vid: god | albom | kvartal | mesyac | normy | otdyh; cvet: false — чёрно-белый. */
export function listyProizv({ vid = 'god', region = 'rf', nedelya = 5, hours = 40, cvet = true, mesyac: m = 1, kvartal: q = 1 } = {}) {
  const k = kalendar({ nedelya, region }); const o = { cvet, hours };
  if (!NORMY.includes(hours)) throw new RangeError('Выберите норму рабочего времени.');
  if (vid === 'god' || vid === 'albom') return god(k, { ...o, albom: vid === 'albom' });
  if (vid === 'kvartal') return kvartal(k, q, o);
  if (vid === 'mesyac') return odinMesyac(k, m, o);
  if (vid === 'normy') return normy(k, o);
  if (vid === 'otdyh') return otdyh(k, o);
  throw new Error('Выберите вид календаря.');
}
