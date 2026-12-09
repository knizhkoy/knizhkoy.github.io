// «Перед вёрсткой» — подсказка дизайнеру до работы в InDesign / Figma / Canva:
// на каком листе печатать, сколько выйдет листов и тетрадей, о чём не забыть.

import { padTo4, autoSignatureSizes } from './engine/layouts.js';

const SHEETS = [
  { paper: 'A4', w: 297, h: 210 },
  { paper: 'A3', w: 420, h: 297 },
];

/**
 * wMm, hMm — обрезной формат страницы книги; pages — сколько страниц примерно.
 */
export function adviseFormat({ wMm, hMm, pages }) {
  const w = Number(wMm);
  const h = Number(hMm);
  const p = Math.round(Number(pages));
  if (!(w > 0 && h > 0)) throw new Error('Укажите ширину и высоту страницы в миллиметрах.');
  if (!(p >= 1)) throw new Error('Укажите, сколько примерно страниц.');

  const sheet = SHEETS.find((s) => 2 * w <= s.w + 0.5 && h <= s.h + 0.5) || null;
  const total = padTo4(p);
  const sheets = total / 4;
  const tips = [];

  if (!sheet) {
    tips.push('Разворот не помещается даже на лист А3 — такую книгу печатают в типографии или уменьшают формат.');
  } else {
    const freeW = sheet.w - 2 * w;
    const freeH = sheet.h - h;
    if (freeW < 10 || freeH < 10) {
      tips.push(
        `Формат почти во весь лист ${sheet.paper === 'A4' ? 'А4' : 'А3'}: офисный принтер не печатает 3–5 мм у края. ` +
          'Если картинки идут до края страницы — сделайте формат на 5–10 мм меньше и обрежьте книгу после сборки; иначе оставьте белые поля.',
      );
    }
    if (sheet.paper === 'A3') tips.push('Нужна печать на А3 — дома обычно не получится, только копицентр.');
  }
  if (p % 4 !== 0) tips.push(`Страниц лучше сделать кратно 4: при ${p} стр. добавятся ${total - p} пустые(ых) — можно занять их форзацем или заметками.`);

  let binding;
  let signatureSizes = null;
  if (total <= 64) {
    binding = 'booklet';
    tips.push('До 64 страниц — брошюра на скобе: все листы одной стопкой, сгиб посередине.');
  } else {
    binding = 'signatures';
    signatureSizes = autoSignatureSizes(p, 16);
    tips.push('Больше 64 страниц — книга из тетрадей (шитьё или клей): брошюра такой толщины плохо складывается.');
    tips.push('У корешка оставьте поле не меньше 12–15 мм: часть страницы уйдёт в шов.');
  }

  return {
    paper: sheet ? sheet.paper : null,
    pageCount: p,
    totalPages: total,
    sheets,
    sides: sheets * 2,
    binding,
    signatureSizes,
    tips,
  };
}
