// Статистика: Яндекс Метрика — только после согласия посетителя (плашка внизу экрана).
// Без согласия счётчик не загружается вовсе. Файлы и их имена в Метрику не попадают никогда.
// Выбор хранится в браузере (localStorage); на странице «Конфиденциальность» его можно поменять.

export const COUNTER = 114996342;
const KEY = 'knizhkoy-cookie';

function choice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function remember(value) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* приватный режим — спросим в следующий раз */
  }
}

let loaded = false;
function loadMetrika() {
  if (loaded || location.protocol === 'file:') return;
  loaded = true;
  window.ym =
    window.ym ||
    function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
  window.ym.l = Date.now();
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://mc.yandex.ru/metrika/tag.js?id=${COUNTER}`;
  document.head.append(s);
  window.ym(COUNTER, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true,
  });
}

/** Отметить цель в Метрике (если посетитель согласился). Имена файлов сюда не передаём. */
export function goal(name, params) {
  if (loaded && window.ym) window.ym(COUNTER, 'reachGoal', name, params);
}

function privacyHref() {
  const logo = document.querySelector('.logo');
  return new URL('konfidencialnost/', logo ? logo.href : location.href).href;
}

function showBanner() {
  if (document.querySelector('.cookie')) return;
  const box = document.createElement('div');
  box.className = 'cookie';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Согласие на cookie');
  box.innerHTML =
    '<p>Мы используем cookie и Яндекс Метрику, чтобы видеть, какие разделы полезны, и улучшать сайт. ' +
    `Ваши файлы при этом никуда не отправляются. <a href="${privacyHref()}">Подробнее</a></p>` +
    '<div class="cookie-btns"><button type="button" class="btn primary" data-c="yes">Согласен</button>' +
    '<button type="button" class="btn" data-c="no">Отказаться</button></div>';
  box.addEventListener('click', (e) => {
    const v = e.target.closest('[data-c]')?.dataset.c;
    if (!v) return;
    remember(v);
    box.remove();
    if (v === 'yes') loadMetrika();
  });
  document.body.append(box);
}

/** Для страницы «Конфиденциальность»: показать плашку снова, чтобы изменить выбор. */
export function askAgain() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ничего */
  }
  showBanner();
}

if (choice() === 'yes') loadMetrika();
else if (choice() !== 'no') {
  if (document.body) showBanner();
  else document.addEventListener('DOMContentLoaded', showBanner);
}

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-cookie-again]')) {
    e.preventDefault();
    askAgain();
  }
});
