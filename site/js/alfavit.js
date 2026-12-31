// Русский алфавит: азбука на экране, запись алфавита, слова по порядку, шифр номерами и игра на время. Слова остаются на устройстве.
import { ALFAVIT, LATINICA, VIDY, VIDY_ZAPISI, izNomerov, naBukvu, poAlfavitu, slovaIz, vNomera } from './engine/alfavit.js';
import { azbuka, igra, skopirovat, zapisAlfavita } from './azbuka-obshchee.js';

const $ = (id) => document.getElementById(id);
const stihi = Object.fromEntries([...document.querySelectorAll('.stihi-bukv [data-b]')].map((d) => [d.dataset.b, [...d.querySelectorAll('dd')].map((x) => x.innerHTML)]));

azbuka(ALFAVIT, (q, kartinka, sosedi) => {
  const [stih, skor] = stihi[q.b] ?? [];
  const f = LATINICA[q.b];
  return `<p class="para bv-${q.vid}">${q.b}${q.m}</p>
    <div><h3>Буква ${q.b}: «${q.imya}»</h3>
    <p>${q.n}-я по счёту, ${VIDY[q.vid]}. ${q.vid === 'z' ? 'Своего звука нет' : `Основные звуки: ${q.zvuki}`}.</p>
    <p>${sosedi}</p></div>
    <div><p>${naBukvu(q) ? 'Слова на эту букву:' : 'Буква внутри слов:'}</p><ul class="kart-slova">${q.slova.map((s) => `<li>${kartinka(s)}${s}</li>`).join('')}</ul></div>
    <p class="stih">${stih ? `${stih}<br><span>${skor}</span>` : ''}</p>
    <p class="stih">Распечатать: <a href="../../pdf/alfavit/scena-${f}.pdf" download>картинка «Найди»</a>, <a href="../../pdf/raskraski-bukvy/bukva-${f}.pdf" download>раскраска</a>, <a href="../../pdf/propisi-bukvy/propis-bukva-${f}.pdf" download>пропись</a></p>`;
}, { yazyk: 'ru-RU', skazat: (q) => `${q.imya}. ${q.slova.join(', ')}.`, klyuch: 'azbuka' });

zapisAlfavita(VIDY_ZAPISI);

/* ---------- Слова по алфавиту ---------- */
const slova = $('slova-form');
let gotovo = [];
function rasstavit() {
  const el = slova.elements;
  gotovo = poAlfavitu(slovaIz(el.slova.value));
  if (el.povtory.checked) gotovo = gotovo.filter((s, i) => !i || s.toLowerCase() !== gotovo[i - 1].toLowerCase());
  $('slova-view').value = gotovo.map((s, i) => (el.nomera.checked ? `${i + 1}. ${s}` : s)).join('\n');
  $('slova-schet').textContent = gotovo.length ? `Слов: ${gotovo.length}` : 'Впишите слова слева';
}
slova.addEventListener('input', rasstavit);
slova.addEventListener('submit', (e) => { e.preventDefault(); });
slova.querySelector('[data-kopiya]').addEventListener('click', (e) => skopirovat($('slova-view').value, e.currentTarget));
slova.querySelector('[data-zapyataya]').addEventListener('click', (e) => skopirovat(gotovo.join(', '), e.currentTarget));
rasstavit();

/* ---------- Шифр ---------- */
const shifr = $('shifr-form');
const { tekst, chisla } = shifr.elements;
tekst.addEventListener('input', () => { chisla.value = vNomera(tekst.value); });
chisla.addEventListener('input', () => { tekst.value = izNomerov(chisla.value); });
shifr.addEventListener('submit', (e) => { e.preventDefault(); });
shifr.querySelector('[data-kopiya]').addEventListener('click', (e) => skopirovat(chisla.value, e.currentTarget));

igra(ALFAVIT, 'alfavit');
