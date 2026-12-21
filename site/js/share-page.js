// «Отправить страницу коллеге»: меню телефона, а где его нет — ссылка копируется.
document.querySelectorAll('[data-share]').forEach((button) => {
  const label = button.textContent;
  button.addEventListener('click', async () => {
    const url = document.querySelector('link[rel="canonical"]')?.href || location.href;
    try {
      if (navigator.share) return await navigator.share({ title: document.title, url });
      await navigator.clipboard.writeText(url);
      button.textContent = 'Ссылка скопирована';
    } catch (e) {
      if (e.name === 'AbortError') return; // человек закрыл меню
      button.textContent = url;
    }
    setTimeout(() => (button.textContent = label), 4000);
  });
});

// Карточки с листами: лупа, чтобы рассмотреть лист до скачивания
if (document.querySelector('.pics a[download]')) {
  import('./prosmotr.js');
  import('./razmer.js'); // и выбор: один на лист, 2, 4 или большой
}
