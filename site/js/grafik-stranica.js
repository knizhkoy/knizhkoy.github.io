// «График функции»: построитель до трёх графиков, свойства, таблица значений, тренажёр, сохранение листом и картинкой.
import { chertezh, CVETA, okno, peresecheniya, razobrat, svoystva, tablica, tochka, zadachaG } from './engine/grafik.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('grafik')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'grafik-funkcii';
  const el = (id) => document.getElementById(`gf-${id}`); const N = [1, 2, 3];
  let O = null; let svoe = false; let R = []; let S = []; let P = null;
  const svg = (L, h, alt) => `<svg class="gf-ris" viewBox="0 0 100 ${h}" role="img" aria-label="${html(alt).replace(/<[^>]*>/g, '')}">${vSvg(L)}</svg>`;
  const chasti = (o = {}) => chertezh(O, R.map((q) => ({ r: q.r, c: q.c })), { h: 80, trig: R.some((q) => q.r.trig), asim: S.flatMap((q) => q.asim), tochki: el('tochki').checked ? [...S.flatMap((q) => q.tochki), ...(P ?? []).map(([x, y]) => ({ x, y, c: '#222' }))] : [], ...o });
  const risuy = () => { el('pole').innerHTML = svg(chasti(), 80, `График: ${R.map((q) => q.r.zapis).join('; ')}`); };
  const opis = (q, v) => `<h3 class="gf-${q.i}">${html(q.r.zapis)}</h3><div class="sk-shirokaya" tabindex="0" role="region" aria-label="Свойства функции"><table class="sheets gf-sv"><tbody>${v.S.map(([a, b]) => `<tr><th scope="row">${html(a)}</th><td>${html(b)}</td></tr>`).join('')}</tbody></table></div>${((T) => (T.length ? `<p>Таблица значений</p><div class="sk-shirokaya" tabindex="0" role="region" aria-label="Таблица значений"><table class="sheets gf-t"><tbody><tr><th scope="row">x</th>${T.map(([x]) => `<td>${html(x)}</td>`).join('')}</tr><tr><th scope="row">y</th>${T.map(([, y]) => `<td>${html(y)}</td>`).join('')}</tr></tbody></table></div>` : ''))(tablica(q.r))}`;
  function schitay() {
    const osh = []; const n = []; for (const i of N) { const t = el(i).value; if (!t.trim() && i > 1) continue; try { n.push({ i, r: razobrat(t), c: CVETA[i - 1] }); } catch (e) { osh.push(`<p>${N.some((k) => k !== i && el(k).value.trim()) ? `Формула ${i}. ` : ''}${html(e.message)}</p>`); } }
    if (!n.length) { el('out').innerHTML = osh.join(''); return; }
    R = n; if (!svoe || !O) O = okno(R.map((q) => q.r)); S = R.map((q) => svoystva(q.r, O)); P = R.length === 2 ? peresecheniya(R[0].r, R[1].r, O) : null; const trig = R.some((q) => q.r.trig); risuy();
    el('out').innerHTML = `${osh.join('')}${R.length === 2 ? `<p><b>Общие точки на рисунке:</b> ${P === null ? 'графики совпадают' : P.length ? (P.length > 12 ? 'их много' : P.map(([x, y]) => html(tochka(x, y, trig))).join(', ')) : 'нет'}</p>` : ''}${R.map((q, i) => opis(q, S[i])).join('')}`;
  }
  const zanovo = () => { svoe = false; schitay(); };
  for (const i of N) el(i).addEventListener('input', () => { schitaem(IGRA); zanovo(); });
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (!v) return; schitaem(IGRA); v.split(';').concat('', '').slice(0, 3).forEach((t, i) => { el(i + 1).value = t; }); if (el(2).value) el('esche').open = true; zanovo(); });
  el('tochki').addEventListener('change', risuy);
  const masshtab = (k) => { const [a, b, c, d] = O; const w = ((b - a) * k) / 2; if (w < 0.05 || w > 1e6) return; const x = (a + b) / 2; const y = (c + d) / 2; O = [x - w, x + w, y - w * 0.8, y + w * 0.8]; svoe = true; schitay(); };
  const sdvig = (dx, dy) => { const w = O[1] - O[0]; O = [O[0] + dx * w, O[1] + dx * w, O[2] + dy * w, O[3] + dy * w]; svoe = true; schitay(); };
  el('knopki').addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.k; if (!k) return; schitaem(IGRA); if (k === '+') masshtab(0.5); else if (k === '-') masshtab(2); else if (k === '0') zanovo(); else sdvig(...{ l: [-0.2, 0], r: [0.2, 0], u: [0, 0.2], d: [0, -0.2] }[k]); });
  // Мышью чертёж можно двигать; на телефоне – кнопками, чтобы страница прокручивалась.
  let nach = null; el('pole').addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; nach = [e.clientX, e.clientY, O]; el('pole').setPointerCapture(e.pointerId); }); el('pole').addEventListener('pointermove', (e) => { if (!nach) return; const [x, y, o] = nach; const w = o[1] - o[0]; const k = w / el('pole').firstElementChild.getBoundingClientRect().width; const dx = (x - e.clientX) * k; const dy = (e.clientY - y) * k; O = [o[0] + dx, o[1] + dx, o[2] + dy, o[3] + dy]; svoe = true; risuy(); }); for (const s of ['pointerup', 'pointercancel']) el('pole').addEventListener(s, () => { if (nach) { nach = null; schitay(); } });
  el('png').addEventListener('click', async () => { const { savePng } = await import('./save-pdf.js'); const c = Object.assign(document.createElement('canvas'), { width: 1500, height: 1200 }); const im = new Image(); im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1200" viewBox="0 0 100 80" font-family="Arial, sans-serif">${vSvg(chasti())}</svg>`)}`; await im.decode(); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1500, 1200); x.drawImage(im, 0, 0, 1500, 1200); savePng(c, 'grafik.png'); });
  el('pdf').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true; el('stat').textContent = 'Готовим лист…';
    try {
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]); const chist = (t) => t.replace(/\^\{([^{}]*)\}/g, (_, q) => (/^\d$/.test(q) ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[q] : `^(${q})`)).replace(/_\{([^{}]*)\}/g, (_, q) => [...q].map((c) => '₀₁₂₃₄₅₆₇₈₉'[c] ?? c).join('')); const [a, b2, c, d] = O;
      const L = [{ t: 'График функции', x: 105, y: 17, size: 7 }, ...R.map((q, i) => ({ t: chist(q.r.zapis), x: 105, y: 27 + i * 8, size: 5.6, c: q.c }))]; const y0 = 30 + R.length * 8; const h = 276 - y0; const w = 186; const vys = ((b2 - a) * h) / w; const sr = (c + d) / 2; const okn = [a, b2, sr - vys / 2, sr + vys / 2]; L.push(...chertezh(okn, R.map((q) => ({ r: q.r, c: q.c })), { w, h, x0: 12, y0, trig: R.some((q) => q.r.trig), asim: S.flatMap((q) => q.asim), tochki: el('tochki').checked ? S.flatMap((q) => q.tochki) : [], lw: 0.5 }), { t: 'книжкой.рф', x: 185, y: 289, size: 3.4 });
      savePdf(await listyPdf([L], await Promise.all([shrift('Regular'), shrift('Bold')]), 'График функции'), 'grafik-funkcii.pdf', b); el('stat').textContent = 'Лист готов.';
    } catch { el('stat').textContent = 'Не получилось собрать лист. Попробуйте ещё раз.'; } b.disabled = false;
  });
  const ris2 = (q) => (q.ris ? svg(chertezh(q.ris.okno, [{ r: q.ris.r }], { h: 100, tochki: q.ris.tochki }), 100, 'График к задаче') : ''); const f2 = (t) => (t ? `<p><b>${html(t)}</b></p>` : '');
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaG(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${f2(q.formula)}${ris2(q)}`, verno: q.verno, otvet: html(q.otvet), razbor: `<ol class="sk-shagi">${q.razbor.map((t) => `<li>${html(t)}</li>`).join('')}</ol>` }; }, 'степень пишите так: x^2');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); gotovo('grafik');
}
