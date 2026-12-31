// Страница «Тренажёр печати»: уроки (30 RU + 15 EN), проверка скорости с PDF-листком, свой текст.
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { createDocWithFont } from './engine/compose.js';
import { savePdf } from './save-pdf.js';
import {
  klaviaturaSvg,
  oshibokProc,
  PALCY,
  palecPoBukve,
  skoro,
  trudnyeBukvy,
  urokIzTrudnyh,
  UROKI_EN,
  UROKI_RU,
} from './engine/pechat.js';
import { TEKSTY_EN, TEKSTY_RU } from './engine/pechat-slova.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'knPechatProgress';
const MM = 72 / 25.4;

function chitatProgres() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (data && typeof data === 'object' && data.done && typeof data.done === 'object') return data;
  } catch { /* приватный режим или нет доступа */ }
  return { done: {}, best: {} };
}

function pisatProgres(p) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch { /* приватный режим */ }
}

function legendaHtml() {
  return PALCY.map(([, n, c]) => `<span class="pc-legenda-item"><i class="pc-dot" style="background:${c}"></i>${esc(n)}</span>`).join('');
}

function frazaHtml(tekst, poz, oshibka) {
  const done = esc(tekst.slice(0, poz));
  const curRaw = tekst[poz];
  const cur = curRaw === undefined ? '' : curRaw === ' ' ? '␣' : esc(curRaw);
  const rest = esc(tekst.slice(poz + 1));
  return `<p class="mr-fraza" aria-label="Текст для набора"><span class="pc-done">${done}</span>${cur ? `<span class="pc-cur${oshibka ? ' pc-err' : ''}">${cur}</span>` : ''}<span class="pc-rest">${rest}</span></p>`;
}

function podskazka(ch, lang) {
  if (!ch) return 'Готово! Можно перейти к следующему упражнению.';
  const info = palecPoBukve(ch, lang);
  if (!info) return `Нажмите «${ch === ' ' ? 'Пробел' : ch}».`;
  return `Нажмите «${ch === ' ' ? 'Пробел' : ch}»${info.shift ? ' с клавишей Shift' : ''} (${info.imya.toLowerCase()}).`;
}

// ---------- Вкладки ----------
const TABS = [['uroki', 'pc-tab-uroki', 'pc-pan-uroki'], ['skorost', 'pc-tab-skorost', 'pc-pan-skorost'], ['svoy', 'pc-tab-svoy', 'pc-pan-svoy']];
function pokazatTab(id) {
  for (const [k, btn, pan] of TABS) {
    $(btn).setAttribute('aria-pressed', k === id ? 'true' : 'false');
    $(pan).hidden = k !== id;
  }
}
for (const [k, btn] of TABS) {
  $(btn).addEventListener('click', () => pokazatTab(k));
}

// ---------- Общая сессия набора ----------
function sozdatTrenazher({ prefix, langFn, finishFn }) {
  const st = { tekst: '', poz: 0, oshibok: 0, oshMap: {}, start: 0, timer: null, limitSek: 0, done: false, errFlag: false, prev: '' };
  const frazaEl = $(`${prefix}-fraza`);
  const vvodEl = $(`${prefix}-vvod`);
  const kbEl = $(`${prefix}-kb`);
  const podEl = $(`${prefix}-podskazka`);
  const zpmEl = $(`${prefix}-zpm`);
  const oshEl = $(`${prefix}-osh`);
  const vremEl = $(`${prefix}-vremya`);
  const itogEl = $(`${prefix}-itog`);

  function stopTimer() {
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
  }

  function vremyaSek() {
    if (!st.start) return 0;
    return Math.max(0, (Date.now() - st.start) / 1000);
  }

  function obnovitStat() {
    const s = Math.max(1, Math.round(vremyaSek()));
    const r = st.start ? skoro(st.poz, s) : { stroka: '= 0 зн/мин', zpm: 0 };
    const e = oshibokProc(st.oshibok, st.poz + st.oshibok);
    zpmEl.textContent = r.stroka.replace(/^[=≈] /, '');
    oshEl.textContent = e.stroka.replace(/^[=≈] /, '');
    if (vremEl) {
      if (st.limitSek > 0) {
        const ost = Math.max(0, st.limitSek - Math.floor(vremyaSek()));
        vremEl.textContent = `${Math.floor(ost / 60)}:${String(ost % 60).padStart(2, '0')}`;
      } else {
        const el = Math.floor(vremyaSek());
        vremEl.textContent = `${Math.floor(el / 60)}:${String(el % 60).padStart(2, '0')}`;
      }
    }
  }

  function render() {
    const lang = langFn();
    const cur = st.tekst[st.poz] ?? '';
    frazaEl.innerHTML = frazaHtml(st.tekst, st.poz, st.errFlag);
    if (kbEl) kbEl.innerHTML = klaviaturaSvg(lang, cur);
    if (podEl) podEl.textContent = st.done ? 'Упражнение завершено.' : podskazka(cur, lang);
    vvodEl.classList.toggle('pc-err', st.errFlag);
    obnovitStat();
  }

  function zavershit() {
    if (st.done) return;
    st.done = true;
    stopTimer();
    vvodEl.disabled = true;
    const sek = Math.max(1, Math.round(vremyaSek()));
    const r = skoro(st.poz, sek);
    const e = oshibokProc(st.oshibok, st.poz + st.oshibok);
    const tr = trudnyeBukvy(st.oshMap, 6);
    render();
    finishFn({ znakov: st.poz, sekund: sek, oshibok: st.oshibok, skorost: r, osh: e, trudnye: tr, lang: langFn() }, itogEl);
  }

  function zapustit(tekst, limitSek = 0) {
    stopTimer();
    st.tekst = String(tekst || '').replace(/\s+/g, ' ').trim();
    st.poz = 0;
    st.oshibok = 0;
    st.oshMap = {};
    st.start = 0;
    st.limitSek = limitSek;
    st.done = false;
    st.errFlag = false;
    st.prev = '';
    vvodEl.value = '';
    vvodEl.disabled = !st.tekst;
    itogEl.hidden = true;
    itogEl.innerHTML = '';
    render();
  }

  vvodEl.addEventListener('input', () => {
    if (st.done || !st.tekst) return;
    schitaem('pechat');
    if (!st.start) {
      st.start = Date.now();
      st.timer = setInterval(() => {
        obnovitStat();
        if (st.limitSek > 0 && vremyaSek() >= st.limitSek) zavershit();
      }, 250);
    }
    const val = vvodEl.value;
    if (val.length < st.prev.length) {
      vvodEl.value = st.prev;
      return;
    }
    const added = val.slice(st.prev.length);
    for (const ch of added) {
      const target = st.tekst[st.poz];
      if (ch === target) {
        st.poz += 1;
        st.prev += ch;
        st.errFlag = false;
        if (st.poz >= st.tekst.length) {
          vvodEl.value = st.prev;
          zavershit();
          return;
        }
      } else {
        st.oshibok += 1;
        if (target && target !== ' ') st.oshMap[target] = (st.oshMap[target] || 0) + 1;
        st.errFlag = true;
        break;
      }
    }
    vvodEl.value = st.prev;
    render();
  });

  return { zapustit, zavershit, render, st };
}

// ---------- Помощник 1: Уроки ----------
let progres = chitatProgres();
let tekUrokIdx = 0;
let dopUrok = null;

const urokLangEl = $('pc-u-lang');
const urokSelEl = $('pc-u-spisok');
const urokProgEl = $('pc-u-progres');
const urokLegEl = $('pc-u-legenda');
if (urokLegEl) urokLegEl.innerHTML = legendaHtml();

function spisokUrokov() {
  return urokLangEl.value === 'en' ? UROKI_EN : UROKI_RU;
}

function obnovitSpisokUrokov() {
  const list = spisokUrokov();
  urokSelEl.innerHTML = list.map(([id, name], i) => {
    const ok = progres.done[id] ? '✓ ' : '';
    return `<option value="${i}">${ok}${i + 1}. ${esc(name)}</option>`;
  }).join('');
  if (tekUrokIdx >= list.length) tekUrokIdx = 0;
  urokSelEl.value = String(tekUrokIdx);
  const doneCnt = list.filter(([id]) => progres.done[id]).length;
  urokProgEl.textContent = `Пройдено уроков (${urokLangEl.value === 'en' ? 'английский' : 'русский'}): ${doneCnt} из ${list.length}.`;
}

const urokTr = sozdatTrenazher({
  prefix: 'pc-u',
  langFn: () => urokLangEl.value,
  finishFn: (itog, box) => {
    const list = spisokUrokov();
    const urok = list[tekUrokIdx];
    if (!dopUrok && urok) {
      progres.done[urok[0]] = true;
      const old = progres.best[urok[0]] || 0;
      if (itog.skorost.zpm > old) progres.best[urok[0]] = itog.skorost.zpm;
      pisatProgres(progres);
      obnovitSpisokUrokov();
    }
    const trStr = itog.trudnye.length
      ? itog.trudnye.map(([b, c]) => `<b>«${esc(b)}»</b> (${c})`).join(', ')
      : 'нет – все буквы набраны без ошибок';
    box.hidden = false;
    box.innerHTML = `<p><b>Итог:</b> скорость ${esc(itog.skorost.stroka)}, ошибки ${esc(itog.osh.stroka)}.</p>`
      + `<p>Трудные буквы: ${trStr}.</p>`
      + `<div class="pc-knopki">${itog.trudnye.length ? '<button type="button" class="btn primary" id="pc-u-trud-btn">Урок из трудных букв</button>' : ''}<button type="button" class="btn" id="pc-u-next-btn">Следующий урок</button></div>`;
    const btnTr = $('pc-u-trud-btn');
    if (btnTr) {
      btnTr.addEventListener('click', () => {
        dopUrok = urokIzTrudnyh(itog.trudnye, urokLangEl.value);
        urokTr.zapustit(dopUrok);
        $('pc-u-vvod').focus();
      });
    }
    $('pc-u-next-btn').addEventListener('click', () => {
      dopUrok = null;
      tekUrokIdx = (tekUrokIdx + 1) % list.length;
      urokSelEl.value = String(tekUrokIdx);
      urokTr.zapustit(list[tekUrokIdx][3]);
      $('pc-u-vvod').focus();
    });
  },
});

urokLangEl.addEventListener('change', () => {
  dopUrok = null;
  tekUrokIdx = 0;
  obnovitSpisokUrokov();
  urokTr.zapustit(spisokUrokov()[0][3]);
});
urokSelEl.addEventListener('change', () => {
  dopUrok = null;
  tekUrokIdx = Number(urokSelEl.value) || 0;
  urokTr.zapustit(spisokUrokov()[tekUrokIdx][3]);
});
$('pc-u-restart').addEventListener('click', () => {
  urokTr.zapustit(dopUrok ?? spisokUrokov()[tekUrokIdx][3]);
  $('pc-u-vvod').focus();
});
$('pc-u-reset').addEventListener('click', () => {
  progres = { done: {}, best: {} };
  pisatProgres(progres);
  dopUrok = null;
  tekUrokIdx = 0;
  obnovitSpisokUrokov();
  urokTr.zapustit(spisokUrokov()[0][3]);
});

obnovitSpisokUrokov();
urokTr.zapustit(spisokUrokov()[0][3]);

// ---------- Помощник 2: Проверка скорости + PDF ----------
const skLangEl = $('pc-s-lang');
const skMinEl = $('pc-s-min');
const skTekstEl = $('pc-s-tekst');
let posledniyItog = null;

function tekstySkorosti() {
  return skLangEl.value === 'en' ? TEKSTY_EN : TEKSTY_RU;
}

function obnovitSpisokTekstov() {
  const list = tekstySkorosti();
  skTekstEl.innerHTML = list.map((t, i) => `<option value="${i}">${i + 1}. ${esc(t.tema)} (${t.tekst.length} зн.)</option>`).join('');
}

async function skachatPdfRezultata(itog, btn) {
  btn.disabled = true;
  const oldText = btn.textContent;
  btn.textContent = 'Собираю PDF...';
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const { doc, font, bold: bFont } = await createDocWithFont(new Uint8Array(reg), new Uint8Array(bold));
    doc.setTitle('Результат проверки скорости печати');
    const page = doc.addPage([210 * MM, 297 * MM]);
    const draw = (t, x, y, size, f = font) => page.drawText(String(t), { x: x * MM, y: (297 - y) * MM, size: size * MM, font: f });
    draw('Результат проверки скорости печати', 16, 26, 7.5, bFont);
    draw(`Дата: ${new Date().toLocaleDateString('ru-RU')}`, 16, 40, 4.8);
    draw(`Раскладка: ${itog.lang === 'en' ? 'английская (QWERTY)' : 'русская (ЙЦУКЕН)'}`, 16, 50, 4.8);
    draw(`Время: ${itog.sekund} с`, 16, 60, 4.8);
    draw(`Набрано знаков: ${itog.znakov}`, 16, 70, 4.8);
    draw(`Скорость: ${itog.skorost.stroka}`, 16, 84, 6.2, bFont);
    draw(`Ошибки: ${itog.osh.stroka} (${itog.oshibok} промах.)`, 16, 96, 5.4, bFont);
    const tr = itog.trudnye.length ? itog.trudnye.map(([b, c]) => `${b} (${c})`).join(', ') : 'ошибок не было';
    draw(`Трудные буквы: ${tr}`, 16, 110, 4.8);
    draw('Листок создан на странице «Тренажёр печати».', 16, 130, 4.2);
    const bytes = await doc.save();
    savePdf(bytes, 'rezultat-pechati.pdf', btn);
  } catch {
    btn.textContent = 'Не удалось собрать PDF';
    setTimeout(() => { btn.textContent = oldText; btn.disabled = false; }, 2200);
    return;
  }
  btn.textContent = oldText;
  btn.disabled = false;
}

const skTr = sozdatTrenazher({
  prefix: 'pc-s',
  langFn: () => skLangEl.value,
  finishFn: (itog, box) => {
    posledniyItog = itog;
    const trStr = itog.trudnye.length
      ? itog.trudnye.map(([b, c]) => `<b>«${esc(b)}»</b> (${c})`).join(', ')
      : 'без ошибок';
    box.hidden = false;
    box.innerHTML = `<p><b>Готово!</b> Набрано ${itog.znakov} зн. за ${itog.sekund} с.</p>`
      + `<p>Скорость ${esc(itog.skorost.stroka)}, ошибки ${esc(itog.osh.stroka)}. Трудные буквы: ${trStr}.</p>`
      + '<div class="pc-knopki"><button type="button" class="btn primary" id="pc-s-pdf">Скачать листок PDF</button><button type="button" class="btn" id="pc-s-again">Ещё раз</button></div>';
    $('pc-s-pdf').addEventListener('click', (e) => skachatPdfRezultata(posledniyItog, e.currentTarget));
    $('pc-s-again').addEventListener('click', () => {
      const idx = Number(skTekstEl.value) || 0;
      skTr.zapustit(tekstySkorosti()[idx].tekst, Number(skMinEl.value) * 60);
      $('pc-s-vvod').focus();
    });
  },
});

function zapustitSkorost() {
  const idx = Number(skTekstEl.value) || 0;
  skTr.zapustit(tekstySkorosti()[idx].tekst, Number(skMinEl.value) * 60);
}

skLangEl.addEventListener('change', () => { obnovitSpisokTekstov(); zapustitSkorost(); });
skMinEl.addEventListener('change', zapustitSkorost);
skTekstEl.addEventListener('change', zapustitSkorost);
$('pc-s-start').addEventListener('click', () => { zapustitSkorost(); $('pc-s-vvod').focus(); });

obnovitSpisokTekstov();
zapustitSkorost();

// ---------- Помощник 3: Свой текст ----------
const svLangEl = $('pc-c-lang');
const svAreaEl = $('pc-c-area');
const svTr = sozdatTrenazher({
  prefix: 'pc-c',
  langFn: () => svLangEl.value,
  finishFn: (itog, box) => {
    box.hidden = false;
    box.innerHTML = `<p><b>Свой текст набран!</b> Скорость ${esc(itog.skorost.stroka)}, ошибки ${esc(itog.osh.stroka)}.</p>`
      + '<div class="pc-knopki"><button type="button" class="btn primary" id="pc-c-again">Повторить</button></div>';
    $('pc-c-again').addEventListener('click', () => {
      svTr.zapustit(svAreaEl.value);
      $('pc-c-vvod').focus();
    });
  },
});

$('pc-c-start').addEventListener('click', () => {
  const t = svAreaEl.value.trim();
  if (!t) {
    $('pc-c-podskazka').textContent = 'Вставьте или введите текст в поле выше.';
    return;
  }
  svTr.zapustit(t);
  $('pc-c-vvod').focus();
});
svLangEl.addEventListener('change', () => svTr.render());
svTr.zapustit(svAreaEl.value);

gotovo('pechat');
