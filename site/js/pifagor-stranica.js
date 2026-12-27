// Страница «Теорема Пифагора»: третья сторона, вид треугольника по трём сторонам, тренажёр.
import { chislo, chislom, drob, esc, okrugl, plus, ravno, tochno, umn } from './engine/schet.js';
import { chertyozh, storona, troyki, vidTreugolnika } from './engine/pifagor.js';
import { gotovo, schitaem, sluch, vybor, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id); const shagi = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
const chut = (x, n) => x ? ravno(x) : `≈ ${okrugl(n, 2, true)}`;
const PODPISI = { c: ['Катет a', 'Катет b'], a: ['Гипотенуза c', 'Катет b'] };
function schitat() {
  const chto = $('pf-chto').value; [$('pf-n1').textContent, $('pf-n2').textContent] = PODPISI[chto]; const [x, y] = [chislo($('pf-1').value), chislo($('pf-2').value)]; const o = $('pf-otvet');
  if (!x || !y) { o.innerHTML = '<p>Впишите две стороны числами, дробную часть – через запятую.</p>'; return; }
  const r = storona(chto, x, y); if (r.oshibka) { o.innerHTML = `<p>${r.oshibka}</p>`; return; }
  const s = r.slovom; const podpisi = chto === 'c' ? { a: tochno(x), b: tochno(y), c: s } : { a: s, b: tochno(y), c: tochno(x) }; const [ka, kb] = chto === 'c' ? [chislom(x), chislom(y)] : [r.chislo, chislom(y)];
  const katet = chto === 'c' ? x : r.drob;
  const S = katet && umn(umn(katet, y), [1n, 2n]);
  const P = r.drob && plus(plus(x, y), r.drob);
  o.innerHTML = `<p class="sk-itogo"><span>${chto === 'c' ? 'Гипотенуза c' : 'Катет a'} =</span> <b id="pf-itog">${s}</b>${r.tochnoe ? '' : ` <span>≈ ${okrugl(r.chislo, 3, true)}</span>`}</p><div class="sk-ryadom">${chertyozh(ka, kb, podpisi, esc)}${shagi(r.shagi)}</div><p>Площадь такого треугольника: a · b : 2 ${chut(S, (ka * kb) / 2)}. Периметр ${chut(P, ka + kb + (chto === 'c' ? r.chislo : chislom(x)))}.</p>`;
}
function proverit() {
  const t = ['pp-1', 'pp-2', 'pp-3'].map((i) => chislo($(i).value)); const o = $('pp-otvet'); if (t.some((x) => !x)) { o.innerHTML = '<p>Впишите три стороны.</p>'; return; }
  const r = vidTreugolnika(t); o.innerHTML = r.oshibka ? `<p>${r.oshibka}</p>` : `<p class="sk-itogo"><b id="pp-itog">${r.vid}</b></p><p>${r.zapis}. ${r.pryamougolnyy ? 'Равенство верное – значит, угол напротив большей стороны прямой.' : `Сумма квадратов ${r.znak} квадрата большей стороны, поэтому угол напротив неё ${r.vid === 'остроугольный' ? 'острый' : 'тупой'}.`}</p>`;
}
for (const id of ['pf-chto', 'pf-1', 'pf-2']) $(id).addEventListener('input', () => { schitaem('pifagor'); schitat(); });
for (const id of ['pp-1', 'pp-2', 'pp-3']) $(id).addEventListener('input', () => { schitaem('pifagor'); proverit(); });

const T = troyki(60); const d = (n) => drob(BigInt(n));
zadachka($('pf-zadacha'), 'pifagor', () => {
  const [a, b, c] = vybor(T); const vid = sluch(0, 4); const naiti = vid % 2 ? 'a' : 'c'; const r = naiti === 'c' ? storona('c', d(a), d(b)) : storona('a', d(c), d(b)); const otv = naiti === 'c' ? c : a;
  const tekst = vid === 4 ? `Стороны прямоугольника ${a} см и ${b} см. Найдите его диагональ.` : vid === 3 ? `Лестница длиной ${c} дм стоит у стены, её низ в ${b} дм от стены. На какой высоте верх лестницы? Ответ – в дециметрах.` : naiti === 'c' ? 'Найдите гипотенузу.' : 'Найдите катет.';
  return { vopros: `<p>${tekst}</p>${vid < 3 ? chertyozh(a, b, naiti === 'c' ? { a, b, c: '?' } : { a: '?', b, c }) : ''}`, verno: (t) => { const q = chislo(t.trim().replace(vid === 4 ? /\s*см\.?$/i : vid === 3 ? /\s*дм\.?$/i : /\.$/, '')); return Boolean(q) && q[0] === BigInt(otv) && q[1] === 1n; }, otvet: String(otv), razbor: shagi(r.shagi) };
});
schitat(); proverit(); gotovo('pifagor');
