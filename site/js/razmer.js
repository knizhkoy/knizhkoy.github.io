// Один рисунок — разные размеры: лист целиком, 2 или 4 на листе (под разрезание) либо большой из 4 листов А4.
// Выбор стоит над карточками; готовый PDF раскладывается прямо в браузере, отдельных файлов на сайте нет.
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const WAYS = { 1: 'один на лист', 2: '2 на листе', 4: '4 на листе', big: 'большой, из 4 листов' };
const HINT = {
  2: 'Нажмите на картинку: на один лист лягут две одинаковые, поменьше, с линией для разрезания. Кнопка «Скачать все» положит на лист две разных.',
  4: 'Нажмите на картинку: на один лист лягут четыре одинаковые, поменьше, с линиями для разрезания. Кнопка «Скачать все» положит на лист четыре разных.',
  big: 'Нажмите на картинку: рисунок выйдет на четырёх листах А4, их склеивают. Готовый размер — примерно 38 × 54 см.',
};
// У масок свой выбор размера, а лист в клетку и в линейку должен остаться в точном размере
const first = /\/(maski|list-v-\w+)\//.test(location.pathname) ? null : [...document.querySelectorAll('.pics')].find((ul) => ul.querySelector('a[download][href$=".pdf"]'));
let nabor = false;
// Кукла с нарядами — один набор на нескольких страницах; большая там своя, целиком на листе, без швов
if (/bumazhnaya-kukla/.test(location.pathname)) {
  nabor = true;
  delete WAYS.big;
  HINT[2] = 'Кукла высотой 11 см, набор занимает два листа. Нажмите на картинку.';
  HINT[4] = 'Кукла высотой 7,5 см, весь набор на одном листе. Нажмите на картинку.';
}
let way = '1';
let note;

if (first) {
  const box = document.createElement('fieldset');
  box.className = 'razmer';
  box.innerHTML = `<legend>Размер</legend>${Object.entries(WAYS).map(([v, t]) => `<label><input type="radio" name="razmer" value="${v}" autocomplete="off"${v === '1' ? ' checked' : ''}> ${t}</label>`).join('')}<small role="status"></small>`;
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
    if (!a || way === '1') return;
    e.preventDefault();
    e.stopPropagation();
    if (a.hasAttribute('aria-busy')) return;
    a.setAttribute('aria-busy', 'true');
    try {
      const r = await fetch(a.href);
      if (!r.ok) throw new Error(a.href);
      const name = a.href.split('/').pop().replace('.pdf', way === 'big' ? '-bolshaya.pdf' : `-${way}-na-liste.pdf`);
      savePdf(await resize(await r.arrayBuffer(), !nabor && !!a.closest('.pics, dialog')), name, a.closest('p, .pics li') || a);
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
  return way === 'big' ? composeBig(bytes) : composePerSheet(bytes, Number(way), copies);
}
