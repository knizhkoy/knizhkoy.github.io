// Страницы «Дроби» и «Уравнения»: решатель с объяснением, тренажёр и свои листы.
import { html, kusochki, tekst } from './engine/drob-pokaz.js';
import { izDesyatichnoy, reshit as reshitDrob, sravnit } from './engine/drobi.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { listyZadaniy } from './engine/mat-list.js';
import { trenazher } from './engine/trenazher.js';
import { PRAVILA, reshit as reshitUravnenie } from './engine/uravneniya.js';
import { CHLENY, DROBI, URAVNENIYA, varianty, zadaniya } from './engine/zadaniya-mat.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const razdel = document.querySelector('[data-razdel]').dataset.razdel; // drobi | uravn
const NABOR = razdel === 'drobi' ? DROBI : URAVNENIYA;
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: `mat-${razdel}` }); } };
/** Текст с дробями через черту. */
const slova = (t) => html(kusochki(t));

/* ---------- Решение по шагам ---------- */
const stroki = (a) => a.map((s) => `<p class="mt-st">${html(s)}</p>`).join('');
const shagi = (a) => `<ol class="mt-shagi">${a.map((s) => `<li><b>${s.chto}</b>${stroki(s.stroki)}<p class="hint">${slova(s.poyasnenie)}</p></li>`).join('')}</ol>`;
const tetrad = (a) => `<p><b>Запись в тетрадь</b></p><div class="mt-tetrad">${stroki(a)}</div>`;
const tekstShagov = (a) => a.map((s, i) => `${i + 1}. ${s.chto}: ${s.stroki.map(tekst).join('; ')}`).join('\n');
/** Полоски: сколько закрашено в каждой дроби. Рисуем, если долей немного. */
function poloski(ryady) {
  if (ryady.some(([, z]) => z > 24) || ryady.some(([c, z]) => c > z * 2)) return '';
  const celyh = Math.max(1, ...ryady.map(([c, z]) => Math.ceil(c / z))); const w = 300 / celyh;
  const r = ryady.map(([c, z, t], i) => {
    const y = 8 + i * 40; let s = '';
    for (let k = 0; k < Math.max(1, Math.ceil(c / z)); k++) for (let j = 0; j < z; j++) s += `<rect x="${(60 + k * w + (j * (w - 8)) / z).toFixed(2)}" y="${y}" width="${((w - 8) / z).toFixed(2)}" height="26" fill="${k * z + j < c ? '#ffd200' : '#fff'}"/>`;
    return `<text x="50" y="${y + 19}" text-anchor="end">${t}</text>${s}`;
  }).join('');
  return `<svg class="mt-poloski" viewBox="0 0 364 ${ryady.length * 40}" role="img" aria-label="Дроби на полосках: ${ryady.map((q) => q[2]).join(', ')}">${r}</svg>`;
}
const vNepravilnuyu = (q) => { const [d] = q.filter((x) => typeof x !== 'string'); return d ? [Number(d.w ?? 0) * Number(d.z) + Number(d.c), Number(d.z), tekst([d])] : null; };

/** Разбор примера с дробями: разметка и текст для буфера. */
function razborDrobi(t) {
  const chisto = t.trim(); const para = chisto.split(/\s*(?:…|\.\.\.|\?|<|>| и )\s*/);
  if (para.length === 2 && para.every(Boolean)) {
    const r = sravnit(para[0], para[1]); const [a, b] = [r.otvet[0], r.otvet.at(-1)].map((q) => vNepravilnuyu([q]));
    return { h: `${shagi(r.shagi)}${a && b ? poloski([a, b]) : ''}<p class="mt-itog">Ответ: ${html(r.otvet)}</p>`, t: `${tekstShagov(r.shagi)}\nОтвет: ${tekst(r.otvet)}` };
  }
  const r = /^-?\d+[.,]\d*(\(\d+\))?$/.test(chisto) ? izDesyatichnoy(chisto.replace('.', ',')) : reshitDrob(chisto);
  const des = r.desyatichnaya && !/^-?−?\d+$/.test(r.desyatichnaya) && !/[.,]/.test(chisto) ? ` <span class="hint">= ${r.desyatichnaya}</span>` : '';
  const m = chisto.match(/^(?:(\d+) )?(\d+)\/(\d+) *([+−-]) *(?:(\d+) )?(\d+)\/(\d+)$/); const itog = vNepravilnuyu(r.otvet);
  const ris = m && itog && !tekst(r.otvet).startsWith('−') ? poloski([[Number(m[1] ?? 0) * m[3] + Number(m[2]), Number(m[3]), `${m[1] ? `${m[1]} ` : ''}${m[2]}/${m[3]}`], [Number(m[5] ?? 0) * m[7] + Number(m[6]), Number(m[7]), `${m[5] ? `${m[5]} ` : ''}${m[6]}/${m[7]}`], itog]) : '';
  return { h: `${shagi(r.shagi)}${ris}${r.shagi.length > 1 ? tetrad(r.zapis) : ''}<p class="mt-itog">Ответ: ${html(r.otvet)}${des}</p>`, t: `${r.zapis.map(tekst).join('\n')}\n${tekstShagov(r.shagi)}\nОтвет: ${tekst(r.otvet)}` };
}
/** Разбор уравнения. */
function razborUravneniya(t) {
  const r = reshitUravnenie(t); const otvet = r.status === 'net' ? ['корней нет'] : r.status === 'lyuboe' ? [`${r.bukva} – любое число`] : null;
  const otv = otvet ?? r.otvet.flatMap((q, i) => (i ? ['; ', ...q] : q));
  const pr = r.proverka.map((p) => `${stroki(p.stroki)}<p class="hint">${slova(p.poyasnenie)}</p>`).join('');
  return { h: `${r.shagi.length ? shagi(r.shagi) : ''}${pr ? `<p><b>Проверка</b></p>${pr}` : ''}${r.zapis.length > 1 ? tetrad(r.zapis) : ''}<p class="mt-itog">Ответ: ${html(otv)}</p>`, t: `${r.zapis.map(tekst).join('\n')}\nОтвет: ${tekst(otv)}` };
}
const razbor = razdel === 'drobi' ? razborDrobi : razborUravneniya;

/* ---------- Калькулятор ---------- */
const [forma, vvod, itog, kopiya] = [$('mt-form'), $('mt-vvod'), $('mt-itog'), $('mt-kopiya')];
function pokazat(t, tiho = false) {
  let r;
  try { r = razbor(t); } catch (e) { itog.innerHTML = `<p>${/^[А-ЯЁ]/.test(e.message) ? e.message.replace(/[&<>]/g, '') : 'Не получилось разобрать запись. Проверьте её.'}</p>`; kopiya.hidden = true; return; }
  itog.innerHTML = r.h; kopiya.hidden = false; kopiya.dataset.tekst = `${t.trim()}\n${r.t}`;
  if (!tiho) { nachali(); if (itog.getBoundingClientRect().top > innerHeight - 120) itog.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
const polya = $('mt-polya');
/** Пример из окошек: «2 1/3 + 3/4». */
function izPoley() {
  const chislo = (n) => {
    const [w, c, z] = ['w', 'c', 'z'].map((k) => forma.elements[`${k}${n}`].value.trim());
    if (!w && !c) return ''; if (!c) return w; return `${w ? `${w} ` : ''}${c}/${z || 1}`;
  };
  const [a, b, d] = [chislo(1), chislo(2), forma.elements.dey.value];
  if (!a || !b) return a || b;
  return d === '?' ? `${a} … ${b}` : '·:'.includes(d) ? `(${a}) ${d} (${b})` : `${a} ${d} ${b}`;
}
forma.addEventListener('submit', (e) => {
  e.preventDefault(); const t = polya && document.activeElement !== vvod && e.submitter?.dataset.chto !== 'stroka' ? izPoley() : vvod.value;
  if (!t.trim()) { (polya ? forma.elements.c1 : vvod).focus(); return; }
  pokazat(t);
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-primer]'); if (!a) return;
  e.preventDefault(); vvod.value = a.dataset.primer; pokazat(a.dataset.primer); if (!forma.contains(a)) forma.scrollIntoView({ behavior: 'smooth' });
});
kopiya.addEventListener('click', async () => { try { await navigator.clipboard.writeText(kopiya.dataset.tekst); kopiya.textContent = 'Скопировано'; } catch { kopiya.textContent = 'Выделите текст вручную'; } setTimeout(() => { kopiya.textContent = 'Скопировать решение'; }, 2000); });
$('mt-znaki')?.addEventListener('click', (e) => {
  const k = e.target.closest('button'); if (!k) return; const z = k.dataset.znak; const [a, b] = [vvod.selectionStart ?? vvod.value.length, vvod.selectionEnd ?? vvod.value.length];
  vvod.value = vvod.value.slice(0, a) + z + vvod.value.slice(b); vvod.focus(); vvod.setSelectionRange(a + z.length, a + z.length);
});
pokazat(polya ? izPoley() : vvod.value, true);

/* ---------- Тренажёр ---------- */
const [trNabor, trSkolko] = [$('tr-nabor'), $('tr-skolko')];
const vidy = (k) => (k === 'vse' ? Object.keys(NABOR) : k.split(','));
const usloviye = (q) => `<p class="mt-usl">${html(q.usl)}${q.sravnit || /от |числа/.test(tekst(q.usl)) || razdel === 'uravn' ? '' : ' = ?'}</p>`;
function shag(d) {
  const { q, k } = d; const pole = usloviye(q);
  if (q.tip && k < 2) {
    if (k === 0) return { pole, vopros: 'Чем здесь является x?', v: (['mnozhitel', 'delimoe', 'delitel'].includes(q.tip) ? ['mnozhitel', 'delimoe', 'delitel'] : ['slagaemoe', 'umenshaemoe', 'vychitaemoe']).map((t) => ({ t: CHLENY[t], verno: t === q.tip, h: 'Прочитайте уравнение вслух: какое это действие и где в нём стоит x?' })) };
    const v = [{ t: q.dey, verno: true, h: '' }, { t: q.naoborot, verno: false, h: PRAVILA[q.tip][1] }]; if (Math.random() < 0.5) v.reverse();
    return { pole, vopros: `Неизвестное ${CHLENY[q.tip]}. Как его найти?`, v };
  }
  if (k > (q.tip ? 2 : 0)) return null;
  return { pole, vopros: razdel === 'uravn' ? (q.tip ? 'Чему равен x?' : 'Решите уравнение. Какой ответ верный?') : NABOR[q.vid].vopros, v: varianty(q).map((x) => ({ t: html(x.r), verno: x.verno, h: x.h })) };
}
const karta = (q) => (razdel === 'uravn' ? razbor(q.primer).h : q.sravnit ? razbor(q.sravnit.join(' … ')).h : q.primer ? razbor(q.primer).h : `<p class="mt-st">${html([...q.usl, ' = ', ...q.otv])}</p><p class="hint">Целую часть умножили на знаменатель и прибавили числитель. Знаменатель остался прежним.</p>`);
let svoi = [];
if (trNabor) {
  const novyy = trenazher({ vzyat: () => zadaniya(NABOR, vidy(trNabor.value), Number(trSkolko.value)), shag, karta, imya: (q) => html([...q.usl, razdel === 'uravn' ? ' → ' : q.sravnit ? ' → ' : ' = ', ...q.otv]), nachali, list: (o) => { svoi = o; risujListy(false, true); $('svoi-listy').scrollIntoView({ behavior: 'smooth' }); } });
  for (const x of [trNabor, trSkolko]) x.addEventListener('change', () => novyy());
}

/* ---------- Свои листы ---------- */
const listForma = $('mt-listy-form'); let vybrano = []; let nazvanie = '';
const NA_LISTE = { korotko: 27, obychno: 16, uravn: 10 };
function risujListy(novye = true, oshibki = false) {
  const el = listForma.elements; const k = el.nabor.value;
  if (oshibki) { vybrano = svoi; nazvanie = 'Мои ошибки'; } else if (novye) {
    const n = NA_LISTE[razdel === 'uravn' ? 'uravn' : /sokratit|smeshannoe|nepravilnaya|sravnit/.test(k) ? 'korotko' : 'obychno'] * Number(el.skolko.value);
    vybrano = zadaniya(NABOR, vidy(k), n); nazvanie = razdel === 'uravn' ? `Уравнения, ${k} класс` : k === 'vse' ? 'Действия с дробями' : NABOR[k].n;
  }
  const l = listyZadaniy(razdel, vybrano, nazvanie, razdel === 'uravn' ? 'Реши уравнение и сделай проверку' : 'Реши примеры. Ответ сократи, выдели целую часть');
  $('mt-listy').innerHTML = l.slice(0, 2).map((x, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(x)}</svg></li>`).join('');
  $('mt-note').textContent = `Листов вместе с ответами: ${l.length}.${l.length > 2 ? ' Здесь первые два.' : ''}`;
  return l;
}
if (listForma) {
  listForma.addEventListener('change', () => risujListy());
  listForma.querySelector('[data-drugie]').addEventListener('click', () => { nachali(); risujListy(); });
  listForma.addEventListener('submit', async (e) => {
    e.preventDefault(); const knopka = listForma.querySelector('[type="submit"]'); knopka.disabled = true;
    try {
      const l = listyZadaniy(razdel, vybrano, nazvanie, razdel === 'uravn' ? 'Реши уравнение и сделай проверку' : 'Реши примеры. Ответ сократи, выдели целую часть');
      const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
      savePdf(await listyPdf(l, shrifty, nazvanie), `${nazvanie}.pdf`, listForma);
      goal('download', { mode: `mat-${razdel}`, pages: l.length });
    } catch { $('mt-note').textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
  });
  risujListy();
}
