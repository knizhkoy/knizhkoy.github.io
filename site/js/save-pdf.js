// Отдать готовый PDF человеку: на айфоне — через меню «Сохранить в Файлах» или «Напечатать», на остальных — скачать.
import { IOS, saveOnIphone } from './pick.js';

let lastUrl = null;
export function savePdf(bytes, name, near) {
  const file = new File([bytes], name, { type: 'application/pdf' });
  if (IOS && navigator.canShare?.({ files: [file] })) return saveOnIphone(file, near);
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: lastUrl, download: name });
  document.body.append(a);
  a.click();
  a.remove();
}
