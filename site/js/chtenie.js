// Страницы «Техника чтения»: секундомер на минуту, счёт слов, отметки ошибок и список замеров в этом браузере.
import { TEKSTY } from './engine/chtenie-teksty.js';
import { oshibok, skorost, slova, slovV, sovet } from './engine/zamer.js';
import { goal } from './stats.js';

const $ = (n) => document.getElementById(`ch-${n}`);
const chisto = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const [klass, vybor, svoi, schet, vremya, polosa, nachat, gotovo, zanovo, pole, itog, rukoy, chislo, zapisi, spisok] = ['klass', 'tekst', 'svoi', 'schet', 'vremya', 'polosa', 'nachat', 'gotovo', 'zanovo', 'pole', 'itog', 'rukoy', 'chislo', 'zapisi', 'spisok'].map($);
const svoiPole = svoi.querySelector('textarea');
const MINUTA = 60;

const tekushchiy = () => (klass.value === 'svoi' ? null : TEKSTY.find((d) => d.id === vybor.value));
const tekst = () => tekushchiy()?.t ?? svoiPole.value.trim();

let hod = 'gotov'; // gotov → idet → vybor (минута прошла, ждём последнее слово) → vse
let start = 0;
let chasy = 0;
let zvuk;
let vsego = 0;
let minuta = false; // минута уже прозвенела
const oshibki = new Set();

/* ---------- Текст по словам ---------- */
const slovaStr = () => [...pole.querySelectorAll('.sl')];
function pokazat() {
  let i = 0;
  pole.innerHTML = tekst().split(/\n+/).filter((q) => q.trim()).map((abzac) => `<p>${abzac.trim().split(/\s+/).map((s) => (slova(s).length ? `<span class="sl" data-i="${i++}">${chisto(s)}</span>` : chisto(s))).join(' ')}</p>`).join('');
  vsego = i;
}

/* ---------- Секундомер ---------- */
function signal() {
  if (!zvuk) return;
  for (const [t, f] of [[0, 660], [0.22, 880]]) {
    const o = zvuk.createOscillator(); const g = zvuk.createGain();
    o.frequency.value = f; o.connect(g); g.connect(zvuk.destination);
    g.gain.setValueAtTime(0.15, zvuk.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, zvuk.currentTime + t + 0.2);
    o.start(zvuk.currentTime + t); o.stop(zvuk.currentTime + t + 0.21);
  }
}
const proshlo = () => (performance.now() - start) / 1000;
const chasyStr = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function tik() {
  const s = proshlo();
  vremya.textContent = chasyStr(s);
  polosa.style.width = `${Math.min(100, (s / MINUTA) * 100)}%`;
  if (s < MINUTA || minuta) return;
  minuta = true;
  signal();
  hod = 'vybor';
  pole.dataset.hod = hod;
  clearInterval(chasy);
  vremya.textContent = '1:00';
  gotovo.hidden = true;
  rukoy.hidden = false;
  schet.textContent = 'Минута! Нажмите на последнее прочитанное слово, а ребёнок пусть спокойно дочитает.';
}
nachat.addEventListener('click', () => {
  if (!tekst()) { schet.textContent = 'Сначала впишите или вставьте текст.'; svoiPole.focus(); return; }
  goal('play', { igra: 'chtenie' });
  try { zvuk ??= new AudioContext(); zvuk.resume(); } catch { /* звука нет, хватит надписи */ }
  oshibki.clear();
  pokazat();
  hod = 'idet'; minuta = false;
  pole.dataset.hod = hod;
  pole.hidden = false; itog.hidden = true; rukoy.hidden = true;
  nachat.hidden = true; gotovo.hidden = false; zanovo.hidden = false;
  schet.textContent = 'Читает! Ошибся в слове, нажмите на это слово, не перебивая.';
  start = performance.now();
  clearInterval(chasy);
  chasy = setInterval(tik, 200);
  tik();
  pole.scrollIntoView({ block: 'nearest' });
});

/* ---------- Результат ---------- */
function zakonchit(prochitano, sekund) {
  clearInterval(chasy);
  const popravka = hod === 'vse'; // нажали другое последнее слово: замер тот же
  hod = 'vse';
  pole.dataset.hod = hod;
  const vMinutu = skorost(prochitano, sekund);
  const oshib = [...oshibki].filter((i) => i < prochitano).length;
  const d = tekushchiy();
  slovaStr().forEach((el, i) => el.classList.toggle('posle', i >= prochitano));
  gotovo.hidden = rukoy.hidden = true;
  nachat.hidden = false; nachat.textContent = 'Прочитать ещё раз';
  schet.textContent = 'Замер готов';
  itog.hidden = false;
  itog.innerHTML = `<p class="ch-chislo"><b>${vMinutu}</b> ${slovV(vMinutu).replace(/^\d+ /, '')} в минуту${oshib ? `, ${oshibok(oshib)}` : ', без ошибок'}</p><p>${sovet(d?.k, vMinutu, oshib, prochitano)}</p>${d ? `<details open><summary>Понял ли ребёнок прочитанное?</summary><ol>${d.v.map(([v, o]) => `<li>${v} <span class="hint">Ответ: ${o}</span></li>`).join('')}</ol></details>` : ''}`;
  zapisat({ d: new Date().toLocaleDateString('ru-RU'), n: d ? `${d.n}, ${d.k} класс` : 'Свой текст', v: vMinutu, o: oshib }, popravka);
}
const poslednee = (n) => zakonchit(Math.min(vsego, Math.max(1, n)), MINUTA);
gotovo.addEventListener('click', () => zakonchit(vsego, proshlo()));
pole.addEventListener('click', (e) => {
  const el = e.target.closest('.sl');
  if (!el) return;
  const i = Number(el.dataset.i);
  if (hod === 'vybor' || (hod === 'vse' && minuta)) { poslednee(i + 1); return; }
  if (hod !== 'idet') return;
  if (oshibki.has(i)) oshibki.delete(i); else oshibki.add(i);
  el.classList.toggle('oshibka', oshibki.has(i));
});
rukoy.addEventListener('submit', (e) => { e.preventDefault(); if (chislo.value) poslednee(Number(chislo.value)); });

/* ---------- Замеры: только в этом браузере ---------- */
const KLUCH = 'knizhkoy-chtenie';
const zamery = () => { try { return JSON.parse(localStorage.getItem(KLUCH)) || []; } catch { return []; } };
function risovatSpisok() {
  const vse = zamery();
  zapisi.hidden = !vse.length;
  spisok.innerHTML = vse.slice().reverse().map((q) => `<li>${chisto(q.d)}: ${slovV(Number(q.v))} в минуту, ${oshibok(Number(q.o))}. ${chisto(q.n)}</li>`).join('');
}
function zapisat(q, vmesto) {
  try { localStorage.setItem(KLUCH, JSON.stringify([...(vmesto ? zamery().slice(0, -1) : zamery()), q].slice(-12))); } catch { /* память закрыта, замер просто не запомнится */ }
  risovatSpisok();
}
$('ochistit').addEventListener('click', () => { try { localStorage.removeItem(KLUCH); } catch { /* нечего стирать */ } risovatSpisok(); });

/* ---------- Выбор ---------- */
function novyy() {
  clearInterval(chasy);
  hod = 'gotov'; pole.dataset.hod = hod; pole.dataset.klass = klass.value;
  pole.hidden = itog.hidden = gotovo.hidden = zanovo.hidden = rukoy.hidden = true;
  nachat.hidden = false; nachat.textContent = 'Начать чтение';
  vremya.textContent = '0:00'; polosa.style.width = '0'; chislo.value = '';
  const d = tekushchiy();
  schet.textContent = d ? `«${d.n}», ${slovV(d.slov)}. Текст появится, когда нажмёте «Начать чтение».` : 'Вставьте любой текст: мы сосчитаем слова и включим минуту.';
}
function smenitKlass(id) {
  const k = klass.value;
  svoi.hidden = k !== 'svoi';
  vybor.closest('label').hidden = k === 'svoi';
  if (k !== 'svoi') { vybor.innerHTML = TEKSTY.filter((d) => d.k === Number(k)).map((d) => `<option value="${d.id}">${d.n}, ${slovV(d.slov)}</option>`).join(''); if (id) vybor.value = id; }
  novyy();
}
klass.addEventListener('change', () => smenitKlass());
vybor.addEventListener('change', novyy);
zanovo.addEventListener('click', novyy);
document.addEventListener('click', (e) => {
  const s = e.target.closest('a[data-chtenie]');
  if (!s) return;
  klass.value = s.dataset.chtenie[0];
  smenitKlass(s.dataset.chtenie);
});
klass.value = document.getElementById('chtenie').dataset.klass;
smenitKlass();
risovatSpisok();
