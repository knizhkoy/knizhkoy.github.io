// «Сила Архимеда»: расчёт силы, плавание тел, опыт с динамометром и тренажёр.
import { html } from './engine/progressii.js';
import { okr, opyt, plavanie, sila, svgSosud, zadachaAr } from './engine/arhimed.js';
import { vvod } from './engine/nyuton.js';

if (typeof document !== 'undefined' && document.getElementById('ar')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'sila-arhimeda'; const el = (id) => document.getElementById(`ar-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { ro: 'Плотность жидкости', V: 'Объём', F: 'Сила', ch: 'Погружённая часть', rt: 'Плотность тела', rz: 'Плотность жидкости', Vp: 'Объём', P1: 'Вес в воздухе', P2: 'Вес в жидкости', ro2: 'Плотность жидкости' }; const ch = (id, nol) => { const v = vvod(el(id).value, nol); if (v === null) throw new Error(`${IM[id]}: впишите число${nol ? '' : ' больше нуля'}, например 2,5.`); return v; }; const par = (id) => { const v = ch(id); return v === undefined ? undefined : [v, el(`${id}-e`).value]; }; const g = () => Number(el('g').value);
  const REZH = {
    s: () => { const c = ch('ch') ?? 100; if (c > 100) throw new Error('Погружённая часть – не больше 100 %.'); const r = sila({ ro: ch('ro'), V: par('V'), F: par('F'), chast: c / 100, g: g() }); return glav({ F: `F_{А} = ${okr(r.F)} Н`, V: `V = ${okr(r.V)} м³ = ${okr(r.V * 1e6)} см³`, ro: `ρ = ${okr(r.ro)} кг/м³` }[r.chto]) + shagi(r.shagi); },
    p: () => { const r = plavanie({ rt: ch('rt'), rz: ch('rz'), V: par('Vp'), g: g() }); return glav(r.it === 'всплывёт' ? `Всплывёт, под поверхностью ${okr(Number((r.chast * 100).toFixed(1)))} %` : r.it === 'утонет' ? 'Утонет' : 'Плавает на любой глубине') + svgSosud(r) + shagi(r.shagi); },
    o: () => { const r = opyt({ P1: ch('P1'), P2: ch('P2', true), rz: ch('ro2') ?? 1000, g: g() }); return glav(`F_{А} = ${okr(r.F)} Н`) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`r-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  for (const [a, k] of [['sreda', 'ro'], ['telo', 'rt'], ['sreda2', 'rz']]) el(a).addEventListener('change', () => { if (el(a).value) el(k).value = el(a).value; if (k === 'ro' && el('V').value.trim() && el('F').value.trim()) el('F').value = ''; });
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaAr(el('uroven').value); return { vopros: `<p>${q.vopros}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('ar');
}
