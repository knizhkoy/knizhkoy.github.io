// Страница «Словарные слова»: тренажёр (вставить буквы, запомнить и написать, диктант голосом) и свои листы.
import { peremeshat } from './engine/alfavit.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { SLOVA, klass, mesta, otmetka, proverit, svoiSlova } from './engine/slovar.js';
import { VIDY } from './engine/slovar-list.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const chisto = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const slov = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'слово' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'слова' : 'слов'}`;
/** Слово с выделенными трудными буквами <b> и ударением <i>: знак над буквой ставит css. */
const sBukvami = ({ s, u, t }) => [...s].map((b, i) => { const q = i === u && b.toLowerCase() !== 'ё' ? `<i>${b}</i>` : b; return t.includes(i) ? `<b>${q}</b>` : q; }).join('');

/* ---------- Трудные слова этого ребёнка ---------- */
const KLYUCH = 'knizhkoy-slovar';
const trudnye = new Set((() => { try { return JSON.parse(localStorage.getItem(KLYUCH)) ?? []; } catch { return []; } })().filter((s) => SLOVA.some((q) => q.s === s)));
const zapomnit = () => { try { localStorage.setItem(KLYUCH, JSON.stringify([...trudnye])); } catch { /* без памяти тоже работает */ } };

/* ---------- Голос ---------- */
const golos = () => { const v = 'speechSynthesis' in window ? speechSynthesis.getVoices().filter((q) => /^ru/i.test(q.lang)) : []; return v.find((q) => q.localService) ?? v[0] ?? null; }; // сначала голос самого устройства: он не отправляет текст в интернет
function skazat(...frazy) {
  if (!golos()) return;
  speechSynthesis.cancel();
  frazy.forEach((t, i) => { const f = new SpeechSynthesisUtterance(t); f.lang = 'ru-RU'; f.voice = golos(); f.rate = i % 2 ? 0.85 : 0.7; speechSynthesis.speak(f); });
}

/* ---------- Тренажёр ---------- */
const [vybor, kak, skolko, schet, pole, otvet, itog, podskazka, slushat] = ['klass', 'kak', 'skolko', 'schet', 'pole', 'otvet', 'itog', 'podskazka', 'slushat'].map((n) => $(`sl-${n}`));
let hod = null; // { ryad, n, verno: [], oshibki: [], q, gotovo, mimo, shag }
let taymer = 0;

const estGolos = () => { kak.querySelector('[value="sluh"]').disabled = !golos(); slushat.hidden = !golos(); };
estGolos();
if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', estGolos);

const klassy = () => { const o = vybor.querySelector('[value="moi"]'); o.hidden = o.disabled = !trudnye.size; o.textContent = `Мои трудные слова (${trudnye.size})`; if (!trudnye.size && vybor.value === 'moi') vybor.value = '2'; };
const nabor = () => (vybor.value === 'moi' ? SLOVA.filter((q) => trudnye.has(q.s)) : klass(Number(vybor.value)));

function novyy(spisok = null) {
  clearTimeout(taymer);
  const slova = spisok ?? peremeshat(nabor()).slice(0, Number(skolko.value) || 999);
  hod = { ryad: slova, n: -1, verno: [], oshibki: [] };
  itog.hidden = true;
  dalshe();
}
function dalshe() {
  clearTimeout(taymer);
  hod.n++;
  if (hod.n >= hod.ryad.length) { konec(); return; }
  Object.assign(hod, { q: hod.ryad[hod.n], gotovo: false, mimo: false, shag: 0 });
  schet.textContent = `Слово ${hod.n + 1} из ${hod.ryad.length}`;
  otvet.textContent = '';
  podskazka.disabled = false;
  if (kak.value === 'vstavit') vstavit(); else pisat(kak.value === 'zapomnit');
}
const kartinka = (q) => (q.r ? `<img src="kartinki/${q.r}.webp" width="160" height="160" alt="">` : '');

function vstavit() {
  const { q } = hod;
  const m = mesta(q);
  const teper = m[hod.shag];
  const bukvy = [...q.s].map((b, i) => {
    const n = m.findIndex((x) => i >= x.i && i < x.i + x.n);
    if (n < 0) return chisto(b);
    if (i > m[n].i) return '';
    return n < hod.shag ? `<b>${m[n].verno}</b>` : `<span class="pusto${n === hod.shag ? ' teper' : ''}">?</span>`;
  }).join('');
  pole.innerHTML = `${kartinka(q)}<p class="slovo" aria-label="Слово с пропуском">${bukvy}</p><p class="vybor">${teper.v.map((v) => `<button type="button" class="btn" data-b="${v}" aria-label="${v === '–' ? 'ничего не пишется' : v}">${v}</button>`).join('')}</p>`;
  if (hod.n || hod.shag) pole.querySelector('[data-b]').focus({ preventScroll: true });
}
pole.addEventListener('click', (e) => {
  const k = e.target.closest('[data-b]');
  if (!k || hod.gotovo) return;
  nachali();
  const m = mesta(hod.q);
  if (k.dataset.b !== m[hod.shag].verno) { hod.mimo = true; k.disabled = true; k.classList.add('mimo'); otvet.textContent = `Не эта. ${hod.q.k < 4 ? hod.q.p : 'Попробуйте другую.'}`; return; }
  hod.shag++;
  if (hod.shag < m.length) { if (!hod.mimo) otvet.textContent = ''; vstavit(); return; }
  gotovo(!hod.mimo);
});

function pisat(pokazat) {
  const { q } = hod;
  const pole2 = () => {
    pole.innerHTML = `${kartinka(q)}<form class="napisat"><label>Напишите слово <input type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40"></label><button class="btn primary" type="submit">Проверить</button></form>${pokazat ? '<p><button class="btn" type="button" data-eshche>Показать ещё раз</button></p>' : ''}`;
    pole.querySelector('input').focus({ preventScroll: true });
  };
  if (pokazat) {
    pole.innerHTML = `${kartinka(q)}<p class="slovo">${sBukvami(q)}</p><p>Запоминайте: слово сейчас спрячется.</p>`;
    taymer = setTimeout(pole2, 1500 + q.s.length * 250);
  } else { pole2(); skazat(q.s, q.f, q.s); }
}
pole.addEventListener('click', (e) => { if (e.target.closest('[data-eshche]')) pisat(true); });
pole.addEventListener('submit', (e) => {
  e.preventDefault();
  if (hod.gotovo) return;
  const vvod = pole.querySelector('input').value;
  if (!vvod.trim()) return;
  nachali();
  gotovo(!proverit(hod.q, vvod), proverit(hod.q, vvod) === 'bukva' ? 'Это слово пишут с большой буквы.' : `Вы написали «${vvod.trim()}».`);
});
function gotovo(verno, pochemu = '') {
  const { q } = hod;
  hod.gotovo = true;
  (verno ? hod.verno : hod.oshibki).push(q);
  if (verno) trudnye.delete(q.s); else trudnye.add(q.s);
  zapomnit(); klassy();
  podskazka.disabled = true;
  pole.innerHTML = `${kartinka(q)}<p class="slovo ${verno ? 'da' : 'net'}">${sBukvami(q)}</p><p>${chisto(q.f)}</p><p class="vybor"><button type="button" class="btn primary" data-dalshe>${hod.n + 1 < hod.ryad.length ? 'Дальше' : 'Итог'}</button></p>`;
  otvet.textContent = verno ? 'Верно!' : `${pochemu} ${q.k < 4 ? q.p : ''}`.trim() || 'Запомните это слово.';
  pole.querySelector('[data-dalshe]').focus({ preventScroll: true });
}
pole.addEventListener('click', (e) => { if (e.target.closest('[data-dalshe]')) dalshe(); });
function konec() {
  const [n, mimo] = [hod.ryad.length, hod.oshibki];
  schet.textContent = `Готово: верно ${n - mimo.length} из ${n}`;
  otvet.textContent = '';
  podskazka.disabled = true;
  pole.innerHTML = `<p class="slovo da">${mimo.length ? 'Почти всё' : 'Без ошибок!'}</p><p class="vybor"><button type="button" class="btn primary" data-novye>Новые слова</button></p>`;
  itog.hidden = false;
  itog.innerHTML = `<p>За словарный диктант из ${n} слов с таким результатом обычно ставят «${otmetka(n, mimo.length)}».</p>${mimo.length ? `<p>Повторите: ${mimo.map((q) => sBukvami(q)).join(', ')}.</p><p class="knopki"><button type="button" class="btn" data-oshibki>Ещё раз эти слова</button> <button type="button" class="btn" data-list>Сделать из них лист</button></p>` : ''}`;
}
pole.addEventListener('click', (e) => { if (e.target.closest('[data-novye]')) novyy(); });
itog.addEventListener('click', (e) => {
  if (e.target.closest('[data-oshibki]')) novyy(peremeshat(hod.oshibki));
  if (e.target.closest('[data-list]')) { el.klass.value = 'svoi'; el.svoi.value = hod.oshibki.map((q) => q.s).join('\n'); risuj(); form.scrollIntoView({ behavior: 'smooth' }); }
});
podskazka.addEventListener('click', () => { if (hod?.q) otvet.textContent = hod.q.p; });
slushat.addEventListener('click', () => { if (hod?.q) skazat(hod.q.s, hod.q.f); });
for (const v of [vybor, kak, skolko]) v.addEventListener('change', () => novyy());
let nachato = false;
function nachali() { if (nachato) return; nachato = true; goal('play', { igra: 'slovar' }); }
$('sl-zanovo').addEventListener('click', () => novyy());
klassy();
if (/^[1-4]$/.test(new URLSearchParams(location.search).get('klass') ?? '')) vybor.value = new URLSearchParams(location.search).get('klass');
novyy();

/* ---------- Свои листы ---------- */
const form = $('slovar-form');
const [listki, note, svoiPole] = [$('slovar-listy'), $('slovar-note'), $('slovar-svoi')];
const el = form.elements;
let vybrano = [];
const vzyat = () => {
  if (el.klass.value === 'svoi') return svoiSlova(el.svoi.value);
  const vse = klass(Number(el.klass.value));
  const n = Number(el.skolko.value) || vse.length;
  return n < vse.length ? peremeshat(vse).slice(0, n) : vse;
};
const NAZVANIYA = { propuski: 'Вставь буквы', spisat: 'Спиши и запомни', diktant: 'Словарный диктант', kartochki: 'Карточки', spisok: 'Список слов' };
const nazvanie = () => (el.klass.value === 'svoi' ? 'Словарные слова' : `Словарные слова ${el.klass.value} класса`);
const listy = () => VIDY[el.vid.value](vybrano, nazvanie());
function risuj(novye = true) {
  svoiPole.hidden = el.klass.value !== 'svoi';
  el.skolko.closest('label').hidden = el.klass.value === 'svoi';
  if (novye) vybrano = vzyat();
  const bez = el.vid.value === 'propuski' ? vybrano.filter((q) => !q.t.length) : [];
  if (!vybrano.length) { listki.innerHTML = ''; note.textContent = 'Впишите слова: каждое с новой строки или через запятую.'; return; }
  const vse = listy();
  listki.innerHTML = vse.slice(0, 2).map((l, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(l)}</svg></li>`).join('');
  note.textContent = `${slov(vybrano.length)[0].toUpperCase()}${slov(vybrano.length).slice(1)}, листов: ${vse.length}.${vse.length > 2 ? ' Здесь первые два.' : ''}${bez.length ? ` Без пропуска: ${bez.slice(0, 3).map((q) => q.s).join(', ')}. Возьмите нужную букву в скобки, например к(о)рова.` : ''}`;
}
form.addEventListener('input', () => risuj());
form.querySelector('[data-drugie]').addEventListener('click', () => risuj());
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!vybrano.length) { risuj(false); el.svoi.focus(); return; }
  const knopka = form.querySelector('[type="submit"]');
  knopka.disabled = true;
  try {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    const imya = `${nazvanie()}. ${NAZVANIYA[el.vid.value]}`;
    savePdf(await listyPdf(listy(), shrifty, imya), `${imya}.pdf`, form);
    goal('download', { mode: 'slovar', vid: el.vid.value, klass: el.klass.value });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
});
risuj();
