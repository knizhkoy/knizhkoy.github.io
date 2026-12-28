// «Союзы»: поиск союзов в предложении с разбором и тренажёр на пять видов заданий.
import { GRUPPY, nayti, peremeshat, razbor, slovo, TIPY, varianty, VID, zadachi } from './engine/soyuz.js';

const bezop = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); const zagl = (t) => t[0].toUpperCase() + t.slice(1);
export function otvetSoyuz(t) {
  const Q = slovo(t); if (Q.length) return Q.map((q) => `<p class="sk-formula">${zagl(q.w)} – ${VID[q.vid]} союз</p>${razbor(q).map((x) => `<p>${x}</p>`).join('')}<p>Например: ${q.prim}</p>`).join('');
  if (!String(t).trim()) return '<p>Впишите предложение или один союз.</p>'; const K = nayti(t); const S = K.filter((x) => x.w); if (!S.length) return '<p>Союзов не нашлось. Проверьте: «что бы», «то же», «так же» и «за то» раздельно – это не союзы.</p>';
  const U = [...new Map(S.map((x) => [x.w, x])).values()]; return `<p>${K.map((x) => (x.w ? `<mark>${bezop(x.t)}</mark>` : bezop(x.t))).join('')}</p><div class="sk-shirokaya"><table class="sheets pa-t"><thead><tr><th>Союз</th><th>Вид и разряд</th><th>Строение</th></tr></thead><tbody>${U.map((x) => `<tr><td>${x.w}</td><td>${[...new Set(x.q.map((q) => q.vid))].map((v) => `${VID[v]}: ${x.q.filter((q) => q.vid === v).map((q) => GRUPPY[q.gr].n.replace('союз следствия', 'следствия')).join(' или ')}`).join('; ')}</td><td>${x.q[0].str}</td></tr>`).join('')}</tbody></table></div>${U.filter((x) => x.hint).map((x) => `<p><b>${zagl(x.w)}.</b> ${x.hint}</p>`).join('')}`;
}
if (typeof document !== 'undefined' && document.getElementById('sz')) {
  const { gotovo, schitaem } = await import('./engine/zadachka.js'); const { trenazher } = await import('./engine/trenazher.js'); const el = (id) => document.getElementById(`sz-${id}`); const B = zadachi(); const nach = () => schitaem('soyuzy'); const pokaz = () => { el('out').innerHTML = otvetSoyuz(el('t').value); };
  el('t').addEventListener('input', () => { nach(); pokaz(); }); el('primery').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; nach(); el('t').value = b.dataset.t; pokaz(); });
  const zanovo = trenazher({ vzyat: () => peremeshat(B.filter((q) => !el('tip').value || q.tip === el('tip').value)).slice(0, 10), shag: ({ q, k }) => (k ? null : { pole: q.pole, vopros: q.vopros, v: varianty(q) }), karta: (q) => `${q.pole}<br><strong>Ответ: ${q.answer}.</strong> ${q.why}`, imya: (q) => `${q.pole} (${q.answer})`, nachali: nach });
  el('tip').addEventListener('change', () => { nach(); zanovo(); }); if (el('tip').options.length !== TIPY.length) throw new Error('виды заданий'); pokaz(); gotovo('sz');
}
