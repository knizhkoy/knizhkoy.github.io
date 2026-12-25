// Лист А4 со своей цепью питания и лист карточек, чтобы её вырезать и собрать. Слова и линии – части для vSvg() и PDF, места картинок отдельно, в миллиметрах.
import { MESTA, ROLI, ZV, bol, obyasnit } from './cepi.js';
import { nadpis, podval, shapka, vPole } from './chasti-list.js';
import { stroki } from './list.js';

const [TUSH, SER, ZHELT] = ['#222222', '#777777', '#f2b600'];
const liniya = (d, stroke, lw) => ({ d, m: [0, 0, 1], stroke, lw });
const ramka = (x, y, w, h, c = '#c9c5b8', lw = 0.4) => liniya(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, c, lw);
const strelkaVniz = (x, y1, y2) => liniya(`M${x} ${y1}V${y2}M${x - 2.6} ${y2 - 3}L${x} ${y2}L${x + 2.6} ${y2 - 3}`, TUSH, 1.1);
const strelkaVpravo = (x1, x2, y) => liniya(`M${x1} ${y}H${x2}M${x2 - 3.4} ${y - 3}L${x2} ${y}L${x2 - 3.4} ${y + 3}`, TUSH, 1.2);
const ok = (v) => Number(v.toFixed(2));

/** Цепь сверху вниз: картинка, имя и роль каждого звена. */
export function listCepi(m, c) {
  const h = Math.min(56, 226 / c.length); const a = ok(h - 11); const x = 24; const y0 = 34;
  const list = [...shapka('Цепь питания', `${MESTA[m][1]}. Стрелка идёт от пищи к тому, кто её ест`)]; const foto = [];
  c.forEach((i, n) => {
    const y = ok(y0 + n * h); const w = 176 - a - 12;
    list.push(ramka(x, y, a, a), nadpis(bol(ZV[i].n), x + a + 10, y + a / 2, vPole(bol(ZV[i].n), 9.4, w, true), TUSH, true), nadpis(ROLI[n], x + a + 10, y + a / 2 + 8.4, 5.2, SER));
    foto.push({ k: ZV[i].k, x: ok(x + 1), y: ok(y + 1), a: ok(a - 2) });
    if (n) list.push(strelkaVniz(ok(x + a / 2), ok(y - 9.4), ok(y - 1.6)));
  });
  const niz = y0 + c.length * h + 3;
  return { list: [...list, ...stroki(obyasnit(m, c), 180, 5.2).map((t, j) => nadpis(t, 15, niz + j * 7, 5.2)), podval], foto };
}
/** Те же звенья карточками вразбивку и стрелки между ними. */
export function listKartochek(m, c) {
  const list = [...shapka('Вырежи и собери цепь питания', `${MESTA[m][1]}. Начни с растения или водоросли, между карточками положи стрелки`)]; const foto = [];
  const ryad = [...c.filter((_, i) => i % 2), ...c.filter((_, i) => i % 2 === 0)]; // порядок не подсказывает ответ
  ryad.forEach((i, n) => {
    const [x, y] = [15 + (n % 3) * 60, 36 + Math.floor(n / 3) * 76];
    list.push(ramka(x, y, 60, 76, '#9a9a9a', 0.3), { t: bol(ZV[i].n), x: x + 30, y: y + 68, size: ok(vPole(bol(ZV[i].n), 6, 54, true)), c: TUSH });
    foto.push({ k: ZV[i].k, x: x + 4, y: y + 4, a: 52 });
  });
  const y = 36 + Math.ceil(c.length / 3) * 76 + 8;
  c.slice(1).forEach((_, n) => { const x = 15 + n * 34; list.push(ramka(x, y, 34, 22, '#9a9a9a', 0.3), { d: `M${x + 3} ${y + 3}H${x + 31}V${y + 19}H${x + 3}Z`, m: [0, 0, 1], fill: '#fff3c9', stroke: ZHELT, lw: 0.3 }, strelkaVpravo(x + 8, x + 26, y + 11)); });
  return { list: [...list, podval], foto };
}
