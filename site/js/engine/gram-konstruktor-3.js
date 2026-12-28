// Конструкторы: время по часам словами, поиск фразового глагола.
import { vSvg } from './list.js';
import { SLOVAR } from './frazovye.js';

// ---------- числа и часы
const DO20 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '); const DES = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
export const slovom = (n) => (n < 20 ? DO20[n] : `${DES[Math.floor(n / 10)]}${n % 10 ? `-${DO20[n % 10]}` : ''}`);
const RN = 'ноль одна две три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'.split(' ');
const RR = 'ноля одной двух трёх четырёх пяти шести семи восьми девяти десяти одиннадцати двенадцати тринадцати четырнадцати пятнадцати шестнадцати семнадцати восемнадцати девятнадцати'.split(' ');
const rn = (n) => (n < 20 ? RN[n] : `двадцать${n % 10 ? ` ${RN[n % 10]}` : ''}`); const rr = (n) => (n < 20 ? RR[n] : `двадцати${n % 10 ? ` ${RR[n % 10]}` : ''}`);
const CHAS = ['', 'час', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать', 'двенадцать'];
const CHASA = ['', 'первого', 'второго', 'третьего', 'четвёртого', 'пятого', 'шестого', 'седьмого', 'восьмого', 'девятого', 'десятого', 'одиннадцатого', 'двенадцатого'];
const forma = (n, a, b, c) => (n % 100 > 10 && n % 100 < 15 ? c : n % 10 === 1 ? a : n % 10 > 1 && n % 10 < 5 ? b : c); const h12 = (h) => h % 12 || 12; const mm = (m) => String(m).padStart(2, '0');
/** «16:45», «16.45», «1645», «4 45 pm» → [16, 45]. */
export function razobratVremya(t) {
  const s = String(t ?? '').trim().toLowerCase(); const k = s.match(/^(\d{1,2})(?:\s*[:.,\- ]\s*(\d{1,2})|(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?$/);
  if (!k) throw Error('Напишите время цифрами, например 7:30 или 16:45.');
  let h = Number(k[1]); const m = Number(k[2] ?? k[3] ?? 0); if (h > 24 || m > 59 || (h === 24 && m)) throw Error('В сутках 24 часа, в часе 60 минут. Проверьте цифры.');
  if (k[4]) { if (h > 12 || !h) throw Error('С a.m. и p.m. пишут часы от 1 до 12.'); h = (h % 12) + (k[4][0] === 'p' ? 12 : 0); }
  return [h % 24, m];
}
/** Время словами: past и to, цифровой способ, по-русски, 12-часовая запись. */
export function vremya(h, m) {
  const c = slovom(h12(h)); const s = slovom(h12(h + 1)); const ost = 60 - m; const minut = (n) => (n % 5 ? `${slovom(n)} minute${n === 1 ? '' : 's'}` : slovom(n));
  const starym = !m ? `${c} o'clock` : m === 15 ? `a quarter past ${c}` : m === 30 ? `half past ${c}` : m === 45 ? `a quarter to ${s}` : m < 30 ? `${minut(m)} past ${c}` : `${minut(ost)} to ${s}`;
  const cifry = !m ? `${c} o'clock` : `${c} ${m < 10 ? `oh ${slovom(m)}` : slovom(m)}`;
  const pravilo = !m ? "Минут нет, поэтому после часа ставим o'clock." : m === 15 ? 'Прошло 15 минут: a quarter – четверть. После past называем текущий час.' : m === 30 ? `Прошла половина часа: half past. После past называем текущий час, то есть ${c}.` : m === 45 ? `До следующего часа осталось 15 минут: a quarter to. После to называем следующий час – ${s}.` : m < 30 ? `${forma(m, 'Прошла', 'Прошли', 'Прошло')} ${m} ${forma(m, 'минута', 'минуты', 'минут')}, это меньше половины часа. Берём past и текущий час.` : `До следующего часа ${forma(ost, 'осталась', 'остались', 'осталось')} ${ost} ${forma(ost, 'минута', 'минуты', 'минут')}: 60 − ${m} = ${ost}. Берём to и следующий час – ${s}.`;
  const t = h12(h); const d = h12(h + 1); const ru = !m ? (t === 1 ? 'час' : `${CHAS[t]} ${forma(t, 'час', 'часа', 'часов')}`) : m === 15 ? `четверть ${CHASA[d]}` : m === 30 ? `половина ${CHASA[d]}` : m === 45 ? `без четверти ${CHAS[d]}` : m < 30 ? `${rn(m)} ${forma(m, 'минута', 'минуты', 'минут')} ${CHASA[d]}` : `без ${rr(ost)}${ost % 5 ? ` ${ost === 1 || ost === 21 ? 'минуты' : 'минут'}` : ''} ${CHAS[d]}`;
  const osobo = m ? '' : h === 12 ? 'Полдень: midday или noon.' : h === 0 ? 'Полночь: midnight.' : '';
  return { starym, cifry, ru: ru[0].toUpperCase() + ru.slice(1), pravilo, osobo, zapis: `${h12(h)}:${mm(m)} ${h < 12 ? 'a.m.' : 'p.m.'}`, sutki: `${h}:${mm(m)}` };
}
const r2 = (n) => Math.round(n * 100) / 100;
/** Часы со стрелками: части листа. o: { strelki, cvet, cifry } */
export function chasy(h, m, x, y, r, { strelki = true, cvet = true, cifry = true } = {}) {
  const t = (g, q) => [r2(x + r * q * Math.sin((g * Math.PI) / 180)), r2(y - r * q * Math.cos((g * Math.PI) / 180))]; const lin = (g, a, b, lw, c = '#222222') => { const [x1, y1] = t(g, a); const [x2, y2] = t(g, b); return { d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw }; };
  const out = [{ d: `M${r2(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, m: [0, 0, 1], fill: '#ffffff' }];
  if (cvet) out.push({ d: `M${x} ${r2(y - r)}A${r} ${r} 0 0 1 ${x} ${r2(y + r)}Z`, m: [0, 0, 1], fill: '#e4f3df' }, { d: `M${x} ${r2(y - r)}A${r} ${r} 0 0 0 ${x} ${r2(y + r)}Z`, m: [0, 0, 1], fill: '#fbe3ef' });
  out.push({ d: `M${r2(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, m: [0, 0, 1], stroke: '#222222', lw: r2(r * 0.045) });
  for (let i = 0; i < 60; i++) out.push(lin(i * 6, i % 5 ? 0.93 : 0.88, 0.97, r2(r * (i % 5 ? 0.012 : 0.03))));
  if (cifry) for (let i = 1; i < 13; i++) { const [a, b] = t(i * 30, 0.73); out.push({ t: String(i), x: a, y: r2(b + r * 0.078), size: r2(r * 0.22) }); }
  if (strelki) out.push(lin(((h % 12) + m / 60) * 30, -0.1, 0.42, r2(r * 0.085), '#1565c0'), lin(m * 6, -0.13, 0.63, r2(r * 0.05), '#b30062'));
  out.push({ d: `M${r2(x - r * 0.05)} ${y}a${r2(r * 0.05)} ${r2(r * 0.05)} 0 1 0 ${r2(r * 0.1)} 0a${r2(r * 0.05)} ${r2(r * 0.05)} 0 1 0 ${r2(-r * 0.1)} 0Z`, m: [0, 0, 1], fill: '#222222' });
  return out;
}

// ---------- фразовые глаголы
export const glavnyy = (v) => v.split(' ')[0];
/** Найти по глаголу («look»), сочетанию («look for») или переводу («искать»). */
export function naytiFrazovyy(t) {
  const s = String(t ?? '').trim().toLowerCase().replace(/ё/g, 'е').replace(/^to\s+/, '').replace(/\s+/g, ' '); if (!s) throw Error('Напишите глагол по-английски или перевод по-русски.');
  if (/[а-я]/.test(s)) { const a = SLOVAR.filter((q) => q.ru.replace(/ё/g, 'е').split(/[ ,;]+/).some((w) => w.startsWith(s) || (s.length > 4 && w.startsWith(s.slice(0, -2)))) || q.ru.replace(/ё/g, 'е').includes(s)); if (a.length) return a; const koren = s.length > 5 ? s.slice(0, Math.max(4, s.length - 4)) : s; const b = SLOVAR.filter((q) => q.per.toLowerCase().replace(/ё/g, 'е').split(/[^а-я]+/).some((w) => w.startsWith(koren))); if (b.length) return b; throw Error('Такого перевода в списке нет. Попробуйте другое слово или английский глагол: look, get, take.'); }
  const a = SLOVAR.filter((q) => q.v === s || q.v.startsWith(`${s} `)); if (a.length) return a; const b = SLOVAR.filter((q) => q.v.startsWith(s) || q.v.includes(` ${s}`)); if (b.length) return b;
  throw Error('Такого глагола в списке нет. Попробуйте get, go, look, take, put, turn или come.');
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const razdel = (q) => { const [a, ...b] = q.v.split(' '); return `${a} it ${b.join(' ')}`; };
export const FRAZA = { it: "It's", starts: 'The lesson starts at', meet: "Let's meet at", bus: 'The bus leaves at' };

export const KONSTR = {
  'vremya-na-angliyskom': {
    polya: (sel, inp) => `<div class="sostav-vybor gram-pair">${inp('gram-chasy', 'Время цифрами', '16:45', '7:30')}${sel('gram-fraza', 'Фраза', Object.entries(FRAZA).map(([k, t]) => [k, `${t} …`]))}</div>`,
    otvet: (v) => { const [h, m] = razobratVremya(v('gram-chasy')); const n = vremya(h, m); const f = FRAZA[v('gram-fraza')] ?? FRAZA.it; return { glavnoe: [...new Set([`${f} ${n.starym}.`, `${f} ${n.cifry}.`])], stroki: [`${n.ru}: ${n.sutki}, в 12-часовой записи ${n.zapis}`, n.pravilo, ...(n.osobo ? [n.osobo] : [])], html: `<svg class="gram-chasy" viewBox="0 0 104 104" role="img" aria-label="Часы показывают ${h12(h)}:${mm(m)}">${vSvg(chasy(h, m, 52, 52, 49))}</svg>` }; },
  },
  'frazovye-glagoly': {
    polya: (sel, inp) => inp('gram-slovo', 'Глагол или перевод', 'turn', 'look, get up, искать'),
    otvet: (v) => { const a = naytiFrazovyy(v('gram-slovo')); return { glavnoe: [], stroki: [`Нашлось: ${a.length}.${a.length > 14 ? ' Показаны первые 14.' : ''}`], html: `<ul class="gram-frazy">${a.slice(0, 14).map((q) => `<li><b lang="en">${esc(q.v)}</b> – ${esc(q.ru)}<br><span lang="en">${esc(q.en)}</span> ${esc(q.per)}${q.mezhdu ? `<br><small>Можно разделить: <span lang="en">${esc(razdel(q))}</span></small>` : ''}</li>`).join('')}</ul>` }; },
  },
};
