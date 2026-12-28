import { answer, exercises, topics, shuffle } from './engine/vremgl.js';
import { trenazher } from './engine/trenazher.js';

export function start(doc) {
  const get = id => doc.getElementById(id);
  const root = get('vremgl');
  if (!root || root.dataset.gotovo) return;
  const field = get('vg-word'), output = get('vg-answer'), select = get('vg-mode');
  let played = false;
  function nachali() {
    if (played) return;
    played = true;
    import('./stats.js').then(({goal}) => goal('play', { igra: 'vremgl' }));
  }
  const render = () => { output.innerHTML = answer(field.value); };
  field.addEventListener('input', () => { nachali(); render(); });
  root.addEventListener('click', e => {
    const word = e.target.closest('[data-word]')?.dataset.word;
    if (word) { field.value = word; nachali(); render(); }
  });
  render();
  const label = q => q.pole + ' – ' + q.v.find(v => v.verno).t;
  const reset = trenazher({
    nachali,
    vzyat() {
      const bank = exercises();
      const part = i => shuffle(bank.filter(q => q.topic === i));
      return select.value === 'all' ? shuffle(topics.flatMap((_,i) => part(i).slice(0,2))) : part(+select.value).slice(0,10);
    },
    shag: ({q,k}) => k ? null : {...q,pole:'<b>' + q.pole + '</b>'},
    karta: q => '<p><b>' + label(q) + '</b></p><p>' + q.why + '</p>',
    imya: label
  });
  select.addEventListener('change', () => { nachali(); reset(); });
  root.dataset.gotovo = '1';
}
if (typeof document !== 'undefined') start(document);
