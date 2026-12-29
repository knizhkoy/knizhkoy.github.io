// «Сила тока»: калькулятор по двум величинам, показания амперметра, тренажёр.
import { ampermetr, reshit, svgA, SVYAZI, zadachaTok } from './engine/tok.js';
import { html } from './engine/progressii.js';

export { ampermetr };
/** Примеры: подпись и значения полей; пустое поле – то, что ищем. */
export const PRIMERY = [['30 Кл за минуту', 'tip=z;I=;q=30;t=1 мин'], ['заряд за 5 минут', 'tip=z;I=200 мА;q=;t=5 мин'], ['220 В и 44 Ом', 'tip=o;I=;U=220;R=44'], ['чайник 2,2 кВт', 'tip=p;I=;P=2,2 кВт;U=220'], ['найти сопротивление', 'tip=o;I=0,5;U=12;R='], ['напряжение по работе', 'tip=n;U=;A=600;q=50']];
export const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
/** Ответ целиком; z(id) – значение поля. */
export function otvetHtml(tip, z) { const r = reshit(tip, Object.fromEntries(SVYAZI[tip].map((k) => [k, z(k)]))); return `<p class="sk-formula">${html(r.itog)}</p>${shagi(r.shagi)}`; }
export const izPrimera = (t) => { const o = Object.fromEntries(t.split(';').map((q) => q.split('='))); return [o.tip, (id) => o[id]]; };

if (typeof document !== 'undefined' && document.getElementById('tok')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'sila-toka'; const el = (id) => document.getElementById(`tk-${id}`); const pole = (tip, k) => el(`${tip}-${k}`);
  function schitay() { const v = el('tip').value; for (const k of Object.keys(SVYAZI)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = otvetHtml(v, (k) => pole(v, k).value); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [tip, z] = izPrimera(b.dataset.t); el('tip').value = tip; for (const k of SVYAZI[tip]) pole(tip, k).value = z(k); schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaTok(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.shkala ? svgA(q.shkala, q.delenie, 300) : ''}`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('tok');
}
