// «Параллелограмм»: по известным величинам – все остальные с решением, углы, тренажёр с чертежами.
import { ch, chislo, reshit, risunok, tochki, ugly, VEL, zadachaP } from './engine/parallelogramm.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('parallelogramm')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'parallelogramm'; const el = (id) => document.getElementById(`pa-${id}`); const KL = Object.keys(VEL);
  const svg = (t, o, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunok(t, { x: 10, y: 9, size: 5, sp: 4.8, ...o }))}</svg>`;
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const grad = (k) => (k === 'A' || k === 'f' ? '°' : '');
  function schitay() {
    try {
      const dano = Object.fromEntries(KL.map((k) => { const v = chislo(el(k).value); if (Number.isNaN(v)) throw new Error(`${VEL[k][0]}: впишите число, например 12 или 7,5.`); return [k, v]; })); const vpisano = KL.filter((k) => dano[k] !== null);
      if (vpisano.length < 2) throw new Error('Впишите всё, что известно: хотя бы две величины. Остальные поля оставьте пустыми.');
      const r = reshit(dano); const K = r.K; const [ta, tb, tA] = [K.a ?? 13, K.b ?? 9, K.A ?? 60];
      const ris = svg(tochki(ta, tb, tA), { vys: Boolean(K.ha), diag: vpisano.some((k) => ['d1', 'd2', 'f'].includes(k)) && !K.ha, pod: { ...(K.a ? { AD: ch(K.a) } : {}), ...(K.b ? { AB: ch(K.b) } : {}), ...(K.ha ? { h: ch(K.ha) } : {}), ...(K.A && !K.ha ? { A: `${ch(K.A)}°` } : {}) } }, 'Чертёж параллелограмма');
      const stroka = (k) => `<tr><th scope="row">${html(VEL[k][1])}</th><td>${VEL[k][0]}</td><td><b>${ch(K[k])}${grad(k)}</b></td></tr>`;
      el('out').innerHTML = `${ris}${r.nashli.length ? `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${['S', ...r.nashli.filter((k) => k !== 'S')].filter((k) => r.nashli.includes(k)).map(stroka).join('')}${r.B ? `<tr><th scope="row">∠B</th><td>Соседний угол</td><td><b>${ch(r.B)}°</b></td></tr>` : ''}</tbody></table></div>` : ''}${r.vid ? `<p>Это ${r.vid}.</p>` : ''}${r.shagi.length ? shagi(r.shagi.map((q) => q.t)) : ''}${r.polno ? '' : `<p>${r.nashli.length ? 'Остальное по этим данным не найти.' : 'По этим данным ничего не найти.'} Добавьте ещё одну величину, например угол, вторую сторону или высоту.</p>`}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const k of KL) el(k).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  const postavit = (t) => { for (const k of KL) el(k).value = ''; for (const q of t.split(';')) { const [k, v] = q.split(':'); el(k).value = v; } if (['ha', 'hb', 'd1', 'd2', 'f', 'P'].some((k) => el(k).value)) el('esche').open = true; };
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); if (b.dataset.t === '-') { for (const k of KL) el(k).value = ''; el('a').focus(); } else postavit(b.dataset.t); schitay(); });
  // Углы
  const NAD = { odin: ['Угол, °', ''], summa: ['Сумма, °', ''], raznost: ['На сколько больше, °', ''], raz: ['Во сколько раз больше', ''], otn: ['Первое число', 'Второе число'], diag: ['Первый угол, °', 'Второй угол, °'] }; const NACH = { odin: ['60', ''], summa: ['140', ''], raznost: ['50', ''], raz: ['4', ''], otn: ['2', '7'], diag: ['35', '45'] };
  function schitayUgly() { try { const [p, q] = [chislo(el('p').value), chislo(el('q').value)]; const r = ugly(el('vid').value, p, q); el('ugly').innerHTML = `<p class="sk-itogo"><b>${ch(r.A)}° и ${ch(r.B)}°</b></p>${svg(tochki(13, 9, Math.max(12, r.A)), { pod: { A: `${ch(r.A)}°`, ...(r.A > 25 ? { B: `${ch(r.B)}°` } : {}) } }, 'Углы параллелограмма')}${shagi(r.shagi)}`; } catch (e) { el('ugly').innerHTML = `<p>${html(e.message)}</p>`; } }
  const vid = () => { const v = el('vid').value; el('p').previousElementSibling.textContent = NAD[v][0]; el('q').previousElementSibling.textContent = NAD[v][1]; el('q').parentElement.hidden = !NAD[v][1]; [el('p').value, el('q').value] = NACH[v]; schitayUgly(); };
  el('vid').addEventListener('change', () => { schitaem(IGRA); vid(); }); for (const k of ['p', 'q']) el(k).addEventListener('input', () => { schitaem(IGRA); schitayUgly(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaP(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris.t, q.ris.o, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); vid(); gotovo('parallelogramm');
}
