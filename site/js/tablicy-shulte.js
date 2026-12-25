// Таблицы Шульте: тренажёр на экране с таймером и серией из пяти таблиц, ниже — свои листы для печати.
import { itog, opisanie, poryadok, tablica, vCentre } from './engine/shulte.js';
import { listShulte } from './engine/shulte-list.js';
import { vSvg } from './engine/list.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const zerno = () => Math.floor(Math.random() * 1e9) + 1;
const razobrat = (v) => { const [vid, n] = v.split('-'); return [vid, Number(n)]; };
const sek = (v) => `${v.toFixed(1).replace('.', ',')} с`;
const dolya = (v) => v.toFixed(2).replace('.', ',');
const bolshe = (v) => Math.round(v * 100) > 100; // как видит человек: 1,00 — это ещё не «дольше»

/* ---------- Тренажёр ---------- */
const [pole, schet, itogi, vid, seriya, pokazyvat, zakrashivat, centr] = ['pole', 'schet', 'itog', 'vid', 'seriya', 'pokazyvat', 'zakrashivat', 'centr'].map((n) => document.getElementById(`sh-${n}`));
const PAMYAT = 'knizhkoy-shulte';
const rekordy = (() => { try { return JSON.parse(localStorage.getItem(PAMYAT)) ?? {}; } catch { return {}; } })();

let t = null; // таблица на экране
let vse = []; // что искать, по порядку
let shag = 0;
let oshibok = 0;
let start = 0;
let vremena = []; // таблицы этой серии

const imya = (q) => (q.k ? `${q.t} красную` : t.vid === 'gorbov' ? `${q.t} чёрную` : q.t);
const skolko = () => Number(seriya.value);

function razmetka() {
  pole.style.setProperty('--n', t.n);
  pole.classList.toggle('s-centrom', centr.checked);
  pole.classList.toggle('s-zakraskoy', zakrashivat.checked);
}
function gotovitsya() {
  t = tablica(...razobrat(vid.value), zerno());
  vse = poryadok(t.vid, t.n);
  shag = oshibok = start = 0;
  razmetka();
  const nadpis = skolko() > 1 && vremena.length < skolko() ? `Таблица ${vremena.length + 1} из ${skolko()}` : opisanie(t)[0];
  pole.innerHTML = `<div class="shulte-start"><b>${nadpis}</b><button type="button" class="btn primary" data-start>Начать</button></div>`;
  schet.textContent = `${opisanie(t)[1]}.`;
}
function nachat() {
  if (vremena.length >= skolko()) { vremena = []; itogi.hidden = true; }
  pole.innerHTML = t.kl.map((q, i) => `<button type="button" data-i="${q.i}" class="${[q.k ? 'kr' : '', vCentre(i, t.n) ? 'centr' : ''].filter(Boolean).join(' ')}">${q.t}</button>`).join('');
  start = performance.now();
  chto();
}
const chto = () => { schet.textContent = pokazyvat.checked ? `Ищите: ${imya(vse[shag])}` : 'Время идёт…'; };

function konec() {
  const s = (performance.now() - start) / 1000;
  start = 0;
  vremena.push(s);
  const klyuch = vid.value;
  const byl = rekordy[klyuch];
  const rekord = !oshibok && (!byl || s < byl);
  if (rekord) { rekordy[klyuch] = Math.round(s * 10) / 10; try { localStorage.setItem(PAMYAT, JSON.stringify(rekordy)); } catch { /* память закрыта — рекорд живёт до перезагрузки */ } }
  const o = oshibok ? `, ошибок: ${oshibok}` : ', без ошибок';
  const n = vremena.length;
  gotovitsya();
  schet.textContent = `Готово: ${sek(s)}${o}. ${rekord ? (byl ? 'Это ваш новый рекорд!' : 'Первый результат записан.') : byl ? `Лучшее время без ошибок: ${sek(byl)}.` : ''}`;
  if (skolko() === 1) { vremena = []; goal('play', { igra: `shulte-${klyuch}` }); return; }
  pokazatItog(n === skolko());
  if (n === skolko()) { pole.querySelector('b').textContent = 'Серия закончена'; pole.querySelector('[data-start]').textContent = 'Ещё одна серия'; goal('play', { igra: `shulte-seriya-${klyuch}` }); }
}
function pokazatItog(polnyy) {
  itogi.hidden = false;
  const stroki = `<p>${vremena.map((v, i) => `<span>Т${i + 1}: <b>${sek(v)}</b></span>`).join(' ')}</p>`;
  if (!polnyy) { itogi.innerHTML = stroki; return; }
  const q = itog(vremena);
  itogi.innerHTML = `${stroki}<ul>
<li><b>Среднее время (ЭР): ${sek(q.er)}</b>. ${vid.value === 'chisla-5' ? 'Сравните с <a href="#normy">ориентирами по возрасту</a>.' : 'Сравнивайте со своими прошлыми сериями.'}</li>
<li><b>Врабатываемость (ВР): ${dolya(q.vr)}</b>. ${!bolshe(q.vr) ? 'Включились сразу: первая таблица не медленнее остальных.' : 'Первая таблица дольше средней: нужен небольшой разогрев.'}</li>
<li><b>Устойчивость (ПУ): ${dolya(q.pu)}</b>. ${!bolshe(q.pu) ? 'К четвёртой таблице внимание не устало.' : 'К четвёртой таблице стало труднее: сделайте перерыв.'}</li>
</ul>`;
}

pole.addEventListener('click', ({ target }) => {
  if (target.closest('[data-start]')) { nachat(); return; }
  const k = target.closest('[data-i]');
  if (!k || !start) return;
  if (Number(k.dataset.i) !== shag) {
    if (k.classList.contains('est')) return;
    oshibok++;
    k.classList.remove('mimo'); void k.offsetWidth; k.classList.add('mimo');
    return;
  }
  k.classList.add('est');
  shag++;
  if (shag === vse.length) konec(); else chto();
});
const zanovo = () => { vremena = []; itogi.hidden = true; gotovitsya(); };
document.getElementById('sh-zanovo').addEventListener('click', zanovo);
vid.addEventListener('change', zanovo);
seriya.addEventListener('change', zanovo);
for (const g of [centr, zakrashivat]) g.addEventListener('change', razmetka);
pokazyvat.addEventListener('change', () => { if (start) chto(); });
gotovitsya();

/* ---------- Свои листы ---------- */
const form = document.getElementById('shulte-form');
const [listki, note] = ['listy', 'note'].map((n) => document.getElementById(`shulte-${n}`));
const el = form.elements;
let nabor = zerno();
const vseListy = (skolkoListov) => {
  const [v, n] = razobrat(el.vid.value);
  const na = Number(el.na.value);
  const opcii = { cvet: el.cvet.checked, centr: el.centr.checked, raznye: el.raznye.checked };
  return Array.from({ length: skolkoListov }, (_, i) => listShulte(Array.from({ length: na }, (_, j) => tablica(v, n, nabor + (i * na + j) * 101)), opcii, i * na));
};
const listov = () => Math.min(30, Math.max(1, Math.round(Number(el.listov.value)) || 1));
function risuj() {
  const n = listov();
  listki.innerHTML = vseListy(Math.min(n, 2)).map((l, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(l)}</svg></li>`).join('');
  note.textContent = `Таблиц: ${n * Number(el.na.value)}, все разные.${n > 2 ? ' Здесь первые два листа.' : ''}`;
}
form.addEventListener('input', risuj);
form.querySelector('[data-drugie]').addEventListener('click', () => { nabor = zerno(); risuj(); });
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const knopka = form.querySelector('[type="submit"]');
  knopka.disabled = true;
  try {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    const nazvanie = opisanie({ vid: razobrat(el.vid.value)[0], n: razobrat(el.vid.value)[1] })[0];
    savePdf(await listyPdf(vseListy(listov()), shrifty, nazvanie), `${nazvanie.replace('×', 'на')}.pdf`, form);
    goal('download', { mode: 'shulte', vid: el.vid.value, na: el.na.value });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
});
risuj();
