// Страница «Итоговое сочинение 2026/27»: помощник, подбор книг, счёт слов, проверка «зачёт/незачёт», PDF и тренажёр.
import {
  KNIGI,
  OBRAZCY,
  RAZDELY,
  SVYAZKI,
  TRENAZHER_DOVOD,
  TRENAZHER_LOGIKA,
  TRENAZHER_SHTAMP,
  VSTUPLENIYA,
  ZAKLYUCHENIYA,
  abzacyTekst,
  knigTekst,
  obrazecPoTeme,
  podobratKnigi,
  poluchitRazdel,
  razobratChernovik,
  slovTekst,
  stranicyPdf,
  temyPoRazdelu,
} from './engine/itogsoch.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('itogsoch');
if (root) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`ig-${id}`);
  const KLUCH = 'itogsoch-chernovik';
  const GALKI = { samostoyat: 'ck-t2', k1: 'ck-k1', k2: 'ck-k2', k3: 'ck-k3', k4: 'ck-k4', k5: 'ck-k5' };

  const chitatPolya = () => ({
    razdel: el('razdel').value,
    tema: el('tema').value.trim(),
    chernovik: el('tekst').value,
    proverka: Object.fromEntries(Object.entries(GALKI).map(([k, id]) => [k, el(id).checked])),
  });

  const zapomnit = (d) => { try { localStorage.setItem(KLUCH, JSON.stringify(d)); } catch { /* память закрыта: черновик живёт, пока открыта страница */ } };
  const vspomnit = () => { try { return JSON.parse(localStorage.getItem(KLUCH)); } catch { return null; } };

  const galki = (p = {}) => {
    for (const [k, id] of Object.entries(GALKI)) el(id).checked = Boolean(p[k]);
  };

  const obnovitTemy = () => {
    const rid = el('razdel').value;
    const spisok = temyPoRazdelu(rid);
    el('tema-spisok').innerHTML = spisok
      .map((t) => `<option value="${esc(t.tekst)}">${esc(t.podrazdel)} · ${esc(t.tekst)}</option>`)
      .join('') + '<option value="">Своя тема</option>';
    // Свою формулировку не трогаем, тему из списка меняем вместе с разделом.
    const t = el('tema').value.trim();
    if (!t || (temyPoRazdelu('').some((x) => x.tekst === t) && !spisok.some((x) => x.tekst === t))) el('tema').value = spisok[0].tekst;
    const knigi = podobratKnigi({ razdel: rid }).slice(0, 6);
    el('podbor-knig').innerHTML = knigi
      .map((k) => `<li><b>${esc(k.avtor)}, «${esc(k.nazvanie)}».</b> ${esc(k.epizody[0])}</li>`)
      .join('');
  };

  const obnovit = () => {
    const d = chitatPolya();
    const r = razobratChernovik(d);
    const rez = r.rezultat;
    const povt = r.povtory.length
      ? `<p class="itgs-povt">Часто повторяются: ${r.povtory.map((x) => `<b>${esc(x.slovo)}</b> (${x.skolko})`).join(', ')}. Проверьте, можно ли часть из них заменить.</p>`
      : '';
    const itogLabel = rez.zachet ? 'зачёт' : 'незачёт';
    const itogClass = rez.zachet ? 'itgs-ok' : 'itgs-bad';
    el('itog').innerHTML = `<p class="sk-itogo"><b>${slovTekst(r.slov)}</b> <span>${abzacyTekst(r.abzacy)} · по отметкам: <strong class="${itogClass}">${itogLabel}</strong></span></p>
      <p class="itgs-sovet itgs-st-${r.status}">${esc(r.sovet)}</p>
      <p class="itgs-prichina">${esc(rez.prichina)}</p>${povt}`;
    el('tema-spisok').value = temyPoRazdelu(d.razdel).some((x) => x.tekst === d.tema) ? d.tema : '';
    zapomnit(d);
  };

  const izmenit = (f) => () => { schitaem('itogsoch'); f?.(); obnovit(); };
  const vstavit = (tekst, sNovoy) => izmenit(() => {
    const ta = el('tekst');
    const v = ta.value.trimEnd();
    ta.value = v ? `${v}${sNovoy ? '\n\n' : ' '}${tekst}` : tekst;
    ta.focus();
  });

  // Свой текст без вопроса не стираем.
  const mozhnoSteret = (vopros) => {
    const t = el('tekst').value.trim();
    return !t || OBRAZCY.some((o) => o.abzacy.join('\n\n') === t) || window.confirm(vopros);
  };

  // Заполняем выпадающие списки вставок
  el('vst-sel').innerHTML = VSTUPLENIYA.map((x, i) => `<option value="${i}">${esc(x.tema)}</option>`).join('');
  el('sv-sel').innerHTML = SVYAZKI.map(([g, t], i) => `<option value="${i}">${esc(g)}: ${esc(t)}</option>`).join('');
  el('zak-sel').innerHTML = ZAKLYUCHENIYA.map((x, i) => `<option value="${i}">${esc(x.tema)}</option>`).join('');

  el('razdel').onchange = izmenit(obnovitTemy);
  el('tema-spisok').onchange = izmenit(() => {
    el('tema').value = el('tema-spisok').value;
    if (!el('tema').value) el('tema').focus();
  });
  el('tema').oninput = izmenit();
  el('tekst').oninput = izmenit();
  for (const id of Object.values(GALKI)) el(id).onchange = izmenit();

  el('vst-btn').onclick = () => vstavit(VSTUPLENIYA[Number(el('vst-sel').value) || 0].tekst, true)();
  el('sv-btn').onclick = () => vstavit(SVYAZKI[Number(el('sv-sel').value) || 0][1], false)();
  el('zak-btn').onclick = () => vstavit(ZAKLYUCHENIYA[Number(el('zak-sel').value) || 0].tekst, true)();

  el('primer-btn').onclick = () => {
    if (!mozhnoSteret('Заменить ваш черновик образцом?')) return;
    schitaem('itogsoch');
    const rid = el('razdel').value;
    const ob = obrazecPoTeme(el('tema').value) || OBRAZCY.find((o) => o.razdel === rid);
    el('razdel').value = ob.razdel;
    obnovitTemy();
    el('tema').value = ob.tema;
    el('tekst').value = ob.abzacy.join('\n\n');
    galki({ samostoyat: true, k1: true, k2: true, k3: true, k4: true, k5: true });
    obnovit();
  };
  el('ochistit').onclick = () => {
    if (!mozhnoSteret('Стереть черновик?')) return;
    schitaem('itogsoch');
    el('tekst').value = '';
    galki();
    obnovit();
  };

  // Фильтр банка книг
  const obnovitPodrazdelyFilter = () => {
    const rid = el('bk-razdel').value;
    const podrazdely = rid
      ? poluchitRazdel(rid).podrazdely
      : RAZDELY.flatMap((r) => r.podrazdely);
    el('bk-podrazdel').innerHTML = '<option value="">Все подразделы</option>' +
      podrazdely.map((p) => `<option value="${esc(p.id)}">${esc(p.id)} ${esc(p.nazvanie)}</option>`).join('');
  };
  const filtrKnig = () => {
    const matched = new Set(
      podobratKnigi({
        razdel: el('bk-razdel').value,
        podrazdel: el('bk-podrazdel').value,
        poisk: el('bk-poisk').value,
      }).map((k) => k.id),
    );
    let vidno = 0;
    root.querySelectorAll('.itgs-book').forEach((card) => {
      const ok = matched.has(card.dataset.id);
      card.hidden = !ok;
      if (ok) vidno += 1;
    });
    el('bk-schet').textContent = vidno ? `Показано: ${knigTekst(vidno)} из ${KNIGI.length}.` : 'По вашему запросу книги не найдены.';
  };
  el('bk-razdel').onchange = () => { obnovitPodrazdelyFilter(); filtrKnig(); };
  el('bk-podrazdel').onchange = filtrKnig;
  el('bk-poisk').oninput = filtrKnig;
  obnovitPodrazdelyFilter();
  filtrKnig();

  // Тренажёр: три набора заданий, в каждом задании один верный ответ.
  const NABORY_ZADANIY = {
    dovod: TRENAZHER_DOVOD.map((z) => ({ usl: `<p><b>Тема:</b> ${esc(z.tema)}</p><p><b>Довод:</b> ${esc(z.kniga)}</p>`, varianty: ['Подходит', 'Не подходит'], verno: z.podhodit ? 0 : 1, podskazka: z.podskazka, razbor: esc(z.razbor) })),
    logika: TRENAZHER_LOGIKA.map((z) => ({ usl: `<p><b>Фрагмент.</b> ${esc(z.fragment)}</p>`, varianty: z.varianty, verno: z.verno, podskazka: z.podskazka, razbor: `${esc(z.oshibka)} <b>Лучше так:</b> ${esc(z.ispravlenie)}` })),
    shtamp: TRENAZHER_SHTAMP.map((z) => ({ usl: `<p><b>Штамп.</b> ${esc(z.shtamp)}</p>`, varianty: z.varianty, verno: z.verno, podskazka: z.podskazka, razbor: esc(z.pochemu) })),
  };
  const zadaniya = () => NABORY_ZADANIY[el('tr-mode').value];
  const pokazatTrenazher = () => {
    el('tr-itog').textContent = '';
    el('tr-list').innerHTML = zadaniya().map((z, i) => `
      <div class="itgs-zad" id="ig-td-${i}" role="group" aria-label="Задание ${i + 1}">
        <p class="itgs-nomer">Задание ${i + 1}</p>
        ${z.usl}
        <div class="itgs-opts">${z.varianty.map((v, j) => `<label class="itgs-check"><input type="radio" name="ig-td-${i}" value="${j}"> <span>${esc(v)}</span></label>`).join('')}</div>
        <details class="itgs-hint-det"><summary>Подсказка</summary><p>${esc(z.podskazka)}</p></details>
        <div class="itgs-razb-slot"></div>
      </div>`).join('');
  };
  el('tr-mode').onchange = () => { schitaem('itogsoch'); pokazatTrenazher(); };
  el('tr-check').onclick = () => {
    schitaem('itogsoch');
    let verno = 0;
    zadaniya().forEach((z, i) => {
      const box = el(`td-${i}`);
      const val = box.querySelector('input:checked')?.value;
      const ok = val !== undefined && Number(val) === z.verno;
      if (ok) verno += 1;
      box.classList.toggle('itgs-da', ok);
      box.classList.toggle('itgs-net', !ok);
      box.querySelector('.itgs-razb-slot').innerHTML = `<p class="itgs-razb"><b>${ok ? 'Верно.' : val === undefined ? 'Ответ не выбран.' : 'Пока неточно.'}</b> ${ok ? '' : `Правильный ответ: «${esc(z.varianty[z.verno].replace(/[.!]$/, ''))}». `}${z.razbor}</p>`;
    });
    el('tr-itog').innerHTML = `<p class="sk-itogo">Верных ответов: ${verno} из ${zadaniya().length}</p>`;
  };
  el('tr-snova').onclick = () => { schitaem('itogsoch'); pokazatTrenazher(); };
  pokazatTrenazher();

  // Скачать PDF
  const shrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  el('pdf').onclick = async () => {
    schitaem('itogsoch');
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
      const d = chitatPolya();
      const bytes = await listyPdf(stranicyPdf(d), shrifty, 'Итоговое сочинение 2026/27: черновик');
      savePdf(bytes, 'itogovoe-sochinenie-chernovik.pdf', el('pdf'));
      st.textContent = 'Файл PDF готов.';
    } catch {
      st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или возьмите печатные листы ниже.';
    } finally {
      el('pdf').disabled = false;
    }
  };

  const bylo = vspomnit();
  if (bylo && typeof bylo === 'object') {
    el('razdel').value = poluchitRazdel(bylo.razdel).id;
    el('tema').value = String(bylo.tema ?? '').slice(0, 300);
    el('tekst').value = String(bylo.chernovik ?? '').slice(0, 8000);
    galki(bylo.proverka ?? {});
  }
  obnovitTemy();
  obnovit();
  gotovo('itogsoch');
}
