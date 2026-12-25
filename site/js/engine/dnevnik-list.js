// Листы А4 «Читательский дневник»: страница о книге, список прочитанного, обложка. Один набор частей идёт на экран и в PDF.
import { linejka } from './fonetika-list.js';
import { shirina } from './shirina.js';

const [TUSH, SER, CVET, LINIYA] = ['#222222', '#777777', '#1f5fae', '#b9b9b9'];
const ok = (v) => Number(v.toFixed(2));
export const nadpis = (t, x, y, size = 4.8, c = TUSH, zhirno = false) => ({ t, x: ok(x), y: ok(y), size: ok(size), c, sleva: true, zhirno });
const poCentru = (t, x, y, size, w, c = TUSH) => ({ t, x: ok(x), y: ok(y), size: ok(Math.min(size, (size * w) / Math.max(1, shirina(t, size, true)))), c });
const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };

/** Поля страницы: подпись в форме, подпись на листе. */
export const POLYA = { avtor: 'Автор', nazvanie: 'Название', zhanr: 'Жанр', geroi: 'Главные герои', oChyom: 'О чём', plan: 'План', mysl: 'Главная мысль', slova: 'Новые слова', otzyv: 'Моё мнение', poslovica: 'Пословица', data: 'Дата' };
/** Какие поля на листе и сколько строк оставить, если вписывать от руки. */
export const VIDY = {
  m: { size: 6, shag: 10, polya: [['avtor', 1], ['nazvanie', 1], ['geroi', 2], ['oChyom', 4], ['otzyv', 2]], risunok: 70 },
  s: { size: 4.8, shag: 7.9, polya: [['avtor', 1], ['nazvanie', 1], ['zhanr', 1], ['geroi', 2], ['plan', 4], ['oChyom', 6], ['mysl', 2], ['slova', 3], ['otzyv', 3], ['poslovica', 1]], risunok: 0 },
};
const SHAPKA = ['avtor', 'nazvanie', 'zhanr', 'geroi'];

/** Книга из словарика → поля страницы. */
export const izKnigi = (q) => ({ avtor: q.a, nazvanie: q.n, zhanr: q.z, geroi: q.g, oChyom: q.o, plan: q.plan.map((t, i) => `${i + 1}. ${t}`).join('\n'), mysl: q.m, slova: q.s.map(([a, b]) => `${a}: ${b}`).join('\n'), otzyv: q.v, poslovica: q.p, data: '' });
/** «Только шапка»: остальное ребёнок впишет сам. */
export const tolkoShapka = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, SHAPKA.includes(k) || k === 'data' ? v : '']));

/** Текст по строкам: первая короче на ширину подписи. */
function poStrokam(t, w, otstup, size) {
  const out = [];
  for (const abzac of t.split('\n').map((q) => q.trim()).filter(Boolean)) {
    let s = '';
    for (const slovo of abzac.split(/\s+/)) {
      const proba = s ? `${s} ${slovo}` : slovo;
      if (s && shirina(proba, size) > (out.length ? w : w - otstup)) { out.push(s); s = slovo; } else s = proba;
    }
    out.push(s);
  }
  return out;
}
/** Поля подряд: подпись, текст на линейках, пустые линейки до нужного числа. */
function polyaNaListe(d, vid, { x1, x2, verh }, k) {
  const { size: s0, shag: h0, polya } = VIDY[vid];
  const [size, shag] = [s0 * k, h0 * k];
  const out = []; let y = verh;
  for (const [pole, strok] of polya) {
    const podpis = `${POLYA[pole]}:`;
    const otstup = shirina(podpis, size, true) + size * 0.5;
    const s = poStrokam(d[pole] ?? '', x2 - x1, otstup, size);
    out.push(nadpis(podpis, x1, y, size, CVET, true));
    for (let i = 0; i < Math.max(s.length, s.length ? 1 : strok); i++) {
      const x = i ? x1 : x1 + otstup;
      out.push(linejka(x, x2, y + size * 0.27, LINIYA));
      // Слишком длинное слово без пробелов ужимаем, чтобы не вышло за край
      if (s[i]) out.push(nadpis(s[i], x, y, Math.min(size, (size * (x2 - x)) / shirina(s[i], size))));
      y += shag;
    }
  }
  return { out, niz: y - shag + size * 0.5 };
}
const zvezda = (x, y, r) => ({ d: `M${Array.from({ length: 10 }, (_, i) => { const [a, q] = [(Math.PI * i) / 5 - Math.PI / 2, i % 2 ? r * 0.45 : r]; return `${ok(x + q * Math.cos(a))} ${ok(y + q * Math.sin(a))}`; }).join('L')}Z`, m: [0, 0, 1], fill: '#ffffff', stroke: '#8a8a8a', lw: 0.35 });
const ocenka = (x, y, t = 'Книга понравилась? Закрась звёзды:') => { const s = shirina(t, 4.8); return [nadpis(t, x, y, 4.8, SER), ...[0, 1, 2, 3, 4].map((i) => zvezda(x + s + 8 + i * 9.4, y - 1.6, 4.1))]; };

/** Страница о книге. mesto — где на листе можно писать (для листов с рисованной рамкой). */
export function stranica(d, vid = 's', { x1 = 15, x2 = 195, verh = 34, niz = 282, zagolovok = 'Читательский дневник', nomer = '' } = {}) {
  const shapka = [
    nadpis(zagolovok, x1, verh - 16, 7.6, TUSH, true),
    ...(d.data ? [nadpis(`Дата: ${d.data}`, x2 - shirina(`Дата: ${d.data}`, 4.8), verh - 16, 4.8, TUSH)] : [nadpis('Дата', x2 - 50, verh - 16, 4.8, SER), linejka(x2 - 38, x2, verh - 15.4)]),
    { d: `M${x1} ${verh - 11.6}H${x2}V${verh - 10.4}H${x1}Z`, m: [0, 0, 1], fill: '#ffd200' },
  ];
  const { risunok } = VIDY[vid];
  const zapas = risunok + 9; // внизу строка со звёздами
  let k = 1; let p = polyaNaListe(d, vid, { x1, x2, verh }, k);
  while (p.niz + zapas > niz && k > 0.5) { k -= 0.04; p = polyaNaListe(d, vid, { x1, x2, verh }, k); }
  const y = p.niz + 4; const vys = niz - 10 - y;
  const ramka = vys > (risunok ? 40 : 34) ? [{ d: `M${x1} ${ok(y)}H${x2}V${ok(y + vys)}H${x1}Z`, m: [0, 0, 1], stroke: '#8a8a8a', lw: 0.4 }, nadpis('Мой рисунок', x1 + 3, y + 6, 4.4, SER)] : [];
  return [...shapka, ...p.out, ...ramka, ...ocenka(x1, niz - 1.6), ...(nomer ? [{ t: String(nomer), x: 105, y: 291, size: 4, c: SER }] : []), podval];
}

/** Список прочитанного: 20 строк на листе, вписанные книги сверху. */
export function spisok(knigi = [], { zagolovok = 'Мои прочитанные книги', strok = 20, ocenki = true } = {}) {
  const listov = Math.max(1, Math.ceil(knigi.length / strok)); const [y0, h] = [38, ok(240 / strok)];
  const kol = [15, 25, 49, ocenki ? 153 : 195, 195];
  return Array.from({ length: listov }, (_, l) => [
    poCentru(zagolovok, 105, 18, 8.6, 184),
    { d: `M15 ${y0 - 11}H195V${y0 - 1}H15Z`, m: [0, 0, 1], fill: '#fff3c9' },
    { d: `M15 ${y0 - 11}H195V${ok(y0 - 1 + h * strok)}H15Z${kol.slice(1, ocenki ? 4 : 3).map((x) => `M${x} ${y0 - 11}V${ok(y0 - 1 + h * strok)}`).join('')}${Array.from({ length: strok }, (_, i) => `M15 ${ok(y0 - 1 + i * h)}H195`).join('')}`, m: [0, 0, 1], stroke: '#8a8a8a', lw: 0.3 },
    { t: '№', x: 20, y: y0 - 4.4, size: 4.4, c: TUSH }, { t: 'Дата', x: 37, y: y0 - 4.4, size: 4.4, c: TUSH }, nadpis('Автор и название', 53, y0 - 4.4, 4.4, TUSH, true), ...(ocenki ? [{ t: 'Оценка', x: 174, y: y0 - 4.4, size: 4.4, c: TUSH }] : []),
    ...Array.from({ length: strok }, (_, i) => {
      const y = y0 - 1 + i * h; const q = knigi[l * strok + i]; const n = l * strok + i + 1;
      const t = q ? [q.avtor, q.nazvanie].filter(Boolean).join('. ').replace(/\.\. /, '. ') : '';
      return [{ t: String(n), x: 20, y: ok(y + h * 0.62), size: 4, c: SER },
        ...(q?.data ? [{ t: q.data, x: 37, y: ok(y + h * 0.62), size: ok(Math.min(4, (4 * 22) / shirina(q.data, 4, true))), c: TUSH }] : []),
        ...(t ? [nadpis(t, 53, y + h * 0.62, Math.min(4.8, (4.8 * (kol[3] - 56)) / shirina(t, 4.8)))] : []),
        ...(ocenki ? [0, 1, 2, 3, 4].map((j) => zvezda(158.4 + j * 7.9, y + h / 2, Math.min(3.4, h * 0.36))) : [])];
    }).flat(), podval]);
}

/** Обложки: где лежит картинка [x, y, ширина, высота] и куда ставить слова. */
export const OBLOZHKI = {
  kot: { n: 'Кот на книгах', r: [20, 78, 170, 170], t: [38, 56], im: [262, 274], w: 180 },
  sova: { n: 'Сова с фонарём', r: [20, 78, 170, 170], t: [38, 56], im: [262, 274], w: 180 },
  zamok: { n: 'Книга-замок', r: [20, 78, 170, 170], t: [38, 56], im: [262, 274], w: 180 },
  palatka: { n: 'Палатка', r: [20, 78, 170, 170], t: [38, 56], im: [262, 274], w: 180 },
  kosmos: { n: 'Космос', r: [0, 0, 210, 297], t: [112, 130], im: [160, 174], w: 122 },
  lug: { n: 'Лисёнок на лугу', r: [0, 0, 210, 297], t: [112, 130], im: [160, 174], w: 138 },
};
/** Слова обложки. Без имени остаются линейки. */
export function oblozhka(kakaya, { imya = '', klass = '' } = {}) {
  const { t, im, w } = OBLOZHKI[kakaya];
  const stroka = (chto, y, podpis) => (chto ? [poCentru(chto, 105, y, 10, w)] : [nadpis(podpis, 105 - w / 2 + 6, y, 5, SER), linejka(105 - w / 2 + 6 + shirina(podpis, 5) + 2, 105 + w / 2 - 6, y + 0.8, '#777777')]);
  return [poCentru('Читательский', 105, t[0], 19, w), poCentru('дневник', 105, t[1], 19, w), ...stroka(imya.trim(), im[0], 'Имя'), ...stroka(klass.trim(), im[1], 'Класс')];
}
