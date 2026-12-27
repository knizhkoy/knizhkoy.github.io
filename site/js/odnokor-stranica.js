import { poisk, koren, RECH, zadaniya, peremeshat, TIPY } from './engine/odnokor.js';
import { trenazher } from './engine/trenazher.js';

const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const perechen = a => a.map(esc).join(', ');

// У словаря нет полного разбора. Из школьных знаков нужен только .mz .ko.
export function duga(s, g) {
  const m = koren(s, g);
  if (!m) return esc(s);
  const n = m.i + m.k.length;
  return `<span class="mz">${esc(s.slice(0, m.i))}<b class="ko">${esc(s.slice(m.i, n))}</b>${esc(s.slice(n))}</span>`;
}

function semya({ g, slovo, tochno }, i, mnogo) {
  const korni = g.korni.map(x => `-${x}-`);
  const kak = tochno ? '' : `<p class="hint">Возможно, это форма слова «${esc(slovo)}». Проверьте по смыслу.</p>`;
  const gruppy = Object.entries(RECH).map(([k, imya]) => {
    const a = g.chasti[k];
    if (!a?.length) return '';
    return `<dt>${imya}</dt><dd>${a.map(s => duga(s, g)).join(' ')}</dd>`;
  }).join('');
  const preduprezhdenie = g.chuzhie.length
    ? `<p><b>Осторожно: похожи, но не родственники</b><br>${perechen(g.chuzhie)}.</p>` : '';
  const nazvanie = korni.length === 1 ? 'Корень' : 'Чередование в корне';
  const tekst = g.tekst ? `<p>${esc(g.tekst.replace(/([^.!?])$/, '$1.'))}</p>` : '';
  return `<section class="sostav-otvet">
    ${kak}<p class="od-koren"><b>${mnogo ? (i + 1) + '. ' : ''}${nazvanie} ${korni.map(esc).join(' / ')}</b></p>
    ${mnogo ? tekst : ''}<dl>${gruppy}</dl>${preduprezhdenie}${mnogo ? '' : tekst}
  </section>`;
}

export function otvet(s) {
  if (!s.trim()) return '<p class="hint">Напишите одно слово или выберите его под полем.</p>';
  const a = poisk(s);
  if (!a.length) return `<div class="sostav-otvet">
    <p><b>Слово не найдено в словаре.</b> Проверьте написание или введите начальную форму.</p>
    <b>Как подобрать однокоренные слова самому</b>
    <ol>
      <li>Объясните значение слова. Например, тигр – это большой полосатый зверь.</li>
      <li>Подберите название маленького предмета или детёныша. У тигра это тигрёнок.</li>
      <li>Подберите признак. Спросите «какой?» или «чей?». Хвост тигра – тигриный.</li>
      <li>Сравните смысл и буквы. В словах «тигр», «тигрёнок», «тигриный» есть корень -тигр-.</li>
    </ol></div>`;
  return (a.length > 1 ? '<p><b>Подходит несколько гнёзд.</b> Выберите нужное по смыслу.</p>' : '')
    + a.map((r, i) => semya(r, i, a.length > 1)).join('');
}

const podskazki = {
  lishnee: 'Объясни три слова через одно общее слово. Какое осталось?',
  vybor: 'Проверь и корень, и смысл. У родственника должно быть своё значение.',
  forma: 'Попробуй изменить число или падеж первого слова. Получится второе?'
};
function shag({ q, k }) {
  if (k) return null;
  const pole = q.tip === 'lishnee' ? TIPY.lishnee : q.pole;
  const vopros = q.tip === 'lishnee' ? 'Выбери слово, которое не родственно остальным трём.'
    : q.tip === 'vybor' ? 'Выбери однокоренное слово.' : 'Второе слово – форма первого или однокоренное слово?';
  return { pole: `<b>${esc(pole)}</b>`, vopros,
    v: peremeshat(q.varianty).map(x => ({ t: esc(x), verno: x === q.otvet, h: podskazki[q.tip] })) };
}
function karta(q) {
  const slova = q.tip === 'lishnee' ? q.varianty.filter(x => x !== q.otvet)
    : q.tip === 'vybor' ? [q.pole, q.otvet] : q.pole.split(' – ');
  return `<p><b>${esc(q.otvet)}</b></p><p class="od-razbor">${slova.map(x => duga(x, q.g)).join(' ')}</p><p>${esc(q.pochemu)}</p>`;
}

// В смешанной серии типы чередуются, одно и то же гнездо по возможности встречается один раз.
export function seriya(bank, tip, n) {
  const vidy = tip === 'vse' ? peremeshat(Object.keys(TIPY)) : [tip];
  const ryad = [], byli = new Set();
  const spiski = vidy.map(t => peremeshat(bank.filter(q => q.tip === t)));
  while (ryad.length < n && spiski.some(a => a.length)) {
    for (const a of spiski) {
      if (!a.length || ryad.length >= n) continue;
      const i = a.findIndex(q => !byli.has(q.g));
      const [q] = a.splice(Math.max(0, i), 1);
      byli.add(q.g);
      ryad.push(q);
    }
  }
  return ryad;
}

export function zapusk(goal = () => {}) {
  const el = id => document.getElementById(id);
  const vvod = el('od-slovo'), rezultat = el('od-otvet');
  let nachato = false;
  function nachali() {
    if (nachato) return;
    nachato = true;
    goal('play', { igra: 'odnokor' });
  }
  function obnovit() {
    rezultat.innerHTML = otvet(vvod.value);
  }
  vvod.addEventListener('input', () => { nachali(); obnovit(); });
  el('od-primery').addEventListener('click', e => {
    const b = e.target.closest('[data-slovo]');
    if (!b) return;
    nachali();
    vvod.value = b.dataset.slovo;
    obnovit();
  });
  obnovit();

  const bank = zadaniya();
  const nabor = el('tr-nabor'), skolko = el('tr-skolko');
  const novyy = trenazher({
    vzyat: () => seriya(bank, nabor.value, Number(skolko.value)),
    shag, karta, nachali, imya: q => `${esc(q.pole)} – ${esc(q.otvet)}`
  });
  for (const pole of [nabor, skolko]) pole.addEventListener('change', () => { nachali(); novyy(); });
  el('odnokor').dataset.gotovo = '1';
}

if (typeof document !== 'undefined' && document.getElementById('odnokor')) {
  const stats = import('./stats.js');
  zapusk((name, params) => stats.then(({ goal }) => goal(name, params)));
}
