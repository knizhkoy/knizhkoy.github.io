// Страницы «Проверочное слово», «Безударные гласные», «Парные» и «Непроизносимые согласные», «Орфограммы»: поиск по словарику, тренажёр и свои листы.
import { peremeshat } from './engine/alfavit.js';
import { izPolya, skolko } from './engine/fonetika-karta.js';
import { nayti as udarenie } from './engine/fonetika-slova.js';
import { mestaGlasnyh } from './engine/fonetika.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { NABORY, bukvy, kartaHtml, dlyaLista, nabor, novoeHtml, pohozheNaSluh, poiskSlova, slabye, vybor, znak } from './engine/proverka.js';
import { PRAVILO, VIDY, vstav } from './engine/proverka-list.js';
import { PRAVILA, SLOVA } from './engine/proverka-slova.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const slov = (n) => skolko(n, ['слово', 'слова', 'слов']);
const poisk = poiskSlova(SLOVA);
const znayu = (s) => !!(poisk.tochno(s) ?? udarenie(s));
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'proverka' }); } };
const ssylki = (a) => a.map((q) => `<a href="#nayti" data-prov="${q.s}">${q.s}</a>`).join(', ');

/* ---------- Найти проверочное слово ---------- */
if ($('pv-poisk')) {
  const [forma, vvod, mesto] = [$('pv-poisk'), $('pv-slovo'), $('pv-karta')];
  let zhdet = ''; // слово, у которого спрашиваем ударение
  const pokazat = (t) => {
    mesto.hidden = false; zhdet = '';
    const s = t.trim().toLowerCase();
    const est = poisk.tochno(s);
    if (est) { mesto.innerHTML = kartaHtml(est); return; }
    const p = poisk.propuski(s);
    if (p) { mesto.innerHTML = p.length ? p.slice(0, 6).map(kartaHtml).join('<hr>') : '<p>Такого слова в словарике нет. Впишите его целиком, как слышите.</p>'; return; }
    const sluh = udarenie(s) ? [] : pohozheNaSluh(SLOVA, s);
    if (sluh.length) { mesto.innerHTML = `<p>Похоже, слово пишется так:</p>${sluh.map(kartaHtml).join('<hr>')}`; return; }
    const q = izPolya(t, udarenie);
    if (!q) { mesto.innerHTML = '<p>Впишите одно слово русскими буквами. Вместо буквы, в которой сомневаетесь, можно поставить чёрточку: в_да.</p>'; return; }
    if (q.u < 0) { zhdet = q.s; mesto.innerHTML = `<p>Где ударение? Нажмите на ударную гласную.</p><div class="fon-bukvy" role="group" aria-label="Гласные слова">${[...q.s].map((b, i) => (mestaGlasnyh(q.s).includes(i) ? `<button type="button" data-u="${i}">${b}</button>` : `<span>${b}</span>`)).join('')}</div>`; return; }
    novoe(q);
  };
  const novoe = (q) => { const r = poisk.pohozhie(q.s); mesto.innerHTML = `${novoeHtml(q.s, q.u, znayu)}${r.length ? `<p>Похожие слова в словарике: ${ssylki(r)}.</p>` : ''}`; };
  forma.addEventListener('submit', (e) => { e.preventDefault(); if (!vvod.value.trim()) { vvod.focus(); return; } nachali(); pokazat(vvod.value); });
  mesto.addEventListener('click', (e) => { const k = e.target.closest('[data-u]'); if (k) novoe({ s: zhdet, u: Number(k.dataset.u) }); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-prov]');
    if (!a) return;
    e.preventDefault(); nachali();
    vvod.value = a.dataset.prov; pokazat(vvod.value);
    $('nayti').scrollIntoView({ behavior: 'smooth' });
  });
}

/* ---------- Тренажёр ---------- */
const [vyborNabora, skolkoSlov, schet, pole, vopros, varianty, otvet, itogPole, knopki] = ['nabor', 'skolko', 'schet', 'pole', 'vopros', 'varianty', 'otvet', 'itog', 'knopki'].map((n) => $(`fn-${n}`));
const pravilo = (q) => 'vopros' in q; // вопрос на правило, проверочного слова нет
let hod = null; // { ryad, n, verno: [], oshibki: [] }
let d = null; // { q, k — номер буквы, shag: 'slovo' | 'bukva', v — варианты, mimo }
const skazat = (t, vid = '') => { otvet.textContent = t; otvet.className = vid; };
const B = (b) => (b === ' ' ? 'раздельно' : b ? b.toUpperCase() : 'ничего');
/** Набор из списка: «n3», «zhi», «pravila» или сумма через плюс. */
const nabrat = () => vyborNabora.value.split('+').flatMap((k) => (k in NABORY ? nabor(SLOVA, k) : PRAVILA.filter((q) => k === 'pravila' || q.k === k)));

function novyy(spisok = null) { hod = { ryad: spisok ?? peremeshat(nabrat()).slice(0, Number(skolkoSlov.value)), n: -1, verno: [], oshibki: [] }; dalshe(); }
function dalshe() {
  hod.n++; itogPole.hidden = true;
  if (hod.n >= hod.ryad.length) { konec(); return; }
  d = { q: hod.ryad[hod.n], k: 0, mimo: false };
  schet.textContent = `Слово ${hod.n + 1} из ${hod.ryad.length}`;
  skazat(''); shag(pravilo(d.q) ? 'bukva' : 'slovo');
}
function shag(s) {
  const { q, k } = d; d.shag = s;
  const x = q.b[k];
  d.v = peremeshat(s === 'slovo' ? vybor(SLOVA, q, x) : (x.iz ?? bukvy(q.s[x.i], x.vid, q.s[x.i - 1])).map((b) => ({ b, verno: b === (x.verno ?? q.s[x.i]) })));
  if (s === 'slovo') d.chem = d.v.find((v) => v.verno);
  risuj();
}
function risuj() {
  pole.hidden = vopros.hidden = varianty.hidden = false;
  const { q, k } = d; const mesta = q.b.map((x) => x.i);
  if (pravilo(q)) pole.innerHTML = `<p class="pv-fraza">${q.pole.map((b, i) => (i === mesta[0] ? '<span class="eta">?</span>' : b)).join('')}</p>`;
  else pole.innerHTML = `<div class="fon-bukvy">${[...q.s].map((b, i) => { const n = mesta.indexOf(i); const skryto = n >= k; return `<span class="${n === k ? 'eta' : ''}${i === q.u && !skryto ? ' ud' : ''}">${skryto ? (n === k ? '?' : '_') : b}</span>`; }).join('')}</div>`;
  vopros.innerHTML = d.shag === 'slovo' ? 'Каким словом можно проверить эту букву?' : pravilo(q) ? q.vopros : `Проверочное слово: <b class="fon-udar">${znak(d.chem)}</b>. Какую букву пишем?`;
  varianty.innerHTML = d.v.map((v, i) => `<button type="button" class="btn${d.shag === 'slovo' ? ' fon-udar' : ''}" data-v="${i}">${d.shag === 'slovo' ? znak(v) : B(v.b)}</button>`).join(' ');
  knopki.innerHTML = '<button type="button" class="btn" data-k="pokazat">Показать ответ</button>';
}
const NE_TO = { g: 'Слово родственное, но ударение снова не на этой букве.', p: 'Слово родственное, но звук после этой буквы снова мешает её услышать.', n: 'Слово родственное, но звук и здесь не слышен.' };
function mimo(v) {
  d.mimo = true; const { q, k } = d; const x = q.b[k];
  if (pravilo(q)) { skazat(`Не совсем. ${q.h}`, 'net'); return; }
  if (d.shag === 'slovo') { skazat(v.rodnya ? NE_TO[x.vid] : 'Это слово не родственное, у него другой корень.', 'net'); return; }
  skazat(x.vid === 'n' ? `Послушайте ещё раз: ${znak(d.chem)}. Звук ${B(q.s[x.i])} слышен, значит, буква нужна.` : `Послушайте ещё раз: ${znak(d.chem)}. Здесь эта буква слышна ясно.`, 'net');
}
function vernyy() {
  if (d.shag === 'slovo') { skazat('Верно.', 'da'); shag('bukva'); return; }
  if (++d.k < d.q.b.length) { skazat('Верно. Осталась ещё одна буква.', 'da'); shag('slovo'); return; }
  gotovo(!d.mimo, d.mimo ? 'Верно, хоть и не с первого раза.' : 'Верно!');
}
function gotovo(verno, slova) {
  (verno ? hod.verno : hod.oshibki).push(d.q);
  pole.hidden = vopros.hidden = varianty.hidden = true;
  skazat(slova, 'da');
  itogPole.hidden = false;
  itogPole.innerHTML = pravilo(d.q) ? `<p class="fon-slovo"><b>${d.q.s}</b></p><p>${d.q.h}</p>` : kartaHtml(d.q);
  knopki.innerHTML = `<button type="button" class="btn primary" data-k="dalshe">${hod.n + 1 < hod.ryad.length ? 'Дальше' : 'Итог'}</button>`;
  knopki.firstChild.focus({ preventScroll: true });
}
function konec() {
  const m = hod.oshibki; d = null;
  pole.hidden = vopros.hidden = varianty.hidden = true;
  schet.textContent = `Готово: без ошибок ${hod.verno.length} из ${hod.ryad.length}`;
  skazat('');
  itogPole.hidden = !m.length;
  itogPole.innerHTML = m.length ? `<p>Повторите: ${m.map((q) => q.s).join(', ')}.</p>` : '';
  knopki.innerHTML = `<button type="button" class="btn primary" data-k="novye">Новые слова</button>${m.length ? ` <button type="button" class="btn" data-k="eshche">Ещё раз эти</button>${$('proverka-form') ? ' <button type="button" class="btn" data-k="list">Лист с этими словами</button>' : ''}` : ''}`;
}
varianty.addEventListener('click', (e) => { const n = e.target.closest('[data-v]')?.dataset.v; if (!n || !d) return; nachali(); if (d.v[n].verno) vernyy(); else mimo(d.v[n]); });
knopki.addEventListener('click', (e) => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (!k) return;
  nachali();
  if (k === 'dalshe') dalshe();
  if (k === 'novye') novyy();
  if (k === 'eshche') novyy(peremeshat(hod.oshibki));
  if (k === 'pokazat') gotovo(false, 'Вот ответ.');
  if (k === 'list') { const el = $('proverka-form').elements; el.nabor.value = 'svoi'; el.svoi.value = hod.oshibki.map((q) => (pravilo(q) ? q.t : q.s)).join('\n'); $('proverka-form').dispatchEvent(new Event('input')); $('proverka-form').scrollIntoView({ behavior: 'smooth' }); }
});
for (const v of [vyborNabora, skolkoSlov]) v.addEventListener('change', () => novyy());
novyy();

/* ---------- Свои листы ---------- */
const form = $('proverka-form');
if (form) {
  const pravila = 'pravila' in form.dataset; // «Орфограммы»: вставить букву по правилу
  const [listki, note, svoiPole, el] = [$('proverka-listy'), $('proverka-note'), $('proverka-svoi'), form.elements];
  let vybrano = []; let neponyatno = [];
  /** Своё слово: из словарика или по слабым местам корня. */
  const svoe = (t) => {
    const est = poisk.tochno(t); if (est) return est;
    const q = izPolya(t, udarenie); if (!q) return null;
    if (q.u < 0) { neponyatno.push(q.s); return null; }
    const b = slabye(q.s, q.u, znayu).filter((x) => x.gde === 'koren' && x.vid !== 'j').map((x) => ({ i: x.i, vid: x.vid, v: [], slovar: false }));
    return b.length ? { ...q, h: '', b } : null;
  };
  /** Правила: строки со скобками, «ж(и)раф». */
  const vzyatPravila = () => (el.nabor.value === 'svoi' ? el.svoi.value.split(/[\n,;]+/).map((t) => t.trim()).filter((t) => /^[^()]*\([^()]*\)[^()]*$/.test(t)).slice(0, 112) : peremeshat(PRAVILA.filter((q) => q.k === el.nabor.value).map((q) => q.t)).slice(0, Number(el.skolko.value)));
  const vzyat = () => { neponyatno = []; if (pravila) return vzyatPravila(); return el.nabor.value === 'svoi' ? el.svoi.value.split(/[\s,;]+/).filter(Boolean).map(svoe).filter(Boolean).slice(0, 60) : peremeshat(dlyaLista(SLOVA, el.nabor.value)).slice(0, Number(el.skolko.value)); };
  const nazvanie = () => (pravila ? PRAVILO[el.nabor.value]?.[0] ?? 'Вставь букву' : el.nabor.value === 'svoi' ? 'Проверочные слова' : NABORY[el.nabor.value][0].split(':')[0]);
  const listy = () => { if (pravila) return vybrano.length ? vstav(vybrano, nazvanie(), PRAVILO[el.nabor.value]?.[1] ?? 'Вставь букву') : []; const s = el.vid.value === 'pary' ? vybrano.filter((q) => q.b.some((x) => x.v.length)) : vybrano; return s.length ? VIDY[el.vid.value](s, nazvanie()) : []; };
  const risujListy = (novye = true) => {
    const svoi = el.nabor.value === 'svoi';
    svoiPole.hidden = !svoi; el.skolko.closest('label').hidden = svoi;
    if (novye) vybrano = vzyat();
    const vse = listy();
    listki.innerHTML = vse.slice(0, 2).map((l, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(l)}</svg></li>`).join('');
    const s = slov(vybrano.length);
    note.textContent = `${vse.length ? `${s[0].toUpperCase()}${s.slice(1)}, листов: ${vse.length}.${vse.length > 2 ? ' Здесь первые два.' : ''}` : pravila ? 'Впишите слова, а букву для пропуска возьмите в скобки: ж(и)раф.' : 'Впишите слова: каждое с новой строки или через запятую.'}${neponyatno.length ? ` Поставьте ударение большой буквой, например «корОва»: ${neponyatno.slice(0, 5).join(', ')}${neponyatno.length > 5 ? ' и другие' : ''}.` : ''}`;
  };
  form.addEventListener('input', () => risujListy());
  form.querySelector('[data-drugie]').addEventListener('click', () => risujListy());
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!listy().length) { risujListy(false); el.svoi.focus(); return; }
    const knopka = form.querySelector('[type="submit"]');
    knopka.disabled = true;
    try {
      const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
      savePdf(await listyPdf(listy(), shrifty, nazvanie()), `${nazvanie()}.pdf`, form);
      goal('download', { mode: 'proverka', vid: el.vid?.value ?? 'vstav', nabor: el.nabor.value });
    } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
  });
  risujListy();
}
