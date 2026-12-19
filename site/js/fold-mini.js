// Живой показ: книжка-малышка — складки → щель → полоска → окошко → крест → книжка.
import { W, H, clamp, mix, place, pageHtml } from './fold-paper.js';

/**
 * Лист, сложенный вдоль, если смотреть сверху, — замкнутая цепочка из 8 клеток:
 * страница n стоит между точками n−1 и n (по кругу). Возвращает точки [x, z].
 * t: 0 — лист развёрнут, щель прорезана, 1 — полоска, 2 — окошко, 3 — крест, 4 — книжка.
 */
export function foldPoints(t) {
  if (t > 3) {
    const tip = (i) => {
      // Лепестки заворачиваются по очереди: задний, левый, передний.
      const g = (mix(i * 90, i * 4, clamp((t - 3) * 2 - (i - 1) / 2)) * Math.PI) / 180;
      return [W * Math.cos(g), -W * Math.sin(g)];
    };
    return [0, 1, 2, 3].flatMap((i) => [[0, 0], tip(i)]);
  }
  const angle = ((t <= 2 ? 48 * clamp(t - 1) : mix(48, 90, t - 2)) * Math.PI) / 180;
  const c = W * Math.cos(angle);
  const s = W * Math.sin(angle);
  return [[c, 0], [c + W, 0], [c, 0], [0, -s], [-c, 0], [-c - W, 0], [-c, 0], [0, s]];
}

export const mini = {
  title: 'Как сложить книжку — в движении',
  lead: 'Нажимайте «Дальше» и повторяйте со своим листом.',
  steps: [
    ['Напечатайте и сделайте складки', 'Печать с одной стороны, верхний ряд вверх ногами: так и нужно. Сложите лист пополам вдоль, потом поперёк, потом края к середине. Разверните: 8 клеток.'],
    ['Прорежьте щель', 'По красному пунктиру в середине, на чёрно-белой печати он тёмный. До краёв не режьте: лист остаётся целым.'],
    ['Сложите полоску', 'Верхнюю половину отогните назад. Вышла полоска, щель у неё сверху.'],
    ['Сдвигайте края', 'Возьмите полоску двумя руками за жёлтые точки, посередине левого и правого края. Двигайте руки навстречу. Щель раскроется окошком.'],
    ['До конца', 'Двигайте, пока окошко не закроется. Сверху получится крест.'],
    ['Заверните за обложку', 'Обложку, страницу 1, держите на месте. За неё по очереди заверните остальные лепестки: сначала задний, потом левый, последним передний. Книжка готова.', 4000],
  ],
  build(add) {
    const pages = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => add('fold-page' + ([3, 4, 7, 8].includes(n) ? ' cut' : ''), pageHtml(n, null)));
    const hands = ['→', '←'].map((ch) => add('fold-hand', ch));
    const fingers = [0, 1].map(() => add('fold-finger', ''));
    const slit = add('fold-slit', '');
    const scissors = add('fold-hand', '✂');
    return (step) => {
      const cut = clamp(step / 0.9); // ножницы идут слева направо
      const t = Math.max(0, step - 1);
      slit.style.width = `${2 * W * cut}px`;
      slit.style.opacity = step < 1 ? 1 : 0;
      slit.style.transform = `translate3d(${-W}px,-2px,1.5px)`;
      scissors.style.opacity = step > 0.02 && step < 0.98 ? 1 : 0;
      scissors.style.transform = `translate3d(${-W - 20 + 2 * W * cut}px,-20px,2px)`;
      pages.forEach((el) => el.classList.toggle('slit', step >= 1));
      const pts = foldPoints(t);
      const a = clamp(t) * Math.PI; // верхний ряд уходит назад
      const w = clamp(t - 3);
      pages.forEach((el, i) => {
        const A = pts[i];
        const B = pts[(i + 1) % 8];
        const top = i >= 1 && i <= 4; // страницы 2–5 — верхний ряд листа
        const u = [(B[0] - A[0]) / W, 0, (B[1] - A[1]) / W];
        place(el, [A[0], 0, A[1]], u, top ? [0, -Math.cos(a), -Math.sin(a)] : undefined, 0.7);
      });
      const edge = Math.max(...pts.map((p) => p[0]));
      hands.forEach((el, i) => {
        el.style.opacity = t > 1.02 && t < 2.98 ? 1 : 0;
        el.style.transform = `translate3d(${i ? edge + 8 : -edge - 48}px,36px,0)`;
        fingers[i].style.opacity = el.style.opacity;
        fingers[i].style.transform = `translate3d(${(i ? edge : -edge) - 6}px,50px,2px)`;
      });
      return {
        scale: mix(1.45, 1.6, clamp(t - 1)),
        rx: t < 1 ? -28 * Math.sin(Math.PI * t) : t < 3 ? mix(0, -42, clamp((t - 1) / 0.6)) : mix(-42, -14, w),
        ry: 24 * clamp(t - 2),
        x: (W / 2) * w,
        y: (H / 2) * clamp(t),
      };
    };
  },
};
