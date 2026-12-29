// «Смежные и вертикальные углы»: четыре угла, условия, углы с x, чертёж, тренажёр.
import { chetyre, chislo, smezhnye, summaUglov, svgU, sX, zadachaUg } from './engine/ugly.js';
import { html } from './engine/progressii.js';

/** Примеры: подпись и значения полей. */
export const PRIMERY = [['угол 40°', 'tip=u;v=40'], ['прямой угол', 'tip=u;v=90'], ['больше на 30°', 'tip=s;usl=raznost;c=30'], ['больше в 5 раз', 'tip=s;usl=raz;c=5'], ['отношение 2 : 7', 'tip=s;usl=otn;c=2 : 7'], ['сумма двух 80°', 'tip=v;sk=2;sum=80'], ['смежные с x', 'tip=x;par=s;e1=2x + 10;e2=x + 20'], ['вертикальные с x', 'tip=x;par=v;e1=3x − 15;e2=x + 45']];
export const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
const FN = { u: (z) => { const v = chislo(z('v')); if (Number.isNaN(v)) throw new Error('Угол: впишите число больше нуля.'); return chetyre(v); }, s: (z) => smezhnye(z('usl'), z('c')), v: (z) => summaUglov(z('sk'), z('sum')), x: (z) => sX(z('par'), z('e1'), z('e2')) };
/** Ответ целиком; z(id) – значение поля. */
export function otvetHtml(tip, z) { const r = FN[tip](z); return `<p class="sk-formula">${html(r.itog)}</p>${svgU(r)}${shagi(r.shagi)}`; }
export const izPrimera = (t) => { const o = Object.fromEntries(t.split(';').map((q) => q.split('='))); return [o.tip, (id) => o[id]]; };

if (typeof document !== 'undefined' && document.getElementById('ugly')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'smezhnye-ugly'; const el = (id) => document.getElementById(`ug-${id}`);
  function schitay() { const v = el('tip').value; for (const k of Object.keys(FN)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = otvetHtml(v, (id) => el(id).value); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaUg(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.pod ? svgU({ phi: q.phi }, q.pod, 300) : ''}`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('ugly');
}
