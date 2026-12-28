// «Подобие треугольников»: неизвестные стороны, проверка по признакам, высота прямоугольного треугольника, высота по тени, тренажёр.
import { ch, chislo, dva, najti, nm, podobny, PODP, risunok, STOR, svysotoy, VYS, vysota, vysotaPoTeni, zadachaPod } from './engine/podobie.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('podobie')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'podobie'; const el = (id) => document.getElementById(`po-${id}`);
  const svg = ([f, pod], alt) => { const w = Math.max(...Object.values(f.t).map((p) => p[0])); return `<svg class="rt-ris pa-ris" viewBox="0 0 ${w + 24} 62" role="img" aria-label="${alt}">${vSvg(risunok(f, pod, { x: 12, y: 11, size: 5, sp: 4.8 }))}</svg>`; };
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const oshibka = (e) => `<p>${html(e.message)}</p>`;
  const vzyat = (id, imya) => { const v = chislo(el(id).value); if (Number.isNaN(v)) throw new Error(`${imya}: впишите число, например 12 или 7,5.`); return v; }; const na = (ids, f) => { for (const k of ids) el(k).addEventListener('input', () => { schitaem(IGRA); f(); }); };
  // Неизвестные стороны
  const KL = [...STOR, 'P', 'S', ...STOR.map((q) => `${q}1`), 'P1', 'S1', 'k'];
  function storony() {
    try {
      const d = Object.fromEntries(KL.map((k) => [k, vzyat(k, nm(k))])); if (KL.filter((k) => d[k] !== null).length < 3) throw new Error('Впишите хотя бы три числа: стороны одного треугольника и одну сторону другого.');
      const r = najti(d); const K = r.K; const [s1, s2] = ['', '1'].map((z) => STOR.map((q) => K[q + z])); const est = s1.every(Boolean) && s2.every(Boolean); const pod = (s) => s.map((v) => (v ? ch(v) : ''));
      const ris = est ? [dva(s1, s2), PODP(pod(s1), pod(s2))] : [dva([6, 7, 8], [6, 7, 8].map((v) => v / Math.min(2.2, Math.max(0.45, K.k ?? 1.5)))), PODP(pod(s1), pod(s2))]; const ya = (k) => `<td>${K[k] === null ? '' : r.nashli.includes(k) ? `<b>${ch(K[k])}</b>` : ch(K[k])}</td>`;
      el('out').innerHTML = `${svg(ris, 'Подобные треугольники')}<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Стороны, периметры и площади"><table class="sheets pa-t"><thead><tr><th></th>${['AB', 'BC', 'AC', 'P', 'S'].map((q) => `<th scope="col">${q}</th>`).join('')}</tr></thead><tbody>${['', '1'].map((z) => `<tr><th scope="row">${html(z ? '△A_{1}B_{1}C_{1}' : '△ABC')}</th>${[...STOR, 'P', 'S'].map((q) => ya(q + z)).join('')}</tr>`).join('')}</tbody></table></div>${shagi(r.shagi)}${r.polno ? '' : '<p>Остальное по этим числам не найти. Добавьте сторону.</p>'}`;
    } catch (e) { el('out').innerHTML = oshibka(e); }
  }
  na(KL, storony); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of KL) el(k).value = ''; if (b.dataset.t !== '-') for (const q of b.dataset.t.split(';')) { const [k, v] = q.split(':'); el(k).value = v; } if (['P', 'S', 'P1', 'S1', 'k'].some((k) => el(k).value)) el('esche').open = true; storony(); });
  // Проверка по признакам
  const POLYA = { sss: ['сторона a', 'сторона b', 'сторона c'], sus: ['сторона b', 'сторона c', 'угол между ними, °'], uu: ['угол A, °', 'угол B, °', ''] }; const NACH = { sss: ['4', '6', '8', '6', '9', '12'], sus: ['6', '9', '40', '4', '6', '40'], uu: ['50', '60', '', '50', '70', ''] }; const SH = ['1', '2', '3', '4', '5', '6'].map((n) => `v${n}`);
  function proverit() { try { const v = el('vid').value; const n = v === 'uu' ? [0, 1] : [0, 1, 2]; const z = SH.map((k) => vzyat(k, 'Число')); const r = podobny(v, n.map((i) => z[i]), n.map((i) => z[i + 3])); el('da').innerHTML = `<p class="sk-itogo"><b>${r.da ? 'Подобны' : 'Не подобны'}${r.da && r.k ? `, k ≈ ${ch(r.k)}`.replace(/≈ (\d+(,\d)?)$/, '= $1') : ''}</b></p>${shagi(r.shagi)}`; } catch (e) { el('da').innerHTML = oshibka(e); } }
  const vid = () => { const v = el('vid').value; SH.forEach((k, i) => { const p = el(k); p.previousSibling.textContent = `${i < 3 ? 'Первый' : 'Второй'}: ${POLYA[v][i % 3]} `; p.parentElement.hidden = !POLYA[v][i % 3]; p.value = NACH[v][i]; }); proverit(); };
  el('vid').addEventListener('change', () => { schitaem(IGRA); vid(); }); na(SH, proverit);
  // Высота к гипотенузе
  const VK = Object.keys(VYS);
  function visota() { try { const d = Object.fromEntries(VK.map((k) => [k, vzyat(`h${k}`, VYS[k][0])])); if (VK.filter((k) => d[k] !== null).length < 2) throw new Error('Впишите две любые величины.'); const r = vysota(d); const K = r.K; const p = (k) => ch(K[k]); el('vys').innerHTML = `${svg([svysotoy(K.q, K.p), [['A', 'H', p('q'), 'C'], ['H', 'B', p('p'), 'C'], ['A', 'C', p('b'), 'B'], ['C', 'B', p('a'), 'A']]], 'Прямоугольный треугольник с высотой')}<p class="sk-itogo"><b>${html(VK.map((k) => `${VYS[k][1]} = ${p(k)}`).join(', '))}</b></p>${shagi(r.shagi)}`; } catch (e) { el('vys').innerHTML = oshibka(e); } }
  na(VK.map((k) => `h${k}`), visota);
  // Высота по тени
  function ten() { try { const [h, t, T] = ['t1', 't2', 't3'].map((k) => vzyat(k, 'Число')); if (![h, t, T].every((v) => v > 0)) throw new Error('Впишите три числа больше нуля.'); el('ten').innerHTML = `<p class="sk-itogo"><b>${ch(vysotaPoTeni(h, t, T))} м</b></p>${shagi([`Отношение теней: ${ch(T)} : ${ch(t)} = ${ch(T / t)}. Высоты относятся так же.`, `Высота: ${ch(h)} · ${ch(T)} : ${ch(t)} = ${ch(vysotaPoTeni(h, t, T))} м`])}`; } catch (e) { el('ten').innerHTML = oshibka(e); } }
  na(['t1', 't2', 't3'], ten);
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaPod(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'только число');
  el('uroven').addEventListener('change', () => novaya());
  storony(); vid(); visota(); ten(); gotovo('podobie');
}
