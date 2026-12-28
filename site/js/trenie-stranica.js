// «Сила трения»: брусок на столе и на наклонной плоскости – известные величины, чертёж, таблица, решение, тренажёр.
import { ch, chislo, reshitG, reshitN, risG, risN, VEL, VVOD, VVODN, zadachaT } from './engine/trenie.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('trenie')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'sila-treniya'; const el = (id) => document.getElementById(`tr-${id}`);
  const svg = (a, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 100 58" role="img" aria-label="${alt}">${vSvg(a)}</svg>`; const M = { size: 5 };
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const z = (K, k) => `${ch(K[k])}${VEL[k][2] ? ` ${VEL[k][2]}` : ''}`;
  const tablica = (K, nashli) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${nashli.map((k) => `<tr><th scope="row">${html(VEL[k][1])}</th><td>${VEL[k][0]}</td><td><b>${z(K, k)}</b></td></tr>`).join('')}</tbody></table></div>`;
  const POLYA = { g: VVOD, n: VVODN }; const uskor = () => Number(el('uskor').value);
  const VID = {
    g: (d) => { const r = reshitG(d, uskor(), el('kak').value === '1'); const { K } = r; const p = {}; for (const [b, k] of [['N', 'N'], ['F', r.stoit ? 'f' : 'F'], ['T', 'T']]) if (K[k] !== undefined) p[b] = [z(K, k)]; if (K.m !== undefined) p.P = [`${ch(K.m * uskor())} Н`];
      return `${svg(risG({ sily: K.T === undefined ? 'NPFv' : 'NPFTv', stoit: r.stoit, pod: p }, M), 'Брусок на горизонтальной поверхности и силы')}${tablica(K, r.nashli)}${r.vyvod ? `<p>${html(r.vyvod)}</p>` : ''}${shagi(r.shagi)}`; },
    n: (d) => { const r = reshitN(d, uskor()); const { K } = r; const p = { al: `${ch(K.al)}°` }; if (K.m) Object.assign(p, { N: [z(K, 'N')], P: [z(K, 'P')], F: [z(K, 'f')] }); return `${svg(risN({ al: K.al, pod: p }, M), 'Тело на наклонной плоскости и силы')}<p><b>${r.vyvod}</b></p>${r.nashli.length ? tablica(K, r.nashli) : ''}${shagi(r.shagi)}`; },
  };
  function schitay() {
    const tip = el('tip').value; for (const k of Object.keys(POLYA)) el(`b-${k}`).hidden = k !== tip; el('kak').closest('label').hidden = tip !== 'g';
    try { const d = Object.fromEntries(POLYA[tip].map((k) => { const v = chislo(el(`${tip}-${k}`).value); if (Number.isNaN(v)) throw new Error(`${k === 'al' ? 'Угол' : VEL[k][0]}: впишите число, например 5 или 0,3.`); return [k, v]; })); el('out').innerHTML = VID[tip](d); } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const id of ['tip', 'uskor', 'kak', ...Object.entries(POLYA).flatMap(([t, P]) => P.map((k) => `${t}-${k}`))]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); if (t !== '-') el('tip').value = t; const tip = el('tip').value; for (const k of POLYA[tip]) el(`${tip}-${k}`).value = ''; el('kak').value = '0'; for (const s of q) { const [k, v] = s.split(':'); (k === 'kak' ? el(k) : el(`${tip}-${k}`)).value = v; } schitay(); if (t === '-') el(`${tip}-${POLYA[tip][0]}`).focus(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaT(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(risG({ sily: q.ris.T ? 'NPFT' : 'NPF', pod: q.ris }, M), 'Рисунок к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('trenie');
}
