// Страница «Сочинение по картине»: помощник «Собери сочинение», правка, счётчик слов, проверка себя и PDF.
import {
  VOPROSY_PROVERKA,
  ocenit,
  poluchitKartinu,
  predlTekst,
  proveritOpornye,
  slovTekst,
  sobratChernovik,
  stranicyPdf,
} from './engine/sochkar.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('sochkar');
if (root) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`xk-${id}`);
  const POLYA = { vperedi: 'foreground', seredina: 'midground', vdali: 'background', svet: 'light', cveta: 'colors', zvuki: 'sounds', nastroenie: 'mood' };
  let svoiPravki = false; // черновик правили руками: поля его больше не переписывают
  let tekPlan = [];
  let vybrano = el('kartina').value;

  const kartina = () => (el('kartina').value === 'svoya' ? null : poluchitKartinu(el('kartina').value));
  const uroven = () => el('uroven').value;

  const sobrat = () => {
    const k = kartina();
    return sobratChernovik({
      kartina: k,
      nazvanie: el('nazv').value,
      hudozhnik: el('hud').value,
      sezon: el('sezon').value,
      nachalo: k ? k.openings[Number(el('nach').value)] ?? '' : '',
      ...Object.fromEntries(Object.keys(POLYA).map((p) => [p, el(p).value])),
      mysl: el('mysl').value,
      uroven: uroven(),
    });
  };

  const pokazatSchet = () => {
    const r = ocenit(el('chernovik').value, uroven());
    el('stat').textContent = `${slovTekst(r.slov)}, ${predlTekst(r.predl)}. Ориентир: ${r.min}–${r.max} слов`;
    el('sovet').className = `spka-sovet spka-st-${r.status}`;
    el('sovet').textContent = r.sovet;
    el('povt').innerHTML = r.povtory.length
      ? `Повторяются: ${r.povtory.slice(0, 6).map((x) => `<b>${esc(x.slovo)}</b> (${x.skolko})`).join(', ')}. Проверьте, не стоят ли они рядом.`
      : r.slov ? 'Повторов не видно.' : '';
    const k = kartina();
    if (k) {
      const est = new Set(proveritOpornye(el('chernovik').value, k.keywords).naydeny);
      el('kw').innerHTML = k.keywords.map((w) => `<span class="spka-slovo${est.has(w) ? ' spka-est' : ''}">${est.has(w) ? '✓ ' : ''}${esc(w)}</span>`).join('');
    } else el('kw').innerHTML = '<span class="hint">Для своей картины выпишите 12–15 слов: предметы, краски, звуки, чувства.</span>';
  };

  const obnovit = (zanovo = false) => {
    const r = sobrat();
    tekPlan = r.plan;
    el('plan').innerHTML = r.plan.map(([p, v]) => `<li><b>${esc(p)}.</b> ${esc(v)}</li>`).join('');
    if (zanovo || !svoiPravki) {
      el('chernovik').value = r.tekst;
      svoiPravki = false;
    }
    el('pravleno').hidden = !svoiPravki;
    pokazatSchet();
  };

  const podstavit = () => {
    const k = kartina();
    el('svoya-blok').hidden = Boolean(k);
    el('nach-blok').hidden = !k;
    el('nach').innerHTML = k ? `${k.openings.map((o, i) => `<option value="${i}">${esc(o)}</option>`).join('')}<option value="">Без готового начала</option>` : '';
    for (const [p, iz] of Object.entries(POLYA)) el(p).value = k ? k[iz] : '';
    el('mysl').value = '';
    obnovit(true);
  };

  el('kartina').onchange = () => {
    schitaem('sochkar');
    if (svoiPravki && !window.confirm('Вы правили черновик. Заменить его текстом по другой картине?')) { el('kartina').value = vybrano; return; }
    vybrano = el('kartina').value;
    podstavit();
  };
  for (const id of ['uroven', 'nach', 'sezon']) el(id).onchange = () => { schitaem('sochkar'); obnovit(); };
  for (const id of ['nazv', 'hud', 'mysl', ...Object.keys(POLYA)]) el(id).oninput = () => { schitaem('sochkar'); obnovit(); };
  el('chernovik').oninput = () => { schitaem('sochkar'); svoiPravki = true; el('pravleno').hidden = false; pokazatSchet(); };
  el('sbros').onclick = () => { schitaem('sochkar'); obnovit(true); };

  const pokazatVoprosy = () => {
    el('testy').innerHTML = VOPROSY_PROVERKA.map((q, i) => `
      <div class="spka-vopr" id="xk-q${i}">
        <p><b>${i + 1}.</b> ${esc(q.vopros)}</p>
        <div class="spka-var">${q.otvety.map((o, j) => `<label class="spka-chk"><input type="radio" name="xk-q${i}" value="${j}"> <span>${esc(o)}</span></label>`).join('')}</div>
        <details class="spka-detal"><summary>Подсказка</summary><p>${esc(q.podskazka)}</p></details>
      </div>`).join('');
    el('test-itog').innerHTML = '';
  };

  el('proverit').onclick = () => {
    schitaem('sochkar');
    let verno = 0;
    VOPROSY_PROVERKA.forEach((q, i) => {
      const b = el(`q${i}`);
      b.classList.remove('spka-da', 'spka-net');
      b.querySelector('.spka-razb')?.remove();
      const vybor = b.querySelector('input:checked')?.value;
      const ok = Number(vybor ?? -1) === q.verno;
      if (ok) verno += 1;
      b.classList.add(ok ? 'spka-da' : 'spka-net');
      b.insertAdjacentHTML('beforeend', `<p class="spka-razb"><b>${ok ? 'Верно.' : vybor === undefined ? 'Ответ не выбран.' : 'Пока неточно.'}</b> ${ok ? '' : `Верный ответ: ${esc(q.otvety[q.verno])}. `}${esc(q.pochemu)}</p>`);
    });
    el('test-itog').innerHTML = `<p class="sk-itogo">Верных ответов: ${verno} из ${VOPROSY_PROVERKA.length}</p>`;
  };
  el('snova').onclick = () => { schitaem('sochkar'); pokazatVoprosy(); };

  const shrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };

  el('pdf').onclick = async () => {
    schitaem('sochkar');
    const st = el('pdf-status');
    el('pdf').disabled = true;
    st.textContent = 'Собираем PDF…';
    try {
      const k = kartina();
      const nazvanie = k ? k.title : el('nazv').value.trim();
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        shrift('Regular'),
        shrift('Bold'),
      ]);
      const bytes = await listyPdf(
        stranicyPdf({
          nazvanie,
          hudozhnik: k ? k.artistShort : el('hud').value,
          plan: tekPlan,
          slova: k ? k.keywords : [],
          tekst: el('chernovik').value,
          uroven: uroven(),
        }),
        shrifty,
        nazvanie ? `Сочинение по картине «${nazvanie}»` : 'Сочинение по картине',
      );
      savePdf(bytes, 'sochinenie-po-kartine.pdf', el('pdf'));
      st.textContent = 'PDF готов.';
    } catch {
      st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или откройте готовый лист ниже.';
    } finally {
      el('pdf').disabled = false;
    }
  };

  podstavit();
  pokazatVoprosy();
  gotovo('sochkar');
}
