// Объёмные картинки для карточек и шагов: поверхность из четырёхугольников с тенью, от дальних к ближним.
const f = (v) => Number(v.toFixed(2));
export const povorot3 = ([x, y, z], { yaw = 0, pitch = 0 }) => { const [a, b] = [yaw, pitch].map((g) => (g * Math.PI) / 180); const [X, Z] = [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]; return [X, y * Math.cos(b) - Z * Math.sin(b), y * Math.sin(b) + Z * Math.cos(b)]; };
export const smesh = (c, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;
/** quads: { p: четыре точки [x, y, z], c: цвет лица, d: цвет изнанки } → svg-многоугольники. vid.ten — насколько темнеют стороны: 0.72 сильно, 0.9 чуть-чуть. */
export const obyom = (quads, vid = {}) => quads.map(({ p, c, d = c }) => {
  const q = p.map((t) => povorot3(t, vid));
  const [u, v] = [1, 3].map((i) => q[i].map((t, j) => t - q[0][j]));
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const len = Math.hypot(...n) || 1;
  const svet = Math.abs((n[0] * -0.35 + n[1] * -0.5 + n[2] * 0.79) / len);
  const cvet = smesh(n[2] > 0 ? c : d, (vid.ten ?? 0.72) + (1 - (vid.ten ?? 0.72)) * svet);
  return { z: q.reduce((s, t) => s + t[2], 0) / 4, svg: `<path d="M${q.map((t) => `${f(t[0])} ${f(t[1])}`).join('L')}Z" fill="${cvet}" stroke="${cvet}" stroke-width=".25"/>` };
}).sort((a, b) => a.z - b.z).map((q) => q.svg).join('');
