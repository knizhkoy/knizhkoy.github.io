// «Массовая доля»: калькулятор раствора, смешивания и доли элемента, тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { deystvie, element, okr, pr2, rastvor, svgSotnya, zadachaMd } from './engine/dolya.js';

if (typeof document !== 'undefined' && document.getElementById('md')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'massovaya-dolya'; const el = (id) => document.getElementById(`md-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { v: 'Масса вещества', a: 'Масса воды', r: 'Масса раствора', w: 'Массовая доля', ro: 'Плотность', m1: 'Масса раствора', w1: 'Доля в растворе', m2: 'Масса', w2: 'Доля во втором растворе', wn: 'Нужная доля', me: 'Масса образца' };
  const chis = (id) => { const q = vvod(el(id).value.replace('%', '')); if (q === null) throw new Error(`${IM[id]}: впишите число больше нуля, например 2,5.`); return q; }; const par = (id) => { const q = chis(id); return q === undefined ? undefined : [q, el(`${id}-e`).value]; };
  const PODP = { smesh: 'Масса второго раствора, г', voda: 'Масса воды, г', sol: 'Масса вещества, г', upar: 'Выпарили воды, г' };
  const REZH = {
    r: () => { const w = chis('w'); const r = rastvor({ v: par('v'), a: par('a'), r: par('r'), w, ro: chis('ro') }); return glav(w === undefined ? `ω = ${pr2(r.w)}` : `Вещества ${okr(r.v)} г, воды ${okr(r.a)} г, раствора ${okr(r.r)} г`) + svgSotnya(r.w, 150) + shagi(r.shagi); },
    s: () => { const op = el('op').value; const r = deystvie({ op, m1: chis('m1'), w1: chis('w1'), m2: op === 'do' ? undefined : chis('m2'), w2: op === 'smesh' ? chis('w2') : undefined, w: op === 'do' ? chis('wn') : undefined }); return glav(op === 'do' ? `Добавить ${okr(r.x)} г ${r.chto}` : `ω = ${pr2(r.w)}`) + svgSotnya(r.w, 150) + shagi(r.shagi); },
    e: () => { const r = element(el('f').value, chis('me')); return glav(r.D.map((d) => `ω(${d.s}) = ${pr2(d.w)}`).join('; ')) + shagi(r.shagi); },
  };
  function schitay() {
    const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; el('p-ro').hidden = el('r-e').value !== 'мл'; const op = el('op').value; el('p-m2').hidden = op === 'do'; el('p-w2').hidden = op !== 'smesh'; el('p-wn').hidden = op !== 'do'; if (PODP[op]) el('p-m2').querySelector('label').firstChild.textContent = PODP[op];
    try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; }
  }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaMd(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('md');
}
