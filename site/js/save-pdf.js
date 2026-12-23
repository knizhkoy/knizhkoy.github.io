// Отдать готовый файл человеку: на айфоне — через меню «Сохранить в Файлах» или «Напечатать», на остальных — скачать.
import { IOS, saveOnIphone } from './pick.js';

let lastUrl = null;
export const savePdf = (bytes, name, near) => otdat(new File([bytes], name, { type: 'application/pdf' }), near);
export const saveWord = (bytes, name, near) => otdat(new File([bytes], name, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), near);
function otdat(file, near) {
  if (IOS && navigator.canShare?.({ files: [file] })) return saveOnIphone(file, near);
  skachat(file);
}
function skachat(file) {
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: lastUrl, download: file.name, className: 'ym-hide-content' }); // имя файла — не для Метрики
  document.body.append(a);
  a.click();
  a.remove();
}
/** Холст картинкой: рисунок — PNG, фотография — JPG. menu — отдать в меню телефона: там и «Сохранить изображение», и отправка в чат. */
export function savePng(canvas, name, menu = IOS, type = 'image/png') {
  canvas.toBlob((blob) => {
    const file = new File([blob], name, { type });
    if (!menu || !navigator.canShare?.({ files: [file] })) return skachat(file);
    navigator.share({ files: [file] }).catch((e) => e.name !== 'AbortError' && skachat(file));
  }, type, 0.92);
}
