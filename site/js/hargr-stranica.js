// Страница «Характеристика героя»: помощник с черновиком и PDF, поиск по чертам характера и тренажёр.
import { GRUPPY_SLOV, KLASSY, POLYA_POMOSHCHNIKA, REZHIMY, ZADANIYA, nachalnyeOtvety, poiskBank, proveritOtvet, slovTekst, sobratChernovik, stranicyPdf } from './engine/hargr.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('hargr');
if (root) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`hg-${id}`);
  const izmenit = (f) => (e) => { schitaem('hargr'); f(e); };

  /* ---------- Помощник ---------- */
  // Для каждого вида свои ответы: при переключении ничего не теряется.
  const otvety = Object.fromEntries(Object.keys(POLYA_POMOSHCHNIKA).map((v) => [v, nachalnyeOtvety(v)]));
  const vid = () => el('vid').value;
  const moi = () => otvety[vid()];
  const chernovik = () => sobratChernovik({ klass: el('klass').value, vid: vid(), otvety: moi() });
  const DLINNYE = ['vnesh', 'rech', 'postupok1', 'postupok2', 'drugie', 'mnenie'];

  const polya = () => {
    el('polya').innerHTML = POLYA_POMOSHCHNIKA[vid()].map(([k, nazv, , ph]) => {
      const obshchee = `id="hg-f-${k}" data-k="${k}" placeholder="${esc(ph)}"`;
      const v = esc(moi()[k] ?? '');
      return `<div class="hrgr-pole"><label for="hg-f-${k}">${esc(nazv)}</label>${DLINNYE.includes(k)
        ? `<textarea ${obshchee} rows="3" maxlength="600">${v}</textarea>`
        : `<input ${obshchee} type="text" maxlength="160" autocomplete="off" value="${v}">`}</div>`;
    }).join('');
  };
  const obnovit = () => {
    const r = chernovik();
    const klass = KLASSY.find(([k]) => k === el('klass').value)[1].replace('класс', 'класса');
    el('otvet').innerHTML = `<p class="hrgr-stat"><b>${slovTekst(r.slov)}</b>, для ${klass} обычно ${r.min}–${r.max}</p>
      <p class="hrgr-sovet hrgr-st-${r.status}">${esc(r.sovet)}</p>
      ${r.tekst ? `<div class="hrgr-chernovik">${esc(r.tekst)}</div>` : ''}
      ${r.tekst && r.neHvataet.length ? `<p class="hrgr-nedost">Ещё не заполнено: ${esc(r.neHvataet.join(', '))}.</p>` : ''}`;
  };
  // Свои ответы без вопроса не стираем.
  const svoi = () => { const o = nachalnyeOtvety(vid()); return Object.entries(moi()).some(([k, v]) => v.trim() && v !== o[k]); };
  const zamenit = (na, vopros) => izmenit(() => {
    if (svoi() && !window.confirm(vopros)) return;
    otvety[vid()] = na();
    polya();
    obnovit();
  });

  el('klass').onchange = izmenit(obnovit);
  el('vid').onchange = izmenit(() => { polya(); obnovit(); });
  el('polya').oninput = izmenit((e) => {
    const k = e.target.dataset?.k;
    if (!k) return;
    moi()[k] = e.target.value;
    obnovit();
  });
  el('ochistit').onclick = zamenit(() => ({}), 'Стереть ваши ответы?');
  el('obrazec').onclick = zamenit(() => nachalnyeOtvety(vid()), 'Заменить ваши ответы образцом?');

  el('kopirovat').onclick = izmenit(async () => {
    const { tekst } = chernovik();
    const st = el('status');
    if (!tekst) { st.textContent = 'Сначала заполните хотя бы одно поле.'; return; }
    try {
      await navigator.clipboard.writeText(tekst);
      st.textContent = 'Текст скопирован.';
    } catch {
      st.textContent = 'Скопировать не получилось: выделите текст в рамке и скопируйте сами.';
    }
  });

  const shrift = async (v) => {
    const r = await fetch(`../../fonts/PTSans-${v}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  el('pdf').onclick = izmenit(async () => {
    const st = el('status');
    const { tekst } = chernovik();
    if (!tekst) { st.textContent = 'Сначала заполните хотя бы имя героя и поступок.'; return; }
    el('pdf').disabled = true;
    st.textContent = 'Собираем лист А4…';
    try {
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), shrift('Regular'), shrift('Bold')]);
      const pages = stranicyPdf({ klass: el('klass').value, vid: vid(), geroi: moi().geroy, proizvedenie: moi().proizv, chernovik: tekst });
      savePdf(await listyPdf(pages, shrifty, 'Характеристика героя: черновик'), 'harakteristika-geroya.pdf', el('pdf'));
      st.textContent = 'Файл PDF готов.';
    } catch {
      st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или возьмите бланк ниже, в листах для печати.';
    } finally {
      el('pdf').disabled = false;
    }
  });

  /* ---------- Черты характера ---------- */
  const gruppa = Object.fromEntries(GRUPPY_SLOV);
  const POKAZAT = 12;
  let vse = false;
  const bank = () => {
    const a = poiskBank(el('bank-poisk').value, el('bank-gruppa').value);
    const vidno = vse ? a : a.slice(0, POKAZAT);
    el('bank-schet').textContent = a.length ? `Найдено: ${a.length}` : 'Такого слова в списке нет. Попробуйте ввести только начало или выберите все группы.';
    el('bank-rez').innerHTML = vidno.map((x) => `<div class="hrgr-kart"><b>${esc(x.slovo)}</b> <span class="hrgr-melko">${esc(gruppa[x.gruppa])}</span><br>${esc(x.znach)}<br><span class="hrgr-melko">Поступок: ${esc(x.postupok)}.</span></div>`).join('');
    el('bank-eshche').hidden = vidno.length === a.length;
  };
  const iskat = izmenit(() => { vse = false; bank(); });
  el('bank-poisk').oninput = iskat;
  el('bank-gruppa').onchange = iskat;
  el('bank-eshche').onclick = izmenit(() => { vse = true; bank(); });

  /* ---------- Тренажёр ---------- */
  let nomer = 0;
  const vypolneno = {};
  const zadanie = () => {
    const rezhim = el('tren-vid').value;
    const spisok = ZADANIYA.filter((z) => z.vid === rezhim);
    const z = spisok[nomer % spisok.length];
    const schet = () => { el('tren-schet').textContent = `Задание ${(nomer % spisok.length) + 1} из ${spisok.length}, верно с первого раза: ${spisok.filter((x) => vypolneno[x.id] === true).length}`; };
    schet();
    el('tren-okno').innerHTML = `<p class="hrgr-melko">${esc(REZHIMY.find(([k]) => k === rezhim)[2])}</p>
      <p id="hg-tren-vopros"><b>${esc(z.vopros)}</b></p>
      <div class="hrgr-varianty" role="radiogroup" aria-labelledby="hg-tren-vopros">${z.varianty.map((v, i) => `<label class="hrgr-radio"><input type="radio" name="hg-tren-v" value="${i}"> <span>${esc(v)}</span></label>`).join('')}</div>
      <div id="hg-tren-otvet" role="status"></div>
      <div class="hrgr-knopki"><button type="button" class="btn primary" id="hg-tren-prov">Проверить</button><button type="button" class="btn" id="hg-tren-podsk">Подсказка</button><button type="button" class="btn" id="hg-tren-sled">Следующее</button></div>`;
    const skazat = (kl, t) => { el('tren-otvet').innerHTML = `<p class="hrgr-razbor ${kl}">${t}</p>`; };
    el('tren-prov').onclick = izmenit(() => {
      const v = el('tren-okno').querySelector('input:checked');
      if (!v) { skazat('', 'Сначала выберите ответ.'); return; }
      const r = proveritOtvet(z, v.value);
      vypolneno[z.id] ??= r.ok;
      schet();
      skazat(r.ok ? 'hrgr-ok' : 'hrgr-net', `<b>${r.ok ? 'Верно.' : `Пока нет. Верный ответ: ${esc(r.vernyyTekst.replace(/\.$/, ''))}.`}</b> ${esc(r.poyasnenie)}`);
    });
    el('tren-podsk').onclick = izmenit(() => skazat('', esc(z.podskazka)));
    el('tren-sled').onclick = izmenit(() => { nomer += 1; zadanie(); });
  };
  el('tren-vid').onchange = izmenit(() => { nomer = 0; zadanie(); });

  // Ссылка на образец открывает его, даже если он свёрнут.
  const otkryt = () => { const d = document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') d.open = true; };
  window.addEventListener('hashchange', otkryt);

  polya();
  obnovit();
  bank();
  zadanie();
  otkryt();
  gotovo('hargr');
}
