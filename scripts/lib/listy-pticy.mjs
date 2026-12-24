// Свои листы темы «Зимующие птицы»: плакаты, поля «Зимуют — улетают», счёт, дневник кормушки, листовка. K — модуль karty-pticy.mjs, m — цветной лист или контур.
import { chelovek, kvadrat, mesto, slova } from './karty.mjs';
import { L, P, rule, sheet, text } from './listy.mjs';
import { predmet } from './predmety.mjs';
import { PERELYOTNYE, PTICY, ZIMUYUT } from './pticy.mjs';

const f = (n) => Number(n.toFixed(2));
const ramka = (x, y, w, h, c = '#9fb8c8', r = 4, fon = 'none') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fon}" stroke="${c}" stroke-width=".6"/>`;
const mesto4 = (x, y, w, h) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="4" fill="none" stroke="#999" stroke-width=".5" stroke-dasharray="3 2"/>`;

/** Плакат: заголовок и птицы сеткой с названиями. */
const plakat = (K, m, zag, ids, kol, c) => {
  const ryad = Math.ceil(ids.length / kol); const [w, h] = [275 / kol, 172 / ryad]; const s = Math.min(h - 12.5, w - 6);
  return sheet(L, slova(zag.toUpperCase(), 148.5, 21.5, 15, 270) + ids.map((id, i) => {
    const [x, y] = [11 + (i % kol) * w, 26.5 + Math.floor(i / kol) * h];
    return ramka(x + 1.2, y + 1.2, w - 2.4, h - 2.4, m ? c : '#aaa') + kvadrat(chelovek(K, id, m), x + (w - s) / 2, y + 2, s) + slova(PTICY[id].name, x + w / 2, y + h - 3.6, 6.2, w - 7);
  }).join(''));
};
export const plakaty = (K, m) => [plakat(K, m, 'Зимующие птицы', ZIMUYUT, 5, '#8fc1dd'), plakat(K, m, 'Перелётные птицы', PERELYOTNYE, 4, '#e3b45c')];

/** Два поля для сортировки: сверху картинка, снизу четыре места под карточки, остальные кладут стопкой. */
export const zimuyutUletayut = (K, m) => [['pole-zima', 'ОСТАЮТСЯ ЗИМОВАТЬ'], ['pole-yug', 'УЛЕТАЮТ НА ЮГ']].map(([id, t]) => sheet(L, mesto(K, id, m, 8, 7, 281) + slova(t, 148.5, 102, 11, 270) + [0, 1, 2, 3].map((i) => mesto4(10 + i * 69.5, 106.5, 67, 95)).join(''), false));

/** Раскрась только тех, кто зимует. */
const SMES = ['snegir', 'lastochka', 'sova', 'aist', 'sinica', 'utka', 'dyatel', 'skvorets', 'vorobey', 'lebed', 'soroka', 'zhuravl'];
export const raskras = (K) => sheet(P, slova('Раскрась птиц, которые зимуют', 105, 20, 9.5, 180) + slova('А тех, кто улетает осенью, обведи', 105, 29, 5.6, 170, '') + SMES.map((id, i) => {
  const [x, y] = [12 + (i % 3) * 62, 34 + Math.floor(i / 3) * 62.5];
  return kvadrat(chelovek(K, id, false), x + 6.5, y + 1, 49) + slova(PTICY[id].name, x + 31, y + 60, 5, 54, '');
}).join(''));

/** Сосчитай птиц: сцена и ряд ответов. Числа берутся из самой сцены, поэтому не разойдутся. */
export const skolko = (K, id) => { const o = {}; for (const [k] of K.scena(id).sostav) if (PTICY[k]) o[k] = (o[k] ?? 0) + 1; return o; };
export const soschitay = (K, m) => ['schyot-1', 'schyot-2'].map((id) => {
  const kto = Object.keys(skolko(K, id)); const w = 281 / kto.length;
  return sheet(L, slova('Сколько птиц прилетело? Сосчитай и напиши', 148.5, 17, 9, 270) + mesto(K, id, m, 8, 22, 281) + kto.map((k, i) => { const x = 8 + i * w + (w - 62) / 2; return kvadrat(chelovek(K, k, m), x, 156, 36) + ramka(x + 41, 162, 24, 27, '#222', 3); }).join(''));
});

/** Дневник кормушки: птицы строками, дни недели столбцами. */
const GOSTI_KORMUSHKI = ['sinica', 'vorobey', 'snegir', 'golub', 'popolzen', 'dyatel', 'sviristel', 'soroka', 'vorona'];
export const dnevnik = (K, m) => {
  const [x0, x1, y0, h, w] = [62, 200, 48, 18.4, 138 / 7]; const n = GOSTI_KORMUSHKI.length + 1;
  const linii = `<path d="${Array.from({ length: n + 1 }, (_, i) => `M10 ${f(y0 + i * h)}H${x1}`).join('')}${Array.from({ length: 8 }, (_, i) => `M${f(x0 + i * w)} ${y0 - 9}V${f(y0 + n * h)}`).join('')}M10 ${y0}V${f(y0 + n * h)}" fill="none" stroke="#222" stroke-width=".5"/>`;
  return [sheet(P, slova('Кто прилетал к нашей кормушке', 105, 19, 9.5, 184) + text('Неделя с', 62, 31, 5.4, '') + rule(75, 105, 32) + text('по', 111, 31, 5.4, '') + rule(116, 146, 32) + ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d, i) => text(d, f(x0 + (i + 0.5) * w), y0 - 2.8, 5.6)).join('') + linii + GOSTI_KORMUSHKI.map((id, i) => kvadrat(chelovek(K, id, m), 11.5, y0 + i * h + 1, h - 2) + slova(PTICY[id].name, 45, y0 + i * h + h / 2 + 1.8, 5.2, 31, '')).join('') + rule(16, 56, f(y0 + n * h - 5))
    + text('Напиши, сколько птиц прилетело, или поставь за каждую точку.', 105, 242, 5, '') + [['Погода:', 32, 254], ['Что насыпали:', 37, 266]].map(([t, x, y]) => text(t, x, y, 5.4, '') + rule(x + (t.length > 8 ? 21 : 13), 198, y + 1)).join(''))];
};

/** Листовка для подъезда, группы или парка. */
export const listovka = (K, m) => {
  const mozhno = [['podsolnuh', 'сырые семечки', 'без соли, не жареные'], ['proso', 'просо, овёс', 'и другие зёрна'], ['salo', 'сало', 'только несолёное'], ['ryabina', 'рябина', 'и другие ягоды']];
  const nelzya = ['чёрный хлеб', 'всё солёное', 'всё жареное', 'сладости и чипсы', 'испорченную еду'];
  const krest = (x, y) => `<path d="M${x - 3} ${y - 3}L${x + 3} ${y + 3}M${x + 3} ${y - 3}L${x - 3} ${y + 3}" stroke="${m ? '#e0354a' : '#222'}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
  return [sheet(P, slova('ПОКОРМИТЕ ПТИЦ ЗИМОЙ!', 105, 25, 15, 184) + mesto(K, 'sinica', m, 21, 32, 168)
    + ramka(12, 141, 108, 122, m ? '#6fae5f' : '#222', 5) + slova('Можно', 66, 153, 9.5, 90) + mozhno.map(([id, a, b], i) => { const y = 158 + i * 25.5; return kvadrat(predmet(id, m), 17, y, 23) + `<text class="b" x="45" y="${y + 11}" font-size="6.4" style="text-anchor:start">${a}</text><text x="45" y="${y + 18}" font-size="5" style="text-anchor:start">${b}</text>`; }).join('')
    + ramka(125, 141, 73, 88, m ? '#e0354a' : '#222', 5) + slova('Нельзя', 161.5, 153, 9.5, 60) + nelzya.map((t, i) => { const y = 166 + i * 13; return krest(133, y - 1.8) + `<text x="140" y="${y}" font-size="5.4" style="text-anchor:start">${t}</text>`; }).join('')
    + slova('Подсыпайте корм каждый', 161.5, 240, 5.6, 72) + slova('день: птицы привыкают', 161.5, 248, 5.6, 72) + slova('и ждут.', 161.5, 256, 5.6, 72))];
};
