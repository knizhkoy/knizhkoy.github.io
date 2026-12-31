// Страницы «Сочинения, 2, 3 и 4 класс»: план и черновик, проверка себя, PDF. Темы, картины и образцы уже есть в разметке.
import { VIDY, VOPROSY_PROVERKA, poluchitTemu, predlTekst, slovTekst, sobratChernovik, stranicyPdf, temyPoKlassu } from './engine/sochkl.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('sochkl');
if (root) {
  const klass = Number(root.dataset.klass);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`sc-${id}`);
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
      ? `<p class="schk-povt">Повторяются слова: ${r.povtory.slice(0, 6).map((x) => `<b>${esc(x.slovo)}</b> (${x.skolko})`).join(', ')}. Часть можно заменить.</p>`
      : '';
    el('chernovik').innerHTML = `
      <p class="schk-stat"><b>${slovTekst(r.slov)}</b> · ${predlTekst(r.predl)} · обычно ${r.min}–${r.max}</p>
      <p class="schk-sovet schk-st-${r.status}">${esc(r.sovet)}</p>
      ${r.tekst ? `<p class="schk-tekst">${esc(r.tekst)}</p>` : ''}${povtory}`;
  };

  const vybratTemu = (t) => {
    tema = t;
    el('plan').innerHTML = t.plan.map(([punkt, vopros], i) => `
      <div class="schk-punkt">
        <label for="sc-p${i}"><b>${i + 1}. ${esc(punkt)}.</b> ${esc(vopros)}</label>
        <input id="sc-p${i}" class="schk-pole-otv" type="text" maxlength="240" autocomplete="off" placeholder="1–2 предложения">
      </div>`).join('');
    el('slova').innerHTML = t.slova.map((s) => `<span class="schk-slovo">${esc(s)}</span>`).join(' ');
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
      <div class="schk-vopr" id="sc-q${i}">
        <p><b>${i + 1}.</b> ${esc(q.vopros)}</p>
        <div class="schk-var">${q.otvety.map((o, j) => `<label class="schk-radio"><input type="radio" name="sc-q${i}" value="${j}"> <span>${esc(o)}</span></label>`).join('')}</div>
      </div>`).join('');
    el('test-itog').innerHTML = '';
  };

  el('vid').onchange = () => { schitaem('sochkl'); pokazatTemy(); };
  el('tema').onchange = () => { schitaem('sochkl'); vybratTemu(poluchitTemu(el('tema').value)); };
  el('plan').oninput = () => { schitaem('sochkl'); obnovit(); };
  el('nach').onchange = el('kon').onchange = () => { schitaem('sochkl'); obnovit(); };

  el('proverit').onclick = () => {
    schitaem('sochkl');
    let verno = 0;
    voprosy.forEach((q, i) => {
      const b = el(`q${i}`);
      b.classList.remove('schk-da', 'schk-net');
      b.querySelector('.schk-razb')?.remove();
      const vybor = b.querySelector('input:checked')?.value;
      const ok = Number(vybor ?? -1) === q.verno;
      if (ok) verno += 1;
      b.classList.add(ok ? 'schk-da' : 'schk-net');
      b.insertAdjacentHTML('beforeend', `<p class="schk-razb"><b>${ok ? 'Верно.' : vybor === undefined ? 'Ответ не выбран.' : 'Пока неточно.'}</b> ${ok ? '' : `Верный ответ: ${esc(q.otvety[q.verno])}. `}${esc(q.pochemu)}</p>`);
    });
    el('test-itog').innerHTML = `<p class="sk-itogo">Верных ответов: ${verno} из ${voprosy.length}</p>`;
  };
  el('snova').onclick = () => { schitaem('sochkl'); pokazatVoprosy(); };

  const shrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  el('pdf').onclick = async () => {
    schitaem('sochkl');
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
  gotovo('sochkl');
}
