// Фото в рамке: где на листе лежит снимок, что из него видно и как карточки ложатся на печать. Всё в миллиметрах.
import { RAMKI, razmery } from './ramki.js';

/** Окно для фото: край снимка прячется под рисунком рамки. */
export function okno(id, lezha) {
  const [W, H] = razmery(lezha);
  const [l, p, v, n] = RAMKI[id].f[lezha ? 1 : 0];
  return { x: l, y: v, w: W - l - p, h: H - v - n };
}
export const BLIZHE = 5; // во сколько раз можно приблизить

/** Во сколько раз уменьшить снимок, чтобы вошёл в окно целиком. 1 — закрывает всё окно. */
export const celikom = (foto, o) => Math.min(o.w / foto.w, o.h / foto.h) / Math.max(o.w / foto.w, o.h / foto.h);

/** Место снимка: mash — приближение, x и y — сдвиг середины в мм. Пустых полос не остаётся, пока снимок больше окна. */
export function ulozhit(foto, o, { mash = 1, x = 0, y = 0 } = {}) {
  const m = Math.min(BLIZHE, Math.max(celikom(foto, o), mash));
  const k = Math.max(o.w / foto.w, o.h / foto.h) * m;
  const [w, h] = [foto.w * k, foto.h * k];
  const vPredelah = (sdvig, razmer, okna) => { const zapas = Math.max(0, (razmer - okna) / 2); return Math.min(zapas, Math.max(-zapas, sdvig)); };
  const [sx, sy] = [vPredelah(x, w, o.w), vPredelah(y, h, o.h)];
  return { mash: m, sdvigX: sx, sdvigY: sy, x: o.x + (o.w - w) / 2 + sx, y: o.y + (o.h - h) / 2 + sy, w, h };
}

/** Видимая часть снимка: откуда взять (точки снимка) и куда положить (мм). */
export function vidno(foto, o, mesto) {
  const [x1, y1] = [Math.max(o.x, mesto.x), Math.max(o.y, mesto.y)];
  const [x2, y2] = [Math.min(o.x + o.w, mesto.x + mesto.w), Math.min(o.y + o.h, mesto.y + mesto.h)];
  const k = foto.w / mesto.w;
  return { otkuda: { x: (x1 - mesto.x) * k, y: (y1 - mesto.y) * k, w: (x2 - x1) * k, h: (y2 - y1) * k }, kuda: { x: x1, y: y1, w: x2 - x1, h: y2 - y1 } };
}

/** Сколько карточек на листе А4: одна во весь лист, две по А5 или четыре под фоторамку 10 × 15. */
export function naListe(skolko, lezha) {
  const [W, H] = razmery(lezha);
  if (skolko === 1) return { list: [W, H], mesta: [{ x: 0, y: 0, w: W, h: H }] };
  if (skolko === 4) return { list: [W, H], mesta: [0, 1, 2, 3].map((i) => ({ x: (i % 2) * (W / 2), y: i > 1 ? H / 2 : 0, w: W / 2, h: H / 2 })) };
  // две: лист поворачивается, стоячие карточки рядом, лежачие одна под другой
  return { list: [H, W], mesta: lezha ? [0, W / 2].map((y) => ({ x: 0, y, w: H, h: W / 2 })) : [0, H / 2].map((x) => ({ x, y: 0, w: H / 2, h: W })) };
}
