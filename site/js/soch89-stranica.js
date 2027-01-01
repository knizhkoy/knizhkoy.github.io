// Страницы «Сочинения, 8 и 9 класс»: помощник с планом и черновиком, выбор глубины, проверка себя (без процентов), PDF.
import {
  VOPROSY_PROVERKA,
  poluchitTemu,
  predlTekst,
  slovTekst,
  sobratChernovik,
  stranicyPdf,
  temyPoKlassu,
} from './engine/soch89.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('soch89');
if (root) {
  const klass = Number(root.dataset.klass);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`sj-${id}`);
  const voprosy = VOPROSY_PROVERKA.filter((q) => q.k === klass);
  let tema = null;

  const getRezhim = () => {
    const chk = root.querySelector('input[name="sj-rezhim"]:checked');
    return chk ? chk.value : 'polnyy';
  };

  const chernovik = () => sobratChernovik({
    klass,
    nachalo: tema.nach[el('nach').value] ?? '',
    otvety: [...el('plan').querySelectorAll('input')].map((x) => x.value),
    konec: tema.kon[el('kon').value] ?? '',
    rezhim: getRezhim(),
  });

  const obnovit = () => {
    const r = chernovik();
    const povtory = r.povtory.length
      ? `<p class="sncd-povt">Повторяются слова: ${r.povtory.slice(0, 6).map((x) => `<b>${esc(x.slovo)}</b> (${x.skolko})`).join(', ')}. Часть можно заменить синонимами.</p>`
      : '';
    el('chernovik').innerHTML = `
      <p class="sncd-stat"><b>${slovTekst(r.slov)}</b> · ${predlTekst(r.predl)} · ориентир ${r.min}–${r.max}</p>
      <p class="sncd-sovet sncd-st-${r.status}">${esc(r.sovet)}</p>
      ${r.tekst ? `<p class="sncd-tekst">${esc(r.tekst)}</p>` : ''}${povtory}`;
  };

  const vybratTemu = (t) => {
    tema = t;
    el('plan').innerHTML = t.plan.map(([punkt, vopros], i) => `
      <div class="sncd-punkt">
        <label for="sj-p${i}"><b>${i + 1}. ${esc(punkt)}.</b> ${esc(vopros)}</label>
        <input id="sj-p${i}" class="sncd-pole-otv" type="text" maxlength="320" autocomplete="off" placeholder="1–2 предложения">
      </div>`).join('');
    el('slova').innerHTML = t.slova.map((s) => `<span class="sncd-slovo">${esc(s)}</span>`).join(' ');
    for (const [id, spisok, pusto] of [['nach', t.nach, 'Напишу своё'], ['kon', t.kon, 'Напишу свой']]) {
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
      <div class="sncd-vopr" id="sj-q${i}">
        <p><b>${i + 1}.</b> ${esc(q.vopros)}</p>
        <div class="sncd-var">${q.otvety.map((o, j) => `<label class="sncd-radio"><input type="radio" name="sj-q${i}" value="${j}"> <span>${esc(o)}</span></label>`).join('')}</div>
        <details class="sncd-podsk"><summary>Подсказка</summary><p>${esc(q.podskazka)}</p></details>
      </div>`).join('');
    el('test-itog').innerHTML = '';
  };

  el('vid').onchange = () => { schitaem('soch89'); pokazatTemy(); };
  el('tema').onchange = () => { schitaem('soch89'); vybratTemu(poluchitTemu(el('tema').value)); };
  el('plan').oninput = () => { schitaem('soch89'); obnovit(); };
  el('nach').onchange = el('kon').onchange = () => { schitaem('soch89'); obnovit(); };
  root.querySelectorAll('input[name="sj-rezhim"]').forEach((inp) => {
    inp.onchange = () => { schitaem('soch89'); obnovit(); };
  });

  el('proverit').onclick = () => {
    schitaem('soch89');
    let verno = 0;
    voprosy.forEach((q, i) => {
      const b = el(`q${i}`);
      b.classList.remove('sncd-da', 'sncd-net');
      b.querySelector('.sncd-razb')?.remove();
      const vybor = b.querySelector('input:checked')?.value;
      const ok = Number(vybor ?? -1) === q.verno;
      if (ok) verno += 1;
      b.classList.add(ok ? 'sncd-da' : 'sncd-net');
      b.insertAdjacentHTML('beforeend', `<p class="sncd-razb"><b>${ok ? 'Верно.' : vybor === undefined ? 'Ответ не выбран.' : 'Пока неточно.'}</b> ${ok ? '' : `Верный ответ: ${esc(q.otvety[q.verno])}. `}${esc(q.pochemu)}</p>`);
    });
    el('test-itog').innerHTML = `<p class="sk-itogo">Верных ответов: ${verno} из ${voprosy.length}</p>`;
  };
  el('snova').onclick = () => { schitaem('soch89'); pokazatVoprosy(); };

  const shrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  el('pdf').onclick = async () => {
    schitaem('soch89');
    const st = el('pdf-status');
    el('pdf').disabled = true;
    st.textContent = 'Собираем лист А4…';
    try {
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        shrift('Regular'),
        shrift('Bold'),
      ]);
      const bytes = await listyPdf(
        stranicyPdf({ klass, tema, chernovik: chernovik().tekst }),
        shrifty,
        `Сочинение, ${klass} класс: ${tema.t}`,
      );
      savePdf(bytes, `sochinenie-${klass}-klass.pdf`, el('pdf'));
      st.textContent = 'Лист PDF готов.';
    } catch {
      st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или откройте готовый лист ниже.';
    } finally {
      el('pdf').disabled = false;
    }
  };

  pokazatTemy();
  pokazatVoprosy();
  gotovo('soch89');
}
