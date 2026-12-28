// «Корни с чередованием»: разбор введённого слова, справка по корню, тренажёр.
import { gruppa, nabor, nayti, PRIZNAKI, slovo, spisok } from './engine/cheredovanie.js';
import { trenazher } from './engine/trenazher.js';

const b = (t) => `<b class="ch-b">${t}</b>`; const bez = (t) => t.replace(/[<>&]/g, '');
/** Слово из словаря с выделенной буквой. */
export const sBukvoy = (w) => { const q = slovo(w); return `${q.slovo.slice(0, q.i)}${b(q.bukva)}${q.slovo.slice(q.i + 1)}`; };
export const koren = (g) => g.para.join(' – ').toUpperCase();
const vyberi = (g, n) => { const A = spisok(g); const shag = Math.max(1, Math.floor(A.length / n)); return A.filter((_, i) => i % shag === 0).slice(0, n); };
/** Ответ на слово, слово с пропуском или фразу. */
export function slovoHtml(t) {
  const o = nayti(t); if (o.oshibka) return `<p>${o.oshibka}</p>`; if (o.ne) return `<p><b>Это не чередование.</b></p><p>${o.ne.replace(/^Здесь нет чередования\. /, '')}</p>`; if (o.net) return `<p>${o.net}</p>`;
  const g = o.g; const w = bez(o.slovo); const verno = o.bylo && o.bylo === o.bukva;
  return `<p class="sk-itogo"><span>${w.slice(0, o.i)}${b(o.bukva)}${w.slice(o.i + 1)}</span></p>${o.bylo ? `<p>${verno ? 'Написано верно.' : `Здесь нужна буква ${o.bukva.toUpperCase()}.`}</p>` : ''}<p>Корень с чередованием ${koren(g)}. ${o.pochemu}</p>${o.bukva === 'ё' ? '<p>Под ударением в этих корнях бывает Ё: тёр, жёг, берёшь.</p>' : ''}${o.zametka ? `<p>${o.zametka}</p>` : ''}<p><b>Правило.</b> ${g.pravilo}${g.iskl ? ` Исключения: ${g.iskl}.` : ''}</p><p>Ещё слова: ${vyberi(g, 5).map(sBukvoy).join(', ')}.</p>`;
}
/** Справка по одному корню. */
export function korenHtml(id) { const g = gruppa(id); return `<p class="sk-itogo">${koren(g)}</p><p>Выбор зависит ${PRIZNAKI[g.priznak]}. ${g.pravilo}</p>${g.udar ? `<p>Под ударением: ${g.udar.split(' ').map(sBukvoy).join(', ')}.</p>` : ''}<p>${spisok(g).map(sBukvoy).join(', ')}.</p>${g.iskl ? `<p>Исключения: ${g.iskl}.</p>` : ''}`; }

if (typeof document !== 'undefined' && document.getElementById('cher')) {
  const { gotovo, schitaem } = await import('./engine/zadachka.js'); const IGRA = 'cheredovanie'; const el = (id) => document.getElementById(`ch-${id}`);
  let nachato = false; const start = () => { if (!nachato) { nachato = true; schitaem(IGRA); } };
  function pokazat() { const k = el('tip').value === 'k'; el('t').closest('label').hidden = k; el('k').closest('label').hidden = !k; el('out').innerHTML = k ? korenHtml(el('k').value) : slovoHtml(el('t').value); }
  el('polya').addEventListener('input', () => { start(); pokazat(); });
  el('primery').addEventListener('click', (e) => { const q = e.target.closest('button'); if (!q) return; start(); el('tip').value = 's'; el('t').value = q.dataset.t; pokazat(); });
  const snova = trenazher({ vzyat: () => nabor(el('uroven').value, 10), shag: ({ q, k }) => (k ? null : { pole: `<p class="mt-usl">${q.fraza.replace('_', '..')}</p>`, vopros: q.v.length === 2 && q.v[0].length > 2 ? 'Как проверить букву?' : 'Какая буква пропущена?', v: q.v.map((t, i) => ({ t, verno: i === q.n, h: q.pochemu })) }), karta: (q) => `<strong>${q.gotovo}</strong><p>${q.pochemu}</p>`, imya: (q) => q.gotovo, nachali: start });
  el('uroven').addEventListener('change', () => { start(); snova(); }); pokazat(); gotovo('cher');
}
