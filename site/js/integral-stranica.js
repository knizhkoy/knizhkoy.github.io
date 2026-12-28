// «Первообразная и интеграл»: первообразная по шагам, интеграл в пределах, площадь с чертежом, тренажёр.
import { chertezh, cherez, opredel, pervoobr, ploshchad, zadachaInt } from './engine/integral.js';
import { html } from './engine/progressii.js';

if (typeof document !== 'undefined' && document.getElementById('nt')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'pervoobraznaya-i-integral'; const el = (id) => document.getElementById(`nt-${id}`); const POLYA = { p: ['f', 'x', 'y'], o: ['f', 'a', 'b'], s: ['f', 'g', 'a', 'b'] }; const zn = (k, i) => el(`${k}-${i}`).value.trim();
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`; const fun = (id) => { const t = zn(...id); if (!t) throw new Error('Впишите функцию, например 3x^2 - 4x + 5.'); return t; };
  const ris = (r) => { const c = chertezh(r, { x: 6, y: 6, w: 308, h: 188 }); const L = (q, w) => `<path d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}" stroke="#222" stroke-width="${w}" fill="none"/>`; return `<svg viewBox="0 0 320 200" role="img" aria-label="Чертёж фигуры" style="width:100%;max-width:520px;background:#fff"><path d="${c.zona}" fill="#ffe08a"/>${L(c.osX, 1)}${L(c.osY, 1)}<path d="${c.g}" fill="none" stroke="#c2185b" stroke-width="2"/><path d="${c.f}" fill="none" stroke="#1565c0" stroke-width="2.4"/></svg>`; };
  const REZH = {
    p: () => { const f = fun(['p', 'f']); const [x, y] = [zn('p', 'x'), zn('p', 'y')]; if (x || y) { const p = cherez(f, x, y); return `${glav(`f(x) = ${p.f}`)}${shagi(p.shagi)}${glav(`F(x) = ${p.polnaya}`)}`; } const p = pervoobr(f); return `${glav(`f(x) = ${p.f}`)}${shagi(p.shagi.slice(0, -1))}${glav(`F(x) = ${p.F} + C`)}`; },
    o: () => { const p = opredel(fun(['o', 'f']), zn('o', 'a'), zn('o', 'b')); return `${glav(`∫_{${p.a.t}}^{${p.b.t}} (${p.f}) dx`)}${shagi(p.shagi)}${glav(`Ответ: ${p.z.toch ? '' : '≈ '}${p.z.t}`)}${p.v < 0 ? '<p>Интеграл отрицательный: график большей частью лежит ниже оси x. Площадь считайте во вкладке «площадь».</p>' : ''}`; },
    s: () => { const r = ploshchad(fun(['s', 'f']), zn('s', 'g'), zn('s', 'a'), zn('s', 'b')); return `${glav(`y = ${r.f.f} и y = ${r.g.f}`)}${ris(r)}${shagi(r.shagi)}${glav(`S ${r.z.toch ? '=' : '≈'} ${r.z.t}`)}`; },
  };
  function schitay() { const t = el('tip').value; for (const k of 'pos') el(`b-${k}`).hidden = k !== t; try { el('out').innerHTML = REZH[t](); } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; } }
  for (const id of ['tip', ...Object.entries(POLYA).flatMap(([k, A]) => A.map((q) => `${k}-${q}`))]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); el('tip').value = t; POLYA[t].forEach((k, i) => { el(`${t}-${k}`).value = q[i] ?? ''; }); schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaInt(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или функция: x^3/3 + 2x');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('nt');
}
