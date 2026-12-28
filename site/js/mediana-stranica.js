// «Медиана треугольника»: по сторонам, углу, медианам, координатам; прямоугольный треугольник, точка O, чертёж, тренажёр.
import { ch, chislo, figM, figP, poMedianam, poStoronam, poTochkam, poUglu, pryam, risunokM, tochka, tretya, vpisat, zadachaM } from './engine/mediana.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('mdn')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'mediana-treugolnika'; const el = (id) => document.getElementById(`mdn-${id}`);
  const svg = (f, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunokM(f, { x: 13, y: 11, size: 5 }))}</svg>`; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`; const p = (a) => a.map((q) => `<p>${html(q)}</p>`).join('');
  const n = (id, imya) => { const v = chislo(el(id).value); if (Number.isNaN(v)) throw new Error(`${imya}: впишите число, например 12, 7,5 или 5√3.`); return v; }; const STOR = { a: 'Сторона BC', b: 'Сторона AC', c: 'Сторона AB' }; const s3 = (K) => Object.fromEntries(K.map((k) => [k, n(k, STOR[k])])); const pod = (r, e = {}) => ({ AB: ch(r.c), AC: ch(r.b), ...e }); const raven = (v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? '=' : '≈');
  const VID = {
    s: () => { const r = poStoronam(s3(['a', 'b', 'c'])); return glav(`AM ${raven(r.ma)} ${ch(r.ma)},  BN ${raven(r.mb)} ${ch(r.mb)},  CK ${raven(r.mc)} ${ch(r.mc)}`) + svg(figM([r.a, r.b, r.c], { iz: 'ABC' }), 'Треугольник ABC с тремя медианами') + p(r.dop) + shagi(r.shagi); },
    u: () => { const r = poUglu({ ...s3(['b', 'c']), A: n('A', 'Угол A') }); return glav(`AM ${raven(r.m)} ${ch(r.m)}`) + svg(figM([r.a, r.b, r.c], { pod: pod(r) }), 'Треугольник ABC с медианой AM') + shagi(r.shagi); },
    p: () => { const r = pryam(s3(['a', 'b'])); return glav(`Медиана к гипотенузе ${raven(r.m)} ${ch(r.m)}`) + svg(figP(r.a, r.b, { BC: ch(r.a), AC: ch(r.b), CK: ch(r.m) }), 'Прямоугольный треугольник ABC с медианой CK') + shagi(r.shagi); },
    o: () => { const r = tochka({ m: n('m', 'Медиана AM'), x: n('x', 'Отрезок AO'), y: n('y', 'Отрезок OM') }); return glav(`AM ${raven(r.m)} ${ch(r.m)},  AO ${raven(r.x)} ${ch(r.x)},  OM ${raven(r.y)} ${ch(r.y)}`) + svg(figM([13, 12, 10], { iz: 'ABC', sh: [], pod: { AO: ch(r.x), OM: ch(r.y) } }), 'Три медианы пересекаются в точке O') + shagi(r.shagi); },
    t: () => { const r = tretya({ ...s3(['b', 'c']), m: n('m', 'Медиана AM') }); return glav(`BC ${raven(r.a)} ${ch(r.a)}`) + svg(figM([r.a, r.b, r.c], { pod: pod(r, { AM: ch(r.m) }) }), 'Треугольник ABC с медианой AM') + shagi(r.shagi); },
    m: () => { const r = poMedianam({ ma: n('ma', 'Медиана AM'), mb: n('mb', 'Медиана BN'), mc: n('mc', 'Медиана CK') }); return glav(`BC ${raven(r.a)} ${ch(r.a)},  AC ${raven(r.b)} ${ch(r.b)},  AB ${raven(r.c)} ${ch(r.c)}`) + svg(figM([r.a, r.b, r.c], { iz: 'ABC' }), 'Треугольник ABC с тремя медианами') + shagi(r.shagi); },
    k: () => { const r = poTochkam({ A: el('kA').value, B: el('kB').value, C: el('kC').value }); const m = ([x, y]) => [x, -y]; const T = vpisat({ A: m(r.A), B: m(r.B), C: m(r.C), M: m(r.M) }); const z = (q) => { const c = [35, 20]; const d = [T[q][0] - c[0], T[q][1] - c[1]]; const l = Math.hypot(...d) || 1; return d.map((w) => w / l); }; const f = { t: T, otr: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['A', 'M']], du: [], pr: [], sh: [['B', 'M', 1], ['M', 'C', 1]], fon: [['A', 'B', 'C', '#fff3c9']], bukvy: { M: z('M') }, bezBukv: [], pod: [] }; return glav(`AM ${raven(r.m)} ${ch(r.m)}`) + svg(f, 'Треугольник по координатам вершин с медианой AM') + shagi(r.shagi); },
  };
  const POLYA = { s: 'a b c', u: 'b c A', p: 'a b', o: 'm x y', t: 'b c m', m: 'ma mb mc', k: 'kA kB kC' }; const VSE = [...new Set(Object.values(POLYA).join(' ').split(' '))];
  function schitay() { const t = el('tip').value; const nado = POLYA[t].split(' '); for (const k of VSE) el(k).closest('label').hidden = !nado.includes(k); try { el('out').innerHTML = VID[t](); } catch (x) { el('out').innerHTML = `<p>${html(x.message)}</p>`; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of VSE) el(k).value = ''; for (const q of b.dataset.t.split('|')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaM(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('mdn');
}
