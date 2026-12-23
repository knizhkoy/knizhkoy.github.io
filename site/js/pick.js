// Выбор файла на телефоне. Если поле принимает и PDF, и фото, Android предлагает только «Камеру»
// и «Фото и видео» — про PDF человек не догадается (проверено на Xiaomi 19.12.2026). Поэтому там,
// где нет мыши, вместо одной кнопки — две: PDF открывает «Файлы», фото — галерею.

export const PDF = 'application/pdf,.pdf';
export const IMAGES = 'image/*';

// iPhone и iPad (iPad называет себя Mac, но у него сенсорный экран).
export const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Открыть снимок так, как его держали. Старые телефоны (iPhone до iOS 16.4) не знают from-image, зато обычную картинку поворачивают сами. */
export async function otkrytFoto(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const img = Object.assign(new Image(), { src: URL.createObjectURL(file) });
    try {
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight, close() {} });
      c.getContext('2d').drawImage(img, 0, 0);
      return c;
    } finally {
      URL.revokeObjectURL(img.src);
    }
  }
}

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

/**
 * Айфон не скачивает PDF, а открывает его вместо страницы — сайт с книжкой пропадает (проверено 19.12.2026).
 * Поэтому открываем меню айфона: там «Сохранить в Файлах» и «Напечатать». Меню закрыли или файл собирался
 * долго и Safari ждёт нового нажатия — остаётся кнопка.
 */
export function saveOnIphone(file, near) {
  document.getElementById('ios-file')?.remove();
  const box = document.createElement('p');
  box.id = 'ios-file';
  box.className = 'info';
  box.innerHTML = '<strong>Файл готов.</strong> В меню айфона выберите «Сохранить в Файлах» или «Напечатать».<button class="btn" type="button">Открыть меню ещё раз</button>';
  const open = () => navigator.share({ files: [file] }).catch(() => {});
  box.querySelector('button').onclick = open;
  near.after(box);
  box.scrollIntoView({ block: 'nearest' });
  open();
}
