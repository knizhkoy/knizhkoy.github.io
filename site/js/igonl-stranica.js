import { igr, otobrat, sluchaynaya } from './engine/igonl.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const polya = ['kto', 'min', 'vozrast'];
const filtr = () => ({ kto: $('ig9-kto').value, min: Number($('ig9-min').value), vozrast: Number($('ig9-vozrast').value) });
let proshlaya = '';
function pokazat() {
  const da = new Set(otobrat(filtr()).map((i) => i[0]));
  for (const a of document.querySelectorAll('#igonl [data-igra]')) a.hidden = !da.has(a.dataset.igra);
  for (const r of document.querySelectorAll('#igonl .ig9-razdel')) r.hidden = !r.querySelector('[data-igra]:not([hidden])');
  $('ig9-itog').textContent = da.size ? `Подходит: ${da.size} ${igr(da.size)}` : 'Таких игр пока нет. Выберите больше времени или другой возраст.';
  $('ig9-vybor').textContent = '';
  $('ig9-sluchay').disabled = !da.size;
}
for (const p of polya) $(`ig9-${p}`).addEventListener('change', pokazat);
$('ig9-sbros').addEventListener('click', () => { for (const p of polya) $(`ig9-${p}`).selectedIndex = 0; pokazat(); });
$('ig9-sluchay').addEventListener('click', () => {
  schitaem('igry-onlayn');
  const i = sluchaynaya(filtr(), proshlaya); if (!i) return; proshlaya = i[0];
  $('ig9-vybor').innerHTML = `Сыграйте в игру <a href="../${i[0]}/">${i[1]}</a>: ${i[2]}.`;
});
pokazat();
gotovo('igonl');
