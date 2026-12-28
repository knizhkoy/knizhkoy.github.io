// «Теорема косинусов»: решение треугольника по трём элементам, вид треугольника по сторонам, тренажёр.
import { ch, chislo, figuraT, nachertit, reshit, S, shirinaT, U, VID, vidPoStoronam, zadachaK } from './engine/kosinusy.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('kosinusy')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'kosinusy'; const el = (id) => document.getElementById(`ko-${id}`); const O = { w: 78, h: 42 };
  const svg = (K, p, alt) => { const vys = Math.max(...Object.values(figuraT(K, O).t).map((q) => q[1])); return `<svg class="rt-ris pa-ris" viewBox="0 0 ${shirinaT(K, O) + 28} ${vys + 23}" role="img" aria-label="${alt}">${vSvg(nachertit(K, p, { x: 14, y: 11, size: 5, sp: 4.8, ...O }))}</svg>`; };
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const oshibka = (e) => `<p>${html(e.message)}</p>`;
  const vzyat = (id, imya) => { const v = chislo(el(id).value); if (Number.isNaN(v)) throw new Error(`${imya}: впишите число, например 7, 2,5 или √3.`); return v; };
  // Решить треугольник
  const POLYA = [...S.map((k) => [k, k, `Сторона ${k}`]), ...U.map((k) => [k, `u${k}`, `Угол ${k}`])];
  const tablica = (K, dano) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Стороны и углы"><table class="sheets pa-t"><thead><tr>${['a', 'b', 'c', '∠A', '∠B', '∠C'].map((q) => `<th scope="col">${q}</th>`).join('')}</tr></thead><tbody><tr>${POLYA.map(([k]) => { const t = `${ch(K[k])}${U.includes(k) ? '°' : ''}`; return `<td>${dano[k] === null ? `<b>${t}</b>` : t}</td>`; }).join('')}</tr></tbody></table></div>`;
  function reshenie() {
    try {
      const dano = Object.fromEntries(POLYA.map(([k, id, n]) => [k, vzyat(id, n)])); const r = reshit(dano); const dva = r.otvety.length > 1;
      el('out').innerHTML = `<p>${r.vid}. Нужна ${r.teorema}.${dva ? ' Подходят два треугольника.' : ''}</p>${r.otvety.map(({ K, shagi: sh }, i) => `${dva ? `<h3>${i ? 'Второй' : 'Первый'} треугольник</h3>` : ''}${svg(K, Object.fromEntries(POLYA.map(([k]) => [k, `${ch(K[k])}${U.includes(k) ? '°' : ''}`])), 'Треугольник с найденными сторонами и углами')}${tablica(K, dano)}${shagi(sh)}<p>Периметр ${ch(K.P)}, площадь ${ch(K.S)}, радиус описанной окружности ${ch(K.R)}, вписанной ${ch(K.r)}.</p>`).join('')}`;
    } catch (e) { el('out').innerHTML = oshibka(e); }
  }
  for (const [, id] of POLYA) el(id).addEventListener('input', () => { schitaem(IGRA); reshenie(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const [, id] of POLYA) el(id).value = ''; if (b.dataset.t !== '-') for (const q of b.dataset.t.split(';')) { const [k, v] = q.split(':'); el(k).value = v; } reshenie(); });
  // Вид треугольника
  const VI = ['v1', 'v2', 'v3']; function vid() { try { const z = VI.map((k) => vzyat(k, 'Сторона')); if (z.some((v) => v === null)) throw new Error('Впишите три стороны.'); const r = vidPoStoronam(...z); const K = reshit({ a: z[0], b: z[1], c: z[2] }).otvety[0].K; el('vid').innerHTML = `<p class="sk-itogo"><b>${VID[r.vid][0].toUpperCase()}${VID[r.vid].slice(1)}</b></p>${shagi([...r.shagi, `Больший угол ${Math.max(K.A, K.B, K.C) % 1 ? '≈' : '='} ${ch(Math.max(K.A, K.B, K.C))}°`])}`; } catch (e) { el('vid').innerHTML = oshibka(e); } }
  for (const k of VI) el(k).addEventListener('input', () => { schitaem(IGRA); vid(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaK(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(...q.ris, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число, дробь или корень');
  el('uroven').addEventListener('change', () => novaya());
  reshenie(); vid(); gotovo('kosinusy');
}
