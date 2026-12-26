// Страница «Дискриминант»: решение квадратного уравнения по коэффициентам, теорема Виета, тренажёр.
import { chislo, drob, esc, sravnit, tochno } from './engine/schet.js';
import { mnozhiteli, resheniem, uravnenie } from './engine/diskriminant.js';
import { gotovo, schitaem, sluch, vybor, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id); const POLYA = ['dk-a', 'dk-b', 'dk-c'].map($);
const shagami = (st) => `<ol class="sk-shagi">${st.map(([z, t]) => `<li${z ? '' : ' class="sk-dalshe"'}>${z ? `<b>${z}.</b> ` : ''}${esc(t)}</li>`).join('')}</ol>`;
function schitat() {
  const k = POLYA.map((x) => (x.value.trim() ? chislo(x.value) : [0n, 1n])); const o = $('dk-otvet');
  if (k.some((x) => !x)) { o.innerHTML = '<p>Впишите числа: целые, десятичные через запятую или дроби вида 2/3.</p>'; return; }
  const { r, st } = resheniem(...k); const itog = st.at(-1)[1]; const s = (q) => tochno(q);
  o.innerHTML = `<p class="sk-itogo">${r.D ? `<span>D =</span> <b id="dk-d">${s(r.D)}</b> ` : ''}<span id="dk-itog">${esc(r.vid === 'lin' ? `x = ${s(r.x)}` : itog)}</span></p>${shagami(st)}${r.D ? `<details><summary>Теорема Виета, множители и вершина параболы</summary>${r.vid === 'net' ? '' : `<p>Сумма корней равна −b/a = ${s(r.summa)}, произведение равно c/a = ${s(r.proizv)}. Так удобно проверять ответ.</p>`}${r.korni ? `<p>На множители: ${esc(uravnenie(...k).replace(' = 0', ''))} = ${esc(mnozhiteli(k[0], r))}</p>` : ''}<p>Вершина параболы y = ax² + bx + c в точке (${s(r.vershina[0])}; ${s(r.vershina[1])}), ветви смотрят ${k[0][0] > 0n ? 'вверх' : 'вниз'}.${r.vid === 'net' ? ' Она не пересекает ось x, поэтому корней и нет.' : ''}</p></details>` : ''}`;
}
for (const x of POLYA) x.addEventListener('input', () => { schitaem('diskriminant'); schitat(); });
$('dk-primery').addEventListener('click', (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (t) { t.split(' ').forEach((q, i) => { POLYA[i].value = q; }); schitaem('diskriminant'); schitat(); } });

zadachka($('dk-zadacha'), 'diskriminant', () => {
  const D = (n) => drob(BigInt(n)); const a = vybor([1, 1, 1, 2, 3]); const [p, q] = [sluch(-7, 7), sluch(-7, 7)]; const k = [D(a), D(-a * (p + q)), D(a * p * q)]; const { r, st } = resheniem(...k); const { korni } = r;
  const verno = (t) => { const v = t.replace(/x[₁₂12]?\s*=/gi, ' ').replace(/ и /g, ' ; ').split(/[;\s]+/).filter(Boolean).map(chislo); if (v.some((x) => !x)) return false; const u = [...v].sort(sravnit).filter((x, i, m) => !i || sravnit(x, m[i - 1])); return u.length === korni.length && u.every((x, i) => !sravnit(x, korni[i])); };
  return { vopros: `<p>Решите уравнение <b>${uravnenie(...k)}</b>.</p>`, verno, otvet: korni.map(tochno).join('; '), razbor: shagami(st.slice(1)) };
}, 'корни через точку с запятой');
schitat(); gotovo('diskriminant');
