// Страница «Как быстро выучить стих»: тренажёр с 6 шагами, режимы «снежный ком» и «с конца»,
// план по времени, фильтр стихов, PDF клеток для рисунков и самопроверка.
import {
  chisloStrof,
  esc,
  listyRisunkovData,
  naytiStih,
  planUcheniya,
  PROVERKA_VOPROSY,
  razbitNaStrofy,
  SHAGI_TREN,
  shagInfo,
  skl,
  skrytStroki,
  sostavitShagiRezhima,
  STIHI,
  vseStroki,
} from './engine/vyust.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('vyust');
if (root) {
  const el = (id) => document.getElementById(`vs-${id}`);

  // ---------- Тренажёр ----------
  const stihSel = el('stih-vybor');
  const tekstPole = el('tekst');
  const rezhimSel = el('rezhim');
  const shagSel = el('shag');
  const golosBtn = el('golos');
  const trenPole = el('tren-pole');
  const trenMeta = el('tren-meta');
  const trenItog = el('tren-itog');
  const nazadBtn = el('nazad');
  const dalsheBtn = el('dalshe');
  const sbrosBtn = el('sbros');
  const planSrok = el('srok');
  const planStrof = el('strof');
  const planOtvet = el('plan-otvet');

  let tekGruppa = 0;
  let otkrytye = new Set(); // индексы строк, открытых на шаге 6
  let podskazki = new Map(); // текст строки -> число подсказок
  let pomnyu = new Set(); // текст строки -> отмечена «Помню»
  let zaversheno = false;

  const tekTekst = () => tekstPole?.value ?? '';
  const tekStrofy = () => razbitNaStrofy(tekTekst());
  const tekGruppy = () => sostavitShagiRezhima(tekStrofy(), rezhimSel?.value ?? 'strofy');

  const syncStrofPlan = () => {
    if (!planStrof) return;
    const n = chisloStrof(tekTekst());
    if (n > 0) planStrof.value = String(Math.min(20, n));
  };

  const renderPlan = () => {
    if (!planOtvet || !planSrok || !planStrof) return;
    const raw = planStrof.value.trim();
    const num = Number(raw.replace(',', '.'));
    if (!raw || !Number.isFinite(num) || num <= 0) {
      planOtvet.innerHTML = '<p>Укажите число четверостиший от 1 до 20, чтобы увидеть расписание.</p>';
      return;
    }
    const r = planUcheniya(planSrok.value, num);
    const stroki = r.shagi.map(
      (s) => `<tr><td><b>${esc(s.kogda)}</b></td><td>${esc(s.chto)}</td><td>${s.minut}\u00a0мин</td></tr>`
    ).join('');
    planOtvet.innerHTML =
      `<p class="sk-itogo"><b>${r.vsegoMinut}\u00a0${skl(r.vsegoMinut, 'минута', 'минуты', 'минут')}</b> <span>всего по плану (${r.srokNazv.toLowerCase()}, ${r.strof}\u00a0${skl(r.strof, 'строфа', 'строфы', 'строф')})</span></p>` +
      `<div class="sk-shirokaya"><table class="sheets vyst-tabl"><thead><tr><th>Когда</th><th>Что сделать</th><th>Время</th></tr></thead><tbody>${stroki}</tbody></table></div>` +
      '<p class="hint">У каждого разный темп. Если какая-то строфа сбивается, добавьте один короткий повтор перед сном.</p>';
  };

  const renderItogTren = () => {
    if (!trenItog) return;
    const vse = vseStroki(tekTekst());
    if (!vse.length) { trenItog.innerHTML = ''; return; }
    const trudnye = vse.filter((s) => (podskazki.get(s) ?? 0) > 0);
    const otmecheno = vse.filter((s) => pomnyu.has(s)).length;
    if (!zaversheno && !trudnye.length && !otmecheno) {
      trenItog.innerHTML = '';
      return;
    }
    let html = `<p><b>Отмечено «Помню»: ${otmecheno} из ${vse.length} ${skl(vse.length, 'строки', 'строк', 'строк')}.</b></p>`;
    if (trudnye.length) {
      html += '<p>Строки, где понадобилась подсказка (повторите их отдельно):</p><ul>';
      trudnye.forEach((s) => {
        const cnt = podskazki.get(s);
        html += `<li>«${esc(s)}» – ${cnt}\u00a0${skl(cnt, 'подсказка', 'подсказки', 'подсказок')}</li>`;
      });
      html += '</ul>';
    } else if (zaversheno) {
      html += '<p>Подсказок не понадобилось. Расскажите стихотворение вслух взрослому, чтобы закрепить результат.</p>';
    }
    trenItog.innerHTML = html;
  };

  const renderTren = () => {
    if (!trenPole) return;
    const gruppy = tekGruppy();
    const shag = Number(shagSel?.value ?? 1);
    const info = shagInfo(shag);

    if (!gruppy.length) {
      if (trenMeta) trenMeta.textContent = 'Вставьте стихотворение или выберите из списка выше.';
      trenPole.innerHTML = '<p class="hint">Текст не отправляется в интернет и остаётся только на этом устройстве.</p>';
      if (nazadBtn) nazadBtn.disabled = true;
      if (dalsheBtn) dalsheBtn.disabled = true;
      renderItogTren();
      return;
    }

    if (tekGruppa >= gruppy.length) tekGruppa = gruppy.length - 1;
    if (tekGruppa < 0) tekGruppa = 0;
    const gr = gruppy[tekGruppa];
    const skryt = skrytStroki(gr.stroki, shag);

    if (trenMeta) {
      trenMeta.innerHTML =
        `Шаг ${info.n} из ${SHAGI_TREN.length}: <b>${esc(info.nazv)}</b>. ` +
        `${esc(gr.zag)}. ${esc(info.opisanie)}`;
    }

    const strokiHtml = gr.stroki.map((orig, i) => {
      const klyuch = `${tekGruppa}-${i}`;
      const vid = otkrytye.has(klyuch) ? orig : skryt.stroki[i];
      const cnt = podskazki.get(orig) ?? 0;
      const isPom = pomnyu.has(orig);
      return (
        `<div class="vyst-stroka${isPom ? ' vyst-stroka-da' : ''}" data-idx="${i}">` +
        `<button type="button" class="vyst-tekst-btn" data-act="otkryt" data-idx="${i}" title="Показать или скрыть строку">` +
        `${esc(vid)}</button>` +
        `<div class="vyst-stroka-kn">` +
        `<button type="button" class="btn vyst-mini" data-act="pomnyu" data-idx="${i}">${isPom ? 'Помню ✓' : 'Помню'}</button>` +
        `<button type="button" class="btn vyst-mini" data-act="podskazka" data-idx="${i}">Подсмотреть${cnt ? ` (${cnt})` : ''}</button>` +
        `</div></div>`
      );
    }).join('');

    trenPole.innerHTML = strokiHtml;
    if (nazadBtn) nazadBtn.disabled = tekGruppa === 0;
    if (dalsheBtn) dalsheBtn.textContent = tekGruppa >= gruppy.length - 1 ? 'Закончить проход' : 'Дальше';
    if (dalsheBtn) dalsheBtn.disabled = false;
    renderItogTren();
  };

  const zagruzitStih = (id) => {
    const s = naytiStih(id);
    if (!s || !tekstPole) return;
    tekstPole.value = s.tekst;
    tekGruppa = 0;
    otkrytye = new Set();
    podskazki = new Map();
    pomnyu = new Set();
    zaversheno = false;
    syncStrofPlan();
    renderPlan();
    renderTren();
  };

  if (stihSel) {
    stihSel.addEventListener('change', () => {
      schitaem('vyust');
      if (stihSel.value === 'svoy') {
        const box = tekstPole.closest('details');
        if (box) box.open = true;
        tekstPole.focus();
        tekstPole.select();
      } else {
        zagruzitStih(stihSel.value);
      }
    });
  }

  if (tekstPole) {
    tekstPole.addEventListener('input', () => {
      schitaem('vyust');
      if (stihSel) stihSel.value = 'svoy';
      tekGruppa = 0;
      otkrytye = new Set();
      zaversheno = false;
      syncStrofPlan();
      renderPlan();
      renderTren();
    });
  }

  if (rezhimSel) rezhimSel.addEventListener('change', () => { schitaem('vyust'); tekGruppa = 0; otkrytye = new Set(); zaversheno = false; renderTren(); });
  if (shagSel) shagSel.addEventListener('change', () => { schitaem('vyust'); otkrytye = new Set(); zaversheno = false; renderTren(); });

  if (trenPole) {
    trenPole.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      schitaem('vyust');
      const idx = Number(btn.dataset.idx);
      const act = btn.dataset.act;
      const gruppy = tekGruppy();
      const orig = gruppy[tekGruppa]?.stroki[idx];
      if (orig === undefined) return;
      const klyuch = `${tekGruppa}-${idx}`;

      if (act === 'otkryt' || act === 'podskazka') {
        if (Number(shagSel?.value ?? 1) === 1) return; // всё и так открыто
        if (otkrytye.has(klyuch)) {
          otkrytye.delete(klyuch);
        } else {
          podskazki.set(orig, (podskazki.get(orig) ?? 0) + 1);
          otkrytye.add(klyuch);
        }
        renderTren();
      } else if (act === 'pomnyu') {
        if (pomnyu.has(orig)) pomnyu.delete(orig);
        else pomnyu.add(orig);
        renderTren();
      }
    });
  }

  if (nazadBtn) nazadBtn.addEventListener('click', () => { schitaem('vyust'); tekGruppa -= 1; otkrytye = new Set(); renderTren(); });
  if (dalsheBtn) dalsheBtn.addEventListener('click', () => {
    schitaem('vyust');
    const gruppy = tekGruppy();
    if (tekGruppa >= gruppy.length - 1) {
      zaversheno = true;
      renderItogTren();
    } else {
      tekGruppa += 1;
      otkrytye = new Set();
      renderTren();
    }
  });
  if (sbrosBtn) sbrosBtn.addEventListener('click', () => {
    schitaem('vyust');
    tekGruppa = 0;
    otkrytye = new Set();
    podskazki = new Map();
    pomnyu = new Set();
    zaversheno = false;
    renderTren();
  });

  // Кнопка «Прочитать вслух» – только если у устройства есть русский голос
  const synth = window.speechSynthesis;
  const ruGolos = () => synth?.getVoices().find((v) => /^ru/i.test(v.lang));
  const proveritGolos = () => { if (golosBtn) golosBtn.hidden = !ruGolos(); };
  let chitaem = false;
  const stopGolos = () => {
    chitaem = false;
    synth?.cancel();
    if (golosBtn) golosBtn.textContent = 'Прочитать вслух';
  };
  if (synth) {
    proveritGolos();
    synth.addEventListener?.('voiceschanged', proveritGolos);
  }
  if (golosBtn) {
    golosBtn.addEventListener('click', () => {
      schitaem('vyust');
      if (chitaem) { stopGolos(); return; }
      const stroki = vseStroki(tekTekst());
      const golos = ruGolos();
      if (!stroki.length || !golos) return;
      stopGolos();
      chitaem = true;
      golosBtn.textContent = 'Остановить чтение';
      // по строке за раз: длинный текст одним куском некоторые браузеры обрывают
      stroki.forEach((stroka, i) => {
        const u = new SpeechSynthesisUtterance(stroka);
        u.voice = golos;
        u.lang = golos.lang;
        u.rate = 0.92;
        if (i === stroki.length - 1) u.onend = stopGolos;
        synth.speak(u);
      });
    });
    tekstPole?.addEventListener('input', () => { if (chitaem) stopGolos(); });
    stihSel?.addEventListener('change', () => { if (chitaem) stopGolos(); });
    window.addEventListener('pagehide', stopGolos);
  }

  // ---------- План по времени ----------
  if (planSrok) planSrok.addEventListener('change', () => { schitaem('vyust'); renderPlan(); });
  if (planStrof) planStrof.addEventListener('input', () => { schitaem('vyust'); renderPlan(); });

  // ---------- Фильтр стихов по классам ----------
  const klassFiltr = el('klass-filtr');
  const spisokStihov = el('stihi-spisok');
  if (klassFiltr && spisokStihov) {
    klassFiltr.addEventListener('change', () => {
      schitaem('vyust');
      const val = klassFiltr.value;
      spisokStihov.querySelectorAll('details.vyst-stih-karta').forEach((card) => {
        card.hidden = val !== 'vse' && card.dataset.klass !== val;
      });
    });
  }

  // Кнопки «Учить в тренажёре» в карточках стихов
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-uchit]');
    if (!btn) return;
    schitaem('vyust');
    const id = btn.dataset.uchit;
    if (stihSel) stihSel.value = id;
    zagruzitStih(id);
    document.getElementById('trenazher')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ---------- PDF клеток для рисунков прямо на странице ----------
  const pdfBtn = el('pdf-risunki');
  const pdfStatus = el('pdf-status');
  if (pdfBtn) {
    pdfBtn.addEventListener('click', async () => {
      schitaem('vyust');
      const txt = tekTekst().trim();
      const vybr = naytiStih(stihSel?.value ?? '');
      const nazv = vybr ? `${vybr.avtor}. ${vybr.nazv}` : 'Мой стих';
      const vse = listyRisunkovData(nazv, txt || 'Строка 1\nСтрока 2\nСтрока 3\nСтрока 4');
      if (pdfStatus) pdfStatus.textContent = 'Собираю PDF…';
      pdfBtn.disabled = true;
      try {
        const [fReg, fBold] = await Promise.all([
          fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
          fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
        ]);
        const bytes = await listyPdf(vse, [new Uint8Array(fReg), new Uint8Array(fBold)], `Клетки для рисунков: ${nazv}`);
        await savePdf(bytes, 'kletki-dlya-risunkov.pdf', pdfBtn);
        if (pdfStatus) pdfStatus.textContent = `Готово: ${vse.length}\u00a0${skl(vse.length, 'лист', 'листа', 'листов')} А4.`;
      } catch {
        if (pdfStatus) pdfStatus.textContent = 'Не получилось собрать PDF на этом устройстве. Попробуйте печать страницы.';
      } finally {
        pdfBtn.disabled = false;
      }
    });
  }

  // ---------- Самопроверка (без процентов) ----------
  const provPole = el('proverka-pole');
  const provSnova = el('proverka-snova');
  const provItog = el('proverka-itog');
  let otvetyProv = [];

  const renderProvItog = () => {
    if (!provItog) return;
    const vsego = PROVERKA_VOPROSY.length;
    const otv = otvetyProv.filter((x) => x !== null).length;
    const verno = otvetyProv.filter((x, i) => x === PROVERKA_VOPROSY[i].verno).length;
    provItog.textContent = otv ? `Отвечено: ${otv} из ${vsego}. Верно: ${verno}.` : 'Выберите один ответ в каждом вопросе.';
  };

  const renderProv = () => {
    if (!provPole) return;
    otvetyProv = Array(PROVERKA_VOPROSY.length).fill(null);
    const bukvy = ['А', 'Б', 'В', 'Г'];
    provPole.innerHTML = PROVERKA_VOPROSY.map((q, i) => (
      `<div class="vyst-vopr" data-qi="${i}">` +
      `<p class="vyst-q">${i + 1}. ${esc(q.vopros)}</p>` +
      `<div class="vyst-vars">${q.otvety.map((txt, oi) => `<button type="button" class="btn vyst-var" data-qi="${i}" data-oi="${oi}"><b>${bukvy[oi]})</b> ${esc(txt)}</button>`).join('')}</div>` +
      `<p class="vyst-razbor" hidden></p>` +
      `</div>`
    )).join('');
    renderProvItog();
  };

  if (provPole) {
    provPole.addEventListener('click', (e) => {
      const btn = e.target.closest('button.vyst-var');
      if (!btn) return;
      schitaem('vyust');
      const qi = Number(btn.dataset.qi);
      const oi = Number(btn.dataset.oi);
      if (otvetyProv[qi] !== null) return;
      otvetyProv[qi] = oi;
      const q = PROVERKA_VOPROSY[qi];
      const ok = oi === q.verno;
      const box = btn.closest('.vyst-vopr');
      box.querySelectorAll('button.vyst-var').forEach((b) => {
        const bi = Number(b.dataset.oi);
        b.disabled = true;
        if (bi === q.verno) b.classList.add('vyst-da');
        else if (bi === oi && !ok) b.classList.add('vyst-net');
      });
      const r = box.querySelector('.vyst-razbor');
      r.hidden = false;
      r.className = `vyst-razbor ${ok ? 'vyst-razbor-da' : 'vyst-razbor-net'}`;
      r.innerHTML = `<b>${ok ? 'Верно.' : 'Неверно.'}</b> ${ok ? '' : `Правильный ответ: ${esc(q.otvety[q.verno])}. `}${esc(q.poyasnenie)}`;
      renderProvItog();
    });
  }
  if (provSnova) provSnova.addEventListener('click', () => { schitaem('vyust'); renderProv(); });

  // Начальное состояние
  if (tekstPole && !tekstPole.value.trim()) {
    const perv = STIHI[3]; // «Утёс» (8 строк, короткий и понятный)
    if (stihSel) stihSel.value = perv.id;
    tekstPole.value = perv.tekst;
  }
  syncStrofPlan();
  renderPlan();
  renderTren();
  renderProv();
  gotovo('vyust');
}
