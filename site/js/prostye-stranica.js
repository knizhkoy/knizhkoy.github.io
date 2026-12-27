// Страница «Простые числа»: проверка и разложение, список в промежутке, решето, НОД двух чисел, тренажёр.
import { deliteli, naimenshiy, natural, PREDEL, prostoe, razlozhit, skolkoDeliteley, soStepenyami, sosedi, stolbik, tys, vPromezhutke, zapisat } from './engine/prostye.js';
import { gotovo, schitaem, sluch, vybor, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id); const igra = 'prostye'; const kol = (n, a, b, c) => { const [x, y] = [n % 10, n % 100]; return `${tys(n)} ${x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : c}`; };
const nod = (a, b) => (b ? nod(b, a % b) : a); const stolb = (n) => `<table class="sk-dvakol"><tbody>${stolbik(n).map(([q, p]) => `<tr><td>${tys(q)}</td><td>${p && tys(p)}</td></tr>`).join('')}</tbody></table>`;
function granica(n) {
  const k = Math.floor(Math.sqrt(n));
  return `${tys(k)}² ≤ ${tys(n)} &lt; ${tys(k + 1)}². Достаточно проверить делители до ${tys(k)} включительно`;
}
function proverit() {
  const n = natural($('pr-1').value); const o = $('pr-otvet'); if (n === null) { o.innerHTML = `<p>Впишите целое число от 0 до ${tys(PREDEL)}.</p>`; return; }
  if (n < 2) { o.innerHTML = `<p class="sk-itogo"><b id="pr-itog">${n} – не простое и не составное</b></p><p>${n ? 'У единицы только один делитель, она сама. У простого числа их должно быть ровно два.' : 'Ноль делится на любое число, кроме нуля, поэтому делителей у него бесконечно много.'}</p>`; return; }
  const [a, b] = sosedi(n); const ryadom = `<p>Соседние простые числа: ${a ? `${tys(a)} и ` : 'меньше нет, следующее '}${tys(b)}.</p>`;
  if (prostoe(n)) { const k = Math.floor(Math.sqrt(n)); const pr = vPromezhutke(2, k, 12); o.innerHTML = `<p class="sk-itogo"><b id="pr-itog">${tys(n)} – простое число</b></p><p>Оно делится только на 1 и на себя. ${k < 2 ? '' : `${granica(n)}: ${pr.length > 11 ? `на 2, 3, 5, 7 и так далее – ни одно простое число до ${tys(k)} не подошло.` : `на ${pr.join(', ')} число не делится.`}`}</p>${ryadom}`; return; }
  const p = naimenshiy(n); const d = skolkoDeliteley(n);
  o.innerHTML = `<p class="sk-itogo"><b id="pr-itog">${tys(n)} – составное число</b></p><p>Например, делится на ${tys(p)}: ${tys(n)} : ${tys(p)} = ${tys(n / p)}.</p><p class="sk-stroka">Простые множители: <b id="pr-mnozh">${tys(n)} = ${zapisat(n)}</b>${razlozhit(n).some(([, k]) => k > 1) ? `<br>Короче, со степенями: <b>${soStepenyami(n)}</b>` : ''}</p>${stolb(n)}<p>${d > 200 ? `Делителей у числа ${tys(d)}, все не показываем.` : `Всего ${kol(d, 'делитель', 'делителя', 'делителей')}: ${deliteli(n).map(tys).join(', ')}.`}</p>${ryadom}`;
}
let pauza;
function obnovitSpisok() {
  clearTimeout(pauza);
  $('po-otvet').textContent = 'Ищем простые числа…';
  pauza = setTimeout(spisok, 200);
}
function spisok() {
  const [a, b] = ['po-1', 'po-2'].map((i) => natural($(i).value)); const o = $('po-otvet'); if (a === null || b === null) { o.innerHTML = '<p>Впишите два целых числа от 0 до 10¹².</p>'; return; }
  const r = vPromezhutke(Math.min(a, b), Math.max(a, b), 501); o.innerHTML = r.length ? `<p id="po-itog"><b>${r.length > 500 ? 'Первые 500 чисел' : kol(r.length, 'простое число', 'простых числа', 'простых чисел')}</b> от ${tys(Math.min(a, b))} до ${tys(Math.max(a, b))}:</p><div class="sk-chisla">${r.slice(0, 500).map((x) => `<span>${tys(x)}</span>`).join('')}</div>` : `<p id="po-itog">Простых чисел здесь нет.</p>`;
}
function vzaimno() {
  const [a, b] = ['pv-1', 'pv-2'].map((i) => natural($(i).value)); const o = $('pv-otvet'); if (!a || !b) { o.innerHTML = '<p>Впишите два натуральных числа.</p>'; return; }
  const g = nod(a, b); const r = (n) => (n > 1 ? `${tys(n)} = ${prostoe(n) ? 'простое' : zapisat(n)}` : '1'); o.innerHTML = `<p class="sk-itogo"><b id="pv-itog">${g === 1 ? 'Взаимно простые' : 'Не взаимно простые'}</b></p><p>${r(a)}; ${r(b)}. ${g === 1 ? 'Общих простых множителей нет, наибольший общий делитель равен 1.' : `Наибольший общий делитель ${tys(g)}, на него делятся оба числа.`}</p>`;
}
/* ---------- Решето Эратосфена ---------- */
const net = new Set(); const SHAG = [2, 3, 5, 7]; let gde = 0;
function resheto(chto) {
  const set = $('re-setka'); if (!set.children.length) set.innerHTML = Array.from({ length: 100 }, (_, i) => `<button type="button" data-n="${i + 1}">${i + 1}</button>`).join('');
  for (const b of set.children) { const n = Number(b.dataset.n); b.className = n === 1 ? 'ed' : net.has(n) ? 'x' : gde === SHAG.length || SHAG.slice(0, gde).includes(n) ? 'p' : ''; b.setAttribute('aria-label', `${n}${net.has(n) ? ', вычеркнуто' : ''}`); }
  $('re-dalshe').textContent = gde < SHAG.length ? `Вычеркнуть кратные ${SHAG[gde]}, начиная с ${SHAG[gde] ** 2}` : 'Начать сначала'; $('re-itog').textContent = chto;
}
$('re-dalshe').addEventListener('click', () => {
  schitaem(igra); if (gde === SHAG.length) { net.clear(); gde = 0; resheto('Единицу не трогаем: она не простая и не составная. Начинаем с двойки.'); return; }
  const p = SHAG[gde++]; let k = 0; for (let n = p * p; n <= 100; n += p) if (!net.has(n)) { net.add(n); k++; } if (gde === SHAG.length) for (let n = 2; n <= 100; n++) if (!prostoe(n)) net.add(n); else net.delete(n);
  resheto(`Число ${p} простое, оставляем. ${gde > 1 ? `Меньше ${p * p} вычёркивать уже нечего. ` : ''}Вычеркнули ещё ${k}.${gde === SHAG.length ? ' Дальше 11, но 11 · 11 = 121, это больше 100. Осталось 25 простых чисел.' : ''}`);
});
$('re-setka').addEventListener('click', (e) => { const n = Number(e.target.closest('[data-n]')?.dataset.n); if (!n || n === 1 || gde === SHAG.length) return; schitaem(igra); if (prostoe(n)) { resheto(`${n} – простое число, его оставляем.`); return; } if (net.has(n)) net.delete(n); else net.add(n); resheto(net.has(n) ? `${n} = ${zapisat(n)}` : `${n} вернули обратно.`); });

for (const [ids, f] of [[['pr-1'], proverit], [['po-1', 'po-2'], obnovitSpisok], [['pv-1', 'pv-2'], vzaimno]]) ids.forEach((i) => $(i).addEventListener('input', () => { schitaem(igra); f(); }));
$('pr-primery').addEventListener('click', (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (!t) return; schitaem(igra); $('pr-1').value = t; proverit(); });

const LOVUSHKI = [51, 57, 87, 91, 111, 117, 119, 133, 143, 161, 169, 187]; const PR = vPromezhutke(23, 199);
zadachka($('pr-zadacha'), igra, () => {
  const v = sluch(0, 3);
  if (v === 0) { const n = Math.random() < 0.5 ? vybor(LOVUSHKI) : vybor(PR); const da = prostoe(n); return { vopros: `<p>Число ${n} простое? Напишите «да» или «нет».</p>`, verno: (t) => t.trim().toLowerCase().replace(/[.!]$/, '') === (da ? 'да' : 'нет'), otvet: da ? 'да' : 'нет', razbor: `<p>${da ? `${granica(n)}: на ${vPromezhutke(2, Math.sqrt(n)).join(', ')} не делится.` : `${n} = ${zapisat(n)}.`}</p>` }; }
  if (v === 1) { const n = vybor(LOVUSHKI); return { vopros: `<p>Найдите самый маленький простой делитель числа ${n}.</p>`, verno: (t) => natural(t) === naimenshiy(n), otvet: String(naimenshiy(n)), razbor: `<p>${n} = ${zapisat(n)}. Проверяйте по порядку: 2, 3, 5, 7, 11, 13.</p>` }; }
  if (v === 2) { const a = 10 * sluch(1, 14); const r = vPromezhutke(a, a + 10); return { vopros: `<p>Сколько простых чисел между ${a} и ${a + 10}?</p>`, verno: (t) => natural(t) === r.length, otvet: String(r.length), razbor: `<p>${r.length ? `Это ${r.join(', ')}.` : 'Ни одного: все числа составные.'}</p>` }; }
  const n = vybor([12, 18, 20, 28, 30, 36, 42, 45, 50, 54, 60, 63, 66, 70, 72, 75, 84, 90, 96, 98, 99, 100, 105, 108, 110, 120, 126, 132, 140, 150]);
  return { vopros: `<p>Разложите число ${n} на простые множители. Например: 2 · 2 · 3.</p>`, verno: (t) => { const s = t.trim();
    if (!/^\d+(?:(?:\s*[·×*]\s*|\s+)\d+)+$/.test(s)) return false;
    const a = s.split(/[\s·×*]+/).map(Number);
    return a.every((x) => Number.isSafeInteger(x) && x > 1 && x <= n)
      && a.reduce((x, y) => x * y, 1) === n && a.every(prostoe); }, otvet: zapisat(n), razbor: stolb(n) };
}, 'множители разделяйте знаками ·, ×, * или пробелом');
proverit(); spisok(); vzaimno(); resheto('Единицу не трогаем: она не простая и не составная. Начинаем с двойки.'); gotovo('prostye');
