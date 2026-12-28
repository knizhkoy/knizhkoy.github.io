// «Плотность веществ»: расчёт ρ, m, V, поиск по таблице и тренажёр.
import { chi, ED, naytiImya, naytiVeshch, plav, reshit, VSE, vvod, zadachaPl } from './engine/plotn.js';

if (typeof document !== 'undefined' && document.getElementById('pl')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'plotnost-veshchestv'; const el = (id) => document.getElementById(`pl-${id}`); const IMYA = { m: 'Масса', V: 'Объём', ro: 'Плотность' }; const POLYA = ['m', 'V', 'ro']; const e = (t) => String(t).replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${e(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${e(t)}</p>`;
  function schitay() {
    try {
      const d = {}; for (const k of POLYA) { const v = vvod(el(k).value); if (v === null) throw new Error(`${IMYA[k]}: впишите число больше нуля, например 2,7.`); if (v !== undefined) d[k] = [v, el(`${k}-e`).value]; }
      const r = reshit(d); const g = { m: () => `m = ${chi(r.m)} кг = ${chi(r.m * 1000)} г`, V: () => `V = ${chi(r.V)} м³ = ${chi(r.V * 1e6)} см³`, ro: () => `ρ = ${chi(r.ro)} кг/м³ = ${chi(r.ro / ED.ro['г/см³'])} г/см³` }[r.chto ?? 'ro'](); const v = naytiVeshch(r.ro);
      el('out').innerHTML = `${glav(g)}${shagi(r.shagi)}<p>${v.length ? `Близкая плотность: ${v.slice(0, 5).map(([n, q]) => `${n} (${chi(q)})`).join(', ')}.` : 'В школьной таблице веществ с такой плотностью нет.'}${v.length && v[0][2] !== 'твёрдое' ? '' : ` Сплошное тело в воде ${plav(r.ro, 1000)}.`}</p>`;
    } catch (x) { el('out').innerHTML = `<p>${e(x.message)}</p>`; }
  }
  for (const k of POLYA) for (const id of [k, `${k}-e`]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('vesh').addEventListener('change', () => { const v = VSE.find(([n]) => n === el('vesh').value); if (!v) return; schitaem(IGRA); el('ro').value = chi(v[1]).replace(/\s/g, ''); el('ro-e').value = 'кг/м³'; if (el('m').value.trim() && el('V').value.trim()) el('m').value = ''; schitay(); });
  el('primery').addEventListener('click', (x) => { const b = x.target.closest('button'); if (!b) return; schitaem(IGRA); const q = b.dataset.t.split(';'); POLYA.forEach((k, i) => { el(k).value = q[i * 2]; el(`${k}-e`).value = q[i * 2 + 1]; }); el('vesh').value = ''; schitay(); });
  const naiti = () => { const est = new Set(naytiImya(el('iskat').value).map(([n]) => n)); let n = 0; for (const tr of document.querySelectorAll('#plotnosti tbody tr')) { const da = est.has(tr.cells[0].textContent.trim()); tr.hidden = !da; n += da; } el('skolko').textContent = el('iskat').value.trim() ? (n ? `Найдено: ${n}` : 'Такого вещества в таблице нет.') : ''; };
  el('iskat').addEventListener('input', () => { schitaem(IGRA); naiti(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaPl(el('uroven').value); return { vopros: `<p>${e(q.vopros)}</p>`, verno: q.verno, otvet: e(q.otvet), razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('pl');
}
