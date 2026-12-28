// «Признаки равенства треугольников»: какой признак подходит под данные, тренажёр по чертежам.
import { NAZV, chertezh, nomerOtveta, para, priznak, ravenstvo, zadacha } from './engine/treugolniki.js';
import { vSvg } from './engine/list.js';
import { esc } from './engine/schet.js';

if (typeof document !== 'undefined' && document.getElementById('treugolniki')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js');
  const el = (id) => document.getElementById(`rt-${id}`);
  const ris = (f, W, H, [x, y], alt) => `<svg class="rt-ris" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">${vSvg(chertezh(f, { x, y }))}</svg>`;
  function proverit() {
    const dano = [...el('galki').querySelectorAll('input:checked')].map((q) => q.value); const p = priznak(dano);
    el('out').innerHTML = `${ris(para(dano, { vid: el('vid').value }), 108, 46, [7, 7], `Два треугольника. ${dano.length ? `Отмечены: ${dano.map(ravenstvo).join(', ')}` : 'Отметок нет'}`)}<p class="rt-itog"><b>${esc(p.itog)}</b></p><p>${esc(p.pochemu)}</p>`;
  }
  el('galki').addEventListener('change', () => { schitaem('priznaki-ravenstva-treugolnikov'); proverit(); });
  el('vid').addEventListener('change', () => { schitaem('priznaki-ravenstva-treugolnikov'); proverit(); });
  const novaya = zadachka(el('quiz'), 'priznaki-ravenstva-treugolnikov', () => {
    const z = zadacha(Math.random, Number(el('uroven').value));
    return { vopros: `${ris(z.f, z.W, z.H, z.sdvig, `Чертёж. Дано: ${z.dano}`)}<p>Дано: ${esc(z.dano)}.</p><p><b>${esc(z.vopros)}</b></p>`, verno: (t) => nomerOtveta(t) === z.n, otvet: z.n ? `${NAZV[z.n][0]} признак` : 'доказать нельзя, данных не хватает', razbor: `<ol class="sk-shagi">${z.reshenie.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>` };
  }, 'номер признака: 1, 2 или 3. Если данных не хватает – 0');
  el('uroven').addEventListener('change', () => novaya());
  proverit(); gotovo('treugolniki');
}
