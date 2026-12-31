// Страница «Калькулятор пеней по налогам 2026–2027» (ст. 75 НК РФ).
// Все вычисления выполняются локально в браузере, без отправки данных в сеть, localStorage и cookies.
import { esc } from './engine/schet.js';
import {
  fmtDateRu,
  fmtRub,
  fmtStavkaBp,
  proveritTrebovanie,
  raschetDnevnyy,
  raschetPeney,
  sklonDney,
} from './engine/penal.js';
import { KLYUCHEVYE_STAVKI, NALOGI_SROKI, PROVERENO, VOPROSY_BANK } from './engine/penal-slova.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const KONTEYNER = 'penal';

function renderTablicaOtrezkov(otrezki) {
  if (!otrezki.length) return '';
  const rows = otrezki
    .map(
      (s) =>
        `<tr>` +
        `<td>${fmtDateRu(s.s)} – ${fmtDateRu(s.po)} (${s.dney}\u00a0дн.)</td>` +
        `<td>${s.moratoriy ? 'Мораторий (0%)' : `${fmtStavkaBp(s.stavkaBp)} · 1/${s.dolyaZnam}`}</td>` +
        `<td>${fmtRub(s.kop)}</td>` +
        `</tr>`,
    )
    .join('');
  return (
    `<div class="penal-tbl-wrap" tabindex="0" role="region" aria-label="Расчёт по отрезкам">` +
    `<table class="penal-tbl">` +
    `<thead><tr><th>Период</th><th>Ставка и доля</th><th>Пени</th></tr></thead>` +
    `<tbody>${rows}</tbody>` +
    `</table></div>`
  );
}

let posledniyItogKop = 0n;

function obnovitOsnovnoy() {
  const kto = $('pn-kto').value;
  const summa = $('pn-summa').value;
  const srok = $('pn-srok').value;
  const oplata = $('pn-oplata').value;
  const sdvig = $('pn-sdvig').checked;
  const moratoriy = $('pn-moratoriy').checked;
  const novayaStavka = $('pn-novaya')?.value ?? '';

  const r = raschetPeney({ kto, summa, srok, oplata, sdvig, moratoriy, novayaStavka });
  const box = $('pn-otvet');
  if (!r.ok) {
    posledniyItogKop = 0n;
    box.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
    obnovitTrebovanie();
    return;
  }

  posledniyItogKop = r.itogKop;
  const znak = r.tochnoRavno ? '=' : '≈';
  const sdvigNote = r.sdvinut
    ? `<p class="penal-note">Срок ${fmtDateRu(r.srokIsh)} перенесён на ${fmtDateRu(r.srokFakt)} (п. 7 ст. 6.1 НК РФ).</p>`
    : '';
  const shagiHtml = r.shagi.map((s) => `<li>${esc(s)}</li>`).join('');
  const tabHtml = r.otrezki.length ? `<details class="penal-det" open><summary>Отрезки по ставкам (${r.otrezki.length})</summary>${renderTablicaOtrezkov(r.otrezki)}</details>` : '';

  box.innerHTML =
    `<p class="sk-itogo">Пени ${znak} <b>${fmtRub(r.itogKop)}</b></p>` +
    `<p class="penal-note">Дней просрочки: <b>${sklonDney(r.dneyVsego)}</b>${r.dneyMoratoriy ? ` (из них мораторий: ${sklonDney(r.dneyMoratoriy)})` : ''}.</p>` +
    sdvigNote +
    tabHtml +
    `<ol class="sk-shagi">${shagiHtml}</ol>` +
    `<p class="penal-note">Это расчёт для проверки, точную сумму смотрите в личном кабинете налоговой.</p>`;

  obnovitTrebovanie();
}

// Помощник 2: Частичные оплаты (до 8 строк)
let platezhi = [
  { data: '2026-06-15', summa: '20000' },
];

function renderPlatezhiForm() {
  const wrap = $('pn-plat-spisok');
  if (!wrap) return;
  wrap.innerHTML = platezhi
    .map(
      (p, i) =>
        `<div class="penal-plat-row">` +
        `<label class="penal-field">Дата оплаты ${i + 1}<input type="date" data-pi="${i}" data-pk="data" value="${esc(p.data)}"></label>` +
        `<label class="penal-field">Сумма, руб.<input type="text" inputmode="decimal" data-pi="${i}" data-pk="summa" value="${esc(p.summa)}"></label>` +
        `<button type="button" class="btn" data-pdel="${i}">Убрать</button>` +
        `</div>`,
    )
    .join('');
  const addBtn = $('pn-plat-add');
  if (addBtn) addBtn.disabled = platezhi.length >= 8;
  obnovitChasti();
}

function obnovitChasti() {
  const r = raschetPeney({
    kto: $('pn-kto').value,
    summa: $('pn-summa').value,
    srok: $('pn-srok').value,
    oplata: $('pn-oplata').value,
    sdvig: $('pn-sdvig').checked,
    moratoriy: $('pn-moratoriy').checked,
    novayaStavka: $('pn-novaya')?.value ?? '',
    platezhi,
  });
  const box = $('pn-chasti-otvet');
  if (!box) return;
  if (!r.ok) {
    box.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
    return;
  }
  const znak = r.tochnoRavno ? '=' : '≈';
  box.innerHTML =
    `<p class="sk-itogo">С учётом оплат: <b>${znak} ${fmtRub(r.itogKop)}</b></p>` +
    `<p class="penal-note">Остаток долга после частичных оплат: <b>${fmtRub(r.ostatokKop)}</b></p>` +
    (r.otrezki.length ? `<details class="penal-det"><summary>Показать таблицу отрезков (${r.otrezki.length})</summary>${renderTablicaOtrezkov(r.otrezki)}</details>` : '') +
    `<p class="penal-note">День частичной оплаты считается по старому остатку, снижение действует со следующего дня.</p>`;
}

// Помощник 3: Проверить требование
function obnovitTrebovanie() {
  const box = $('pn-treb-otvet');
  if (!box) return;
  const val = $('pn-treb-summa').value;
  const r = proveritTrebovanie(val, posledniyItogKop);
  if (!r.ok) {
    box.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
    return;
  }
  const pr = r.prichiny.map((x) => `<li>${esc(x)}</li>`).join('');
  const zag =
    r.raznicaKop === 0n
      ? 'Расхождения нет: <b>0,00\u00a0руб.</b>'
      : r.raznicaKop > 0n
        ? `В требовании больше на <b>${fmtRub(r.raznicaKop)}</b>`
        : `В требовании меньше на <b>${fmtRub(-r.raznicaKop)}</b>`;
  box.innerHTML =
    `<p class="sk-itogo">${zag}</p>` +
    `<p class="penal-note">Наш расчёт: ${fmtRub(r.raschetKop)}, в требовании: ${fmtRub(r.trebKop)}</p>` +
    `<ul class="sk-shagi">${pr}</ul>`;
}

// Помощник 4: Сколько набегает в день и в месяц
function obnovitDnevnyy() {
  const box = $('pn-dn-otvet');
  if (!box) return;
  const r = raschetDnevnyy($('pn-dn-summa').value, $('pn-dn-kto').value, $('pn-dn-stavka').value);
  if (!r.ok) {
    box.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
    return;
  }
  const html =
    r.kto === 'org'
      ? `<p class="sk-itogo">В день (1/150): <b>≈ ${fmtRub(r.den150Kop)}</b></p>` +
        `<p class="penal-note">За 30 дней по 1/150 (31–90 дни): ≈ <b>${fmtRub(r.mes150Kop)}</b>. За 30 дней по 1/300 (1–30 и с 91-го дня): ≈ <b>${fmtRub(r.mes300Kop)}</b>.</p>`
      : `<p class="sk-itogo">В день (1/300): <b>≈ ${fmtRub(r.den300Kop)}</b></p>` +
        `<p class="penal-note">За 30 календарных дней: ≈ <b>${fmtRub(r.mes300Kop)}</b> (при ставке ${fmtStavkaBp(r.stavkaBp)}).</p>`;
  box.innerHTML = html;
}

// Таблица ключевой ставки (с фильтром по году)
function renderStavki() {
  const god = $('pn-st-god')?.value ?? 'all';
  const tbody = $('pn-st-telo');
  if (!tbody) return;
  const list = [...KLYUCHEVYE_STAVKI]
    .reverse()
    .filter((x) => god === 'all' || String(x.god) === god || x.s.startsWith(god));
  tbody.innerHTML = list
    .map(
      (x) =>
        `<tr><td>с ${fmtDateRu(x.s)}</td><td>${String(x.stavka).replace('.', ',')}%</td></tr>`,
    )
    .join('');
}

// Проверка знаний (8 вопросов, без процентов, без мусорных приписок)
let qIdx = 0;
let qOtveceno = false;
let qVerno = 0;
let qVsego = 0;

function renderQuiz() {
  const box = $('pn-quiz');
  if (!box) return;
  const q = VOPROSY_BANK[qIdx];
  const opts = q.varianty
    .map((t, i) => `<button type="button" class="penal-quiz-opt" data-qi="${i}">${esc(t)}</button>`)
    .join('');
  box.innerHTML =
    `<p class="penal-quiz-meta">Вопрос ${qIdx + 1} из ${VOPROSY_BANK.length}${qVsego ? ` · Верно: ${qVerno} из ${qVsego}` : ''}</p>` +
    `<p class="mr-fraza">${esc(q.vopros)}</p>` +
    `<div class="penal-quiz-opts">${opts}</div>` +
    `<div id="pn-quiz-res" class="sk-razbor" hidden></div>` +
    `<div class="penal-btns"><button type="button" class="btn" id="pn-quiz-next">Следующий вопрос</button></div>`;
  qOtveceno = false;

  box.querySelectorAll('.penal-quiz-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (qOtveceno) return;
      qOtveceno = true;
      qVsego++;
      schitaem(KONTEYNER);
      const vybr = Number(btn.dataset.qi);
      const ok = vybr === q.verno;
      if (ok) qVerno++;
      box.querySelectorAll('.penal-quiz-opt').forEach((b, j) => {
        if (j === q.verno) b.classList.add('penal-ok');
        else if (j === vybr) b.classList.add('penal-bad');
        b.disabled = true;
      });
      const res = $('pn-quiz-res');
      res.hidden = false;
      res.innerHTML = `<p><b>${ok ? 'Верно!' : 'Неверно.'}</b> ${esc(q.poyasnenie)}</p>`;
      const meta = box.querySelector('.penal-quiz-meta');
      if (meta) meta.textContent = `Вопрос ${qIdx + 1} из ${VOPROSY_BANK.length} · Верно: ${qVerno} из ${qVsego}`;
    });
  });

  $('pn-quiz-next').addEventListener('click', () => {
    schitaem(KONTEYNER);
    qIdx = (qIdx + 1) % VOPROSY_BANK.length;
    renderQuiz();
  });
}

function init() {
  if (!$(KONTEYNER)) return;

  // Заполняем список налогов
  const nalogSel = $('pn-nalog');
  if (nalogSel) {
    nalogSel.innerHTML = NALOGI_SROKI.map((n) => `<option value="${n.id}">${esc(n.nazvanie)}</option>`).join('');
    nalogSel.value = 'usn-org-2026';
    nalogSel.addEventListener('change', () => {
      const item = NALOGI_SROKI.find((n) => n.id === nalogSel.value);
      if (item && item.srok) {
        $('pn-srok').value = item.srok;
        $('pn-kto').value = item.kto;
      }
      schitaem(KONTEYNER);
      obnovitOsnovnoy();
      obnovitChasti();
    });
  }

  // Слушатели основного калькулятора
  ['pn-kto', 'pn-summa', 'pn-srok', 'pn-oplata', 'pn-sdvig', 'pn-moratoriy', 'pn-novaya'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    const ev = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(ev, () => {
      schitaem(KONTEYNER);
      obnovitOsnovnoy();
      obnovitChasti();
    });
  });

  // Частичные оплаты
  const platWrap = $('pn-plat-spisok');
  if (platWrap) {
    platWrap.addEventListener('input', (e) => {
      const i = e.target.dataset.pi;
      const k = e.target.dataset.pk;
      if (i !== undefined && k) {
        platezhi[Number(i)][k] = e.target.value;
        schitaem(KONTEYNER);
        obnovitChasti();
      }
    });
    platWrap.addEventListener('click', (e) => {
      const d = e.target.dataset.pdel;
      if (d !== undefined) {
        platezhi.splice(Number(d), 1);
        schitaem(KONTEYNER);
        renderPlatezhiForm();
      }
    });
  }
  const addBtn = $('pn-plat-add');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      if (platezhi.length >= 8) return;
      platezhi.push({ data: $('pn-oplata').value, summa: '10000' });
      schitaem(KONTEYNER);
      renderPlatezhiForm();
    });
  }

  // Проверка требования
  $('pn-treb-summa')?.addEventListener('input', () => {
    schitaem(KONTEYNER);
    obnovitTrebovanie();
  });

  // Дневной/месячный расчёт
  ['pn-dn-summa', 'pn-dn-kto', 'pn-dn-stavka'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
      schitaem(KONTEYNER);
      obnovitDnevnyy();
    });
  });

  // Таблица ключевой ставки
  $('pn-st-god')?.addEventListener('change', renderStavki);

  // Стартовый расчёт сразу при открытии
  obnovitOsnovnoy();
  renderPlatezhiForm();
  obnovitDnevnyy();
  renderStavki();
  renderQuiz();
  gotovo(KONTEYNER);

  const upd = $('pn-upd-date');
  if (upd) upd.textContent = PROVERENO;
}

init();
