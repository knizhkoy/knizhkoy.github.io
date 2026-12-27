// Страница «Среднее арифметическое»: среднее, медиана, мода, размах и недостающее число.
import { chislo, esc, okrugl, ravno, sravnit, spisokChisel, tochno } from './engine/schet.js';
import { forma, kakoeEshche, razobratRyad, slozhenie } from './engine/srednee.js';
import { gotovo, schitaem, sluch, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const drobi = (x) => { const t = tochno(x); return t.includes('/') ? `${t} ${ravno(x, 3)}` : t; };
function schitat() {
  const { chisla, nepon } = spisokChisel($('sr-vvod').value);
  if (nepon.length || !chisla.length) {
    $('sr-otvet').innerHTML = nepon.length
      ? `<p class="hint">Проверьте запись «${esc(nepon[0])}». Разделяйте числа пробелами, дроби пишите как 2,5 или 1/3.</p>`
      : '<p>Впишите числа через пробел.</p>';
    $('sr-eshche').innerHTML = '';
    return;
  }
  const r = razobratRyad(chisla);
  const dlin = r.n > 14; const s = tochno(r.summa); const tochnaya = tochno(r.srednee);
  const m = tochnaya.includes('/') ? ravno(r.srednee, 4) : tochnaya;
  $('sr-otvet').innerHTML = `<p class="sk-itogo"><span>Среднее арифметическое</span> <b id="sr-srednee">${m}</b></p>
    <p>${dlin ? `Сумма ${r.n} ${forma(r.n, ['числа', 'чисел', 'чисел'])} равна ${s}` : `${slozhenie(chisla)} = ${s}`}<br>${s} : ${r.n} ${tochnaya.includes('/') ? `${m} (точно ${tochnaya})` : `= ${m}`}</p>
    <table class="sheets"><tbody>
      <tr><th scope="row">По порядку</th><td>${r.ryad.map(tochno).join('; ')}</td></tr>
      <tr><th scope="row">Медиана, середина ряда</th><td id="sr-mediana"><b>${drobi(r.mediana)}</b></td></tr>
      <tr><th scope="row">Мода, самое частое</th><td id="sr-moda"><b>${r.moda.length ? r.moda.map(tochno).join('; ') : 'нет'}</b>${r.moda.length ? ` (${r.raz} ${forma(r.raz, ['раз', 'раза', 'раз'])})` : ', все числа встречаются одинаково часто'}</td></tr>
      <tr><th scope="row">Размах</th><td>${tochno(r.max)} − ${r.min[0] < 0n ? `(${tochno(r.min)})` : tochno(r.min)} = <b id="sr-razmah">${drobi(r.razmah)}</b></td></tr>
      <tr><th scope="row">Дисперсия</th><td>${drobi(r.dispersiya)}</td></tr>
      <tr><th scope="row">Стандартное отклонение</th><td>${r.dispersiya[0] ? `≈ ${okrugl(r.otklonenie, 3, true)}` : '0'}</td></tr>
    </tbody></table>`;
  const cel = chislo($('sr-cel').value);
  if (!cel) { $('sr-eshche').innerHTML = '<p>Впишите, каким должно стать среднее.</p>'; return; }
  const x = kakoeEshche(chisla, cel); const n = r.n + 1;
  $('sr-eshche').innerHTML = `<p>Добавьте число <b id="sr-dobavit">${drobi(x)}</b>.</p><p>Чисел станет ${n}, сумма должна быть ${tochno(cel)} · ${n} = ${drobi([cel[0] * BigInt(n), cel[1]])}. Сейчас сумма ${s}, не хватает ${drobi(x)}.</p>`;
}
for (const id of ['sr-vvod', 'sr-cel']) $(id).addEventListener('input', () => { schitaem('srednee'); schitat(); });
$('sr-primery').addEventListener('click', (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (t != null) { $('sr-vvod').value = t; schitaem('srednee'); schitat(); } });

const ravny = (t, x) => { const q = chislo(t); return Boolean(q) && !sravnit(q, x); };
zadachka($('sr-zadacha'), 'srednee', () => {
  const n = sluch(3, 6); const vid = sluch(0, 2); let a = Array.from({ length: n }, () => sluch(2, 30));
  if (vid !== 1) { a[n - 1] += (n - (a.reduce((x, y) => x + y, 0) % n)) % n; }
  const c = a.map((x) => [BigInt(x), 1n]); const r = razobratRyad(c); const sr = tochno(r.srednee);
  if (vid === 0) return { vopros: `<p>Найдите среднее арифметическое чисел <b>${a.join('; ')}</b>.</p>`, verno: (t) => ravny(t, r.srednee), otvet: sr, razbor: `<p>${slozhenie(c)} = ${tochno(r.summa)}; ${tochno(r.summa)} : ${n} = ${sr}.</p>` };
  if (vid === 1) return { vopros: `<p>Найдите медиану ряда <b>${a.join('; ')}</b>.</p>`, verno: (t) => ravny(t, r.mediana), otvet: tochno(r.mediana), razbor: `<p>Ставим по порядку: ${r.ryad.map(tochno).join('; ')}. ${n % 2 ? 'Чисел нечётное количество, берём то, что в середине.' : `Чисел чётное количество, в середине два числа: ${tochno(r.ryad[n / 2 - 1])} и ${tochno(r.ryad[n / 2])}. Берём их среднее арифметическое.`}</p>` };
  const x = c[n - 1]; return { vopros: `<p>Среднее арифметическое ${n} чисел равно <b>${sr}</b>. ${n === 3 ? 'Два' : n === 4 ? 'Три' : n === 5 ? 'Четыре' : 'Пять'} из них: <b>${a.slice(0, -1).join('; ')}</b>. Найдите последнее число.</p>`, verno: (t) => ravny(t, x), otvet: tochno(x), razbor: `<p>Сумма всех чисел: ${sr} · ${n} = ${tochno(r.summa)}. Сумма известных: ${a.slice(0, -1).reduce((p, q) => p + q, 0)}. ${tochno(r.summa)} − ${a.slice(0, -1).reduce((p, q) => p + q, 0)} = ${tochno(x)}.</p>` };
});
schitat(); gotovo('srednee');
