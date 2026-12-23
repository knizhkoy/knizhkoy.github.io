// Картинки листов школьного проекта: панель с закруглёнными углами, столбик значков, обложка.
import { scena } from './poetapno.mjs';
import { ZNACHKI } from './proekt-znachki.mjs';

const LINIYA = 1.1; // толщина контура в рисунке 297 × 181
let nomer = 0;

/** P — модуль проекта (proekt-<имя>.mjs): LISTY, OBLOZHKA, RISUNKI, scenaDlya(). */
export function risovalka(P) {
  /** Рисунок в рамке: углы закруглены, края не вылезают. */
  function panel(sc, cvetno, w, h) {
    const id = `ugly${++nomer}`;
    return `<defs><clipPath id="${id}"><rect x=".6" y=".6" width="${w - 1.2}" height="${h - 1.2}" rx="9"/></clipPath></defs><g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="#fff"/>${scena(sc, P.RISUNKI, cvetno, LINIYA)}</g><rect x=".6" y=".6" width="${w - 1.2}" height="${h - 1.2}" rx="9" fill="none" stroke="#222" stroke-width="1.200"/>`;
  }
  const znachok = (id, cvetno) => scena(ZNACHKI[id], P.RISUNKI, cvetno, 1.7);
  /** Имя картинки → [ширина, высота, рисунок] в миллиметрах. */
  function risunok(imya, cvetno) {
    const karty = P.LISTY.find((l) => l.id === imya)?.karty;
    if (imya === 'oblozhka') return [297, 210, panel(P.OBLOZHKA, cvetno, 297, 210)];
    if (karty) return [36, 234, karty.map(([, , id], i) => `<svg x="0" y="${(234 / karty.length) * i}" width="36" height="36" viewBox="-2 -2 104 104">${znachok(id, cvetno)}</svg>`).join('')];
    return [297, 181, panel(P.scenaDlya(imya), cvetno, 297, 181)];
  }
  /** Картинка на своём месте листа — для vSvg(). */
  const kartinka = (q, cvetno) => { const [w, h, r] = risunok(q.kart, cvetno); return `<svg x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" viewBox="0 0 ${w} ${h}">${r}</svg>`; };
  return { risunok, kartinka, znachok };
}
