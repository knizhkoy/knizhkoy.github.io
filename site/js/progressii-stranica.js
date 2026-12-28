// «Арифметическая прогрессия» и «Геометрическая прогрессия»: калькулятор по трём числам, ряд, два члена, тренажёр.
import { N, beskonechnaya, chlenA, chlenG, formulaA, formulaG, html, nomer, plyus, poChlenam, poDvum, reshitA, reshitG, shagBesk, summaA, summaG, z, zadacha } from './engine/progressii.js';
import { chislo, minus, sravnit, spisokChisel } from './engine/schet.js';

if (typeof document !== 'undefined' && document.getElementById('progressiya')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js');
  const page = document.getElementById('progressiya'); const vid = page.dataset.vid; const A = vid === 'a'; const B = A ? 'a' : 'b'; const igra = A ? 'arifm' : 'geom';
  const el = (id) => document.getElementById(`pr-${id}`); const KL = A ? ['a1', 'd', 'n', 'an', 'S'] : ['b1', 'q', 'n', 'bn', 'S']; const OBOZN = [`${B}_1`, A ? 'd' : 'q', 'n', `${B}_n`, 'S_n'];
  const chlen = A ? chlenA : chlenG; const summa = A ? summaA : summaG; const formula = A ? formulaA : formulaG;
  const spisok = (a) => (a.length ? `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>` : ''); const oshibka = (o, e) => { el(o).innerHTML = `<p>${html(e.message)}</p>`; };
  const ryad = (p, s, k) => `${Array.from({ length: k }, (_, i) => z(chlen(p, s, i + 1))).join('; ')}; …`;
  const chitay = (t, chto) => { if (!t.trim()) return null; const x = chislo(t); if (!x) throw Error(`Не понимаю «${t.trim().slice(0, 20)}» в поле ${chto}. Подойдут числа вида 7; −2,5; 1/3.`); return x; };
  /** Чем ещё интересна прогрессия: формула, ряд, бесконечная сумма. */
  const eshche = (p, s) => { const b = A ? null : beskonechnaya(p, s); return `<p>Ряд: ${html(ryad(p, s, 5))}</p><p>Формула: <b>${html(formula(p, s))}</b></p>${b ? `<p>Знаменатель по модулю меньше 1, есть сумма всей бесконечной прогрессии: <b>${html(shagBesk(p, s))}</b></p>` : ''}`; };
  function schitay() {
    try {
      const o = Object.fromEntries(KL.map((k, i) => [k, chitay(el(k).value, OBOZN[i].replace('_', ''))])); const r = (A ? reshitA : reshitG)(o); const neizv = KL.map((k, i) => [k, OBOZN[i]]).filter(([k]) => !o[k]);
      el('out').innerHTML = r.map((x, i) => `${r.length > 1 ? `<p><b>${i ? 'Второй' : 'Первый'} ответ</b></p>` : ''}<p class="sk-itogo">${neizv.map(([k, s]) => `<b>${html(`${s} = ${k === 'n' ? x.n : z(x[k])}`)}</b>`).join(' ')}</p>${spisok(x.shagi)}${eshche(A ? x.a1 : x.b1, A ? x.d : x.q)}`).join('');
    } catch (e) { oshibka('out', e); }
  }
  function prodolzhi() {
    try {
      const { chisla, nepon } = spisokChisel(el('ryad').value); if (nepon.length) throw Error(`Не понимаю «${nepon[0].slice(0, 20)}». Пишите числа через точку с запятой: 3; 7; 11.`);
      const r = poChlenam(chisla); const s = A ? r.d : r.q; const k = chisla.length;
      if (!s) { const drugoy = A ? r.q : r.d; el('ryad-out').innerHTML = drugoy ? `<p class="sk-itogo"><b>${A ? 'Это геометрическая' : 'Это арифметическая'} прогрессия</b></p><p>${html(A ? `Каждое число умножают на ${z(drugoy)}` : `К каждому числу прибавляют ${z(drugoy)}`)}. Для неё есть <a href="../${A ? 'geometricheskaya' : 'arifmeticheskaya'}-progressiya/">своя страница</a>.</p>` : `<p class="sk-itogo"><b>Это не ${A ? 'арифметическая' : 'геометрическая'} прогрессия</b></p><p>${A || !r.otnosheniya.length ? `Разности соседних чисел: ${html(r.raznosti.map(z).join('; '))}` : `Отношения соседних чисел: ${html(r.otnosheniya.map(z).join('; '))}`}. Они не одинаковы.</p>`; return; }
      el('ryad-out').innerHTML = `<p class="sk-itogo"><b>${html(`${A ? 'd' : 'q'} = ${z(s)}`)}</b></p><p>Дальше: <b>${html([1, 2, 3, 4].map((i) => z(chlen(chisla[0], s, k + i))).join('; '))}</b></p>${spisok([A ? `d = a_2 − a_1 = ${z(chisla[1])} − ${chisla[0][0] < 0n ? `(${z(chisla[0])})` : z(chisla[0])} = ${z(s)}` : `q = b_2 : b_1 = ${z(chisla[1])} : ${chisla[0][0] < 0n ? `(${z(chisla[0])})` : z(chisla[0])} = ${z(s)}`, `${formula(chisla[0], s)}`, `S_{10} = ${z(summa(chisla[0], s, 10))}`])}`;
    } catch (e) { oshibka('ryad-out', e); }
  }
  function dva() {
    try {
      const [k, x, m, y] = ['k', 'x', 'm', 'y'].map((q, i) => { const v = chitay(el(q).value, ['номер первого', 'первый член', 'номер второго', 'второй член'][i]); if (!v) throw Error('Заполните все четыре поля.'); return i % 2 ? v : nomer(v, vid); });
      const r = poDvum(vid, k, x, m, y); el('dva-out').innerHTML = r.map((q, i) => `${r.length > 1 ? `<p><b>${i ? 'Второй' : 'Первый'} ответ</b></p>` : ''}<p class="sk-itogo"><b>${html(`${A ? 'd' : 'q'} = ${z(q.shag)}`)}</b> <b>${html(`${B}_1 = ${z(q.pervyy)}`)}</b></p>${spisok(q.shagi)}${eshche(q.pervyy, q.shag)}`).join('');
    } catch (e) { oshibka('dva-out', e); }
  }
  for (const k of KL) el(k).addEventListener('input', () => { schitaem(igra); schitay(); });
  el('ochistit').addEventListener('click', () => { for (const k of KL) el(k).value = ''; schitay(); el(KL[0]).focus(); });
  const knopki = (id, polya, f) => el(id).addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (v === undefined) return; schitaem(igra); v.split('|').forEach((t, i) => { el(polya[i]).value = t; }); f(); });
  knopki('primery', KL, schitay); knopki('primery2', ['ryad'], prodolzhi); knopki('primery3', ['k', 'x', 'm', 'y'], dva);
  el('ryad').addEventListener('input', () => { schitaem(igra); prodolzhi(); }); for (const k of ['k', 'x', 'm', 'y']) el(k).addEventListener('input', () => { schitaem(igra); dva(); });
  const novaya = zadachka(el('quiz'), igra, () => { const q = zadacha(vid, el('uroven').value); return { vopros: `<p><b>${html(q.vopros)}</b></p>`, verno: q.verno, otvet: html(q.otvet), razbor: spisok(q.shagi) }; }, 'число, дробь можно так: 1/3 или 0,5');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); prodolzhi(); dva(); gotovo('progressiya');
  void N; void minus; void sravnit; void plyus;
}
