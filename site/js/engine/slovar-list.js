// Листы А4 со словарными словами: пропуски, списать, диктант, карточки, список. Один набор частей идёт на экран и в PDF.
import { shirina } from './shirina.js';

const [TUSH, SER, KRASN] = ['#222222', '#777777', '#c2185b'];
const ok = (v) => Number(v.toFixed(2));
const chast = (d, o) => ({ d, m: [0, 0, 1], ...o });
export const linejka = (x1, x2, y, c = '#8a8a8a') => chast(`M${ok(x1)} ${ok(y)}H${ok(x2)}`, { stroke: c, lw: 0.3 });
const GLASNYE = 'аеёиоуыэюя';
const PROPUSK = 0.62; // ширина пустого места в долях размера

/** Ширина слова; propuski — вместо трудных букв пустые места. */
export const shirinaSlova = ({ s, t }, size, propuski, zhirno = true) => [...s].reduce((w, b, i) => w + (propuski && t.includes(i) ? size * PROPUSK : shirina(b, size, zhirno)), 0);
/** Слово на листе: x — левый край. vid: 'propuski', 'trudnye' (трудные буквы цветом и ударение) или 'prosto'. */
export function slovo(q, x, y, size, vid = 'trudnye', c = TUSH) {
  const out = [];
  let [kx, kusok, nachalo, cvet] = [x, '', x, c];
  const sbros = () => { if (kusok.trim()) out.push({ t: kusok, x: ok(nachalo), y: ok(y), size, c: cvet, sleva: true, zhirno: true }); kusok = ''; };
  [...q.s].forEach((b, i) => {
    const trudnaya = q.t.includes(i);
    if (b === ' ') { sbros(); kx += shirina(b, size, true); return; }
    if (vid === 'propuski' && trudnaya) { sbros(); const w = size * PROPUSK; out.push(linejka(kx + w * 0.1, kx + w * 0.9, y + size * 0.05, '#555555')); kx += w; nachalo = kx; return; }
    const nuzhen = vid === 'trudnye' && trudnaya ? KRASN : c;
    if (nuzhen !== cvet || !kusok) { sbros(); nachalo = kx; cvet = nuzhen; }
    kusok += b;
    const w = shirina(b, size, true);
    if (vid === 'trudnye' && i === q.u && b !== 'ё') { const cx = kx + w / 2; const v = b === b.toUpperCase() ? 0.76 : 0.57; out.push(chast(`M${ok(cx - size * 0.03)} ${ok(y - size * v)}L${ok(cx + size * 0.09)} ${ok(y - size * (v + 0.13))}`, { stroke: TUSH, lw: ok(size * 0.05) })); }
    kx += w;
  });
  sbros();
  return out;
}
const vPole = (q, size, w, propuski) => ok(Math.min(size, (size * w) / shirinaSlova(q, size, propuski)));

const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };
const shapka = (nazvanie, chto) => [
  { t: nazvanie, x: 105, y: 18, size: ok(Math.min(8.6, (8.6 * 184) / shirina(nazvanie, 8.6, true))), c: TUSH },
  { t: chto, x: 105, y: 25.6, size: ok(Math.min(4.6, (4.6 * 184) / shirina(chto, 4.6, true))), c: SER },
];
const imya = (y) => [{ t: 'Имя', x: 15, y, size: 4.6, c: SER, sleva: true }, linejka(25, 108, y + 0.6), { t: 'Дата', x: 118, y, size: 4.6, c: SER, sleva: true }, linejka(130, 195, y + 0.6)];
const porcii = (slova, n) => Array.from({ length: Math.max(1, Math.ceil(slova.length / n)) }, (_, i) => slova.slice(i * n, (i + 1) * n));

/** «Вставь буквы»: слово с пропусками и строка, чтобы написать целиком. otvety — лист для проверки. */
export function propuski(slova, nazvanie, otvety = true) {
  const listy = porcii(slova, 40).map((chast_, l) => [
    ...shapka(nazvanie, 'Вставь пропущенные буквы, потом напиши слово целиком'), ...imya(36),
    ...chast_.flatMap((q, i) => {
      const [x, y] = [15 + Math.floor(i / 20) * 93, 50 + (i % 20) * 11.9];
      return [{ t: `${l * 40 + i + 1}`, x: x + 3, y, size: 3.6, c: SER }, ...slovo(q, x + 8, y, vPole(q, 6, 40, true), 'propuski'), linejka(x + 50, x + 87, y + 0.8)];
    }), podval]);
  if (otvety) listy.push(...spisok(slova, `${nazvanie}: ответы`, 'Трудные буквы выделены'));
  return listy;
}
/** «Спиши»: слово с ударением и две строки. */
export const spisat = (slova, nazvanie) => porcii(slova, 20).map((ch) => [
  ...shapka(nazvanie, 'Прочитай по слогам, как пишется, закрой слово рукой и напиши по памяти два раза'), ...imya(36),
  ...ch.flatMap((q, i) => { const y = 50 + i * 11.9; return [...slovo(q, 15, y, vPole(q, 6.6, 56)), linejka(76, 132, y + 0.8), linejka(139, 195, y + 0.8)]; }), podval]);
/** Диктант: бланк для ребёнка и лист для взрослого с предложениями. */
export function diktant(slova, nazvanie) {
  return porcii(slova, 20).flatMap((ch, l) => {
    const nomer = slova.length > 20 ? ` ${l + 1}` : '';
    const blank = [
      ...shapka(`Словарный диктант${nomer}`, 'Слушай слово и пиши. Не знаешь букву, оставь место и вернись к слову в конце'), ...imya(36),
      ...ch.flatMap((_, i) => { const [x, y] = [15 + Math.floor(i / 10) * 93, 54 + (i % 10) * 14]; return [{ t: `${i + 1}`, x: x + 3, y, size: 4.6, c: SER }, linejka(x + 9, x + 86, y + 0.8)]; }),
      ...['Верно', 'Ошибок', 'Отметка'].flatMap((t, i) => { const x = 15 + i * 61; return [{ t, x, y: 202, size: 4.8, c: TUSH, sleva: true }, linejka(x + 20, x + 54, 202.8)]; }),
      { t: 'Работа над ошибками: напиши слово три раза и подчеркни трудную букву', x: 15, y: 218, size: 4.8, c: TUSH, sleva: true },
      ...[0, 1, 2, 3, 4].map((i) => linejka(15, 195, 231 + i * 11.5)), podval];
    const shag = 12.2;
    const vzroslomu = [
      ...shapka(`Диктант${nomer}: читает взрослый`, 'Назовите слово, прочитайте предложение и ещё раз слово. Подождите, пока ребёнок допишет'),
      ...ch.flatMap((q, i) => {
        const y = 40 + i * shag;
        const f = q.f ?? '';
        return [{ t: `${i + 1}`, x: 18, y, size: 4.2, c: SER }, ...slovo(q, 24, y, vPole(q, 5.4, 46)), ...(f ? [{ t: f, x: 74, y, size: ok(Math.min(4.6, (4.6 * 121) / shirina(f, 4.6))), c: TUSH, sleva: true }] : [])];
      }), podval];
    return [blank, vzroslomu];
  });
}
/** Карточки 3 × 8: спереди слово с трудными буквами, на обороте оно же с пропусками (зеркально, для печати с двух сторон). */
export function kartochki(slova, oborot = true) {
  const [kol, ryadov, w, h, x0, y0] = [3, 8, 62, 34, 12, 12.5];
  const setka = chast(`${Array.from({ length: kol + 1 }, (_, i) => `M${x0 + i * w} ${y0}v${h * ryadov}`).join('')}${Array.from({ length: ryadov + 1 }, (_, i) => `M${x0} ${y0 + i * h}h${w * kol}`).join('')}`, { stroke: '#b5b5b5', lw: 0.25 });
  return porcii(slova, kol * ryadov).flatMap((ch) => {
    const list = (vid) => [setka, ...ch.flatMap((q, i) => {
      const stolb = vid === 'propuski' ? kol - 1 - (i % kol) : i % kol;
      const p = vid === 'propuski';
      const size = vPole(q, 11, w - 8, p);
      return slovo(q, x0 + (stolb + 0.5) * w - shirinaSlova(q, size, p) / 2, y0 + (Math.floor(i / kol) + 0.5) * h + size * 0.25, size, vid);
    }), { ...podval, y: 291 }];
    return oborot ? [list('trudnye'), list('propuski')] : [list('trudnye')];
  });
}
/** Список с ударениями: столбцов столько, чтобы всё уместилось на лист. */
export function spisok(slova, nazvanie, chto = 'Трудные буквы выделены, ударения расставлены') {
  const kol = slova.length <= 40 ? 2 : slova.length <= 75 ? 3 : 4;
  const naListe = kol * (kol === 2 ? 20 : 25);
  const w = 180 / kol;
  return porcii(slova, naListe).map((ch) => { const ryadov = Math.ceil(ch.length / kol); const shag = Math.min(16, 238 / ryadov); const size = ok(Math.min(shag * 0.6, 9)); return [...shapka(nazvanie, chto), ...ch.flatMap((q, i) => slovo(q, 15 + Math.floor(i / ryadov) * w, 41 + (i % ryadov) * shag, vPole(q, size, w - 4))), podval]; });
}
export const VIDY = { propuski, spisat, diktant, kartochki: (slova) => kartochki(slova), spisok };
