// Страницы «Площадь треугольника» и «Площадь трапеции»: способы, обратные задачи, тренажёр. Какая фигура – data-figura у #ploshchad.
import { bezEdinic, chislo, drob, esc, sravnit, tochno } from './engine/schet.js';
import { chertyozh, DRUGIE, OBRATNO, priblizhenno, TRAPECIYA, TREUGOLNIK } from './engine/ploshchad.js';
import { gotovo, schitaem, sluch, vybor, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id); const FIG = $('ploshchad').dataset.figura; const tri = FIG === 'treugolnik';
const shagi = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
const ed = () => $('pl-ed').value;
/** Поля по выбранному способу. pref – приставка id, S – способы, itog(ответ, способ) – строка с ответом. */
function raschet(pref, S, itog) {
  const chto = $(`${pref}-chto`); const polya = $(`${pref}-polya`); const o = $(`${pref}-otvet`);
  const postroit = () => { const s = S[chto.value]; polya.className = `sk-polya sk-p${s.polya.length}`; polya.innerHTML = s.polya.map(([n, v], i) => `<label>${n} <input id="${pref}-${i + 1}" type="text" maxlength="20" autocomplete="off" value="${v}"></label>`).join(''); };
  const schitat = () => {
    const s = S[chto.value]; const x = [...polya.querySelectorAll('input')].map((q) => chislo(q.value));
    if (x.some((q) => !q)) { o.innerHTML = '<p>Впишите все размеры числами, дробную часть – через запятую.</p>'; return; }
    const r = s.schet(...x); o.innerHTML = r.oshibka ? `<p>${esc(r.oshibka)}</p>` : `${itog(r, s)}<div class="${r.risunok ? 'sk-ryadom' : ''}">${r.risunok ? chertyozh(...r.risunok, esc) : ''}${shagi(r.shagi)}</div>`;
  };
  chto.addEventListener('change', () => { schitaem('ploshchad'); postroit(); schitat(); }); polya.addEventListener('input', () => { schitaem('ploshchad'); schitat(); }); postroit(); schitat(); return schitat;
}
const itogS = (id) => (r) => `<p class="sk-itogo"><span>S ${r.okrugleno ? '≈' : '='}</span> <b id="${id}">${r.slovom}${ed() ? ` ${ed()}²` : ''}</b>${r.okrugleno || r.tochnoe ? '' : ` <span>${priblizhenno(r)}${ed() ? ` ${ed()}²` : ''}</span>`}</p>`;
const pereschet = [raschet('pl', tri ? TREUGOLNIK : TRAPECIYA, itogS('pl-itog')), raschet('po', OBRATNO[FIG], (r, s) => `<p class="sk-itogo"><span>${s.chto}</span> <b id="po-itog">${r.slovom}${ed() ? ` ${ed()}` : ''}</b>${r.tochnoe ? '' : ` <span>${priblizhenno(r)}</span>`}</p>`), ...($('pd-chto') ? [raschet('pd', DRUGIE, itogS('pd-itog'))] : [])];
$('pl-ed').addEventListener('change', () => pereschet.forEach((f) => f()));

const d = (n) => drob(BigInt(n)); const rovno = (t, x) => { const q = chislo(bezEdinic(t)); return Boolean(q) && sravnit(q, x) === 0; };
const zad = (tekst, r, dop = true) => ({ vopros: `<p>${tekst}</p>${r.risunok && dop ? chertyozh(...r.risunok, esc) : ''}`, verno: (t) => rovno(t, r.k), otvet: tochno(r.k), razbor: shagi(r.shagi) });
const TROYKI = [[13, 14, 15], [3, 4, 5], [5, 5, 6], [5, 5, 8], [10, 13, 13], [7, 15, 20], [9, 10, 17], [8, 15, 17], [17, 25, 28], [10, 17, 21]];
zadachka($('pl-zadacha'), 'ploshchad', tri ? () => {
  const v = sluch(0, 5); const [a, h] = [sluch(3, 16), sluch(2, 12)];
  if (v === 0) return zad('Найдите площадь треугольника.', TREUGOLNIK.ah.schet(d(a), d(h)));
  if (v === 1) return zad('Найдите площадь прямоугольного треугольника.', TREUGOLNIK.kat.schet(d(h), d(a)));
  if (v === 2) { const t = vybor(TROYKI); return zad(`Стороны треугольника ${t.join(', ')}. Найдите площадь по формуле Герона.`, TREUGOLNIK.abc.schet(...t.map(d))); }
  if (v === 3) { const b = 2 * sluch(2, 8); return zad(`Две стороны треугольника ${a} и ${b}, угол между ними 30°. Найдите площадь.`, TREUGOLNIK.abu.schet(d(a), d(b), d(30)), false); }
  if (v === 4) return zad(`Площадь треугольника ${tochno(drob(BigInt(a * h), 2n))}, основание ${a}. Найдите высоту.`, OBRATNO.treugolnik.h.schet(drob(BigInt(a * h), 2n), d(a)));
  const T = [sluch(-4, 0), sluch(-3, 1), sluch(2, 6), sluch(-3, 1), sluch(-3, 5), sluch(3, 7)];
  // У A и B разные абсциссы. Только одно значение y₃ может дать прямую.
  let r = TREUGOLNIK.xy.schet(...T.map(d));
  if (r.oshibka) {
    T[5] = T[5] === 7 ? 3 : T[5] + 1;
    r = TREUGOLNIK.xy.schet(...T.map(d));
  }
  return zad(`Вершины треугольника: A(${T[0]}; ${T[1]}), B(${T[2]}; ${T[3]}), C(${T[4]}; ${T[5]}). Найдите площадь.`.replace(/-/g, '−'), r, false);
} : () => {
  const v = sluch(0, 4); const b = sluch(3, 9); const a = b + 2 * sluch(1, 5); const h = sluch(2, 10);
  if (v < 2) return zad('Найдите площадь трапеции.', TRAPECIYA.abh.schet(d(a), d(b), d(h)));
  if (v === 2) { const [x, c] = vybor([[3, 5], [5, 13], [6, 10], [8, 10], [4, 5]]); return zad(`Равнобедренная трапеция: основания ${b + 2 * x} и ${b}, боковая сторона ${c}. Найдите площадь.`, TRAPECIYA.rb.schet(d(b + 2 * x), d(b), d(c)), false); }
  if (v === 3) return zad(`Площадь трапеции ${((a + b) * h) / 2}, основания ${a} и ${b}. Найдите высоту.`, OBRATNO.trapeciya.h.schet(d(((a + b) * h) / 2), d(a), d(b)));
  return zad(`Средняя линия трапеции ${(a + b) / 2}, высота ${h}. Найдите площадь.`, TRAPECIYA.mh.schet(d((a + b) / 2), d(h)), false);
});
gotovo('ploshchad');
