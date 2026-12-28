// «Параллельные прямые»: восемь углов, признаки, углы с x, условия о паре углов, уравнения; чертёж, тренажёр.
import { cherez, chislo, dvePryamye, figL, priznak, risunokL, sIksom, uslovie, vosem, zadachaL } from './engine/parallel.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('prl')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'parallelnye-pryamye'; const el = (id) => document.getElementById(`prl-${id}`);
  const svg = (f, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 56" role="img" aria-label="${alt}">${vSvg(risunokL(f, { x: 10, y: 5, size: 5 }))}</svg>`; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`; const v = (id) => el(id).value; const g = (n) => `${String(Math.round(n * 100) / 100).replace('.', ',')}°`; const vse = (U) => Object.fromEntries(Object.entries(U).map(([k, n]) => [k, g(n)])); const PAR = 'Параллельные прямые a и b и секущая c';
  const usl = (chto, nach) => () => { const r = uslovie(chto, v('v')); return glav(`${nach} ${g(r.a)} и ${g(r.b)}`) + svg(figL(r.phi, chto === 'summa' ? { 3: g(r.a), 5: g(r.a), 4: g(r.b), 6: g(r.b) } : r.phi === r.a ? { 5: g(r.a), 4: g(r.b) } : { 5: g(r.b), 4: g(r.a) }), PAR) + shagi(r.shagi); };
  const VID = {
    u: () => { const r = vosem(v('i'), chislo(v('g'))); return glav(`Четыре угла по ${g(r.U[1])}, четыре по ${g(r.U[2])}`) + svg(figL(r.phi, vse(r.U)), `${PAR}, восемь углов`) + shagi(r.shagi); },
    p: () => { const [i, j] = [v('i'), v('j')]; const [a, b] = [chislo(v('gi')), chislo(v('gj'))]; const r = priznak({ i, gi: a, j, gj: b }); return glav(r.par ? 'a ∥ b, прямые параллельны' : 'Прямые a и b не параллельны') + svg(figL(r.phi, { [i]: g(a), [j]: g(b) }, { phi2: r.phi2, nomera: true }), 'Прямые a и b и секущая c') + shagi(r.shagi); },
    x: () => { const [i, j] = [v('i'), v('j')]; const r = sIksom({ i, vi: v('vi'), j, vj: v('vj') }); return glav(r.shagi[3]) + svg(figL(r.phi, { [i]: g(r.a), [j]: g(r.b) }, { nomera: true }), PAR) + shagi(r.shagi); },
    s: usl('summa', 'Углы'), r: usl('raznost', 'Углы'), o: usl('otn', 'Углы'), z: usl('raz', 'Углы'),
    y: () => { const r = dvePryamye(v('t1'), v('t2')); return glav(r.itog) + shagi(r.shagi); },
    t: () => { const r = cherez(v('t1'), v('tk')); return glav(r.ur) + shagi(r.shagi); },
  };
  const POLYA = { u: 'i g', p: 'i gi j gj', x: 'i vi j vj', s: 'v', r: 'v', o: 'v', z: 'v', y: 't1 t2', t: 't1 tk' }; const VSE = [...new Set(Object.values(POLYA).join(' ').split(' '))];
  function schitay() { const t = v('tip'); const nado = POLYA[t].split(' '); for (const k of VSE) el(k).closest('label').hidden = !nado.includes(k); el('nomera').hidden = !nado.includes('i'); try { el('out').innerHTML = VID[t](); } catch (x) { el('out').innerHTML = `<p>${html(x.message)}</p>`; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of VSE) if (el(k).tagName === 'INPUT') el(k).value = ''; for (const q of b.dataset.t.split('|')) { const n = q.indexOf('='); el(q.slice(0, n)).value = q.slice(n + 1); } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaL(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('prl');
}
