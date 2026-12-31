// Страница «Темы проектов для 5–9 класса»: подбор тем, сборщик начала (образец), план PDF и тренажёр «Хорошая тема или плохая».
import {
  IMENA_NAZVANIE,
  TEMY,
  VID_NAZVANIE,
  VREMYA_NAZVANIE,
  druguyuTemu,
  formatDateRu,
  listPlanPdf,
  parseDateInput,
  planPoDnyam,
  podborTem,
  sklon,
  sobratVvedenie,
  temaPoId,
  voprosyTemy,
} from './engine/tem59.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { trenazher } from './engine/trenazher.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';

const STORAGE_KEY = 'tem59_saved_v1';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (id) => document.getElementById(id);

function nachali() {
  schitaem('temy-proektov-5-9-klass');
}

function vybratTemuVPodbor(t) {
  const selVved = $('tk-vved-tema');
  const selPlan = $('tk-plan-tema');
  if (selVved) selVved.value = t.id;
  if (selPlan) selPlan.value = t.id;
  obnovitVvedenie();
  obnovitPlan();
}

function narisovatKartochku(t, otkryta = false) {
  const kup = t.kupit ? 'понадобятся материалы' : 'без покупок';
  const zadHtml = t.zadachi.map((z) => `<li>${esc(z)}</li>`).join('');
  const planHtml = t.plan.map((s) => `<li>${esc(s)}</li>`).join('');
  return `<div class="tk-karta" data-id="${esc(t.id)}">
    <h3>${esc(t.n)}</h3>
    <p class="tk-meta">${t.k} класс · ${esc(IMENA_NAZVANIE[t.pr])} · ${esc(VID_NAZVANIE[t.vid])} · ${esc(VREMYA_NAZVANIE[t.vremya])} · ${kup}</p>
    <div class="tk-knopki">
      <button type="button" class="btn" data-tk-open="${esc(t.id)}">${otkryta ? 'Скрыть план' : 'Открыть план'}</button>
      <button type="button" class="btn" data-tk-vved="${esc(t.id)}">Взять в начало</button>
      <button type="button" class="btn" data-tk-plan="${esc(t.id)}">Взять в план PDF</button>
    </div>
    ${otkryta ? `<div class="tk-podrobno">
      <p><b>Вопрос:</b> ${esc(t.vopros)}</p>
      <p><b>Цель:</b> ${esc(t.cel)}</p>
      <p><b>Задачи:</b></p>
      <ul>${zadHtml}</ul>
      <p><b>План работы:</b></p>
      <ol>${planHtml}</ol>
      <p><b>Что показать в конце:</b> ${esc(t.pokazat)}</p>
      <p><b>Трудность и совет:</b> ${esc(t.trudnost)}</p>
    </div>` : ''}
  </div>`;
}

// --- Помощник 1: Подобрать тему ---
let tekSpisok = [];
let otkrytId = '';
let pokazano = 4;

function filtryPodbor() {
  return {
    klass: $('tk-klass')?.value ?? '',
    predmet: $('tk-predmet')?.value ?? '',
    vid: $('tk-vid')?.value ?? '',
    vremya: $('tk-vremya')?.value ?? '',
    bezPokupok: Boolean($('tk-bez')?.checked),
    poisk: $('tk-poisk')?.value ?? '',
  };
}

function obnovitPodbor(sbros = true) {
  tekSpisok = podborTem(filtryPodbor());
  if (sbros) {
    pokazano = 4;
    if (!tekSpisok.some((t) => t.id === otkrytId)) {
      otkrytId = tekSpisok[0]?.id ?? '';
    }
  }
  const schet = $('tk-podbor-schet');
  const box = $('tk-podbor-otvet');
  if (!tekSpisok.length) {
    schet.textContent = 'Подходящих тем не нашлось. Попробуйте убрать один из фильтров.';
    box.innerHTML = '';
    return;
  }
  const slovo = sklon(tekSpisok.length, ['тема', 'темы', 'тем']);
  schet.textContent = `Найдено: ${tekSpisok.length} ${slovo}.`;
  let videno = tekSpisok.slice(0, pokazano);
  if (otkrytId && !videno.some((t) => t.id === otkrytId)) {
    const tek = tekSpisok.find((t) => t.id === otkrytId);
    if (tek) videno = [tek, ...videno.slice(0, Math.max(0, pokazano - 1))];
  }
  const eshche = tekSpisok.length > pokazano
    ? `<p class="tk-knopki"><button type="button" class="btn" id="tk-pokazat-eshche">Показать ещё</button></p>`
    : '';
  box.innerHTML = `<div class="tk-spisok-kart">${videno.map((t) => narisovatKartochku(t, t.id === otkrytId)).join('')}</div>${eshche}`;
}

function privyazatPodbor() {
  for (const id of ['tk-klass', 'tk-predmet', 'tk-vid', 'tk-vremya', 'tk-bez']) {
    $(id)?.addEventListener('change', () => { nachali(); obnovitPodbor(true); });
  }
  $('tk-poisk')?.addEventListener('input', () => { nachali(); obnovitPodbor(true); });
  $('tk-drugaya')?.addEventListener('click', () => {
    nachali();
    if (!tekSpisok.length) return;
    const sled = druguyuTemu(tekSpisok, otkrytId);
    if (sled) {
      otkrytId = sled.id;
      obnovitPodbor(false);
    }
  });
  $('tk-podbor-otvet')?.addEventListener('click', (e) => {
    if (e.target.closest('#tk-pokazat-eshche')) {
      nachali();
      pokazano += 6;
      obnovitPodbor(false);
      return;
    }
    const openBtn = e.target.closest('[data-tk-open]');
    if (openBtn) {
      nachali();
      const id = openBtn.dataset.tkOpen;
      otkrytId = otkrytId === id ? '' : id;
      obnovitPodbor(false);
      return;
    }
    const vvedBtn = e.target.closest('[data-tk-vved]');
    if (vvedBtn) {
      nachali();
      const t = temaPoId(vvedBtn.dataset.tkVved);
      vybratTemuVPodbor(t);
      $('vvedenie-pom')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const planBtn = e.target.closest('[data-tk-plan]');
    if (planBtn) {
      nachali();
      const t = temaPoId(planBtn.dataset.tkPlan);
      vybratTemuVPodbor(t);
      $('moy-plan')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

// --- Помощник 2: Собрать начало (образец) ---
function zapolnitSpisokTem(selId, defId) {
  const sel = $(selId);
  if (!sel) return;
  const groups = [5, 6, 7, 8, 9].map((k) => {
    const opts = TEMY.filter((t) => t.k === k)
      .map((t) => `<option value="${esc(t.id)}"${t.id === defId ? ' selected' : ''}>${esc(t.n)}</option>`)
      .join('');
    return `<optgroup label="${k} класс">${opts}</optgroup>`;
  }).join('');
  sel.innerHTML = groups;
}

function obnovitVvedenie() {
  const t = temaPoId($('tk-vved-tema')?.value);
  const txt = sobratVvedenie(t, {
    pochemu: $('tk-vved-pochemu')?.value ?? '',
    cel: $('tk-vved-cel')?.value ?? '',
    zadachi: $('tk-vved-zadachi')?.value ?? '',
    gipoteza: $('tk-vved-gip')?.value ?? '',
    kakProveril: $('tk-vved-kak')?.value ?? '',
    dlina: $('tk-vved-dlina')?.value ?? 'obychno',
  });
  const pole = $('tk-vved-tekst');
  if (pole) pole.value = txt;
  const st = $('tk-vved-status');
  if (st) { st.textContent = ''; st.className = 'tk-status'; }
}

function skachatTxt(tekst, imya) {
  const blob = new Blob([tekst], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = imya;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sobratDannyye() {
  return {
    vvedTema: $('tk-vved-tema')?.value ?? 't5-01',
    vvedDlina: $('tk-vved-dlina')?.value ?? 'obychno',
    pochemu: $('tk-vved-pochemu')?.value ?? '',
    cel: $('tk-vved-cel')?.value ?? '',
    zadachi: $('tk-vved-zadachi')?.value ?? '',
    gip: $('tk-vved-gip')?.value ?? '',
    kak: $('tk-vved-kak')?.value ?? '',
    planTema: $('tk-plan-tema')?.value ?? 't5-01',
    planImya: $('tk-plan-imya')?.value ?? '',
    planStart: $('tk-plan-start')?.value ?? '',
    planEnd: $('tk-plan-end')?.value ?? '',
  };
}

function primenitDannyye(d) {
  if (!d || typeof d !== 'object') return;
  if ($('tk-vved-tema') && d.vvedTema) $('tk-vved-tema').value = d.vvedTema;
  if ($('tk-vved-dlina') && d.vvedDlina) $('tk-vved-dlina').value = d.vvedDlina;
  if ($('tk-vved-pochemu') && typeof d.pochemu === 'string') $('tk-vved-pochemu').value = d.pochemu;
  if ($('tk-vved-cel') && typeof d.cel === 'string') $('tk-vved-cel').value = d.cel;
  if ($('tk-vved-zadachi') && typeof d.zadachi === 'string') $('tk-vved-zadachi').value = d.zadachi;
  if ($('tk-vved-gip') && typeof d.gip === 'string') $('tk-vved-gip').value = d.gip;
  if ($('tk-vved-kak') && typeof d.kak === 'string') $('tk-vved-kak').value = d.kak;
  if ($('tk-plan-tema') && d.planTema) $('tk-plan-tema').value = d.planTema;
  if ($('tk-plan-imya') && typeof d.planImya === 'string') $('tk-plan-imya').value = d.planImya;
  if ($('tk-plan-start') && d.planStart) $('tk-plan-start').value = d.planStart;
  if ($('tk-plan-end') && d.planEnd) $('tk-plan-end').value = d.planEnd;
}

function privyazatVvedenie() {
  for (const id of ['tk-vved-tema', 'tk-vved-dlina']) {
    $(id)?.addEventListener('change', () => { nachali(); obnovitVvedenie(); });
  }
  for (const id of ['tk-vved-pochemu', 'tk-vved-cel', 'tk-vved-zadachi', 'tk-vved-gip', 'tk-vved-kak']) {
    $(id)?.addEventListener('input', () => { nachali(); obnovitVvedenie(); });
  }
  $('tk-vved-kop')?.addEventListener('click', async () => {
    nachali();
    const pole = $('tk-vved-tekst');
    const st = $('tk-vved-status');
    if (!pole || !st) return;
    try {
      await navigator.clipboard.writeText(pole.value);
      st.textContent = 'Текст скопирован.';
      st.className = 'tk-status';
    } catch {
      pole.select();
      const ok = document.execCommand && document.execCommand('copy');
      st.textContent = ok ? 'Текст скопирован.' : 'Выделите текст и нажмите «Копировать».';
      st.className = ok ? 'tk-status' : 'tk-status tk-err';
    }
  });
  $('tk-vved-txt')?.addEventListener('click', () => {
    nachali();
    const pole = $('tk-vved-tekst');
    const st = $('tk-vved-status');
    if (!pole || !st) return;
    skachatTxt(pole.value, 'nachalo-proekta.txt');
    st.textContent = 'Файл TXT сохранён.';
    st.className = 'tk-status';
  });
  // Сохранение ТОЛЬКО по явному согласию
  $('tk-zapomnit')?.addEventListener('click', () => {
    nachali();
    const st = $('tk-save-status');
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sobratDannyye()));
      if (st) { st.textContent = 'Черновик сохранён на этом устройстве.'; st.className = 'tk-status'; }
    } catch {
      if (st) { st.textContent = 'Браузер не разрешил сохранение.'; st.className = 'tk-status tk-err'; }
    }
  });
  $('tk-steret')?.addEventListener('click', () => {
    nachali();
    const st = $('tk-save-status');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch { /* пусто */ }
    for (const id of ['tk-vved-pochemu', 'tk-vved-cel', 'tk-vved-zadachi', 'tk-vved-gip', 'tk-vved-kak', 'tk-plan-imya']) {
      if ($(id)) $(id).value = '';
    }
    obnovitVvedenie();
    obnovitPlan();
    if (st) { st.textContent = 'Сохранённые данные стёрты.'; st.className = 'tk-status'; }
  });
}

// --- Помощник 3: Мой план (с PDF) ---
function obnovitPlan() {
  const t = temaPoId($('tk-plan-tema')?.value);
  const startRaw = $('tk-plan-start')?.value ?? '';
  const endRaw = $('tk-plan-end')?.value ?? '';
  const st = $('tk-plan-status');
  const box = $('tk-plan-otvet');
  if (!box) return;

  const d1 = parseDateInput(startRaw);
  const d2 = parseDateInput(endRaw);
  if (!d1 || !d2) {
    if (st) { st.textContent = 'Укажите даты в формате 31.12.2026.'; st.className = 'tk-status tk-err'; }
    box.innerHTML = '';
    return;
  }
  if (d2 < d1) {
    if (st) { st.textContent = 'Дата сдачи не может быть раньше даты начала.'; st.className = 'tk-status tk-err'; }
    box.innerHTML = '';
    return;
  }
  if (st) { st.textContent = ''; st.className = 'tk-status'; }

  const pl = planPoDnyam(t, d1, d2);
  const rows = pl.stroki.map((r) => `<tr><td>${r.nomer}</td><td>${esc(r.data)}</td><td>${esc(r.shag)}</td></tr>`).join('');
  box.innerHTML = `<p><b>${esc(pl.tema.n)}</b> (${pl.vseDni} ${pl.dniSlovo}: ${esc(pl.start)} – ${esc(pl.konec)})</p>
    <div class="tk-tabl-wrap"><table class="tk-tabl"><thead><tr><th>№</th><th>Дата</th><th>Шаг</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function privyazatPlan() {
  const seg = new Date();
  const cherez = new Date(seg.getTime());
  cherez.setDate(cherez.getDate() + 14);
  if ($('tk-plan-start') && !$('tk-plan-start').value) $('tk-plan-start').value = formatDateRu(seg);
  if ($('tk-plan-end') && !$('tk-plan-end').value) $('tk-plan-end').value = formatDateRu(cherez);

  for (const id of ['tk-plan-tema', 'tk-plan-start', 'tk-plan-end', 'tk-plan-imya']) {
    $(id)?.addEventListener('input', () => { nachali(); obnovitPlan(); });
    $(id)?.addEventListener('change', () => { nachali(); obnovitPlan(); });
  }
  $('tk-plan-pdf')?.addEventListener('click', async (e) => {
    const knopka = e.currentTarget;
    nachali();
    const st = $('tk-plan-status');
    const t = temaPoId($('tk-plan-tema')?.value);
    const d1 = parseDateInput($('tk-plan-start')?.value ?? '');
    const d2 = parseDateInput($('tk-plan-end')?.value ?? '');
    if (!d1 || !d2 || d2 < d1) {
      if (st) { st.textContent = 'Проверьте даты начала и сдачи (формат 31.12.2026).'; st.className = 'tk-status tk-err'; }
      return;
    }
    if (st) { st.textContent = 'Собираем лист PDF…'; st.className = 'tk-status'; }
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const vse = listPlanPdf(t, d1, d2, $('tk-plan-imya')?.value ?? '');
      const bytes = await listyPdf(vse, [new Uint8Array(reg), new Uint8Array(bold)], 'Мой план проекта');
      savePdf(bytes, 'moy-plan-proekta.pdf', knopka);
      if (st) { st.textContent = 'Лист PDF готов.'; st.className = 'tk-status'; }
    } catch {
      if (st) { st.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.'; st.className = 'tk-status tk-err'; }
    }
  });
}

// --- Помощник 4: Тренажёр «Хорошая тема или плохая» ---
function peremeshat(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function zapustitTrenazher() {
  if (!$('tr-pole')) return;
  trenazher({
    vzyat: () => peremeshat(voprosyTemy()).slice(0, 8),
    shag: (d) => {
      if (d.k > 0) return null;
      const q = d.q;
      return {
        pole: `<p class="mr-fraza"><mark>${esc(q.fraza)}</mark></p>`,
        vopros: 'Как вы оцените эту тему для школьного проекта?',
        v: q.varianty.map((t, i) => ({
          t,
          verno: i === q.verno,
          h: i === q.verno ? q.razbor : 'Проверьте: можно ли сузить тему, измерить результат дома и получить новый вывод.',
        })),
      };
    },
    karta: (q) => `<p><b>${esc(q.varianty[q.verno])}.</b> ${esc(q.razbor)}</p>`,
    imya: (q) => `${esc(q.fraza)} (${esc(q.varianty[q.verno])})`,
    nachali,
  });
}

function start() {
  zapolnitSpisokTem('tk-vved-tema', 't5-01');
  zapolnitSpisokTem('tk-plan-tema', 't5-01');
  // Читаем только если пользователь сам ранее нажал «Запомнить на этом устройстве»
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) primenitDannyye(JSON.parse(raw));
  } catch { /* пусто */ }
  privyazatPodbor();
  privyazatVvedenie();
  privyazatPlan();
  obnovitPodbor(true);
  obnovitVvedenie();
  obnovitPlan();
  zapustitTrenazher();
  gotovo('tem59');
}

start();
