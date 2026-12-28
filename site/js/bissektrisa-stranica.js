// «Биссектриса»: угол, треугольник и параллелограмм – известные величины, чертёж, таблица, решение, тренажёр.
import { ch, chislo, dlina, figP, figS, figT, figU, reshitP, reshitT, reshitU, risunokB, UGLY, VEL, VELP, VVOD, VVODP, zadachaB } from './engine/bissektrisa.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('bissektrisa')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'bissektrisa'; const el = (id) => document.getElementById(`bs-${id}`);
  const svg = (f, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunokB(f, { x: 13, y: 11, size: 5 }))}</svg>`;
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const tablica = (R) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${R.map(([z, n, v]) => `<tr><th scope="row">${html(z)}</th><td>${n}</td><td><b>${v}</b></td></tr>`).join('')}</tbody></table></div>`;
  const POLYA = { t: VVOD, u: ['U', 'p'], p: VVODP }; const IMENA = { t: VEL, u: { U: ['Весь угол'], p: ['Половина угла'] }, p: VELP };
  const VID = {
    t: (d) => { const { K, shagi: s, nashli, polno, eshche } = reshitT(d); const v = (k) => (K[k] === undefined ? '' : ch(K[k])); const u = (k) => (K[k] === undefined ? '' : `${ch(K[k])}°`); const [A, B] = [K.A ?? 70, K.B ?? 65]; const S = (g) => Math.sin((g * Math.PI) / 180); const f = polno ? figT([K.a, K.b, K.c], { pod: { AB: v('c'), AC: v('b'), BD: v('x'), DC: v('y'), AD: v('l') } }) : figT(A + B < 180 ? [S(A), S(B), S(A + B)] : [7, 8, 6], { pod: { B: u('B'), C: u('C'), AB: v('c'), AC: v('b'), BD: v('x'), DC: v('y') } });
      return `${svg(f, 'Треугольник ABC с биссектрисой AD')}${tablica(nashli.map((k) => [VEL[k][1], VEL[k][0], UGLY.includes(k) ? `${ch(K[k])}°` : 'PSrhm'.includes(k) ? ch(K[k]) : dlina(K[k])]))}${eshche.map((x) => `<p>${html(x)}</p>`).join('')}${polno ? '' : '<p>Стороны по этим данным не найти: добавьте ещё одну длину.</p>'}${shagi(s)}`; },
    u: (d) => { const r = reshitU(d); return `${svg(r.U < 180 ? figS(r.U, { pod: { AOM: `${ch(r.p)}°` } }) : figU(180, {}), 'Угол AOB с биссектрисой OM и смежный угол')}${tablica([['∠AOB', 'Весь угол', `${ch(r.U)}°`], ['∠AOM', 'Половина угла', `${ch(r.p)}°`], ...(r.U < 180 ? [['∠BOC', 'Смежный угол', `${ch(180 - r.U)}°`], ['∠BON', 'Половина смежного', `${ch(90 - r.p)}°`], ['∠MON', 'Угол между биссектрисами', '90°']] : [])])}${shagi(r.shagi)}`; },
    p: (d) => { const { K, shagi: s, nashli } = reshitP(d); const v = (k) => (K[k] === undefined ? '' : ch(K[k])); return `${svg(figP(K.p ?? 5, K.q ?? 8, { ugol: Math.max(40, Math.min(140, K.A ?? 64)), sh: [], pod: { AB: v('p'), BE: v('x'), EC: v('y'), AD: v('q') } }), 'Параллелограмм ABCD с биссектрисой AE')}${tablica(nashli.map((k) => [VELP[k][1], VELP[k][0], 'ABw'.includes(k) ? `${ch(K[k])}°` : ch(K[k])]))}${shagi(s)}`; },
  };
  function schitay() {
    const tip = el('tip').value; for (const k of Object.keys(POLYA)) el(`g-${k}`).hidden = k !== tip;
    try { const d = Object.fromEntries(POLYA[tip].map((k) => { const v = chislo(el(`${tip}-${k}`).value); if (Number.isNaN(v)) throw new Error(`${IMENA[tip][k][0]}: впишите число, например 12, 7,5 или 5√3.`); return [k, v]; })); el('out').innerHTML = VID[tip](d); } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  el('tip').addEventListener('input', () => { schitaem(IGRA); schitay(); }); for (const [t, P] of Object.entries(POLYA)) for (const k of P) el(`${t}-${k}`).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); if (t !== '-') el('tip').value = t; const tip = el('tip').value; for (const k of POLYA[tip]) el(`${tip}-${k}`).value = ''; for (const s of q) { const [k, v] = s.split(':'); el(`${tip}-${k}`).value = v; } schitay(); if (t === '-') el(`${tip}-${POLYA[tip][0]}`).focus(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaB(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('bissektrisa');
}
