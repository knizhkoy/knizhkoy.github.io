// «Теория вероятности»: исходы, кубики, монета, шары, схема Бернулли, комбинаторика, тренажёр.
import { bernulli, celoe, chislo, klass, kombi, kubiki, monety, razr, shary, zadachaV } from './engine/veroyatnost.js';
import { html } from './engine/progressii.js';

if (typeof document !== 'undefined' && document.getElementById('veroyatnost')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'veroyatnost'; const el = (id) => document.getElementById(`vr-${id}`);
  const vyvod = (id, itog, shagi, vverh = '') => { el(id).innerHTML = `<p class="sk-itogo"><b>${html(itog)}</b></p>${vverh}<ol class="sk-shagi">${shagi.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; };
  const c = (id, imya, ot, do_) => celoe(chislo(el(id).value), imya, ot, do_); const SROK = [];
  /** Калькулятор: поля, куда писать, расчёт. Ошибка – понятной строкой. */
  const schet = (polya, out, f) => { const g = () => { try { f(); } catch (e) { el(out).innerHTML = `<p>${html(e.message)}</p>`; } }; for (const k of polya) el(k).addEventListener(el(k).tagName === 'SELECT' ? 'change' : 'input', () => { schitaem(IGRA); g(); }); SROK.push(g); };
  schet(['m', 'n'], 'kl', () => { const n = c('n', 'Всего исходов', 1, 1e9); const r = klass(c('m', 'Подходящих исходов', 0, 1e9), n); vyvod('kl', `P = ${r.d.vse}`, r.shagi); });
  schet(['kz', 'kv', 'ks'], 'ku', () => {
    const z = Number(el('kz').value); const v = el('kv').value; const s = c('ks', 'Сумма', 1, 60); const r = kubiki(z, v, s); const da = (q) => (v === 'rovno' ? q === s : v === 'min' ? q >= s : q <= s); const SH = [1, 2, 3, 4, 5, 6];
    vyvod('ku', `P = ${r.d.vse}`, r.shagi, z === 2 ? `<table class="sheets pa-t vr-t"><thead><tr><th></th>${SH.map((q) => `<th scope="col">${q}</th>`).join('')}</tr></thead><tbody>${SH.map((a) => `<tr><th scope="row">${a}</th>${SH.map((b) => `<td${da(a + b) ? ' class="da"' : ''}>${a + b}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '');
  });
  schet(['mn', 'mv', 'mk'], 'mo', () => { const n = c('mn', 'Бросков', 1, 60); const r = monety(n, c('mk', 'Орлов', 0, 60), el('mv').value); vyvod('mo', `P = ${r.d.vse}`, r.shagi, r.spisok ? `<p class="vr-i">${r.spisok.map((s, i) => `<span${r.nado[i] ? ' class="da"' : ''}>${s}</span>`).join(' ')}</p>` : ''); });
  schet(['sa', 'sb', 'st', 'sv', 'sk'], 'sh', () => { const [a, b, t] = [c('sa', 'Белых', 0, 500), c('sb', 'Чёрных', 0, 500), c('st', 'Вынимают', 1, 100)]; const k = c('sk', 'Белых среди вынутых', 0, t); const r = shary(a, b, t, k, el('sv').value); vyvod('sh', `P = ${r.d.vse}`, r.shagi); });
  schet(['bn', 'bp', 'bv', 'bk'], 'be', () => { const n = c('bn', 'Попыток', 1, 100); const p = chislo(el('bp').value); const r = bernulli(n, c('bk', 'Успехов', 0, 100), p === null ? NaN : p, el('bv').value); vyvod('be', r.shagi.at(-1), r.shagi.slice(0, -1)); });
  schet(['cn', 'ck'], 'co', () => { const n = c('cn', 'n', 1, 100); const r = kombi(n, c('ck', 'k', 0, 100)); el('co').innerHTML = `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Число вариантов"><table class="sheets pa-t"><tbody>${[['Перестановки', r.P], ['Размещения', r.A], ['Сочетания', r.C]].map(([k, v]) => `<tr><th scope="row">${k}</th><td><b>${razr(v)}</b></td></tr>`).join('')}</tbody></table></div><ol class="sk-shagi vr-dl">${r.shagi.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaV(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: `<ol class="sk-shagi">${q.razbor.map((s) => `<li>${html(s)}</li>`).join('')}</ol>` }; }, 'дробь, 0,25 или 25 %');
  el('uroven').addEventListener('change', () => novaya());
  for (const g of SROK) g(); gotovo('veroyatnost');
}
