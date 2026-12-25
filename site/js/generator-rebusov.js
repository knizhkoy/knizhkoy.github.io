// Генератор ребусов: человек пишет слова, картинки, запятые и буквы подбираются сами. Слова никуда не уходят, PDF и PNG собираются в браузере.
import { holst, shrift } from './engine/holst.js';
import { cvetBukv, kartinki, nepohozhiy, otdelno, varianty, vSvg } from './engine/rebus.js';
import { H, listy, NA_LISTE, otvety, poyasnit, W } from './engine/rebus-list.js';
import { savePdf, savePng } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('generator');
const [view, note] = ['view', 'note'].map((n) => document.getElementById(`generator-${n}`));
const el = form.elements;
const KLYUCH = 'knizhkoy-rebusy';
const PREDEL = NA_LISTE * 4;

let R = null;
let sostav = []; // [{ slovo, vse: варианты, i: какой показан }]
const pamyat = new Map(); // слово и уровень → варианты: при каждой букве заново не считаем
const vybrano = new Map(); // слово и уровень → номер, выбранный кнопкой

const cvetno = () => el.cvet.value !== 'chb';
const slovaFormy = () => [...new Set(el.slova.value.toLowerCase().replace(/-/g, '').split(/[^а-яё]+/).filter((s) => s.length > 1))];
const chasti = (q) => q.vse[q.i].chasti;
const bolshaya = (s) => s[0].toUpperCase() + s.slice(1);

function sobrat() {
  const vseSlova = slovaFormy();
  const uroven = Number(el.uroven.value);
  const byli = new Set();
  const ne = [];
  const trudnee = [];
  sostav = [];
  for (const slovo of vseSlova.slice(0, PREDEL)) {
    const k = `${uroven}|${slovo}`;
    if (!pamyat.has(k)) pamyat.set(k, varianty(slovo, Object.keys(R), uroven));
    const vse = pamyat.get(k);
    if (!vse.length) { ne.push(slovo); continue; }
    if (vse[0].uroven > uroven) trudnee.push(slovo);
    const i = vybrano.get(k) ?? nepohozhiy(vse, byli);
    for (const x of kartinki(vse[i].chasti)) byli.add(x);
    sostav.push({ slovo, k, vse, i });
  }
  const chto = (a) => a.map((s) => `«${s}»`).join(', ');
  note.textContent = [
    vseSlova.length ? '' : 'Впишите слова русскими буквами: через запятую, пробел или каждое с новой строки.',
    ne.length ? `Не получилось: ${chto(ne)}. Попробуйте другую форму слова или уровень «трудные».` : '',
    trudnee.length ? `Простого ребуса не нашлось, взяли потруднее: ${chto(trudnee)}.` : '',
    vseSlova.length > PREDEL ? `За один раз до ${PREDEL} слов, остальные соберите вторым файлом.` : '',
  ].filter(Boolean).join(' ');
  risuj();
  try { sessionStorage.setItem(KLYUCH, JSON.stringify(Object.fromEntries(['slova', 'nazvanie', 'uroven', 'otvet', 'cvet'].map((n) => [n, el[n].value])))); } catch { /* хранилище закрыто — не беда */ }
}
const odin = (q) => {
  const { w, h, list } = otdelno(chasti(q), R, { cvetno: cvetno() });
  return `<svg viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" style="max-width:${Math.round(w * 3)}px" role="img" aria-label="Ребус к слову «${q.slovo}»">${vSvg(list)}</svg>`;
};
const kartochka = (q, n) => `${odin(q)}<p><b>${bolshaya(q.slovo)}</b>: ${poyasnit(chasti(q))}</p><p class="rebus-knopki">${q.vse.length > 1 ? `<button class="btn" type="button" data-drugoy="${n}">Другой вариант</button> ` : ''}<button class="btn" type="button" data-png="${n}">Скачать PNG</button></p>`;
function risuj() {
  view.innerHTML = sostav.map((q, n) => `<li>${kartochka(q, n)}</li>`).join('');
  for (const b of form.querySelectorAll('[type="submit"], [data-list]')) b.disabled = !sostav.length;
}

let zhdu;
form.addEventListener('input', ({ target }) => {
  if (!R || ['nazvanie', 'otvet', 'otvety'].includes(target.name)) return;
  clearTimeout(zhdu);
  zhdu = setTimeout(sobrat, target.name === 'slova' ? 350 : 0);
});
form.addEventListener('click', ({ target }) => { // готовые списки слов
  const { primer, zag } = target.dataset;
  if (!primer || !R) return;
  el.slova.value = primer;
  el.nazvanie.value = zag;
  sobrat();
});
view.addEventListener('click', ({ target }) => {
  const { drugoy, png } = target.dataset;
  if (drugoy !== undefined) {
    const q = sostav[drugoy];
    q.i = (q.i + 1) % q.vse.length;
    vybrano.set(q.k, q.i);
    const li = view.children[drugoy];
    li.innerHTML = kartochka(q, drugoy);
    li.querySelector('[data-drugoy]').focus({ preventScroll: true });
  } else if (png !== undefined) kartinkoy(target, async () => {
    const { w, h, list } = otdelno(chasti(sostav[png]), R, { cvetno: cvetno() });
    return [await holst(list, { okno: [0, 0, w, h], k: 14, vid: cvetBukv, fon: '#ffffff' }), `Ребус ${Number(png) + 1}`];
  });
});

/* ---------- Файлы ---------- */
const nazvanie = () => el.nazvanie.value.trim() || 'Ребусы';
const listyZadaniy = () => listy(sostav.map((q) => ({ slovo: q.slovo, chasti: chasti(q) })), R, { nazvanie: nazvanie(), cvetno: cvetno(), otvet: el.otvet.value });
const imyaFayla = (s) => s.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
async function rabota(knopka, delo) {
  knopka.disabled = true;
  try { await delo(); } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
}
const kartinkoy = (knopka, sdelat) => rabota(knopka, async () => {
  const [c, imya] = await sdelat();
  savePng(c, `${imyaFayla(imya)}.png`);
  goal('download', { mode: 'rebusy', fayl: 'png' }); // слова в статистику не передаём
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!sostav.length) return;
  rabota(e.submitter ?? form.querySelector('[type="submit"]'), async () => {
    const [{ rebusPdf }, ...shrifty] = await Promise.all([import('./engine/rebus-pdf.js'), shrift('Regular'), shrift('Bold')]);
    const vse = [...listyZadaniy(), ...(el.otvety.checked ? otvety(sostav.map((q) => ({ slovo: q.slovo, chasti: chasti(q) })), R, { nazvanie: nazvanie(), cvetno: cvetno() }) : [])];
    savePdf(await rebusPdf(vse, shrifty, nazvanie()), `${imyaFayla(nazvanie())}.pdf`, form);
    goal('download', { mode: 'rebusy', fayl: 'pdf', skolko: sostav.length, uroven: el.uroven.value });
  });
});
form.querySelector('[data-list]').addEventListener('click', ({ target }) => { if (sostav.length) kartinkoy(target, async () => [await holst(listyZadaniy()[0], { okno: [0, 0, W, H], k: 8, vid: cvetBukv, fon: '#ffffff' }), nazvanie()]); });

async function nachat() {
  const r = await fetch(form.dataset.kartinki);
  if (!r.ok) throw new Error('картинки');
  R = await r.json();
  try { for (const [n, v] of Object.entries(JSON.parse(sessionStorage.getItem(KLYUCH)) ?? {})) if (el[n]) el[n].value = v; } catch { /* начнём с примера */ }
  sobrat();
}
nachat().catch(() => { note.textContent = 'Картинки не загрузились. Проверьте интернет и обновите страницу.'; });
