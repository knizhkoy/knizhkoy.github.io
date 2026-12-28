// «Электронная конфигурация»: формула, ячейки и слои атома или иона, элемент по формуле, возбуждённые состояния, тренажёр.
import { diagramma, elementPoNomeru, elektronov, nesparennye, poFormule, razbor, razobrat, shema, stroka, VOZB, zadachaE, zapis } from './engine/elektrony.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('elektrony')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'elektrony'; const el = (id) => document.getElementById(`ek-${id}`);
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const oshibka = (e) => `<p>${html(e.message)}</p>`; const itog = (t) => `<p class="sk-itogo ov-u"><b>${html(t)}</b></p>`;
  const im = (z) => { const e = elementPoNomeru(z); return `${e.symbol} (${e.name.toLowerCase()})`; }; const BLOK = { s: 's-элемент', p: 'p-элемент', d: 'd-элемент', f: 'f-элемент' };
  const ris = ({ chasti, w, h }, alt, klass) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="${alt}"><svg class="rt-ris ${klass}" viewBox="0 0 ${w} ${h}" style="width:${Math.round(w * 3.6)}px" role="img" aria-label="${alt}">${vSvg(chasti)}</svg></div>`;
  function atomy() {
    try {
      const r = razbor(el('a').value); if (!r.zapis) { el('out').innerHTML = `${itog('Электронов нет')}${shagi(r.shagi)}`; return; }
      const S = r.sloi; const sh = { chasti: shema(r.z, S, 11, 14, { r: 9, shag: 10, size: 5.4 }), w: 26 + S.length * 10, h: 34 };
      el('out').innerHTML = `<p>${html(r.znak)}, ${r.e.name.toLowerCase()}, ${BLOK[r.blok]}</p>${itog(r.zapis)}${r.kratko !== r.zapis ? `<p>Коротко: <b>${html(r.kratko)}</b></p>` : ''}${ris(sh, `Схема: ядро +${r.z}, электроны по уровням ${S.join(', ')}`, 'ek-sh')}${ris(diagramma(r.K), 'Ячейки со стрелками по уровням', 'ek-ya')}<p>Неспаренных электронов: <b>${r.nesp}</b>.${r.q ? '' : ` Валентные электроны: <b>${html(r.val.zapis)}</b>${r.val.n ? `, всего ${r.val.n}` : ''}.`}</p>${r.takieZhe.length ? `<p>Такая же формула у ${html(r.takieZhe.join(', '))}.</p>` : ''}${r.raschet ? '<p>Элемент получен в виде отдельных атомов, его формула расчётная.</p>' : ''}${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = oshibka(e); }
  }
  el('a').addEventListener('input', () => { schitaem(IGRA); atomy(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); el('a').value = b.dataset.t; atomy(); });
  function formula() {
    try {
      const r = poFormule(el('f').value); const E = r.est.map((z) => `<b>${html(im(z))}</b>`).join(', ');
      if (r.polnaya) el('fout').innerHTML = r.est.length ? `<p>Элемент: ${E}. Всего ${elektronov(r.n)}, это и есть порядковый номер.</p>${r.iony.length ? `<p>Такая же формула у ионов ${html(r.iony.join(', '))}.</p>` : ''}` : r.iony.length ? `<p>Это формула иона: ${html(r.iony.join(', '))}. Всего ${elektronov(r.n)}.</p>` : `<p>Всего ${elektronov(r.n)}.${r.pohozhe ? ` Столько у атома ${html(im(r.pohozhe))}, но в основном состоянии его формула ${html(razbor(String(r.pohozhe)).zapis)}. Возможно, это возбуждённое состояние или ион.` : ' Такого элемента пока нет.'}</p>`;
      else el('fout').innerHTML = r.est.length ? `<p>Такой внешний слой у ${r.est.length > 1 ? 'элементов' : 'элемента'} ${E}.</p>` : '<p>Элемента с таким внешним слоем нет. Проверьте числа или впишите формулу целиком, начиная с 1s.</p>';
    } catch (e) { el('fout').innerHTML = oshibka(e); }
  }
  el('f').addEventListener('input', () => { schitaem(IGRA); formula(); });
  function vozb() { const V = VOZB[el('v').value]; el('vout').innerHTML = V.map((t, i) => { const K = razobrat(t); const n = t[0]; const d = V.at(-1).includes('d') ? ['s', 'p', 'd'] : ['s', 'p']; const r = stroka(d.map((q) => [`${n}${q}`, K[`${n}${q}`] ?? 0]), 1, 7, 7); return `<p>${i ? 'Возбуждённое' : 'Основное'}: <b>${html(zapis(K))}</b>, неспаренных ${nesparennye(K)}</p>${ris({ chasti: r.chasti, w: r.prav + 1, h: 15 }, `Ячейки: ${t}`, 'ek-vo')}`; }).join(''); }
  el('v').addEventListener('change', () => { schitaem(IGRA); vozb(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaE(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или знак элемента');
  el('uroven').addEventListener('change', () => novaya());
  atomy(); formula(); vozb(); gotovo(IGRA);
}
