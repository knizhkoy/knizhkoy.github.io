// «Алканы, алкены, алкины»: название и строение, все изомеры, реакции, формула по числам; тренажёр.
import { atomyH, brutto, geom, gorenie, izomery, KLASSY, klass, massa, mf, najti, nazvat, polu, razobrat, reakcii, risunok, SKOLKO, zadachaA } from './engine/alkany.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

export const svgA = (m, alt, o = {}) => { const { chasti, w, h } = risunok(m, { x: 2, y: 1, size: 7, ...o }); return `<svg class="al-ris" viewBox="0 0 ${Math.ceil(w + 4)} ${Math.ceil(h + 2)}" role="img" aria-label="${alt}" style="max-width:${Math.ceil((w + 4) * 3.4)}px">${vSvg(chasti)}</svg>`; };
export const spisok = (A) => `<ul class="al-spisok">${A.map((q) => `<li>${html(q)}</li>`).join('')}</ul>`; export const glavA = (t) => `<p class="sk-formula">${html(t)}</p>`;
/** Разбор названия или формулы. */
export function razborHtml(t) {
  const r = razobrat(t); if (!r.m) return glavA(`${mf(r.b.c, r.b.h)} – ${r.b.tekst}`) + spisok([`M = ${massa(r.b.c, r.b.h)} г/моль`, `Горение: ${gorenie(r.b.c, r.b.h).t}`]); const q = nazvat(r.m); const kl = klass(r.m); const c = r.m.c; const h = atomyH(r.m).reduce((a, b) => a + b, 0); const f = mf(c, h); const n = kl === 'an' ? SKOLKO[c] : c <= 7 ? izomery(kl, c).length : 0;
  return glavA(`${q.name}, ${f}`) + (r.svoe && r.svoe !== q.name ? `<p>В школьной записи: <b>${q.name}</b>.</p>` : '') + (r.b && r.b.tekst !== KLASSY[kl].n ? `<p>${html(f)} – это ${r.b.tekst}. Показан ${KLASSY[kl].n} с прямой цепью.</p>` : '') + svgA(r.m, `Структурная формула: ${q.name}`, { nomera: c > 2 }) + spisok([`Класс: ${KLASSY[kl].mn}, общая формула ${KLASSY[kl].ob}`, `Сокращённая формула: ${polu(r.m)}`, `Молярная масса: 12 · ${c} + ${h} = ${massa(c, h)} г/моль`, `Горение: ${gorenie(c, h).t}`, ...(geom(r.m) ? ['Есть цис- и транс-изомеры'] : []), ...(n ? [n === 1 ? `Других веществ класса «${KLASSY[kl].mn}» с формулой ${f} нет` : `Изомеров среди веществ класса «${KLASSY[kl].mn}»: ${n} вместе с этим веществом`] : [])]);
}
export function izomeryHtml(kl, n) { const predel = kl === 'an' ? 8 : 6; const min = kl === 'an' ? 1 : 2; if (!Number.isInteger(n) || n < min || n > predel) throw new Error(`Для этого класса впишите число атомов углерода от ${min} до ${predel}.`); const A = izomery(kl, n); const cis = A.filter((q) => q.geom).length; return glavA(`${brutto(kl, n)}: ${A.length} ${A.length === 1 ? 'вещество' : A.length < 5 ? 'вещества' : 'веществ'}`) + `<div class="al-izomery">${A.map((q, i) => `<div>${svgA(q.m, `Изомер ${i + 1}: ${q.name}`, { size: 6 })}<b>${q.name}</b></div>`).join('')}</div>` + (cis ? `<p>Кроме того, цис- и транс-форма есть у ${cis === 1 ? 'одного из них' : `${cis} из них`}: ${A.filter((q) => q.geom).map((q) => q.name).join(', ')}.</p>` : ''); }
export const reakciiHtml = (kl, n) => { if (!Number.isInteger(n) || n < (kl === 'an' ? 1 : 2) || n > 10) throw new Error(`Впишите число атомов углерода от ${kl === 'an' ? 1 : 2} до 10.`); return glavA(`Реакции ${brutto(kl, n)}`) + spisok(reakcii(kl, n).map(([a, b, c]) => `${a[0].toUpperCase()}${a.slice(1)}: ${b} (${c})`)); };

if (typeof document !== 'undefined' && document.getElementById('alk')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'alkany'; const el = (id) => document.getElementById(`alk-${id}`); const v = (id) => el(id).value; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
  const VID = { n: () => razborHtml(v('t')), i: () => izomeryHtml(v('kl'), Number(v('c'))), r: () => reakciiHtml(v('kl'), Number(v('c'))), f: () => { const r = najti(v('kl'), v('chto'), v('v')); return glavA(r.f) + shagi(r.shagi); } }; const POLYA = { n: ['t'], i: ['kl', 'c'], r: ['kl', 'c'], f: ['kl', 'chto', 'v'] };
  function schitay() { const t = v('tip'); for (const k of ['t', 'kl', 'c', 'chto', 'v']) el(k).closest('label').hidden = !POLYA[t].includes(k); try { el('out').innerHTML = VID[t](); } catch (x) { el('out').innerHTML = `<p>${html(x.message)}</p>`; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split('|')) { const n = q.indexOf(':'); el(q.slice(0, n)).value = q.slice(n + 1); } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaA(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svgA(q.ris.m, 'Структурная формула', { zerkalo: q.ris.zerkalo }) : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'формула, название или число');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('alk');
}
