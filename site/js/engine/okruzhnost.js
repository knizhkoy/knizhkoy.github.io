// Окружность и круг: по одной величине находим остальные; дуга, сектор, кольцо. π – 3,14, 22/7 или точное.
import { chislom, delit, desyatichnaya, drob, minus, okrugl, sravnit, tochno as drobyu, umn } from './schet.js';

const tochno = (x) => desyatichnaya(x) ?? drobyu(x);
const D = (a, b = 1) => drob(BigInt(a), BigInt(b)); const DVA = D(2); const kv = (x) => umn(x, x);
export const PI = { 314: { k: D(157, 50), n: '3,14' }, 227: { k: D(22, 7), n: '22/7' }, pi: { k: D(3141592653589793, 1000000000000000), n: 'π' } };
/** Короткая запись. kak: '' – число точное; 'pi' – всегда приближённое; иначе точное, если влезло в четыре знака. */
const z = (x, kak) => { const t = tochno(x); if (!kak) return { t, r: '=' }; const n = chislom(x); return kak !== 'pi' && !t.includes('/') && (t.split(',')[1]?.length ?? 0) <= 4 ? { t, r: '=' } : { t: okrugl(n, n < 1 ? 4 : 2, true), r: '≈' }; };
// В расчёте по заданному приближению π арифметика может быть точной.
const podstanovka = (pi) => pi === 'pi' ? '=' : '≈';
const ravno = (q) => `${q.r} ${q.t}`; const skob = (t) => (t.includes('/') ? `(${t})` : t);
/** Запись через π: «10π», «6,25π», «(2/3)π». */
export const cherezPi = (x) => { const t = tochno(x); return t === '1' ? 'π' : `${skob(t)}π`; };
/** chto: r | d | C | S; x – дробь больше нуля. */
export function krug(chto, x, pi = '314') {
  if (x[0] <= 0n) return { oshibka: 'Введите размер больше нуля.' };
  const P = PI[pi]; const shagi = []; let r; let grubo = false;
  if (chto === 'r') { r = x; shagi.push(`Диаметр – два радиуса: d = 2 · ${tochno(r)} = ${tochno(umn(r, DVA))}`); }
  if (chto === 'd') { r = delit(x, DVA); shagi.push(`Радиус – половина диаметра: r = ${tochno(x)} : 2 = ${tochno(r)}`); }
  if (chto === 'C') { r = delit(x, umn(P.k, DVA)); shagi.push(`C = 2πr, значит, r = C : (2π) ${podstanovka(pi)} ${tochno(x)} : (2 · ${P.n}) ${ravno(z(r, pi))}`); }
  if (chto === 'S') {
    const q = delit(x, P.k);
    const n = Math.sqrt(chislom(q));
    const k = Math.max(0, 15 - Math.floor(Math.log10(n)));
    r = drob(BigInt(Math.round(n * 10 ** k)), 10n ** BigInt(k));
    grubo = sravnit(kv(r), q) !== 0;
    shagi.push('S = πr², значит, r² = S : π');
  }
  const d = umn(r, DVA); const C = chto === 'C' ? x : umn(P.k, d); const S = chto === 'S' ? x : umn(P.k, kv(r)); const kak = grubo ? 'pi' : chto === 'C' || chto === 'S' ? pi : '';
  const q = { r: z(r, kak), d: z(d, kak), C: z(C, chto === 'C' ? '' : grubo ? 'pi' : pi), S: z(S, chto === 'S' ? '' : pi) }; const vPi = pi === 'pi' && (chto === 'r' || chto === 'd');
  const znak = podstanovka(pi);
  if (chto === 'S') {
    shagi.push(`r = √(S : π) ${znak} √(${tochno(x)} : ${skob(P.n)}) ${ravno(q.r)}`,
      `d = 2r ≈ ${q.d.t}`, `C = 2√(πS) ${znak} 2√(${P.n} · ${tochno(x)}) ${ravno(q.C)}`);
  } else if (chto === 'C') {
    shagi.push(`d = C : π ≈ ${q.d.t}`, `S = C² : (4π) ${znak} ${skob(tochno(x))}² : (4 · ${P.n}) ${ravno(q.S)}`);
  } else {
    shagi.push(`C = 2πr ${znak} 2 · ${P.n} · ${q.r.t}${vPi ? ` = ${cherezPi(d)}` : ''} ${ravno(q.C)}`,
      `S = πr² ${znak} ${P.n} · ${skob(q.r.t)}²${vPi ? ` = ${cherezPi(kv(r))}` : ''} ${ravno(q.S)}`);
  }
  return { ...q, tochnye: { r, d, C, S }, vPi: vPi ? { C: cherezPi(d), S: cherezPi(kv(r)) } : null, shagi };
}
/** Дуга и сектор: радиус и угол в градусах. */
export function sektor(r, u, pi = '314') {
  if (r[0] <= 0n) return { oshibka: 'Введите радиус больше нуля.' }; if (u[0] <= 0n || sravnit(u, D(360)) > 0) return { oshibka: 'Введите угол больше 0° и не больше 360°.' };
  const P = PI[pi]; const l = delit(umn(umn(P.k, r), u), D(180)); const S = delit(umn(umn(P.k, kv(r)), u), D(360)); const [a, b] = [z(l, pi), z(S, pi)];
  return { l: a, S: b, tochnye: { l, S }, shagi: [`Длина дуги: l = πr · n : 180 ${podstanovka(pi)} ${P.n} · ${tochno(r)} · ${tochno(u)} : 180 ${ravno(a)}`, `Площадь сектора: S = πr² · n : 360 ${podstanovka(pi)} ${P.n} · ${tochno(kv(r))} · ${tochno(u)} : 360 ${ravno(b)}`] };
}
/** Кольцо между двумя окружностями с общим центром. */
export function kolco(R, r, pi = '314') {
  if (R[0] <= 0n || r[0] <= 0n) return { oshibka: 'Введите радиусы больше нуля.' }; if (sravnit(R, r) <= 0) return { oshibka: 'Укажите первым больший радиус.' };
  const P = PI[pi]; const q = minus(kv(R), kv(r)); const S = umn(P.k, q); const a = z(S, pi); return { S: a, tochnye: { S }, shagi: ['Из площади большого круга вычитаем площадь малого: S = π(R² − r²)', `S ${podstanovka(pi)} ${P.n} · (${tochno(kv(R))} − ${tochno(kv(r))}) = ${P.n} · ${tochno(q)} ${ravno(a)}`] };
}
const n1 = (v) => v.toFixed(1);
/** Рисунок круга: podpisi r и d, ugol – сектор в градусах, vnutr – доля внутреннего радиуса, r2 – его подпись. */
export function risunok({ r = '', d = '', r2 = '', ugol = 0, vnutr = 0 } = {}, esc = (x) => x) {
  const [x, y, R] = [160, 110, 92]; const tochka = (g, k = R) => [x + k * Math.cos((g * Math.PI) / 180), y - k * Math.sin((g * Math.PI) / 180)].map(n1).join(' ');
  const t = (s, a, b, c = '#b30062', k = 'middle') => `<text x="${n1(a)}" y="${n1(b)}" font-size="17" font-weight="700" fill="${c}" text-anchor="${k}">${esc(s)}</text>`; const krugom = (k, f) => `<circle cx="${x}" cy="${y}" r="${n1(k)}" fill="${f}" stroke="#121212" stroke-width="2.5"/>`; const out = [krugom(R, ugol && ugol < 360 ? '#fff' : ugol || vnutr ? '#ffe27a' : '#fff3c9')];
  if (ugol && ugol < 360) out.push(`<path d="M${x} ${y}L${tochka(0)}A${R} ${R} 0 ${ugol > 180 ? 1 : 0} 0 ${tochka(ugol)}Z" fill="#ffe27a" stroke="#121212" stroke-width="2.5" stroke-linejoin="round"/>`);
  if (vnutr) out.push(krugom(R * vnutr, '#fff'));
  if (d) out.push(`<path d="M${x - R} ${y}H${x + R}" stroke="#121212" stroke-width="2"/>`, t(d, x, y + 24, '#121212'));
  if (r) out.push(`<path d="M${x} ${y}L${tochka(ugol ? 0 : 42)}" stroke="#b30062" stroke-width="2.5"/>`, ugol ? t(r, x + 46, y + 20) : t(r, x + 24, y - 36, '#b30062', 'end'));
  if (vnutr && r2) out.push(`<path d="M${x} ${y}L${tochka(180, R * vnutr)}" stroke="#2a5db0" stroke-width="2.5"/>`, t(r2, x - (R * vnutr) / 2, y + 20, '#2a5db0'));
  out.push(`<circle cx="${x}" cy="${y}" r="3.5" fill="#121212"/>`); return `<svg viewBox="0 0 320 220" role="img" aria-label="Круг">${out.join('')}</svg>`;
}
