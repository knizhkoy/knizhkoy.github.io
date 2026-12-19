// Живой показ: книга из тетрадей — листы по тетрадям → сгиб → блок → шитьё → клей → обложка.
// Номера страниц — из той же раскладки, что у настоящих файлов (planSignatures).
import { planSignatures } from './engine/layouts.js';
import { W, H, clamp, mix, at, dir, place, pageHtml } from './fold-paper.js';

const sigs = planSignatures(24, { maxPages: 8 }).signatures; // 3 тетради по 2 листа
const N = sigs[0].sheets.length;
const GAP = 2; // бумага толще настоящей — чтобы было видно слои
const THICK = 2 * N * GAP; // толщина одной тетради

/** Где сгиб тетради j, пока тетради лежат рядом: согнутые занимают меньше места и сдвигаются ближе. */
const sigX = (t, j) => (j - 1) * mix(180, 122, clamp(t)) * (1 - clamp((t - 1) * 2 - 1));

/** Где середина тетради j по толщине блока: для шитья тетради чуть раздвинуты, потом сжаты. */
export const sigZ = (t, j) => (1 - j) * at(Math.max(t, 2), [0, 0, 11, 26, THICK + 0.4, THICK + 0.4]);

/**
 * Где половинки листов в момент t (как в fold-booklet.js, но по тетрадям).
 * t: 0 — листы по тетрадям, 1 — согнуты, 2 — друг за другом, 3 — прошиты, 4 — проклеены, 5 — в обложке.
 */
export function bookHalves(t) {
  const fold = clamp(t);
  const apart = clamp((t - 1) * 2); // сначала расходятся по глубине, потом съезжаются — и не проходят друг сквозь друга
  return sigs.flatMap((sig, j) =>
    sig.sheets.flatMap((s, i) => {
      const x = sigX(t, j);
      const z = sigZ(t, j) * apart;
      const depth = (N - i - 0.5) * GAP;
      const flat = -i * mix(14, GAP, fold);
      return [
        { sig: j, right: true, front: s.front[1], back: s.back[0], x, angle: 0, z: z + mix(flat, depth, fold) },
        { sig: j, right: false, front: s.front[0], back: s.back[1], x, angle: 180 * (1 - fold), z: z + mix(flat, -depth, fold) },
      ];
    }),
  );
}

const HOLES = [18, 44, 70, 96]; // дырочки по сгибу — на одной высоте во всех тетрадях

/** Путь нитки: [тетрадь, дырочка] → следующая; inside — стежок внутри тетради. */
export const STITCHES = (() => {
  const path = [];
  sigs.forEach((_, j) => {
    const order = j % 2 ? [3, 2, 1, 0] : [0, 1, 2, 3]; // туда, обратно, снова туда
    if (j) path.push({ from: [j - 1, order[0]], to: [j, order[0]], inside: false }); // переход в соседнюю тетрадь
    for (let k = 0; k < 3; k++) path.push({ from: [j, order[k]], to: [j, order[k + 1]], inside: k % 2 === 0 });
  });
  return path;
})();

export const book = {
  title: 'Как собрать книгу из тетрадей — в движении',
  lead: 'Нажимайте «Дальше» и повторяйте со своими листами.',
  steps: [
    ['Разложите листы по тетрадям', 'В примере 24 страницы: три тетради по 2 листа, каждая своего цвета. Какие листы в какой тетради — написано в памятке. Печать с двух сторон.'],
    ['Согните каждую отдельно', 'Не всю пачку сразу, а по одной тетради: левую половину назад. Вышли три тонкие книжечки.'],
    ['Поставьте по порядку', 'Тетради 1, 2 и 3 друг за другом, сгибами в одну сторону. Выровняйте.'],
    ['Прошейте', 'Проколите сгибы шилом, дырочки на одной высоте. Нитка идёт вдоль сгиба: внутрь, наружу, снова внутрь. У края переходит в соседнюю тетрадь. Пунктир — нитка внутри. Концы завяжите.', 6000],
    ['Проклейте корешок', 'Сожмите тетради вплотную. Промажьте корешок клеем ПВА, сверху приложите полоску ткани или марли. Дайте высохнуть.'],
    ['Наденьте обложку', 'Приклейте обложку к корешку и загните вокруг книги. Готово.'],
  ],
  build(add) {
    const halves = bookHalves(0).map((h) => add(`fold-page tint-${h.sig}`, pageHtml(h.front, h.back, 0)));
    const labels = sigs.map((s) => add('fold-label big', `тетрадь ${s.number}`));
    const spines = sigs.map((s, j) => add(`fold-spine tint-${j}`, `<i>${s.number}</i>`));
    for (const el of spines) el.style.width = `${THICK}px`;
    const glue = add('fold-glue', '');
    const thread = add('fold-thread', `<svg width="120" height="${H}" viewBox="-60 0 120 ${H}"></svg>`);
    const svg = thread.firstChild;
    const mk = (tag, cls) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      el.setAttribute('class', cls);
      svg.append(el);
      return el;
    };
    const set = (el, attrs) => Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v.toFixed(2)));
    const holes = sigs.flatMap((_, j) => HOLES.map((y) => ({ j, y, el: mk('circle', 'ft-hole') })));
    const lines = STITCHES.map((s) => mk('line', s.inside ? 'ft-in' : 'ft-out'));
    const needle = mk('circle', 'ft-needle');
    const cover = [add('fold-cover', '<b>Моя книга</b>'), add('fold-cover', ''), add('fold-cover', '')]; // перед, корешок, зад

    return (t) => {
      bookHalves(t).forEach((h, i) => {
        const d = dir(h.angle);
        const hinge = [h.x, 0, h.z];
        if (h.right) place(halves[i], hinge, d);
        else place(halves[i], hinge.map((c, k) => c + W * d[k]), d.map((c) => -c));
      });
      labels.forEach((el, j) => {
        const shift = mix(-80, -40, clamp(t)); // подпись — под серединой тетради
        el.style.opacity = 1 - clamp((t - 1) * 6);
        el.style.transform = `translate3d(${sigX(t, j) + shift}px,${H + 8}px,0)`;
      });
      const apart = clamp((t - 1) * 2);
      spines.forEach((el, j) => {
        place(el, [sigX(t, j) - 0.5, 0, sigZ(t, j) * apart - THICK / 2], [0, 0, 1]);
        el.style.opacity = clamp((t - 0.85) * 8);
      });

      // Шитьё: первая треть шага — книга поворачивается корешком, дальше тянется нитка.
      const sew = clamp((t - 2.3) / 0.7) * STITCHES.length;
      place(thread, [-1.6, 0, -60], [0, 0, 1]);
      thread.style.opacity = clamp((t - 2.15) * 8);
      const point = ([j, k]) => [sigZ(t, j), HOLES[k]];
      holes.forEach((h) => set(h.el, { cx: sigZ(t, h.j), cy: h.y, r: 1.5 }));
      let head = point(STITCHES[0].from);
      STITCHES.forEach((s, i) => {
        const k = clamp(sew - i);
        const a = point(s.from);
        const b = point(s.to);
        const end = [mix(a[0], b[0], k), mix(a[1], b[1], k)];
        if (k > 0) head = end;
        set(lines[i], { x1: a[0], y1: a[1], x2: end[0], y2: end[1] });
        lines[i].style.opacity = k > 0 ? 1 : 0;
      });
      set(needle, { cx: head[0], cy: head[1], r: 2.6 });
      needle.style.opacity = t < 2.999 ? 1 : 0;

      const total = THICK * sigs.length + 3;
      glue.style.width = `${total}px`;
      place(glue, [-2.2, 4, -total / 2], [0, 0, 1], [0, Math.max(0.001, clamp((t - 3.6) / 0.35)), 0]);
      glue.style.opacity = t > 3.6 ? 0.92 : 0;

      // Обложка: подъезжает раскрытой к корешку, потом стороны загибаются вокруг блока.
      const come = clamp((t - 4) * 2);
      const wrap = clamp((t - 4) * 2 - 1);
      const x = -3.4 - 70 * (1 - come);
      const z = total / 2 + 1;
      const front = dir(-90 * (1 - wrap));
      const back = dir(90 * (1 - wrap));
      const wide = W + 8; // обложка чуть больше блока
      cover[0].style.width = cover[2].style.width = `${wide}px`;
      cover[1].style.width = `${2 * z}px`;
      place(cover[0], [x, -3, z], front);
      place(cover[1], [x, -3, -z], [0, 0, 1]);
      place(cover[2], [x + wide * back[0], -3, -z + wide * back[2]], back.map((c) => -c));
      cover.forEach((el) => (el.style.opacity = clamp((t - 4) * 5)));

      const c = t > 1 && t < 2 ? 1 + clamp((t - 1.5) * 2) : t; // поворот — когда тетради уже съезжаются
      return {
        scale: at(c, [1.06, 1.45, 1.9, 2.3, 2.3, 2]),
        rx: at(c, [-26, -16, -16, -6, -10, -14]),
        ry: at(c, [0, 10, 42, 74, 54, 34]),
        x: at(c, [0, 38, 30, 0, 8, 34]),
        y: at(c, [64, 62, 56, 56, 56, 56]),
      };
    };
  },
};
