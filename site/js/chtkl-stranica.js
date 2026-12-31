// Страницы «Тесты по литературному чтению 2, 3 и 4 класс»: тест по разделам и «Прочитай и ответь».
import { esc, razdelInfo, sobratTest, tekstyKlassa } from './engine/chtkl.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('chtkl');
if (root) {
  const klass = Number(root.dataset.klass);
  const el = (id) => document.getElementById(`ck-${id}`);

  const razdelSel = el('razdel');
  const dlinaSel = el('dlina');
  const testPole = el('test-pole');
  const schetEl = el('schet');
  const itogEl = el('itog');
  const snovaBtn = el('snova');

  let partiya = 1;
  let voprosy = [];
  let otvety = [];

  const renderItog = () => {
    const otvecheno = otvety.filter((x) => x !== null).length;
    const verno = otvety.filter((x, i) => x === voprosy[i].verno).length;
    schetEl.textContent = `Отвечено: ${otvecheno} из ${voprosy.length}. Верно: ${verno}`;
    if (otvecheno < voprosy.length) {
      itogEl.innerHTML = '';
      return;
    }
    const slabyeMap = new Map();
    voprosy.forEach((q, i) => {
      if (otvety[i] !== q.verno) {
        const cur = slabyeMap.get(q.razdel) ?? { k: q.razdel, nazv: q.razdelNazv, n: 0 };
        cur.n += 1;
        slabyeMap.set(q.razdel, cur);
      }
    });
    const slabye = [...slabyeMap.values()].sort((a, b) => b.n - a.n);
    const povtor = slabye.length
      ? `<p>Что стоит перечитать: ${slabye.map((x) => `<b>${esc(x.nazv)}</b>`).join(', ')}.</p>`
      : '<p>Все ответы верные! Можно выбрать другой раздел или прочитать новый текст ниже.</p>';
    itogEl.innerHTML = `<div class="chtk-itog-ramka"><p class="sk-itogo">Верно ${verno} из ${voprosy.length}</p>${povtor}</div>`;
  };

  const renderTest = () => {
    const r = razdelSel ? razdelSel.value : 'vse';
    const d = dlinaSel ? Number(dlinaSel.value) : 10;
    voprosy = sobratTest(klass, r, d, partiya);
    otvety = Array(voprosy.length).fill(null);

    const pod = r === 'vse' ? 'Все разделы программы' : (razdelInfo(r)?.n ?? 'Раздел');
    const html = [`<p class="chtk-meta">Раздел: <b>${esc(pod)}</b>. Вопросов: <b>${voprosy.length}</b>.</p>`];
    voprosy.forEach((q, i) => {
      const bukvy = ['А', 'Б', 'В', 'Г'];
      const knopki = q.otvety.map((txt, oi) => `<button type="button" class="chtk-var" data-qi="${i}" data-oi="${oi}"><b>${bukvy[oi]})</b> ${esc(txt)}</button>`).join('');
      html.push(
        `<div class="chtk-vopr" id="ck-q${i + 1}">` +
        `<p class="chtk-q">${i + 1}. ${esc(q.vopros)}</p>` +
        `<div class="chtk-vars">${knopki}</div>` +
        `<details class="chtk-podsk"><summary>Подсказка</summary><p>${esc(q.podskazka)}</p></details>` +
        `<div class="chtk-razbor" id="ck-r${i + 1}" hidden></div>` +
        `</div>`
      );
    });
    testPole.innerHTML = html.join('');
    renderItog();
  };

  testPole.addEventListener('click', (e) => {
    const btn = e.target.closest('button.chtk-var');
    if (!btn) return;
    schitaem('chtkl');
    const qi = Number(btn.dataset.qi);
    const oi = Number(btn.dataset.oi);
    if (otvety[qi] !== null) return;
    otvety[qi] = oi;
    const q = voprosy[qi];
    const ok = oi === q.verno;
    const box = btn.closest('.chtk-vopr');
    box.querySelectorAll('button.chtk-var').forEach((b) => {
      const bi = Number(b.dataset.oi);
      b.disabled = true;
      if (bi === q.verno) b.classList.add('chtk-da');
      else if (bi === oi && !ok) b.classList.add('chtk-net');
    });
    const rBox = el(`r${qi + 1}`);
    rBox.hidden = false;
    rBox.className = `chtk-razbor ${ok ? 'chtk-razbor-da' : 'chtk-razbor-net'}`;
    rBox.innerHTML = `<p><b>${ok ? 'Верно!' : 'Неверно.'}</b> ${ok ? '' : `Правильный ответ: <b>${esc(q.otvety[q.verno])}</b>. `}${esc(q.poyasnenie)}</p>`;
    renderItog();
  });

  if (razdelSel) razdelSel.addEventListener('change', () => { schitaem('chtkl'); partiya += 1; renderTest(); });
  if (dlinaSel) dlinaSel.addEventListener('change', () => { schitaem('chtkl'); partiya += 1; renderTest(); });
  if (snovaBtn) snovaBtn.addEventListener('click', () => { schitaem('chtkl'); partiya += 1; renderTest(); testPole.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  // «Прочитай и ответь»
  const teksty = tekstyKlassa(klass);
  const tSel = el('tekst-vybor');
  const tPole = el('tekst-pole');
  let tOtvety = [];
  let tCur = teksty[0];

  const renderTekst = () => {
    const id = tSel ? tSel.value : teksty[0]?.id;
    tCur = teksty.find((x) => x.id === id) ?? teksty[0];
    if (!tCur || !tPole) return;
    tOtvety = Array(tCur.voprosy.length).fill(null);
    const bukvy = ['А', 'Б', 'В', 'Г'];
    const vHtml = tCur.voprosy.map((q, qi) => {
      const knopki = q.otvety.map((txt, oi) => `<button type="button" class="chtk-var" data-tqi="${qi}" data-toi="${oi}"><b>${bukvy[oi]})</b> ${esc(txt)}</button>`).join('');
      return (
        `<div class="chtk-vopr" id="ck-tq${qi + 1}">` +
        `<p class="chtk-q">${qi + 1}. ${esc(q.vopros)}</p>` +
        `<div class="chtk-vars">${knopki}</div>` +
        `<details class="chtk-podsk"><summary>Подсказка</summary><p>${esc(q.podskazka)}</p></details>` +
        `<div class="chtk-razbor" id="ck-tr${qi + 1}" hidden></div>` +
        `</div>`
      );
    }).join('');
    tPole.innerHTML =
      `<div class="chtk-tekst-card"><h3>${esc(tCur.nazv)}</h3><p class="chtk-tekst-meta">Объём: ${tCur.slov} слов</p><p class="chtk-tekst-body">${esc(tCur.tekst)}</p></div>` +
      `<p class="chtk-schet" id="ck-tschet">Отвечено: 0 из ${tCur.voprosy.length}. Верно: 0</p>` +
      vHtml;
  };

  if (tPole) {
    tPole.addEventListener('click', (e) => {
      const btn = e.target.closest('button.chtk-var');
      if (!btn || !tCur) return;
      schitaem('chtkl');
      const qi = Number(btn.dataset.tqi);
      const oi = Number(btn.dataset.toi);
      if (tOtvety[qi] !== null) return;
      tOtvety[qi] = oi;
      const q = tCur.voprosy[qi];
      const ok = oi === q.verno;
      const box = btn.closest('.chtk-vopr');
      box.querySelectorAll('button.chtk-var').forEach((b) => {
        const bi = Number(b.dataset.toi);
        b.disabled = true;
        if (bi === q.verno) b.classList.add('chtk-da');
        else if (bi === oi && !ok) b.classList.add('chtk-net');
      });
      const rBox = el(`tr${qi + 1}`);
      rBox.hidden = false;
      rBox.className = `chtk-razbor ${ok ? 'chtk-razbor-da' : 'chtk-razbor-net'}`;
      rBox.innerHTML = `<p><b>${ok ? 'Верно!' : 'Неверно.'}</b> ${ok ? '' : `Правильный ответ: <b>${esc(q.otvety[q.verno])}</b>. `}${esc(q.poyasnenie)}</p>`;
      const otv = tOtvety.filter((x) => x !== null).length;
      const ver = tOtvety.filter((x, i) => x === tCur.voprosy[i].verno).length;
      const ts = el('tschet');
      if (ts) ts.textContent = `Отвечено: ${otv} из ${tCur.voprosy.length}. Верно: ${ver}`;
    });
  }
  if (tSel) tSel.addEventListener('change', () => { schitaem('chtkl'); renderTekst(); });

  renderTest();
  renderTekst();
  gotovo('chtkl');
}
