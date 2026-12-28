// «Парабола»: разбор функции, формула по вершине и по трём точкам, чертёж, таблица точек, тренажёр.
import { html } from './engine/progressii.js';
import { poTochkam, poVershine, razbor, svgP, vvod, zadachaPb } from './engine/parabola.js';

if (typeof document !== 'undefined' && document.getElementById('pb')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'parabola'; const el = (id) => document.getElementById(`pb-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
  const pole = (id, n, pusto) => { const q = vvod(el(id).value); if (q === undefined && pusto) return [0, 1]; if (!q) throw new Error(`${n}: впишите число, например 2, −0,5 или 1/3.`); return q; };
  const REZH = { f: () => razbor(pole('a', 'Коэффициент a'), pole('b', 'Коэффициент b', true), pole('c', 'Число c', true)), v: () => poVershine(pole('m', 'x вершины'), pole('n', 'y вершины'), pole('x', 'x точки'), pole('y', 'y точки')), t: () => poTochkam([1, 2, 3].map((i) => [pole(`x${i}`, `x точки ${i}`), pole(`y${i}`, `y точки ${i}`)])) };
  const tabl = (R) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Таблица точек"><table class="sheets"><tbody>${['x', 'y'].map((n, i) => `<tr><td><b>${n}</b></td>${R.tochki.map((q) => `<td>${q[i]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  function schitay() {
    const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; try { const r = REZH[v](); el('out').innerHTML = `<p class="sk-formula">${html(r.zapis)}</p>${svgP(r)}<table class="sheets"><tbody>${r.svoystva.map(([n, t]) => `<tr><td><b>${html(n)}</b></td><td>${html(t)}</td></tr>`).join('')}</tbody></table>${shagi(r.shagi)}<p>Точки для графика:</p>${tabl(r)}`; } catch (x) { el('out').textContent = x.name === 'Error' ? x.message : 'Числа слишком большие. Возьмите поменьше.'; }
  }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaPb(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('pb');
}
