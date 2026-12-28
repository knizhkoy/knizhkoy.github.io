// «Трапеция»: по известным величинам – основания, стороны, углы, высота, средняя линия, диагонали, площадь с решением и чертежом, тренажёр.
import { ch, chislo, dlina, NUZHNO, reshit, RAVNOB, PRYAMOUG, LYUBAYA, risunokT, tochkiT, VEL, VVOD, zadachaT } from './engine/trapeciya.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('trapeciya')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'trapeciya'; const el = (id) => document.getElementById(`tr-${id}`);
  const svg = (t, o, alt) => `<svg class="rt-ris pa-ris" viewBox="0 0 96 62" role="img" aria-label="${alt}">${vSvg(risunokT(t, { x: 13, y: 9, size: 5, sp: 4.8, ...o }))}</svg>`;
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const FIG = { l: LYUBAYA, r: RAVNOB, p: PRYAMOUG };
  function schitay() {
    const tip = el('tip').value;
    try {
      const dano = Object.fromEntries(VVOD.map((k) => { const v = chislo(el(k).value); if (Number.isNaN(v)) throw new Error(`${VEL[k][0]}: впишите число, например 12, 7,5 или 5√3.`); return [k, v]; })); if (VVOD.filter((k) => dano[k] !== null).length < 2) throw new Error('Впишите то, что известно в задаче, остальные поля оставьте пустыми.');
      const r = reshit(dano, tip); const K = r.K; if (!r.nashli.length) throw new Error(`Этих данных мало. ${NUZHNO[tip]}`);
      const pr = tip === 'p'; const kor = (k) => (K[k] === undefined ? '' : ch(K[k])); const t = r.polno ? tochkiT(K.a, K.b, K.x, K.h) : FIG[tip]; const pod = { AD: kor('a'), BC: kor('b'), AB: kor('c'), CD: kor('d'), ...(pr || K.h === undefined ? {} : { h: kor('h') }), ...(!r.polno && K.m !== undefined ? { MN: kor('m') } : {}) };
      const ris = svg(t, { vys: pr ? 'K' : K.h === undefined ? '' : 'H', pr, sr: !r.polno && K.m !== undefined, pod }, 'Чертёж трапеции');
      const stroka = (k) => `<tr><th scope="row">${html(VEL[k][1])}</th><td>${VEL[k][0]}</td><td><b>${k.length === 1 && 'ABCD'.includes(k) ? `${ch(K[k])}°` : k === 'S' || k === 'P' ? ch(K[k]) : dlina(K[k])}</b></td></tr>`;
      el('out').innerHTML = `${ris}<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Что нашли"><table class="sheets pa-t"><tbody>${r.nashli.map(stroka).join('')}</tbody></table></div>${r.eshche.map((s) => `<p>${html(s)}</p>`).join('')}${r.polno ? '' : `<p>Остальное по этим данным не найти. ${NUZHNO[tip]}</p>`}${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const k of ['tip', ...VVOD]) el(k).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const k of VVOD) el(k).value = ''; if (b.dataset.t === '-') el('a').focus(); else for (const q of b.dataset.t.split(';')) { const [k, v] = q.split(':'); el(k).value = v; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaT(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>${q.ris ? svg(q.ris.t, q.ris.o, 'Чертёж к задаче') : ''}`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или «да», «нет»');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); gotovo('trapeciya');
}
