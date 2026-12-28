// «Ионные уравнения»: три уравнения по двум веществам, диссоциация, обратная задача; тренажёр.
import { dissociaciya, OBRATNYE, poKratkomu, prosto, razobrat, vid, zadachaI } from './engine/ionnye.js';
import { html } from './engine/progressii.js';

const itog = (t) => `<p class="sk-formula">${html(t)}</p>`; const shagi = (A) => `<ol class="sk-shagi">${A.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const bolshaya = (t) => t[0].toUpperCase() + t.slice(1);
/** Три уравнения с пояснением. */
export function razborHtml(t) {
  const r = razobrat(t); if (r.net) return `<p><b>Реакция в растворе не идёт.</b> ${html(r.net)}</p>`; const ryad = [['Молекулярное', r.mol], ['Полное ионное', r.polnoe], ...(r.est ? [['Сокращённое ионное', r.kratkoe]] : [])];
  return `<dl class="io-tri">${ryad.map(([a, b]) => `<div><dt>${a}</dt><dd>${html(b)}</dd></div>`).join('')}</dl>${r.est ? '' : '<p>Слева и справа одни и те же ионы. Реакция в растворе не идёт.</p>'}${r.chto ? `<p>${html(bolshaya(r.chto))}.</p>` : ''}${r.prim.map((q) => `<p>${html(q)}</p>`).join('')}${shagi(r.shagi.slice(1).filter((q) => !/^(Полное ионное|Сокращённое ионное|Слева и справа одни)/.test(q)))}`;
}
export function dissHtml(t) { const d = dissociaciya(t); return d.net ? `<p>${html(d.tekst)}</p>` : `${itog(d.uravnenie)}<p>${html(d.tekst)} Всего ионов: ${d.vsego}.</p>`; }
export const KRATKIE = OBRATNYE.map(([a, b]) => razobrat(`${a} + ${b}`).kratkoe);
export function obratnoHtml(n) { const k = KRATKIE[n]; const A = poKratkomu(k).slice(0, 8); return `${itog(k)}<p>Такое сокращённое уравнение получается, например, из этих реакций:</p><ul class="io-spisok">${A.map((q) => `<li>${html(q.T.mol)}</li>`).join('')}</ul><p>Вместо одних растворимых солей, кислот или щелочей можно взять другие с теми же ионами.</p>`; }

if (typeof document !== 'undefined' && document.getElementById('ion')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'ionnye'; const el = (id) => document.getElementById(`ion-${id}`); const v = (id) => el(id).value;
  const VID = { p: () => razborHtml(v('t')), d: () => dissHtml(v('v')), o: () => obratnoHtml(Number(v('k'))) }; const POLYA = { p: 't', d: 'v', o: 'k' };
  function schitay() { const t = v('tip'); for (const k of ['t', 'v', 'k']) el(k).closest('label').hidden = POLYA[t] !== k; try { el('out').innerHTML = VID[t](); } catch (x) { el('out').innerHTML = `<p>${html(x.message)}</p>`; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split('|')) { const n = q.indexOf(':'); el(q.slice(0, n)).value = q.slice(n + 1); } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaI(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число, формула, да или нет');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('ion');
}
export { prosto, vid };
