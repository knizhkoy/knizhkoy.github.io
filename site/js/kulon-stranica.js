// «Закон Кулона»: сила и заряд, касание шариков, третий заряд, поле, электроны, тренажёр.
import { html } from './engine/progressii.js';
import { prochitat } from './engine/fizika.js';
import { elektrony, kasanie, kulon, pole, svgPara, svgTretiy, tretiy, zadachaKu } from './engine/kulon.js';

const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
export const otvetHtml = (r, ris = '') => `<p class="sk-formula">${html(r.zapis)}</p>${ris}${shagi(r.shagi)}`;
if (typeof document !== 'undefined' && document.getElementById('kulon')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'zakon-kulona'; const el = (id) => document.getElementById(`ku-${id}`);
  const IM = { q1: 'Первый заряд', q2: 'Второй заряд', r: 'Расстояние', F: 'Сила', ka: 'Первый заряд', kb: 'Второй заряд', ta: 'Первый заряд', tb: 'Второй заряд', tr: 'Расстояние', eq: 'Заряд', er: 'Расстояние', zq: 'Заряд', zN: 'Число электронов' };
  const chis = (id, minus) => { let x; try { x = prochitat(el(id).value).x; } catch { throw new Error(`${IM[id]}: впишите число, например ${minus ? '5 или −5' : '2,5'}.`); } if (!minus && x <= 0) throw new Error(`${IM[id]}: число должно быть больше нуля.`); return x; }; const par = (id, minus) => [chis(id, minus), el(`${id}-e`).value]; const eps = (id) => Number(el(id).value.replace(',', '.')); const pust = (id) => !el(id).value.trim();
  const REZH = {
    f: () => { const c = el('chto').value; for (const k of ['q1', 'q2', 'r', 'F']) el(`p-${k}`).hidden = k === c || (c === 'q' && k[0] === 'q'); const d = { eps: eps('eps') }; if (c !== 'q') d.q1 = par('q1', true); if (c === 'F' || c === 'r') d.q2 = par('q2', true); if (c !== 'r') d.r = par('r'); if (c !== 'F') d.F = par('F'); return otvetHtml(kulon(c, d), d.q2 ? svgPara(d.q1[0], d.q2[0]) : ''); },
    k: () => otvetHtml(kasanie(chis('ka', true), chis('kb', true), el('k-e').value)),
    t: () => { const a = chis('ta', true); const b = chis('tb', true); const r = tretiy(a, b, chis('tr'), 'см'); return otvetHtml(r, svgTretiy(a, b, { imya: r.gde === 'между' ? 'x' : 'd' })); },
    e: () => otvetHtml(pole({ q: par('eq', true), r: par('er'), eps: eps('eeps') })),
    z: () => otvetHtml(elektrony({ q: pust('zq') ? null : par('zq', true), N: pust('zN') ? null : chis('zN') })),
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay);
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaKu(el('uroven').value); return { vopros: `${q.ris ? svgPara(...q.ris) : ''}<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('kulon');
}
