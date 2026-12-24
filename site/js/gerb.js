// Сборщик герба: щит, поля, знаки и девиз меняются прямо на листе. PDF и картинка собираются в браузере, фамилия никуда не уходит.
import { bukvy, dopolnit, faylGerba, H, listZnacheniy, obrazec, opisanie, razmery, SKOLKO, sluchaynyy, sobrat, uchastki, vSvg, W } from './engine/gerb.js';
import { holst, shrift } from './engine/holst.js';
import { savePdf, savePng } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('gerb');
const [view, note, panel, gotovye] = ['view', 'note', 'panel', 'gotovye'].map((n) => document.getElementById(`gerb-${n}`));
const el = form.elements;
const { tema } = form.dataset;
const KLYUCH = `knizhkoy-gerb-${tema}`;
const POLYA = ['shchit', 'delenie', 'nad', 'vokrug', 'kayma', 'lenta', 'nazvanie', 'deviz'];

let D = null;
let o = null; // сам герб
let pole = 0; // какое поле сейчас меняют
let svoy = false; // рассказ поправили руками, дальше сами его не трогаем

const cvetno = () => el.cvet.value !== 'chb';
const vid = () => ({ ...o, tema, cvetno: cvetno() });
const skolkoPoley = () => D.deleniya[o.delenie].polya.length;

/* ---------- Лист ---------- */

/** Розовый пунктир вокруг поля, которое меняют: только на экране. */
function punktir() {
  if (skolkoPoley() < 2) return '';
  const { K, x0, y0 } = razmery(D, o);
  return `<path d="${uchastki(D, o).polya[pole].d}" transform="translate(${x0} ${y0}) scale(${K})" fill="none" stroke="#e5007d" stroke-width="1.7" stroke-dasharray="4.500 3" pointer-events="none"/>`;
}
function risuj() {
  view.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ваш герб">${vSvg(sobrat(D, vid()), cvetno())}${punktir()}</svg>`;
  if (!svoy) el.rasskaz.value = opisanie(D, vid()).map((q) => q.t).join('\n');
  form.querySelector('[data-zanovo]').hidden = !svoy;
  try { sessionStorage.setItem(KLYUCH, JSON.stringify({ o, pole, rasskaz: svoy ? el.rasskaz.value : null, cvet: el.cvet.value, vtoroy: el.vtoroy.checked })); } catch { /* хранилище закрыто — не беда */ }
}
let zhdu;
const potom = () => { cancelAnimationFrame(zhdu); zhdu = requestAnimationFrame(risuj); };

/* ---------- Кнопки с картинками ---------- */

const mini = (list, okno = '0 0 100 100') => `<svg viewBox="${okno}" aria-hidden="true">${vSvg(list)}</svg>`;
const znachok = (q) => mini(obrazec(D, q, 50, 50, 92, true, 1.6));
const NICHEGO = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M32 32L68 68M68 32L32 68" fill="none" stroke="#8d897d" stroke-width="5" stroke-linecap="round"/></svg>';
const knopka = (name, value, da, vnutri) => `<label><input type="radio" name="${name}" value="${value}"${da ? ' checked' : ''}>${vnutri}</label>`;
const plitka = (name, value, da, risunok, slovo) => knopka(name, value, da, `${risunok}<span>${slovo}</span>`);
const blok = (slovo, klass, vnutri) => `<fieldset><legend>${slovo}</legend><div class="${klass}">${vnutri}</div></fieldset>`;
const kruzhok = (name, c, slovo, da) => `<label style="--c:${c || 'linear-gradient(to top right,#fff 45%,#e0354a 45% 55%,#fff 55%)'}" title="${slovo}"><input type="radio" name="${name}" value="${c}" aria-label="${slovo}"${da ? ' checked' : ''}></label>`;
const SHCHITOK = { stroke: '#222222', m: [0, 0, 1] };
const GOLUBOE = '#a9d5f2';
function risunokDeleniya(id) {
  const { polya, linii } = uchastki(D, { shchit: 'isp', delenie: id, polya: [] });
  return mini([...polya.map((q, i) => ({ ...SHCHITOK, d: q.d, fill: [GOLUBOE, '#ffd34d', '#ffffff', '#8cc573', '#ffb3c6'][i], lw: 2 })), ...linii.map((d) => ({ ...SHCHITOK, d, lw: 3 })), { ...SHCHITOK, d: D.shchity.isp.d, lw: 4 }], '-20 -8 160 156');
}
/** То, что от герба не зависит, рисуем один раз. */
function pokazatVybor() {
  const vpisat = (id, vnutri) => (document.getElementById(`gerb-${id}`).innerHTML = vnutri);
  gotovye.innerHTML = Object.entries(D.gotovye[tema]).map(([id, [n]]) => `<button type="button" data-gotovyy="${id}"><img src="${faylGerba(tema, id)}.webp" width="480" height="679" alt="" loading="lazy">${n}</button>`).join('');
  vpisat('shchity', Object.entries(D.shchity).map(([id, q]) => plitka('shchit', id, false, mini([{ ...SHCHITOK, d: q.d, fill: GOLUBOE, lw: 4 }], '-20 -18 160 162'), q.n)).join(''));
  vpisat('deleniya', Object.entries(D.deleniya).map(([id, q]) => plitka('delenie', id, false, risunokDeleniya(id), q.n)).join(''));
  const vokrug = (name, vse, q2) => plitka(name, '', false, NICHEGO, 'ничего') + Object.entries(vse).map(([id, q]) => plitka(name, id, false, znachok(q.z ? { z: q.z } : { ukr: q, ...q2 }), q.n ?? D.figury[q.z].n.toLowerCase())).join('');
  vpisat('nad', vokrug('nad', D.nad));
  vpisat('vokrug', vokrug('vokrug', D.vokrug, { dvoe: true }));
  vpisat('kayma', kruzhok('kayma', '', 'без каймы') + Object.entries(D.cveta).map(([c, q]) => kruzhok('kayma', c, q.n)).join(''));
  vpisat('lenta', kruzhok('lenta', '', 'без ленты') + D.lenty.map((c, i) => kruzhok('lenta', c, ['жёлтая', 'белая', 'розовая', 'голубая', 'зелёная'][i])).join(''));
}

/* ---------- Поле щита ---------- */

const gruppaZnaka = (z) => Object.keys(D.gruppy).find((g) => D.gruppy[g].idy.includes(z));
const PERVAYA = tema === 'klass' ? 'shkola' : 'dom';
const BUKVA = tema === 'klass' ? ['Номер', 'Номер и буква вашего класса.'] : ['Буква', 'Первая буква вашей фамилии.'];
const znakiGruppy = (g) => plitka('z', '', !o.polya[pole].z, NICHEGO, 'без знака') + D.gruppy[g].idy.map((z) => plitka('z', z, z === o.polya[pole].z, z === 'bukva' ? mini([{ t: o.bukva || 'А', x: 50, y: 74, size: 70, znak: '#ffd34d' }]) : znachok({ z }), z === 'bukva' ? BUKVA[0] : D.figury[z].n)).join('');
function pokazatPanel() {
  pole = Math.min(pole, skolkoPoley() - 1);
  const q = o.polya[pole];
  const { tolko: skolko = SKOLKO, n: obychno = skolko[0] } = D.deleniya[o.delenie].polya[pole];
  const gruppa = gruppaZnaka(q.z) ?? PERVAYA;
  panel.innerHTML = [
    skolkoPoley() > 1 ? blok('Какое поле меняем', 'semya-ryad', Array.from({ length: skolkoPoley() }, (_, i) => knopka('pole', i, i === pole, i + 1)).join('')) : '',
    blok('Цвет поля', 'semya-cveta', Object.entries(D.cveta).map(([c, v]) => kruzhok('c', c, `${v.n}: ${v.s}`, c === q.c)).join('')),
    ...(skolko.length ? [`<label>Знаки на щит <select name="gruppa">${Object.entries(D.gruppy).map(([id, g]) => `<option value="${id}"${id === gruppa ? ' selected' : ''}>${g.n}</option>`).join('')}</select></label>`,
    `<div class="semya-lenta" id="gerb-znaki">${znakiGruppy(gruppa)}</div>`,
    '<p id="gerb-chto" class="name-note"></p>',
    '<label id="gerb-bukva">До трёх знаков <input name="bukva" maxlength="3" autocomplete="off"></label>',
    skolko.length > 1 ? blok('Сколько знаков', 'semya-ryad', skolko.map((n) => knopka('n', n, n === (skolko.includes(q.n) ? q.n : obychno), n)).join('')) : '',
    blok('Цвет знака', 'semya-ryad', [['', 'обычный'], ['zoloto', 'золотой'], ['serebro', 'белый']].map(([k, slovo]) => knopka('k', k, k === (q.k ?? ''), slovo)).join(''))] : []),
  ].join('');
  if (!skolko.length) return; // уголок узкий, знаки на него не помещаются
  panel.querySelector('[name="bukva"]').value = o.bukva;
  poyasnit();
}
/** Что значит выбранный знак. */
function poyasnit() {
  const { z } = o.polya[pole];
  const q = D.figury[z];
  document.getElementById('gerb-chto').textContent = z === 'bukva' ? BUKVA[1] : q ? `${q.n}: ${q.s}.` : 'На этом поле пока ничего нет.';
  document.getElementById('gerb-bukva').hidden = z !== 'bukva';
}
/** Всё на экране — по самому гербу. */
function pokazat() {
  for (const n of POLYA) el[n].value = o[n];
  pokazatPanel();
  risuj();
}

/* ---------- Готовые, случайные, девизы ---------- */

const NAZVANIYA = { semya: 'Герб нашей семьи', klass: 'Герб нашего класса' };
const nashDeviz = () => !o.deviz.trim() || [...D.devizy[tema], ...Object.values(D.gotovye[tema]).map(([, q]) => q.deviz)].includes(o.deviz.trim());
const nashaNadpis = () => o.nazvanie === NAZVANIYA[tema] || Object.values(D.gotovye[tema]).some(([, q]) => q.nazvanie === o.nazvanie);
/** Щит меняется целиком, а то, что человек написал сам, остаётся. */
function vzyat(novyy) {
  const { deviz, nazvanie, bukva, ...q } = structuredClone(novyy);
  o = { ...o, kayma: '', ...q, deviz: nashDeviz() ? deviz : o.deviz, nazvanie: nashaNadpis() ? nazvanie ?? NAZVANIYA[tema] : o.nazvanie, bukva: bukva ?? o.bukva };
  pole = 0;
  pokazat();
}
document.addEventListener('click', ({ target }) => {
  const b = target.closest('[data-gotovyy], [data-deviz]');
  if (!b || !D) return;
  if (b.dataset.gotovyy) vzyat(D.gotovye[tema][b.dataset.gotovyy][1]);
  else { const vse = D.devizy[tema]; o.deviz = b.dataset.deviz || vse[(vse.indexOf(o.deviz) + 1) % vse.length]; o.lenta ||= D.lenty[0]; pokazat(); }
}); // «Поправить» под карточкой — обычная ссылка на #sobrat: она сама доведёт до сборщика
form.querySelector('[data-pridumat]').addEventListener('click', () => { if (D) vzyat(sluchaynyy(D, tema)); });
form.querySelector('[data-zanovo]').addEventListener('click', () => { svoy = false; risuj(); });
view.addEventListener('click', ({ target }) => { const i = target.dataset.pole; if (i !== undefined) { pole = Number(i); pokazatPanel(); risuj(); } });

form.addEventListener('input', ({ target: t }) => {
  if (!D) return;
  const q = o.polya[pole];
  const { name, value } = t;
  if (name === 'delenie') { o = dopolnit(D, { ...vid(), delenie: value }); pokazatPanel(); }
  else if (POLYA.includes(name)) o[name] = value;
  else if (name === 'pole') { pole = Number(value); pokazatPanel(); panel.querySelector('[name="pole"]:checked').focus(); }
  else if (name === 'gruppa') document.getElementById('gerb-znaki').innerHTML = znakiGruppy(value);
  else if (name === 'n') q.n = Number(value);
  else if (name === 'c' || name === 'k') q[name] = value;
  else if (name === 'z') { q.z = value; poyasnit(); }
  else if (name === 'bukva') o.bukva = value;
  else if (name === 'rasskaz') svoy = true;
  potom();
});
form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && ['bukva', 'nazvanie', 'deviz'].includes(e.target.name)) { e.preventDefault(); e.target.blur(); } }); // Enter в надписи не должен скачивать файл

/* ---------- Файлы ---------- */

const vtoroy = () => listZnacheniy(D, vid(), el.rasskaz.value.split('\n').map((t) => t.trim()).filter(Boolean));
async function vPdf(imya) {
  const [{ gerbPdf }, ...shrifty] = await Promise.all([import('./engine/gerb-pdf.js'), shrift('Regular'), shrift('Bold')]);
  return gerbPdf([sobrat(D, vid()), ...(el.vtoroy.checked ? [vtoroy()] : [])], cvetno(), shrifty, imya);
}
function vKartinku(tolkoGerb) {
  const q = tolkoGerb ? { ...vid(), nazvanie: '' } : vid();
  const { ot, doo } = razmery(D, q);
  return holst(sobrat(D, q), { okno: tolkoGerb ? [0, ot - 4, W, doo - ot + 8] : [0, 0, W, H], k: 10, vid: (s) => bukvy(s, cvetno()), ...(tolkoGerb ? {} : { fon: '#ffffff' }) });
}
async function skachat(kuda) {
  const knopki = form.querySelectorAll('[type="submit"], [data-png]');
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = 'Собираю…';
  try {
    const imya = `${o.nazvanie.trim() || 'Герб'}${cvetno() ? '' : ', раскраска'}`.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
    if (kuda === 'pdf') savePdf(await vPdf(imya), `${imya}.pdf`, form); else savePng(await vKartinku(kuda === 'gerb'), `${imya}${kuda === 'gerb' ? ', без фона' : ''}.png`);
    note.textContent = '';
    goal('download', { mode: 'gerb', tema, fayl: kuda, shchit: o.shchit, delenie: o.delenie, cvet: el.cvet.value }); // фамилию и девиз в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}
form.addEventListener('submit', (e) => { e.preventDefault(); if (D) skachat('pdf'); });
for (const b of form.querySelectorAll('[data-png]')) b.addEventListener('click', () => D && skachat(b.dataset.png || 'png'));

async function nachat() {
  D = await (await fetch(form.dataset.gerb)).json();
  pokazatVybor();
  o = { nazvanie: NAZVANIYA[tema], deviz: '', bukva: tema === 'klass' ? '5А' : 'А' };
  try {
    const s = JSON.parse(sessionStorage.getItem(KLYUCH)); // случайное обновление страницы не стирает работу; закрыли вкладку — фамилии больше нет
    if (s?.o) { ({ o, pole } = s); svoy = s.rasskaz !== null; if (svoy) el.rasskaz.value = s.rasskaz; el.cvet.value = s.cvet; el.vtoroy.checked = s.vtoroy; return pokazat(); }
  } catch { /* начнём с готового герба */ }
  vzyat(Object.values(D.gotovye[tema])[0][1]);
}
nachat().catch(() => { note.textContent = 'Сборщик не загрузился. Проверьте интернет и обновите страницу.'; });
