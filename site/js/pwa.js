// Сайт можно установить как приложение: значок на экране телефона или компьютера.
// Без интернета открывается то, чем уже пользовались (файлы и так обрабатываются на устройстве).
// Обновления приходят сами: sw.js всегда сверяется с сервером.

import { sweep } from './handoff.js';
import { IOS, saveOnIphone } from './pick.js';
import { goal } from './stats.js';

// Готовые шаблоны на айфоне — через то же меню «Сохранить в Файлах», что и на остальных страницах.
// Меню недоступно или файл не загрузился — PDF открывается новой вкладкой, каталог остаётся на месте.
if (IOS) {
  for (const a of document.querySelectorAll('a[download]')) {
    a.removeAttribute('download');
    a.target = '_blank';
    a.addEventListener('click', async (e) => {
      const name = a.href.split('/').pop();
      if (!navigator.canShare?.({ files: [new File([''], name, { type: 'application/pdf' })] })) return;
      e.preventDefault();
      const near = (a.closest('.tpl')?.querySelector('.btn') || a).closest('p') || a;
      try {
        const r = await fetch(a.href);
        if (!r.ok) throw new Error(r.status);
        saveOnIphone(new File([await r.arrayBuffer()], name, { type: 'application/pdf' }), near);
        goal('download', { kind: 'catalog' });
      } catch {
        location.href = a.href;
      }
    });
  }
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => {
    const logo = document.querySelector('.logo');
    const root = new URL('./', logo ? logo.href : location.href);
    navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname }).catch(() => {});
  });
}

// Chrome, Edge, Android: браузер готов установить сайт — запоминаем, чтобы предложить кнопкой
// «Установить как приложение» после скачивания файла (app.js). Свою подсказку браузер покажет тоже.
addEventListener('beforeinstallprompt', (e) => {
  window.knizhkoyInstall = e;
});

// Файл, выбранный на главной и забытый (закрыли вкладку на полпути), — не храним дольше 2 минут.
sweep();
