// «Объём фигур»: куб, параллелепипед, призма, пирамида, цилиндр, конус, шар – решение, чертёж, литры, тренажёр.
import { ch, cherezPi, chislo, FIG, reshitO, risF, vLitrah, zadachaO } from './engine/obyom.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('obyom')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'obyom-figur'; const el = (id) => document.getElementById(`ob-${id}`);
  const svg = (r, alt) => `<svg class="rt-ris pa-ris" viewBox="-2 -1 66 60" role="img" aria-label="${alt}">${vSvg(risF(r[0], r[1], { size: 4.8, sp: 4.6 }))}</svg>`; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
  const PODPISI = { k: ['a'], p: ['a', 'b', 'c'], z: ['a', 'b', 'So', 'h'], i: ['a', 'So', 'h', 'l'], c: ['r', 'h'], n: ['r', 'h', 'l'], s: ['r'] };
  function schitay() {
    const fig = el('fig').value; const F = FIG[fig]; for (const k of Object.keys(FIG)) el(`b-${k}`).hidden = k !== fig; const n = F.osn ? el(`${fig}-osn`).value : undefined; const ed = el('ed').value;
    if (F.osn) { const net = { a: n === 'x', b: n !== 'p', l: n === 'x', So: n !== 'x' && fig === 'z' && n === 'p' }; for (const k of F.vvod) if (net[k] !== undefined) el(`${fig}-${k}`).closest('label').hidden = net[k]; }
    try {
      const dano = Object.fromEntries(F.vvod.filter((k) => !el(`${fig}-${k}`).closest('label').hidden).map((k) => { const v = chislo(el(`${fig}-${k}`).value); if (Number.isNaN(v)) throw new Error(`${F.V[k][0]}: впишите число, например 12 или 7,5.`); return [k, v]; }));
      const { K, nashli, shagi: S } = reshitO(fig, dano, n); const ed1 = (k) => ` ${ed}${['', '', '²', '³'][F.V[k][2]]}`; const kr = 'cns'.includes(fig); const zn = (k) => `${kr && F.V[k][2] > 1 && cherezPi(K[k]) ? `${cherezPi(K[k])} ≈ ` : ''}${ch(K[k])}${ed1(k)}`;
      const l = vLitrah(K.V, ed); const pod = Object.fromEntries(PODPISI[fig].filter((k) => K[k] !== undefined && !(k === 'So' && K.a !== undefined)).map((k) => [k, ch(K[k])]));
      const R = [['V', 'Объём', zn('V')], ['V', 'Вместимость', l < 0.1 ? `${ch(l * 1000)} мл` : `${ch(l)} л`], ...nashli.filter((k) => k !== 'V').map((k) => [F.V[k][1], F.V[k][0], zn(k)])];
      el('out').innerHTML = `${svg([fig, { n: /^\d$/.test(n ?? '') ? Number(n) : n ?? 4, pod }], `${F.imya}: чертёж с размерами`)}<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${R.map(([a, b, c]) => `<tr><th scope="row">${html(a)}</th><td>${b}</td><td><b>${html(c)}</b></td></tr>`).join('')}</tbody></table></div>${shagi(S)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const id of ['fig', 'ed', ...Object.entries(FIG).flatMap(([f, F]) => [...(F.osn ? [`${f}-osn`] : []), ...F.vvod.map((k) => `${f}-${k}`)])]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [f, ...q] = b.dataset.t.split(';'); if (f !== '-') el('fig').value = f; const fig = el('fig').value; for (const k of FIG[fig].vvod) el(`${fig}-${k}`).value = ''; for (const s of q) { const [k, v] = s.split(':'); el(k === 'ed' ? 'ed' : `${fig}-${k}`).value = v; } schitay(); if (f === '-') el(`${fig}-${FIG[fig].vvod[0]}`).focus(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaO(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('obyom');
}
