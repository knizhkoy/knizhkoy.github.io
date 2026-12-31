// Страницы «ВПР 5, 6, 7, 8 класс»: проверка по всем предметам, баллы в отметку, план по неделям.
import { otmetka, plan, proverit, bally, skl, varianty } from './engine/vprkl.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vprkl');
if (root) {
  const g = Number(root.dataset.klass); const el = (k) => document.getElementById(`vkls-${k}`); const vopr = varianty(g);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ssylka = (k) => root.querySelector(`a[data-predmet="${k}"]`)?.getAttribute('href') ?? null;
  let slabye = [];

  // проверка
  const vybrano = () => vopr.map((q) => { const v = root.querySelector(`input[name="vkls-${q.n}"]:checked`)?.value; return v === undefined ? null : Number(v); });
  const schet = () => { const n = vybrano().filter((x) => x !== null).length; el('schet').textContent = `Отвечено: ${n} из ${vopr.length}`; };
  const ubrat = () => { el('itog').innerHTML = ''; for (const q of vopr) { const b = el(`q${q.n}`); b.classList.remove('vkls-da', 'vkls-net'); b.querySelector('.vkls-razbor')?.remove(); } };
  el('testy').addEventListener('change', () => { schitaem('vprkl'); schet(); });
  el('proverit').onclick = () => {
    schitaem('vprkl'); ubrat(); const v = vybrano(); const r = proverit(g, v);
    vopr.forEach((q, i) => { const b = el(`q${q.n}`), ok = v[i] === q.verno; b.classList.add(ok ? 'vkls-da' : 'vkls-net');
      b.insertAdjacentHTML('beforeend', `<p class="vkls-razbor"><b>${ok ? 'Верно.' : v[i] === null ? 'Нет ответа.' : 'Неверно.'}</b> ${ok ? '' : `Ответ: <b>${esc(q.otvety[q.verno])}</b>. `}${esc(q.pochemu)}${!ok && q.povtorit ? ` <a href="../${q.povtorit}/">Повторить тему</a>` : ''}</p>`); });
    slabye = r.slabye.map((x) => x.k);
    el('itog').innerHTML = `<p class="sk-itogo">Верно ${r.itog} из ${r.vsego}</p><ul>${r.po.map((x) => `<li>${esc(x.imya)}: ${x.verno} из ${x.vsego}</li>`).join('')}</ul>`
      + (r.slabye.length ? `<p>Начните с этих предметов: ${r.slabye.slice(0, 4).map((x) => (ssylka(x.k) ? `<a href="${ssylka(x.k)}">${esc(x.imya.toLowerCase())}</a>` : esc(x.imya.toLowerCase()))).join(', ')}. План ниже уже перестроен.</p>` : '<p>Все ответы верные. Можно решать полные варианты.</p>')
      + '<p>Это быстрая проверка, а не отметка за ВПР: по одному–четыре вопроса на предмет.</p>';
    pokazatPlan(); el('itog').scrollIntoView({ block: 'center' });
  };
  el('snova').onclick = () => { root.querySelectorAll('#vkls-testy input:checked').forEach((x) => { x.checked = false; }); ubrat(); schet(); slabye = []; pokazatPlan(); };

  // баллы в отметку
  const schitat = () => { const r = otmetka(el('predmet').value, el('bally').value);
    el('otmetka').innerHTML = r.oshibka ? `<p>${r.oshibka}</p>` : `<p class="sk-itogo">Отметка: ${r.otmetka}</p><p>${r.doSled ? `До отметки «${r.otmetka + 1}» не хватает: ${bally(r.doSled)}.` : 'Это верхняя отметка.'} Максимум ${r.maks}.</p><p>${r.shkala.map(([a, b], i) => `«${i + 2}»: ${a === b ? a : `${a}–${b}`}`).join('; ')}.</p>`; };
  el('predmet').onchange = () => { schitaem('vprkl'); schitat(); }; el('bally').oninput = () => { schitaem('vprkl'); schitat(); };

  // план
  function pokazatPlan() { const p = plan(g, slabye, el('nedel').value);
    el('plan').innerHTML = `<p>${p.length} ${skl(p.length, 'неделя', 'недели', 'недель')}, по два–три занятия в неделю.</p><ol>${p.map((x) => `<li>${x.chto.map(esc).join('. ')}.</li>`).join('')}</ol>`; }
  el('nedel').onchange = () => { schitaem('vprkl'); pokazatPlan(); };

  schet(); schitat(); pokazatPlan(); gotovo('vprkl');
}
