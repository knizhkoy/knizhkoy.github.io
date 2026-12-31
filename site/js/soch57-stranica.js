// Страницы «Сочинения, 5, 6 и 7 класс»: помощник с планом и черновиком, проверка себя (без процентов), PDF.
import { VOPROSY_PROVERKA, poluchitTemu, predlTekst, slovTekst, sobratChernovik, stranicyPdf, temyPoKlassu } from './engine/soch57.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('soch57');
if (root) {
  const klass = Number(root.dataset.klass);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`sh-${id}`);
  const voprosy = VOPROSY_PROVERKA.filter((q) => q.k === klass);
  let tema = null;

  const chernovik = () => sobratChernovik({
    klass,
    nachalo: tema.nach[el('nach').value] ?? '',
    otvety: [...el('plan').querySelectorAll('input')].map((x) => x.value),
    konec: tema.kon[el('kon').value] ?? '',
  });

  const obnovit = () => {
    const r = chernovik();
    const povtory = r.povtory.length
      ? `<p class="schv-povt">Повторяются слова: ${r.povtory.slice(0, 6).map((x) => `<b>${esc(x.slovo)}</b> (${x.skolko})`).join(', ')}. Часть можно заменить.</p>`
      : '';
    el('chernovik').innerHTML = `
      <p class="schv-stat"><b>${slovTekst(r.slov)}</b> · ${predlTekst(r.predl)} · обычно ${r.min}–${r.max}</p>
      <p class="schv-sovet schv-st-${r.status}">${esc(r.sovet)}</p>
      ${r.tekst ? `<p class="schv-tekst">${esc(r.tekst)}</p>` : ''}${povtory}`;
  };

  const vybratTemu = (t) => {
    tema = t;
    el('plan').innerHTML = t.plan.map(([punkt, vopros], i) => `
      <div class="schv-punkt">
        <label for="sh-p${i}"><b>${i + 1}. ${esc(punkt)}.</b> ${esc(vopros)}</label>
        <input id="sh-p${i}" class="schv-pole-otv" type="text" maxlength="280" autocomplete="off" placeholder="1–2 предложения">
      </div>`).join('');
    el('slova').innerHTML = t.slova.map((s) => `<span class="schv-slovo">${esc(s)}</span>`).join(' ');
    for (const [id, spisok, pusto] of [['nach', t.nach, 'Придумаю сам'], ['kon', t.kon, 'Придумаю сам']]) {
      el(id).innerHTML = `${spisok.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('')}<option value="">${pusto}</option>`;
    }
    obnovit();
  };

  const pokazatTemy = () => {
    const spisok = temyPoKlassu(klass, el('vid').value);
    el('tema').innerHTML = spisok.map((t) => `<option value="${t.id}">${esc(t.t)}</option>`).join('');
    vybratTemu(spisok[0]);
  };

  const pokazatVoprosy = () => {
    el('testy').innerHTML = voprosy.map((q, i) => `
      <div class="schv-vopr" id="sh-q${i}">
        <p><b>${i + 1}.</b> ${esc(q.vopros)}</p>
        <div class="schv-var">${q.otvety.map((o, j) => `<label class="schv-radio"><input type="radio" name="sh-q${i}" value="${j}"> <span>${esc(o)}</span></label>`).join('')}</div>
        <details class="schv-podsk"><summary>Подсказка</summary><p>${esc(q.podskazka)}</p></details>
      </div>`).join('');
    el('test-itog').innerHTML = '';
  };

  el('vid').onchange = () => { schitaem('soch57'); pokazatTemy(); };
  el('tema').onchange = () => { schitaem('soch57'); vybratTemu(poluchitTemu(el('tema').value)); };
  el('plan').oninput = () => { schitaem('soch57'); obnovit(); };
  el('nach').onchange = el('kon').onchange = () => { schitaem('soch57'); obnovit(); };

  el('proverit').onclick = () => {
    schitaem('soch57');
    let verno = 0;
    voprosy.forEach((q, i) => {
      const b = el(`q${i}`);
      b.classList.remove('schv-da', 'schv-net');
      b.querySelector('.schv-razb')?.remove();
      const vybor = b.querySelector('input:checked')?.value;
      const ok = Number(vybor ?? -1) === q.verno;
      if (ok) verno += 1;
      b.classList.add(ok ? 'schv-da' : 'schv-net');
      b.insertAdjacentHTML('beforeend', `<p class="schv-razb"><b>${ok ? 'Верно.' : vybor === undefined ? 'Ответ не выбран.' : 'Пока неточно.'}</b> ${ok ? '' : `Верный ответ: ${esc(q.otvety[q.verno])}. `}${esc(q.pochemu)}</p>`);
    });
    el('test-itog').innerHTML = `<p class="sk-itogo">Верных ответов: ${verno} из ${voprosy.length}</p>`;
  };
  el('snova').onclick = () => { schitaem('soch57'); pokazatVoprosy(); };

  const shrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  el('pdf').onclick = async () => {
    schitaem('soch57');
    const st = el('pdf-status');
    el('pdf').disabled = true;
    st.textContent = 'Собираем лист А4…';
    try {
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), shrift('Regular'), shrift('Bold')]);
      const bytes = await listyPdf(stranicyPdf({ klass, tema, chernovik: chernovik().tekst }), shrifty, `Сочинение, ${klass} класс: ${tema.t}`);
      savePdf(bytes, `sochinenie-${klass}-klass.pdf`, el('pdf'));
      st.textContent = 'Лист PDF готов.';
    } catch {
      st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или возьмите готовый лист ниже.';
    } finally {
      el('pdf').disabled = false;
    }
  };

  pokazatTemy();
  pokazatVoprosy();
  gotovo('soch57');
}
