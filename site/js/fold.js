// Живой показ сборки: листы складываются в объёме, шаги листает человек («Дальше», «Назад»).
// На странице — <div class="fold" data-fold="minibook|booklet|book"></div>; сами сцены — в fold-*.js.
// «Меньше движения» в системе — шаги меняются без перелётов.
import { clamp, mix } from './fold-paper.js';
import { mini } from './fold-mini.js';
import { booklet } from './fold-booklet.js';
import { book } from './fold-book.js';

const SCENES = { minibook: mini, booklet, book };
const VIEW = 590; // ширина поля, под которую рассчитаны сцены; уже — всё уменьшается

export function mountFold(root, key) {
  const { title, lead, steps, build } = SCENES[key];
  const last = steps.length - 1;
  root.innerHTML =
    `<h3>${title}</h3><p class="fold-lead">${lead}</p>` +
    '<div class="anim"><div class="anim-stage fold-stage" aria-hidden="true"><div class="fold-scene"></div></div>' +
    // Тексты всех шагов лежат друг на друге: место — по самому длинному, и кнопки не прыгают.
    `<div><div class="fold-texts" aria-live="polite">${steps.map(([h, p], i) => `<div><p class="anim-count">Шаг ${i + 1} из ${steps.length}</p><p class="anim-title">${h}</p><p class="anim-text">${p}</p></div>`).join('')}</div>` +
    '<div class="fold-nav"><button type="button" class="btn primary" data-fold-go="next">Дальше</button>' +
    '<button type="button" class="btn" data-fold-go="prev">Назад</button>' +
    '<button type="button" class="btn" data-fold-go="all">Показать всё</button></div></div></div>';
  const stage = root.querySelector('.fold-stage');
  const scene = root.querySelector('.fold-scene');
  const texts = root.querySelector('.fold-texts').children;
  const next = root.querySelector('[data-fold-go="next"]');
  const all = root.querySelector('[data-fold-go="all"]');
  const drawScene = build((cls, html) => {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    scene.append(el);
    return el;
  });

  let size = 1;
  let pos = 0;
  let cur = 0;
  let run = 0;
  let timer = 0;
  let playing = false;

  function draw() {
    const c = drawScene(pos);
    scene.style.transform = `scale(${size * c.scale}) rotateX(${c.rx}deg) rotateY(${c.ry}deg) translate3d(${-c.x}px,${-c.y}px,0)`;
  }

  function label() {
    root.dataset.step = cur + 1;
    [...texts].forEach((el, i) => el.classList.toggle('on', i === cur));
    next.textContent = cur === last ? 'Сначала' : 'Дальше';
    all.textContent = playing ? 'Пауза' : cur > 0 && cur < last ? 'Показать дальше' : 'Показать всё';
  }

  function go(to, done) {
    const from = pos;
    const id = ++run;
    const time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : to < from ? 500 : steps[to][2] || 2200;
    let start = 0;
    cur = to;
    label();
    requestAnimationFrame(function tick(now) {
      if (id !== run) return;
      start = start || now;
      const k = time ? clamp((now - start) / time) : 1;
      pos = mix(from, to, k * k * (3 - 2 * k));
      draw();
      if (k < 1) requestAnimationFrame(tick);
      else done?.();
    });
  }

  function playAll() {
    if (!playing) return;
    if (cur === last) playing = false;
    else timer = setTimeout(() => go(cur + 1, playAll), Math.max(1600, steps[cur][1].length * 40)); // дочитать
    label();
  }

  root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-fold-go]')?.dataset.foldGo;
    if (!act) return;
    clearTimeout(timer);
    playing = act === 'all' && !playing;
    if (act === 'next') go(cur === last ? 0 : cur + 1);
    else if (act === 'prev') go(Math.max(0, cur - 1));
    else if (!playing) label();
    else if (cur === last) go(0, playAll);
    else playAll();
  });

  new ResizeObserver(() => {
    size = Math.min(1, stage.clientWidth / VIEW);
    draw();
  }).observe(stage);
  label();
}

document.querySelectorAll('[data-fold]').forEach((el) => mountFold(el, el.dataset.fold));
