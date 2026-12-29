// «Тире между подлежащим и сказуемым»: помощник по трём вопросам и тренажёр.
import { pomoshch, zadachaTire } from './engine/tire.js';
import { esc } from './engine/schet.js';

/** Примеры: подпись и ответы на три вопроса. */
export const PRIMERY = [['Байкал … озеро', 's;s;'], ['Дважды два … четыре', 'n;n;'], ['Моя мечта … летать', 's;i;'], ['Спорт … это здоровье', 's;s;e'], ['Сердце … не камень', 's;s;ne'], ['Он … врач', 'm;s;'], ['Ночь … тихая', 's;p;'], ['Брат тоже … врач', 's;s;v']];
/** Ответ помощника. */
export function otvetHtml(pod, skaz, mezhdu) { const r = pomoshch(pod, skaz, mezhdu); return `<p class="sk-formula">${r.da ? 'Тире ставится' : 'Тире не ставится'}</p><p>${esc(r.pochemu)}</p><ul>${r.primery.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`; }

if (typeof document !== 'undefined' && document.getElementById('tire')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'tire'; const el = (id) => document.getElementById(`ti-${id}`); const POLYA = ['pod', 'skaz', 'mezhdu'];
  const schitay = () => { el('out').innerHTML = otvetHtml(...POLYA.map((k) => el(k).value)); };
  el('polya').addEventListener('change', () => { schitaem(IGRA); schitay(); }); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); b.dataset.t.split(';').forEach((z, i) => { el(POLYA[i]).value = z; }); schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaTire(el('uroven').value); return { vopros: `<p>${esc(q.vopros)}</p>${q.spisok ? `<ol>${q.spisok.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}`, verno: q.verno, otvet: q.otvet, razbor: `<ul>${q.razbor.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` }; }, 'да, нет или номер');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('tire');
}
