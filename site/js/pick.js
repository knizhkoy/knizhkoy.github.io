// Выбор файла на телефоне. Если поле принимает и PDF, и фото, Android предлагает только «Камеру»
// и «Фото и видео» — про PDF человек не догадается (проверено на Xiaomi 19.12.2026). Поэтому там,
// где нет мыши, вместо одной кнопки — две: PDF открывает «Файлы», фото — галерею.

export const PDF = 'application/pdf,.pdf';
export const IMAGES = 'image/*';

// iPhone и iPad (iPad называет себя Mac, но у него сенсорный экран).
export const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Открыть выбор файлов только одного вида. */
export function pickBy(input, accept) {
  const all = input.accept;
  input.accept = accept;
  input.click();
  input.accept = all;
}

export function splitPick(input) {
  const all = input.accept;
  if (!matchMedia('(hover: none)').matches || !all.includes('pdf') || !all.includes('image')) return;
  const row = document.createElement('span');
  row.className = 'pick';
  const kinds = [['Выбрать PDF', PDF], ['Выбрать фото', IMAGES]];
  if (all.indexOf('image') < all.indexOf('pdf')) kinds.reverse(); // главное для страницы — первым
  for (const [label, accept] of kinds) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => pickBy(input, accept));
    row.append(b);
  }
  input.parentElement.querySelector('strong').replaceWith(row);
}