// «Высота треугольника»: по сторонам, площади, углу, координатам; прямоугольный, равнобедренный, равносторонний; чертёж, тренажёр.
import { ch, chislo, dve, figP, figV, poPloshchadi, poStoronam, poTochkam, poUglu, pryam, ravnob, ravnost, risunokV, zadachaV } from './engine/vysota.js';
import { vpisat } from './engine/mediana.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('vst')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'vysota-treugolnika'; const el = (id) => document.getElementById(`vst-${id}`);
  const svg = (f, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunokV(f, { x: 13, y: 11, size: 5 }))}</svg>`; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`; const p = (a) => a.map((q) => `<p>${html(q)}</p>`).join(''); const z = (v) => `${Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? '=' : '≈'} ${ch(v)}`;
  const IM = { a: 'Сторона BC', b: 'Сторона AC', c: 'Сторона AB', B: 'Угол B', S: 'Площадь', h: 'Высота AH', hb: 'Высота BE', x: 'Отрезок AH', y: 'Отрезок HB', ka: 'Катет BC', kb: 'Катет AC', bok: 'Боковая сторона', osn: 'Основание', st: 'Сторона' }; const n = (id) => { const v = chislo(el(id).value); if (Number.isNaN(v)) throw new Error(`${IM[id]}: впишите число, например 12, 7,5 или 5√3.`); return v; }; const TR = [13, 12, 10];
  const VID = {
    s: () => { const r = poStoronam({ a: n('a'), b: n('b'), c: n('c') }); return glav(`AH ${z(r.ha)},  BE ${z(r.hb)},  CF ${z(r.hc)}`) + svg(figV([r.a, r.b, r.c], { iz: 'ABC' }), 'Треугольник ABC с тремя высотами') + p(r.dop) + shagi(r.shagi); },
    g: () => { const r = poPloshchadi({ S: n('S'), a: n('a'), h: n('h') }); return glav(`${r.chto} ${z(r[{ S: 'S', AH: 'h', BC: 'a' }[r.chto]])}`) + svg(figV(TR, { pod: { AH: ch(r.h) } }), 'Треугольник ABC с высотой AH') + shagi(r.shagi); },
    p: () => { const r = pryam({ a: n('ka'), b: n('kb') }); return glav(`CH ${z(r.h)}`) + svg(figP(r.a, r.b, { BC: ch(r.a), AC: ch(r.b) }, { med: false, vys: true }), 'Прямоугольный треугольник с высотой CH') + shagi(r.shagi); },
    q: () => { const r = pryam({ x: n('x'), y: n('y') }); return glav(`CH ${z(r.h)}`) + svg(figP(r.a, r.b, { AH: ch(r.x), HB: ch(r.y) }, { med: false, vys: true }), 'Высота CH делит гипотенузу на два отрезка') + shagi(r.shagi); },
    r: () => { const r = ravnob({ b: n('bok'), a: n('osn') }); return glav(`Высота к основанию ${z(r.h)}`) + svg(figV([r.a, r.b, r.b], { sh: [['A', 'B', 1], ['A', 'C', 1]], pod: { AH: ch(r.h) } }), 'Равнобедренный треугольник с высотой к основанию') + shagi(r.shagi); },
    v: () => { const r = ravnost({ a: n('st'), h: n('h') }); return glav(`Сторона ${z(r.a)}, высота ${z(r.h)}`) + svg(figV([1, 1, 1], { sh: [['A', 'B', 1], ['A', 'C', 1]], pod: { B: '60°', C: '60°' } }), 'Равносторонний треугольник с высотой') + shagi(r.shagi); },
    u: () => { const r = poUglu({ c: n('c'), B: n('B') }); const C = 180 - r.B > 70 ? 50 : (180 - r.B) / 2; const s = (g) => Math.sin((g * Math.PI) / 180); return glav(`AH ${z(r.h)}`) + svg(figV([s(180 - r.B - C), s(r.B), s(C)], { pod: { AB: ch(r.c), ...(r.B < 50 ? { B: `${ch(r.B)}°` } : {}) } }), 'Треугольник ABC с высотой AH') + shagi(r.shagi); },
    d: () => { const r = dve({ a: n('a'), ha: n('h'), b: n('b'), hb: n('hb') }); return glav(`${r.chto} ${z(r.z)}`) + svg(figV(TR, { iz: 'AB', tochka: false }), 'Треугольник ABC с высотами AH и BE') + shagi(r.shagi); },
    k: () => { const r = poTochkam({ A: el('kA').value, B: el('kB').value, C: el('kC').value }); const m = ([x, y]) => [x, -y]; const T = vpisat({ A: m(r.A), B: m(r.B), C: m(r.C), H: m(r.H) }); const o = [T.H[0] - T.A[0], T.H[1] - T.A[1]]; const l = Math.hypot(...o) || 1; const f = { t: T, otr: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['A', 'H'], ['H', 'B']], du: [], pr: [], sh: [], fon: [['A', 'B', 'C', '#fff3c9']], bukvy: { H: o.map((q) => q / l) }, bezBukv: [], pod: [] }; return glav(`AH ${z(r.h)}`) + svg(f, 'Треугольник по координатам вершин с высотой AH') + shagi(r.shagi); },
  };
  const POLYA = { s: 'a b c', g: 'S a h', p: 'ka kb', q: 'x y', r: 'bok osn', v: 'st h', u: 'c B', d: 'a h b hb', k: 'kA kB kC' }; const VSE = [...new Set(Object.values(POLYA).join(' ').split(' '))];
  function schitay() { const t = el('tip').value; const nado = POLYA[t].split(' '); for (const k of VSE) el(k).closest('label').hidden = !nado.includes(k); try { el('out').innerHTML = VID[t](); } catch (x) { el('out').innerHTML = `<p>${html(x.message)}</p>`; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of VSE) el(k).value = ''; for (const q of b.dataset.t.split('|')) { const [id, w] = q.split('='); el(id).value = w; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaV(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('vst');
}
