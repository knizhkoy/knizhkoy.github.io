// «Прямоугольный треугольник»: по двум величинам – все остальные с решением и чертежом, тренажёр.
import { ch, chislo, dlina, reshit, risunokT, tochkiT, VEL, VVOD, zadachaT } from './engine/pryamougolnyy.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('pryamoug')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'pryamoug'; const el = (id) => document.getElementById(`pt-${id}`);
  const svg = (t, o, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunokT(t, { x: 13, y: 9, size: 5, sp: 4.8, ...o }))}</svg>`;
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const ugol = (k) => k === 'A' || k === 'B'; const OSN = ['a', 'b', 'c', 'A', 'B', 'S'];
  function schitay() {
    try {
      const dano = Object.fromEntries(VVOD.map((k) => { const v = chislo(el(k).value); if (Number.isNaN(v)) throw new Error(`${VEL[k][0]}: впишите число, например 12, 7,5 или 5√2.`); return [k, v]; })); const vpisano = VVOD.filter((k) => dano[k] !== null);
      if (vpisano.length < 2) throw new Error('Впишите две величины: например, два катета или гипотенузу и угол. Остальные поля оставьте пустыми.');
      const r = reshit(dano); const K = r.K; if (!r.polno) throw new Error(vpisano.every(ugol) ? 'По двум углам размеры не найти: таких треугольников бесконечно много. Добавьте любую сторону.' : `По этим данным треугольник не найти.${r.shagi.length ? ` Известно только: ${r.shagi[0]}.` : ''} Замените одну из величин, например впишите катет или угол.`);
      const s = Object.fromEntries(OSN.slice(0, 5).map((k) => [k, ch(K[k]) + (ugol(k) ? '°' : '')])); const vys = vpisano.some((k) => ['h', 'ac', 'bc'].includes(k)); const ris = svg(tochkiT(K.a, K.b), vys ? { vys, pod: { a: s.a, b: s.b, h: ch(K.h) } } : { med: vpisano.includes('m'), pod: { ...s, ...(vpisano.includes('m') ? { c: '', m: ch(K.m) } : {}) } }, 'Чертёж прямоугольного треугольника');
      const stroka = (k) => `<tr><th scope="row">${html(VEL[k][1])}</th><td>${VEL[k][0]}</td><td><b>${ugol(k) ? `${ch(K[k])}°` : dlina(K[k])}</b></td></tr>`;
      el('out').innerHTML = `${ris}<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${Object.keys(VEL).filter((k) => r.nashli.includes(k)).map(stroka).join('')}</tbody></table></div>${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const k of VVOD) el(k).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of VVOD) el(k).value = ''; if (b.dataset.t === '-') el('a').focus(); else for (const q of b.dataset.t.split(';')) { const [k, v] = q.split(':'); el(k).value = v; } if (VVOD.some((k) => !OSN.includes(k) && el(k).value)) el('esche').open = true; schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaT(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris.t, q.ris.o, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число, дробь или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); gotovo('pryamoug');
}
