// Рамка со штампом: ГОСТ Р 2.104-2023 (формы 1, 2 и 2а) и школьный штамп 145 × 22 мм.
// Один расчёт для экрана, PDF и Word. Места — в миллиметрах, размер букв — в пунктах, как в Word.
import { shirina } from './shirina.js';
import { shirina as arial } from './shirina-arial.js';

export const PT = 25.4 / 72;
export const LISTY = { a4: [210, 297], 'a4-lezha': [297, 210], a3: [420, 297] };
/** Слева поле для подшивки 20 мм, с остальных сторон 5 мм. */
export const ramka = (format) => { const [w, h] = LISTY[format]; return { x: 20, y: 5, w: w - 25, h: h - 10 }; };

/** Что лежит в файле: штамп первого листа и следующих. formaty — на каких листах бывает. */
export const VIDY = {
  zapiska: { imya: 'Пояснительная записка', listy: ['forma2', 'forma2a'], formaty: ['a4'] },
  dalshe: { imya: 'Следующие листы', listy: ['forma2a'], formaty: ['a4'] },
  chertezh: { imya: 'Чертёж', listy: ['forma1'], formaty: ['a4', 'a4-lezha', 'a3'] },
  shkola: { imya: 'Школьный чертёж', listy: ['shkola'], formaty: ['a4', 'a4-lezha'] },
  pusto: { imya: 'Рамка без штампа', listy: ['pusto'], formaty: ['a4', 'a4-lezha', 'a3'] },
};

const POLE = 0.9; // от линии до букв с каждой стороны, мм
/** Самые крупные буквы, при которых текст входит в клетку целиком. Меряем по Arial: он в Word и шире, чем PT Sans на экране. Неразрывный пробел не рвём. */
export function vmestit(t, w, h, r) {
  for (; ; r -= 0.5) {
    const stroki = [];
    const dl = (s) => arial(s, r * PT);
    for (const slovo of t.trim().split(/[ \t\n]+/)) {
      const last = stroki.at(-1);
      if (last !== undefined && dl(`${last} ${slovo}`) <= w - 2 * POLE) stroki[stroki.length - 1] = `${last} ${slovo}`;
      else stroki.push(slovo);
    }
    if (r <= 4 || (stroki.length * r * PT * 1.2 <= h - 0.4 && stroki.every((s) => dl(s) <= w - 2 * POLE))) return { r, stroki };
  }
}

/** Клетка: угол и размер, текст, наибольшие буквы, вид: l — слева, id — что вписать в Word вместо числа. */
const k = (x, y, w, h, t = '', r = 8, eshche = {}) => ({ x, y, w, h, t: String(t ?? ''), r, ...eshche });
const KOLONKI = [['Изм.', 0, 7], ['Лист', 7, 10], ['№ докум.', 17, 23], ['Подп.', 40, 15], ['Дата', 55, 10]];
/** Левая часть форм 1 и 2: пустые строки изменений, строка с названиями колонок, строки подписей. */
const podpisi = (pustyh, roli) => [
  ...Array.from({ length: pustyh }, (_, i) => KOLONKI.map(([, x, w]) => k(x, i * 5, w, 5))).flat(),
  ...KOLONKI.map(([t, x, w]) => k(x, pustyh * 5, w, 5, t)),
  ...roli.flatMap(([rol, kto], i) => { const y = (pustyh + 1 + i) * 5; return [k(0, y, 17, 5, rol, 8, { l: 1 }), k(17, y, 23, 5, kto, 9, { l: 1 }), k(40, y, 15, 5), k(55, y, 10, 5)]; }),
];
const lit = (d, y, h) => [d.lit, '', ''].map((t, i) => k(135 + i * 5, y, 5, h, t, 9));

/** Штампы. pustyh — сколько пустых строк над названиями колонок: по ним видно, какие линии тонкие. */
export const FORMY = {
  forma1: (d) => ({ w: 185, h: 55, pustyh: 4, kletki: [
    ...podpisi(4, [['Разраб.', d.razrab], ['Пров.', d.prov], ['Т. контр.', d.tkontr], ['', ''], ['Н. контр.', d.nkontr], ['Утв.', d.utv]]),
    k(65, 0, 120, 15, d.shifr, 20), k(65, 15, 70, 25, d.nazvanie, 18), k(65, 40, 70, 15, d.material, 13),
    k(135, 15, 15, 5, 'Лит.'), k(150, 15, 17, 5, 'Масса'), k(167, 15, 18, 5, 'Масштаб'),
    ...lit(d, 20, 15), k(150, 20, 17, 15, d.massa, 13), k(167, 20, 18, 15, d.masshtab, 13),
    k(135, 35, 20, 5, `Лист ${d.list ?? ''}`, 8, { l: 1 }), k(155, 35, 30, 5, `Листов ${d.listov ?? ''}`, 8, { l: 1 }), k(135, 40, 50, 15, d.org, 13),
  ] }),
  forma2: (d) => ({ w: 185, h: 40, pustyh: 2, kletki: [
    ...podpisi(2, [['Разраб.', d.razrab], ['Пров.', d.prov], ['', ''], ['Н. контр.', d.nkontr], ['Утв.', d.utv]]),
    k(65, 0, 120, 15, d.shifr, 20), k(65, 15, 70, 25, d.nazvanie, 16),
    k(135, 15, 15, 5, 'Лит.'), k(150, 15, 15, 5, 'Лист'), k(165, 15, 20, 5, 'Листов'),
    ...lit(d, 20, 5), k(150, 20, 15, 5, d.list, 9, { id: 'list' }), k(165, 20, 20, 5, d.listov, 9, { id: 'listov' }), k(135, 25, 50, 15, d.org, 13),
  ] }),
  forma2a: (d) => ({ w: 185, h: 15, pustyh: 2, kletki: [
    ...podpisi(2, []), k(65, 0, 110, 15, d.shifr, 20), k(175, 0, 10, 5, 'Лист'), k(175, 5, 10, 10, d.list, 12, { id: 'list' }),
  ] }),
  shkola: (d) => ({ w: 145, h: 22, pustyh: 0, kletki: [
    k(0, 0, 25, 7, 'Чертил', 11, { l: 1 }), k(25, 0, 30, 7, d.razrab, 11, { l: 1 }), k(55, 0, 15, 7, d.data, 8),
    k(0, 7, 25, 7, 'Проверил', 11, { l: 1 }), k(25, 7, 30, 7, d.prov, 11, { l: 1 }), k(55, 7, 15, 7),
    k(70, 0, 75, 14, d.nazvanie, 18), k(0, 14, 70, 8, d.org, 11), k(70, 14, 35, 8, d.material, 11), k(105, 14, 20, 8, d.masshtab, 11), k(125, 14, 20, 8, d.nomer, 11),
  ] }),
  pusto: () => ({ w: 0, h: 0, pustyh: 0, kletki: [] }),
};
/** Тонкая ли линия: между строками подписей и изменений — да, вокруг названий колонок — нет. */
export const tonkaya = ({ w, h, pustyh }, y, x2) => w === 185 && x2 <= 65 && y > 0 && y < h && y !== pustyh * 5 && y !== pustyh * 5 + 5;

/** Графы слева от рамки, снизу вверх: их заполняет архив, в учебных работах чаще не нужны. */
export const BOK = [['Инв. № подл.', 25], ['Подп. и дата', 35], ['Взам. инв. №', 25], ['Инв. № дубл.', 25], ['Подп. и дата', 35]];
export const VERH = { w: 70, h: 14 }; // графа 26 на чертеже: обозначение вверх ногами, одной строкой
export const vStroku = (t) => String(t ?? '').trim().replace(/\s+/g, '\u00a0');

/** Где на листе штамп: правый нижний угол рамки. */
export const mesto = (format, { w, h }) => { const r = ramka(format); return { x: r.x + r.w - w, y: r.y + r.h - h }; };
export const nomerNaListe = (vid, d, i) => (/^\d+$/.test(d.list ?? '') ? String(Number(d.list) + i) : i ? '' : d.list);

/** Весь лист: прямоугольники { x, y, w, h, t — толщина, tonko — какие стороны тонкие } и строки { t, x, y, size, w, ug } в мм.
 * mera — ширина букв того шрифта, которым рисуем: PDF пишет PT Sans, экран — Arial, как Word. */
export function list(vid, i, format, d, { bok = false, mera = shirina } = {}) {
  const [W, H] = LISTY[format];
  const forma = VIDY[vid].listy[Math.min(i, VIDY[vid].listy.length - 1)];
  const sh = FORMY[forma]({ ...d, list: nomerNaListe(vid, d, i) });
  const m = mesto(format, sh);
  const linii = [];
  const stroki = [];
  const pryam = (x, y, w, h, tonko = () => false) => linii.push([x, y, x + w, y, tonko(y)], [x + w, y, x + w, y + h], [x, y + h, x + w, y + h, tonko(y + h)], [x, y, x, y + h]);
  const r = ramka(format);
  pryam(r.x, r.y, r.w, r.h);
  /** Текст в клетке; ug — поворот по часовой стрелке. */
  const napisat = (c, x, y, ug = 0) => {
    if (!c.t.trim()) return;
    const [w, h] = ug === -90 ? [c.h, c.w] : [c.w, c.h];
    const v = vmestit(c.t, w, h, c.r);
    const size = v.r * PT;
    v.stroki.forEach((t, n) => {
      const dl = mera(t, size);
      const dx = c.l ? -w / 2 + POLE : -dl / 2;
      const dy = (n - (v.stroki.length - 1) / 2) * size * 1.15 + size * 0.35;
      const [cx, cy] = [x + c.w / 2, y + c.h / 2];
      const [px, py] = ug === -90 ? [cx + dy, cy - dx] : ug === 180 ? [cx - dx, cy - dy] : [cx + dx, cy + dy];
      stroki.push({ t, x: px, y: py, size, w: dl, ug });
    });
  };
  for (const c of sh.kletki) {
    pryam(m.x + c.x, m.y + c.y, c.w, c.h, (y) => tonkaya(sh, Math.round(y - m.y), c.x + c.w));
    napisat(c, m.x + c.x, m.y + c.y);
  }
  if (forma === 'forma1') { pryam(20, 5, VERH.w, VERH.h); napisat({ ...VERH, t: vStroku(d.shifr), r: 14 }, 20, 5, 180); }
  if (bok) {
    let y = H - 5;
    for (const [t, h] of BOK) { y -= h; pryam(8, y, 5, h); pryam(13, y, 7, h); napisat({ w: 5, h, t, r: 8 }, 8, y, -90); }
  }
  const vidno = new Map(); // соседние клетки дают одну линию дважды: оставляем одну
  for (const [x1, y1, x2, y2, tonko] of linii) vidno.set([x1, y1, x2, y2].map((x) => x.toFixed(2)).join(), { x1, y1, x2, y2, t: tonko ? 0.2 : 0.5 });
  return { W, H, linii: [...vidno.values()], stroki };
}
