// «Количество вещества»: калькулятор молей и растворов, расчёт по уравнению, тренажёр.
import { prochitat } from './engine/fizika.js';
import { html } from './engine/progressii.js';
import { dolya, kolvo, konc, perevod, poUravneniyu, smes, zadachaMol } from './engine/mol.js';

const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
/** Режимы: какие поля нужны и что посчитать. */
export const REZHIMY = {
  k: [['f', 'm', 'n', 'V', 'N'], (d) => kolvo(d.f, d)], w: [['mv', 'mr', 'w'], (d) => dolya(d)], c: [['f', 'm', 'Vr', 'c', 'ev'], (d) => konc(d.f, { m: d.m, V: d.Vr, c: d.c }, { ev: d.ev })],
  p: [['f', 'w', 'ro', 'c'], (d) => perevod(d.f, d)], s: [['m1', 'w1', 'm2', 'w2'], (d) => smes(d)], u: [['f1', 'um', 'uk', 'f2', 'uk2'], (d) => poUravneniyu({ f1: d.f1, m1: d.um, k1: d.uk, f2: d.f2, k2: d.uk2 })],
};
export const PRIMERY = [['36 г воды', 'k', { f: 'H2O', m: '36' }], ['44,8 л кислорода', 'k', { f: 'O2', V: '44,8' }], ['сахар в чае', 'w', { mv: '10', mr: '200' }], ['раствор соды', 'c', { f: 'NaHCO3', Vr: '200', c: '0,5', ev: 'мл' }], ['столовый уксус', 'p', { f: 'CH3COOH', w: '9', ro: '1,012' }], ['долили воды', 's', { m1: '100', w1: '20', m2: '300', w2: '0' }], ['сгорел магний', 'u', { f1: 'Mg', um: '4,8', uk: '2', f2: 'MgO', uk2: '2' }]];
export const TEKST = ['f', 'f1', 'f2', 'ev']; export const chisla = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, TEKST.includes(k) ? v : v === '' || v === undefined ? null : prochitat(v).x]));
export const otvetHtml = (tip, d) => { const r = REZHIMY[tip][1](d); return `<p class="sk-formula">${html(r.zapis)}</p>${shagi(r.shagi)}`; };
if (typeof document !== 'undefined' && document.getElementById('mol')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'kolichestvo-veshchestva'; const el = (id) => document.getElementById(`kv-${id}`); const VSE = [...new Set(Object.values(REZHIMY).flatMap(([p]) => p))];
  const vid = () => { for (const q of VSE) el(q).closest('label').hidden = !REZHIMY[el('tip').value][0].includes(q); };
  function schitay() { vid(); const t = el('tip').value; try { el('out').innerHTML = otvetHtml(t, chisla(Object.fromEntries(REZHIMY[t][0].map((q) => [q, el(q).value.trim()])))); } catch (x) { el('out').textContent = x.message; } }
  const primer = ([, t, d]) => { el('tip').value = t; for (const q of VSE) el(q).value = d[q] ?? (q === 'ev' ? 'л' : ''); schitay(); };
  el('tip').addEventListener('change', () => { schitaem(IGRA); primer(PRIMERY.find((q) => q[1] === el('tip').value)); }); el('polya').addEventListener('input', (e) => { if (e.target === el('tip')) return; schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { schitaem(IGRA); primer(PRIMERY[Number(b.dataset.n)]); } });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaMol(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('mol');
}
