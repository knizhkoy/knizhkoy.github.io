// Нарисованные герои с чёрным контуром (scripts/risunki/<папка>/<имя>.json и .jpg) как фигуры: годятся для всех листов из kontury.mjs — крупно, размеры, сетка, гирлянда, трафарет, четыре листа.
// Режимы: kontur — только внешний край, упрощённый для ножниц; chb — раскраска; cvet — цветной.
import { readFileSync } from 'node:fs';
import { f, vpisat } from './kontury.mjs';

let nomer = 0;
export const risovannaya = (dir, name) => {
  const { k, w, h, pad, cx, verh, d, kray, sil } = JSON.parse(readFileSync(`scripts/risunki/${dir}/${name}.json`, 'utf8'));
  const jpg = `data:image/jpeg;base64,${readFileSync(`scripts/risunki/${dir}/${name}.jpg`).toString('base64')}`;
  const put = (path, extra) => `<path transform="scale(${Number((1 / k).toFixed(5))})" d="${path}" ${extra}/>`;
  const liniya = (lw) => `stroke="#222" stroke-width="${f(lw * k * 1.3)}" stroke-linejoin="round"`;
  return {
    x: pad - 2, y: pad - 2, w: w - 2 * pad + 4, h: h - 2 * pad + 4, tela: [], cx, verh,
    risunok: (rezhim, lw) => {
      if (rezhim === 'kontur') return put(sil, `fill="#fff" ${liniya(lw)}`);
      if (rezhim === 'chb') return put(kray, 'fill="#fff"') + put(d, 'fill="#111" fill-rule="evenodd"');
      const id = `rg${++nomer}`;
      return `<clipPath id="${id}">${put(kray, '')}</clipPath><image href="${jpg}" width="${w}" height="${h}" clip-path="url(#${id})"/>`;
    },
    /** Белая бумажная кайма вокруг, r — в точках рисунка. */
    kayma: (r) => put(kray, `fill="#fff" stroke="#fff" stroke-width="${f(2 * r * k)}" stroke-linejoin="round"`),
    /** Точки простого края — чтобы рисунок стал деталью аппликации. */
    tochki: [...sil.matchAll(/[MC]([^MCZ]*)/g)].map((q) => q[1].trim().split(/[\s,]+/).slice(-2).map((v) => v / k)),
    trafaret: (lw) => put(sil, `fill="#dbe4ec" ${liniya(lw)}`),
  };
};
/** Та же фигура, но смотрит в другую сторону — для оборота игрушки. */
export const naoborot = (fig) => { const g = (s) => `<g transform="translate(${f(2 * fig.x + fig.w)} 0) scale(-1 1)">${s}</g>`; return { ...fig, cx: 2 * fig.x + fig.w - fig.cx, risunok: (r, lw) => g(fig.risunok(r, lw)), trafaret: (lw) => g(fig.trafaret(lw)) }; };
/** Вырезанный из бумаги герой: белая кайма и тень; x — середина, y — земля, h — рост. */
export const naklejka = (fig, x, y, h, rezhim = 'cvet', kayma = 1.6) => {
  const k = h / fig.h;
  return `<g transform="translate(${f(x - (fig.x + fig.w / 2) * k)} ${f(y - (fig.y + fig.h) * k)}) scale(${Number(k.toFixed(4))})" style="filter:drop-shadow(${f(1.2 / k)}px ${f(1.6 / k)}px ${f(1.2 / k)}px #0004)">${fig.kayma(kayma / k)}${fig.risunok(rezhim, 0.6 / k)}</g>`;
};
/** Игрушка в прямоугольнике x, y, w, h: ушко с дырочкой стоит над серединой тяжести, поэтому висит ровно. */
export const sUshkom = (fig, x, y, w, h, m, cvet = '#ffd76b') => {
  const svoboda = 9; // место под ушко, если оно выше головы
  const k = Math.min(w / fig.w, (h - svoboda) / fig.h);
  const [ux, uy] = [x + w / 2 + (fig.cx - fig.x - fig.w / 2) * k, y + svoboda + (h - svoboda - fig.h * k) / 2 + (fig.verh - fig.y) * k];
  return `<path d="M${f(ux - 4.6)} ${f(uy + 3)}V${f(uy - 4)}a4.6 4.6 0 0 1 9.2 0V${f(uy + 3)}Z" fill="${m === 'cvet' ? cvet : '#fff'}" stroke="#222" stroke-width=".6"/><circle cx="${f(ux)}" cy="${f(uy - 4)}" r="1.7" fill="#fff" stroke="#222" stroke-width=".4"/>` + vpisat(fig, x, y + svoboda, w, h - svoboda, m, 0.6);
};
