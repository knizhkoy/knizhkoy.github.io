// Ребусы на экране: показать, проверить ответ, подсказать. Картинки те же, что на листах.
import { norm, otdelno, razbor, vSvg } from './engine/rebus.js';
import { chtoNarisovano, poyasnit } from './engine/rebus-list.js';
import { goal } from './stats.js';

const form = document.getElementById('igra');
const [view, note, schet] = ['view', 'note', 'schet'].map((n) => document.getElementById(`igra-${n}`));
const el = form.elements;
const [podskazka, pokazat, dalshe] = ['podskazka', 'pokazat', 'dalshe'].map((n) => form.querySelector(`[data-${n}]`));
const ochistit = (s) => norm(s).replace(/[^а-я]/g, '');

let R = null; // картинки
let vse = null; // { раздел: [[слово, запись]] }
let ochered = [];
let teper = null;
let podskazok = 0;
let otgadano = 0;

const peremeshat = (a) => { const q = [...a]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
function sleduyushchiy() {
  if (!ochered.length) ochered = peremeshat(vse[el.kto.value]);
  const [slovo, z] = ochered.pop();
  teper = { slovo, chasti: razbor(z), gotov: false };
  podskazok = 0;
  const { w, h, list } = otdelno(teper.chasti, R);
  view.innerHTML = `<svg viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" style="max-width:${Math.round(w * 4.4)}px" role="img" aria-label="Ребус, букв в ответе: ${slovo.length}">${vSvg(list)}</svg>`;
  el.otvet.value = '';
  el.otvet.placeholder = `букв: ${slovo.length}`;
  note.textContent = '';
  podskazka.disabled = pokazat.disabled = false;
}
function razgadan(nachalo) {
  teper.gotov = true;
  note.textContent = `${nachalo} ${teper.slovo[0].toUpperCase()}${teper.slovo.slice(1)}: ${poyasnit(teper.chasti)}.`;
  podskazka.disabled = pokazat.disabled = true;
  dalshe.focus({ preventScroll: true });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!teper) return;
  if (teper.gotov) return sleduyushchiy();
  const otvet = ochistit(el.otvet.value);
  if (!otvet) { note.textContent = 'Впишите слово и нажмите «Проверить».'; return el.otvet.focus(); }
  if (otvet !== ochistit(teper.slovo)) { note.textContent = 'Пока не то. Попробуйте ещё раз или возьмите подсказку.'; return el.otvet.select(); }
  otgadano++;
  schet.textContent = `Отгадано: ${otgadano}`;
  razgadan('Верно!');
  if (otgadano === 1) goal('play', { mode: 'rebusy', kto: el.kto.value });
});
podskazka.addEventListener('click', () => {
  if (!teper) return;
  const slova = chtoNarisovano(teper.chasti);
  if (!podskazok++ && slova.length) note.textContent = `${slova.length > 1 ? 'На картинках' : 'На картинке'}: ${slova.join(', ')}.`;
  else note.textContent = `Первая буква «${teper.slovo[0].toUpperCase()}», последняя «${teper.slovo.at(-1).toUpperCase()}».`;
});
pokazat.addEventListener('click', () => { if (teper) razgadan('Ответ.'); });
dalshe.addEventListener('click', () => { if (teper) { sleduyushchiy(); el.otvet.focus({ preventScroll: true }); } });
el.kto.addEventListener('change', () => { if (vse) { ochered = []; sleduyushchiy(); } });
// «Отгадать на экране» под разделом: сама ссылка доведёт до игры, а здесь выбирается раздел
document.addEventListener('click', ({ target }) => { const a = target.closest('[data-igra]'); if (a && vse) { el.kto.value = a.dataset.igra; ochered = []; sleduyushchiy(); } });

const skachat = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); };
Promise.all([skachat(form.dataset.kartinki), skachat(form.dataset.rebusy)])
  .then(([k, q]) => { R = k; vse = q; sleduyushchiy(); })
  .catch(() => { note.textContent = 'Ребусы не загрузились. Проверьте интернет и обновите страницу.'; });
