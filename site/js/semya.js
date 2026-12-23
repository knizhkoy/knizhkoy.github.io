// Собери свою семью: людей добавляют, причёсывают и подписывают, рисунок виден сразу. PDF и картинка собираются в браузере, имена никуда не уходят.
import { bukvy, figura, H, PREDEL, rasstavit, sobrat, spiskom, vSvg, W } from './engine/semya.js';
import { savePdf, savePng } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('semya');
const [view, note, spisok, dobavka, panel] = ['view', 'note', 'spisok', 'dobavit', 'panel'].map((n) => document.getElementById(`semya-${n}`));
const el = form.elements;
const KLYUCH = 'knizhkoy-semya';
const NABORY = {
  dvoe: ['mama', 'devochka'],
  troe: ['papa', 'malchik', 'mama'],
  chetvero: ['papa', 'devochka', 'mama', 'brat', 'kot'],
  bolshaya: ['babushka', 'papa', 'mama', 'dedushka', 'malchik', 'sestra', 'malysh', 'sobaka'],
};
const SHRIFT = 'PT Sans dlya semi';

let D = null;
let lyudi = [];
let vybran = null;
let kozha = '#ffdcc0';
let schyot = 0;

const cvetno = () => el.cvet.value !== 'chb';
const kto = () => lyudi.find((q) => q.id === vybran);
function novyy(vid) {
  const { n, kn, ...o } = D.kto[vid];
  const imya = n === 'Я' && lyudi.some((q) => q.imya === 'Я') ? { malchik: 'Брат', devochka: 'Сестра' }[vid] : n;
  return { ...o, dop: [...(o.dop ?? [])], vid, id: `${vid}-${++schyot}`, imya, ck: kozha };
}
const zapomnit = () => { try { sessionStorage.setItem(KLYUCH, JSON.stringify({ lyudi, vybran, kozha, schyot, polya: Object.fromEntries(['nazvanie', 'fon', 'cvet'].map((n) => [n, el[n].value])), podpisi: el.podpisi.checked })); } catch { /* хранилище закрыто — не беда */ } };

/* ---------- Лист ---------- */

const list = () => sobrat(D, { lyudi, fon: el.fon.value, nazvanie: el.nazvanie.value, podpisi: el.podpisi.checked, cvetno: cvetno() });
/** Розовый уголок над тем, кого сейчас меняют: только на экране. */
function ugolok() {
  const m = rasstavit(D, lyudi).mesta.find((q) => lyudi[q.i].id === vybran);
  if (!m) return '';
  const [a, b] = m.f.shirina;
  const [x, y] = [m.x + ((a + b) / 2) * m.k, m.y + m.f.verh * m.k - (m.szadi && el.podpisi.checked ? 11 : 3)];
  return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-5.500 -8h11Z" fill="#e5007d" stroke="#ffffff" stroke-width="1"/>`;
}
function risuj() {
  view.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Рисунок: ${lyudi.length ? 'ваша семья' : 'пустой лист'}">${vSvg(list(), cvetno())}${ugolok()}</svg>`;
  zapomnit();
}
let zhdu;
const potom = () => { cancelAnimationFrame(zhdu); zhdu = requestAnimationFrame(risuj); };
view.addEventListener('click', ({ target }) => { const { chel } = target.dataset; if (chel !== undefined) vybrat(lyudi[chel].id); });

/* ---------- Списки и панель ---------- */

const mini = (o, vb) => `<svg viewBox="${vb}" aria-hidden="true">${vSvg(spiskom(figura(D, o).chasti, undefined, { lw: 1.7 }))}</svg>`;
const [GOLOVA, TELO] = [{ m: '22 -9 56 56', zh: '22 -9 56 56', d: '15 -10 70 70' }, { m: '14 30 72 68', zh: '14 30 72 68', d: '10 38 80 60' }];
const knopka = (name, value, da, vnutri, tip = 'radio') => `<label><input type="${tip}" name="${name}" value="${value}"${da ? ' checked' : ''}>${vnutri}</label>`;
const blok = (slovo, klass, vnutri) => `<fieldset><legend>${slovo}</legend><div class="${klass}">${vnutri}</div></fieldset>`;
const cveta = (name, slovo, vse, sejchas) => blok(slovo, 'semya-cveta', Object.entries(vse).map(([c, n]) => `<label style="--c:${c}" title="${n}"><input type="radio" name="${name}" value="${c}" aria-label="${n}"${c === sejchas ? ' checked' : ''}></label>`).join(''));
const lenta = (name, slovo, vse, idy, sejchas, vb) => blok(slovo, 'semya-lenta', idy.map((id) => knopka(name, id, id === sejchas, `${mini({ ...kto(), [name]: id }, vb)}<span>${vse[id].n}</span>`)).join(''));
const ROST = (q) => (q.zver ? [22, 70] : q.celyy ? [44, 90] : q.telo === 'd' ? [60, 108] : [102, 134]);

function pokazatPanel() {
  const q = kto();
  if (!q) { panel.innerHTML = ''; return; }
  const [ot, doo] = ROST(q);
  const chelovek = !!q.telo;
  panel.innerHTML = [
    '<label>Подпись <input name="imya" maxlength="24" autocomplete="off"></label>',
    chelovek ? lenta('volosy', 'Причёска', D.volosy, D.vybor.volosy[q.telo], q.volosy, GOLOVA[q.telo]) + cveta('cv', 'Цвет волос', D.cveta.volosy, q.cv) + lenta('odezhda', 'Одежда', D.tela[q.telo].odezhda, Object.keys(D.tela[q.telo].odezhda), q.odezhda, TELO[q.telo]) : '',
    q.co ? cveta('co', chelovek ? 'Цвет одежды' : 'Цвет', D.cveta.odezhda, q.co) : '',
    q.zver ? '' : cveta('ck', 'Кожа', D.cveta.kozha, q.ck),
    chelovek ? blok('Ещё', 'semya-ryad', D.vybor.dop[q.telo].map((id) => knopka('dop', id, q.dop.includes(id), D.dop[id].n, 'checkbox')).join('')) : '',
    `<label class="slide">Рост <input type="range" name="rost" min="${ot}" max="${doo}" value="${q.rost}"></label>`,
    '<div class="semya-ryad"><button class="btn" type="button" data-sdvig="-1">Левее</button><button class="btn" type="button" data-sdvig="1">Правее</button><button class="btn" type="button" data-ubrat>Убрать</button></div>',
  ].join('');
  panel.querySelector('[name="imya"]').value = q.imya;
}
/** Сменился цвет — перерисовать маленькие картинки, а сами кнопки не трогать: на них может стоять курсор. */
function obnovitMini() {
  for (const name of ['volosy', 'odezhda']) for (const i of panel.querySelectorAll(`[name="${name}"]`)) i.parentElement.querySelector('svg').outerHTML = mini({ ...kto(), [name]: i.value }, (name === 'volosy' ? GOLOVA : TELO)[kto().telo]);
}
function pokazatSpisok() {
  spisok.innerHTML = lyudi.map((q) => knopka('kto', q.id, q.id === vybran, '<span></span>')).join('');
  spisok.querySelectorAll('span').forEach((s, i) => (s.textContent = lyudi[i].imya.trim() || D.kto[lyudi[i].vid].n));
  for (const b of dobavka.children) b.disabled = lyudi.length >= PREDEL;
}
function vybrat(id) { vybran = id; pokazatSpisok(); pokazatPanel(); risuj(); }
function postavit(vidy) { lyudi = []; for (const v of vidy) lyudi.push(novyy(v)); vybrat(lyudi[0].id); }

spisok.addEventListener('change', ({ target }) => { vybran = target.value; pokazatPanel(); risuj(); });
dobavka.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || lyudi.length >= PREDEL) return;
  const q = novyy(b.dataset.vid);
  lyudi.push(q);
  vybrat(q.id);
  note.textContent = lyudi.length >= PREDEL ? `На лист помещается ${PREDEL} человек и зверей.` : '';
});
panel.addEventListener('input', ({ target: t }) => {
  const q = kto();
  if (t.name === 'dop') q.dop = [...panel.querySelectorAll('[name="dop"]:checked')].map((i) => i.value); else q[t.name] = t.name === 'rost' ? Number(t.value) : t.value;
  if (t.name === 'ck') kozha = t.value; // следующий родственник появится с такой же кожей
  if (t.name === 'imya') pokazatSpisok();
  if (['cv', 'co', 'ck', 'dop', 'volosy', 'odezhda'].includes(t.name) && q.telo) obnovitMini();
  potom();
});
panel.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.name === 'imya') { e.preventDefault(); e.target.blur(); } }); // Enter в подписи не должен скачивать файл
panel.addEventListener('click', ({ target }) => {
  const i = lyudi.indexOf(kto());
  if (target.dataset.sdvig) {
    // сосед — тот, кто рядом на листе: в большой семье ряда два
    const { mesta } = rasstavit(D, lyudi);
    const ya = mesta.find((q) => q.i === i);
    const ryad = mesta.filter((q) => q.szadi === ya.szadi).sort((a, b) => a.x - b.x);
    const sosed = ryad[ryad.indexOf(ya) + Number(target.dataset.sdvig)];
    if (sosed) { [lyudi[i], lyudi[sosed.i]] = [lyudi[sosed.i], lyudi[i]]; pokazatSpisok(); risuj(); }
  }
  if ('ubrat' in target.dataset) { lyudi.splice(i, 1); note.textContent = ''; vybrat((lyudi[i] ?? lyudi[i - 1])?.id ?? null); }
});
form.addEventListener('click', ({ target }) => { const n = NABORY[target.dataset.nabor]; if (n) postavit(n); });
for (const n of ['nazvanie', 'fon', 'cvet', 'podpisi']) el[n].addEventListener('input', potom);

/* ---------- Файлы ---------- */

const shrift = async () => { const r = await fetch(new URL('../fonts/PTSans-Bold.ttf', import.meta.url)); if (!r.ok) throw new Error('шрифт'); return r.arrayBuffer(); };
async function vPdf(imya) {
  const [{ semyaPdf }, b] = await Promise.all([import('./engine/semya-pdf.js'), shrift()]);
  return semyaPdf(list(), cvetno(), b, imya);
}
async function vKartinku() {
  document.fonts.add(await new FontFace(SHRIFT, await shrift(), { weight: '700' }).load());
  const k = 8; // точек в миллиметре: 2376 × 1680, лист А4 печатается чётко
  const c = Object.assign(document.createElement('canvas'), { width: W * k, height: H * k });
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, c.width, c.height);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.textAlign = 'center';
  for (const q of list()) {
    if (q.d) {
      const [x, y, m] = q.m;
      g.setTransform(k * m, 0, 0, k * m, k * x, k * y);
      const d = new Path2D(q.d);
      if (q.fill) { g.fillStyle = q.fill; g.fill(d); }
      if (q.stroke) { g.strokeStyle = q.stroke; g.lineWidth = q.lw / m; g.stroke(d); }
      continue;
    }
    const { vnutri, kray, lw } = bukvy(q, cvetno());
    g.setTransform(k, 0, 0, k, 0, 0);
    g.font = `700 ${q.size}px "${SHRIFT}"`;
    g.strokeStyle = kray;
    g.lineWidth = lw;
    g.strokeText(q.t, q.x, q.y);
    g.fillStyle = vnutri;
    g.fillText(q.t, q.x, q.y);
  }
  return c;
}
async function skachat(kuda) {
  const knopki = form.querySelectorAll('[type="submit"], [data-png]');
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = 'Собираю…';
  try {
    const imya = `${el.nazvanie.value.trim() || 'Моя семья'}${cvetno() ? '' : ', раскраска'}`.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
    if (kuda === 'png') savePng(await vKartinku(), `${imya}.png`); else savePdf(await vPdf(imya), `${imya}.pdf`, form);
    note.textContent = '';
    goal('download', { mode: 'semya', fayl: kuda, lyudey: lyudi.length, fon: el.fon.value, cvet: el.cvet.value }); // имена в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}
form.addEventListener('submit', (e) => { e.preventDefault(); skachat('pdf'); });
form.querySelector('[data-png]').addEventListener('click', () => skachat('png'));

async function nachat() {
  D = await (await fetch(form.dataset.lyudi)).json();
  dobavka.innerHTML = Object.entries(D.kto).map(([vid, o]) => `<button type="button" data-vid="${vid}">${mini({ ck: kozha, ...o }, '0 -4 100 104')}${o.kn}</button>`).join('');
  try {
    const s = JSON.parse(sessionStorage.getItem(KLYUCH)); // случайное обновление страницы не стирает работу; закрыли вкладку — имён больше нет
    if (s?.lyudi.length) { ({ lyudi, vybran, kozha, schyot } = s); for (const [n, v] of Object.entries(s.polya)) el[n].value = v; el.podpisi.checked = s.podpisi; return vybrat(vybran); }
  } catch { /* начнём с готового набора */ }
  postavit(NABORY.troe);
}
nachat().catch(() => { note.textContent = 'Сборщик не загрузился. Проверьте интернет и обновите страницу.'; });
