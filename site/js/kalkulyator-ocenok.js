// Страница «Калькулятор оценок»: средний балл, что получить дальше, отметка за тест, годовая и аттестат. Всё считается сразу, без кнопки «Решить».
import { razobrat, vStroku, sredniy, zapis, vyhodit, skolkoNado, zapas, ispravit, reshenie, SHKALY, otmetka, shkala, porogiVerny, shtuk, NAZV, porogSlovom, forma } from './engine/ocenki.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const kletka = (o, v = 1) => `<span class="oc-o oc-${o}">${o}${v > 1 ? `<sup>${v}</sup>` : ''}</span>`;
/** Если округлённый балл дотянул до порога, а настоящий нет, показываем три знака. */
const ballSlovom = (t, porog) => { const p = porog / 100; const dr = t.ball % 1; return dr < p && Math.round((t.ball + 1e-9) * 100) / 100 % 1 >= p - 1e-9 ? zapis(t.ball, 3) : zapis(t.ball); };
let igral = false; const schet = () => { if (!igral) { igral = true; goal('play', { igra: 'ocenki' }); } };

/* ---------- средний балл ---------- */
const vvod = $('oc-vvod'), ves = $('oc-ves'), porog = $('oc-porog');
function dalshe(t, p, v) {
  const s = v > 1 ? ` с весом ${v}` : ''; const stroki = [];
  for (const cel of [5, 4, 3]) {
    if (skolkoNado(t, cel, cel, p, v) === 0) {
      const mozhno = [4, 3, 2].filter((o) => o < cel).map((o) => [o, zapas(t, cel, o, p, v)]);
      const vyderzhit = mozhno.filter(([, n]) => n > 0 && n !== Infinity).map(([o, n]) => shtuk(n, o, true));
      stroki.push([cel, `<b>Уже выходит.</b> ${vyderzhit.length ? `Останется, даже если получить ${vyderzhit.join(' или ')}${s}.` : `Но держится на волоске: одна ${NAZV[cel - 1]}${s} – и будет ниже.`}`]);
      if (cel < 5) break;
      continue;
    }
    const kak = [5, 4].filter((o) => o >= cel).map((o) => [o, skolkoNado(t, cel, o, p, v)]).filter(([, n]) => n);
    stroki.push([cel, kak.length ? `Нужно подряд: <b>${kak.map(([o, n]) => shtuk(n, o, true)).join('</b> или <b>')}</b>${s}.${kak[0][1] > 12 ? ' Быстрее исправить плохие оценки.' : ''}` : 'Новыми оценками не добрать, исправляйте старые.']);
  }
  return `<table class="sheets oc-celi"><tbody>${stroki.map(([c, x]) => `<tr><th scope="row">Чтобы вышла ${kletka(c)}</th><td>${x}</td></tr>`).join('')}</tbody></table>`;
}
function schitat() {
  const { spisok, nepon } = razobrat(vvod.value); const p = +porog.value, v = +ves.value;
  const net = nepon.length ? `<p class="hint">Не понял: ${esc(nepon.slice(0, 5).join(', '))}. Оценки бывают от 1 до 5, вес пишется в скобках: 4(2).</p>` : '';
  if (!spisok.length) { $('oc-otvet').innerHTML = `${net}<p>Нажимайте на цифры или впишите оценки, и средний балл появится здесь.</p>`; $('oc-dalshe').innerHTML = ''; return; }
  const t = sredniy(spisok), o = vyhodit(t, p); const isp = ispravit(spisok).slice(0, 3); const s_vesom = spisok.some((q) => q.v > 1);
  $('oc-otvet').innerHTML = `${net}<p class="oc-ball"><b id="oc-ball">${ballSlovom(t, p)}</b> <span>выходит ${kletka(o)}</span></p>
    <p class="oc-ryad">${spisok.map((q, i) => `<button type="button" class="oc-o oc-${q.o}" data-ubrat="${i}" aria-label="Убрать оценку ${q.o}${q.v > 1 ? ` с весом ${q.v}` : ''}">${q.o}${q.v > 1 ? `<sup>${q.v}</sup>` : ''}</button>`).join('')}</p>
    <p class="hint">${spisok.length} ${forma(spisok.length, ['оценка', 'оценки', 'оценок'])}${s_vesom ? `, общий вес ${t.ves}` : ''}. Нажмите на оценку, чтобы убрать её.</p>
    <details><summary>Как посчитали</summary>${reshenie(spisok).map((q, i) => `<p>${i + 1}) ${q}</p>`).join('')}<p>Пятёрка начинается с ${porogSlovom(5, p)}, четвёрка – с ${porogSlovom(4, p)}, тройка – с ${porogSlovom(3, p)}.</p></details>`;
  $('oc-dalshe').innerHTML = `<h3>Что получить дальше</h3>${dalshe(t, p, v)}${isp.length ? `<h3>Если исправить одну оценку</h3><ul class="oc-isp">${isp.map((q) => `<li>${kletka(q.o, q.v)} на ${kletka(q.na, q.v)} – будет <b>${ballSlovom(q, p)}</b>, выйдет ${kletka(vyhodit(q, p))}</li>`).join('')}</ul>` : ''}`;
}
const pishem = (spisok) => { vvod.value = vStroku(spisok); schet(); schitat(); };
$('oc-knopki').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const { spisok } = razobrat(vvod.value);
  if (b.dataset.o) pishem([...spisok, { o: +b.dataset.o, v: +ves.value }]);
  else if (b.dataset.chto === 'nazad') pishem(spisok.slice(0, -1));
  else pishem([]);
});
$('oc-otvet').addEventListener('click', (e) => { const b = e.target.closest('[data-ubrat]'); if (b) pishem(razobrat(vvod.value).spisok.filter((_, i) => i !== +b.dataset.ubrat)); });
vvod.addEventListener('input', () => { schet(); schitat(); }); ves.addEventListener('change', schitat); porog.addEventListener('change', schitat);

/* ---------- отметка за тест ---------- */
const T = { n: $('ot-n'), k: $('ot-k'), sh: $('ot-shkala'), svoi: $('ot-svoi'), p: [$('ot-p5'), $('ot-p4'), $('ot-p3')] };
function test() {
  const n = +T.n.value, k = T.k.value.trim() === '' ? null : +T.k.value; const svoya = T.sh.value === 'svoya'; T.svoi.hidden = !svoya;
  const porogi = svoya ? T.p.map((x) => +x.value) : SHKALY[T.sh.value]; const o = $('ot-otvet');
  if (!Number.isInteger(n) || n < 1 || n > 500) { o.innerHTML = '<p>Впишите, сколько всего вопросов: от 1 до 500.</p>'; return; }
  if (!porogiVerny(porogi)) { o.innerHTML = '<p>Проценты должны убывать: для пятёрки больше, чем для четвёрки, а для тройки меньше всего.</p>'; return; }
  let itog = '';
  if (k !== null) itog = Number.isInteger(k) && k >= 0 && k <= n ? `<p class="oc-ball"><b>${zapis((k * 100) / n, 1)} %</b> <span>отметка ${kletka(otmetka(k, n, porogi))}</span></p>` : `<p>Верных ответов может быть от 0 до ${n}.</p>`;
  o.innerHTML = `${itog}<table class="sheets oc-shkala"><thead><tr><th>Отметка</th><th>Верных ответов из ${n}</th></tr></thead><tbody>${shkala(n, porogi).map(([m, a, b]) => `<tr><td>${kletka(m)}</td><td>${a === null ? 'не бывает' : a === b ? a : `${a}–${b}`}</td></tr>`).join('')}</tbody></table>`;
}
for (const x of [T.n, T.k, T.sh, ...T.p]) x.addEventListener('input', () => { schet(); test(); });

/* ---------- годовая и аттестат ---------- */
const VIDY = {
  chetverti: [['1 четверть', '2 четверть', '3 четверть', '4 четверть'], 'Годовая оценка'],
  trimestry: [['1 триместр', '2 триместр', '3 триместр'], 'Годовая оценка'],
  polugodiya: [['1 полугодие', '2 полугодие'], 'Годовая оценка'],
  devyat: [['Годовая за 9 класс', 'Экзамен'], 'Оценка в аттестат'],
  odinnadcat: [['10 класс, 1 полугодие', '10 класс, 2 полугодие', '10 класс, год', '11 класс, 1 полугодие', '11 класс, 2 полугодие', '11 класс, год'], 'Оценка в аттестат'],
};
function god(zanovo) {
  const [polya, nazv] = VIDY[$('og-vid').value];
  if (zanovo) $('og-polya').innerHTML = polya.map((n) => `<label>${n} <select>${['–', 5, 4, 3, 2].map((x) => `<option>${x}</option>`).join('')}</select></label>`).join('');
  const est = [...$('og-polya').querySelectorAll('select')].map((x) => +x.value).filter((x) => x > 0); const o = $('og-otvet');
  if (!est.length) { o.innerHTML = '<p>Выберите оценки, и итог появится здесь.</p>'; return; }
  const t = sredniy(est.map((q) => ({ o: q, v: 1 })));
  o.innerHTML = `<p class="oc-ball"><b>${zapis(t.ball)}</b> <span>${nazv.toLowerCase()} ${kletka(vyhodit(t))}</span></p><p>${est.join(' + ')} = ${t.summa}, делим на ${est.length} и округляем. ${est.length < polya.length ? 'Заполнены не все поля, итог предварительный.' : ''}</p>`;
}
$('og-vid').addEventListener('change', () => god(true)); $('og-polya').addEventListener('change', () => { schet(); god(); });

/* ---------- средний балл аттестата ---------- */
const A = [5, 4, 3].map((o) => [o, $(`oa-${o}`)]);
function attestat() {
  const sp = A.map(([o, x]) => ({ o, v: Math.max(0, Math.min(40, Math.floor(+x.value) || 0)) })).filter((q) => q.v); const t = sredniy(sp);
  $('oa-otvet').innerHTML = t.ves ? `<p class="oc-ball"><b>${zapis(t.ball)}</b> <span>средний балл аттестата</span></p><p>${sp.map((q) => `${q.o} · ${q.v}`).join(' + ')} = ${t.summa}; оценок ${t.ves}; ${t.summa} : ${t.ves} ${Number.isInteger(t.ball * 100) ? '=' : '≈'} ${zapis(t.ball)}</p>` : '<p>Впишите, сколько в аттестате пятёрок, четвёрок и троек.</p>';
}
for (const [, x] of A) x.addEventListener('input', () => { schet(); attestat(); });

schitat(); test(); god(true); attestat();
$('ocenki').dataset.gotovo = '1';
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
