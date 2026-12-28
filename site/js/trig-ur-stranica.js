// «Тригонометрические уравнения»: простейшие с формулой и кругом, сводимые к ним, корни на отрезке, тренажёр.
import { chislo, krug, mnozhitel, naOtrezke, prostoe, slozhnoe, ugolPi, uglom, zadachaT } from './engine/trig-ur.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('trig-ur')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'trig-ur'; const el = (id) => document.getElementById(`tu-${id}`);
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const oshibka = (e) => `<p>${html(e.message)}</p>`;
  /** Точки одного оборота: длинную запись с аркусом заменяем градусами. */
  const tochki = (serii) => naOtrezke(serii, ugolPi([0, 1]), ugolPi([2, 1])).filter((q) => q.x < 2 * Math.PI - 1e-7).map((q) => ({ x: q.x, t: q.t.includes('arc') ? `≈${Math.round((q.x * 180) / Math.PI)}°` : q.t }));
  const ris = (serii, uroven, alt) => { const T = tochki(serii); return T.length > 8 ? '' : `<svg class="rt-ris tu-krug" viewBox="0 0 100 84" role="img" aria-label="${alt}">${vSvg(krug(T, { y: 42, uroven }))}</svg>`; };
  /** Корни на отрезке, если он задан. */
  const otrezok = (serii, id) => { const [a, b] = ['ot', 'do'].map((k) => el(`${id}-${k}`).value.trim()); if (!a && !b) return ''; if (!a || !b) return '<p>Чтобы выбрать корни, впишите оба конца отрезка.</p>'; const K = naOtrezke(serii, uglom(a), uglom(b)); return `<p>На отрезке [${html(a)}; ${html(b)}]: ${K.length ? `<b>${K.map((q) => html(q.t)).join(', ')}</b>` : 'корней нет'}.</p>`; };
  const itog = (t) => `<p class="sk-itogo ov-u"><b>${html(t)}</b></p>`;
  function prostye() {
    try {
      const f = el('f').value; const v = chislo(el('a').value); const r = prostoe(f, v, mnozhitel(el('k').value || '1'), uglom(el('b').value));
      if (r.net) { el('out').innerHTML = `<p>${html(r.ur)}</p>${itog('Корней нет')}${shagi(r.shagi)}`; return; }
      el('out').innerHTML = `<p>${html(r.ur)}</p>${itog(r.obsh)}${otrezok(r.serii, 'p')}${ris(prostoe(f, v).serii, { f, v: v.v }, `Числовой круг, на нём корни уравнения ${f} t = ${v.t}`)}${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = oshibka(e); }
  }
  for (const k of ['f', 'a', 'k', 'b', 'p-ot', 'p-do']) el(k).addEventListener('input', () => { schitaem(IGRA); prostye(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [f, a, k, s] = b.dataset.t.split(';'); el('f').value = f; el('a').value = a; el('k').value = k; el('b').value = s; prostye(); });
  // Сводимые к простейшим
  const nol = (id) => (el(id).value.trim() ? chislo(el(id).value).v : 0);
  function slozhnye() {
    try {
      const r = slozhnoe(el('vid').value, nol('sa'), nol('sb'), nol('sc')); const O = [...new Set(r.reshiya.filter((q) => !q.net).map((q) => q.obsh))];
      el('sout').innerHTML = `<p>${html(r.ur)}</p>${O.length ? O.map(itog).join('') : itog('Корней нет')}${O.length ? otrezok(r.serii, 's') + ris(r.serii, null, 'Числовой круг с корнями уравнения') : ''}${shagi(r.shagi)}`;
    } catch (e) { el('sout').innerHTML = oshibka(e); }
  }
  for (const k of ['vid', 'sa', 'sb', 'sc', 's-ot', 's-do']) el(k).addEventListener('input', () => { schitaem(IGRA); slozhnye(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaT(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число');
  el('uroven').addEventListener('change', () => novaya());
  prostye(); slozhnye(); gotovo(IGRA);
}
