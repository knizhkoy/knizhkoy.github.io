// Живой показ последних движений сборки книжки-малышки: полоска → окошко → крест → книжка.
// На плоских картинках это место непонятно, поэтому лист складывается в объёме (CSS 3D).
// Шаги листает человек; «меньше движения» в системе — шаги меняются без перелётов.

const W = 80; // клетка листа А4 (8 клеток), в единицах сцены
const H = 113;
const VIEW = 590; // ширина сцены вместе со стрелками
export const LAST = 4;

const clamp = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;

/**
 * Лист, сложенный вдоль, если смотреть сверху, — замкнутая цепочка из 8 клеток:
 * страница n стоит между точками n−1 и n (по кругу). Возвращает точки [x, z].
 * t: 0 — лист развёрнут, 1 — полоска, 2 — окошко, 3 — крест, 4 — книжка.
 */
export function foldPoints(t) {
  if (t > 3) {
    const tip = (i) => {
      const g = (mix(i * 90, i * 4, clamp(t - 3)) * Math.PI) / 180;
      return [W * Math.cos(g), -W * Math.sin(g)];
    };
    return [0, 1, 2, 3].flatMap((i) => [[0, 0], tip(i)]);
  }
  const angle = ((t <= 2 ? 48 * clamp(t - 1) : mix(48, 90, t - 2)) * Math.PI) / 180;
  const c = W * Math.cos(angle);
  const s = W * Math.sin(angle);
  return [[c, 0], [c + W, 0], [c, 0], [0, -s], [-c, 0], [-c - W, 0], [-c, 0], [0, s]];
}

const STEPS = [
  ['Щель уже прорезана', 'Разверните лист картинками к себе, обложка справа внизу. Больше ничего не режем: лист остаётся целым.'],
  ['Сложите полоску', 'Верхнюю половину отогните назад. Вышла полоска, щель у неё сверху.'],
  ['Сдвигайте края', 'Возьмите полоску за левый и правый край и двигайте руки навстречу. Щель раскроется окошком.'],
  ['До конца', 'Двигайте, пока окошко не закроется. Сверху получится крест.'],
  ['Заверните за обложку', 'Обложку держите спереди, остальные лепестки заверните за неё. Книжка готова.'],
];

function mount(root) {
  root.innerHTML =
    '<h3>Самое непонятное место — в движении</h3>' +
    '<p class="fold-lead">Возьмите свой лист с прорезанной щелью, нажимайте «Дальше» и повторяйте.</p>' +
    '<div class="anim"><div class="anim-stage fold-stage" aria-hidden="true"><div class="fold-scene"></div></div>' +
    '<div><div aria-live="polite"><p class="anim-count"></p><p class="anim-title"></p><p class="anim-text"></p></div>' +
    '<div class="fold-nav"><button type="button" class="btn primary" data-fold-go="next">Дальше</button>' +
    '<button type="button" class="btn" data-fold-go="prev">Назад</button>' +
    '<button type="button" class="btn" data-fold-go="all">Показать всё</button></div></div></div>';
  const stage = root.querySelector('.fold-stage');
  const scene = root.querySelector('.fold-scene');
  const next = root.querySelector('[data-fold-go="next"]');
  const pages = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
    const el = document.createElement('div');
    el.className = 'fold-page' + (n === 1 ? ' cover' : '') + ([3, 4, 7, 8].includes(n) ? ' cut' : '');
    el.innerHTML = `<div class="fold-back"></div><div class="fold-front"><b>${n}</b>${n === 1 ? '<span>обложка</span>' : ''}</div>`;
    scene.append(el);
    return el;
  });
  const hands = ['→', '←'].map((ch) => {
    const el = document.createElement('div');
    el.className = 'fold-hand';
    el.textContent = ch;
    scene.append(el);
    return el;
  });

  let size = 1;
  let pos = 0;
  let cur = 0;
  let run = 0;
  let timer = 0;

  function draw(t) {
    const pts = foldPoints(t);
    const a = clamp(t) * Math.PI; // верхний ряд уходит назад
    const w = clamp(t - 3);
    pages.forEach((el, i) => {
      const A = pts[i];
      const B = pts[(i + 1) % 8];
      const top = i >= 1 && i <= 4; // страницы 2–5 — верхний ряд листа
      const u = [(B[0] - A[0]) / W, 0, (B[1] - A[1]) / W];
      const v = top ? [0, -Math.cos(a), -Math.sin(a)] : [0, 1, 0];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const gap = 0.7; // толщина бумаги: слои не просвечивают друг сквозь друга
      const m = [...u, 0, ...v, 0, ...n, 0, A[0] + n[0] * gap, n[1] * gap, A[1] + n[2] * gap, 1];
      el.style.transform = `matrix3d(${m.map((x) => x.toFixed(5)).join(',')})`;
    });
    const edge = Math.max(...pts.map((p) => p[0]));
    hands.forEach((el, i) => {
      el.style.opacity = t > 1.02 && t < 2.98 ? 1 : 0;
      el.style.transform = `translate3d(${i ? edge + 8 : -edge - 48}px,36px,0)`;
    });
    const tilt = t < 1 ? -28 * Math.sin(Math.PI * t) : t < 3 ? mix(0, -42, clamp((t - 1) / 0.6)) : mix(-42, -14, w);
    scene.style.transform =
      `scale(${size * mix(1.45, 1.6, clamp(t - 1))}) rotateX(${tilt}deg) rotateY(${24 * clamp(t - 2)}deg) ` +
      `translate3d(${(-W / 2) * w}px,${(-H / 2) * clamp(t)}px,0)`;
  }

  function label() {
    root.dataset.step = cur + 1;
    root.querySelector('.anim-count').textContent = `Шаг ${cur + 1} из ${LAST + 1}`;
    root.querySelector('.anim-title').textContent = STEPS[cur][0];
    root.querySelector('.anim-text').textContent = STEPS[cur][1];
    next.textContent = cur === LAST ? 'Сначала' : 'Дальше';
  }

  function go(to, done) {
    const from = pos;
    const id = ++run;
    const time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : to < from ? 500 : 2200;
    let start = 0;
    cur = to;
    label();
    requestAnimationFrame(function tick(now) {
      if (id !== run) return;
      start = start || now;
      const k = time ? clamp((now - start) / time) : 1;
      pos = mix(from, to, k * k * (3 - 2 * k));
      draw(pos);
      if (k < 1) requestAnimationFrame(tick);
      else done?.();
    });
  }

  function playAll() {
    timer = setTimeout(() => cur < LAST && go(cur + 1, playAll), 1600);
  }

  root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-fold-go]')?.dataset.foldGo;
    if (!act) return;
    clearTimeout(timer);
    if (act === 'next') go(cur === LAST ? 0 : cur + 1);
    else if (act === 'prev') go(Math.max(0, cur - 1));
    else go(0, playAll);
  });

  new ResizeObserver(() => {
    size = Math.min(1, stage.clientWidth / VIEW);
    stage.style.height = `${Math.round(400 * size)}px`;
    draw(pos);
  }).observe(stage);
  label();
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-fold]').forEach(mount);
