// Картинки листов школьного проекта: панель с закруглёнными углами, столбик значков, обложка.
import { figura, spiskom, vSvg } from '../../site/js/engine/semya.js';
import { dannye } from './lyudi.mjs';
import { scena } from './poetapno.mjs';
import { ZNACHKI } from './proekt-znachki.mjs';

const LINIYA = 1.1; // толщина контура в рисунке 297 × 181
const LYUDI = dannye();
let nomer = 0;

/** P — модуль проекта (proekt-<имя>.mjs): LISTY, RISUNKI, scenaDlya(), а ещё OBLOZHKA и ZNACHKI, если они свои.
 *  У сцены кроме sostav, niz и verh бывают: razmer — [ширина, высота]; sdvig — сколько миллиметров срезать сверху; lyudi — [человек, середина, линия ног, рост] из сборщика семьи; pered — поверх всего. */
export function risovalka(P) {
  const risunki = P.RISUNKI;
  const chelovek = ([o, x, niz, rost], cvetno) => { const q = figura(LYUDI, o); const k = rost / 100; return vSvg(spiskom(q.chasti, [x - 50 * k, niz - q.niz * k, k], { cvetno, lw: LINIYA })); };
  const sloy = (sc, cvetno) => scena({ sostav: [], ...sc }, risunki, cvetno, LINIYA);
  const risunokSceny = ({ sdvig, ...sc }, cvetno) => (sdvig ? `<g transform="translate(0 ${-sdvig})">${risunokSceny(sc, cvetno)}</g>` : sc.lyudi ? sloy({ niz: sc.niz }, cvetno) + sc.lyudi.map((q) => chelovek(q, cvetno)).join('') + sloy({ sostav: sc.sostav, verh: sc.verh }, cvetno) : sloy(sc, cvetno)) + (sc.pered ? sloy({ verh: sc.pered }, cvetno) : '');
  /** Рисунок в рамке: углы закруглены, края не вылезают. */
  function panel(sc, cvetno, w, h) {
    const id = `ugly${++nomer}`;
    return `<defs><clipPath id="${id}"><rect x=".6" y=".6" width="${w - 1.2}" height="${h - 1.2}" rx="9"/></clipPath></defs><g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="#fff"/>${risunokSceny(sc, cvetno)}</g><rect x=".6" y=".6" width="${w - 1.2}" height="${h - 1.2}" rx="9" fill="none" stroke="#222" stroke-width="1.200"/>`;
  }
  const znachok = (id, cvetno) => scena((P.ZNACHKI ?? ZNACHKI)[id], risunki, cvetno, 1.7);
  /** Имя картинки → [ширина, высота, рисунок] в миллиметрах. */
  function risunok(imya, cvetno) {
    if (imya.startsWith('z-')) return [36, 36, `<svg x="0" y="0" width="36" height="36" viewBox="-2 -2 104 104">${znachok(imya.slice(2), cvetno)}</svg>`]; // отдельный значок
    const karty = P.LISTY.find((l) => l.id === imya && !l.znaki)?.karty;
    if (imya === 'oblozhka' && P.OBLOZHKA) return [297, 210, panel(P.OBLOZHKA, cvetno, 297, 210)];
    if (karty) return [36, 234, karty.map(([, , id], i) => `<svg x="0" y="${(234 / karty.length) * i}" width="36" height="36" viewBox="-2 -2 104 104">${znachok(id, cvetno)}</svg>`).join('')];
    const sc = P.scenaDlya(imya);
    const [w, h] = sc.razmer ?? [297, 181];
    return [w, h, panel(sc, cvetno, w, h)];
  }
  /** Картинка на своём месте листа — для vSvg(). */
  const kartinka = (q, cvetno) => { const [w, h, r] = risunok(q.kart, cvetno); return `<svg x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" viewBox="0 0 ${w} ${h}">${r}</svg>`; };
  return { risunok, kartinka, znachok };
}
