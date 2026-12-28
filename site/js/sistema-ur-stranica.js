// «Система уравнений»: решение тремя способами по шагам, чертёж, тренажёр.
import { SPOSOBY, chertezh, otvetom, reshitSistemu, sN, sZ, zadachaS } from './engine/sistema-ur.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('sistema')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'sistema';
  const el = (id) => document.getElementById(`si-${id}`);
  const sis = (a) => `<span class="si">${a.map((q) => `<span>${html(q)}</span>`).join('')}</span>`;
  const spisok = (a) => (a.length ? `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>` : '');
  function grafik(r) {
    const T = r.reshenie.map((q) => q.map(sN)); const ch = r.P?.length === 2 && chertezh(r.P, T, { b: r.bukvy }); if (!ch) return '';
    const slova = T.length ? `Линии пересекаются: ${otvetom(r)}` : r.beskonechno ? 'Линии совпадают' : 'Линии не пересекаются';
    return `<h3>График системы</h3><svg class="si-graf" viewBox="0 0 100 100" role="img" aria-label="${slova.replace(/[<>"&^{}]/g, '')}">${vSvg(ch)}</svg><p class="si-legenda"><span class="si-1">${html(r.sistema[0])}</span> <span class="si-2">${html(r.sistema[1])}</span></p><p>${html(slova)}.</p>`;
  }
  function schitay() {
    try {
      const r = reshitSistemu(el('1').value, el('2').value, el('sposob').value); const odin = r.reshenie.length === 1;
      el('out').innerHTML = `<p>${sis(r.sistema)}</p><p class="sk-itogo">${r.net ? '<b>Решений нет</b>' : r.beskonechno ? `<b>Решений бесконечно много</b> <span>${html(r.beskonechno)}, ${r.bukvy.find((q) => !r.beskonechno.startsWith(q))} – любое число</span>` : odin ? r.reshenie[0].map((q, i) => `<b>${html(`${r.bukvy[i]} = ${sZ(q)}`)}</b>`).join(' ') : r.reshenie.map((q) => `<b>(${html(q.map(sZ).join('; '))})</b>`).join(' ')}</p>${spisok(r.shagi)}${r.proverka.length ? `<p>Проверка: ${r.proverka.map(html).join('; ')}.</p>` : ''}${!r.lineynaya && !r.net ? '<p>В системе есть вторая степень или произведение, поэтому решаем подстановкой или сложением, что удобнее.</p>' : ''}${grafik(r)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const id of ['1', '2']) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('sposob').innerHTML = SPOSOBY.map(([k, n]) => `<option value="${k}">${n}</option>`).join(''); el('sposob').addEventListener('change', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (!v) return; schitaem(IGRA); const [a, b, s] = v.split('|'); el('1').value = a; el('2').value = b; if (s) el('sposob').value = s; schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaS(el('uroven').value); return { vopros: `<p><b>${html(q.vopros)}</b></p><p>${sis(q.e)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: spisok(q.shagi) }; }, 'числа через точку с запятой: 2; −5');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); gotovo('sistema');
}
