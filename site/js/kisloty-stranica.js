// «Кислоты»: паспорт кислоты, реакция с веществом; тренажёр.
import { pasport, reakciya, vid, zadacha } from './engine/kisloty.js';
import { html } from './engine/progressii.js';

const shagi = (A) => `<ol class="sk-shagi">${A.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
export function pasportHtml(t) {
  const q = pasport(t); return `<p class="sk-formula">${html(vid(q.k.f))}</p><p><b>${q.imya}.</b> ${html(q.fakt)}</p><dl class="at-sostav">${q.priznaki.slice(1).map(([a, b]) => `<div><dt>${a}</dt><dd>${html(b)}</dd></div>`).join('')}</dl><p>${q.indikator}</p>${q.reakcii.length ? `<p><b>Характерные реакции</b></p><dl class="io-tri">${q.reakcii.map(([a, b]) => `<div><dt>${a}</dt><dd>${html(b)}</dd></div>`).join('')}</dl>` : ''}`;
}
export function reakciyaHtml(a, b) {
  const r = reakciya(a, b); if (r.net) return `<p><b>Реакция не идёт.</b> ${html(r.net)}</p>`;
  return `<p class="sk-formula">${html(r.mol)}</p>${r.tekst.map((q) => `<p>${html(q)}</p>`).join('')}${r.kratkoe ? `<p>Сокращённое ионное уравнение: ${html(r.kratkoe)}</p>` : ''}`;
}
export const otvetHtml = (tip, a, b) => { try { return tip === 'r' ? reakciyaHtml(a, b) : pasportHtml(a); } catch (x) { return `<p>${html(x.message)}</p>`; } };

if (typeof document !== 'undefined' && document.getElementById('kisl')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'kisloty'; const el = (id) => document.getElementById(`ks-${id}`); const v = (id) => el(id).value;
  function schitay() { const t = v('tip'); el('b').closest('label').hidden = t !== 'r'; el('out').innerHTML = otvetHtml(t, v('a'), v('b')); }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [a, x] = b.dataset.t.split('|'); el('a').value = a; if (x) el('b').value = x; el('tip').value = x ? 'r' : 'p'; schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadacha(v('uroven')); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'название, формула, число, да или нет');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('kisl');
}
