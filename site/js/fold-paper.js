// Бумага для живых показов сборки: общие размеры, движение и постановка страницы в объёме (CSS 3D).

export const W = 80; // страница, в единицах сцены
export const H = 113;

export const clamp = (x) => Math.max(0, Math.min(1, x));
export const mix = (a, b, t) => a + (b - a) * t;

/** Значение по шагам: values[0] — на первом шаге, values[1] — на втором…; между шагами — плавно. */
export const at = (t, values) => {
  const i = Math.min(Math.floor(t), values.length - 2);
  return mix(values[i], values[i + 1], t - i);
};

/** Направление по кругу, если смотреть сверху: 0° — вправо, 90° — от зрителя, 180° — влево. */
export const dir = (deg) => [Math.cos((deg * Math.PI) / 180), 0, -Math.sin((deg * Math.PI) / 180)];

/** Ставит элемент: origin — его левый верхний угол, u — вправо по листу, v — вниз по листу. */
export function place(el, origin, u, v = [0, 1, 0], lift = 0) {
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const m = [...u, 0, ...v, 0, ...n, 0, ...origin.map((x, i) => x + n[i] * lift), 1];
  el.style.transform = `matrix3d(${m.map((x) => x.toFixed(5)).join(',')})`;
}

/** Страница с двух сторон: front и back — номера (или null, если сторона пустая), cover — какая из них обложка. */
export function pageHtml(front, back, cover = 1) {
  const face = (cls, n) => `<div class="${cls}${n === cover ? ' cover' : ''}">${n ? `<b>${n}</b>` : ''}${n === cover ? '<span>обложка</span>' : ''}</div>`;
  return face('fold-back', back) + face('fold-front', front);
}
