// Страница «Фонетический разбор»: карточка любого слова, тренажёр и свои листы.
import { peremeshat } from './engine/alfavit.js';
import { razbor } from './engine/fonetika.js';
import { NABORY, chisla, izPolya, kartaHtml, nabor, sUdareniem, skolko, trudnye } from './engine/fonetika-karta.js';
import { VIDY } from './engine/fonetika-list.js';
import { SLOVA, nayti } from './engine/fonetika-slova.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const slov = (n) => skolko(n, ['слово', 'слова', 'слов']);
const glasnaya = (b) => /[аеёиоуыэюя]/i.test(b);
const razb = (q) => razbor(q.s, q.u);
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'fonetika' }); } };

/* ---------- Разбор любого слова ---------- */
const [poisk, vvod, mesto, polno] = [$('fn-poisk'), $('fn-slovo'), $('fn-karta'), $('fn-polno')];
let sejchas = null; // { s, u, nashe }
/** Кнопки-буквы: нажать можно только гласную. */
const bukvyUdareniya = (s) => `<div class="fon-bukvy" role="group" aria-label="Гласные слова">${[...s].map((b, i) => (glasnaya(b) ? `<button type="button" data-u="${i}">${b}</button>` : `<span>${b}</span>`)).join('')}</div>`;
function risujKartu() {
  mesto.hidden = false;
  if (sejchas.u < 0) { mesto.innerHTML = `<p>Где ударение? Нажмите на ударную гласную.</p>${bukvyUdareniya(sejchas.s)}`; return; }
  mesto.innerHTML = `${kartaHtml(sejchas, polno.checked)}${sejchas.nashe ? '' : '<p class="hint">Слова нет в словарике, разбор сделан по правилам. Проверьте ударение: от него зависят гласные. В заимствованных словах согласный перед Е бывает твёрдым.</p>'}<p class="sostav-knopki"><button type="button" class="btn" data-drugoe>Другое ударение</button> <button type="button" class="btn" data-samomu>Разобрать самому</button></p>`;
}
function pokazat(t) {
  const q = izPolya(t, nayti);
  if (!q) { sejchas = null; mesto.hidden = false; mesto.innerHTML = '<p>Впишите одно слово русскими буквами.</p>'; return; }
  const est = nayti(q.s);
  sejchas = { ...q, nashe: !!est && est.u === q.u };
  risujKartu();
}
poisk.addEventListener('submit', (e) => { e.preventDefault(); if (!vvod.value.trim()) { vvod.focus(); return; } nachali(); pokazat(vvod.value); });
polno.addEventListener('change', () => { if (sejchas) risujKartu(); });
mesto.addEventListener('click', (e) => {
  const k = e.target.closest('button');
  if (!k) return;
  if (k.dataset.u) { sejchas.u = Number(k.dataset.u); const est = nayti(sejchas.s); sejchas.nashe = est?.u === sejchas.u; risujKartu(); }
  if ('drugoe' in k.dataset) { sejchas.u = -1; risujKartu(); }
  if ('samomu' in k.dataset) { novyy([{ s: sejchas.s, u: sejchas.u }]); $('trenazher').scrollIntoView({ behavior: 'smooth' }); }
});
/* Слово из словарика или списка «Часто ищут» открывается в карточке */
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-fon]');
  if (!a) return;
  e.preventDefault();
  nachali();
  vvod.value = a.dataset.fon || a.textContent.replace(/\u0301/g, '');
  pokazat(vvod.value);
  $('nayti').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Тренажёр ---------- */
const [vybor, skolkoSlov, schet, pole, vopros, varianty, otvet, itogPole, knopki] = ['nabor', 'skolko', 'schet', 'pole', 'vopros', 'varianty', 'otvet', 'itog', 'knopki'].map((n) => $(`fn-${n}`));
let hod = null; // { ryad, n, verno: [], oshibki: [] }
let d = null; // { q, r, shag: 'ud' | 'zvuk' | 'chislo', trudno, k, mimo }
const skazat = (t, vid = '') => { otvet.textContent = t; otvet.className = vid; };

function novyy(spisok = null) {
  hod = { ryad: spisok ?? peremeshat(nabor(SLOVA, vybor.value)).slice(0, Number(skolkoSlov.value)), n: -1, verno: [], oshibki: [] };
  dalshe();
}
function dalshe() {
  hod.n++;
  itogPole.hidden = true;
  if (hod.n >= hod.ryad.length) { konec(); return; }
  const q = hod.ryad[hod.n]; const r = razb(q);
  d = { q, r, trudno: trudnye(r).map((x) => ({ ...x, v: peremeshat(x.v) })), k: 0, mimo: false };
  d.shag = r.slogi.length > 1 && q.s[q.u] !== 'ё' ? 'ud' : d.trudno.length ? 'zvuk' : 'chislo';
  schet.textContent = hod.ryad.length > 1 ? `Слово ${hod.n + 1} из ${hod.ryad.length}` : 'Разбираем слово';
  skazat('');
  risuj();
}
function risuj() {
  pole.hidden = vopros.hidden = varianty.hidden = false;
  const s = d.q.s;
  const tek = d.shag === 'zvuk' ? d.trudno[d.k].i : -1;
  pole.innerHTML = d.shag === 'ud' ? bukvyUdareniya(s) : `<div class="fon-bukvy">${[...s].map((b, i) => `<span class="${i === tek ? 'eta' : ''}${i === d.q.u ? ' ud' : ''}">${b}</span>`).join('')}</div>`;
  vopros.textContent = d.shag === 'ud' ? 'Произнесите слово так, будто зовёте его. Нажмите на ударную гласную.' : d.shag === 'zvuk' ? `Какой звук здесь обозначает буква ${s[tek].toUpperCase()}?` : `Букв ${s.length}. А сколько звуков?`;
  const v = d.shag === 'zvuk' ? d.trudno[d.k].v : d.shag === 'chislo' ? chisla(d.r).map(String) : [];
  varianty.innerHTML = v.map((t) => `<button type="button" class="btn" data-v="${t}">${t}</button>`).join(' ');
  knopki.innerHTML = '<button type="button" class="btn" data-k="pokazat">Показать разбор</button>';
}
function mimo(t) { d.mimo = true; skazat(`Не совсем. ${t}`, 'net'); }
function sleduyushchiy() {
  skazat('Верно.', 'da');
  if (d.shag === 'ud') d.shag = d.trudno.length ? 'zvuk' : 'chislo';
  else if (d.shag === 'zvuk' && ++d.k >= d.trudno.length) d.shag = 'chislo';
  risuj();
}
function gotovo(verno, slova) {
  (verno ? hod.verno : hod.oshibki).push(d.q);
  pole.hidden = vopros.hidden = varianty.hidden = true;
  skazat(slova, 'da');
  itogPole.hidden = false;
  itogPole.innerHTML = kartaHtml(d.q, polno.checked);
  knopki.innerHTML = `<button type="button" class="btn primary" data-k="dalshe">${hod.n + 1 < hod.ryad.length ? 'Дальше' : 'Итог'}</button>`;
  knopki.firstChild.focus({ preventScroll: true });
}
function konec() {
  const m = hod.oshibki;
  d = null;
  pole.hidden = vopros.hidden = varianty.hidden = true;
  schet.textContent = `Готово: без ошибок ${hod.verno.length} из ${hod.ryad.length}`;
  skazat('');
  itogPole.hidden = !m.length;
  itogPole.innerHTML = m.length ? `<p>Повторите: ${m.map((q) => sUdareniem(q.s, q.u)).join(', ')}.</p>` : '';
  knopki.innerHTML = `<button type="button" class="btn primary" data-k="novye">Новые слова</button>${m.length ? ' <button type="button" class="btn" data-k="eshche">Ещё раз эти</button> <button type="button" class="btn" data-k="list">Лист с этими словами</button>' : ''}`;
}
pole.addEventListener('click', (e) => { const k = e.target.closest('[data-u]'); if (!k || d?.shag !== 'ud') return; nachali(); if (Number(k.dataset.u) === d.q.u) sleduyushchiy(); else mimo('Протяните каждую гласную по очереди: одна звучит сильнее.'); });
varianty.addEventListener('click', (e) => {
  const v = e.target.closest('[data-v]')?.dataset.v;
  if (!v || !d) return;
  nachali();
  if (d.shag === 'zvuk') { const x = d.trudno[d.k]; if (v === x.verno) sleduyushchiy(); else mimo(x.hint); return; }
  if (Number(v) === d.r.zvuki.length) gotovo(!d.mimo, d.mimo ? 'Верно, хоть и не с первого раза.' : 'Верно!');
  else mimo('Мягкий и твёрдый знаки звуков не дают, а Е, Ё, Ю, Я иногда дают сразу два.');
});
knopki.addEventListener('click', (e) => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (!k) return;
  nachali();
  if (k === 'dalshe') dalshe();
  if (k === 'novye') novyy();
  if (k === 'eshche') novyy(peremeshat(hod.oshibki));
  if (k === 'pokazat') gotovo(false, 'Вот разбор целиком.');
  if (k === 'list') { el.nabor.value = 'svoi'; el.svoi.value = hod.oshibki.map((q) => sUdareniem(q.s, q.u)).join('\n'); risujListy(); form.scrollIntoView({ behavior: 'smooth' }); }
});
for (const v of [vybor, skolkoSlov]) v.addEventListener('change', () => novyy());
novyy();

/* ---------- Свои листы ---------- */
const form = $('fonetika-form');
const [listki, note, svoiPole] = [$('fonetika-listy'), $('fonetika-note'), $('fonetika-svoi')];
const el = form.elements;
let vybrano = []; let bezUdareniya = [];
const NAZVANIYA = { kartochki: 'Фонетический разбор', schet: 'Сколько букв и звуков', uznay: 'Узнай слово по звукам', razbory: 'Готовые разборы' };
function vzyat() {
  bezUdareniya = [];
  if (el.nabor.value !== 'svoi') return peremeshat(nabor(SLOVA, el.nabor.value)).slice(0, Number(el.skolko.value));
  const vse = el.svoi.value.split(/[\s,;]+/).map((t) => izPolya(t, nayti)).filter(Boolean).slice(0, 60);
  bezUdareniya = vse.filter((q) => q.u < 0);
  return vse.filter((q) => q.u >= 0);
}
const listy = () => VIDY[el.vid.value](vybrano, NAZVANIYA[el.vid.value]);
function risujListy(novye = true) {
  const svoi = el.nabor.value === 'svoi';
  svoiPole.hidden = !svoi;
  el.skolko.closest('label').hidden = svoi;
  if (novye) vybrano = vzyat();
  const vse = vybrano.length ? listy() : [];
  listki.innerHTML = vse.slice(0, 2).map((l, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(l)}</svg></li>`).join('');
  const s = slov(vybrano.length);
  note.textContent = `${vybrano.length ? `${s[0].toUpperCase()}${s.slice(1)}, листов: ${vse.length}.${vse.length > 2 ? ' Здесь первые два.' : ''}` : 'Впишите слова: каждое с новой строки или через запятую.'}${bezUdareniya.length ? ` Поставьте ударение большой буквой, например «замОк»: ${bezUdareniya.slice(0, 5).map((q) => q.s).join(', ')}${bezUdareniya.length > 5 ? ' и другие' : ''}.` : ''}`;
}
form.addEventListener('input', () => risujListy());
form.querySelector('[data-drugie]').addEventListener('click', () => risujListy());
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!vybrano.length) { risujListy(false); el.svoi.focus(); return; }
  const knopka = form.querySelector('[type="submit"]');
  knopka.disabled = true;
  try {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    const nazvanie = NAZVANIYA[el.vid.value];
    savePdf(await listyPdf(listy(), shrifty, nazvanie), `${nazvanie}.pdf`, form);
    goal('download', { mode: 'fonetika', vid: el.vid.value, nabor: el.nabor.value });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
});
risujListy();
