// «Закон Ома»: участок цепи, соединения резисторов, полная цепь, сопротивление провода – решение, схема, тренажёр.
import { ch, OM, reshitOm, reshitS, risS, sEd, velichina, zadachaOm } from './engine/om.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('om')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'zakon-oma'; const el = (id) => document.getElementById(`om-${id}`);
  const svg = (r, alt) => `<svg class="rt-ris pa-ris" viewBox="-2 -3 64 65" role="img" aria-label="${alt}">${vSvg(risS(r[0], r[1], { sp: 4.6 }))}</svg>`; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const tabl = (R, shap) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t">${shap ? `<thead><tr>${shap.map((q) => `<th scope="col">${q}</th>`).join('')}</tr></thead>` : ''}<tbody>${R.map(([a, ...b]) => `<tr><th scope="row">${html(a)}</th>${b.map((q, i) => `<td>${i === b.length - 1 && !shap ? `<b>${html(q)}</b>` : html(q)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const chislo = (id, ed, imya) => { const v = velichina(el(id).value, ed); if (Number.isNaN(v)) throw new Error(`${imya}: впишите число, например 12 или 7,5${['А', 'Ом', 'В'].includes(ed) ? `, можно ${{ А: '50 мА', Ом: '2 кОм', В: '1,5 кВ' }[ed]}` : ''}.`); return v; };
  function soedinenie(vid) {
    const R = el('s-R').value.split(/[;\s]+/).filter(Boolean).map((q) => velichina(q, 'Ом')); const r = reshitS(vid, R, { U: chislo('s-U', 'В', 'Напряжение'), I: chislo('s-I', 'А', 'Сила тока') }); const est = r.U !== undefined && r.U !== null; const pokaz = R.length < 4 && (vid !== 's' || R.length === 3);
    const ris = pokaz ? svg([vid, { R: R.map((q) => `${ch(q)} Ом`), ...(est ? { U: `${ch(r.U)} В`, I: `${ch(r.I)} А`, ...(vid === 'p' ? { V: r.Uv.map((q) => `${ch(q)} В`) } : vid === 'l' ? { Iv: r.Iv.map((q) => `${ch(q)} А`) } : {}) } : {}) }], 'Схема соединения с размерами') : '';
    return `${ris}${tabl([['R', 'Общее сопротивление', sEd(r.ob, 'Ом')], ...(est ? [['I', 'Общий ток', sEd(r.I, 'А')], ['U', 'Общее напряжение', sEd(r.U, 'В')]] : [])])}${est ? tabl(R.map((q, i) => [`R${i + 1}`, `${ch(q)} Ом`, `${ch(r.Uv[i])} В`, `${ch(r.Iv[i])} А`, `${ch(r.Pv[i])} Вт`]), ['', 'R', 'U', 'I', 'P']) : '<p>Впишите ещё напряжение или общий ток – посчитаем каждый резистор.</p>'}${shagi(r.shagi)}`;
  }
  function schitay() {
    const tip = el('tip').value; const soed = 'pls'.includes(tip); for (const k of ['o', 's', 'e', 'r']) el(`b-${k}`).hidden = k !== (soed ? 's' : tip);
    try {
      if (soed) { el('out').innerHTML = soedinenie(tip); return; }
      const F = OM[tip]; const dano = Object.fromEntries(F.vvod.map((k) => [k, k === 'ro' ? (el('r-ro').value === '0' ? null : Number(el('r-ro').value)) : chislo(`${tip}-${k}`, F.V[k][2], F.V[k][0])])); const { K, nashli, shagi: S } = reshitOm(tip, dano); const v = (k) => (K[k] === undefined ? undefined : `${ch(K[k])} ${F.V[k][2]}`);
      const ris = tip === 'o' ? ['p', { R: [v('R')], I: v('I'), V: [v('U')] }] : tip === 'e' ? ['p', { R: [v('R') ?? 'R'], I: v('I') ?? '', U: K.E ? `ЭДС ${v('E')}` : 'ЭДС', r: K.r ? `r = ${v('r')}` : 'r' }] : null;
      const uzh = tip === 'r' && !dano.ro && K.ro ? (metall(K.ro) ?? '') : '';
      el('out').innerHTML = `${ris ? svg(ris, 'Схема цепи с найденными величинами') : ''}${tabl(nashli.map((k) => [F.V[k][1], F.V[k][0], sEd(K[k], F.V[k][2])]))}${uzh}${shagi(S)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  /** Какой металл ближе всего к найденному удельному сопротивлению. */
  const metall = (ro) => { const q = [...el('r-ro').options].filter((o) => o.value !== '0').map((o) => [Math.abs(Number(o.value) / ro - 1), o.textContent]).sort((a, b) => a[0] - b[0])[0]; return q[0] < 0.08 ? `<p>Похоже на материал «${html(q[1].split(',')[0])}».</p>` : null; };
  for (const id of ['tip', 's-R', 's-U', 's-I', ...['o', 'e', 'r'].flatMap((t) => OM[t].vvod.map((k) => `${t}-${k}`))]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); if (t !== '-') el('tip').value = t; const tip = el('tip').value; const pr = 'pls'.includes(tip) ? 's' : tip; const polya = pr === 's' ? ['R', 'U', 'I'] : OM[pr].vvod; for (const k of polya) el(`${pr}-${k}`).value = k === 'ro' ? '0' : ''; for (const s of q) { const [k, v] = s.split(':'); el(`${pr}-${k}`).value = v; } schitay(); if (t === '-') el(`${pr}-${polya[0]}`).focus(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaOm(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Схема к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('om');
}
