// «Сразу на всю группу»: список имён из текста — по одному в строке, через запятую или из таблицы.
import { sheetsWord } from './words.js';

export const MAX_NAMES = 40;
/** clean — своя чистка имени (пропись умеет только русские печатные буквы). Номер в начале строки убираем, одинаковые имена оставляем. */
export function parseNames(text, clean = (s) => s) {
  const all = text.split(/[\n;,]+/).map((s) => clean(s.replace(/\s+/g, ' ').replace(/^ ?\d+(?:[.)] ?| )(?=\D)/, '').trim())).filter(Boolean);
  return { names: all.slice(0, MAX_NAMES), extra: Math.max(0, all.length - MAX_NAMES) };
}

/** Подпись кнопки и подсказка под списком. */
export function showNames(area, button, single, clean) {
  const { names, extra } = parseNames(area.value, clean);
  button.textContent = names.length ? `Скачать ${sheetsWord(names.length)}` : single;
  area.closest('details').querySelector('[role="status"]').textContent = extra ? `За один раз — до ${MAX_NAMES} имён. Ещё ${extra} скачайте вторым файлом.` : names.length ? `Имён: ${names.length}. Каждому свой лист, всё одним файлом.` : '';
  return names;
}
