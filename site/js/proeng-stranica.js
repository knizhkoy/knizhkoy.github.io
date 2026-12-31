// Скрипт страницы «Проекты по английскому языку»: 3 помощника, озвучка (en-GB), PDF через listyPdf, проверка себя.
import {
  formatTimer,
  HOBBY_SLOVAR,
  naytiTemu,
  OFORMLENIYA,
  PET_SLOVAR,
  podborTem,
  proektNaList,
  QUIZ_BANK,
  SEASON_SLOVAR,
  sobratProekt,
  TEMY,
} from './engine/proeng.js';
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let tekTemaId = TEMY[0].id;
let tekProekt = null;
let trIdx = 0;
let trPokazRu = false;
let timerId = null;
let timerSec = 60;
let shriftyCache = null;

function zapolnitSpisok(el, pary, val) {
  if (!el) return;
  el.innerHTML = pary.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(val) ? ' selected' : ''}>${esc(t)}</option>`).join('');
}

function renderKartochki() {
  const klass = $('pe-klass-filtr').value;
  const interes = $('pe-interes').value;
  const list = podborTem(klass, interes);
  $('pe-kartochki').innerHTML = list.map((t) => {
    const akt = t.id === tekTemaId ? ' preng-karta-akt' : '';
    return `<div class="preng-karta${akt}">
      <h3>${esc(t.nazvEn)}</h3>
      <p><b>${esc(t.nazvRu)}</b></p>
      <p class="preng-meta">${t.klass} класс · ${esc(t.tip)} · ${esc(t.slozhnost)} · ${t.dney} дн.</p>
      <p>${esc(t.vopros)}</p>
      <button type="button" class="btn${t.id === tekTemaId ? ' primary' : ''}" data-tema="${esc(t.id)}">Выбрать тему</button>
    </div>`;
  }).join('');
  renderDetaliTemy(naytiTemu(tekTemaId));
}

function renderDetaliTemy(t) {
  const box = $('pe-tema-detali');
  if (!box) return;
  box.innerHTML = `<div class="preng-detali">
    <p><b>${esc(t.nazvEn)}</b> – ${esc(t.nazvRu)} (${t.klass} класс, ${esc(t.tip)}, ${t.dney} дн.)</p>
    <p><b>Цель:</b> ${esc(t.cel)}</p>
    <h4>Задачи</h4>
    <ul>${t.zadachi.map((z) => `<li>${esc(z)}</li>`).join('')}</ul>
    <h4>План работы</h4>
    <ol>${t.plan.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    <p><b>Что нарисовать:</b> ${esc(t.risunok)}</p>
  </div>`;
}

function obnovitProekt() {
  tekTemaId = $('pe-tema').value || tekTemaId;
  const opt = {
    imya: $('pe-imya').value,
    klassStr: $('pe-klass-str').value,
    city: $('pe-city').value,
    pet: $('pe-pet').value,
    season: $('pe-season').value,
    hobby: $('pe-hobby').value,
  };
  const oform = $('pe-oform').value || 'nebo';
  tekProekt = sobratProekt(tekTemaId, opt);

  const enHtml = tekProekt.predlozheniya.map(([en]) => `<p>${esc(en)}</p>`).join('');
  const ruHtml = tekProekt.predlozheniya.map(([, ru]) => `<p>${esc(ru)}</p>`).join('');
  const slovaHtml = tekProekt.slova.map(([en, ru, h]) => `<li><b>${esc(en)}</b> [${esc(h)}] – ${esc(ru)}</li>`).join('');
  const vopHtml = tekProekt.voprosy.map(([q, qr, a, ar]) => `<li><b>${esc(q)}</b> (${esc(qr)})<br>${esc(a)} – ${esc(ar)}</li>`).join('');

  $('pe-otvet').innerHTML = `
    <p><b>${esc(tekProekt.tema.nazvEn)}</b> – ${esc(tekProekt.tema.nazvRu)} (${esc(tekProekt.imya)}, ${esc(tekProekt.klassStr)}, г. ${esc(tekProekt.city)})</p>
    <div class="preng-para">
      <div class="preng-blok"><p><b>English text</b></p>${enHtml}</div>
      <div class="preng-blok"><p><b>Перевод</b></p>${ruHtml}</div>
    </div>
    <details>
      <summary>8 слов и 3 вопроса по теме</summary>
      <ul>${slovaHtml}</ul>
      <ol>${vopHtml}</ol>
    </details>
  `;

  const list = proektNaList(tekProekt, oform);
  $('pe-preview').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" role="img" aria-label="Предпросмотр листа проекта А4"><rect width="210" height="297" fill="#fff"/>${vSvg(list)}</svg>`;

  if (trIdx >= tekProekt.predlozheniya.length) trIdx = 0;
  renderTrener();
}

function vybratTemu(id) {
  tekTemaId = id;
  const t = naytiTemu(id);
  $('pe-tema').value = id;
  $('pe-klass-str').value = `${t.klass} «А»`;
  trIdx = 0;
  trPokazRu = false;
  obnovitProekt();
  renderKartochki();
}

function dostupenEnGb() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.find((v) => /en-GB/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang)) || null;
}

function obnovitKnopkuZvuka() {
  const btn = $('pe-tr-zvuk');
  if (!btn) return;
  const ok = Boolean(dostupenEnGb());
  btn.classList.toggle('preng-bez-btn', !ok);
}

function renderTrener() {
  if (!tekProekt) return;
  const vse = tekProekt.predlozheniya;
  const [en, ru] = vse[trIdx] || vse[0];
  $('pe-tr-schet').textContent = `Предложение ${trIdx + 1} из ${vse.length}`;
  $('pe-tr-en').textContent = en;
  $('pe-tr-ru').textContent = trPokazRu ? ru : 'Нажмите, чтобы показать перевод';
}

function ostanovitTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function obnovitTimer() {
  $('pe-timer').textContent = formatTimer(timerSec);
}

async function zagruzitShrifty() {
  if (shriftyCache) return shriftyCache;
  const imena = ['PTSans-Regular.ttf', 'PTSans-Bold.ttf'];
  shriftyCache = await Promise.all(
    imena.map(async (f) => {
      const r = await fetch(`../../fonts/${f}`);
      if (!r.ok) throw new Error(`Не удалось загрузить шрифт ${f}`);
      return new Uint8Array(await r.arrayBuffer());
    }),
  );
  return shriftyCache;
}

async function skachatPdf() {
  if (!tekProekt) return;
  const status = $('pe-status');
  status.textContent = 'Собираю лист А4 в PDF...';
  try {
    const shrifty = await zagruzitShrifty();
    const oform = $('pe-oform').value || 'nebo';
    const list = proektNaList(tekProekt, oform);
    const bytes = await listyPdf([list], shrifty, tekProekt.tema.nazvEn);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proekt-${tekProekt.tema.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'PDF готов и скачан на ваше устройство.';
  } catch (err) {
    status.textContent = `Не получилось собрать PDF: ${err.message}`;
  }
}

function initQuiz() {
  const box = $('pe-quiz');
  if (!box) return;
  let idx = 0;
  let verno = 0;
  let otvecheno = false;

  const render = () => {
    const item = QUIZ_BANK[idx];
    box.innerHTML = `
      <p class="sk-schet">Вопрос ${idx + 1} из ${QUIZ_BANK.length} · Верно: ${verno}</p>
      <div class="sk-vopros">${esc(item.q)}</div>
      <div class="preng-quiz-opts">${item.opts.map((o, i) => `<button type="button" class="btn" data-opt="${i}">${esc(o)}</button>`).join('')}</div>
      <p class="sk-itog" id="pe-quiz-itog" role="status"></p>
      <div class="sk-razbor" id="pe-quiz-razbor" hidden></div>
      <div class="preng-knopki"><button type="button" class="btn" id="pe-quiz-next">Следующий вопрос</button></div>
    `;
    otvecheno = false;
  };

  box.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-opt]');
    if (btn && !otvecheno) {
      schitaem('proeng');
      otvecheno = true;
      const choice = Number(btn.dataset.opt);
      const item = QUIZ_BANK[idx];
      const ok = choice === item.ans;
      if (ok) verno++;
      const itog = $('pe-quiz-itog');
      itog.textContent = ok ? 'Верно!' : 'Не совсем так. Посмотрите пояснение ниже.';
      itog.className = `sk-itog ${ok ? 'da' : 'net'}`;
      const razbor = $('pe-quiz-razbor');
      razbor.innerHTML = `<p><b>Верный ответ:</b> ${esc(item.opts[item.ans])}</p><p>${esc(item.exp)}</p>`;
      razbor.hidden = false;
      box.querySelector('.sk-schet').textContent = `Вопрос ${idx + 1} из ${QUIZ_BANK.length} · Верно: ${verno}`;
    }
    if (e.target.closest('#pe-quiz-next')) {
      idx = (idx + 1) % QUIZ_BANK.length;
      render();
    }
  });
  render();
}

function init() {
  const temyEl = $('pe-tema');
  temyEl.innerHTML = TEMY.map((t) => `<option value="${esc(t.id)}">${t.klass} кл. – ${esc(t.nazvEn)} (${esc(t.nazvRu)})</option>`).join('');
  zapolnitSpisok($('pe-pet'), PET_SLOVAR, 'cat');
  zapolnitSpisok($('pe-season'), SEASON_SLOVAR, 'summer');
  zapolnitSpisok($('pe-hobby'), HOBBY_SLOVAR, 'drawing');
  zapolnitSpisok($('pe-oform'), Object.entries(OFORMLENIYA).map(([k, v]) => [k, v.imya]), 'nebo');

  $('pe-klass-filtr').addEventListener('change', () => { schitaem('proeng'); renderKartochki(); });
  $('pe-interes').addEventListener('change', () => { schitaem('proeng'); renderKartochki(); });
  $('pe-kartochki').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema]');
    if (b) { schitaem('proeng'); vybratTemu(b.dataset.tema); }
  });

  ['pe-tema', 'pe-imya', 'pe-klass-str', 'pe-city', 'pe-pet', 'pe-season', 'pe-hobby', 'pe-oform'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => { schitaem('proeng'); obnovitProekt(); });
    // полям с текстом хватает input: перерисовка по change съедает первое нажатие в Safari
    if (el.tagName === 'SELECT') el.addEventListener('change', () => {
      schitaem('proeng');
      if (id === 'pe-tema') {
        vybratTemu(el.value);
      } else {
        obnovitProekt();
      }
    });
  });

  $('pe-pdf').addEventListener('click', () => { schitaem('proeng'); skachatPdf(); });

  $('pe-tr-nazad').addEventListener('click', () => {
    if (!tekProekt) return;
    trIdx = (trIdx - 1 + tekProekt.predlozheniya.length) % tekProekt.predlozheniya.length;
    trPokazRu = false;
    renderTrener();
  });
  $('pe-tr-dalshe').addEventListener('click', () => {
    if (!tekProekt) return;
    trIdx = (trIdx + 1) % tekProekt.predlozheniya.length;
    trPokazRu = false;
    renderTrener();
  });
  $('pe-tr-ru').addEventListener('click', () => {
    trPokazRu = !trPokazRu;
    renderTrener();
  });
  $('pe-tr-zvuk').addEventListener('click', () => {
    const voice = dostupenEnGb();
    if (!voice || !tekProekt) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(tekProekt.predlozheniya[trIdx][0]);
    u.lang = voice.lang || 'en-GB';
    u.voice = voice;
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  });
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    obnovitKnopkuZvuka();
    window.speechSynthesis.addEventListener?.('voiceschanged', obnovitKnopkuZvuka);
  } else {
    obnovitKnopkuZvuka();
  }

  $('pe-timer-start').addEventListener('click', () => {
    ostanovitTimer();
    timerId = setInterval(() => {
      timerSec--;
      obnovitTimer();
      if (timerSec <= 0) ostanovitTimer();
    }, 1000);
  });
  $('pe-timer-sbros').addEventListener('click', () => {
    ostanovitTimer();
    timerSec = 60;
    obnovitTimer();
  });

  vybratTemu(TEMY[0].id);
  initQuiz();
  gotovo('proeng');
}

init();
