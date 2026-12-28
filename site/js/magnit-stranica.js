// «Магнитное поле»: сила Ампера, сила Лоренца, поле провода, поток, энергия, направление силы, тренажёр.
import { html as razmetka } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { amper, CHAST, energiya, lorenc, NAPR, potok, provod, silaKuda, st, svgProvod, svgSila, zadachaMp } from './engine/magnit.js';

if (typeof document !== 'undefined' && document.getElementById('mp')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'magnitnoe-pole'; const html = (t) => razmetka(t).replace(/(^|[^\p{L}<\/])l(?!\p{L})/gu, '$1ℓ'); const el = (id) => document.getElementById(`mp-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const zn = (n) => (Math.abs(Number(Number(n).toPrecision(4)) - n) <= Math.abs(n) * 1e-9 ? '=' : '≈'); const otv = (k, n, e) => glav(`${k} ${zn(n)} ${st(n)} ${e}`);
  const chis = (id, n, nol) => { const q = vvod(el(id).value, nol); if (q === null) throw new Error(`${n}: впишите число больше нуля, например 0,5.`); return q; }; const nado = (id, n, nol) => { const q = chis(id, n, nol); if (q === undefined) throw new Error(`${n}: впишите число.`); return q; };
  const REZH = {
    a: () => { const r = amper({ F: chis('F', 'Сила'), B: chis('B', 'Индукция'), I: chis('I', 'Сила тока'), l: chis('l', 'Длина'), a: nado('ug', 'Угол', true) }); return otv(r.chto, r.n, r.e) + shagi(r.shagi); },
    l: () => { const [, q, m] = CHAST[Number(el('ch').value)]; const r = lorenc({ q, m, B: nado('B', 'Индукция'), v: nado('v', 'Скорость'), a: nado('ug', 'Угол', true) }); return otv('F', r.F, 'Н') + shagi(r.shagi); },
    p: () => { const r = provod({ I: nado('I', 'Сила тока'), r: nado('r', 'Расстояние') }); return otv('B', r.B, 'Тл') + svgProvod('k') + shagi(r.shagi); },
    f: () => { const r = potok({ B: nado('B', 'Индукция'), S: nado('S', 'Площадь'), a: nado('ug', 'Угол', true) }); return otv('Ф', r.F, 'Вб') + shagi(r.shagi); },
    w: () => { const r = energiya({ L: nado('ind', 'Индуктивность'), I: nado('I', 'Сила тока') }); return otv('W', r.W, 'Дж') + shagi(r.shagi); },
    k: () => { const [i, b, chto] = [el('di').value, el('db').value, el('chto').value]; const r = silaKuda({ i, b, chto }); return glav(r.f ? `Сила направлена ${NAPR[r.f][0]}` : 'Сила равна нулю') + svgSila({ b, i, f: r.f, chto }) + shagi(r.shagi); },
  };
  const VIDNO = { a: 'F B I l ug', l: 'ch B v ug', p: 'I r', f: 'B S ug', w: 'ind I', k: 'chto di db' }; const VSE = [...new Set(Object.values(VIDNO).join(' ').split(' '))];
  function schitay() { const v = el('tip').value; const V = VIDNO[v].split(' '); for (const k of VSE) el(`blok-${k}`).hidden = !V.includes(k); try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', (e) => { if (e.target === el('tip')) el('ug').value = el('tip').value === 'f' ? '0' : '90'; schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaMp(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('mp');
}
