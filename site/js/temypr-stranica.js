// Страница «Темы проектов»: подбор тем, сборщик введения, план с PDF и тренажёр «Цель или задача».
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
  voprosyCeli,
} from './engine/temypr.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { trenazher } from './engine/trenazher.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (id) => document.getElementById(id);

function nachali() {
  schitaem('temy-proektov');
}

function vybratTemuVPodbor(t) {
  const selVved = $('tp-vved-tema');
  const selPlan = $('tp-plan-tema');
  if (selVved) selVved.value = t.id;
  if (selPlan) selPlan.value = t.id;
  obnovitVvedenie();
  obnovitPlan();
}

function narisovatKartochku(t, otkryta = false) {
  const kup = t.kupit ? 'понадобятся материалы' : 'ничего не покупать';
  const zadHtml = t.zadachi.map((z) => `<li>${esc(z)}</li>`).join('');
  const planHtml = t.plan.map((s) => `<li>${esc(s)}</li>`).join('');
  return `<div class="tp-karta" data-id="${esc(t.id)}">
    <h3>${esc(t.n)}</h3>
    <p class="tp-meta">${t.k} класс · ${esc(IMENA_NAZVANIE[t.pr])} · ${esc(VID_NAZVANIE[t.vid])} · ${esc(VREMYA_NAZVANIE[t.vremya])} · ${kup}</p>
    <div class="tp-knopki">
      <button type="button" class="btn" data-tp-open="${esc(t.id)}">${otkryta ? 'Скрыть план' : 'Открыть план'}</button>
      <button type="button" class="btn" data-tp-vved="${esc(t.id)}">Взять для введения</button>
      <button type="button" class="btn" data-tp-plan="${esc(t.id)}">Взять в план</button>
    </div>
    ${otkryta ? `<div class="tp-podrobno">
      <p><b>Вопрос:</b> ${esc(t.vopros)}</p>
      <p><b>Цель:</b> ${esc(t.cel)}</p>
      <p><b>Задачи:</b></p>
      <ul>${zadHtml}</ul>
      <p><b>План работы:</b></p>
      <ol>${planHtml}</ol>
      <p><b>Что показать в конце:</b> ${esc(t.pokazat)}</p>
      <p><b>Трудность и решение:</b> ${esc(t.trudnost)}</p>
    </div>` : ''}
  </div>`;
}

// --- Помощник 1: Подобрать тему ---
let tekSpisok = [];
let otkrytId = '';
let pokazano = 4;

function filtryPodbor() {
  return {
    klass: $('tp-klass')?.value ?? '',
    predmet: $('tp-predmet')?.value ?? '',
    vid: $('tp-vid')?.value ?? '',
    vremya: $('tp-vremya')?.value ?? '',
    bezPokupok: Boolean($('tp-bez')?.checked),
    poisk: $('tp-poisk')?.value ?? '',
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
  const schet = $('tp-podbor-schet');
  const box = $('tp-podbor-otvet');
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
    ? `<p class="tp-knopki"><button type="button" class="btn" id="tp-pokazat-eshche">Показать ещё</button></p>`
    : '';
  box.innerHTML = `<div class="tp-spisok-kart">${videno.map((t) => narisovatKartochku(t, t.id === otkrytId)).join('')}</div>${eshche}`;
}

function privyazatPodbor() {
  for (const id of ['tp-klass', 'tp-predmet', 'tp-vid', 'tp-vremya', 'tp-bez']) {
    $(id)?.addEventListener('change', () => { nachali(); obnovitPodbor(true); });
  }
  $('tp-poisk')?.addEventListener('input', () => { nachali(); obnovitPodbor(true); });
  $('tp-drugaya')?.addEventListener('click', () => {
    nachali();
    if (!tekSpisok.length) return;
    const sled = druguyuTemu(tekSpisok, otkrytId);
    if (sled) {
      otkrytId = sled.id;
      obnovitPodbor(false);
    }
  });
  $('tp-podbor-otvet')?.addEventListener('click', (e) => {
    if (e.target.closest('#tp-pokazat-eshche')) {
      nachali();
      pokazano += 6;
      obnovitPodbor(false);
      return;
    }
    const openBtn = e.target.closest('[data-tp-open]');
    if (openBtn) {
      nachali();
      const id = openBtn.dataset.tpOpen;
      otkrytId = otkrytId === id ? '' : id;
      obnovitPodbor(false);
      return;
    }
    const vvedBtn = e.target.closest('[data-tp-vved]');
    if (vvedBtn) {
      nachali();
      const t = temaPoId(vvedBtn.dataset.tpVved);
      vybratTemuVPodbor(t);
      $('vvedenie-pom')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const planBtn = e.target.closest('[data-tp-plan]');
    if (planBtn) {
      nachali();
      const t = temaPoId(planBtn.dataset.tpPlan);
      vybratTemuVPodbor(t);
      $('moy-plan')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

// --- Помощник 2: Собрать введение ---
function zapolnitSpisokTem(selId, defId) {
  const sel = $(selId);
  if (!sel) return;
  const groups = [1, 2, 3, 4].map((k) => {
    const opts = TEMY.filter((t) => t.k === k)
      .map((t) => `<option value="${esc(t.id)}"${t.id === defId ? ' selected' : ''}>${esc(t.n)}</option>`)
      .join('');
    return `<optgroup label="${k} класс">${opts}</optgroup>`;
  }).join('');
  sel.innerHTML = groups;
}

function obnovitVvedenie() {
  const t = temaPoId($('tp-vved-tema')?.value);
  const txt = sobratVvedenie(t, {
    pochemu: $('tp-vved-pochemu')?.value ?? '',
    gipoteza: $('tp-vved-gip')?.value ?? '',
    kakProveril: $('tp-vved-kak')?.value ?? '',
    dlina: $('tp-vved-dlina')?.value ?? 'obychno',
  });
  const pole = $('tp-vved-tekst');
  if (pole) pole.value = txt;
  const st = $('tp-vved-status');
  if (st) { st.textContent = ''; st.className = 'tp-status'; }
}

function privyazatVvedenie() {
  for (const id of ['tp-vved-tema', 'tp-vved-dlina']) {
    $(id)?.addEventListener('change', () => { nachali(); obnovitVvedenie(); });
  }
  for (const id of ['tp-vved-pochemu', 'tp-vved-gip', 'tp-vved-kak']) {
    $(id)?.addEventListener('input', () => { nachali(); obnovitVvedenie(); });
  }
  $('tp-vved-kop')?.addEventListener('click', async () => {
    nachali();
    const pole = $('tp-vved-tekst');
    const st = $('tp-vved-status');
    if (!pole || !st) return;
    try {
      await navigator.clipboard.writeText(pole.value);
      st.textContent = 'Текст скопирован.';
      st.className = 'tp-status';
    } catch {
      pole.select();
      const ok = document.execCommand && document.execCommand('copy');
      st.textContent = ok ? 'Текст скопирован.' : 'Выделите текст и нажмите «Копировать».';
      st.className = ok ? 'tp-status' : 'tp-status tp-err';
    }
  });
}

// --- Помощник 3: Мой план (с PDF) ---
function obnovitPlan() {
  const t = temaPoId($('tp-plan-tema')?.value);
  const startRaw = $('tp-plan-start')?.value ?? '';
  const endRaw = $('tp-plan-end')?.value ?? '';
  const st = $('tp-plan-status');
  const box = $('tp-plan-otvet');
  if (!box) return;

  const d1 = parseDateInput(startRaw);
  const d2 = parseDateInput(endRaw);
  if (!d1 || !d2) {
    if (st) { st.textContent = 'Укажите даты в формате 31.12.2026.'; st.className = 'tp-status tp-err'; }
    box.innerHTML = '';
    return;
  }
  if (d2 < d1) {
    if (st) { st.textContent = 'Дата сдачи не может быть раньше даты начала.'; st.className = 'tp-status tp-err'; }
    box.innerHTML = '';
    return;
  }
  if (st) { st.textContent = ''; st.className = 'tp-status'; }

  const pl = planPoDnyam(t, d1, d2);
  const rows = pl.stroki.map((r) => `<tr><td>${r.nomer}</td><td>${esc(r.data)}</td><td>${esc(r.shag)}</td></tr>`).join('');
  box.innerHTML = `<p><b>${esc(pl.tema.n)}</b> (${pl.vseDni} ${pl.dniSlovo}: ${esc(pl.start)} – ${esc(pl.konec)})</p>
    <div class="tp-tabl-wrap"><table class="tp-tabl"><thead><tr><th>№</th><th>Дата</th><th>Шаг</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function privyazatPlan() {
  const seg = new Date();
  const cherez = new Date(seg.getTime());
  cherez.setDate(cherez.getDate() + 14);
  if ($('tp-plan-start') && !$('tp-plan-start').value) $('tp-plan-start').value = formatDateRu(seg);
  if ($('tp-plan-end') && !$('tp-plan-end').value) $('tp-plan-end').value = formatDateRu(cherez);

  for (const id of ['tp-plan-tema', 'tp-plan-start', 'tp-plan-end', 'tp-plan-imya']) {
    $(id)?.addEventListener('input', () => { nachali(); obnovitPlan(); });
    $(id)?.addEventListener('change', () => { nachali(); obnovitPlan(); });
  }
  $('tp-plan-pdf')?.addEventListener('click', async (e) => {
    const knopka = e.currentTarget;
    nachali();
    const st = $('tp-plan-status');
    const t = temaPoId($('tp-plan-tema')?.value);
    const startRaw = $('tp-plan-start')?.value ?? '';
    const endRaw = $('tp-plan-end')?.value ?? '';
    const d1 = parseDateInput(startRaw);
    const d2 = parseDateInput(endRaw);
    if (!d1 || !d2 || d2 < d1) {
      if (st) { st.textContent = 'Проверьте даты начала и сдачи (формат 31.12.2026).'; st.className = 'tp-status tp-err'; }
      return;
    }
    if (st) { st.textContent = 'Собираем лист PDF…'; st.className = 'tp-status'; }
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const vse = listPlanPdf(t, d1, d2, $('tp-plan-imya')?.value ?? '');
      const bytes = await listyPdf(vse, [new Uint8Array(reg), new Uint8Array(bold)], 'Мой план проекта');
      savePdf(bytes, 'moy-plan-proekta.pdf', knopka);
      if (st) { st.textContent = 'Лист PDF готов.'; st.className = 'tp-status'; }
    } catch {
      if (st) { st.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.'; st.className = 'tp-status tp-err'; }
    }
  });
}

// --- Помощник 4: Тренажёр «Цель или задача» ---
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
    vzyat: () => peremeshat(voprosyCeli()).slice(0, 8),
    shag: (d) => {
      if (d.k > 0) return null;
      const q = d.q;
      return {
        pole: `<p class="mr-fraza"><mark>${esc(q.fraza)}</mark></p>`,
        vopros: 'К чему относится эта фраза?',
        v: q.varianty.map((t, i) => ({
          t,
          verno: i === q.verno,
          h: i === q.verno ? q.razbor : `Подумайте: это главный итог, шаг работы, догадка или вопрос?`,
        })),
      };
    },
    karta: (q) => `<p><b>${esc(q.varianty[q.verno])}.</b> ${esc(q.razbor)}</p>`,
    imya: (q) => `${esc(q.fraza)} (${esc(q.varianty[q.verno])})`,
    nachali,
  });
}

function start() {
  zapolnitSpisokTem('tp-vved-tema', 't4-01');
  zapolnitSpisokTem('tp-plan-tema', 't4-01');
  obnovitPodbor(true);
  obnovitVvedenie();
  privyazatPodbor();
  privyazatVvedenie();
  privyazatPlan();
  obnovitPlan();
  zapustitTrenazher();
  gotovo('temypr');
}

start();
