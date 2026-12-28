import { najti, podskazka, stroki, tipy, seriya } from './engine/prilag.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { trenazher } from './engine/trenazher.js';

const el = id => document.getElementById(id);
const pole = el('pi-slovo');
const nachali = () => schitaem('prilag');
function pokazat() {
  const x = najti(pole.value);
  el('pi-otvet').hidden = !x;
  el('pi-hint').textContent = x ? '' : podskazka(pole.value);
  el('pi-spisok').value = x ? x.slovo : '';
  if (!x) return;
  el('pi-raz').textContent = x.slovo + ' – ' + x.raz;
  el('pi-fraza').textContent = 'Проверяем сочетание «' + x.fraza + '».';
  el('pi-shag1').textContent = x.shagi[0];
  el('pi-shag2').textContent = x.shagi[1];
  el('pi-krat').textContent = x.kr.length ? x.kr.join(', ') + '.' :
    x.slovo === 'большой' ? 'О размере говорят «велик, велика, велико, велики».' :
    x.slovo === 'маленький' ? 'Для размера используют формы слова «малый» – мал, мала, мало, малы.' :
    'В этом значении нет.';
  el('pi-tip').textContent = tipy[x.t];
  const a = stroki(x, el('pi-vid').value === 'da');
  el('pi-tab').querySelectorAll('tbody tr').forEach((tr,i) => {
    a[i].forEach((s,j) => { tr.cells[j+1].textContent = s; });
  });
}
function vvod() { nachali(); pokazat(); }
pole.addEventListener('input', vvod);
el('pi-spisok').addEventListener('change', e => { pole.value = e.target.value; vvod(); });
el('pi-vid').addEventListener('change', vvod);
el('pi-slova').addEventListener('click', e => {
  const b = e.target.closest('[data-t]');
  if (b) { pole.value = b.dataset.t; vvod(); }
});
pokazat();
trenazher({
  vzyat: seriya, shag: ({q,k}) => k ? null : q,
  karta: q => '<p>' + q.itog + '</p>', imya: q => q.x.fraza + ' – ' + q.x.raz, nachali
});
gotovo('prilag');
