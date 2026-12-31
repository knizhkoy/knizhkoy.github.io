// Онлайн-тесты 6 класс: тренажёр с разбором, контрольная для класса в PDF, режим «На время».
import {
  PREDMETY,
  zagruzitPredmet,
  esc,
  vybratVoprosy,
  otmetka,
  proveritOtvet,
  bukvaOtvet,
  slovaVoprosov,
  slovaVernyh,
  slovaOshibok,
  sostavitKontrolnuyu,
} from './engine/test6.js';
import { shrift } from './engine/holst.js';

const BUKVY = ['А', 'Б', 'В', 'Г'];
const $ = (id) => document.getElementById(id);

let otpravleno = false;
let goal = () => {};
const nachali = () => {
  if (!otpravleno) {
    otpravleno = true;
    goal('play', { igra: 'test6' });
  }
};

function nazvPredmeta(id) {
  return PREDMETY.find((p) => p.id === id)?.nazv ?? id;
}

function temyOpcii(predmetId, sVse = true) {
  const p = PREDMETY.find((x) => x.id === predmetId);
  const start = sVse ? '<option value="vse">Всё вместе</option>' : '';
  return start + (p?.temy ?? []).map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('');
}

function init(root) {
  const predmetyOpt = PREDMETY.map((p) => `<option value="${esc(p.id)}">${esc(p.nazv)}</option>`).join('');
  const luchshie = new Map();

  // --- Состояние тренажёра ---
  let tekVoprosy = [];
  let tekIdx = 0;
  let otvety = [];
  let oshibki = [];
  let rezhimRazbora = 'srazu';
  let otvecheno = false;
  let tekPredmetId = 'istoriya-sv';
  let tekTemaId = 'vse';

  // --- Состояние «На время» ---
  let vremyaBaza = [];
  let vremyaIdx = 0;
  let vremyaVerno = 0;
  let vremyaVsego = 0;
  let vremyaOstalos = 60;
  let tajmerId = null;

  const selPredmet = $('t6-predmet');
  const selTema = $('t6-tema');
  const selKol = $('t6-kol');
  const selRezhim = $('t6-rezhim');
  const btnStart = $('t6-start');
  const ekran = $('t6-ekran');
  const status = $('t6-status');
  const luchshiyBlok = $('t6-luchshiy');

  const kPredmet = $('t6-k-predmet');
  const kTema = $('t6-k-tema');
  const kKol = $('t6-k-kol');
  const kVar = $('t6-k-var');
  const kPartiya = $('t6-k-partiya');
  const kPdf = $('t6-k-pdf');
  const kStatus = $('t6-k-status');

  const vPredmet = $('t6-v-predmet');
  const vStart = $('t6-v-start');
  const vStop = $('t6-v-stop');
  const vEkran = $('t6-v-ekran');
  const vStatus = $('t6-v-status');

  if (selPredmet) selPredmet.innerHTML = predmetyOpt;
  if (kPredmet) kPredmet.innerHTML = predmetyOpt;
  if (vPredmet) vPredmet.innerHTML = predmetyOpt;
  if (selTema) selTema.innerHTML = temyOpcii(selPredmet?.value ?? 'istoriya-sv');
  if (kTema) kTema.innerHTML = temyOpcii(kPredmet?.value ?? 'istoriya-sv');

  function obnovitLuchshiy() {
    if (!luchshiyBlok) return;
    const key = `${tekPredmetId}:${tekTemaId}`;
    const rec = luchshie.get(key);
    luchshiyBlok.textContent = rec
      ? `Лучший результат за сеанс: ${rec.verno} из ${rec.vsego} (отметка ${rec.ball}).`
      : 'Выберите предмет, тему и нажмите «Начать тест».';
  }

  function pokazatVopros() {
    const q = tekVoprosy[tekIdx];
    if (!q) { pokazatItog(); return; }
    otvecheno = false;
    const frazaHtml = q.fraza ? `<p class="mr-fraza">${q.fraza}</p>` : '';
    const knopki = q.varianty.map((v, i) =>
      `<button type="button" class="t6-var" data-i="${i}"><span class="t6-bukva">${BUKVY[i]}</span><span>${esc(v)}</span></button>`
    ).join('');
    ekran.innerHTML =
      `<div class="t6-shapka"><span>Вопрос ${tekIdx + 1} из ${tekVoprosy.length}</span><span>${esc(nazvPredmeta(tekPredmetId))}</span></div>` +
      frazaHtml +
      `<p class="t6-vopros">${esc(q.vopros)}</p>` +
      `<div class="t6-varianty" role="group" aria-label="Варианты ответа">${knopki}</div>` +
      `<div id="t6-razbor-blok" class="t6-razbor t6-skrito" hidden></div>` +
      `<div class="t6-knopki"><button type="button" class="btn primary t6-skrito" id="t6-dalshe" hidden>${tekIdx + 1 < tekVoprosy.length ? 'Следующий вопрос' : 'Показать итог'}</button></div>`;
    status.textContent = `Идёт тест: ${slovaVoprosov(tekVoprosy.length)}.`;
  }

  function obrabotatOtvet(vybrano) {
    if (otvecheno) return;
    nachali();
    otvecheno = true;
    const q = tekVoprosy[tekIdx];
    const verno = proveritOtvet(q, vybrano);
    otvety.push({ q, vybrano, verno });
    if (!verno) oshibki.push(q);

    const buttons = ekran.querySelectorAll('.t6-var');
    buttons.forEach((btn) => {
      const idx = Number(btn.dataset.i);
      btn.disabled = true;
      if (rezhimRazbora === 'srazu') {
        if (idx === q.otv) btn.classList.add('t6-verno');
        else if (idx === vybrano && !verno) btn.classList.add('t6-neverno');
      } else if (idx === vybrano) {
        btn.classList.add('t6-vybrano');
      }
    });

    const razbor = $('t6-razbor-blok');
    if (rezhimRazbora === 'srazu' && razbor) {
      razbor.hidden = false;
      razbor.className = `t6-razbor ${verno ? 't6-da' : 't6-net'}`;
      razbor.innerHTML = `<strong>${verno ? 'Верно.' : `Неверно. Правильный ответ: ${BUKVY[q.otv]}.`}</strong> ${esc(q.poyasnenie)}`;
    }
    const dalshe = $('t6-dalshe');
    if (dalshe) {
      dalshe.hidden = false;
      dalshe.focus({ preventScroll: true });
    }
  }

  function pokazatItog() {
    const vsego = otvety.length;
    const verno = otvety.filter((x) => x.verno).length;
    const o = otmetka(verno, vsego);
    const key = `${tekPredmetId}:${tekTemaId}`;
    const prev = luchshie.get(key);
    if (!prev || verno / vsego >= prev.verno / prev.vsego) {
      luchshie.set(key, { verno, vsego, ball: o.ball });
    }
    obnovitLuchshiy();

    let sp = '';
    if (oshibki.length) {
      sp = `<p><strong>Разбор ошибок (${slovaOshibok(oshibki.length)}):</strong></p><ul class="t6-spisok-osh">` +
        oshibki.map((q) => `<li><b>${esc(q.vopros)}</b> Верно: ${esc(q.varianty[q.otv])}. ${esc(q.poyasnenie)}</li>`).join('') +
        '</ul>';
    } else if (rezhimRazbora === 'konec') {
      sp = '<p>Ни одной ошибки.</p>';
    }

    ekran.innerHTML =
      `<p class="t6-itog-ball">Отметка: ${o.ball} – ${esc(o.slovo)}</p>` +
      `<p>Результат: ${slovaVernyh(verno)} из ${vsego}.</p>` +
      sp +
      `<div class="t6-knopki">` +
      `<button type="button" class="btn primary" id="t6-zanovo">Пройти ещё раз</button>` +
      (oshibki.length ? ' <button type="button" class="btn" id="t6-povtor">Повторить ошибки</button>' : '') +
      `</div>`;
    status.textContent = `Тест завершён: ${verno} из ${vsego}, отметка ${o.ball}.`;
  }

  async function zapustitTest(tolkoOshibki = false) {
    nachali();
    tekPredmetId = selPredmet.value;
    tekTemaId = selTema.value;
    rezhimRazbora = selRezhim.value;
    otvety = [];
    tekIdx = 0;

    if (tolkoOshibki && oshibki.length) {
      tekVoprosy = [...oshibki];
      oshibki = [];
      pokazatVopros();
      return;
    }

    oshibki = [];
    status.textContent = 'Загружаем вопросы…';
    try {
      const baza = await zagruzitPredmet(tekPredmetId);
      const n = Number(selKol.value) || 10;
      tekVoprosy = vybratVoprosy(baza, tekTemaId, n);
      pokazatVopros();
    } catch {
      status.textContent = 'Не получилось загрузить вопросы. Попробуйте ещё раз.';
    }
  }

  selPredmet?.addEventListener('change', () => {
    tekPredmetId = selPredmet.value;
    selTema.innerHTML = temyOpcii(tekPredmetId);
    tekTemaId = 'vse';
    obnovitLuchshiy();
  });
  selTema?.addEventListener('change', () => {
    tekTemaId = selTema.value;
    obnovitLuchshiy();
  });
  btnStart?.addEventListener('click', () => zapustitTest(false));
  ekran?.addEventListener('click', (e) => {
    const vBtn = e.target.closest('.t6-var');
    if (vBtn) { obrabotatOtvet(Number(vBtn.dataset.i)); return; }
    if (e.target.closest('#t6-dalshe')) { tekIdx++; pokazatVopros(); return; }
    if (e.target.closest('#t6-zanovo')) { zapustitTest(false); return; }
    if (e.target.closest('#t6-povtor')) { zapustitTest(true); }
  });

  // --- Помощник 2: Контрольная для класса ---
  kPredmet?.addEventListener('change', () => {
    kTema.innerHTML = temyOpcii(kPredmet.value);
  });
  kPdf?.addEventListener('click', async () => {
    nachali();
    kPdf.disabled = true;
    kStatus.textContent = 'Собираем PDF…';
    try {
      const baza = await zagruzitPredmet(kPredmet.value);
      const tema = kTema.value;
      const otb = tema === 'vse' ? baza : baza.filter((q) => q.tema === tema);
      const nazvTemy = kTema.options[kTema.selectedIndex]?.textContent ?? 'Всё вместе';
      const stranicy = sostavitKontrolnuyu(otb, {
        nazvPredmeta: nazvPredmeta(kPredmet.value),
        nazvTemy,
        kolVoprosov: Number(kKol.value) || 10,
        variantov: Number(kVar.value) || 2,
        nomerPartii: Number(kPartiya.value) || 1,
      });
      const [{ listyPdf }, fReg, fBold, { savePdf }] = await Promise.all([
        import('./engine/list-pdf.js'),
        shrift('Regular'),
        shrift('Bold'),
        import('./save-pdf.js'),
      ]);
      const pdfBytes = await listyPdf(stranicy, [fReg, fBold], `Контрольная – ${nazvPredmeta(kPredmet.value)}`);
      await savePdf(pdfBytes, `kontrolnaya-6-klass-${kPredmet.value}.pdf`, kPdf);
      kStatus.textContent = `Готово: страниц ${stranicy.length}. Файл скачивается.`;
      goal('download', { mode: 'test6-kontrolnaya', pages: stranicy.length });
    } catch {
      kStatus.textContent = 'Не получилось собрать PDF. Проверьте настройки и попробуйте ещё раз.';
    } finally {
      kPdf.disabled = false;
    }
  });

  // --- Помощник 3: На время (60 секунд) ---
  function pokazatVremyaVopros() {
    if (vremyaOstalos <= 0 || !vremyaBaza.length) { zavershitVremya(); return; }
    const q = vremyaBaza[vremyaIdx % vremyaBaza.length];
    const frazaHtml = q.fraza ? `<p class="mr-fraza">${q.fraza}</p>` : '';
    const knopki = q.varianty.map((v, i) =>
      `<button type="button" class="t6-var" data-vi="${i}"><span class="t6-bukva">${BUKVY[i]}</span><span>${esc(v)}</span></button>`
    ).join('');
    vEkran.innerHTML =
      `<div class="t6-shapka"><span class="t6-tajmer" id="t6-tajmer">${vremyaOstalos} с</span><span>Верно: ${vremyaVerno} из ${vremyaVsego}</span></div>` +
      frazaHtml +
      `<p class="t6-vopros">${esc(q.vopros)}</p>` +
      `<div class="t6-varianty">${knopki}</div>`;
  }

  function zavershitVremya() {
    if (tajmerId) { clearInterval(tajmerId); tajmerId = null; }
    if (vStop) vStop.hidden = true;
    if (vStart) vStart.hidden = false;
    vEkran.innerHTML = `<p class="t6-itog-ball">Время вышло: ${slovaVernyh(vremyaVerno)}</p><p>Ответов всего: ${vremyaVsego}. Нажмите «Старт на минуту», чтобы попробовать ещё раз.</p>`;
    vStatus.textContent = `За минуту дано верных ответов: ${vremyaVerno} из ${vremyaVsego}.`;
  }

  vStart?.addEventListener('click', async () => {
    nachali();
    vStatus.textContent = 'Загружаем вопросы…';
    try {
      const baza = await zagruzitPredmet(vPredmet.value);
      vremyaBaza = vybratVoprosy(baza, 'vse', baza.length);
      vremyaIdx = 0; vremyaVerno = 0; vremyaVsego = 0; vremyaOstalos = 60;
      vStart.hidden = true; vStop.hidden = false;
      vStatus.textContent = 'Идёт отсчёт: 60 секунд.';
      pokazatVremyaVopros();
      if (tajmerId) clearInterval(tajmerId);
      tajmerId = setInterval(() => {
        vremyaOstalos--;
        const t = $('t6-tajmer');
        if (t) t.textContent = `${vremyaOstalos} с`;
        if (vremyaOstalos <= 0) zavershitVremya();
      }, 1000);
    } catch {
      vStatus.textContent = 'Не получилось загрузить вопросы.';
    }
  });
  vStop?.addEventListener('click', () => zavershitVremya());
  vEkran?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vi]');
    if (!btn || !tajmerId) return;
    const q = vremyaBaza[vremyaIdx % vremyaBaza.length];
    vremyaVsego++;
    if (proveritOtvet(q, Number(btn.dataset.vi))) vremyaVerno++;
    vremyaIdx++;
    pokazatVremyaVopros();
  });

  // Начальный видимый экран при открытии
  obnovitLuchshiy();
  ekran.innerHTML = `<p>Доступно предметов: 8 (включая историю Средних веков и историю России). Всего вопросов: 560. Выберите тему выше и нажмите «Начать тест».</p>`;
  status.textContent = 'Готово к запуску: 560 вопросов с ответами и разбором.';
  kStatus.textContent = 'Укажите число вопросов и вариантов, затем скачайте PDF.';
  vStatus.textContent = '60 секунд на быстрые ответы по выбранному предмету.';
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('test6');
  if (root) {
    import('./stats.js').then((m) => { goal = m.goal; }).catch(() => {}).finally(() => init(root));
  }
}
