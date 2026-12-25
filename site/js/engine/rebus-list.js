// Лист с ребусами и лист с ответами, А4 стоя. Один и тот же список частей идёт на экран, в PNG и в PDF: и у готовых листов, и в генераторе.
import { CHISLA, narisovat, norm, prochitat } from './rebus.js';
import { shirina } from './shirina.js';

export const [W, H] = [210, 297];
export const NA_LISTE = 6; // больше ребусов на лист — картинки мельчают
const [VERH, NIZ] = [36, 281];
const [SER, TUSH] = ['#8d8a80', '#222222'];

/** Кегль, при котором строка влезает в ширину w. */
const kegl = (t, w, bolshe) => Math.min(bolshe, (bolshe * w) / shirina(t, bolshe, true));
const liniya = (d, stroke = '#b9b6aa', lw = 0.3) => ({ d, m: [0, 0, 1], stroke, lw });
const podval = { t: 'книжкой.рф', x: W / 2, y: 291, size: 3, c: SER };
const nomer = (n, y) => [{ d: `M12.5 ${y}A5 5 0 1 1 22.5 ${y}A5 5 0 1 1 12.500 ${y}Z`, m: [0, 0, 1], fill: '#f1efe6', stroke: SER, lw: 0.3 }, { t: String(n), x: 17.5, y: y + 1.9, size: 5.4, c: TUSH }];
const bukvySlova = (slovo) => [...slovo.toUpperCase().replace(/[^А-ЯЁ]/g, '')];

/** rebusy — [{ slovo, chasti }]; otvet: 'kletki' — клетка на букву, 'liniya' — черта, '' — ничего. Вернёт листы, на каждом не больше шести. */
export function listy(rebusy, R, { nazvanie = 'Ребусы', cvetno = true, otvet = 'kletki', naListe = NA_LISTE } = {}) {
  const vse = [];
  for (let s = 0; s < rebusy.length; s += naListe) {
    const zdes = rebusy.slice(s, s + naListe);
    const list = [
      { t: nazvanie, x: W / 2, y: 19, size: kegl(nazvanie, 178, 9), c: TUSH },
      { t: 'Имя', x: 13, y: 29.5, size: 4.2, c: SER, sleva: true }, liniya('M22 30H118'),
      { t: 'Класс', x: 126, y: 29.5, size: 4.2, c: SER, sleva: true }, liniya('M139 30H197'),
    ];
    const h = Math.min((NIZ - VERH) / zdes.length, 78);
    zdes.forEach(({ slovo, chasti }, i) => {
      const y = VERH + i * h;
      const dl = bukvySlova(slovo).length;
      const kl = Math.min(8.4, 166 / dl);
      const nizhe = otvet ? kl + 5 : 2;
      if (i) list.push(liniya(`M12 ${y}H198`, '#dcd9cd', 0.25));
      list.push(...nomer(s + i + 1, y + 9), ...narisovat(chasti, R, [28, y + 3.5, 166, h - 3.5 - nizhe], { cvetno, bolshe: 42, lw: 0.55 }));
      const y2 = y + h - kl - 2.8;
      if (otvet === 'kletki') list.push(liniya(Array.from({ length: dl }, (_, j) => `M${111 - (dl * kl) / 2 + j * kl} ${y2}h${kl}v${kl}h${-kl}Z`).join(''), '#77746a', 0.35));
      else if (otvet) list.push(liniya(`M56 ${y2 + kl - 0.6}H166`, '#77746a', 0.4));
    });
    vse.push([...list, podval]);
  }
  return vse;
}

/** Как читается часть: убранные буквы в скобках — «рис + (л)ун(а) + (с)ок». */
function slovami(q) {
  if (q.t) return q.t;
  if (q.n) return `${q.n} (${CHISLA[q.n]})`;
  if (q.nota) return `нота ${q.nota}`;
  if (q.v) return `в ${q.v} ${slovami(q.x)}`;
  if (q.na) return `на ${slovami(q.na)} ${slovami(q.x)}`;
  if (q.pod) return `под ${slovami(q.pod)} ${slovami(q.x)}`;
  const s = q.pere ? [...q.k].reverse().join('') : q.k;
  const [a, sered, b] = [s.slice(0, q.a), s.slice(q.a, s.length - q.b), s.slice(s.length - q.b)];
  return `${q.pere ? `${q.k} наоборот: ` : ''}${a && `(${a})`}${sered}${b && `(${b})`}${q.zam ? `, ${q.zam[0]}\u00a0=\u00a0${q.zam[1]}` : ''}`;
}
export const poyasnit = (chasti) => chasti.map(slovami).join(' + ');
/** Подсказка: что нарисовано, без самого ответа. */
export const chtoNarisovano = (chasti) => chasti.flatMap((q) => (q.k ? [q.k] : [q.na, q.pod, q.x].filter(Boolean).flatMap((x) => (x.k ? [x.k] : []))));

export const stroki = (t, w, size) => { const out = ['']; for (const slovo of t.split(' ')) { const proba = `${out.at(-1)} ${slovo}`.trim(); if (out.at(-1) && shirina(proba, size) > w) out.push(slovo); else out[out.length - 1] = proba; } return out; };
/** Лист с ответами: маленький ребус, слово и как оно получилось. */
export function otvety(rebusy, R, { nazvanie = 'Ребусы', cvetno = true } = {}) {
  const zag = `${nazvanie}: ответы`;
  const vse = [];
  for (let s = 0; s < rebusy.length; s += 12) {
    const zdes = rebusy.slice(s, s + 12);
    const h = Math.min((NIZ - 28) / zdes.length, 34);
    const list = [{ t: zag, x: W / 2, y: 19, size: kegl(zag, 178, 7.5), c: TUSH }];
    zdes.forEach(({ slovo, chasti }, i) => {
      const y = 28 + i * h;
      if (i) list.push(liniya(`M12 ${y}H198`, '#dcd9cd', 0.25));
      const poyas = stroki(poyasnit(chasti), 82, 4.2).slice(0, 4);
      const y2 = y + h / 2 - (poyas.length * 5.4) / 2;
      list.push(...nomer(s + i + 1, y + h / 2), ...narisovat(chasti, R, [27, y + 3, 80, h - 6], { cvetno, bolshe: 20, lw: 0.4 }), { t: slovo.toUpperCase(), x: 114, y: y2 + 2.2, size: Math.min(6.4, kegl(slovo.toUpperCase(), 82, 6.4)), c: cvetno ? '#c2185b' : TUSH, sleva: true, zhirno: true }, ...poyas.map((t, j) => ({ t, x: 114, y: y2 + 8.6 + j * 5.4, size: 4.2, c: '#4a4a55', sleva: true })));
    });
    vse.push([...list, podval]);
  }
  return vse;
}

/** Ребус читается как слово? «Ё» и «е» в ребусах — одна буква. */
export const verno = ({ slovo, chasti }) => norm(prochitat(chasti)) === norm(slovo).replace(/[^а-я]/g, '');
