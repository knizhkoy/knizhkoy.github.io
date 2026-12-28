// «Преломление света»: угол преломления, показатель, полное отражение, скорость и длина волны, тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { gr, luch, okr, pokazatel, polnoe, SREDY, svgLuch, volna, zadachaPs } from './engine/prelom.js';

if (typeof document !== 'undefined' && document.getElementById('ps')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'prelomlenie-sveta'; const el = (id) => document.getElementById(`ps-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const chis = (id, n, nol) => { const q = vvod(el(id).value, nol); if (q === null) throw new Error(`${n}: впишите число, например 1,5.`); return q; }; const nado = (id, n, nol) => { const q = chis(id, n, nol); if (q === undefined) throw new Error(`${n}: впишите число.`); return q; };
  const sreda = (i) => { const k = chis(`n${i}`, `Показатель среды ${i}`); if (k !== undefined) { if (k < 1) throw new Error('Показатель преломления не бывает меньше 1.'); return [`n = ${okr(k)}`, k]; } return SREDY[Number(el(`s${i}`).value)]; };
  const REZH = {
    u: () => { const [A, n1] = sreda(1); const [B, n2] = sreda(2); const r = luch({ n1, n2, a: nado('a', 'Угол падения', true) }); return (r.b === null ? glav('Полное отражение') : glav(`β ${Math.abs(Math.round(r.b * 10) / 10 - r.b) < 1e-9 ? '=' : '≈'} ${gr(r.b)}`)) + svgLuch(r, A, B) + shagi(r.shagi); },
    n: () => { const r = pokazatel({ n1: sreda(1)[1], a: nado('a', 'Угол падения'), b: nado('b', 'Угол преломления') }); return glav(`n_{2} ≈ ${okr(Math.round(r.n * 1000) / 1000)}`) + shagi(r.shagi); },
    p: () => { const r = polnoe({ n1: sreda(1)[1], n2: sreda(2)[1] }); return glav(`α_{0} ≈ ${gr(r.p)}`) + shagi(r.shagi); },
    v: () => { const r = volna({ n: sreda(1)[1], dl: chis('dl', 'Длина волны') }); return glav(`v ≈ ${okr(r.v)} км/с`) + shagi(r.shagi); },
  };
  const VIDNO = { u: 'sr1 sr2 pa', n: 'sr1 pa pb', p: 'sr1 sr2', v: 'sr1 pl' };
  function schitay() { const v = el('tip').value; const V = VIDNO[v].split(' '); for (const k of ['sr1', 'sr2', 'pa', 'pb', 'pl']) el(`blok-${k}`).hidden = !V.includes(k); try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const id of ['n1', 'n2']) el(id).value = ''; for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaPs(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('ps');
}
