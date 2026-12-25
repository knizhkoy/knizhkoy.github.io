// Составитель кроссвордов: слова и вопросы человека → сетка, листы А4, PDF и картинки. Слова никуда не уходят, всё собирается в браузере.
import { klyuchSlova, bukvy, podpis, razobrat, sKlyuchom, sostavit } from './engine/krossvord.js';
import { H, listy, otvety, setkoy, W } from './engine/krossvord-list.js';
import { cvetBukv, vSvg } from './engine/list.js';
import { holst, shrift } from './engine/holst.js';
import { savePdf, savePng } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('sostavitel');
const [view, note] = ['view', 'note'].map((n) => document.getElementById(`sostavitel-${n}`));
const el = form.elements;
const KLYUCH = 'knizhkoy-krossvord';
const PREDEL = 40;

let temy = null; // готовые темы с вопросами
let voprosy = new Map(); // слово → готовый вопрос
let svoi = ''; // что в поле положили мы сами: такой текст можно заменить, свой — только дополнить
let variant = 0;
const videli = new Set(); // сетки, которые уже показывали: «Другой вариант» их не повторяет
let k = null;

const chto = (a) => a.map((s) => `«${s.toUpperCase()}»`).join(', ');
const slov = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'слово' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'слова' : 'слов'}`;

function sobrat() {
  const klyuch = el.klyuch.value.trim();
  let slova = razobrat(el.slova.value);
  const vsego = slova.length;
  const skolko = Math.min(Number(el.skolko.value) || PREDEL, PREDEL);
  // взяли не все слова — «Другой вариант» сдвигает, с какого начинать
  if (vsego > skolko && !klyuch) { const s = (variant * 3) % vsego; slova = [...slova.slice(s), ...slova.slice(0, s)].slice(0, skolko); }
  const gotovye = [];
  slova = slova.map((q) => { const v = q.vopros || voprosy.get(klyuchSlova(q.slovo)) || ''; if (v && !q.vopros) gotovye.push(q.slovo); return { ...q, vopros: v }; });
  const est = slova.length ? (bukvy(klyuch).length > 1 ? sKlyuchom(klyuch, slova, variant) : sostavit(slova, variant, videli)) : null;
  k = est?.slova ? est : null;
  const bez = k ? k.slova.filter((s) => !s.vopros).map((s) => s.slovo) : [];
  note.textContent = [
    vsego ? '' : 'Впишите слова: каждое с новой строки, после тире вопрос.',
    vsego === 1 ? 'Для сетки нужно хотя бы два слова.' : '',
    est?.net ? `Для ключевого слова не хватает слов с буквами: ${est.net.join(', ')}.` : '',
    k && !est.klyuch ? `В сетке ${slov(k.slova.length)}.` : '',
    k?.ne.length ? `Не встали: ${chto(k.ne)}. Нажмите «Другой вариант» или добавьте слово с такими же буквами.` : '',
    k?.lishnie?.length ? `Остались в запасе: ${chto(k.lishnie)}.` : '',
    vsego > PREDEL && !Number(el.skolko.value) ? `За один раз до ${PREDEL} слов.` : '',
    k && gotovye.length ? `Вопросы подобрали сами: ${chto(gotovye)}. Проверьте, подходят ли.` : '',
    bez.length && bez.length < k.slova.length ? `Нет вопроса: ${chto(bez)}.` : '',
  ].filter(Boolean).join(' ');
  risuj();
  try { sessionStorage.setItem(KLYUCH, JSON.stringify({ svoi, ...Object.fromEntries(['slova', 'klyuch', 'skolko', 'nazvanie'].map((n) => [n, el[n].value])) })); } catch { /* хранилище закрыто — не беда */ }
}
const nazvanie = () => el.nazvanie.value.trim() || 'Кроссворд';
const zadanie = () => listy(k, { nazvanie: nazvanie(), voprosy: el.voprosy.checked });
const vse = () => [...zadanie(), ...(el.otvety.checked ? [otvety(k, { nazvanie: nazvanie() })] : [])];
function risuj() {
  view.innerHTML = k ? vse().map((l) => `<li><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Лист кроссворда">${vSvg(l)}</svg></li>`).join('') : '';
  for (const b of form.querySelectorAll('[type="submit"], [data-deystvie]')) b.disabled = !k;
}

let zhdu;
form.addEventListener('input', ({ target }) => {
  if (target.name === 'tema') return;
  videli.clear();
  clearTimeout(zhdu);
  zhdu = setTimeout(sobrat, target.type === 'checkbox' || target.name === 'skolko' ? 0 : 350);
});
el.tema.addEventListener('change', () => {
  const t = temy?.[el.tema.value];
  el.tema.value = '';
  if (!t) return;
  const tekst = t.s.map(([slovo, vopros]) => `${slovo} - ${vopros}`).join('\n');
  const bylo = el.slova.value.trim();
  if (bylo && bylo !== svoi) el.slova.value = `${bylo}\n${tekst}`;
  else { el.slova.value = tekst; el.nazvanie.value = `Кроссворд «${t.t}»`; svoi = tekst; }
  variant = 0;
  videli.clear();
  sobrat();
});

/* ---------- Файлы ---------- */
const imyaFayla = (s) => s.replace(/[\\/:*?"<>|«»\s]+/g, ' ').trim().slice(0, 80);
async function rabota(knopka, delo) {
  knopka.disabled = true;
  try { await delo(); } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = !k; }
}
const setkaKartinkoy = async (s_otvetami) => {
  const [w, h] = [k.w * 10 + 8, k.h * 10 + 8];
  const c = await holst(setkoy(k, [4, 4, k.w * 10, k.h * 10], { otvety: s_otvetami }).list, { okno: [0, 0, w, h], k: Math.min(12, 3200 / Math.max(w, h)), vid: cvetBukv, fon: '#ffffff' });
  savePng(c, `${imyaFayla(nazvanie())}${s_otvetami ? ' ответы' : ''}.png`);
  goal('download', { mode: 'krossvord', fayl: 'png' }); // слова в статистику не передаём
};
/** Вопросы строками: вставить в документ или сообщение. */
const tekstom = () => [false, true].map((v) => [v, k.slova.filter((s) => s.vniz === v)]).filter(([, a]) => a.length)
  .map(([v, a]) => `${k.klyuch ? 'Вопросы' : v ? 'По вертикали' : 'По горизонтали'}\n${a.map((s) => `${s.n}. ${s.vopros || 'Слово'} (${bukvy(s.slovo).length})`).join('\n')}`).join('\n\n');
form.addEventListener('click', async ({ target }) => {
  const { deystvie } = target.dataset;
  if (!deystvie || !k) return;
  if (deystvie === 'variant') { variant++; videli.add(podpis(k.slova)); sobrat(); if (videli.has(podpis(k.slova))) videli.clear(); } else if (deystvie === 'setka') rabota(target, () => setkaKartinkoy(false));
  else if (deystvie === 'otvety') rabota(target, () => setkaKartinkoy(true));
  else try { await navigator.clipboard.writeText(tekstom()); note.textContent = 'Вопросы скопированы. Вставьте их в документ или сообщение.'; } catch { note.textContent = 'Браузер не дал скопировать. Вопросы есть в PDF.'; }
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!k) return;
  rabota(e.submitter ?? form.querySelector('[type="submit"]'), async () => {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    savePdf(await listyPdf(vse(), shrifty, nazvanie()), `${imyaFayla(nazvanie())}.pdf`, form);
    goal('download', { mode: 'krossvord', fayl: 'pdf', skolko: k.slova.length });
  });
});

svoi = el.slova.value.trim();
try { const b = JSON.parse(sessionStorage.getItem(KLYUCH)) ?? {}; svoi = b.svoi ?? svoi; for (const n of ['slova', 'klyuch', 'skolko', 'nazvanie']) if (b[n] !== undefined) el[n].value = b[n]; } catch { /* начнём с примера */ }
sobrat();
fetch(form.dataset.krossvordy).then((r) => { if (!r.ok) throw new Error('темы'); return r.json(); }).then((q) => {
  temy = q;
  voprosy = new Map(Object.values(q).flatMap((t) => t.s.flatMap(([slovo, vopros]) => (vopros ? [[klyuchSlova(slovo), vopros]] : []))));
  sobrat();
}).catch(() => { el.tema.disabled = true; }); // свои слова работают и без готовых тем
