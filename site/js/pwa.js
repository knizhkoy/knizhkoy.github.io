// Сайт можно установить как приложение: значок на экране телефона или компьютера.
// Без интернета открывается то, чем уже пользовались (файлы и так обрабатываются на устройстве).
// Обновления приходят сами: sw.js всегда сверяется с сервером.

import { sweep } from './handoff.js';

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
