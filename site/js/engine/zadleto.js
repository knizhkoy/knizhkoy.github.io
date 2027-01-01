// Движок набора страниц «Задания на лето: после 1, 2, 3 и 4 класса». Без DOM и сети.
import { KLASSY, OPISANIYA, PAPKI, PLAN_NEDEL, SOSEDI, SOVETY_LETA, VOPROSY } from './zadleto-slova.js';
import { CHTENIE_1, DELA_1, DIKTANTY_1, KNIGI_1, MAT_1, RU_1, TEKSTY_1 } from './zadleto-d1.js';
import { CHTENIE_2, DELA_2, DIKTANTY_2, KNIGI_2, MAT_2, RU_2, TEKSTY_2 } from './zadleto-d2.js';
import { CHTENIE_3, DELA_3, DIKTANTY_3, KNIGI_3, MAT_3, RU_3, TEKSTY_3 } from './zadleto-d3.js';
import { CHTENIE_4, DELA_4, DIKTANTY_4, KNIGI_4, MAT_4, RU_4, TEKSTY_4 } from './zadleto-d4.js';

export { KLASSY, OPISANIYA, PAPKI, PLAN_NEDEL, SOSEDI, SOVETY_LETA, VOPROSY };

const DANNYE = {
  1: { mat: MAT_1, ru: RU_1, chtenie: CHTENIE_1, dela: DELA_1, diktanty: DIKTANTY_1, teksty: TEKSTY_1, knigi: KNIGI_1 },
  2: { mat: MAT_2, ru: RU_2, chtenie: CHTENIE_2, dela: DELA_2, diktanty: DIKTANTY_2, teksty: TEKSTY_2, knigi: KNIGI_2 },
  3: { mat: MAT_3, ru: RU_3, chtenie: CHTENIE_3, dela: DELA_3, diktanty: DIKTANTY_3, teksty: TEKSTY_3, knigi: KNIGI_3 },
  4: { mat: MAT_4, ru: RU_4, chtenie: CHTENIE_4, dela: DELA_4, diktanty: DIKTANTY_4, teksty: TEKSTY_4, knigi: KNIGI_4 },
};

/** Сколько слов в тексте. */
export const slovaV = (t) => String(t).trim().split(/\s+/).filter((w) => /[А-Яа-яЁё0-9]/.test(w)).length;

/** Форма слова при числе: 1 лист, 2 листа, 5 листов. */
export const skl = (n, a, b, c) => {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return c;
  if (k === 1) return a;
  return k > 1 && k < 5 ? b : c;
};

/** Число не отрывается от следующего слова, тире не уходит в начало строки. */
export const nb = (t) => String(t)
  .replace(/(\d) (?=\d{3})/g, '$1\u00a0')
  .replace(/(\d) (?=[а-яё])/gi, '$1\u00a0')
  .replace(/ –(?= )/g, '\u00a0–')
  .replace(/ …/g, '\u00a0…');

/** Действие целиком стоит на одной строке: «3 000 − 2 910 = 90». */
const deystviya = (t) => t.split('; ').map((x) => (/[а-яё]{3}/i.test(x) ? nb(x) : x.replace(/ /g, '\u00a0'))).join('; ');

const zadanie = ([vopros, podskazka, otvet, poyasnenie]) => {
  const varianty = otvet.split('|');
  return { vopros: nb(vopros), podskazka: nb(podskazka), otvet: nb(varianty[0]), varianty, poyasnenie: deystviya(poyasnenie) };
};

/** Все 40 дней для класса 1–4. */
export function dniKlassa(klass) {
  const d = DANNYE[Number(klass)];
  if (!d) throw new Error(`Неизвестный класс: ${klass}`);
  return Array.from({ length: 40 }, (_, i) => {
    const n = Math.floor(i / 4);
    return {
      den: i + 1,
      nedelya: n + 1,
      denNedeli: (i % 4) + 1,
      temaNedeli: PLAN_NEDEL[n][1],
      mat: zadanie(d.mat[i]),
      ru: zadanie(d.ru[i]),
      chtenie: zadanie(d.chtenie[i]),
      delo: i % 4 === 3 ? { nazvanie: d.dela[n][0], opisanie: nb(d.dela[n][1]) } : null,
    };
  });
}

export const nedelya = (klass, n) => dniKlassa(klass).filter((x) => x.nedelya === Number(n));
export const diktantyKlassa = (klass) => DANNYE[Number(klass)].diktanty.map(([nazvanie, tekst], i) => ({ nedelya: i + 1, nazvanie, tekst: nb(tekst), slov: slovaV(tekst) }));
export const tekstyKlassa = (klass) => DANNYE[Number(klass)].teksty.map((t, i) => ({
  nedelya: i + 1, zag: t.zag, tekst: nb(t.tekst), voprosy: t.voprosy.map(([vopros, otvet]) => ({ vopros: nb(vopros), otvet: nb(otvet) })),
}));
export const knigiKlassa = (klass) => DANNYE[Number(klass)].knigi.map(([avtor, nazvanie]) => ({ avtor, nazvanie }));

/** Ответ без мелочей: регистр, ё, кавычки, запятые, точка в конце. */
export const norm = (s) => {
  const t = String(s ?? '').toLowerCase().replace(/ё/g, 'е').replace(/[−–\u2014]/g, '-').replace(/²/g, '2').replace(/[«»"]/g, '').replace(/[\s\u00a0]+/g, ' ').trim();
  const bez = t.replace(/[,;]/g, ' ').replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
  return bez || t.replace(/\.$/, '');
};

const EDINICY = ['км/ч', 'м/с', 'м/мин', 'км/с', 'км', 'м', 'дм', 'см', 'мм', 'м2', 'см2', 'дм2', 'кг', 'г', 'т', 'ц', 'л'];
const chisloIEdinica = (s) => {
  const m = s.match(/^(?:(?:на|через|за|в) )?(\d[\d ]*)(.*)$/);
  return m && !/^[^а-я]*\d/.test(m[2]) ? { n: m[1].replace(/ /g, ''), ed: m[2].trim() } : null;
};

/** Верен ли ответ: varianty – все верные записи; число принимаем и без единицы, но с чужой единицей – нет. */
export function proveritOtvet(varianty, vvod) {
  const v = norm(vvod);
  if (!v) return false;
  return [].concat(varianty).some((x) => {
    const e = norm(x);
    if (e === v || e.replace(/ /g, '') === v.replace(/ /g, '')) return true;
    const a = chisloIEdinica(e);
    const b = chisloIEdinica(v);
    if (!a || !b || a.n !== b.n || /\d/.test(a.ed.replace(/2$/, '')) || /\d/.test(b.ed.replace(/2$/, ''))) return false;
    if (!b.ed) return true;
    if (!a.ed) return false;
    if (EDINICY.includes(a.ed) || EDINICY.includes(b.ed)) return a.ed === b.ed;
    return a.ed.slice(0, 3) === b.ed.slice(0, 3);
  });
}
