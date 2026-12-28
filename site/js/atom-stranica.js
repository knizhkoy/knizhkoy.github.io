// «Строение атома»: модель и состав атома, изотопа и иона; тренажёр.
import { elektronov, modelSvg, neytronov, protonov, razbor, zadacha } from './engine/stroenie-atoma.js';
import { html } from './engine/progressii.js';

const shagi = (A) => `<ol class="sk-shagi">${A.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const dolya = (q) => (typeof q === 'number' ? `${String(q).replace('.', ',')} %` : q);
export const izotopyHtml = (d) => (d.izotopy ? `<p><b>Природные изотопы.</b> ${d.izotopy.map(([A, q, im]) => `${im ? `${im} ` : ''}${d.znak}-${A}: ${neytronov(A - d.z)}, ${dolya(q)}`).join('; ')}.</p>` : '');
/** Модель, состав и пояснение. */
export function atomHtml(t, a) {
  let d; try { d = razbor(t, a); } catch (x) { return `<p>${html(x.message)}</p>`; }
  const R = [['протоны', d.z], ['нейтроны', d.n], ['электроны', d.e], ['заряд ядра', `+${d.z}`], ['массовое число', d.A], ['электроны по слоям', d.S.join(', ') || '0']];
  return `<div class="at-ryad">${modelSvg(d)}<div><p class="sk-formula">${d.imya}, ${html(d.zapis)}</p><dl class="at-sostav">${R.map(([k, v], i) => `<div><dt>${i < 3 ? `<i class="at-${'pne'[i]}"></i>` : ''}${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>${shagi(d.shagi)}${izotopyHtml(d)}`;
}

if (typeof document !== 'undefined' && document.getElementById('atom')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'atom'; const id = (k) => document.getElementById(`at-${k}`); const schitay = () => { id('out').innerHTML = atomHtml(id('t').value, id('a').value); };
  id('polya').addEventListener('input', (e) => { if (e.target.id === 'at-t') id('a').value = ''; schitaem(IGRA); schitay(); });
  id('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); id('t').value = b.dataset.t; id('a').value = ''; schitay(); });
  const novaya = zadachka(id('quiz'), IGRA, () => { const q = zadacha(id('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или элемент');
  id('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('atom');
}
export { elektronov, protonov };
