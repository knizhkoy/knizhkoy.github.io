// Лист А4 «Читательский дневник»: один и тот же для готовых листов и для PDF со своим мнением.
import { geroiStroka, godStroka } from './krat.js';
import { shirina } from './shirina.js';

const OTV = '#b30062';
const X0 = 14;
const W = 182;
export const MIN = 4.8; // мельче на листах не печатаем

const slovo = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => slovo(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const pole = (x, y, w, h, fill) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: '#222222', lw: 0.3 });

export const razbit = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).split(/\s+/).filter(Boolean)) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};

/** Заголовок: длинное название уменьшается, а если не помогло – встаёт в две строки. */
export const zag = (t, pod) => {
  let size = 7.4;
  while (size > 5.8 && shirina(t, size, true) > W) size -= 0.2;
  const st = razbit(t, W, size, true);
  return [
    ...st.map((s, i) => slovo(s, 105, (st.length > 1 ? 13 : 17) + i * size * 1.15, size)),
    slovo(pod, 105, 26, MIN, { c: '#444444' }),
  ];
};

const STROK = [1, 1, 3, 7, 3, 5, 2]; // строк в пустом бланке

/** K – книга (для пустого бланка без книги – null), pustoy – только линейки, mnenie – своё мнение ученика. */
export function dnevnikList(K, { pustoy = false, mnenie = '' } = {}) {
  const vse = [
    ['Автор', K && `${K.avtorPolno} (${K.avtorGody})`],
    ['Название, жанр, год', K && `«${K.nazvanie}», ${K.rod}, ${godStroka(K)}`],
    ['Главные герои', K && geroiStroka(K)],
    ['О чём произведение', K && K.dnevnik.sut],
    ['Главная мысль', K && K.mysl],
    ['Что запомнилось и почему', K && (String(mnenie).trim() || K.dnevnik.mnenie)],
    ['Цитата', K?.citaty.length ? `«${K.citaty[0].t}»` : ''],
  ];
  const polya = pustoy ? vse : vse.filter(([, t]) => t); // без цитат строки «Цитата» в готовой записи нет
  const nazv = K ? K.nazvanie : 'Читательский дневник';
  const verh = 36;
  const niz = 280;
  if (pustoy) {
    const out = zag(K ? `${nazv}: бланк для дневника` : 'Бланк читательского дневника', 'Прочитай произведение и заполни своими словами');
    const shag = (niz - verh - polya.length * 6.5) / STROK.reduce((a, b) => a + b, 0);
    let y = verh;
    polya.forEach(([imya], i) => {
      out.push(levo(imya, X0, y, 5.2, { zhirno: true, c: OTV }));
      for (let k = 1; k <= STROK[i]; k += 1) out.push(liniya(X0, y + k * shag, X0 + W, y + k * shag));
      y += STROK[i] * shag + 6.5;
    });
    return out;
  }
  const out = zag(`${nazv}: читательский дневник`, 'Готовая запись. Перепиши своими словами и добавь своё мнение');
  for (const skolko of [polya.length, 6]) {
    for (let k = 5.8; k >= MIN - 0.001; k -= 0.05) {
      const shag = k * 1.34;
      const bloki = polya.slice(0, skolko).map(([imya, t]) => [imya, razbit(t, W - 8, k)]);
      const nuzhno = bloki.reduce((s, [, st]) => s + st.length * shag + 13, 0);
      if (verh - 4 + nuzhno > niz + 5) continue;
      const zapas = Math.min(polya.length < 7 ? 15 : 7, (niz + 5 - (verh - 4 + nuzhno)) / bloki.length);
      let y = verh;
      for (const [imya, st] of bloki) {
        const h = st.length * shag + 3.6 + zapas * 0.5;
        out.push(levo(imya, X0, y, 5.2, { zhirno: true, c: OTV }), pole(X0, y + 2, W, h, '#fffdf3'));
        st.forEach((s, i) => out.push(levo(s, X0 + 4, y + 2 + zapas * 0.25 + 1 + k + i * shag, k)));
        y += h + 9.4 + zapas * 0.5;
      }
      return out;
    }
  }
  throw new Error(`${nazv}: дневник не помещается на лист`);
}
