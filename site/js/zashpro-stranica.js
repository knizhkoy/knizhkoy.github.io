// Скрипт страницы «Защита проекта»: 4 помощника, сохранение по согласию, PDF и тренажёр.
import {
  escHtml,
  formatVremya,
  formatVremyaSlova,
  listyKartochkiPdf,
  listyRechPdf,
  OBRAZEC_PO_UMOLCHANIYU,
  schitatSlova,
  slaydyPlan,
  sobratRech,
  sovetPoVremeni,
  taymerSostoyanie,
  TRENAZHER_VOPROSY,
  VOPROSY_KOMISSII,
} from './engine/zashpro.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'knizhkoy-zashpro-draft';

const nachali = () => schitaem('zashchita-proekta');

const state = {
  zamenyIdx: {},
  rech: null,
  pravki: {},
  // Таймер (только по системным часам Date.now())
  timerStartMs: null,
  timerNakoplenoMs: 0,
  timerRaf: null,
  timerAktivParagraph: 0,
  // Тренажёр
  trIdx: 0,
  trVerno: 0,
  trOtvecheno: false,
};

function chitatPolya() {
  return {
    klass: $('zpr-klass')?.value || OBRAZEC_PO_UMOLCHANIYU.klass,
    minuty: Number($('zpr-minuty')?.value) || OBRAZEC_PO_UMOLCHANIYU.minuty,
    tema: $('zpr-tema')?.value ?? '',
    cel: $('zpr-cel')?.value ?? '',
    sdelal: $('zpr-sdelal')?.value ?? '',
    poluchilos: $('zpr-poluchilos')?.value ?? '',
    trudnost: $('zpr-trudnost')?.value ?? '',
    vyvod: $('zpr-vyvod')?.value ?? '',
    zamenyIdx: state.zamenyIdx,
  };
}

function aktualnayaRech() {
  if (!state.rech) return null;
  const chasti = state.rech.chasti.map((c) => {
    const edited = state.pravki[c.id];
    return { ...c, tekst: edited !== undefined ? edited : c.tekst };
  });
  const tekst = chasti.map((c) => c.tekst).join('\n\n');
  const slova = schitatSlova(tekst);
  const sekundy = Math.round((slova / state.rech.temp) * 60);
  return { ...state.rech, chasti, tekst, slova, sekundy };
}

function obnovitMeta(rech) {
  const meta = $('zpr-rech-meta');
  if (!meta) return;
  const cel = rech.celSlov;
  const otklPct = Math.round(((rech.slova - cel) / cel) * 100);
  const znak = otklPct > 0 ? '+' : '';
  meta.textContent = `Слов: ${rech.slova}. Время: ≈ ${formatVremyaSlova(rech.sekundy)} (ориентир ${rech.minuty}\u00a0мин, ${znak}${otklPct}\u00a0%).`;
  const sov = $('zpr-sovet');
  if (!sov) return;
  const s = sovetPoVremeni(rech.slova, cel, rech.minuty);
  sov.innerHTML = s
    ? `<p>${escHtml(s.tekst)}</p>${s.punkty.length ? `<ul>${s.punkty.map(([n, x]) => `<li><b>${n}:</b> ${x};</li>`).join('').replace(/;<\/li>$/, '.</li>')}</ul>` : ''}`
    : '';
}

function risovatSufler(rech) {
  const box = $('zpr-sufler');
  if (!box) return;
  box.innerHTML = rech.chasti
    .map(
      (c, i) =>
        `<p data-pi="${i}" class="${i === state.timerAktivParagraph ? 'zpr-tek' : ''}">${escHtml(c.tekst)}</p>`
    )
    .join('');
}

function peresobratRech(sbrosPravok = true) {
  if (sbrosPravok) state.pravki = {};
  const danye = chitatPolya();
  state.rech = sobratRech(danye);
  const kont = $('zpr-chasti');
  if (kont) {
    kont.innerHTML = state.rech.chasti
      .map(
        (c) =>
          `<div class="zpr-chast">` +
          `<div class="zpr-chast-shapka"><span>${escHtml(c.nazv)}</span>` +
          `<button type="button" class="btn" data-zamen="${c.id}">Другая фраза</button></div>` +
          `<textarea id="zpr-part-${c.id}" data-part="${c.id}" rows="3" aria-label="${escHtml(c.nazv)}">${escHtml(c.tekst)}</textarea>` +
          `</div>`
      )
      .join('');
  }
  const akt = aktualnayaRech();
  obnovitMeta(akt);
  risovatSufler(akt);
  if (state.timerStartMs === null && state.timerNakoplenoMs === 0) {
    obnovitTaymerEkran(akt.sekundy);
  }
}

function setStatus(id, text, isErr = false) {
  const el = $(id);
  if (!el) return;
  el.textContent = text;
  el.className = isErr ? 'zpr-status zpr-err' : 'zpr-status';
}

// ---------- Помощник 2: Репетиция и таймер по часам ----------
function tekushchieSekundyTaymera() {
  const m = Number($('zpr-minuty')?.value) || 3;
  return m * 60;
}

function obnovitTaymerEkran(vsegoSek = tekushchieSekundyTaymera()) {
  const st = taymerSostoyanie({
    startMs: state.timerStartMs,
    nakoplenoMs: state.timerNakoplenoMs,
    nowMs: Date.now(),
    vsegoSek,
  });
  const elV = $('zpr-vremya');
  const elO = $('zpr-ostalos');
  const elP = $('zpr-progress-zap');
  if (elV) elV.textContent = formatVremya(st.proshloSek);
  if (elO) elO.textContent = st.gotovo ? 'Время вышло' : `Осталось ${formatVremya(st.ostalosSek)}`;
  if (elP) {
    elP.style.width = `${Math.round(st.progress * 100)}%`;
    elP.classList.toggle('zpr-kon', st.gotovo);
  }

  // Плавная прокрутка суфлёра при выбранной скорости > 0
  const skor = Number($('zpr-skorost')?.value) || 0;
  const sufler = $('zpr-sufler');
  if (state.timerStartMs !== null && skor > 0 && sufler) {
    const maxScroll = Math.max(0, sufler.scrollHeight - sufler.clientHeight);
    sufler.scrollTop = Math.min(maxScroll, (st.proshloMs / 1000) * skor);
  }
  return st;
}

function tik() {
  const st = obnovitTaymerEkran();
  if (state.timerStartMs !== null) {
    if (st.gotovo) {
      state.timerNakoplenoMs += Date.now() - state.timerStartMs;
      state.timerStartMs = null;
      const btn = $('zpr-start');
      if (btn) btn.textContent = 'Продолжить';
      return;
    }
    state.timerRaf = requestAnimationFrame(tik);
  }
}

function svyazatTaymer() {
  $('zpr-start')?.addEventListener('click', () => {
    nachali();
    const btn = $('zpr-start');
    if (state.timerStartMs === null) {
      state.timerStartMs = Date.now();
      if (btn) btn.textContent = 'Пауза';
      tik();
    } else {
      state.timerNakoplenoMs += Date.now() - state.timerStartMs;
      state.timerStartMs = null;
      if (state.timerRaf) cancelAnimationFrame(state.timerRaf);
      if (btn) btn.textContent = 'Продолжить';
      obnovitTaymerEkran();
    }
  });

  $('zpr-sbros')?.addEventListener('click', () => {
    nachali();
    state.timerStartMs = null;
    state.timerNakoplenoMs = 0;
    state.timerAktivParagraph = 0;
    if (state.timerRaf) cancelAnimationFrame(state.timerRaf);
    const btn = $('zpr-start');
    if (btn) btn.textContent = 'Старт';
    const sufler = $('zpr-sufler');
    if (sufler) sufler.scrollTop = 0;
    const akt = aktualnayaRech();
    if (akt) risovatSufler(akt);
    obnovitTaymerEkran();
  });

  $('zpr-sbilsya')?.addEventListener('click', () => {
    nachali();
    const sufler = $('zpr-sufler');
    if (!sufler) return;
    const ps = [...sufler.querySelectorAll('p')];
    if (!ps.length) return;
    // Определяем текущий абзац по положению прокрутки
    let best = 0;
    for (let i = 0; i < ps.length; i++) {
      if (ps[i].offsetTop <= sufler.scrollTop + 40) best = i;
    }
    state.timerAktivParagraph = best;
    ps.forEach((p, i) => p.classList.toggle('zpr-tek', i === best));
    sufler.scrollTop = Math.max(0, ps[best].offsetTop - 12);
    setStatus('zpr-taymer-status', `Начинайте абзац ${best + 1} сначала.`);
  });

  // Обновляем экран сразу при возврате на вкладку (таймер считается по часам).
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.timerStartMs !== null) {
      obnovitTaymerEkran();
    }
  });
}

// ---------- Помощник 3: План слайдов ----------
function risovatSlaydy() {
  const min = Number($('zpr-slaydy-min')?.value) || 3;
  const plan = slaydyPlan(min);
  const itog = $('zpr-slaydy-itog');
  const box = $('zpr-slaydy-tabl');
  if (itog) {
    itog.textContent = `Слайдов: ${plan.slaydy.length}. Всего ${plan.summaSek}\u00a0сек (${formatVremyaSlova(plan.vsegoSek)}).`;
  }
  if (box) {
    box.innerHTML =
      `<table class="zpr-tabl"><thead><tr><th>№</th><th>Слайд</th><th>Сек</th></tr></thead><tbody>` +
      plan.slaydy
        .map(
          (s) =>
            `<tr><td>${s.n}</td><td><strong>${escHtml(s.chast)}</strong><br>${escHtml(s.naSlayde)}<br><em>Сказать:</em> ${escHtml(s.govorit)}</td><td>${s.sek}</td></tr>`
        )
        .join('') +
      `</tbody></table>`;
  }
}

// ---------- Помощник 4: 40 вопросов комиссии ----------
function risovatVoprosy() {
  const kat = $('zpr-vopr-kat')?.value || '';
  const poisk = ($('zpr-vopr-poisk')?.value || '').trim().toLowerCase();
  const list = VOPROSY_KOMISSII.filter((v) => {
    if (kat && v.kat !== kat) return false;
    if (poisk && !`${v.q} ${v.znaesh} ${v.neZnaesh} ${v.kat}`.toLowerCase().includes(poisk)) return false;
    return true;
  });
  const schet = $('zpr-vopr-schet');
  if (schet) schet.textContent = `Показано: ${list.length} из ${VOPROSY_KOMISSII.length}.`;
  const box = $('zpr-vopr-spisok');
  if (box) {
    box.innerHTML = list
      .map(
        (v) =>
          `<details class="zpr-detali"><summary>${v.id}. ${escHtml(v.q)}</summary>` +
          `<p><strong>Раздел:</strong> ${escHtml(v.kat)}.</p>` +
          `<p><strong>Если знаете:</strong> ${escHtml(v.znaesh)}</p>` +
          `<p><strong>Если не знаете:</strong> ${escHtml(v.neZnaesh)}</p>` +
          `</details>`
      )
      .join('');
  }
}

// ---------- Мини-тренажёр ----------
function risovatTrenazher() {
  const box = $('zpr-trenazher');
  if (!box) return;
  if (state.trIdx >= TRENAZHER_VOPROSY.length) {
    box.innerHTML =
      `<p class="zpr-meta">Готово: верных ответов с первой попытки = ${state.trVerno} из ${TRENAZHER_VOPROSY.length}.</p>` +
      `<div class="zpr-knopki"><button type="button" class="btn primary" id="zpr-tr-zanovo">Пройти ещё раз</button></div>`;
    $('zpr-tr-zanovo')?.addEventListener('click', () => {
      state.trIdx = 0;
      state.trVerno = 0;
      state.trOtvecheno = false;
      risovatTrenazher();
    });
    return;
  }
  const q = TRENAZHER_VOPROSY[state.trIdx];
  state.trOtvecheno = false;
  // Детерминированная перестановка, чтобы верный ответ стоял на разных местах.
  const shift = (state.trIdx * 3 + 1) % 4;
  const vars = q.varianty.map((_, i) => q.varianty[(i + shift) % 4]);
  box.innerHTML =
    `<p class="zpr-meta">Вопрос ${state.trIdx + 1} из ${TRENAZHER_VOPROSY.length}</p>` +
    `<p class="mr-fraza zpr-tr-fraza">${escHtml(q.fraza)}</p>` +
    `<p><strong>${escHtml(q.vopros)}</strong></p>` +
    `<div class="zpr-tr-var">` +
    vars
      .map(
        (v, i) =>
          `<button type="button" class="btn" data-tr="${i}" data-v="${v.verno ? '1' : '0'}">${escHtml(v.t)}</button>`
      )
      .join('') +
    `</div>` +
    `<p id="zpr-tr-otvet" class="zpr-status" role="status"></p>` +
    `<div class="zpr-knopki"><button type="button" class="btn primary" id="zpr-tr-dalshe" hidden>Следующий вопрос</button></div>`;

  box.querySelectorAll('[data-tr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.trOtvecheno) return;
      nachali();
      state.trOtvecheno = true;
      const verno = btn.dataset.v === '1';
      if (verno) {
        state.trVerno++;
        btn.classList.add('zpr-verno');
        setStatus('zpr-tr-otvet', `Верно. ${q.poyasnenie}`, false);
      } else {
        btn.classList.add('zpr-oshibka');
        box.querySelector('[data-v="1"]')?.classList.add('zpr-verno');
        setStatus('zpr-tr-otvet', `Не совсем. ${q.poyasnenie}`, true);
      }
      const next = $('zpr-tr-dalshe');
      if (next) next.hidden = false;
    });
  });

  $('zpr-tr-dalshe')?.addEventListener('click', () => {
    state.trIdx++;
    risovatTrenazher();
  });
}

// ---------- Сохранение по согласию ----------
function zapomnit() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chitatPolya()));
    setStatus('zpr-rech-status', 'Черновик сохранён только на этом устройстве.');
  } catch {
    setStatus('zpr-rech-status', 'Не удалось сохранить в браузере.', true);
  }
}

function steret() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    setStatus('zpr-rech-status', 'Сохранённые данные удалены с этого устройства.');
  } catch {
    setStatus('zpr-rech-status', 'Не удалось очистить память браузера.', true);
  }
}

function zagruzitEsliSohraneno() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d && typeof d === 'object') {
      if (d.klass && $('zpr-klass')) $('zpr-klass').value = d.klass;
      if (d.minuty && $('zpr-minuty')) $('zpr-minuty').value = String(d.minuty);
      for (const k of ['tema', 'cel', 'sdelal', 'poluchilos', 'trudnost', 'vyvod']) {
        if (typeof d[k] === 'string' && $(`zpr-${k}`)) $(`zpr-${k}`).value = d[k];
      }
    }
  } catch {
    /* ignore broken storage */
  }
}

function skachatTxt(name, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}

function svyazatPomoshnik1() {
  for (const id of ['zpr-klass', 'zpr-minuty', 'zpr-tema', 'zpr-cel', 'zpr-sdelal', 'zpr-poluchilos', 'zpr-trudnost', 'zpr-vyvod']) {
    $(id)?.addEventListener('input', () => {
      nachali();
      peresobratRech(true);
    });
    $(id)?.addEventListener('change', () => {
      nachali();
      peresobratRech(true);
    });
  }

  $('zpr-chasti')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-zamen]');
    if (!btn) return;
    nachali();
    const id = btn.dataset.zamen;
    state.zamenyIdx[id] = (state.zamenyIdx[id] || 0) + 1;
    delete state.pravki[id];
    peresobratRech(false);
    setStatus('zpr-rech-status', 'Фраза заменена.');
  });

  $('zpr-chasti')?.addEventListener('input', (e) => {
    const ta = e.target.closest('textarea[data-part]');
    if (!ta) return;
    nachali();
    state.pravki[ta.dataset.part] = ta.value;
    const akt = aktualnayaRech();
    obnovitMeta(akt);
    risovatSufler(akt);
  });

  $('zpr-kopirovat')?.addEventListener('click', async () => {
    nachali();
    const akt = aktualnayaRech();
    if (!akt) return;
    try {
      await navigator.clipboard.writeText(akt.tekst);
      setStatus('zpr-rech-status', 'Текст речи скопирован.');
    } catch {
      setStatus('zpr-rech-status', 'Не удалось скопировать. Выделите текст вручную.', true);
    }
  });

  $('zpr-txt')?.addEventListener('click', () => {
    nachali();
    const akt = aktualnayaRech();
    if (!akt) return;
    skachatTxt('rech-zashchity.txt', akt.tekst);
    setStatus('zpr-rech-status', 'Файл .txt сохранён.');
  });

  $('zpr-pdf-krupno')?.addEventListener('click', async (e) => {
    const knopka = e.currentTarget;
    nachali();
    const akt = aktualnayaRech();
    if (!akt) return;
    setStatus('zpr-rech-status', 'Собираем лист PDF крупным шрифтом…');
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const pt = Number($('zpr-pt')?.value) || 15;
      const vse = listyRechPdf(akt, pt);
      const bytes = await listyPdf(vse, [new Uint8Array(reg), new Uint8Array(bold)], 'Речь для защиты проекта');
      savePdf(bytes, 'rech-zashchity-krupno.pdf', knopka);
      setStatus('zpr-rech-status', 'PDF готов.');
    } catch {
      setStatus('zpr-rech-status', 'Не удалось собрать PDF. Попробуйте ещё раз.', true);
    }
  });

  $('zpr-pdf-karty')?.addEventListener('click', async (e) => {
    const knopka = e.currentTarget;
    nachali();
    const akt = aktualnayaRech();
    if (!akt) return;
    setStatus('zpr-rech-status', 'Собираем карточки-подсказки PDF…');
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const vse = listyKartochkiPdf(akt);
      const bytes = await listyPdf(vse, [new Uint8Array(reg), new Uint8Array(bold)], 'Карточки-подсказки для защиты');
      savePdf(bytes, 'kartochki-zashchity.pdf', knopka);
      setStatus('zpr-rech-status', 'Карточки PDF готовы.');
    } catch {
      setStatus('zpr-rech-status', 'Не удалось собрать PDF. Попробуйте ещё раз.', true);
    }
  });

  $('zpr-zapomnit')?.addEventListener('click', zapomnit);
  $('zpr-steret')?.addEventListener('click', steret);
}

function init() {
  if (!$('zashpro')) return;
  zagruzitEsliSohraneno();
  svyazatPomoshnik1();
  peresobratRech(true);
  svyazatTaymer();
  $('zpr-slaydy-min')?.addEventListener('change', () => {
    nachali();
    risovatSlaydy();
  });
  risovatSlaydy();
  $('zpr-vopr-kat')?.addEventListener('change', () => {
    nachali();
    risovatVoprosy();
  });
  $('zpr-vopr-poisk')?.addEventListener('input', () => {
    nachali();
    risovatVoprosy();
  });
  risovatVoprosy();
  risovatTrenazher();
  gotovo('zashpro');
}

init();
