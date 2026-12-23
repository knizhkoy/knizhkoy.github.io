// Получателю: конверт, а в нём валентинка. Слова пришли в самой ссылке, начало страницы уже спрятало их из адреса.
import { narisovat, raspakovat, shrifty, vsluh } from './engine/valentinka.js';
import { savePng } from './save-pdf.js';
import { goal } from './stats.js';

const main = document.querySelector('main');
const [konvert, canvas] = document.querySelector('#v-scena').children;
const slova = document.querySelector('#v-slova');
const v = raspakovat(window.valentinka);

if (v) {
  const img = Object.assign(new Image(), { src: `${v.geroj}.webp` });
  // Рисуем заранее, чтобы конверт открылся сразу. Картинка не пришла — покажем одни слова.
  const gotovo = Promise.all([img.decode().then(() => img, () => null), shrifty()]).then(([geroj]) => narisovat(canvas, v, geroj));
  canvas.setAttribute('aria-label', `Валентинка. ${vsluh(v)}`);
  konvert.addEventListener('click', async () => {
    await gotovo;
    const spokojno = matchMedia('(prefers-reduced-motion: reduce)').matches;
    main.dataset.vid = 'otkryta';
    konvert.disabled = true;
    slova.textContent = '';
    setTimeout(() => (slova.textContent = 'Сохраните её или ответьте своей.'), spokojno ? 0 : 1700);
    canvas.scrollIntoView({ block: 'center', behavior: spokojno ? 'auto' : 'smooth' });
    goal('valentinka-otkryta');
  }, { once: true });
  document.querySelector('[data-save]').addEventListener('click', () => savePng(canvas, 'valentinka.png'));
} else {
  main.dataset.vid = 'pusto';
  document.querySelector('h1').textContent = window.valentinka ? 'Валентинка не открылась' : 'Здесь открываются валентинки';
  slova.textContent = window.valentinka
    ? 'Ссылка пришла не целиком. Попросите прислать её ещё раз или скопируйте из сообщения до последней буквы.'
    : 'Валентинка приходит по ссылке: нажмите на ту, что вам прислали. Или сделайте свою.';
  document.querySelector('.v-potom .primary').textContent = 'Сделать валентинку';
}
