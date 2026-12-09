// Слова в нужной форме: 1 лист, 2 листа, 5 листов.

/** plural(5, 'лист', 'листа', 'листов') → '5 листов' */
export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  let w = many;
  if (a < 11 || a > 14) {
    if (b === 1) w = one;
    else if (b >= 2 && b <= 4) w = few;
  }
  return `${n} ${w}`;
}

export const sheetsWord = (n) => plural(n, 'лист', 'листа', 'листов');
export const sidesWord = (n) => plural(n, 'сторона', 'стороны', 'сторон');
export const pagesWord = (n) => plural(n, 'страница', 'страницы', 'страниц');
