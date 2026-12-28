// «Оксиды»: выбрать оксиды из перечня, паспорт оксида с реакциями, тренажёр.
import { formulaIz, indeks, klass, oksid, perechen, reakcii, VIDY, zadachaO } from './engine/oksidy.js';
import { html } from './engine/progressii.js';

if (typeof document !== 'undefined' && document.getElementById('oksidy')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'oksidy'; const el = (id) => document.getElementById(`oks-${id}`); const h = (t) => html(indeks(t));
  const tabl = (imya, s, shapka = '') => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="${imya}"><table class="sheets pa-t ok-t">${shapka}<tbody>${s}</tbody></table></div>`;
  function spisok() {
    const S = perechen(el('spisok').value); if (!S.length) { el('out').innerHTML = '<p>Впишите вещества через запятую или с номерами, как в задании.</p>'; return; }
    const O = S.map((x, i) => ({ ...x, i: i + 1 })).filter((x) => x.klass === 'оксид'); const vidy = Object.values(VIDY).map((v) => [v, O.filter((x) => x.vid === v)]).filter(([, a]) => a.length);
    const itog = O.length ? `<p class="sk-itogo">Оксиды: <b>${O.map((x) => `${x.i}) ${h(x.f)}`).join(', ')}</b></p><ul>${vidy.map(([v, a]) => `<li>${v}: ${a.map((x) => h(x.f)).join(', ')}</li>`).join('')}</ul>` : '<p class="sk-itogo">Оксидов в перечне нет.</p>';
    el('out').innerHTML = itog + tabl('Разбор перечня', S.map((x, i) => `<tr><td>${i + 1}</td><td><b>${x.f ? h(x.f) : html(x.t)}</b></td><td>${x.f ? `${x.klass}${x.vid ? `, ${x.vid}` : ''}<br><small>${h(x.pochemu)}</small>` : 'Не удалось прочитать. Проверьте большие и маленькие буквы и индексы.'}</td></tr>`).join(''), '<thead><tr><th scope="col">№</th><th scope="col">Вещество</th><th scope="col">Что это</th></tr></thead>');
  }
  function pasport() {
    const t = el('f').value.trim(); const f = formulaIz(t); if (!f) { el('out2').innerHTML = `<p>${t ? 'Такой формулы или названия не нашли. Попробуйте так: SO3, Fe2O3, оксид азота(V), угарный газ.' : 'Впишите формулу или название оксида.'}</p>`; return; }
    const q = oksid(f); if (!q) { const k = klass(f); el('out2').innerHTML = `<p><b>${h(f)}</b> – не оксид, а ${k.klass}${k.vid ? ` (${k.vid})` : ''}. ${h(k.pochemu)}</p>`; return; }
    const r = reakcii(f); const stroki = [['Название', q.nazv], ['Вид', VIDY[q.vid]], ['Почему', q.pochemu], ...(q.sootv ? [['Соответствует', q.sootv]] : []), ...(q.fakt ? [['Как выглядит', q.fakt]] : [])];
    el('out2').innerHTML = `<p class="sk-itogo"><b>${h(f)}</b></p>${tabl('Паспорт оксида', stroki.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${h(b)}</td></tr>`).join(''))}${r.idut.length ? `<p><b>С чем реагирует</b></p><ul>${r.idut.map((x) => `<li>${x.chto}: <b>${html(x.u)}</b>${x.dop ? `<br><small>${h(x.dop)}</small>` : ''}</li>`).join('')}</ul>` : ''}<p><b>Не реагирует</b></p><ul>${r.net.map(([a, b]) => `<li>${a}: ${h(b)}</li>`).join('')}</ul>`;
  }
  el('spisok').addEventListener('input', () => { schitaem(IGRA); spisok(); }); el('f').addEventListener('input', () => { schitaem(IGRA); pasport(); });
  for (const [blok, pole, f] of [['primery', 'spisok', spisok], ['primery2', 'f', pasport]]) el(blok).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); el(pole).value = b.dataset.t === '-' ? '' : b.dataset.t; if (b.dataset.t === '-') el(pole).focus(); f(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaO(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: `<ol class="sk-shagi">${q.razbor.map((s) => `<li>${html(s)}</li>`).join('')}</ol>` }; }, 'слово, формула или номера');
  el('uroven').addEventListener('change', () => novaya());
  spisok(); pasport(); gotovo('oksidy');
}
