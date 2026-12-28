// «Координатная плоскость»: построение по точкам, рисование щелчками, готовые рисунки, лист А4; тренажёр.
import { chasti, chetvert, okno, para, razobrat, risunok, vPervuyu, vseTochki, vText, zadacha } from './engine/koordinaty.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

const ALT = 'Координатная плоскость с построенными точками'; const shagi = (A) => `<ol class="sk-shagi">${A.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
export const svgPole = (r, O, o = {}) => { const h = +((100 * (O[3] - O[2])) / (O[1] - O[0])).toFixed(2); return `<svg class="kp-ris" viewBox="0 0 100 ${h}" role="img" aria-label="${o.alt ?? ALT}">${vSvg(chasti(r, O, o))}</svg>`; };
/** Карточка галереи: контур рисунка и все его координаты. */
export function kartochka(r) { const P = vseTochki(r); const [a, b, c, d] = [0, 1].flatMap((i) => [Math.min(...P.map((q) => q[i])) - 1, Math.max(...P.map((q) => q[i])) + 1]); const put = r.L.map((A) => `M${A.map(([x, y]) => `${x} ${-y}`).join('L')}`).join('') + r.T.map(([x, y]) => `M${x} ${-y}h.01`).join(''); return `<div class="kp-kart"><svg viewBox="${a} ${-d} ${b - a} ${d - c}" role="img" aria-label="${r.n} на координатной плоскости"><path d="${put}" fill="none" stroke="#b30062" stroke-width=".35" stroke-linejoin="round" stroke-linecap="round"/></svg><h3>${r.n}</h3><details><summary>Координаты</summary>${[...r.L.map((A) => A), ...(r.T.length ? [r.T] : [])].map((A, i) => `<p>${i < r.L.length ? `${i + 1}.` : 'Точки:'} ${A.map((q) => para(q).replace(' ', '\u00a0')).join(' ')}</p>`).join('')}</details><button type="button" class="btn" data-ris="${r.id}">Построить</button></div>`; }
/** Подпись под чертежом: сколько точек и где лежат первые. */
export function opis(r) { const P = vseTochki(r); const V = P.slice(0, 6); return `<p>Точек: ${P.length}, линий: ${r.L.length}.</p><ul>${V.map((q) => `<li>${html(para(q))} – ${chetvert(q).t}</li>`).join('')}</ul>${P.length > V.length ? '<p>Остальные точки читайте так же: сначала x, потом y.</p>' : ''}`; }

if (typeof document !== 'undefined' && document.getElementById('koord')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'koordinaty'; const el = (id) => document.getElementById(`kp-${id}`);
  let R = null; let O = null; let nazv = risunok(el('ris').value)?.n ?? 'Мой рисунок';
  function schitay() { try { R = razobrat(el('t').value); O = okno(R, 9); el('pole').innerHTML = svgPole(R, O, { linii: el('linii').checked, tochki: true }); el('out').innerHTML = opis(R); } catch (x) { R = null; if (!el('t').value.trim()) { O = [-10, 10, -10, 10]; el('pole').innerHTML = svgPole({ L: [], T: [] }, O); el('out').innerHTML = '<p>Щёлкайте по клеткам: точка встанет на ближайшее пересечение линий.</p>'; } else el('out').innerHTML = `<p>${html(x.message)}</p>`; } }
  el('t').addEventListener('input', () => { schitaem(IGRA); el('ris').value = ''; nazv = 'Мой рисунок'; schitay(); }); el('linii').addEventListener('change', schitay);
  const gotovyy = () => { const q = risunok(el('ris').value); if (!q) return; const r = el('perv').checked ? vPervuyu(q) : q; nazv = q.n; el('t').value = vText(r); schitay(); };
  el('ris').addEventListener('change', () => { schitaem(IGRA); gotovyy(); }); el('perv').addEventListener('change', gotovyy);
  document.getElementById('kp-galereya')?.addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.ris; if (!v) return; schitaem(IGRA); el('ris').value = v; gotovyy(); document.getElementById('raschet').scrollIntoView(); });
  el('pole').addEventListener('click', (e) => { const s = el('pole').querySelector('svg'); if (!s || !O) return; const b = s.getBoundingClientRect(); const x = Math.round(O[0] + ((e.clientX - b.left) / b.width) * (O[1] - O[0])); const y = Math.round(O[3] - ((e.clientY - b.top) / b.height) * (O[3] - O[2])); schitaem(IGRA); if (el('ris').value) { el('ris').value = ''; nazv = 'Мой рисунок'; } const t = el('t'); t.value = `${t.value}${!t.value || t.value.endsWith('\n') ? '' : ' '}${para([x, y])}`; schitay(); });
  el('knopki').addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.k; if (!k) return; const t = el('t'); schitaem(IGRA); if (k === 'n') t.value = `${t.value.trimEnd()}\n`; else if (k === 'u') t.value = t.value.trimEnd().replace(/\s*(?:точки:\s*)?\([^()]*\)$/, ''); else { t.value = ''; el('ris').value = ''; } nazv = 'Мой рисунок'; schitay(); });
  el('pdf').addEventListener('click', async (e) => {
    const b = e.currentTarget; if (!R) { el('stat').textContent = 'Сначала поставьте точки.'; return; } b.disabled = true; el('stat').textContent = 'Готовим лист…';
    try {
      const [{ listyPdf }, { shrift }, { savePdf }, { listRisunka }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js'), import('./engine/koordinaty-list.js')]);
      savePdf(await listyPdf([listRisunka(R, nazv, false), listRisunka(R, nazv, true)], await Promise.all([shrift('Regular'), shrift('Bold')]), nazv), 'risunok-po-koordinatam.pdf'); el('stat').textContent = 'Готово: лист с координатами и лист с ответом.';
    } catch (x) { el('stat').textContent = /много/.test(x.message) ? x.message : 'Не получилось собрать лист. Обновите страницу и попробуйте ещё раз.'; } finally { b.disabled = false; }
  });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadacha(el('uroven').value); return { vopros: `${q.tochka ? `<div class="kp-mal">${svgPole({ L: [], T: [] }, [-9, 9, -9, 9], { linii: false, bukvy: [['A', q.tochka]], alt: 'Точка A на координатной плоскости' })}</div>` : ''}<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'два числа, четверть или длина');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('koord');
}
