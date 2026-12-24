// «Отправить страницу»: кнопка внизу страницы и раз за посещение — полоска после скачивания листа.
// Телефон: меню со всеми программами. Компьютер: ссылка копируется, рядом — ВКонтакте, Одноклассники и Telegram.
import { IOS } from './pick.js';
import { goal } from './stats.js';

const url = document.querySelector('link[rel="canonical"]')?.href || location.href;
const nice = url.replace('xn--f1adebcpk.xn--p1ai', 'книжкой.рф'); // в переписке адрес должен читаться, а не «xn--…»
const menu = navigator.share && matchMedia('(hover: none)').matches;
const SOC = [
  ['ВКонтакте', 'https://vk.com/share.php?url=', url],
  ['Одноклассники', 'https://connect.ok.ru/offer?url=', url],
  ['Telegram', 'https://t.me/share/url?url=', nice],
];
const soc = SOC.map(([name, to, link]) => `<a href="${to}${encodeURIComponent(link)}" target="_blank" rel="noopener">${name}</a>`).join(', ');

function arm(button) {
  if (!menu) button.textContent = 'Скопировать ссылку';
  const label = button.textContent;
  button.addEventListener('click', async () => {
    goal('share', { how: menu ? 'menu' : 'copy' });
    try {
      const h1 = document.querySelector('h1').textContent;
      if (menu) return await navigator.share(IOS ? { title: h1, url } : { title: h1, text: `${h1}\n${nice}` });
      await navigator.clipboard.writeText(nice);
      button.textContent = 'Ссылка скопирована';
    } catch (e) {
      if (e.name === 'AbortError') return; // человек закрыл меню
      button.textContent = nice;
    }
    setTimeout(() => (button.textContent = label), 4000);
  });
}

document.querySelectorAll('[data-share]').forEach((button) => {
  arm(button);
  if (!menu) button.closest('p').insertAdjacentHTML('afterend', `<p class="soc">Отправить страницу: ${soc}</p>`);
});

// Лист скачан — самое время показать страницу другим
function firstTime() {
  try {
    if (sessionStorage.getItem('knizhkoy-share')) return false;
    sessionStorage.setItem('knizhkoy-share', '1');
  } catch {
    /* приватный режим: запомнить негде */
  }
  return true;
}
let bar;
addEventListener(
  'click',
  (e) => {
    if (bar || !e.target.closest?.('a[download], a[data-pdf], button[data-sobrat]') || !firstTime()) return;
    bar = document.createElement('div');
    bar.className = 'albom otpravit';
    bar.innerHTML = `<b>Пригодится и другим?</b><button class="btn" type="button">Отправить страницу</button>${menu ? '' : `<span>${soc}</span>`}<button class="btn" type="button" aria-label="Закрыть">✕</button>`;
    const [send, close] = bar.querySelectorAll('button');
    arm(send);
    close.addEventListener('click', () => bar.remove());
    setTimeout(() => document.querySelector('main').append(bar), 1500);
  },
  true, // раньше остальных: выбор размера и айфон забирают нажатие себе
);

if (document.querySelector('[data-sobrat]')) import('./sobrat.js'); // «Скачать все одним файлом»

// Карточки с листами: лупа, чтобы рассмотреть лист до скачивания
if (document.querySelector('.pics a[download]')) {
  import('./prosmotr.js');
  if (!document.querySelector('.pics.tituly, .pics.ramki')) import('./razmer.js'); // и выбор: один на лист, 2, 4 или большой (титульному листу он ни к чему, у рамок свои кнопки)
}
