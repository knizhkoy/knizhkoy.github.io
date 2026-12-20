// Библиотека листов на /shablony/: поиск и кнопки тем. Список — shablony/katalog.json.
import { find } from './katalog-poisk.js';
import { goal } from './stats.js';

const box = document.getElementById('katalog');
const input = box.querySelector('input');
const out = document.getElementById('katalog-out');
const note = document.getElementById('katalog-note');
const chips = [...box.querySelectorAll('[data-q]')];
const STEP = 24;
let list = null;
let shown = STEP;

const load = async () => (list ??= await fetch('katalog.json').then((r) => (r.ok ? r.json() : Promise.reject(new Error('нет каталога')))));
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const card = ({ u, t, w, i, p }) => {
  const a = el('a', { href: u }, el('img', { src: i, width: 320, height: 224, alt: '', loading: 'lazy' }), el('b', { textContent: t }), el('span', { textContent: p ? `сделать: ${w}` : w }));
  if (!p) a.download = '';
  return a;
};
async function draw() {
  const q = input.value.trim();
  for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.q === q));
  if (!q) {
    out.replaceChildren();
    note.textContent = '';
    return;
  }
  try {
    const found = find(await load(), q);
    if (input.value.trim() !== q) return; // пока грузилось, запрос поменяли
    note.textContent = found.length ? `Нашлось: ${found.length}. Нажмите на картинку, чтобы скачать.` : 'Ничего не нашлось. Попробуйте одно слово: «зима», «кот», «календарь».';
    const kids = found.slice(0, shown).map(card);
    if (found.length > shown) {
      const more = el('button', { type: 'button', className: 'btn', textContent: `Показать ещё ${Math.min(STEP, found.length - shown)}` });
      more.addEventListener('click', () => {
        shown += STEP;
        draw();
      });
      kids.push(more);
    }
    out.replaceChildren(...kids);
  } catch {
    note.textContent = 'Поиск не загрузился. Проверьте интернет или выберите раздел ниже.';
  }
}
let timer;
input.addEventListener('input', () => {
  shown = STEP;
  clearTimeout(timer);
  timer = setTimeout(draw, 150);
});
box.addEventListener('submit', (e) => {
  e.preventDefault();
  draw();
});
for (const c of chips) {
  c.addEventListener('click', () => {
    input.value = input.value.trim() === c.dataset.q ? '' : c.dataset.q;
    shown = STEP;
    draw();
    goal('click', { mode: 'katalog', kind: c.dataset.q });
  });
}
if (input.value) draw(); // вернулись кнопкой «назад»
