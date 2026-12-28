// «Митоз» и «Мейоз»: просмотр фаз, подсчёт хромосом и ДНК, тренажёр. Какая страница – в data-vid.
import { chisla, FAZY, MEYOZ, MITOZ, risKl, vSvg, vvodN, zadachaKl } from './engine/kletka.js';

if (typeof document !== 'undefined' && document.getElementById('kl')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const vid = document.getElementById('kl').dataset.vid; const I = vid === 'mitoz' ? MITOZ : MEYOZ; const el = (id) => document.getElementById(`kl-${id}`); const ris = (id) => vSvg(risKl(id, { x: 50, y: 38, k: 1 }));
  let i = 0; function pokaz() { const f = FAZY[I[i]]; el('ris').innerHTML = ris(I[i]); el('imya').textContent = `${f.n}: ${f.nabor}`; el('chto').textContent = f.chto; el('kak').textContent = `Как узнать: ${f.uznat[0].toLowerCase()}${f.uznat.slice(1)}`; for (const [j, b] of [...el('fazy').children].entries()) { b.setAttribute('aria-pressed', String(j === i)); b.style.background = j === i ? '#ffd200' : ''; } }
  el('fazy').addEventListener('click', (e) => { const j = [...el('fazy').children].indexOf(e.target.closest('button')); if (j < 0) return; schitaem(vid); i = j; pokaz(); });
  el('dalshe').addEventListener('click', () => { schitaem(vid); i = (i + 1) % I.length; pokaz(); });
  function schitay() { const n = vvodN(el('n').value); el('out').innerHTML = n === null ? '<p>Впишите чётное число от 2: это набор 2n в клетке тела.</p>' : `<div class="sk-shirokaya"><table class="sheets pa-t"><thead><tr><th>Фаза</th><th>Набор</th><th>Хромосом</th><th>Молекул ДНК</th></tr></thead><tbody>${I.map((id) => { const c = chisla(n, id); return `<tr><td>${FAZY[id].n}, ${FAZY[id].gde}</td><td>${FAZY[id].nabor}</td><td>${c.h}</td><td>${c.d}</td></tr>`; }).join('')}</tbody></table></div>`; }
  el('n').addEventListener('input', () => { schitaem(vid); el('kto').value = ''; schitay(); }); el('kto').addEventListener('change', () => { if (!el('kto').value) return; schitaem(vid); el('n').value = el('kto').value.split(':')[1]; schitay(); });
  const novaya = zadachka(el('quiz'), vid, () => { const q = zadachaKl(vid, el('uroven').value); return { vopros: `<p>${q.vopros}</p>${q.ris ? ris(q.ris) : ''}`, verno: q.verno, otvet: q.otvet, razbor: q.razbor.map((t) => `<p>${t}</p>`).join('') }; }, 'слово, число или набор');
  el('uroven').addEventListener('change', () => novaya()); pokaz(); schitay(); gotovo('kl');
}
