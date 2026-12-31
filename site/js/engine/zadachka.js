// «Проверь себя» для школьных калькуляторов: задача, поле ответа, разбор. novaya() → { vopros, verno(строка), otvet, razbor } – всё html, кроме verno.
import { goal } from '../stats.js';

export const sluch = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const vybor = (a) => a[Math.floor(Math.random() * a.length)];
let igral = false; export const schitaem = (igra) => { if (!igral) { igral = true; goal('play', { igra }); } };
/** Списки с годами сразу ставят текущий год, если он в списке есть. */
export const godSeychas = (...ids) => { const god = String(new Date().getFullYear()); for (const id of ids) { const el = document.getElementById(id); if ([...(el?.options ?? [])].some((o) => o.value === god)) el.value = god; } return god; };
export function zadachka(el, igra, novaya, podskazka = '') {
  el.innerHTML = `<p class="sk-schet"></p><div class="sk-vopros"></div><form class="sostav-poisk"><label>Ваш ответ${podskazka ? ` <span class="hint">${podskazka}</span>` : ''} <input type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label><button class="btn primary">Проверить</button></form><p class="sk-itog" role="status"></p><div class="sk-razbor" hidden></div><p class="sostav-knopki"><button type="button" class="btn" data-k="razbor">Показать решение</button> <button type="button" class="btn" data-k="dalshe">Другая задача</button></p>`;
  const q = (s) => el.querySelector(s); const pole = q('input'); const itog = q('.sk-itog'); const razbor = q('.sk-razbor'); let z; let verno = 0; let vsego = 0; let schitana = false;
  const schet = () => { q('.sk-schet').textContent = vsego ? `Решено верно: ${verno} из ${vsego}` : 'Решите и впишите ответ'; };
  const dalshe = () => { z = novaya(); schitana = false; q('.sk-vopros').innerHTML = z.vopros; pole.value = ''; itog.textContent = ''; itog.className = 'sk-itog'; razbor.hidden = true; schet(); };
  const pokazat = () => { if (!schitana) { schitana = true; vsego++; } razbor.innerHTML = `<p>Ответ: <b>${z.otvet}</b></p>${z.razbor}`; razbor.hidden = false; schet(); };
  q('form').addEventListener('submit', (e) => {
    e.preventDefault(); if (!pole.value.trim()) return; schitaem(igra); const da = z.verno(pole.value);
    if (!schitana) { schitana = true; vsego++; if (da) verno++; } itog.textContent = da ? 'Верно!' : 'Пока нет. Проверьте ещё раз или откройте решение.'; itog.className = `sk-itog ${da ? 'da' : 'net'}`; schet(); if (da) pokazat();
  });
  el.addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'dalshe') { schitaem(igra); dalshe(); } if (k === 'razbor') pokazat(); });
  dalshe(); return dalshe;
}
/** Страница готова: отметка для проверок и переход к якорю, который нарисовал скрипт. */
export const gotovo = (id) => { document.getElementById(id).dataset.gotovo = '1'; if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); };
