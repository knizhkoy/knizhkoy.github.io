// Страницы «Части речи», «Морфологический разбор» и «Разбор предложения»: поиск, помощник, тренажёр и свои листы.
import { peremeshat } from './engine/alfavit.js';
import { CHASTI, CHLENY, FRAZY, RAZBORY, VOPROSY, frazaHtml, gruppy, harTekst, harakteristika, nuzhnye, otrica, razborHtml, sTochkoj, sklonenie, slovami, spryazhenie, voprosK, vopros, zapis, zapisHtml } from './engine/chasti.js';
import { VIDY } from './engine/chasti-list.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { trenazher } from './engine/trenazher.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const stranica = document.querySelector('[data-razdel]').dataset.razdel; // chasti | morf | predl
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: `chasti-${stranica}` }); } };
/** Предложения по набору: «2», «3», «4», «slozhnye», «odnorodnye», «vse». */
const NAB = {
  2: (f) => f.slova.every((q) => 'spgr'.includes(q.ch)) && f.k === 2,
  3: (f) => f.k < 4 && !f.slova.some((q) => q.ch === 'n') && f.slova.length > 3,
  4: (f) => f.k > 2 && f.slova.some((q) => 'nuc'.includes(q.ch)),
  odnorodnye: (f) => harakteristika(f).odn, slozhnye: (f) => f.slozhnoe, vse: () => true,
};
const frazy = (k) => FRAZY.filter(NAB[k]);

/* ---------- Какая это часть речи ---------- */
if ($('cr-poisk')) {
  const { nayti, otvetHtml } = await import('./engine/chasti-poisk.js');
  const [forma, vvod, mesto] = [$('cr-poisk'), $('cr-slovo'), $('cr-karta')];
  const pokazat = () => { const q = nayti(vvod.value.split(/\s+/).find(Boolean) ?? ''); mesto.hidden = false; mesto.innerHTML = q ? otvetHtml(q) : '<p>Впишите одно слово русскими буквами.</p>'; };
  forma.addEventListener('submit', (e) => { e.preventDefault(); if (!vvod.value.trim()) { vvod.focus(); return; } nachali(); pokazat(); });
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-chast]'); if (!a) return; e.preventDefault(); nachali(); vvod.value = a.dataset.chast || a.textContent; pokazat(); $('nayti').scrollIntoView({ behavior: 'smooth' }); });
}

/* ---------- Помощник: морфологический разбор любого слова ---------- */
if ($('mr-form')) {
  const [forma, voprosy, itog, starshie, polno] = [$('mr-form'), $('mr-voprosy'), $('mr-itog'), $('mr-starshie'), $('mr-polno')];
  const el = forma.elements; let q = {};
  const NF = { s: ['Начальная форма: кто? что? (один предмет)', 'птица'], p: ['Начальная форма: какой?', 'красный'], g: ['Начальная форма: что делать? что сделать?', 'читать'] };
  const slovo = () => { const [s] = el.slovo.value.trim().split(/\s+/); return s ? s.replace(/[.,!?;:]+$/, '') : ''; };
  /** Подсказки, которые страница может посчитать сама. */
  function sama() {
    const nf = el.nf.value.trim(); const o = {};
    if (!nf) return o;
    if (q.ch === 's') { if (nf[0] !== nf[0].toLowerCase()) o.sob = 'с'; if (q.rod) o.skl = sklonenie(nf, q.rod); }
    if (q.ch === 'g') { o.spr = spryazhenie(nf).n; if (/с[яь]$/.test(nf)) o.per = 'н'; }
    return o;
  }
  function risuj() {
    q.ch = el.ch.value;
    el.nf.closest('label').hidden = q.ch === 'm';
    if (NF[q.ch]) { $('mr-nf').textContent = NF[q.ch][0]; el.nf.placeholder = NF[q.ch][1]; }
    q.nakl ??= 'и'; q.forma ??= 'п';
    const o = sama(); for (const [k, x] of Object.entries(o)) q[k] ??= x;
    q.vozv = /с[яь]$/.test(el.nf.value.trim()) ? 'в' : 'н';
    const vse = nuzhnye(q, starshie.checked);
    voprosy.innerHTML = vse.map((x) => `<fieldset><legend>${x.t}</legend><div>${x.v.map(([k, t]) => `<label><input type="radio" name="v-${x.k}" value="${k}"${q[x.k] === k ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div><p class="hint">${x.k === 'spr' && el.nf.value.trim() ? spryazhenie(el.nf.value.trim()).p : x.h}</p></fieldset>`).join('');
    sobrat();
  }
  function sobrat() {
    const vse = nuzhnye(q, starshie.checked); const net = vse.filter((x) => !q[x.k]);
    const gotovo = slovo() && (q.ch === 'm' || el.nf.value.trim()) && !net.length;
    if (!gotovo) { itog.innerHTML = `<p>${!slovo() ? 'Впишите слово.' : q.ch !== 'm' && !el.nf.value.trim() ? 'Впишите начальную форму.' : `Осталось ответить: ${net.map((x) => x.t.replace('?', '').toLowerCase()).join(', ')}.`}</p>`; $('mr-kopiya').hidden = true; return; }
    const chistoe = { ...q, s: esc(slovo()), nf: esc(el.nf.value.trim()) }; for (const x of VOPROSY[q.ch]) if (!vse.includes(x) && ['rod', 'lico', 'pad', 'vr'].includes(x.k)) chistoe[x.k] = '';
    itog.innerHTML = zapisHtml(chistoe, { polno: polno.checked, starshie: starshie.checked });
    itog.dataset.tekst = zapis({ ...chistoe, s: slovo(), nf: el.nf.value.trim() }, { polno: polno.checked, starshie: starshie.checked }).map((t, i) => `${i + 1}. ${sTochkoj(t)}`).join('\n');
    $('mr-kopiya').hidden = false;
  }
  forma.addEventListener('submit', (e) => e.preventDefault());
  voprosy.addEventListener('change', (e) => { nachali(); const k = e.target.name.slice(2); q[k] = e.target.value; if (k === 'rod' && q.ch === 's') delete q.skl; const y = e.target.value; risuj(); voprosy.querySelector(`[name="v-${k}"][value="${y}"]`)?.focus({ preventScroll: true }); });
  el.ch.addEventListener('change', () => { q = {}; el.nf.value = ''; risuj(); });
  el.slovo.addEventListener('input', sobrat);
  el.nf.addEventListener('input', () => { delete q.skl; delete q.spr; delete q.sob; delete q.per; risuj(); });
  for (const g of [starshie, polno]) g.addEventListener('change', risuj);
  $('mr-kopiya').addEventListener('click', async () => { try { await navigator.clipboard.writeText(itog.dataset.tekst); $('mr-kopiya').textContent = 'Скопировано'; } catch { $('mr-kopiya').textContent = 'Выделите текст вручную'; } setTimeout(() => { $('mr-kopiya').textContent = 'Скопировать'; }, 2000); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-razbor]'); if (!a) return;
    e.preventDefault(); nachali();
    const x = RAZBORY[Number(a.dataset.razbor)];
    q = { ...x }; el.ch.value = x.ch; el.slovo.value = x.s; el.nf.value = x.nf; risuj();
    $('pomoshchnik').scrollIntoView({ behavior: 'smooth' });
  });
  risuj();
}

/* ---------- Тренажёры ---------- */
const slovo = (f, i) => f.slova[i].t;
const [trNabor, trSkolko] = [$('tr-nabor'), $('tr-skolko')];
const vzyatFrazy = () => peremeshat(frazy(trNabor.value)).slice(0, Number(trSkolko.value));
function shagChasti(d) {
  const f = d.q; if (d.k >= f.slova.length) return null;
  const est = [...new Set([...'spgr', ...frazy(trNabor.value).flatMap((x) => x.slova.map((q) => q.ch))])].sort((a, b) => 'spgmncrua'.indexOf(a) - 'spgmncrua'.indexOf(b));
  const i = d.k; const verno = f.slova[i].ch;
  return {
    pole: `<p class="fraza">${f.slova.map((q, j) => `<span class="sl${j === i ? ' eta' : ''}"><small>${j < i ? CHASTI[q.ch].k : j === i ? '?' : '&nbsp;'}</small><b>${q.do}${q.t}${q.z}</b></span>`).join(' ')}</p>`,
    vopros: `Какая часть речи слово <b>«${slovo(f, i)}»</b>?`,
    v: est.map((c) => ({ t: CHASTI[c].n.replace('имя ', ''), verno: c === verno, h: `${CHASTI[c].n[0].toUpperCase()}${CHASTI[c].n.slice(1)} ${CHASTI[c].otv}. Подходит ли это к слову «${slovo(f, i)}»?` })),
  };
}
function shagChleny(d) {
  const f = d.q; const g = d.g ??= gruppy(f); d.nashli ??= new Set();
  const poVidam = $('tr-vidy').checked;
  const pole = (knopki) => `<p class="fraza">${f.slova.map((q, i) => { const x = g.find((y) => y.i.includes(i)); const kl = x && d.nashli.has(x) ? ` chl-${CHLENY[x.chl].kl}` : ''; const eta = d.teper?.i.includes(i) ? ' eta' : ''; return knopki ? `<button type="button" class="sl${kl}" data-i="${i}"><b>${q.do}${q.t}${q.z}</b></button>` : `<span class="sl${kl}${eta}"><b>${q.do}${q.t}${q.z}</b></span>`; }).join(' ')}</p>`;
  for (const [chl, t, h] of [['п', 'подлежащее: о ком или о чём говорится в предложении', 'Подлежащее отвечает на вопрос «кто?» или «что?» и называет того, о ком говорится.'], ['с', 'сказуемое: что делает подлежащее или что с ним происходит', 'Сказуемое обычно глагол: что делает? что сделал?']]) {
    const vse = g.filter((x) => x.chl === chl); const ost = vse.filter((x) => !d.nashli.has(x));
    if (!ost.length) continue;
    d.teper = null;
    return { pole: pole(true), vopros: ost.length < vse.length ? `Найдите ещё одно ${CHLENY[chl].n}.` : `Нажмите на ${t}.`, nazh: (i) => { const x = g.find((y) => y.i.includes(i)); return d.nashli.has(x) ? { verno: false, h: 'Это слово уже подчёркнуто, ищите другое.' } : { verno: x?.chl === chl, h, da: () => d.nashli.add(x) }; } };
  }
  const ost = g.filter((x) => !d.nashli.has(x));
  if (!poVidam || !ost.length) {
    if (d.konec) return null;
    const r = ost.length > 0 || g.some((x) => !'пс'.includes(x.chl)); d.teper = null;
    if (f.slozhnoe) return { pole: pole(false), vopros: 'Простое это предложение или сложное?', v: [['простое', false], ['сложное', true]].map(([t, da]) => ({ t, verno: da, h: 'Посчитайте грамматические основы. Две основы – предложение сложное.', da: () => { d.konec = true; } })) };
    return { pole: pole(false), vopros: 'Распространённое предложение или нераспространённое?', v: [['распространённое', r], ['нераспространённое', !r]].map(([t, da]) => ({ t, verno: da, h: 'Если кроме подлежащего и сказуемого есть второстепенные члены, предложение распространённое. Частица «не» входит в сказуемое, второстепенным членом она не бывает.', da: () => { d.konec = true; } })) };
  }
  const x = ost[0]; d.teper = x; const p = voprosK(f, x);
  return {
    pole: pole(false), vopros: `${p.ot} <i>(${p.v})</i> <b>${slovami(f, x)}</b>. Какой это член предложения?`,
    v: ['о', 'д', 'б'].map((c) => ({ t: CHLENY[c].n, verno: c === x.chl, h: `${CHLENY[c].n[0].toUpperCase()}${CHLENY[c].n.slice(1)} отвечает на вопросы: ${CHLENY[c].v} А здесь вопрос «${p.v}»`, da: () => d.nashli.add(x) })),
  };
}
function shagMorf(d) {
  const q = d.q; const vse = nuzhnye(q, $('tr-starshie').checked).filter((x) => !(q.ch === 'p' && x.k === 'chl') && x.k !== 'forma' && x.k !== 'nakl');
  const x = vse[d.k]; if (!x) return null;
  return {
    pole: `<p class="mr-fraza">${q.do}<mark>${q.s}</mark>${q.posle}</p>`,
    vopros: `${x.t}${x.k === 'skl' || x.k === 'spr' || x.k === 'vid' ? ` Начальная форма: <b>${q.nf}</b>.` : ''}${x.k === 'pad' && d.k ? ` <span class="hint">Вопрос к слову: ${vopros(q)}</span>` : ''}`,
    v: x.v.filter(([k]) => k !== 'р' && !(x.k === 'skl' && k === '-')).map(([k, t]) => ({ t, verno: k === q[x.k], h: x.k === 'spr' ? spryazhenie(q.nf).p : x.h })),
  };
}
if (trNabor) {
  const list = (o) => { const el = $('chasti-form').elements; svoi = o; el.nabor.value = 'oshibki'; if (!el.nabor.value) { const n = new Option('Мои ошибки', 'oshibki'); el.nabor.add(n); el.nabor.value = 'oshibki'; } risujListy(); $('svoi-listy').scrollIntoView({ behavior: 'smooth' }); };
  const O = {
    chasti: { vzyat: vzyatFrazy, shag: shagChasti, karta: (f) => frazaHtml(f, { chleny: false }), imya: (f) => f.t },
    predl: { vzyat: vzyatFrazy, shag: shagChleny, karta: razborHtml, imya: (f) => f.t },
    morf: { vzyat: () => peremeshat(RAZBORY.filter((q) => trNabor.value === 'vse' || q.ch === trNabor.value)).slice(0, Number(trSkolko.value)), shag: shagMorf, karta: (q) => zapisHtml(q, { starshie: $('tr-starshie').checked }), imya: (q) => `${q.do}<b>${q.s}</b>${q.posle}` },
  }[stranica];
  const novyy = trenazher({ ...O, nachali, list });
  for (const x of [trNabor, trSkolko, $('tr-vidy'), $('tr-starshie')]) x?.addEventListener('change', () => novyy());
}

/* ---------- Разобрать своё предложение ---------- */
if ($('rp-form')) {
  const { nayti } = await import('./engine/chasti-poisk.js');
  const [forma, pole, vybor, itog] = [$('rp-form'), $('rp-pole'), $('rp-vybor'), $('rp-itog')];
  const el = forma.elements; let f = null; let n = 0;
  const chitat = () => {
    const t = el.predlozhenie.value.trim().replace(/\s+/g, ' ');
    if (!/[а-яё]/i.test(t)) { f = null; pole.innerHTML = vybor.innerHTML = itog.innerHTML = ''; return; }
    const bylo = f?.slova ?? [];
    const sl = t.split(' ').filter((x) => /[а-яё]/i.test(x)).slice(0, 24).map((x, i) => {
      const m = x.match(/^([^А-Яа-яЁё]*)(.*?)([^А-Яа-яЁё]*)$/); const s = bylo[i]; if (s?.t === m[2]) return { ...s, z: m[3], do: m[1] };
      const q = nayti(m[2]); const ch = q && !q.roli && !q.neTochno ? q.ch : '';
      return { t: m[2], do: m[1], z: m[3], ch, chl: 'ua'.includes(ch) && ch ? '-' : ch === 'p' ? 'о' : ch === 'g' ? 'с' : '' };
    });
    sl.forEach((q, i) => { if (q.ch === 'a' && otrica(sl, i)) q.chl = 'с'; });
    f = { i: -1, k: 4, t, slova: sl, pary: [] }; n = Math.min(n, sl.length - 1);
    risuj();
  };
  const bez = (q) => ({ ...q, t: esc(q.t), do: esc(q.do), z: esc(q.z) });
  function risuj() {
    if (!f) return;
    pole.innerHTML = `<p class="fraza">${f.slova.map(bez).map((q, i) => `<button type="button" class="sl${CHLENY[q.chl] ? ` chl-${CHLENY[q.chl].kl}` : ''}${i === n ? ' eta' : ''}" data-i="${i}"><small>${CHASTI[q.ch]?.k ?? '?'}</small><b>${q.do}${q.t}${q.z}</b></button>`).join(' ')}</p>`;
    const q = f.slova[n]; const knopka = (vid, k, t) => `<button type="button" class="btn${q[vid] === k ? ' primary' : ''}" data-${vid}="${k}" aria-pressed="${q[vid] === k}">${t}</button>`;
    vybor.innerHTML = `<p><b>«${esc(q.t)}»</b>: часть речи</p><div class="rp-knopki">${Object.entries(CHASTI).map(([k, c]) => knopka('ch', k, c.n.replace('имя ', ''))).join(' ')}</div><p>Член предложения</p><div class="rp-knopki">${Object.entries(CHLENY).map(([k, c]) => knopka('chl', k, c.n)).join(' ')} ${knopka('chl', '-', 'не член предложения')}</div>`;
    f.cel = el.cel.value; f.slozhnoe = el.sostav.value === 'с'; f.odn = el.odn.value;
    const net = f.slova.filter((x) => !x.ch || !x.chl).length;
    itog.innerHTML = net ? `<p>Осталось слов без ответа: ${net}. Нажмите на слово и выберите, чем оно является.</p>` : `${frazaHtml({ ...f, slova: f.slova.map(bez) })}<p>${harTekst(f)}</p>`;
    $('rp-pdf').hidden = !!net;
  }
  el.predlozhenie.addEventListener('input', () => { nachali(); chitat(); });
  forma.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') risuj(); });
  pole.addEventListener('click', (e) => { const k = e.target.closest('[data-i]'); if (k) { n = Number(k.dataset.i); risuj(); pole.querySelector(`[data-i="${n}"]`).focus({ preventScroll: true }); } });
  vybor.addEventListener('click', (e) => {
    const k = e.target.closest('button'); if (!k) return; const q = f.slova[n];
    if (k.dataset.ch) { q.ch = k.dataset.ch; if ('ua'.includes(q.ch)) q.chl = '-'; else if (q.chl === '-') q.chl = ''; if (!q.chl && q.ch === 'p') q.chl = 'о'; if (!q.chl && q.ch === 'g') q.chl = 'с'; } else if (k.dataset.chl) q.chl = k.dataset.chl;
    if (q.ch && q.chl) { const d = f.slova.findIndex((x, i) => i > n && (!x.ch || !x.chl)); if (d > 0) n = d; }
    risuj();
  });
  forma.addEventListener('submit', async (e) => {
    e.preventDefault(); if (!f || $('rp-pdf').hidden) return;
    const l = VIDY.predlozheniya([f], 'Разбор предложения').at(-1).filter((q) => !/ответы|^Подлежащее, сказуемое|^1$/.test(q.t ?? '')); l.unshift({ t: 'Разбор предложения', x: 105, y: 18, size: 8.6, c: '#222222' });
    await skachat([l], 'Разбор предложения', forma, $('rp-note'), 'predlozhenie');
  });
  chitat();
}

/* ---------- Свои листы ---------- */
let svoi = []; let vybrano = []; let vid = '';
const form = $('chasti-form');
async function skachat(l, nazvanie, forma, note, chto) {
  const knopka = forma.querySelector('[type="submit"]'); knopka.disabled = true;
  try {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    savePdf(await listyPdf(l, shrifty, nazvanie), `${nazvanie}.pdf`, forma);
    goal('download', { mode: `chasti-${stranica}`, vid: chto });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
}
const NAZVANIYA = { opredeli: 'Части речи', stolbiki: 'Распредели слова', predlozheniya: 'Разбор предложения', kartochki: 'Морфологический разбор' };
let slovarik = null;
async function vzyat() {
  const el = form.elements; vid = el.vid?.value ?? { predl: 'predlozheniya', morf: 'kartochki' }[stranica];
  const n = Number(el.skolko.value); const k = el.nabor.value;
  if (vid === 'stolbiki') { slovarik ??= (await import('./engine/sostav-slova.js')).SLOVA.flatMap((q) => { const ch = { 'сущ.': 's', 'прил.': 'p', 'гл.': 'g' }[q.ch]; return ch && q.s.length < 11 ? [{ s: q.s, ch, k: q.k }] : []; }); const po = Math.round(n * 0.8); return peremeshat(['s', 'p', 'g'].flatMap((c) => peremeshat(slovarik.filter((q) => q.ch === c && (c === 'g' || !/^[234]$/.test(k) || q.k <= Number(k)))).slice(0, po))).slice(0, n * 2.4); }
  if (k === 'oshibki') return svoi;
  if (stranica === 'morf') return peremeshat(RAZBORY.filter((q) => k === 'vse' || q.ch === k)).slice(0, n);
  return peremeshat(frazy(k)).slice(0, n);
}
async function risujListy(novye = true) {
  if (novye) vybrano = await vzyat();
  const l = vybrano.length ? VIDY[vid](vybrano, NAZVANIYA[vid]) : [];
  $('chasti-listy').innerHTML = l.slice(0, 2).map((x, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(x)}</svg></li>`).join('');
  $('chasti-note').textContent = `Листов вместе с ответами: ${l.length}.${l.length > 2 ? ' Здесь первые два.' : ''}`;
  return l;
}
if (form) {
  form.addEventListener('input', () => risujListy());
  form.querySelector('[data-drugie]').addEventListener('click', () => risujListy());
  form.addEventListener('submit', async (e) => { e.preventDefault(); await skachat(await risujListy(false), NAZVANIYA[vid], form, $('chasti-note'), vid); });
  risujListy();
}
