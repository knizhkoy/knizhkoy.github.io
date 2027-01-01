// Четыре вида заданий для банков ruszad-1…4.js.
/** Выбор: варианты через «|», первым записан верный (на экране и листах он переставляется). */
export const V = (vid, q, varianty, h, e) => ({ tip: 'vybor', vid, q, v: varianty.split('|'), h, e });
/** Короткий ответ: все допустимые записи через «|», первая показывается как образцовая. */
export const P = (vid, q, otvety, h, e) => ({ tip: 'otvet', vid, q, otv: otvety.split('|'), h, e });
/** Несколько слов: порядок и запятые не важны; pred – предлоги можно писать, а можно и нет. */
export const G = (vid, q, slova, h, e, pred = false) => ({ tip: 'slova', vid, q, otv: [slova], h, e, pred });
/** Свой ответ: проверка по образцу, e – на что смотреть. */
export const S = (q, obrazec, h, e) => ({ tip: 'svoy', vid: 'dopishi', q, otv: [obrazec], h, e });
