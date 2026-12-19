// Живой показ: брошюра на скобе — две стороны листа → стопка → сгиб → скобы → листаем.
// Номера страниц — из той же раскладки, что у настоящих файлов (planBooklet).
import { planBooklet } from './engine/layouts.js';
import { W, H, clamp, mix, at, dir, place, pageHtml } from './fold-paper.js';

const sheets = planBooklet(8).signatures[0].sheets; // лист 1: лицо 8|1, оборот 2|7; лист 2: 6|3 и 4|5
const N = sheets.length;
const GAP = 3; // бумага толще настоящей — чтобы было видно слои

/**
 * Где половинки листов в момент t. Половинка: front и back — страницы, right — правая ли,
 * angle — куда она смотрит от сгиба, x и z — где сгиб.
 * t: 0 — лицо, 1 — оборот, 2 — стопка, 3 — согнуто, 4 — скобы, 5 — раскрыто.
 */
export function bookletHalves(t) {
  const back = clamp((t - 1) * 2); // листы снова лицом к себе…
  const slide = clamp((t - 1) * 2 - 1); // …и съезжаются в стопку
  const fold = clamp(t - 2);
  const turn = 180 * (clamp(t) - back);
  return sheets.flatMap((s, i) => {
    const x = mix(i ? 92 : -92, 0, slide);
    const depth = (N - i - 0.5) * GAP; // лист 1 — снаружи
    const flat = -i * mix(14, GAP, fold) * slide + (i ? 0 : 50 * Math.sin(Math.PI * slide));
    const open = clamp((t - 4) * N - i);
    return [
      { sheet: i, right: true, front: s.front[1], back: s.back[0], x, angle: turn - 179 * open, z: mix(mix(flat, depth, fold), -(N - 1 - i) * GAP, open) },
      { sheet: i, right: false, front: s.front[0], back: s.back[1], x, angle: turn + 180 * (1 - fold), z: mix(flat, -depth, fold) },
    ];
  });
}

export const booklet = {
  title: 'Как собрать брошюру — в движении',
  lead: 'Нажимайте «Дальше» и повторяйте со своими листами.',
  steps: [
    ['Напечатайте первую сторону', 'В примере 8 страниц, это 2 листа. У вас листов может быть больше, всё делается так же. Страницы стоят не подряд: так и нужно.'],
    ['Переверните, напечатайте вторую', 'Принтер с двусторонней печатью перевернёт лист сам. На обороте цифры тоже не вверх ногами. Сначала проверьте пробным листом, он есть в разделе «Брошюра».'],
    ['Сложите листы стопкой', 'Сверху лист с обложкой: на нём страницы 8 и 1. Остальные под ним по порядку.'],
    ['Согните всю стопку', 'Левую половину отогните назад, у всех листов сразу. Обложка осталась спереди. Прогладьте сгиб.'],
    ['Скрепите по сгибу', 'Две скобы снаружи, прямо по сгибу. Нужен степлер с длинным плечом. Нет его — прошейте ниткой в три прокола.'],
    ['Готово, листайте', 'Страницы идут подряд: 1, 2, 3… Скобы видны в самой середине, между 4 и 5.'],
  ],
  build(add) {
    const halves = bookletHalves(0).map((h) => add(`fold-page tint-${h.sheet}`, pageHtml(h.front, h.back)));
    const labels = sheets.map(() => add('fold-label', ''));
    const spine = add('fold-spine', '');
    const staples = [26, 70].map(() => add('fold-staple', ''));
    const inner = [26, 70].map(() => add('fold-staple', ''));
    spine.style.width = `${2 * N * GAP}px`;
    return (t) => {
      bookletHalves(t).forEach((h, i) => {
        const d = dir(h.angle);
        const hinge = [h.x, 0, h.z];
        if (h.right) place(halves[i], hinge, d);
        else place(halves[i], hinge.map((c, k) => c + W * d[k]), d.map((c) => -c));
      });
      labels.forEach((el, i) => {
        el.textContent = `лист ${i + 1}, ${t < 0.5 ? 'лицо' : 'оборот'}`;
        el.style.opacity = 1 - clamp((t - 1) * 6);
        el.style.transform = `translate3d(${(i ? 92 : -92) - 80}px,${H + 8}px,0)`;
      });
      const open = clamp((t - 4) * 8);
      place(spine, [-0.5, 0, -N * GAP], [0, 0, 1]);
      spine.style.opacity = clamp((t - 2.85) * 8) * (1 - open);
      const hit = clamp((t - 3) * 1.3);
      staples.forEach((el, i) => {
        place(el, [-1 - 60 * (1 - hit), [26, 70][i], -2], [0, 0, 1]);
        el.style.opacity = clamp((t - 3) * 5) * (1 - open);
      });
      inner.forEach((el, i) => {
        place(el, [-2, [26, 70][i], GAP * N], [1, 0, 0]);
        el.style.opacity = clamp((t - 4.9) * 10);
      });
      return {
        scale: at(t, [1.5, 1.5, 1.8, 2, 2.2, 1.9]),
        rx: at(t, [0, 0, -30, -14, -10, -20]),
        ry: at(t, [0, 0, 0, 32, 56, 0]),
        x: at(t, [0, 0, 0, 34, 14, 0]),
        y: at(t, [64, 64, 56, 56, 56, 56]),
      };
    };
  },
};
