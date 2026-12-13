// «Готовая книжка» листается как настоящая: страница переворачивается в объёме (CSS 3D).
// Что нарисовано на страницах (SVG с миниатюрами), даёт sheets.js; здесь — только листание:
// кнопками, нажатием на страницу, стрелками на клавиатуре и пальцем (провести влево-вправо).
// Закрытая книжка (обложка, задняя обложка) стоит по центру, при открытии — разъезжается.

const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * host — куда поставить книжку; count — число разворотов (0 — обложка, последний — задняя обложка);
 * face(i, 'left'|'right') — разметка страницы разворота i ('' — с этой стороны страницы нет);
 * ratio — пропорции страницы (ширина / высота); start — с какого разворота;
 * onChange(i) — разворот сменился (сразу, в начале переворота);
 * onFaces(el) — появились новые страницы: заполнить в них миниатюры.
 * Возвращает { turn(d), index(), destroy() }.
 */
export function mountFlipbook(host, { count, face, ratio, start = 0, onChange = () => {}, onFaces = () => {} }) {
  let idx = Math.max(0, Math.min(count - 1, start));
  let busy = false;
  host.innerHTML =
    '<div class="fb" tabindex="0" role="group" aria-label="Готовая книжка: листайте кнопками, стрелками или пальцем">' +
    '<div class="fb-book"><div class="fb-slot fb-left"></div><div class="fb-slot fb-right"></div></div></div>';
  const fb = host.querySelector('.fb');
  const book = fb.querySelector('.fb-book');
  const left = book.querySelector('.fb-left');
  const right = book.querySelector('.fb-right');
  book.style.setProperty('--ratio', String(ratio));

  const where = () => (book.dataset.pos = idx === 0 ? 'start' : idx === count - 1 ? 'end' : 'mid');
  function put(el, html) {
    el.innerHTML = html;
    el.classList.toggle('empty', !html);
  }
  function move(el, from) {
    el.replaceChildren(...from.childNodes); // те же узлы: уже загруженные миниатюры не мигают
    el.classList.toggle('empty', !el.childNodes.length);
  }

  put(left, face(idx, 'left'));
  put(right, face(idx, 'right'));
  where();
  onFaces(book);

  function turn(d) {
    const to = idx + d;
    if (busy || to < 0 || to >= count) return false;
    if (reduceMotion()) {
      idx = to;
      put(left, face(idx, 'left'));
      put(right, face(idx, 'right'));
      where();
      onFaces(book);
      onChange(idx);
      return true;
    }
    busy = true;
    const leaf = document.createElement('div');
    leaf.className = 'fb-leaf';
    leaf.innerHTML = '<div class="fb-face fb-front"></div><div class="fb-face fb-back"></div>';
    const [front, back] = leaf.children;
    if (d > 0) {
      // правая страница поднимается и ложится налево; под ней — правая следующего разворота
      move(front, right);
      back.innerHTML = face(to, 'left');
      put(right, face(to, 'right'));
      leaf.style.transform = 'rotateY(0deg)';
    } else {
      move(back, left);
      front.innerHTML = face(to, 'right');
      put(left, face(to, 'left'));
      leaf.style.transform = 'rotateY(-180deg)';
    }
    book.append(leaf);
    onFaces(book);
    leaf.getBoundingClientRect(); // начальное положение — без анимации
    idx = to;
    where(); // книжка разъезжается или съезжается к центру вместе с переворотом
    leaf.classList.add('go');
    leaf.style.transform = d > 0 ? 'rotateY(-180deg)' : 'rotateY(0deg)';
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (d > 0) move(left, back);
      else move(right, front);
      leaf.remove();
      busy = false;
    };
    leaf.addEventListener('transitionend', (e) => e.target === leaf && finish());
    setTimeout(finish, 1100);
    onChange(idx);
    return true;
  }

  // Нажатие на правую половину — вперёд, на левую — назад; провести пальцем — листать.
  let sx = null;
  fb.addEventListener('pointerdown', (e) => {
    sx = e.clientX;
  });
  fb.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (dx < -40) turn(1);
    else if (dx > 40) turn(-1);
    else if (Math.abs(dx) < 8) {
      const r = book.getBoundingClientRect();
      turn(e.clientX > r.left + r.width / 2 ? 1 : -1);
    }
  });
  fb.addEventListener('pointercancel', () => (sx = null));
  fb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') turn(1);
    else if (e.key === 'ArrowLeft') turn(-1);
    else return;
    e.preventDefault();
  });

  return {
    turn,
    index: () => idx,
    destroy() {
      host.innerHTML = '';
    },
  };
}
