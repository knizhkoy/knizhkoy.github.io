// Английский алфавит: азбука с голосом, запись алфавита, слово по буквам (spelling) и игра. Слова остаются на устройстве.
import { peremeshat } from './engine/alfavit.js';
import { ABC, VIDY, VIDY_ZAPISI, poBukvam } from './engine/angliyskiy.js';
import { azbuka, golos, igra, pohozhie, skopirovat, zapisAlfavita } from './azbuka-obshchee.js';

const frazy = Object.fromEntries([...document.querySelectorAll('.stihi-bukv [data-b]')].map((d) => [d.dataset.b, [...d.querySelectorAll('dd')].map((x) => x.textContent)]));

azbuka(ABC, (q, kartinka, sosedi) => {
  const [skor, perevod] = frazy[q.b] ?? [];
  return `<p class="para bv-${q.vid}">${q.b}${q.m}</p>
    <div><h3>${q.b} ${q.m}: [${q.imya}], «${q.rus}»</h3>
    <p>${q.n}-я по счёту, ${VIDY[q.vid]}. Основные звуки: ${q.zvuki}.</p>
    <p>${sosedi}</p></div>
    <div><ul class="kart-slova">${q.slova.map((s) => `<li>${kartinka(s.ru)}<b lang="en">${s.en}</b><small>[${s.tr}]</small><small>${s.ru}</small></li>`).join('')}</ul></div>
    <p class="stih">${skor ? `<span lang="en">${skor}</span><br>${perevod}` : ''}</p>
    <p class="stih">Распечатать: <a href="../../pdf/angliyskiy-alfavit/scene-${q.m}.pdf" download>картинка со словами на ${q.b}</a></p>`;
}, { yazyk: 'en-GB', skazat: (q) => `${q.b}. ${q.slova.map((s) => s.en).join('. ')}.`, klyuch: 'azbuka-en' });

zapisAlfavita(VIDY_ZAPISI);

/* ---------- Слово по буквам ---------- */
const form = document.getElementById('spell-form');
const view = document.getElementById('spell-view');
const buk = () => poBukvam(form.elements.slovo.value).slice(0, 40);
const chitat = () => buk().map((q) => q.rus).join(', ');
function pokazat() {
  const b = buk();
  view.innerHTML = b.length ? b.map((q) => `<span class="bv-${q.vid}"><b>${q.b}</b><i>[${q.imya}]</i><i>${q.rus}</i></span>`).join('') : 'Впишите слово английскими буквами';
}
form.addEventListener('input', pokazat);
form.addEventListener('submit', (e) => { e.preventDefault(); });
form.querySelector('[data-kopiya]').addEventListener('click', (e) => skopirovat(chitat(), e.currentTarget));
golos(form.querySelector('[data-golos]'), 'en-GB', () => buk().map((q) => q.b).join('. '));
pokazat();

igra(ABC, 'abc', { nazvaniya: () => peremeshat(ABC).slice(0, 10).map((q) => ({ t: `Какая буква называется «${q.rus}» [${q.imya}]?`, otvet: q.b, varianty: pohozhie(ABC, q.b) })) });
