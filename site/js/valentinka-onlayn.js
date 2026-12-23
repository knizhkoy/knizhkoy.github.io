// Валентинка онлайн: выбор рисунка, свои слова, живой вид и ссылка. Всё происходит в браузере,
// слова уходят только в ссылку (engine/valentinka.js).
import { GEROI, narisovat, shrifty, vsluh, zapakovat } from './engine/valentinka.js';
import { IOS } from './pick.js';
import { savePng } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.querySelector('#valentinka');
const canvas = form.querySelector('canvas');
const note = form.querySelector('[role="status"]');
const [otpravit, posmotret, kartinkoj, telegram] = form.querySelectorAll('.v-knopki button');
const p = form.elements;
const menu = navigator.share && matchMedia('(hover: none)').matches;
const v = () => ({ geroj: p.geroj.value, fon: Number(p.fon.value), komu: p.komu.value, tekst: p.tekst.value, ot: p.ot.value });

const risunki = new Map();
function risunok(id) {
  if (!risunki.has(id)) {
    const img = Object.assign(new Image(), { src: `../../valentinka/${id}.webp` });
    risunki.set(id, img.decode().then(() => img, () => { risunki.delete(id); return null; })); // нет связи — попробуем в другой раз
  }
  return risunki.get(id);
}
let raz = 0;
async function risuj() {
  const nomer = ++raz;
  const [img] = await Promise.all([risunok(p.geroj.value), shrifty()]);
  if (nomer !== raz) return; // пока грузилась картинка, выбрали другую
  narisovat(canvas, v(), img);
  canvas.setAttribute('aria-label', `Так выглядит валентинка. ${vsluh(v())}`);
  note.textContent = '';
}

let svoi = false; // вписали своё — фразу рисунка больше не подставляем
form.addEventListener('input', ({ target }) => {
  if (target.name === 'tekst') svoi = target.value !== '';
  if (target.name === 'geroj' && !svoi) p.tekst.value = GEROI.find(([id]) => id === target.value)[2];
  risuj();
});
form.addEventListener('submit', (e) => e.preventDefault());
document.addEventListener('click', ({ target }) => {
  const fraza = target.closest('.v-frazy button');
  if (!fraza) return;
  p.tekst.value = fraza.textContent;
  svoi = true;
  risuj();
  canvas.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

const ssylka = () => `${new URL('../../valentinka/', location.href)}#${zapakovat(v())}`;
const krasivo = (url) => url.replace('xn--f1adebcpk.xn--p1ai', 'книжкой.рф'); // в переписке адрес должен читаться
if (menu) {
  otpravit.textContent = 'Отправить валентинку';
  kartinkoj.textContent = 'Отправить картинкой';
  telegram.remove();
}
otpravit.addEventListener('click', async () => {
  const url = ssylka();
  goal('valentinka', { how: menu ? 'menu' : 'copy' });
  try {
    if (menu) return await navigator.share(IOS ? { url } : { text: `Вам валентинка!\n${krasivo(url)}` });
    await navigator.clipboard.writeText(krasivo(url));
    note.textContent = 'Ссылка скопирована. Вставьте её в сообщение тому, кому валентинка.';
  } catch (e) {
    if (e.name !== 'AbortError') note.textContent = `Скопируйте ссылку целиком: ${krasivo(url)}`; // меню закрыли сами — молчим
  }
});
// Кнопками, а не ссылками: нажатую ссылку записывает счётчик, а в этой — чужие слова.
posmotret.addEventListener('click', () => open(ssylka(), '_blank', 'noopener'));
telegram.addEventListener('click', () => { goal('valentinka', { how: 'telegram' }); open(`https://t.me/share/url?url=${encodeURIComponent(krasivo(ssylka()))}&text=${encodeURIComponent('Вам валентинка!')}`, '_blank', 'noopener'); });
kartinkoj.addEventListener('click', () => { goal('valentinka', { how: 'png' }); savePng(canvas, 'valentinka.png', menu); });

risuj();
