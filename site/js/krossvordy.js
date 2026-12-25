// Кроссворд на экране: сетка, вопрос и одно поле для всего слова. Раскладка та же, что на листе; в сетку попадают только верные буквы.
import { bukvy, kletki, sostavit } from './engine/krossvord.js';
import { risunok } from './engine/krossvord-list.js';
import { vSvg } from './engine/list.js';
import { goal } from './stats.js';

const form = document.getElementById('igra');
const [view, vopros, note, schet, spisok] = ['view', 'vopros', 'note', 'schet', 'spisok'].map((n) => document.getElementById(`igra-${n}`));
const el = form.elements;

let vse = null; // { тема: { t, r, s: [[слово, вопрос]] } }
let R = null; // картинки, нужны только темам с пометкой r
let variant = 0;
let k = null; // раскладка
let otvety = null; // «x,y» → буква
let est = null; // открытые буквы
let teper = 0; // номер слова в k.slova
let otkryto = 0; // сколько букв подсказали

const chisto = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slovo = () => k.slova[teper];
const adresa = (s) => bukvy(s.slovo).map((c, i) => (s.vniz ? `${s.x},${s.y + i}` : `${s.x + i},${s.y}`));
const gotovo = (s) => adresa(s).every((a) => est.has(a));
const kartinka = (s) => `<svg viewBox="0 0 100 100" role="img" aria-label="картинка вместо вопроса">${vSvg(risunok(R, s.slovo, [2, 2, 96, 96], { lw: 1.6 }))}</svg>`;
const bukv = (n) => `${n} ${n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'буквы' : 'букв'}`;

function risuj() {
  const tut = adresa(slovo());
  const pishut = bukvy(el.otvet.value);
  const resheno = new Set(k.slova.filter(gotovo).flatMap(adresa));
  const nomera = new Map(k.slova.map((s) => [`${s.x},${s.y}`, s.n]));
  view.innerHTML = `<svg viewBox="-0.3 -0.3 ${k.w * 10 + 0.6} ${k.h * 10 + 0.6}" style="max-width:${k.w * 36}px" role="img" aria-label="Сетка кроссворда">${[...otvety.keys()].map((a) => {
    const [x, y] = a.split(',').map((n) => n * 10);
    const i = tut.indexOf(a);
    const c = pishut[i] ?? est.get(a);
    return `<g data-k="${a}"><rect x="${x}" y="${y}" width="10" height="10" fill="${i >= 0 ? '#ffe27a' : resheno.has(a) ? '#dff2dc' : '#fff'}"/>${nomera.has(a) ? `<text class="n" x="${x + 0.7}" y="${y + 3.3}">${nomera.get(a)}</text>` : ''}${c ? `<text class="b${pishut[i] ? ' pishut' : ''}" x="${x + 5.4}" y="${y + 8.6}">${c}</text>` : ''}</g>`;
  }).join('')}</svg>`;
}
function pokazatSpisok() {
  spisok.innerHTML = [false, true].map((v) => `<div><h3>${v ? 'По вертикали' : 'По горизонтали'}</h3><ul${vse[el.kto.value].r ? ' class="kartinkami"' : ''}>${k.slova.map((s, i) => (s.vniz === v ? `<li><button type="button" data-slovo="${i}"${i === teper ? ' aria-current="true"' : ''}${gotovo(s) ? ' class="gotovo"' : ''}><b>${s.n}.</b> ${s.vopros ? chisto(s.vopros) : kartinka(s)}${gotovo(s) ? ` <em>${chisto(s.slovo.toUpperCase())}</em>` : ''}</button></li>` : '')).join('')}</ul></div>`).join('');
  const n = k.slova.filter(gotovo).length;
  schet.textContent = `Отгадано: ${n} из ${k.slova.length}`;
}
function vybrat(i) {
  teper = i;
  const s = slovo();
  const b = adresa(s);
  el.otvet.value = '';
  el.otvet.maxLength = Math.max(b.length, s.slovo.length);
  el.otvet.placeholder = b.map((a) => est.get(a) ?? '·').join(' ');
  vopros.innerHTML = `<b>${s.n} по ${s.vniz ? 'вертикали' : 'горизонтали'}, ${bukv(b.length)}.</b> ${s.vopros ? chisto(s.vopros) : kartinka(s)}`;
  risuj();
  pokazatSpisok();
}
/** Следующее неотгаданное слово по кругу; всё отгадано — остаёмся на месте. */
function dalshe() {
  const i = k.slova.findIndex((s, j) => j > teper && !gotovo(s));
  const j = i < 0 ? k.slova.findIndex((s) => !gotovo(s)) : i;
  const konec = j < 0;
  vybrat(konec ? teper : j);
  for (const b of form.querySelectorAll('[type="submit"], [data-bukva], [data-slovom], [data-otvety]')) b.disabled = konec;
  return konec;
}
function novyy() {
  const { s } = vse[el.kto.value];
  k = sostavit(s.map(([slovo_, vopros_ = '']) => ({ slovo: slovo_, vopros: vopros_ })), variant);
  otvety = kletki(k);
  est = new Map();
  otkryto = 0;
  teper = -1;
  note.textContent = '';
  dalshe();
}
async function tema() {
  variant = 0;
  if (vse[el.kto.value].r) R ??= await skachat(form.dataset.kartinki);
  novyy();
}
/** Записать слово в сетку и перейти к следующему. */
function vpisat(nachalo) {
  const s = slovo();
  for (const a of adresa(s)) est.set(a, otvety.get(a));
  const konec = dalshe();
  note.textContent = konec ? `${nachalo} ${s.slovo.toUpperCase()}. Кроссворд разгадан${otkryto ? '!' : ' без единой подсказки!'}` : `${nachalo} ${s.slovo.toUpperCase()}.`;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!k) return;
  const otvet = bukvy(el.otvet.value);
  const nado = bukvy(slovo().slovo);
  if (!otvet.length) note.textContent = 'Впишите слово и нажмите «Проверить».';
  else if (otvet.length !== nado.length) note.textContent = `Здесь ${bukv(nado.length)}, а в вашем слове ${bukv(otvet.length)}.`;
  else if (otvet.join('') !== nado.join('')) note.textContent = 'Пока не то. Попробуйте ещё раз или откройте букву.';
  else {
    if (!k.slova.some(gotovo)) goal('play', { mode: 'krossvord', tema: el.kto.value });
    vpisat('Верно:');
  }
  el.otvet.focus({ preventScroll: true });
});
el.otvet.addEventListener('input', () => { if (k) risuj(); });
form.addEventListener('click', ({ target }) => {
  if (!k) return;
  const { dataset } = target;
  if (dataset.bukva !== undefined) {
    const a = adresa(slovo()).find((q) => !est.has(q));
    est.set(a, otvety.get(a));
    otkryto++;
    if (gotovo(slovo())) vpisat('Открыто слово:'); else { note.textContent = `Открыли букву «${otvety.get(a)}».`; vybrat(teper); }
  } else if (dataset.slovom !== undefined) { otkryto++; vpisat('Ответ:'); } else if (dataset.otvety !== undefined) {
    est = new Map(otvety);
    dalshe();
    note.textContent = 'Все ответы в сетке и в списке вопросов.';
  } else if (dataset.setka !== undefined) { variant++; novyy(); note.textContent = 'Те же слова в другой сетке.'; }
});
/** Клетка под пальцем; на телефоне клетки мелкие, поэтому промах мимо сетки засчитываем ближайшей. */
function kletkaPod({ target, clientX, clientY }) {
  const popal = target.closest('[data-k]');
  if (popal) return popal.dataset.k;
  const [luchshe] = [...view.querySelectorAll('[data-k]')].map((g) => { const r = g.getBoundingClientRect(); return [g.dataset.k, Math.hypot(r.x + r.width / 2 - clientX, r.y + r.height / 2 - clientY)]; }).sort((a, b) => a[1] - b[1]);
  return luchshe?.[1] < 26 ? luchshe[0] : null;
}
view.addEventListener('click', (e) => {
  const a = k && kletkaPod(e);
  if (!a) return;
  const zdes = k.slova.flatMap((s, i) => (adresa(s).includes(a) ? [i] : []));
  // на перекрёстке повторное нажатие переключает направление
  vybrat(zdes.includes(teper) ? zdes[(zdes.indexOf(teper) + 1) % zdes.length] : zdes.find((i) => !gotovo(k.slova[i])) ?? zdes[0]);
  el.otvet.focus({ preventScroll: true });
});
spisok.addEventListener('click', ({ target }) => {
  const b = target.closest('[data-slovo]');
  if (!b) return;
  vybrat(Number(b.dataset.slovo));
  vopros.scrollIntoView({ block: 'nearest' });
  el.otvet.focus({ preventScroll: true });
});
const beda = () => { note.textContent = 'Кроссворд не загрузился. Проверьте интернет и обновите страницу.'; };
el.kto.addEventListener('change', () => { if (vse) tema().catch(beda); });
// «На экране» под листом: сама ссылка доведёт до игры, а здесь выбирается тема
document.addEventListener('click', ({ target }) => { const a = target.closest('[data-igra]'); if (a && vse) { el.kto.value = a.dataset.igra; tema().catch(beda); } });

async function skachat(u) { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); }
skachat(form.dataset.krossvordy).then((q) => { vse = q; return tema(); }).catch(beda);
