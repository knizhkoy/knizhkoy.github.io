// Общее для страниц с русским и английским алфавитом: копирование, запись алфавита строкой, игра на время и вопросы.
import { peremeshat } from './engine/alfavit.js';
import { narisovat, vSvg } from './engine/rebus.js';
import { goal } from './stats.js';

export async function skopirovat(tekst, knopka) {
  const bylo = knopka.dataset.bylo ??= knopka.textContent;
  try { await navigator.clipboard.writeText(tekst); knopka.textContent = 'Скопировано'; } catch { knopka.textContent = 'Выделите и скопируйте'; }
  setTimeout(() => { knopka.textContent = bylo; }, 1800);
}

/** Форма «Скопировать алфавит». */
export function zapisAlfavita(vidy) {
  const [form, view] = [document.getElementById('kopiya'), document.getElementById('kopiya-view')];
  const zapisat = () => { view.value = vidy[form.elements.vid.value][1](); };
  form.addEventListener('change', zapisat);
  form.addEventListener('submit', (e) => { e.preventDefault(); });
  form.querySelector('[data-kopiya]').addEventListener('click', (e) => skopirovat(view.value, e.currentTarget));
  zapisat();
}

/** Кнопка «Послушать»: видна только там, где есть голос нужного языка. chto() отдаёт текст. */
export function golos(knopka, yazyk, chto) {
  if (!('speechSynthesis' in window)) return;
  const nash = () => { const v = speechSynthesis.getVoices().sort((a, b) => b.localService - a.localService); return v.find((q) => q.lang.replace('_', '-') === yazyk) ?? v.find((q) => q.lang.startsWith(yazyk.slice(0, 2))); };
  const proverit = () => { knopka.hidden = !nash(); };
  proverit();
  speechSynthesis.addEventListener?.('voiceschanged', proverit);
  knopka.addEventListener('click', () => {
    const f = new SpeechSynthesisUtterance(chto());
    f.lang = yazyk; f.voice = nash() ?? null; f.rate = 0.8;
    speechSynthesis.cancel();
    speechSynthesis.speak(f);
  });
}

/** Панель #azbuka: кнопки букв, карточка, «Назад» и «Дальше», голос. html(буква, kartinka, соседи) отдаёт содержимое карточки. */
export function azbuka(alf, html, { yazyk, skazat, klyuch }) {
  const [korob, kartochka] = [document.getElementById('azbuka'), document.getElementById('azbuka-kartochka')];
  const knopki = [...korob.querySelectorAll('.azbuka-bukvy button')];
  let teper = 0;
  let R = null; // картинки приходят отдельно: без них остаются слова
  const kartinka = (k) => (R?.[k] ? `<svg viewBox="0 0 44 44" aria-hidden="true">${vSvg(narisovat([{ k, a: 0, b: 0 }], R, [2, 2, 40, 40], { bolshe: 40, lw: 0.6 }))}</svg>` : '');
  function vybrat(n) {
    teper = (n + alf.length) % alf.length;
    const [do_, posle] = [alf[teper - 1], alf[teper + 1]];
    knopki.forEach((k, i) => k.setAttribute('aria-pressed', String(i === teper)));
    kartochka.innerHTML = html(alf[teper], kartinka, `${do_ ? `Перед ней ${do_.b}` : 'С неё начинается алфавит'}${posle ? `, после неё ${posle.b}` : ', дальше букв нет'}.`);
  }
  knopki.forEach((k, i) => k.addEventListener('click', () => { vybrat(i); if (korob.dataset.nachali) return; korob.dataset.nachali = 1; goal('play', { igra: klyuch }); }));
  korob.querySelector('[data-nazad]').addEventListener('click', () => vybrat(teper - 1));
  korob.querySelector('[data-dalshe]').addEventListener('click', () => vybrat(teper + 1));
  golos(korob.querySelector('[data-golos]'), yazyk, () => skazat(alf[teper]));
  vybrat(0);
  fetch('kartinki.json').then((r) => r.json()).then((j) => { R = j; vybrat(teper); }).catch(() => {});
}

const sekund = (ms) => (ms / 1000).toFixed(1).replace('.', ',');
const oshibok = (n) => (n ? `ошибок ${n}` : 'без ошибок');
/** Три буквы рядом с верной, чтобы было над чем подумать. */
export const pohozhie = (alf, b, krome = b) => { const n = alf.findIndex((q) => q.b === b); return peremeshat(alf.filter((q, i) => q.b !== b && q.b !== krome && Math.abs(i - n) < 7)).slice(0, 3).map((q) => q.b); };
const ktoSosed = (alf) => peremeshat(alf.slice(1, -1)).slice(0, 10).map((q) => { const posle = Math.random() < 0.6; const otvet = alf[q.n - 1 + (posle ? 1 : -1)].b; return { t: `Какая буква стоит ${posle ? 'после' : 'перед'} ${q.b}?`, otvet, varianty: pohozhie(alf, otvet, q.b) }; });

/** Игра #igra-alf: буквы по порядку на время (кнопка data-igra с числом) и вопросы. voprosy — свои наборы: { имя: () => [{ t, otvet, varianty }] }. */
export function igra(alf, klyuch, voprosy = {}) {
  const [pole, schet] = [document.getElementById('igra-alf-pole'), document.getElementById('igra-alf-schet')];
  const vybor = [...document.querySelectorAll('#igra-alf [data-igra]')];
  const nabory = { sosed: () => ktoSosed(alf), ...voprosy };
  let hod = null; // { ryad, n, oshibki, nachalo } или { voprosy, n, verno }
  let tik = 0;

  function naVremya(skolko) {
    const ot = Math.floor(Math.random() * (alf.length - skolko + 1));
    const ryad = alf.slice(ot, ot + skolko);
    hod = { ryad, n: 0, oshibki: 0, nachalo: 0 };
    pole.innerHTML = peremeshat(ryad).map((q) => `<button type="button" data-b="${q.b}">${q.b}</button>`).join('');
    schet.textContent = `Нажимайте по порядку, начните с ${ryad[0].b}. Время пойдёт с первой буквы.`;
  }
  function nazhali(k) {
    if (k.classList.contains('est')) return;
    if (k.dataset.b !== hod.ryad[hod.n].b) { hod.oshibki++; k.classList.add('net'); setTimeout(() => k.classList.remove('net'), 350); return; }
    if (!hod.n) { hod.nachalo = Date.now(); clearInterval(tik); tik = setInterval(() => { schet.textContent = `Букв: ${hod.n} из ${hod.ryad.length}, время ${sekund(Date.now() - hod.nachalo)} с`; }, 100); }
    k.classList.add('est');
    if (++hod.n < hod.ryad.length) return;
    clearInterval(tik);
    const t = Date.now() - hod.nachalo;
    const mesto = `knizhkoy-${klyuch}-${hod.ryad.length}`;
    const rekord = Number(localStorage.getItem(mesto)) || Infinity;
    if (t < rekord) localStorage.setItem(mesto, t);
    schet.textContent = `Готово за ${sekund(t)} с, ${oshibok(hod.oshibki)}. ${t < rekord ? 'Это ваш лучший результат!' : `Лучший результат: ${sekund(rekord)} с.`}`;
  }
  function sprosit() {
    const v = hod.voprosy[hod.n];
    if (!v) { pole.innerHTML = `<p>Верно ${hod.verno} из ${hod.voprosy.length}. ${hod.verno === hod.voprosy.length ? 'Алфавит вы знаете!' : hod.verno > 6 ? 'Почти всё, попробуйте ещё раз.' : 'Посмотрите на плакат и сыграйте снова.'}</p>`; schet.textContent = ''; return; }
    pole.innerHTML = `<p>${v.t}</p>${peremeshat([v.otvet, ...v.varianty]).map((b) => `<button type="button" data-b="${b}">${b}</button>`).join('')}`;
    schet.textContent = `Вопрос ${hod.n + 1} из ${hod.voprosy.length}, верно ${hod.verno}`;
  }
  function otvetili(k) {
    if (hod.zhdyom) return;
    const [tekushchiy, v] = [hod, hod.voprosy[hod.n]];
    const verno = k.dataset.b === v.otvet;
    if (verno) hod.verno++; else k.classList.add('net');
    pole.querySelector(`[data-b="${v.otvet}"]`).classList.add('est');
    hod.zhdyom = true;
    setTimeout(() => { if (hod !== tekushchiy) return; hod.zhdyom = false; hod.n++; sprosit(); }, verno ? 500 : 1500);
  }
  function nachat(vid) {
    clearInterval(tik);
    vybor.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.igra === vid)));
    if (nabory[vid]) { hod = { voprosy: nabory[vid](), n: 0, verno: 0 }; sprosit(); } else naVremya(Number(vid));
  }
  vybor.forEach((k) => k.addEventListener('click', () => { nachat(k.dataset.igra); goal('play', { igra: `${klyuch}-${k.dataset.igra}` }); }));
  pole.addEventListener('click', (e) => { const k = e.target.closest('button'); if (k) (hod.ryad ? nazhali : otvetili)(k); });
  nachat('10');
}
