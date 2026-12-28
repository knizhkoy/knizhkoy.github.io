// «Равнобедренный треугольник»: по двум величинам – стороны, углы, высота, площадь с решением и чертежом, третья сторона, тренажёр.
import { ch, chislo, dlina, reshit, risunokI, tochkiI, tretya, VEL, VVOD, zadachaI } from './engine/ravnobedrennyy.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('ravnobed')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'ravnobed'; const el = (id) => document.getElementById(`rb-${id}`);
  const svg = (t, o, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunokI(t, { x: 13, y: 9, size: 5, sp: 4.8, ...o }))}</svg>`;
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const ugol = (k) => k === 'A' || k === 'B';
  function schitay() {
    try {
      const dano = Object.fromEntries(VVOD.map((k) => { const v = chislo(el(k).value); if (Number.isNaN(v)) throw new Error(`${VEL[k][0]}: впишите число, например 12, 7,5 или 5√2.`); return [k, v]; })); const vpisano = VVOD.filter((k) => dano[k] !== null);
      if (vpisano.length < 2) throw new Error('Впишите две величины: например, основание и боковую сторону или периметр и основание. Остальные поля оставьте пустыми.');
      const r = reshit(dano); const K = r.K; if (!r.polno) throw new Error('По одним углам стороны не найти: таких треугольников бесконечно много. Добавьте любую сторону, высоту, площадь или периметр.');
      const vys = vpisano.includes('h') || vpisano.includes('S'); const ris = svg(tochkiI(K.a, K.h), { vys, bezBukv: ['H'], pod: { AB: ch(K.b), AC: ch(K.a), A: `${ch(K.A)}°`, ...(vys ? { BH: ch(K.h) } : { B: `${ch(K.B)}°` }) } }, 'Чертёж равнобедренного треугольника');
      const stroka = (k) => `<tr><th scope="row">${html(VEL[k][1])}</th><td>${VEL[k][0]}</td><td><b>${ugol(k) ? `${ch(K[k])}°` : k === 'S' ? ch(K[k]) : dlina(K[k])}</b></td></tr>`;
      el('out').innerHTML = `${ris}<p>Треугольник ${r.vid}.</p><div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${r.nashli.map(stroka).join('')}</tbody></table></div>${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const k of VVOD) el(k).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of VVOD) el(k).value = ''; if (b.dataset.t === '-') el('a').focus(); else for (const q of b.dataset.t.split(';')) { const [k, v] = q.split(':'); el(k).value = v; } schitay(); });
  function tretyu() {
    const [x, y] = ['x', 'y'].map((k) => chislo(el(k).value)); if (!(x > 0) || !(y > 0)) { el('out2').innerHTML = '<p>Впишите две стороны положительными числами.</p>'; return; }
    el('out2').innerHTML = shagi(tretya(x, y).map(({ a, b, est }) => `Основание ${ch(a)}, боковые стороны по ${ch(b)}: ${ch(b)} + ${ch(b)} = ${ch(2 * b)}, ${est ? `это больше ${ch(a)}. Третья сторона ${ch(b)}, периметр ${ch(a + 2 * b)}.` : `это не больше ${ch(a)}. Такого треугольника нет.`}`));
  }
  for (const k of ['x', 'y']) el(k).addEventListener('input', () => { schitaem(IGRA); tretyu(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaI(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris.t, q.ris.o, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); tretyu(); gotovo('ravnobed');
}
