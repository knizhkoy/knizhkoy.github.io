// Страница «Разбор слова по составу»: ответ на любое слово из словарика, тренажёр по шагам и свои листы.
import { peremeshat } from './engine/alfavit.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { chasti, nayti, opisanie, podhodyat, shemaHtml, sobrat } from './engine/sostav.js';
import { VIDY } from './engine/sostav-list.js';
import { SLOVA, klass } from './engine/sostav-slova.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const chisto = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const slov = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'слово' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'слова' : 'слов'}`;
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'sostav' }); } };

const karta = (q) => `<p>${shemaHtml(q.r, q.ch)}</p><p>${opisanie(q.r)[0].toUpperCase()}${opisanie(q.r).slice(1)}.</p>${q.f ? `<p>Начальная форма: ${q.f}.</p>` : ''}${q.o ? `<p>Однокоренные слова: ${q.o}.</p>` : ''}${q.p ? `<p>${q.p}.</p>` : ''}${q.r2 ? `<p>Бывает и так${q.p2 ? ` (${q.p2})` : ''}: ${opisanie(q.r2)}.</p>` : ''}`;

/* ---------- Найти слово ---------- */
const [poisk, vvod, otvetPoiska] = [$('ss-poisk'), $('ss-slovo'), $('ss-karta')];
poisk.addEventListener('submit', (e) => {
  e.preventDefault();
  const s = vvod.value.trim().replace(/\s+/g, ' ');
  if (!s) { vvod.focus(); return; }
  nachali();
  otvetPoiska.hidden = false;
  if (!/^[а-яё-]+$/i.test(s) || s.length > 24) { otvetPoiska.innerHTML = '<p>Впишите одно слово русскими буквами.</p>'; return; }
  const q = nayti(SLOVA, s);
  if (q) { otvetPoiska.innerHTML = `${karta(q)}<p><button type="button" class="btn" data-samomu="${q.s}">Разобрать самому</button></p>`; return; }
  if (s.length < 3 || s.includes('-')) { otvetPoiska.innerHTML = '<p>Такого слова в словарике нет.</p>'; return; }
  otvetPoiska.innerHTML = `<p>Слова «${chisto(s)}» в словарике пока нет. Разберите его по шагам, а мы нарисуем схему.</p><p><button type="button" class="btn primary" data-samomu="${chisto(s.toLowerCase())}">Разобрать по шагам</button></p>`;
});
otvetPoiska.addEventListener('click', (e) => {
  const k = e.target.closest('[data-samomu]');
  if (!k) return;
  novyy([nayti(SLOVA, k.dataset.samomu) ?? { s: k.dataset.samomu, r: '', ch: '', o: '', p: '', r2: '' }]);
  $('trenazher').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Тренажёр ---------- */
const [vybor, skolko, schet, bukvy, vopros, otvet, knopki] = ['klass', 'skolko', 'schet', 'bukvy', 'vopros', 'otvet', 'knopki'].map((n) => $(`ss-${n}`));
const [itog, pole] = [$('ss-itog'), $('ss-pole')];
let hod = null; // { ryad, n, verno: [], oshibki: [] }
let d = null; // { q, varianty, shag, ok, okEst, korni, pervaya, rez, mimo }
const VOPROS = {
  ok: 'Шаг 1. Окончание. Измените слово: по числам, по падежам или по родам. Какая часть меняется? Нажмите на её первую букву.',
  ko: 'Шаг 2. Корень. Вспомните два-три однокоренных слова и найдите общую часть. Нажмите на первую букву корня.',
  ko2: 'Теперь нажмите на последнюю букву корня.',
  vtoroy: 'Второй корень. Нажмите на его первую букву.',
};
const zapis = () => sobrat({ s: d.q.s, ok: d.ok, korni: d.korni, rez: d.rez });

function novyy(spisok = null) {
  const k = vybor.value;
  const vse = k === 'vse' ? SLOVA : klass(Number(k));
  hod = { ryad: spisok ?? peremeshat(vse).slice(0, Number(skolko.value)), n: -1, verno: [], oshibki: [] };
  itog.hidden = true;
  dalshe();
}
function dalshe() {
  hod.n++;
  if (hod.n >= hod.ryad.length) { konec(); return; }
  const q = hod.ryad[hod.n];
  d = { q, varianty: [q.r, q.r2].filter(Boolean), shag: 'ok', ok: undefined, korni: [], pervaya: null, rez: [], mimo: false };
  schet.textContent = hod.ryad.length > 1 ? `Слово ${hod.n + 1} из ${hod.ryad.length}` : 'Разбираем слово';
  skazat('');
  risuj();
}
const skazat = (t, vid = '') => { otvet.textContent = t; otvet.className = vid; };
/** Что за буква i сейчас: ok, ko, pr, su, so или ничего. */
function chtoZa(i) {
  if (d.ok !== undefined && d.ok !== null && i >= d.ok && !(/(ся|сь)$/.test(d.q.s) && d.ok <= d.q.s.length - 2 && i >= d.q.s.length - 2)) return 'ok';
  if (d.korni.some(([a, b]) => i >= a && i <= b)) return 'ko';
  if (d.pervaya === i) return 'ko';
  if (!['pr', 'su', 'gotovo'].includes(d.shag)) return '';
  if (i < d.korni[0][0]) return 'pr';
  const posledniy = d.korni.at(-1);
  if (i > posledniy[1]) return d.shag === 'pr' ? '' : 'su';
  return 'so';
}
const KNOPKI = {
  ok: () => '<button type="button" class="btn" data-k="nol">Окончание нулевое</button> <button type="button" class="btn" data-k="net">Окончания нет</button>',
  ko: () => (d.korni.length ? '' : '<button type="button" class="btn" data-k="dva">В слове два корня</button>'),
  ko2: () => '', vtoroy: () => '',
  pr: () => '<button type="button" class="btn primary" data-k="odna">Приставка одна</button>',
  su: () => `<button type="button" class="btn primary" data-k="suff">${d.rez.some((i) => i > d.korni.at(-1)[1]) ? 'Готово' : 'Суффикс один'}</button>`,
};
function risuj() {
  pole.hidden = vopros.hidden = false;
  const s = [...d.q.s];
  bukvy.innerHTML = s.map((b, i) => `<button type="button" data-i="${i}" class="${chtoZa(i)}${d.rez.includes(i) ? ' rez' : ''}">${b}</button>`).join('');
  const [a] = d.korni[0] ?? [0];
  const ostalos = d.korni.length ? d.q.s.slice(d.korni.at(-1)[1] + 1, d.ok ?? d.q.s.length) : '';
  vopros.textContent = d.shag === 'pr' ? `Шаг 3. Приставка. Перед корнем осталось «${d.q.s.slice(0, a)}». Если приставок две, нажмите на первую букву второй.` : d.shag === 'su' ? `Шаг 4. Суффиксы. После корня осталось «${ostalos}». Если суффиксов несколько, нажмите на первую букву каждого следующего.` : VOPROS[d.shag];
  knopki.innerHTML = `${KNOPKI[d.shag]()} <button type="button" class="btn" data-k="nazad">Сначала</button>${d.q.r ? ' <button type="button" class="btn" data-k="pokazat">Показать ответ</button>' : ''}`;
}
/** Проверка шага: true — подходит (своё слово подходит всегда). */
function podhodit(vidy, podskazka) {
  if (!d.q.r) return true;
  const v = podhodyat(d.varianty, zapis(), vidy);
  if (v.length) { d.varianty = v; skazat('Верно.', 'da'); return true; }
  d.mimo = true;
  skazat(podskazka, 'net');
  return false;
}
function okonchanie(ok) {
  d.ok = ok;
  const est = chasti(d.varianty[0] ?? '[а]').some((q) => q.v === 'ok');
  if (!podhodit(['ok'], est ? 'Не совсем. Измените слово ещё раз и сравните: какая часть стала другой?' : 'Не совсем. Подумайте: это слово вообще меняется по числам, родам, лицам или падежам?')) { d.ok = undefined; risuj(); return; }
  d.shag = 'ko';
  risuj();
}
function bukva(i) {
  const konecOsnovy = d.ok ?? d.q.s.length;
  if (d.shag === 'ok') { if (i) okonchanie(i); else skazat('Окончание не может занимать всё слово.', 'net'); return; }
  if (d.shag === 'ko' || d.shag === 'vtoroy') { if (i >= konecOsnovy || d.korni.some(([, b]) => i <= b + 1)) { skazat('Корень ищите в другом месте.', 'net'); return; } d.pervaya = i; d.vtoroy = d.shag === 'vtoroy'; d.shag = 'ko2'; skazat(''); risuj(); return; }
  if (d.shag === 'ko2') { if (i < d.pervaya || i >= konecOsnovy) { skazat('Последняя буква корня стоит правее первой.', 'net'); return; } d.korni.push([d.pervaya, i]); d.pervaya = null; if (d.dva && d.korni.length < 2) { d.shag = 'vtoroy'; skazat(''); risuj(); return; } korenGotov(); return; }
  const [ot, doo] = d.shag === 'pr' ? [1, d.korni[0][0] - 1] : [d.korni.at(-1)[1] + 2, konecOsnovy - 1];
  if (i < ot || i > doo) return;
  d.rez = d.rez.includes(i) ? d.rez.filter((x) => x !== i) : [...d.rez, i];
  if (d.shag === 'pr') { pristavka(); return; }
  risuj();
}
function korenGotov() {
  if (!podhodit(['ok', 'ko'], `Не этот корень. ${d.q.o ? `Сравните с однокоренными: ${d.q.o}.` : ''}`)) { d.korni = []; d.shag = 'ko'; risuj(); return; }
  if (d.korni[0][0] >= 4) { d.shag = 'pr'; risuj(); return; }
  kSuffiksam();
}
function pristavka() {
  if (d.q.r && !podhodyat(d.varianty, zapis(), ['ok', 'ko', 'pr']).length) { d.mimo = true; d.rez = []; skazat('Не совсем. Сколько здесь приставок и где кончается первая?', 'net'); risuj(); return; }
  skazat('Верно.', 'da');
  kSuffiksam();
}
function kSuffiksam() {
  const ostalos = (d.ok ?? d.q.s.length) - d.korni.at(-1)[1] - 1;
  if (ostalos < 2) { gotovo(); return; }
  d.shag = 'su';
  risuj();
}
function gotovo() {
  if (!podhodit(undefined, 'Не совсем. Сколько здесь суффиксов и где начинается каждый?')) { d.rez = d.rez.filter((i) => i < d.korni[0][0]); d.shag = 'su'; risuj(); return; }
  pokazat(!d.mimo, d.q.r ? '' : zapis());
}
function pokazat(verno, svoya = '', slovami = 'Верно, хоть и не с первого раза.') {
  const q = svoya ? { ...d.q, r: svoya } : { ...d.q, r: d.varianty[0], r2: [d.q.r, d.q.r2].find((r) => r && r !== d.varianty[0]) ?? '', p2: d.varianty[0] === d.q.r ? d.q.p2 : '' };
  if (!svoya) (verno ? hod.verno : hod.oshibki).push(d.q);
  d.shag = 'gotovo';
  pole.hidden = vopros.hidden = true;
  skazat(svoya ? 'Вот ваша схема. Проверьте её по словарю или спросите учителя: мы ответ не знаем.' : verno ? 'Верно!' : slovami, svoya ? '' : 'da');
  itog.hidden = false;
  itog.innerHTML = karta(q);
  knopki.innerHTML = `<button type="button" class="btn primary" data-k="dalshe">${hod.n + 1 < hod.ryad.length ? 'Дальше' : 'Итог'}</button>`;
  knopki.firstChild.focus({ preventScroll: true });
}
function konec() {
  const [n, mimo] = [hod.ryad.length, hod.oshibki];
  d = null;
  pole.hidden = vopros.hidden = true;
  schet.textContent = hod.verno.length + mimo.length ? `Готово: с первого раза ${hod.verno.length} из ${n}` : 'Готово';
  skazat('');
  itog.hidden = !mimo.length;
  itog.innerHTML = mimo.length ? `<p>Повторите: ${mimo.map((q) => q.s).join(', ')}.</p>` : '';
  knopki.innerHTML = `<button type="button" class="btn primary" data-k="novye">Новые слова</button>${mimo.length ? ' <button type="button" class="btn" data-k="eshche">Ещё раз эти</button> <button type="button" class="btn" data-k="list">Лист с этими словами</button>' : ''}`;
}
bukvy.addEventListener('click', (e) => { const k = e.target.closest('[data-i]'); if (k && d) { nachali(); bukva(Number(k.dataset.i)); } });
knopki.addEventListener('click', (e) => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (!k) return;
  nachali();
  if (k === 'dalshe') { itog.hidden = true; dalshe(); }
  if (k === 'novye') novyy();
  if (k === 'eshche') novyy(peremeshat(hod.oshibki));
  if (k === 'list') { el.klass.value = 'svoi'; el.svoi.value = hod.oshibki.map((q) => q.s).join('\n'); risujListy(); form.scrollIntoView({ behavior: 'smooth' }); }
  if (k === 'nol') okonchanie(d.q.s.length);
  if (k === 'net') okonchanie(null);
  if (k === 'dva') { d.dva = true; skazat('Хорошо: сначала первый корень, потом второй.'); }
  if (k === 'odna') { d.rez = []; pristavka(); }
  if (k === 'suff') gotovo();
  if (k === 'pokazat') { d.varianty = [d.q.r]; pokazat(false, '', 'Вот правильный разбор.'); }
  if (k === 'nazad') { Object.assign(d, { varianty: [d.q.r, d.q.r2].filter(Boolean), shag: 'ok', ok: undefined, korni: [], pervaya: null, rez: [], dva: false }); skazat(''); risuj(); }
});
for (const v of [vybor, skolko]) v.addEventListener('change', () => novyy());
if (/^[2-4]$/.test(new URLSearchParams(location.search).get('klass') ?? '')) vybor.value = new URLSearchParams(location.search).get('klass');
novyy();

/* ---------- Словарик: слово из ссылки #w-… раскрывает свою букву ---------- */
const otkryt = () => { let n = null; try { n = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { /* чужая ссылка */ } const b = n?.closest('details'); if (b) { b.open = true; n.scrollIntoView(); } };
addEventListener('hashchange', otkryt);
otkryt();

/* ---------- Свои листы ---------- */
const form = $('sostav-form');
const [listki, note, svoiPole] = [$('sostav-listy'), $('sostav-note'), $('sostav-svoi')];
const el = form.elements;
let vybrano = [];
const NAZVANIYA = { vydeli: 'Разбор слова по составу', koren: 'Найди корень', kartochki: 'Карточки', spisok: 'Слова с разбором' };
const nazvanie = () => `${NAZVANIYA[el.vid.value]}${/[2-4]/.test(el.klass.value) ? `, ${el.klass.value} класс` : ''}`;
function vzyat() {
  if (el.klass.value === 'svoi') return [...new Set(el.svoi.value.split(/[\s,;]+/).map((s) => s.replace(/[^а-яё-]/gi, '')).filter((s) => s.length > 1 && s.length < 25))].slice(0, 80).map((s) => nayti(SLOVA, s) ?? { s });
  return peremeshat(el.klass.value === 'vse' ? SLOVA : klass(Number(el.klass.value))).slice(0, Number(el.skolko.value));
}
const listy = () => VIDY[el.vid.value](vybrano, nazvanie());
function risujListy(novye = true) {
  svoiPole.hidden = el.klass.value !== 'svoi';
  el.skolko.closest('label').hidden = el.klass.value === 'svoi';
  if (novye) vybrano = vzyat();
  const vse = vybrano.length ? listy() : [];
  const net = vybrano.filter((q) => !q.r);
  listki.innerHTML = vse.slice(0, 2).map((l, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(l)}</svg></li>`).join('');
  note.textContent = !vybrano.length ? 'Впишите слова: каждое с новой строки или через запятую.' : `${slov(vybrano.length)[0].toUpperCase()}${slov(vybrano.length).slice(1)}, листов: ${vse.length}.${vse.length > 2 ? ' Здесь первые два.' : ''}${net.length ? ` Ответа нет для слов: ${net.slice(0, 4).map((q) => q.s).join(', ')}${net.length > 4 ? ' и других' : ''}. Их нет в словарике.` : ''}`;
}
form.addEventListener('input', () => risujListy());
form.querySelector('[data-drugie]').addEventListener('click', () => risujListy());
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!vybrano.length || !listy().length) { risujListy(false); el.svoi.focus(); return; }
  const knopka = form.querySelector('[type="submit"]');
  knopka.disabled = true;
  try {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    savePdf(await listyPdf(listy(), shrifty, nazvanie()), `${nazvanie()}.pdf`, form);
    goal('download', { mode: 'sostav', vid: el.vid.value, klass: el.klass.value });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
});
risujListy();
