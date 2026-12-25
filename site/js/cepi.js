// Страница «Цепи питания»: конструктор со своим листом и тренажёр из четырёх видов заданий.
import { peremeshat } from './engine/alfavit.js';
import { CEPI, EDYAT, MESTA, NELZYA, PITANIE, ROLI, ZV, bol, cepSlovami, edoki, hishchnik, kartinka, nachala, obyasnit, perenos, propusk, sOshibkoy } from './engine/cepi.js';
import { trenazher } from './engine/trenazher.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const foto = (k, a = '') => `<img src="${kartinka(k)}" width="400" height="400" alt="${a}">`;
const zveno = ({ k, n }, rol = '') => `<li>${foto(k)}<b>${perenos(bol(n))}</b>${rol ? `<small>${perenos(rol)}</small>` : ''}</li>`;
/** Цепь карточками; vmesto: номер звена, на месте которого вопрос. */
const cepHtml = (c, { roli = false, vmesto = -1, dalshe = false } = {}) => `<ol class="cp-cep">${c.map((i, n) => (n === vmesto ? '<li class="cp-pusto"><i>?</i><b>Кто или что?</b></li>' : zveno(ZV[i], roli ? ROLI[n] : ''))).join('')}${dalshe ? '<li class="cp-pusto"><i>?</i><b>Дальше</b></li>' : ''}</ol>`;

/* ---------- Конструктор ---------- */
const [mesto, pole, vopros, vybor, slova, skachat, note] = ['cp-mesto', 'cp-pole', 'cp-vopros', 'cp-vybor', 'cp-slova', 'cp-skachat', 'cp-note'].map($);
const DLINA = 6;
let nachalo = null; // выбранное растение, пока его никто не ест: { k, n, z }
let cep = [];
const m = () => Number(mesto.value);
const varianty = () => (cep.length ? edoki(m(), [cep.at(-1)]).filter(([, b]) => !cep.includes(b)) : edoki(m(), nachalo.z)); // [чем кормится, кто]
function risovat() {
  const pusto = !nachalo && !cep.length;
  pole.innerHTML = pusto ? '' : cep.length ? cepHtml(cep, { roli: true }) : `<ol class="cp-cep">${zveno(nachalo, ROLI[0])}</ol>`;
  const v = pusto ? nachala(m()) : cep.length < DLINA ? varianty().map(([, b]) => ZV[b]) : [];
  const posledniy = bol(cep.length ? ZV[cep.at(-1)].n : nachalo?.n ?? ' ');
  vopros.innerHTML = pusto ? 'С чего начнём? Выберите растение или водоросль.' : v.length ? `<b>${posledniy}</b>: кому достанется эта пища?${cep.length ? ' Можно и остановиться.' : ''}` : 'Цепь готова: дальше в этом месте продолжать нечем.';
  vybor.innerHTML = v.map((q, i) => `<button type="button" data-v="${i}">${foto(q.k)}<span>${bol(q.n)}</span></button>`).join('');
  slova.textContent = cep.length ? obyasnit(m(), cep) : '';
  skachat.disabled = cep.length < 2;
  $('cp-nazad').disabled = pusto;
}
const zanovo = () => { nachalo = null; cep = []; note.textContent = ''; risovat(); };
let igral = false;
const nachal = () => { if (!igral) { igral = true; goal('play', { igra: 'cepi' }); } };
vybor.addEventListener('click', (e) => {
  const i = e.target.closest('[data-v]')?.dataset.v;
  if (i === undefined) return;
  nachal(); note.textContent = '';
  if (!nachalo && !cep.length) nachalo = nachala(m())[i];
  else { const [a, b] = varianty()[i]; cep = cep.length ? [...cep, b] : [a, b]; }
  risovat();
  (vybor.querySelector('button') ?? skachat).focus({ preventScroll: true });
});
$('cp-nazad').addEventListener('click', () => { if (cep.length > 2) cep = cep.slice(0, -1); else if (cep.length) { nachalo = nachala(m()).find((q) => q.z.includes(cep[0])); cep = []; } else nachalo = null; note.textContent = ''; risovat(); });
$('cp-zanovo').addEventListener('click', zanovo);
const otkryt = ([gde, c]) => { nachal(); mesto.value = gde; nachalo = null; cep = [...c]; note.textContent = ''; risovat(); };
$('cp-sluchay').addEventListener('click', () => { const vse = CEPI.filter((q) => q[0] === m() && String(q[1]) !== String(cep)); otkryt(vse[Math.floor(Math.random() * vse.length)]); });
mesto.addEventListener('change', zanovo);
// Готовую цепь из примеров можно открыть в конструкторе
document.addEventListener('click', (e) => { const n = e.target.closest('[data-cep]')?.dataset.cep; if (n === undefined) return; otkryt(CEPI[n]); $('sobrat').scrollIntoView(); });

/** Картинки листа одним JPEG: в PDF на страницу ложится один фон. */
async function fon(mesta) {
  const K = 6; const c = Object.assign(document.createElement('canvas'), { width: 210 * K, height: 297 * K }); const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  await Promise.all(mesta.map(async ({ k, x, y, a }) => { const im = Object.assign(new Image(), { src: kartinka(k) }); await im.decode(); g.drawImage(im, x * K, y * K, a * K, a * K); }));
  const b = await new Promise((da, net) => { c.toBlob((t) => (t ? da(t) : net(new Error('картинка'))), 'image/jpeg', 0.88); });
  return { jpg: await b.arrayBuffer(), x: 0, y: 0, w: 210, h: 297 };
}
skachat.addEventListener('click', async () => {
  skachat.disabled = true; note.textContent = 'Собираю файл…';
  try {
    const [{ listCepi, listKartochek }, { listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/cepi-list.js'), import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]);
    const listy = [listCepi(m(), cep), listKartochek(m(), cep)];
    const [shrifty, fony] = await Promise.all([Promise.all([shrift('Regular'), shrift('Bold')]), Promise.all(listy.map((q) => fon(q.foto)))]);
    const imya = `Цепь питания ${MESTA[m()][2]}`;
    savePdf(await listyPdf(listy.map((q) => q.list), shrifty, imya, fony), `${imya}.pdf`, note.parentElement);
    note.textContent = 'Готово, файл сохранён: цепь и карточки, чтобы вырезать.';
    goal('download', { mode: 'cepi-list' });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { skachat.disabled = cep.length < 2; }
});
risovat();

/* ---------- Тренажёр ---------- */
const [nabor, skolko, gde] = [$('tr-nabor'), $('tr-skolko'), $('tr-mesto')];
const gdeTo = (n) => `<p class="cr-slovo"><span>${MESTA[n][1]}</span></p>`;
const razbor = (c, t) => `${cepHtml(c, { roli: true })}<p>${t}</p>`;
const izCepi = CEPI.map(([mm, c, t]) => ({ m: mm, c, t }));

const VID = {
  sobrat: {
    vse: () => izCepi,
    shag: (d) => {
      const { m: mm, c } = d.q; const nado = c[d.k];
      if (d.k === c.length - 1) return null; // последнее звено остаётся само
      d.v ??= peremeshat(c);
      return {
        pole: `${gdeTo(mm)}${cepHtml(c.slice(0, d.k), { dalshe: true })}`,
        vopros: d.k ? `<b>${bol(ZV[c[d.k - 1]].n)}</b>: кому достанется эта пища?` : 'С чего начинается эта цепь?',
        v: d.v.filter((i) => c.indexOf(i) >= d.k).map((i) => ({ t: bol(ZV[i].n), verno: i === nado, h: d.k ? 'В этой цепи между ними есть ещё одно звено.' : 'Цепь начинается с растения или водоросли, а это животное.' })),
      };
    },
    karta: (q) => razbor(q.c, q.t),
    imya: (q) => cepSlovami(q.c),
  },
  propusk: {
    vse: () => izCepi,
    shag: (d) => {
      if (d.k) return null;
      if (!d.v) {
        const { m: mm, c } = d.q; const n = Math.floor(Math.random() * c.length); const { da, net } = propusk([mm, c], n);
        const h = (i) => (!n ? 'Это животное, а цепь начинается с растения или водоросли.' : ZV[i].r ? 'Это растение: оно никого не ест.' : NELZYA.find((q) => q[1] === c[n - 1] && q[2] === i)?.[3] ?? (ZV[c[n - 1]].r && hishchnik(i) ? 'Это хищник, растений он не ест.' : 'Он не охотится на такую добычу.'));
        d.v = { pole: `${gdeTo(mm)}${cepHtml(c, { vmesto: n })}`, vopros: 'Какое звено пропущено?', v: peremeshat([da, ...net]).map((i) => ({ t: bol(ZV[i].n), verno: i === da, h: h(i) })) };
      }
      return d.v;
    },
    karta: (q) => razbor(q.c, q.t),
    imya: (q) => cepSlovami(q.c),
  },
  oshibka: {
    vse: () => [...izCepi.map((q) => ({ ...q, da: true })), ...NELZYA.map((q) => ({ ...sOshibkoy(q), da: false }))],
    shag: (d) => (d.k ? null : { pole: `${gdeTo(d.q.m)}${cepHtml(d.q.c)}`, vopros: 'Всё ли верно в этой цепи?', v: [['Всё верно', d.q.da], ['Есть ошибка', !d.q.da]].map(([t, verno]) => ({ t, verno, h: d.q.da ? 'Проверьте каждую стрелку: каждый ест то, что стоит перед ним.' : 'Проверьте каждую стрелку: кто-то здесь не ест такую пищу.' })) }),
    karta: (q) => `${cepHtml(q.c, { roli: q.da })}<p><b>${q.da ? 'Всё верно.' : 'Есть ошибка.'}</b> ${q.t}${q.d ? ` ${q.d}` : ''}</p>`,
    imya: (q) => `${cepSlovami(q.c)}: ${q.da ? 'верно' : 'есть ошибка'}`,
  },
  pitanie: {
    vse: () => EDYAT.filter((q) => !q.s),
    shag: (d) => (d.k ? null : { pole: `<div class="cp-odin">${foto(d.q.k, d.q.n)}</div>`, vopros: `<b>${d.q.n}</b>. Чем питается?`, v: PITANIE.map((t, i) => ({ t: bol(t), verno: i === d.q.v, h: `Вот его пища: ${d.q.e}.` })) }),
    karta: (q) => `<p><b>${q.n} ${PITANIE[q.v]}.</b></p><p>Что ест: ${q.e}.</p><p>Враги: ${q.x}.</p>`,
    imya: (q) => `${q.n}: ${PITANIE[q.v]}`,
  },
};
/** Вопрос запоминает свой вид: ряд с ошибками можно повторить и после смены задания. */
const vzyat = () => { const v = VID[nabor.value]; return peremeshat(v.vse().filter((q) => gde.value === 'vse' || nabor.value === 'pitanie' || q.m === Number(gde.value))).slice(0, Number(skolko.value)).map((q) => ({ ...q, vid: v })); };
const novyy = trenazher({ vzyat, nachali: nachal, shag: (d) => d.q.vid.shag(d), karta: (q) => q.vid.karta(q), imya: (q) => q.vid.imya(q) });
for (const x of [nabor, skolko, gde]) x.addEventListener('change', () => { gde.disabled = nabor.value === 'pitanie'; novyy(); });
