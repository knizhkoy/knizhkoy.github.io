// «Углы треугольника»: калькулятор углов с чертежом, тренажёр.
import { reshitU, svgTr, zadachaTr } from './engine/treugly.js';
import { html } from './engine/progressii.js';

/** Примеры: подпись и значения полей. */
export const PRIMERY = [['50° и 60°', 'tip=d;a=50;b=60'], ['прямоугольный, 35°', 'tip=p;pa=35'], ['равнобедренный, вершина 40°', 'tip=r;rk=v;ru=40'], ['внешний угол 120°', 'tip=v;vn=120;va=70'], ['отношение 2 : 3 : 4', 'tip=o;ot=2 : 3 : 4'], ['углы с x', 'tip=x;x1=x;x2=2x;x3=x + 20'], ['стороны 3, 4, 5', 'tip=s;sa=3;sb=4;sc=5']];
export const TIPY = ['d', 'p', 'r', 'v', 'o', 'x', 's'];
export const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
/** Ответ целиком; z(id) – значение поля. */
export function otvetHtml(tip, z) { const r = reshitU(tip, z); return `<p class="sk-formula">${html(r.itog)}</p>${svgTr(r.U, undefined, r.vn ? { vn: `${r.vn}°`.replace('.', ',') } : {})}<p>Треугольник ${r.vid}.</p>${shagi(r.shagi)}`; }
export const izPrimera = (t) => { const o = Object.fromEntries(t.split(';').map((q) => q.split('='))); return [o.tip, (id) => o[id]]; };

if (typeof document !== 'undefined' && document.getElementById('treugly')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'ugly-treugolnika'; const el = (id) => document.getElementById(`tu-${id}`);
  function schitay() { const v = el('tip').value; for (const k of TIPY) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = otvetHtml(v, (id) => el(id).value); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaTr(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.U ? svgTr(q.U, q.pod, q.vn ? { vn: q.vn } : {}, 300) : ''}`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('treugly');
}
