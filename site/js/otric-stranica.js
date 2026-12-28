// «Отрицательные числа»: действие с объяснением и прямой, цепочка, сравнение, тренажёр.
import { cepochka, dejstvie, risOs, sravni, Z, zadachaOtr } from './engine/otric.js';
import { chislo, chislom } from './engine/schet.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('ot')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'otricatelnye-chisla'; const el = (id) => document.getElementById(`ot-${id}`); const POLYA = { d: ['a', 'op', 'b'], c: ['t'], s: ['t'] };
  const os = (a) => `<svg class="rt-ris ot-os" viewBox="0 ${a[2]?.skachok ? 0 : 13} 120 ${a[2]?.skachok ? 33 : 20}" role="img" aria-label="Числовая прямая" style="max-width:100%;width:100%">${vSvg(risOs(...a))}</svg>`; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const granicy = (A) => { const [m, n] = [Math.min(0, ...A), Math.max(0, ...A)]; const z = Math.max(1, Math.round((n - m) / 20)); return [Math.floor(m) - z, Math.ceil(n) + z]; }; const vmeru = (A) => A.every((x) => Math.abs(x) <= 1000);
  const REZH = {
    d: () => {
      const [a, b] = ['a', 'b'].map((k, i) => { const v = chislo(el(`d-${k}`).value); if (!v) throw new Error(`${i ? 'Второе' : 'Первое'} число: можно так: −8, 2,5 или −1/2.`); return v; }); const op = el('d-op').value; const r = dejstvie(a, op, b); const [x, y] = [chislom(a), chislom(r.v)];
      const ris = '+-'.includes(op) && b[0] && vmeru([x, y]) ? os([...granicy([x, y]), { tochki: [[x, '', '#1565c0']], skachok: [x, y, `${y > x ? '+' : '−'}${Z([b[0] < 0n ? -b[0] : b[0], b[1]])}`] }]) : ''; return `${glav(r.zapis)}${ris}${ris ? `<p>${y > x ? 'Идём вправо' : 'Идём влево'} от ${html(Z(a))} до ${html(Z(r.v))}.</p>` : ''}${shagi(r.shagi)}`;
    },
    c: () => { const r = cepochka(el('c-t').value); return `${glav(`${r.bez} = ${Z(r.v)}`)}${shagi(r.shagi)}`; },
    s: () => { const r = sravni(el('s-t').value); const X = r.S.map(chislom); return `${glav(r.stroka)}${vmeru(X) ? os([...granicy(X), { tochki: X.map((x) => [x, '', x < 0 ? '#1565c0' : '#d32f2f']) }]) : ''}<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Таблица"><table class="sheets pa-t"><thead><tr><th scope="col">Число</th><th scope="col">Модуль</th><th scope="col">Противоположное</th></tr></thead><tbody>${r.tabl.map((q) => `<tr>${q.map((v) => `<td>${html(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; },
  };
  function schitay() { const t = el('tip').value; for (const k of 'dcs') el(`b-${k}`).hidden = k !== t; try { el('out').innerHTML = REZH[t](); } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; } }
  for (const id of ['tip', 'd-a', 'd-op', 'd-b', 'c-t', 's-t']) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); el('tip').value = t; POLYA[t].forEach((k, i) => { el(`${t}-${k}`).value = q[i]; }); schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaOtr(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: `${q.ris ? os(q.ris) : ''}${shagi(q.razbor)}` }; }, 'число, знак или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('ot');
}
