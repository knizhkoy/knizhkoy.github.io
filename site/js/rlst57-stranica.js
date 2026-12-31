// Страница генератора рабочих листов для 5–7 классов.
import {
  KLASSY, PREDMETY, PREDMETY_PO_KLASSU, TRUDNOST,
  temy, sobrat, smeshannyy, formatCard, layoutList, plan, layoutPlan,
  ochistitImya, ochistitKlass,
} from './engine/rlst57.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('rlst57');
if (!root) throw Error('Не найден контейнер #rlst57');

const klass = KLASSY.includes(Number(root.dataset.klass)) ? Number(root.dataset.klass) : 5;
const subjectsForGrade = PREDMETY_PO_KLASSU[klass];

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

const elPred = $('rs-predmet');
const elTema = $('rs-tema');
const elTrud = $('rs-trud');
const elKol = $('rs-kol');
const elSeed = $('rs-seed');
const elName = $('rs-name');
const elKtext = $('rs-ktext');
const elMix = $('rs-mix');
const elNew = $('rs-new');
const elPdf = $('rs-pdf');
const elPdfAns = $('rs-pdf-otv');
const elPrev = $('rs-prev');
const elStatus = $('rs-status');
const elPlanWrap = $('rs-plan');
const elPlanWeeks = $('rs-plan-weeks');
const elPlanSubs = $('rs-plan-subs');
const elPlanBtn = $('rs-plan-pdf');
const elPlanErr = $('rs-plan-err');

let current = null;
let currentPlan = null;
const doneMap = new Set();

function fillSubjects() {
  if (!elPred) return;
  elPred.replaceChildren();
  for (const s of subjectsForGrade) {
    const opt = el('option', '', PREDMETY[s]);
    opt.value = s;
    elPred.append(opt);
  }
}

function fillThemes() {
  if (!elTema || !elPred) return;
  elTema.replaceChildren();
  const list = temy(klass, elPred.value);
  for (const t of list) {
    const opt = el('option', '', t.title);
    opt.value = t.id;
    elTema.append(opt);
  }
}

function fillPlanSubjects() {
  if (!elPlanSubs) return;
  elPlanSubs.replaceChildren();
  for (const s of subjectsForGrade) {
    const lbl = el('label', 'rlsv-chk-row');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = s;
    cb.checked = true;
    cb.addEventListener('change', renderPlan);
    const sp = el('span', '', PREDMETY[s]);
    lbl.append(cb, sp);
    elPlanSubs.append(lbl);
  }
}

function renderCard(card, idx) {
  const c = formatCard(card);
  const box = el('article', 'rlsv-card');
  const head = el('div', 'rlsv-card-head');
  const titleText = card.subjectLabel
    ? `${idx + 1}. ${c.type} · ${card.subjectLabel}`
    : `${idx + 1}. ${c.type}`;
  head.append(el('span', 'rlsv-card-type', titleText));
  box.append(head);
  box.append(el('p', 'rlsv-card-q', c.prompt));

  if (c.primery) {
    const ul = el('ul', 'rlsv-primery');
    for (const p of c.primery) {
      ul.append(el('li', '', /=|\?|__|от /u.test(p) ? p : `${p} = _____`));
    }
    box.append(ul);
  } else if (c.grid) {
    const wrap = el('div', 'rlsv-match-wrap');
    const tbl = el('table', 'rlsv-table');
    const thead = el('thead');
    const hr = el('tr');
    hr.append(el('th', '', 'Левый столбец'), el('th', '', 'Правый столбец'));
    thead.append(hr);
    tbl.append(thead);
    const tbody = el('tbody');
    const letters = ['А', 'Б', 'В', 'Г', 'Д'];
    c.grid.forEach((row, j) => {
      const tr = el('tr');
      tr.append(el('td', '', row[0] ? `${j + 1}) ${row[0]}` : ''), el('td', '', row[1] ? `${letters[j] || j + 1}) ${row[1]}` : ''));
      tbody.append(tr);
    });
    tbl.append(tbody);
    wrap.append(tbl);
    box.append(wrap);
  } else if (c.table) {
    const tbl = el('table', 'rlsv-table');
    const thead = el('thead');
    const hr = el('tr');
    for (const h of c.table[0]) hr.append(el('th', '', h));
    thead.append(hr);
    tbl.append(thead);
    const tbody = el('tbody');
    for (let r = 1; r < c.table.length; r++) {
      const tr = el('tr');
      for (const cell of c.table[r]) tr.append(el('td', '', cell || '______'));
      tbody.append(tr);
    }
    tbl.append(tbody);
    box.append(tbl);
  } else {
    box.append(el('div', 'rlsv-blank', 'Ответ: ____________________________'));
  }

  const dHint = el('details', 'rlsv-det');
  dHint.append(el('summary', '', 'Подсказка'), el('p', '', c.hint));
  const dSol = el('details', 'rlsv-det');
  dSol.append(el('summary', '', 'Ответ и решение'), el('p', 'rlsv-ans', `Ответ: ${c.answer}`), el('p', '', c.solution));
  box.append(dHint, dSol);
  return box;
}

function build(newSeed = false, mix = false) {
  if (newSeed && elSeed) {
    elSeed.value = String(Math.floor(100 + Math.random() * 9000));
  }
  const sd = Math.max(1, Number(elSeed?.value) || 1);
  const cnt = Number(elKol?.value) || 6;
  const nm = ochistitImya(elName?.value || '');
  const kt = ochistitKlass(elKtext?.value || `${klass} класс`);
  const d = Number(elTrud?.value) || 2;
  const sh = mix
    ? smeshannyy(klass, cnt, sd, nm, kt)
    : sobrat(klass, elPred?.value || subjectsForGrade[0], elTema?.value || '', d, cnt, sd, nm, kt);

  if (!sh.ok) {
    if (elStatus) elStatus.textContent = sh.error;
    return;
  }
  current = sh;
  if (elStatus) {
    const subjLabel = sh.subject === 'mix' ? 'Повторение' : PREDMETY[sh.subject];
    const diffLabel = sh.subject === 'mix' ? 'смешанная' : TRUDNOST[sh.d - 1];
    elStatus.textContent = `${subjLabel}: ${sh.title} · ${diffLabel} · заданий: ${sh.count} · лист № ${sh.seed}`;
  }
  if (elPrev) {
    elPrev.replaceChildren();
    sh.cards.forEach((c, i) => elPrev.append(renderCard(c, i)));
  }
}

// PDF собирается так же, как у листов 1–4 классов: PT Sans и list-pdf.js
async function pdfList(pages, title) {
  const [{ listyPdf }, { shrift }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js')]);
  const fonts = await Promise.all(['Regular', 'Bold'].map(async (s) => new Uint8Array(await shrift(s))));
  return listyPdf(pages, fonts, title);
}

async function downloadPdf(answer) {
  if (!current) build(false, false);
  if (!current?.ok) return;
  try {
    const pages = layoutList(current, answer);
    const bytes = await pdfList(pages, `${current.klass} класс · ${current.title}`);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `list-${current.klass}kl-${current.subject}-${current.seed}${answer ? '-otvety' : ''}.pdf`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    schitaem('rlst57');
  } catch (err) {
    if (elStatus) elStatus.textContent = 'Не удалось собрать PDF: ' + (err?.message || 'попробуйте ещё раз.');
  }
}

function selectedPlanSubjects() {
  if (!elPlanSubs) return subjectsForGrade;
  return [...elPlanSubs.querySelectorAll('input[type="checkbox"]:checked')].map((i) => i.value);
}

function renderPlan() {
  if (!elPlanWrap) return;
  const weeks = Number(elPlanWeeks?.value) || 2;
  const subs = selectedPlanSubjects();
  const p = plan(klass, weeks, subs);
  if (!p.ok) {
    currentPlan = null;
    elPlanWrap.replaceChildren();
    if (elPlanErr) elPlanErr.textContent = p.error;
    return;
  }
  if (elPlanErr) elPlanErr.textContent = '';
  currentPlan = p;
  elPlanWrap.replaceChildren();
  const tbl = el('table', 'rlsv-table rlsv-plan-table');
  const thead = el('thead');
  const hr = el('tr');
  hr.append(el('th', '', 'День'), el('th', '', 'Предмет и тема'), el('th', '', 'Готово'));
  thead.append(hr);
  tbl.append(thead);
  const tbody = el('tbody');
  p.rows.forEach((r, idx) => {
    const key = `${r.week}-${idx}`;
    r.done = doneMap.has(key);
    const tr = el('tr');
    tr.append(el('td', '', `Н${r.week}, ${r.day}`), el('td', '', `${r.subject}: ${r.title}`));
    const td = el('td', 'rlsv-td-chk');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = r.done;
    cb.setAttribute('aria-label', `Отметить: неделя ${r.week}, ${r.day}`);
    cb.addEventListener('change', () => {
      if (cb.checked) doneMap.add(key);
      else doneMap.delete(key);
      r.done = cb.checked;
    });
    td.append(cb);
    tr.append(td);
    tbody.append(tr);
  });
  tbl.append(tbody);
  elPlanWrap.append(tbl);
}

async function downloadPlanPdf() {
  if (!currentPlan?.ok) return;
  try {
    const pages = layoutPlan(currentPlan);
    const bytes = await pdfList(pages, `Лист в день · ${klass} класс`);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plan-list-v-den-${klass}kl.pdf`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    schitaem('rlst57');
  } catch (err) {
    if (elPlanErr) elPlanErr.textContent = 'Не удалось собрать PDF плана.';
  }
}

fillSubjects();
fillThemes();
fillPlanSubjects();
if (elPred) elPred.addEventListener('change', () => { fillThemes(); build(false, false); });
if (elTema) elTema.addEventListener('change', () => build(false, false));
if (elTrud) elTrud.addEventListener('change', () => build(false, false));
if (elKol) elKol.addEventListener('change', () => build(false, false));
if (elSeed) elSeed.addEventListener('change', () => build(false, false));
if (elName) elName.addEventListener('input', () => build(false, false));
if (elKtext) elKtext.addEventListener('input', () => build(false, false));
if (elNew) elNew.addEventListener('click', () => build(true, false));
if (elMix) elMix.addEventListener('click', () => build(true, true));
if (elPdf) elPdf.addEventListener('click', () => downloadPdf(false));
if (elPdfAns) elPdfAns.addEventListener('click', () => downloadPdf(true));
if (elPlanWeeks) elPlanWeeks.addEventListener('change', renderPlan);
if (elPlanBtn) elPlanBtn.addEventListener('click', downloadPlanPdf);

build(false, false);
renderPlan();
gotovo('rlst57');
