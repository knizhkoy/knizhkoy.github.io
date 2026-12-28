// «Вписанный угол»: угол, дуга, хорда; вписанный четырёхугольник; касательная, хорды, секущие – решение, чертёж, тренажёр.
import { ch, chast, chislo, dlina, reshitN, reshitP, reshitU, risN, risO, risP, risU, VEL, VELN, VELP, VVOD, VVODN, VVODP, zadachaV } from './engine/vpisannyy.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('vpisannyy')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'vpisannyy-ugol'; const el = (id) => document.getElementById(`vu-${id}`); const g = (n) => `${ch(n)}°`;
  const svg = (o, alt) => `<svg class="rt-ris pa-ris" viewBox="-6 -1 72 62" role="img" aria-label="${alt}">${vSvg(risO(o, { size: 4.8, sp: 4.6 }))}</svg>`;
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const tablica = (R) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${R.map(([a, b, c]) => `<tr><th scope="row">${html(a)}</th><td>${b}</td><td><b>${c}</b></td></tr>`).join('')}</tbody></table></div>`;
  const POLYA = { u: VVOD, n: VVODN, p: VVODP }; const V = { u: VEL, n: VELN, p: VELP };
  const SCHET = {
    u: (d) => { const r = reshitU(d); const { K } = r; const dl = d.AB !== null || d.R !== null; const pod = dl && K.AB !== undefined && K.R !== undefined && K.d !== 180 ? { AB: ch(K.AB), OB: ch(K.R) } : undefined; const zn = { v: g(K.v), c: g(K.c), d: g(K.d), p: chast(K.d), AB: K.AB === undefined ? '' : dlina(K.AB), R: K.R === undefined ? '' : dlina(K.R) }; const R = r.nashli.map((k) => [VEL[k][1], VEL[k][0], zn[k]]); if (Math.abs(K.d - 180) > 1e-6) R.push(['180° − ∠ACB', 'Угол по другую сторону хорды AB', g(r.drugoy)]); R.push(['360° − ⌒AB', 'Другая дуга AB', g(r.drugaya)]); if (r.OAB !== null) R.push(['∠OAB', 'Угол в треугольнике AOB', g(r.OAB)]);
      return `${svg(risU(K.d, pod ? { pod, c: '' } : {}), 'Вписанный и центральный углы на одной дуге')}${tablica(R)}${shagi(r.shagi)}`; },
    n: (d) => { const r = reshitN(d); const { K } = r; const est = (k) => K[k] !== undefined; const vse = ['a', 'b', 'c', 'd'].every(est); const [A, B] = [est('A') ? K.A : 90, est('B') ? K.B : 90]; const q = vse ? [K.a, K.b, K.c, K.d] : (() => { const c = Math.min(A, B) * 0.45; return [180 - A - B + c, A - c, c, B - c]; })(); const horosho = q.every((n) => n > 4); const uDano = Object.fromEntries(['A', 'B', 'C', 'D'].filter(est).map((k) => [k, g(K[k])])); const uPol = Object.fromEntries([['c', 'CAD'], ['b', 'BAC'], ['d', 'ABD'], ['a', 'ACB']].filter(([k]) => est(k)).map(([k, u]) => [u, g(K[k])]));
      const ris = horosho ? svg(risN(q, vse || Object.keys(uPol).length ? { diag: ['AC', 'BD'], u: uPol } : { u: uDano }), 'Четырёхугольник, вписанный в окружность') : ''; return `${ris}${tablica(r.nashli.map((k) => [VELN[k][1], VELN[k][0], g(K[k])]))}${shagi(r.shagi)}`; },
    p: (d) => { const vid = el('p-vid').value; const r = reshitP(vid === 'k' || vid === 't' ? { ...d, y: null } : d, vid); const { K } = r; return `${svg(risP(vid, K), 'Углы, связанные с окружностью')}${tablica(['x', 'y', 'u'].filter((k) => K[k] !== undefined && d[k] === null).map((k) => [k === 'u' ? { k: '∠ при A', t: '∠P', v: '∠APB', s: '∠P' }[vid] : VELP[k][1], VELP[k][0], g(K[k])]))}${shagi(r.shagi)}`; },
  };
  function schitay() {
    const tip = el('tip').value; for (const k of Object.keys(POLYA)) el(`b-${k}`).hidden = k !== tip; const vid = el('p-vid').value; el('p-y').closest('label').hidden = vid === 'k' || vid === 't';
    try { const d = Object.fromEntries(POLYA[tip].map((k) => { const v = chislo(el(`${tip}-${k}`).value.replace('%', '/100')); if (Number.isNaN(v)) throw new Error(`${V[tip][k][0]}: впишите число, например 35 или 62,5.`); return [k, v]; })); el('out').innerHTML = SCHET[tip](d); } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const id of ['tip', 'p-vid', ...Object.entries(POLYA).flatMap(([t, P]) => P.map((k) => `${t}-${k}`))]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); if (t !== '-') el('tip').value = t; const tip = el('tip').value; for (const k of POLYA[tip]) el(`${tip}-${k}`).value = ''; for (const s of q) { const [k, v] = s.split(':'); el(`${tip}-${k}`).value = v; } schitay(); if (t === '-') el(`${tip}-${POLYA[tip][0]}`).focus(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaV(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('vpisannyy');
}
