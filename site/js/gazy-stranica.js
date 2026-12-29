// «Газовые законы»: изопроцессы, объединённый закон, уравнение Менделеева – Клапейрона, тренажёр.
import { prochitat } from './engine/fizika.js';
import { html } from './engine/progressii.js';
import { mendeleev, sostoyanie, svgOdin, svgTri, zadachaGz } from './engine/gazy.js';

const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const verh = (r) => `<p class="sk-formula">${html(r.zapis)}</p>`;
/** Наборы для примеров: режим, поля, единицы. */
export const PRIMERY = [['шприц сжали', 'T', { p1: '100', V1: '6', V2: '2' }, {}], ['шарик на морозе', 'p', { V1: '6', T1: '27', T2: '-23' }, {}], ['шина в дороге', 'V', { p1: '250', T1: '7', T2: '35' }, {}], ['сжали и нагрели', 'o', { p1: '100', V1: '6', T1: '27', V2: '2', T2: '127' }, {}], ['баллон с кислородом', 'm', { mp: '15', mV: '40', mM: '32', mT: '27' }, { ep: 'МПа', em: 'кг' }], ['1 моль газа', 'n', { mV: '22,4', nu: '1', mT: '0' }, {}]];
export const sostHtml = (proc, d, ed) => { const r = sostoyanie(proc, d, ed); return `${verh(r)}${shagi(r.shagi)}${proc === 'o' ? '' : svgTri(proc)}`; };
export const mendHtml = (d, ed) => { const r = mendeleev(d, ed); return `${verh(r)}${shagi(r.shagi)}`; };
if (typeof document !== 'undefined' && document.getElementById('gazy')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'gazovye-zakony'; const el = (id) => document.getElementById(`gz-${id}`);
  const POLYA = { T: ['p1', 'V1', 'p2', 'V2'], p: ['V1', 'T1', 'V2', 'T2'], V: ['p1', 'T1', 'p2', 'T2'], o: ['p1', 'V1', 'T1', 'p2', 'V2', 'T2'], m: ['mp', 'mV', 'mm', 'mM', 'mT'], n: ['mp', 'mV', 'nu', 'mT'] }; const VSE = [...new Set(Object.values(POLYA).flat())]; const EDIN = { ep: ['T', 'V', 'o', 'm', 'n'], ev: ['T', 'p', 'o', 'm', 'n'], et: ['p', 'V', 'o', 'm', 'n'], em: ['m'] };
  const znach = (id) => { const s = el(id).value.trim(); return s ? prochitat(s).x : null; };
  function vid() { const v = el('tip').value; for (const q of VSE) el(q).closest('label').hidden = !POLYA[v].includes(q); for (const [q, r] of Object.entries(EDIN)) el(q).closest('label').hidden = !r.includes(v); }
  function schitay() { const v = el('tip').value; vid(); try { const d = Object.fromEntries(POLYA[v].map((q) => [q.replace(/^m(?=[pVmMT])/, ''), znach(q)])); const ed = Object.fromEntries(Object.keys(EDIN).map((q) => [q, el(q).value])); el('out').innerHTML = v === 'm' || v === 'n' ? mendHtml(d, ed) : sostHtml(v, d, ed); } catch (x) { el('out').textContent = x.message; } }
  const primer = ([, t, d, e]) => { el('tip').value = t; for (const q of VSE) el(q).value = d[q] ?? ''; el('ep').value = e.ep ?? 'кПа'; el('ev').value = 'л'; el('et').value = '°C'; el('em').value = e.em ?? 'г'; schitay(); };
  el('tip').addEventListener('change', () => { schitaem(IGRA); primer(PRIMERY.find((q) => q[1] === el('tip').value)); }); el('polya').addEventListener('input', (e) => { if (e.target === el('tip')) return; schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { schitaem(IGRA); primer(PRIMERY[Number(b.dataset.n)]); } });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaGz(el('uroven').value); return { vopros: `${q.graf ? svgOdin(q.graf[0], q.graf[1], { nazad: q.graf[2] }) : ''}<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('gazy');
}
