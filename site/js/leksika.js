// Страницы «Синонимы», «Антонимы», «Омонимы»: поиск слова, тренажёр и свои листы.
import { peremeshat } from './engine/alfavit.js';
import { DVOYNYE, PARY, SINONIMY, SPORNO, antonimy, chisto, kartaHtml, lishniy, nayti, odinakovo, pometka, raznye, variantyAnt, variantySin } from './engine/leksika.js';
import { frazy, lishnee, soedini, vidSlova, zamena, zapishi, znacheniya } from './engine/leksika-list.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { trenazher } from './engine/trenazher.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const stranica = document.querySelector('[data-razdel]').dataset.razdel; // sin | ant | om
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: `leksika-${stranica}` }); } };
const bol = (t) => t[0].toUpperCase() + t.slice(1);
const vNabore = (k) => ({ ant: (q) => k === 'vse' || (/^\d$/.test(k) ? q.k === Number(k) : q.ch === k), sin: (q) => k === 'vse' || q.ch === k, om: (q) => k === 'vse' || q.mnogo === (k === 'mnogo') })[stranica];
const VSE = { ant: PARY, sin: SINONIMY, om: DVOYNYE }[stranica];

/* ---------- Поиск ---------- */
{
  const [forma, vvod, mesto] = [$('lx-poisk'), $('lx-slovo'), $('lx-karta')];
  const pokazat = () => { const q = nayti(vvod.value.split(/\s+/).find(Boolean) ?? ''); mesto.hidden = false; mesto.innerHTML = q ? kartaHtml(q, stranica) : '<p>Впишите одно слово русскими буквами.</p>'; };
  forma.addEventListener('submit', (e) => { e.preventDefault(); if (!vvod.value.trim()) { vvod.focus(); return; } nachali(); pokazat(); });
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-lx]'); if (!a) return; e.preventDefault(); nachali(); vvod.value = a.dataset.lx; pokazat(); $('nayti').scrollIntoView({ behavior: 'smooth' }); });
}

/* ---------- Тренажёр ---------- */
const [trNabor, trSkolko] = [$('tr-nabor'), $('tr-skolko')];
const fraza = (t) => `<p class="mr-fraza">${pometka(t)}</p>`;
const T = {
  ant: {
    shag: (d) => (d.k ? null : { pole: fraza(d.q.pa), vopros: `Найдите антоним к слову <b>«${d.q.a}»</b>.`, v: d.v ??= variantyAnt(d.q) }),
    karta: (q) => `<p class="cr-slovo"><b>${q.a} – ${q.b}</b></p><p>${pometka(q.pa)} – ${pometka(q.pb)}</p>${antonimy(q.a).length > 1 ? `<p>У слова «${q.a}» есть и другой антоним: ${antonimy(q.a).filter((x) => x.s !== q.b).map((x) => `${x.s} (${chisto(x.p[1])})`).join(', ')}.</p>` : ''}`,
    imya: (q) => `${q.a} – ${q.b}`,
  },
  sin: {
    shag: (d) => (d.k ? null : { pole: fraza(d.q.p), vopros: `Какое слово близко по смыслу к слову <b>«${d.q.s}»</b>?`, v: d.v ??= variantySin(d.q) }),
    karta: (q) => `<p class="cr-slovo"><b>${q.s}</b></p><p><b>${q.r.join(', ')}</b></p><p>${q.o}</p>`,
    imya: (q) => `${q.s} – ${q.r.join(', ')}`,
  },
  om: {
    shag: (d) => {
      const q = d.q; const i = d.i ??= Math.round(Math.random()); const drugoe = d.dr ??= peremeshat(VSE.filter((x) => x.s !== q.s))[0].z[0];
      if (!d.k) return { pole: fraza(q.p[i]), vopros: `Что здесь значит слово <b>«${q.s}»</b>?`, v: d.v ??= peremeshat([{ t: q.z[i], verno: true }, { t: q.z[1 - i], verno: false, h: `Это другое значение, оно в примере: «${chisto(q.p[1 - i])}»` }, { t: drugoe, verno: false, h: 'Подставьте это объяснение в предложение: смысл не получится.' }]) };
      if (d.k > 1 || SPORNO.has(q.s)) return null;
      return { pole: q.p.map(fraza).join(''), vopros: 'Есть у этих значений что-то общее?', v: [{ t: 'Есть: одно многозначное слово', verno: q.mnogo, h: 'Общего не видно: слова только совпали по звучанию. Это омонимы.' }, { t: 'Нет: это омонимы', verno: !q.mnogo, h: 'Присмотритесь: предметы похожи формой, местом или делом. Значит, слово одно.' }] };
    },
    karta: (q) => `<p class="cr-slovo"><b>${q.s}</b> <span>${SPORNO.has(q.s) ? 'словари расходятся' : q.mnogo ? 'многозначное слово' : 'омонимы'}</span></p><ol>${q.z.map((z, i) => `<li><b>${bol(z)}.</b> ${pometka(q.p[i])}</li>`).join('')}</ol>`,
    imya: (q) => q.s,
  },
}[stranica];
const list = (o) => { const el = $('leksika-form').elements; svoi = o; if (![...el.nabor.options].some((x) => x.value === 'oshibki')) el.nabor.add(new Option('Мои ошибки', 'oshibki')); el.nabor.value = 'oshibki'; risujListy(); $('svoi-listy').scrollIntoView({ behavior: 'smooth' }); };
const novyy = trenazher({ ...T, vzyat: () => peremeshat(VSE.filter(vNabore(trNabor.value))).slice(0, Number(trSkolko.value)), nachali, list });
for (const x of [trNabor, trSkolko]) x.addEventListener('change', () => novyy());

/* ---------- Свои листы ---------- */
let svoi = []; let vybrano = []; let gotovye = [];
const forma = $('leksika-form'); const note = $('leksika-note');
const klyuchi = (q) => (q.a ? [q.a, q.b] : [q.s]);
const VIDY = {
  'ant-soedini': [14, (a, n) => soedini(a, n, 'Соедини слова с противоположным значением')], 'ant-zapishi': [28, (a, n) => zapishi(a, n, 'Запиши к каждому слову антоним')], 'ant-frazy': [14, frazy],
  'sin-soedini': [14, (a, n) => soedini(a.map((q) => ({ a: q.s, b: q.r[0] })), n, 'Соедини слова, близкие по смыслу')], 'sin-zapishi': [14, (a, n) => zapishi(a.map((q) => ({ a: q.s, b: q.r.join(', ') })), n, 'Запиши к каждому слову один или два синонима', 1)],
  'sin-lishnee': [14, (a, n) => lishnee(a.filter((q) => q.r.length > 1).map((q) => lishniy(q)), n)], 'sin-zamena': [11, (a, n) => zamena(a.map((q) => ({ p: q.p, b: q.r.join(', ') })), n)],
  'om-znacheniya': [5, znacheniya], 'om-vid': [8, vidSlova],
};
const NAZV = { ant: 'Антонимы', sin: 'Синонимы', om: 'Омонимы' }[stranica];
function risujListy() {
  const el = forma.elements; const [na, sdelat] = VIDY[el.vid.value]; const n = na * Number(el.listov.value);
  const otkuda = el.nabor.value === 'oshibki' ? svoi : VSE.filter(vNabore(el.nabor.value)).filter((q) => (el.vid.value !== 'sin-lishnee' || q.r.length > 1) && (el.vid.value !== 'om-vid' || !SPORNO.has(q.s)) && (el.vid.value !== 'ant-frazy' || odinakovo(q)));
  const m = peremeshat(otkuda);
  vybrano = /soedini$/.test(el.vid.value) ? Array.from({ length: Number(el.listov.value) }).reduce((r) => { const ost = m.filter((q) => !r.includes(q)); return [...r, ...raznye(ost, na, klyuchi)]; }, []) : m.slice(0, n);
  const l = gotovye = vybrano.length ? sdelat(vybrano, NAZV) : [];
  $('leksika-listy').innerHTML = l.slice(0, 2).map((x, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(x)}</svg></li>`).join('');
  note.textContent = l.length ? `Листов вместе с ответами: ${l.length}.${l.length > 2 ? ' Здесь первые два.' : ''}` : 'Для такого вида листа слов не хватило, выберите другой набор.';
}
forma.addEventListener('input', () => risujListy());
forma.querySelector('[data-drugie]').addEventListener('click', () => risujListy());
forma.addEventListener('submit', async (e) => {
  e.preventDefault(); const l = gotovye; const knopka = forma.querySelector('[type="submit"]'); if (!l.length) return;
  knopka.disabled = true;
  try {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    savePdf(await listyPdf(l, shrifty, NAZV), `${NAZV}.pdf`, forma);
    goal('download', { mode: `leksika-${stranica}`, vid: forma.elements.vid.value });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
});
risujListy();
