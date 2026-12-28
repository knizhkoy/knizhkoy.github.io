// «Векторы»: вектор по двум точкам, действия с двумя векторами, угол, тренажёр. Пустая третья координата – задача на плоскости.
import { ch, chislo, CV, deystviya, konci, kor, ploskost, poTochkam, zadachaV } from './engine/vektory.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

/** →{AB} → буквы со стрелкой сверху. */
const vh = (s) => html(s).replace(/→\{([^}]+)\}/g, '<span class="vk">$1</span>').replace(/\|(<span class="vk">[^<]+<\/span>)\|/g, '<span class="vm">|$1|</span>');

if (typeof document !== 'undefined' && document.getElementById('vektory')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'vektory'; const el = (id) => document.getElementById(`ve-${id}`);
  const svg = (o, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 104 80" role="img" aria-label="${alt}">${vSvg(ploskost({ x0: 2, y0: 2, size: 5, ...o }))}</svg>`; const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${vh(q)}</li>`).join('')}</ol>`; const oshibka = (e) => `<p>${vh(e.message)}</p>`;
  const vzyat = (id) => { const v = chislo(el(id).value); if (Number.isNaN(v)) throw new Error('Впишите числа, например 3, −2 или 1,5.'); return v; };
  /** Координаты из трёх полей; пустая z у обоих – плоскость. */
  const dva = (p, q) => { const [a, b] = [p, q].map((n) => ['x', 'y', 'z'].map((k) => vzyat(n + k))); if ([a[0], a[1], b[0], b[1]].some((v) => v === null)) throw new Error('Впишите координаты x и y. Поле z нужно только для пространства.'); const d3 = a[2] !== null || b[2] !== null; return [a, b].map((v) => (d3 ? [v[0], v[1], v[2] ?? 0] : v.slice(0, 2))); };
  const na = (ids, f) => { for (const k of ids) el(k).addEventListener('input', () => { schitaem(IGRA); f(); }); }; const primery = (id, polya, f) => el(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); b.dataset.t.split(';').forEach((v, i) => { el(polya[i]).value = v; }); f(); });
  // Вектор по двум точкам
  const T1 = ['Ax', 'Ay', 'Az', 'Bx', 'By', 'Bz'];
  function tochki() { try { const [a, b] = dva('A', 'B'); const r = poTochkam(a, b); el('ab').innerHTML = `${a.length === 2 ? svg({ vekt: [{ iz: a, v: r.v }], tochki: konci(a, r.v) }, 'Вектор AB на координатной плоскости') : ''}<p class="sk-itogo"><b>${vh(`→{AB} = ${kor(r.v)}, длина ${ch(r.dlina)}`)}</b></p>${shagi(r.shagi)}`; } catch (e) { el('ab').innerHTML = oshibka(e); } }
  na(T1, tochki); primery('ab-pr', T1, tochki);
  // Действия с двумя векторами
  const T2 = ['ax', 'ay', 'az', 'bx', 'by', 'bz', 'm', 'n']; const RIS = { s: ['→{a} + →{b}', 'сумма'], r: ['→{a} − →{b}', 'разность'], u: ['', 'угол между векторами'] };
  function schitay() {
    try {
      const [a, b] = dva('a', 'b'); const [m, n] = [vzyat('m') ?? 1, vzyat('n') ?? 1]; const r = deystviya(a, b, m, n); const z = a[0] * b[1] - a[1] * b[0] > 0 ? -1 : 1; const v = el('ris').value; const O = [0, 0]; const va = { iz: O, v: a, n: 'a', sdv: z };
      const V = { s: [va, { iz: a, v: b, n: 'b', c: CV.b, sdv: z }, { iz: O, v: r.summa, n: 'c', c: CV.c, sdv: -z }], r: [va, { iz: O, v: b, n: 'b', c: CV.b, sdv: -z }, { iz: b, v: r.raznost, n: 'c', c: CV.c, sdv: -z }], u: [va, { iz: O, v: b, n: 'b', c: CV.b, sdv: -z }] }[v];
      const T = [['→{a} + →{b}', kor(r.summa)], ['→{a} − →{b}', kor(r.raznost)], ['|→{a}|', ch(r.la)], ['|→{b}|', ch(r.lb)], ['→{a} · →{b}', ch(r.skal)], ['угол', r.ugol === null ? 'не определён' : `${ch(r.ugol)}°`], ...(r.krest ? [['→{a} × →{b}', kor(r.krest)]] : [])];
      el('out').innerHTML = `${a.length === 2 ? `${svg({ vekt: V }, `Векторы a и b, ${RIS[v][1]}`)}${RIS[v][0] ? `<p>${vh(`→{c} = ${RIS[v][0]} = ${kor(v === 's' ? r.summa : r.raznost)}`)}</p>` : ''}` : ''}<table class="sheets pa-t"><tbody>${T.map(([k, q]) => `<tr><th scope="row">${vh(k)}</th><td><b>${q}</b></td></tr>`).join('')}</tbody></table>${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = oshibka(e); }
  }
  na(T2, schitay); el('ris').addEventListener('change', schitay); primery('ab2-pr', T2, schitay);
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaV(el('uroven').value); return { vopros: `<p>${vh(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: vh(q.otvet), razbor: shagi(q.razbor) }; }, 'число или координаты через ;');
  el('uroven').addEventListener('change', () => novaya());
  tochki(); schitay(); gotovo('vektory');
}
