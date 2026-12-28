// «Механическая работа»: калькулятор работы, мощности, подъёма груза и КПД, тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { kpd, moshchnost, okr, podem, rabota, svgSila, tyaga, zadachaMr } from './engine/mehrabota.js';

if (typeof document !== 'undefined' && document.getElementById('mr')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'mehanicheskaya-rabota'; const el = (id) => document.getElementById(`mr-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { f: 'Сила', s: 'Путь', a: 'Работа', u: 'Угол', ma: 'Работа', mt: 'Время', mn: 'Мощность', vn: 'Мощность', vf: 'Сила тяги', vv: 'Скорость', hm: 'Масса', hh: 'Высота', hg: 'g', ht: 'Время', hz: 'Затраченная работа', kp: 'Полезная работа', kz: 'Затраченная работа', kk: 'КПД' };
  const chis = (id, nol) => { const q = vvod(el(id).value, nol); if (q === null) throw new Error(`${IM[id]}: впишите число больше нуля, например 2,5.`); return q; }; const par = (id) => { const q = chis(id); return q === undefined ? undefined : [q, el(`${id}-e`).value]; };
  const REZH = {
    r: () => { const a = chis('u', true) ?? 0; const r = rabota({ F: par('f'), s: par('s'), A: par('a'), a }); return glav({ A: `A = ${okr(r.A)} Дж`, F: `F = ${okr(r.F)} Н`, s: `s = ${okr(r.s)} м` }[r.chto]) + (a ? svgSila(a) : '') + shagi(r.shagi); },
    m: () => { const r = moshchnost({ A: par('ma'), t: par('mt'), N: par('mn') }); return glav({ N: `N = ${okr(r.N)} Вт`, A: `A = ${okr(r.A)} Дж`, t: `t = ${okr(r.t)} с` }[r.chto]) + shagi(r.shagi); },
    v: () => { const r = tyaga({ N: par('vn'), F: par('vf'), v: par('vv') }); return glav({ N: `N = ${okr(r.N)} Вт`, F: `F = ${okr(r.F)} Н`, v: `v = ${okr(r.v)} м/с` }[r.chto]) + shagi(r.shagi); },
    h: () => { const r = podem({ m: par('hm'), h: par('hh'), g: chis('hg') ?? 10, t: par('ht'), Az: par('hz') }); return glav(`A = ${okr(r.A)} Дж${r.N === null ? '' : `, N = ${okr(r.N)} Вт`}${r.kpd === null ? '' : `, η = ${okr(r.kpd)} %`}`) + shagi(r.shagi); },
    k: () => { const r = kpd({ Ap: par('kp'), Az: par('kz'), k: chis('kk') }); return glav({ k: `η = ${okr(r.k)} %`, Ap: `A_{п} = ${okr(r.Ap)} Дж`, Az: `A_{з} = ${okr(r.Az)} Дж` }[r.chto]) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaMr(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('mr');
}
