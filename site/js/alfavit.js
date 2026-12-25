// Русский алфавит: азбука на экране, запись алфавита, слова по порядку, шифр номерами и игра на время. Слова остаются на устройстве.
import { ALFAVIT, LATINICA, VIDY, VIDY_ZAPISI, izNomerov, naBukvu, peremeshat, poAlfavitu, slovaIz, vNomera } from './engine/alfavit.js';
import { narisovat, vSvg } from './engine/rebus.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const chisto = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
async function skopirovat(tekst, knopka) {
  const bylo = knopka.dataset.bylo ??= knopka.textContent;
  try { await navigator.clipboard.writeText(tekst); knopka.textContent = 'Скопировано'; } catch { knopka.textContent = 'Выделите и скопируйте'; }
  setTimeout(() => { knopka.textContent = bylo; }, 1800);
}

/* ---------- Азбука ---------- */
const korob = $('azbuka');
const kartochka = $('azbuka-kartochka');
const knopki = [...korob.querySelectorAll('.azbuka-bukvy button')];
const stihi = Object.fromEntries([...document.querySelectorAll('.stihi-bukv [data-b]')].map((d) => [d.dataset.b, [...d.querySelectorAll('dd')].map((x) => x.innerHTML)]));
let teper = 0;
let R = null;

const kartinka = (s) => (R ? `<svg viewBox="0 0 44 44" aria-hidden="true">${vSvg(narisovat([{ k: s, a: 0, b: 0 }], R, [2, 2, 40, 40], { bolshe: 40, lw: 0.6 }))}</svg>` : '');
function pokazat() {
  const q = ALFAVIT[teper];
  const sosedi = [ALFAVIT[teper - 1], ALFAVIT[teper + 1]];
  const [stih, skor] = stihi[q.b] ?? [];
  knopki.forEach((k, i) => k.setAttribute('aria-pressed', String(i === teper)));
  kartochka.innerHTML = `<p class="para bv-${q.vid}">${q.b}${q.m}</p>
    <div><h3>Буква ${q.b}: «${q.imya}»</h3>
    <p>${q.n}-я по счёту, ${VIDY[q.vid]}. ${q.vid === 'z' ? 'Своего звука нет' : `Основные звуки: ${q.zvuki}`}.</p>
    <p>${sosedi[0] ? `Перед ней ${sosedi[0].b}` : 'С неё начинается алфавит'}${sosedi[1] ? `, после неё ${sosedi[1].b}` : ', дальше букв нет'}.</p></div>
    <div><p>${naBukvu(q) ? 'Слова на эту букву:' : 'Буква внутри слов:'}</p><ul class="kart-slova">${q.slova.map((s) => `<li>${kartinka(s)}${s}</li>`).join('')}</ul></div>
    <p class="stih">${stih ? `${stih}<br><span>${skor}</span>` : ''}</p>
    <p class="stih">Распечатать: <a href="scena-${LATINICA[q.b]}.pdf" download>картинка «Найди»</a>, <a href="../raskraski-bukvy/bukva-${LATINICA[q.b]}.pdf" download>раскраска</a>, <a href="../propisi-bukvy/propis-bukva-${LATINICA[q.b]}.pdf" download>пропись</a></p>`;
}
const vybrat = (n) => { teper = (n + 33) % 33; pokazat(); };
knopki.forEach((k, i) => k.addEventListener('click', () => { vybrat(i); if (korob.dataset.nachali) return; korob.dataset.nachali = 1; goal('play', { igra: 'azbuka' }); }));
korob.querySelector('[data-nazad]').addEventListener('click', () => vybrat(teper - 1));
korob.querySelector('[data-dalshe]').addEventListener('click', () => vybrat(teper + 1));
pokazat();
fetch('kartinki.json').then((r) => r.json()).then((j) => { R = j; pokazat(); }).catch(() => {}); // без картинок остаются слова

// Кнопка «Послушать» нужна только там, где есть русский голос
const golos = korob.querySelector('[data-golos]');
if ('speechSynthesis' in window) {
  const russkiy = () => speechSynthesis.getVoices().find((v) => /^ru/i.test(v.lang));
  const proverit = () => { golos.hidden = !russkiy(); };
  proverit();
  speechSynthesis.addEventListener?.('voiceschanged', proverit);
  golos.addEventListener('click', () => {
    const q = ALFAVIT[teper];
    const f = new SpeechSynthesisUtterance(`${q.imya}. ${q.slova.join(', ')}.`);
    f.lang = 'ru-RU'; f.voice = russkiy() ?? null; f.rate = 0.8;
    speechSynthesis.cancel();
    speechSynthesis.speak(f);
  });
}

/* ---------- Алфавит строкой ---------- */
const zapis = $('kopiya');
const zapisat = () => { $('kopiya-view').value = VIDY_ZAPISI[zapis.elements.vid.value][1](); };
zapis.addEventListener('change', zapisat);
zapis.addEventListener('submit', (e) => { e.preventDefault(); });
zapis.querySelector('[data-kopiya]').addEventListener('click', (e) => skopirovat($('kopiya-view').value, e.currentTarget));
zapisat();

/* ---------- Слова по алфавиту ---------- */
const slova = $('slova-form');
let gotovo = [];
function rasstavit() {
  const el = slova.elements;
  gotovo = poAlfavitu(slovaIz(el.slova.value));
  if (el.povtory.checked) gotovo = gotovo.filter((s, i) => !i || s.toLowerCase() !== gotovo[i - 1].toLowerCase());
  $('slova-view').value = gotovo.map((s, i) => (el.nomera.checked ? `${i + 1}. ${s}` : s)).join('\n');
  $('slova-schet').textContent = gotovo.length ? `Слов: ${gotovo.length}` : 'Впишите слова слева';
}
slova.addEventListener('input', rasstavit);
slova.addEventListener('submit', (e) => { e.preventDefault(); });
slova.querySelector('[data-kopiya]').addEventListener('click', (e) => skopirovat($('slova-view').value, e.currentTarget));
slova.querySelector('[data-zapyataya]').addEventListener('click', (e) => skopirovat(gotovo.join(', '), e.currentTarget));
rasstavit();

/* ---------- Шифр ---------- */
const shifr = $('shifr-form');
const { tekst, chisla } = shifr.elements;
tekst.addEventListener('input', () => { chisla.value = vNomera(tekst.value); });
chisla.addEventListener('input', () => { tekst.value = izNomerov(chisla.value); });
shifr.addEventListener('submit', (e) => { e.preventDefault(); });
shifr.querySelector('[data-kopiya]').addEventListener('click', (e) => skopirovat(chisla.value, e.currentTarget));

/* ---------- Игра ---------- */
const [pole, schet] = [$('igra-alf-pole'), $('igra-alf-schet')];
const vybor = [...document.querySelectorAll('#igra-alf [data-igra]')];
let hod = null; // что происходит сейчас: { ryad, n, oshibki, nachalo } или { voprosy, n, verno }
let tik = 0;
const sekund = (ms) => (ms / 1000).toFixed(1).replace('.', ',');
const oshibok = (n) => (n ? `ошибок ${n}` : 'без ошибок');

function naVremya(skolko) {
  const ot = skolko === 33 ? 0 : Math.floor(Math.random() * (34 - skolko));
  const ryad = ALFAVIT.slice(ot, ot + skolko);
  hod = { ryad, n: 0, oshibki: 0, nachalo: 0 };
  pole.innerHTML = peremeshat(ryad).map((q) => `<button type="button" data-b="${q.b}">${q.b}</button>`).join('');
  schet.textContent = `Нажимайте по порядку, начните с ${ryad[0].b}. Время пойдёт с первой буквы.`;
}
function nazhali(k) {
  const nuzhna = hod.ryad[hod.n].b;
  if (k.classList.contains('est')) return;
  if (k.dataset.b !== nuzhna) { hod.oshibki++; k.classList.add('net'); setTimeout(() => k.classList.remove('net'), 350); return; }
  if (!hod.n) { hod.nachalo = Date.now(); clearInterval(tik); tik = setInterval(() => { schet.textContent = `Букв: ${hod.n} из ${hod.ryad.length}, время ${sekund(Date.now() - hod.nachalo)} с`; }, 100); }
  k.classList.add('est');
  if (++hod.n < hod.ryad.length) return;
  clearInterval(tik);
  const t = Date.now() - hod.nachalo;
  const klyuch = `knizhkoy-alfavit-${hod.ryad.length}`;
  const rekord = Number(localStorage.getItem(klyuch)) || Infinity;
  if (t < rekord) localStorage.setItem(klyuch, t);
  schet.textContent = `Готово за ${sekund(t)} с, ${oshibok(hod.oshibki)}. ${t < rekord ? 'Это ваш лучший результат!' : `Лучший результат: ${sekund(rekord)} с.`}`;
}

function ktoSosed() {
  const voprosy = peremeshat(ALFAVIT.slice(1, 32)).slice(0, 10).map((q) => { const posle = Math.random() < 0.6; return { posle, b: q.b, otvet: ALFAVIT[q.n - 1 + (posle ? 1 : -1)].b, n: q.n }; });
  hod = { voprosy, n: 0, verno: 0 };
  sprosit();
}
function sprosit() {
  const v = hod.voprosy[hod.n];
  if (!v) { pole.innerHTML = `<p>Верно ${hod.verno} из ${hod.voprosy.length}. ${hod.verno === 10 ? 'Алфавит вы знаете!' : hod.verno > 6 ? 'Почти всё, попробуйте ещё раз.' : 'Посмотрите на плакат и сыграйте снова.'}</p>`; schet.textContent = ''; return; }
  const ryadom = peremeshat(ALFAVIT.filter((q) => q.b !== v.otvet && q.b !== v.b && Math.abs(q.n - v.n) < 6)).slice(0, 3).map((q) => q.b);
  pole.innerHTML = `<p>Какая буква стоит ${v.posle ? 'после' : 'перед'} ${v.b}?</p>${peremeshat([v.otvet, ...ryadom]).map((b) => `<button type="button" data-b="${b}">${b}</button>`).join('')}`;
  schet.textContent = `Вопрос ${hod.n + 1} из ${hod.voprosy.length}, верно ${hod.verno}`;
}
function otvetili(k) {
  if (hod.zhdyom) return;
  const v = hod.voprosy[hod.n];
  const tekushchiy = hod;
  if (k.dataset.b === v.otvet) hod.verno++;
  else k.classList.add('net');
  pole.querySelector(`[data-b="${v.otvet}"]`).classList.add('est');
  hod.zhdyom = true;
  setTimeout(() => { if (hod !== tekushchiy) return; hod.zhdyom = false; hod.n++; sprosit(); }, k.dataset.b === v.otvet ? 500 : 1500);
}
function nachat(vid) {
  clearInterval(tik);
  vybor.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.igra === vid)));
  if (vid === 'sosed') ktoSosed(); else naVremya(Number(vid));
}
vybor.forEach((k) => k.addEventListener('click', () => { nachat(k.dataset.igra); goal('play', { igra: `alfavit-${k.dataset.igra}` }); }));
pole.addEventListener('click', (e) => { const k = e.target.closest('button'); if (k) (hod.ryad ? nazhali : otvetili)(k); });
nachat('10');
