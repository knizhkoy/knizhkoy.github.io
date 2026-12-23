// «Рисовать по шагам на экране»: крупный рисунок, слова шага, «Назад» и «Дальше».
// Рисунки лежат рядом со страницей в risunki.json, а у рисунка с другой страницы — в её папке: data-otkuda="../папка/".
import { kadr } from './engine/shagi.js';

const okno = document.createElement('dialog');
okno.className = 'prosmotr risuem';
okno.setAttribute('aria-labelledby', 'risuem-title');
okno.innerHTML = '<p><b id="risuem-title"></b> <button type="button" class="btn" data-zakryt>Закрыть</button></p><div class="prosmotr-list"></div><p class="risuem-slova" role="status"></p><p class="risuem-knopki"><button type="button" class="btn">Назад</button> <small></small> <button type="button" class="btn primary">Дальше</button></p>';
document.body.append(okno);
const [title, list, slova, schyot] = ['b', '.prosmotr-list', '.risuem-slova', 'small'].map((s) => okno.querySelector(s));
const [nazad, dalshe] = okno.querySelectorAll('.risuem-knopki button');
const spiski = new Map();
let ris;
let k = 0;
let svet = null;

function pokazat(n) {
  const posledniy = ris.shagi.length - 1; // последний кадр — готовый рисунок
  k = Math.max(0, Math.min(posledniy, n));
  list.innerHTML = `<svg viewBox="-2 -2 104 104" aria-hidden="true">${kadr(ris.chasti, k, posledniy)}</svg>`;
  slova.textContent = ris.shagi[k];
  schyot.textContent = `Шаг ${k + 1} из ${posledniy + 1}`;
  nazad.disabled = k === 0;
  dalshe.textContent = k === posledniy ? 'Готово' : 'Дальше';
}
/** Экран не гаснет, пока рисуют. Где браузер так не умеет, просто гаснет как обычно. */
async function neGasnut() {
  const zamok = await navigator.wakeLock?.request('screen').catch(() => null);
  if (okno.open) svet = zamok;
  else zamok?.release();
}
async function otkryt(knopka) {
  const papka = knopka.dataset.otkuda ?? '';
  const id = knopka.dataset.risuem; // пока список грузится, генератор идей мог сменить карточку
  try {
    if (!spiski.has(papka)) spiski.set(papka, await fetch(`${papka}risunki.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))));
  } catch {
    if (knopka.href) return location.assign(knopka.href); // там та же картинка с шагами
    knopka.closest('.risunok').querySelector('button[data-risuem]').textContent = 'Не открылось. Проверьте интернет и нажмите ещё раз';
    return;
  }
  ris = spiski.get(papka)[id];
  title.textContent = ris.kak;
  pokazat(0);
  if (!okno.open) okno.showModal();
  dalshe.focus();
  neGasnut();
}
nazad.addEventListener('click', () => pokazat(k - 1));
dalshe.addEventListener('click', () => (k === ris.shagi.length - 1 ? okno.close() : pokazat(k + 1)));
list.addEventListener('click', () => pokazat(k + 1));
okno.querySelector('[data-zakryt]').addEventListener('click', () => okno.close());
okno.addEventListener('click', (e) => e.target === okno && okno.close()); // мимо окна
okno.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') pokazat(k - 1); if (e.key === 'ArrowRight') pokazat(k + 1); });
okno.addEventListener('close', () => { svet?.release(); svet = null; });
document.addEventListener('visibilitychange', () => { if (okno.open && !document.hidden) neGasnut(); });

for (const q of document.querySelectorAll('[data-risuem][hidden]')) q.hidden = false;
document.addEventListener('click', (e) => {
  const q = e.target.closest?.('[data-risuem]');
  if (!q || e.ctrlKey || e.metaKey || e.shiftKey) return; // с клавишей ссылку открывают в новой вкладке
  e.preventDefault();
  otkryt(q);
});
const lyuboj = document.querySelector('[data-lyuboj]');
if (lyuboj) {
  const vse = [...document.querySelectorAll('.vybor [data-risuem]')];
  lyuboj.hidden = false;
  lyuboj.addEventListener('click', () => otkryt(vse[Math.floor(Math.random() * vse.length)]));
}
