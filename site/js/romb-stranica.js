// «Ромб»: по двум величинам – диагонали, сторона, углы, площадь, высота с решением и чертежом, тренажёр.
import { ch, chislo, dlina, reshit, risunokR, tochki, tochkiR, VEL, VVOD, zadachaR } from './engine/romb.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('romb')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'romb'; const el = (id) => document.getElementById(`ro-${id}`);
  const svg = (t, o, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunokR(t, { x: 13, y: 9, size: 5, sp: 4.8, ...o }))}</svg>`;
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
  function schitay() {
    try {
      const dano = Object.fromEntries(VVOD.map((k) => { const v = chislo(el(k).value); if (Number.isNaN(v)) throw new Error(`${VEL[k][0]}: впишите число, например 12, 7,5 или 5√3.`); return [k, v]; })); const vpisano = VVOD.filter((k) => dano[k] !== null);
      if (vpisano.length < 2) throw new Error('Впишите две величины: например, две диагонали или сторону и угол. Остальные поля оставьте пустыми.');
      const r = reshit(dano); const K = r.K; if (!r.polno) throw new Error(`Сторона и периметр – это одно и то же: ${r.shagi[0] ?? `P = 4a = ${ch(K.P)}`}. Добавьте угол, диагональ, высоту или площадь.`);
      const naStorone = vpisano.includes('h') || (vpisano.includes('A') && !vpisano.includes('d1') && !vpisano.includes('d2'));
      const ris = naStorone ? svg(tochki(1, 1, Math.max(28, K.A), 70, 42), { vys: true, pod: { AD: ch(K.a), h: ch(K.h), A: `${ch(K.A)}°` } }, 'Чертёж ромба с высотой') : svg(tochkiR(K.d1, K.d2), { pod: { AC: ch(K.d1), BD: ch(K.d2), AB: ch(K.a) } }, 'Чертёж ромба с диагоналями');
      const stroka = (k) => `<tr><th scope="row">${html(VEL[k][1])}</th><td>${k === 'A' ? 'Острый угол' : VEL[k][0]}</td><td><b>${k === 'A' || k === 'B' ? `${ch(K[k])}°` : k === 'S' ? ch(K[k]) : dlina(K[k])}</b></td></tr>`;
      el('out').innerHTML = `${ris}${r.kvadrat ? '<p>Все углы по 90°. Такой ромб – квадрат.</p>' : ''}<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${r.nashli.map(stroka).join('')}</tbody></table></div>${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const k of VVOD) el(k).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of VVOD) el(k).value = ''; if (b.dataset.t === '-') el('d1').focus(); else for (const q of b.dataset.t.split(';')) { const [k, v] = q.split(':'); el(k).value = v; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaR(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris.t, q.ris.o, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); gotovo('romb');
}
