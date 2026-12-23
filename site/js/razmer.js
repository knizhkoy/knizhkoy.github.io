// Один рисунок — разные размеры: лист целиком, 2 или 4 на листе (под разрезание) либо большой из 4 листов А4.
// Выбор стоит над карточками; готовый PDF раскладывается прямо в браузере, отдельных файлов на сайте нет.
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const WAYS = { 1: 'один на лист', 2: '2 на листе', 4: '4 на листе', big: 'большой<i>, из 4 листов</i>' };
const HINT = {
  2: 'Нажмите на картинку: на листе будут две одинаковые и линия, по которой резать. «Скачать все» и альбом кладут на лист две разные.',
  4: 'Нажмите на картинку: на листе будут четыре одинаковые и линии, по которым резать. «Скачать все» и альбом кладут на лист четыре разные.',
  big: 'Нажмите на одну картинку: получите 4 листа А4 для склейки. Готовый размер — примерно 38 × 54 см. Ответы и образцы берите обычным размером.',
};
// У масок, букв и цифр для вырезания свой выбор размера, а лист в клетку и в линейку должен остаться в точном размере
const first = /\/(maski|list-v-\w+|(bukvy|cifry)-dlya-\w+)\//.test(location.pathname) ? null : [...document.querySelectorAll('.pics')].find((ul) => ul.querySelector('a[download][href$=".pdf"]'));
let nabor = false;
// Кукла с нарядами — один набор на нескольких страницах; большая там своя, целиком на листе, без швов
if (/bumazhnaya-kukla/.test(location.pathname)) {
  nabor = true;
  delete WAYS.big;
  HINT[2] = 'Кукла высотой 11 см, набор занимает два листа. Большие куклы ниже не меняются.';
  HINT[4] = 'Кукла высотой 7,5 см, весь набор на одном листе. Большие куклы ниже не меняются.';
}
if (/\/otkryt\w+-/.test(location.pathname)) delete WAYS.big; // плакат вчетверо не сложить
// Там, где ответов нет, про них и не говорим
if (/\/(raskraski|vytynanki|shablon-\w+|zvezda-iz-bumagi|semeynoe-drevo|cvety-iz-bumagi|podelki-na-\w+-\w+|podelka-\w+|pismo-[\w-]+)\//.test(location.pathname)) HINT.big = HINT.big.replace(' Ответы и образцы берите обычным размером.', '');
if (/skvish/.test(location.pathname)) {
  HINT[2] = 'На листе два одинаковых, поменьше: кубик выйдет 3,4 см, баттер 6,8 см в длину.';
  HINT[4] = 'Четыре мини-сквиша с одного листа: кубик 2,4 см, баттер 4,7 см в длину.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один и вырежьте: кубик выйдет 9 см, баттер 18 см в длину.';
}
if (/snezhinki-iz/.test(location.pathname)) {
  HINT[2] = 'На листе две одинаковые снежинки, примерно по 13 см.';
  HINT[4] = 'На листе четыре одинаковые снежинки, примерно по 9 см.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и снежинка выйдет 34 см.';
}
if (/\/shablon-/.test(location.pathname)) {
  HINT[2] = 'Нажмите на картинку: на листе будут две одинаковые, крупный шаблон выйдет примерно 18 см высотой.';
  HINT[4] = 'Нажмите на картинку: на листе будут четыре одинаковые, крупный шаблон выйдет примерно 13 см высотой.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и крупный шаблон выйдет примерно 52 см высотой.';
}
if (/shablon-kozy/.test(location.pathname)) {
  HINT[2] = 'Весь лист станет вдвое меньше: большая коза выйдет примерно 13 см, маленькие по 6 см.';
  HINT[4] = 'Весь лист станет вчетверо меньше: большая коза выйдет примерно 9 см, маленькие по 4 см.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и коза выйдет примерно 37 см.';
}
if (/podelka-koza/.test(location.pathname)) {
  HINT[2] = 'На листе две одинаковые поделки поменьше: коза на ножках выйдет 11 см длиной.';
  HINT[4] = 'На листе четыре маленькие поделки: коза на ножках выйдет 7,5 см длиной.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один и вырежьте: коза на ножках выйдет 30 см длиной.';
}
if (/igrushki-na-yolku/.test(location.pathname)) {
  HINT[2] = 'Весь лист станет вдвое меньше: игрушки из наборов выйдут по 4 см, большая примерно 17 см.';
  HINT[4] = 'Весь лист станет вчетверо меньше: игрушки из наборов по 3 см, как раз на маленькую настольную ёлочку.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один: маленькие игрушки выйдут по 12 см, большая примерно полметра, только лицо.';
}
if (/girlyanda-iz/.test(location.pathname)) {
  HINT[2] = 'Весь лист станет вдвое меньше: флажок выйдет примерно 6 см шириной, колечко из полоски 13 см.';
  HINT[4] = 'Весь лист станет вчетверо меньше: флажок выйдет примерно 4,5 см шириной, хватит на гирлянду для кукол или на торт.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и флажок выйдет примерно 17 см шириной.';
}
if (/shablon-varezhki/.test(location.pathname)) {
  HINT[2] = 'Весь лист станет вдвое меньше: большая варежка выйдет примерно 9 см высотой, маленькие по 4 см.';
  HINT[4] = 'Весь лист станет вчетверо меньше: большая варежка выйдет примерно 6 см высотой, маленькие по 3 см.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и большая варежка выйдет примерно 25 см высотой.';
}
if (/ded-moroz-iz/.test(location.pathname)) {
  HINT[2] = 'На листе две одинаковые поделки поменьше: Дед Мороз из конуса выйдет примерно 13 см высотой.';
  HINT[4] = 'На листе четыре маленькие поделки: Дед Мороз из конуса выйдет примерно 9 см высотой.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один и вырежьте: Дед Мороз из конуса выйдет примерно 35 см высотой.';
}
if (/zvezda-iz/.test(location.pathname)) {
  HINT[2] = 'На листе две одинаковые звезды, примерно по 13 см.';
  HINT[4] = 'На листе четыре одинаковые звезды, примерно по 9 см.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и звезда выйдет 37 см.';
}
if (/cvety-iz/.test(location.pathname)) {
  HINT[2] = 'На листе два одинаковых цветка, примерно по 13 см.';
  HINT[4] = 'На листе четыре одинаковых цветка, примерно по 9 см.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и цветок выйдет 38 см.';
}
if (/semeynoe-drevo/.test(location.pathname)) {
  HINT[2] = 'На листе два одинаковых древа и линия, по которой резать.';
  HINT[4] = 'На листе четыре маленьких древа и линии, по которым резать.';
  HINT.big = 'Нажмите на одну картинку: получите 4 листа А4. Склейте их в один, и древо выйдет примерно 38 × 54 см.';
}
let way = '1';
let note;

if (first) {
  const box = document.createElement('fieldset');
  box.className = 'razmer';
  box.innerHTML = `<legend>Размер</legend>${Object.entries(WAYS).map(([v, t]) => `<label><input type="radio" name="razmer" value="${v}" autocomplete="off"${v === '1' ? ' checked' : ''}><span>${t}</span></label>`).join('')}<small role="status"></small>`;
  first.before(box);
  note = box.querySelector('small');
  box.addEventListener('change', (e) => {
    way = e.target.value;
    note.textContent = HINT[way] || '';
    document.querySelector('main').dataset.razmer = way;
  });
  // Раньше остальных обработчиков: на айфоне pwa.js отдал бы обычный лист
  document.addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[download][href$=".pdf"], a[data-pdf]');
    if (!a || way === '1' || a.href.includes('-bolshaya')) return; // большая кукла и так своего размера
    e.preventDefault();
    e.stopPropagation();
    if (a.hasAttribute('aria-busy')) return;
    a.setAttribute('aria-busy', 'true');
    try {
      const r = await fetch(a.href);
      if (!r.ok) throw new Error(a.href);
      const name = a.href.split('/').pop().replace('.pdf', way === 'big' ? '-bolshaya.pdf' : `-${way}-na-liste.pdf`);
      savePdf(await resize(await r.arrayBuffer(), !nabor && !a.href.includes('-nabor') && !!a.closest('.pics, dialog')), name, a.closest('p, .pics li') || a);
      goal('download', { mode: 'razmer', kind: way });
    } catch (err) {
      note.textContent = err.many ? err.message : 'Не получилось. Проверьте интернет и попробуйте ещё раз.';
      note.scrollIntoView({ block: 'center' });
    } finally {
      a.removeAttribute('aria-busy');
    }
  }, true);
}

/** Разложить PDF так, как сейчас выбрано. copies — на листе одно и то же (карточка), иначе страницы подряд (альбом, «все»). */
export async function resize(bytes, copies = false) {
  if (way === '1') return bytes;
  const { composePerSheet, composeBig } = await import('./engine/compose.js');
  return way === 'big' ? composeBig(bytes, copies) : composePerSheet(bytes, Number(way), copies);
}
