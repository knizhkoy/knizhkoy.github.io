// «Линейная функция»: свойства и график, формула по двум точкам, по точке и k, пересечение прямых, тренажёр.
import { html } from './engine/progressii.js';
import { lezhit, peresech, poDvum, poTochke, razbor, svgL, vvod, zadachaLin } from './engine/lin.js';

/** Примеры: подпись и значения полей. */
export const PRIMERY = [['y = 2x − 4', 'tip=f;k=2;b=-4'], ['убывает', 'tip=f;k=-1;b=3'], ['дробный k', 'tip=f;k=1/3;b=2'], ['две точки', 'tip=d;x1=1;y1=5;x2=3;y2=-1'], ['точка и k', 'tip=t;kt=2;xt=3;yt=1'], ['пересечение', 'tip=p;k1=2;b1=-1;k2=-1;b2=5'], ['лежит ли точка', 'tip=l;kl=3;bl=-2;xl=4;yl=10']];
const POLYA = { f: [['k', 'k'], ['b', 'b', 1]], d: [['x1', 'x первой точки'], ['y1', 'y первой точки'], ['x2', 'x второй точки'], ['y2', 'y второй точки']], t: [['kt', 'k'], ['xt', 'x точки'], ['yt', 'y точки']], p: [['k1', 'k первой прямой'], ['b1', 'b первой прямой', 1], ['k2', 'k второй прямой'], ['b2', 'b второй прямой', 1]], l: [['kl', 'k'], ['bl', 'b', 1], ['xl', 'x точки'], ['yl', 'y точки']] };
const FN = { f: razbor, d: poDvum, t: poTochke, p: peresech, l: lezhit };
export const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
const tabl = (R) => (R.tochki ? `<p>Точки для графика:</p><div class="sk-shirokaya" tabindex="0" role="region" aria-label="Таблица точек"><table class="sheets"><tbody>${['x', 'y'].map((n, i) => `<tr><td><b>${n}</b></td>${R.tochki.map((q) => `<td>${q[i]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '');
/** Ответ целиком; z(id) – текст поля. */
export function otvetHtml(v, z) {
  const Q = POLYA[v].map(([id, n, pusto]) => { const q = vvod(z(id)); if (q === undefined && pusto) return [0, 1]; if (!q) throw new Error(`${n}: впишите число, например 2, −0,5 или 1/3.`); return q; }); const r = FN[v](...Q);
  return `<p class="sk-formula">${html(r.zapis)}</p>${svgL(r)}<table class="sheets"><tbody>${r.svoystva.map(([n, t]) => `<tr><td><b>${html(n)}</b></td><td>${html(t)}</td></tr>`).join('')}</tbody></table>${shagi(r.shagi)}${tabl(r)}`;
}
export const izPrimera = (t) => { const o = Object.fromEntries(t.split(';').map((q) => q.split('='))); return [o.tip, (id) => o[id]]; };

if (typeof document !== 'undefined' && document.getElementById('lin')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'lineynaya-funkciya'; const el = (id) => document.getElementById(`lf-${id}`);
  function schitay() { const v = el('tip').value; for (const k of Object.keys(POLYA)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = otvetHtml(v, (id) => el(id).value); } catch (x) { el('out').textContent = x.name === 'Error' ? x.message : 'Числа слишком большие. Возьмите поменьше.'; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaLin(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('lin');
}
