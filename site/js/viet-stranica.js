// «Теорема Виета»: подбор корней с таблицей множителей, уравнение по корням, второй корень, тренажёр.
import { podobrat, poKornyu, sostavit, uravnenie, vyrazheniya, Z, zadachaViet } from './engine/viet.js';
import { chislo } from './engine/schet.js';
import { html } from './engine/progressii.js';

if (typeof document !== 'undefined' && document.getElementById('vt')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'teorema-vieta'; const el = (id) => document.getElementById(`vt-${id}`); const POLYA = { k: ['a', 'b', 'c'], s: ['x1', 'x2'], p: ['a', 'b', 'c', 'x1'] };
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const tabl = (R, shap, vid = -1) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Таблица"><table class="sheets pa-t"><thead><tr>${shap.map((q) => `<th scope="col">${q}</th>`).join('')}</tr></thead><tbody>${R.map((r, i) => `<tr>${r.map((q) => `<td>${i === vid ? `<b>${html(q)}</b>` : html(q)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const chis = (id, imya, pusto) => { const t = el(id).value.trim(); if (!t) { if (pusto === undefined) throw new Error(`Впишите ${imya}: целое число, 1,5 или 1/2.`); return pusto; } const v = chislo(t); if (!v) throw new Error(`${imya}: не понимаю «${t}». Можно так: 7, −3, 1,5 или 1/2.`); return v; };
  const vyr = (V) => (V.length ? `<h3>Выражения с корнями</h3>${tabl(V.map(([v, f, z]) => [v, f, Z(z)]), ['Выражение', 'Формула', 'Значение'])}` : '');
  const num = (x) => (x < 0n ? `−${-x}` : `${x}`);
  const REZH = {
    k: () => {
      const [a, b, c] = [chis('k-a', 'a', [1n, 1n]), chis('k-b', 'b', [0n, 1n]), chis('k-c', 'c', [0n, 1n])]; const r = podobrat(a, b, c); if (r.vid === 'ploho') return shagi(r.shagi); const ravn = r.nashli && Z(r.nashli[0]) === Z(r.nashli[1]);
      const otv = r.nashli ? (ravn ? `x = ${Z(r.nashli[0])}, один корень` : `x₁ = ${Z(r.nashli[0])}, x₂ = ${Z(r.nashli[1])}`) : r.vid === 'net' ? 'действительных корней нет' : `x₁ = ${r.korni[0]}, x₂ = ${r.korni[1]}`; const T = r.tabl; const okolo = T.length > 14 ? T.filter((q, i) => i === r.j || i < 13) : T;
      return `${glav(uravnenie(a, b, c))}${glav(otv)}${shagi(r.shagi)}${okolo.length ? `<h3>Какие пары проверили</h3>${tabl(okolo.map(([m, n, s]) => [`${num(m)} и ${num(n)}`, num(s)]), ['Множители', 'Сумма'], okolo.indexOf(T[r.j]))}` : ''}${vyr(r.vyr)}`;
    },
    s: () => { const r = sostavit(chis('s-x1', 'первый корень'), chis('s-x2', 'второй корень')); return `${glav(r.cel)}${shagi(r.shagi)}${vyr(vyrazheniya(r.S, r.P))}`; },
    p: () => { const r = poKornyu(chis('p-a', 'a', [1n, 1n]), chis('p-b', 'b', null), chis('p-c', 'c', null), chis('p-x1', 'известный корень')); return `${glav(`x₂ = ${Z(r.x2)}`)}${shagi(r.shagi)}`; },
  };
  function schitay() { const t = el('tip').value; for (const k of 'ksp') el(`b-${k}`).hidden = k !== t; try { el('out').innerHTML = REZH[t](); } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; } }
  for (const id of ['tip', ...Object.entries(POLYA).flatMap(([k, A]) => A.map((q) => `${k}-${q}`))]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); if (t !== '-') el('tip').value = t; const tip = el('tip').value; POLYA[tip].forEach((k, i) => { el(`${tip}-${k}`).value = q[i] ?? ''; }); schitay(); if (t === '-') el(`${tip}-${POLYA[tip][0]}`).focus(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaViet(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'числа через пробел или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('vt');
}
