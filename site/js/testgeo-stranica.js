// Страница «Тесты по географии онлайн с ответами: 5–9 класс».
// Все четыре помощника живут внутри #testgeo без сети и без сохранения в браузер.
import {
  TEMY,
  fmtNum,
  ocenka,
  raschetZadachi,
  slovoOtvet,
  slovoVopros,
  sobratKontrolnuyu,
  sobratTest,
} from './engine/testgeo.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { shrift } from './engine/holst.js';
import { listyPdf } from './engine/list-pdf.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const IGRA = 'testgeo';
const BUKVY = ['А', 'Б', 'В', 'Г'];

/* ---------- 1. Основной тест онлайн ---------- */
const temaSel = $('tg-tema');
const skolkoSel = $('tg-skolko');
const srazuChk = $('tg-srazu');
const testOtvet = $('tg-test-otvet');
const testRekord = $('tg-test-rekord');

let hod = null;
let luchshiy = 0;

function nazvTemy(id) {
  if (!id || id === 'vse') return 'Все темы';
  return TEMY.find((t) => t.id === id)?.nazv ?? 'Все темы';
}

function obnovitRekord(v, n) {
  if (v > luchshiy) luchshiy = v;
  testRekord.textContent = luchshiy > 0
    ? `Лучший результат за сеанс: ${slovoOtvet(luchshiy)} (последний тест: ${v} из ${n}).`
    : 'Лучший результат появится после первого пройденного теста.';
}

function zapustitTest(voprosy = null) {
  const sp = voprosy ?? sobratTest({
    tema: temaSel.value,
    skolko: Number(skolkoSel.value) || 10,
    zerno: Math.floor(Date.now() % 100000) + 1,
  });
  hod = { sp, idx: 0, verno: 0, oshibki: [], otvetil: false, vibor: null, itogi: [] };
  risovatVopros();
}

function risovatVopros() {
  if (!hod) return;
  if (hod.idx >= hod.sp.length) {
    pokazatItog();
    return;
  }
  const q = hod.sp[hod.idx];
  const srazu = srazuChk.checked;
  let razborHtml = '';
  if (hod.otvetil && srazu) {
    const ok = hod.vibor === q.o;
    razborHtml = `<p class="tg-status ${ok ? 'tg-da' : 'tg-net'}">${ok ? 'Верно.' : `Неверно. Правильный ответ: ${BUKVY[q.o]}. ${esc(q.v[q.o])}`}</p><div class="tg-razbor">${esc(q.e)}</div>`;
  }
  testOtvet.innerHTML =
    `<p class="tg-schet">Вопрос ${hod.idx + 1} из ${hod.sp.length} · ${esc(nazvTemy(q.t))}</p>` +
    `<p class="mr-fraza">${esc(q.q)}</p>` +
    `<div class="tg-var">${q.v.map((txt, i) => {
      let kl = '';
      if (hod.otvetil && srazu) {
        if (i === q.o) kl = ' tg-da';
        else if (i === hod.vibor) kl = ' tg-net';
      }
      return `<button type="button" class="btn${kl}" data-otv="${i}"${hod.otvetil ? ' disabled' : ''}>${BUKVY[i]}. ${esc(txt)}</button>`;
    }).join('')}</div>` +
    razborHtml +
    (hod.otvetil
      ? `<div class="tg-knopki"><button type="button" class="btn primary" data-act="dalshe">${hod.idx + 1 < hod.sp.length ? 'Следующий вопрос' : 'Показать итог'}</button></div>`
      : '');
}

function pokazatItog() {
  const n = hod.sp.length;
  const o = ocenka(hod.verno, n);
  obnovitRekord(hod.verno, n);
  const razbory = hod.itogi.map((r, i) =>
    `<li><b>${i + 1}.</b> ${esc(r.q.q)}<br>Ваш ответ: ${BUKVY[r.vibor]}. ${esc(r.q.v[r.vibor])} (${r.ok ? 'верно' : `нужно: ${BUKVY[r.q.o]}. ${esc(r.q.v[r.q.o])}`}). ${esc(r.q.e)}</li>`
  ).join('');
  testOtvet.innerHTML =
    `<p class="sk-itogo"><b>${o.ball}</b> <span>${esc(o.slovo)} – ${slovoOtvet(hod.verno)} из ${n}</span></p>` +
    `<div class="tg-knopki">` +
    `<button type="button" class="btn primary" data-act="novyy">Новый тест</button>` +
    (hod.oshibki.length ? `<button type="button" class="btn" data-act="povtor">Повторить ошибки (${hod.oshibki.length})</button>` : '') +
    `</div>` +
    `<details><summary>Разбор всех ответов (${n})</summary><ol class="tg-spisok">${razbory}</ol></details>`;
}

testOtvet.addEventListener('click', (e) => {
  const btnO = e.target.closest('[data-otv]');
  if (btnO && hod && !hod.otvetil) {
    schitaem(IGRA);
    const vibor = Number(btnO.dataset.otv);
    const q = hod.sp[hod.idx];
    const ok = vibor === q.o;
    hod.otvetil = true;
    hod.vibor = vibor;
    hod.itogi.push({ q, vibor, ok });
    if (ok) hod.verno++;
    else hod.oshibki.push(q);
    if (!srazuChk.checked) {
      hod.idx++;
      hod.otvetil = false;
      hod.vibor = null;
    }
    risovatVopros();
    return;
  }
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (!act) return;
  schitaem(IGRA);
  if (act === 'dalshe') {
    hod.idx++;
    hod.otvetil = false;
    hod.vibor = null;
    risovatVopros();
  } else if (act === 'novyy') {
    zapustitTest();
  } else if (act === 'povtor') {
    zapustitTest([...hod.oshibki]);
  }
});

$('tg-start').addEventListener('click', () => {
  schitaem(IGRA);
  zapustitTest();
});
temaSel.addEventListener('change', () => { schitaem(IGRA); zapustitTest(); });
skolkoSel.addEventListener('change', () => { schitaem(IGRA); zapustitTest(); });

/* ---------- 2. Контрольная для класса + PDF ---------- */
const kTema = $('tg-k-tema');
const kSkolko = $('tg-k-skolko');
const kVar = $('tg-k-var');
const kZerno = $('tg-k-zerno');
const kOtvet = $('tg-k-otvet');
const kPdfBtn = $('tg-k-pdf');
const kNote = $('tg-k-note');

let tekKontr = [];

function perenos(txt, maks = 76) {
  const slova = String(txt).split(' ');
  const st = [''];
  for (const s of slova) {
    const p = `${st[st.length - 1]} ${s}`.trim();
    if (st[st.length - 1] && p.length > maks) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
}

function obnovitKontrolnuyu() {
  const tema = kTema.value;
  const skolko = Math.max(5, Math.min(15, Number(kSkolko.value) || 10));
  const variantov = Math.max(1, Math.min(4, Number(kVar.value) || 2));
  const zerno = Number(kZerno.value) || 1;
  tekKontr = sobratKontrolnuyu({ tema, skolko, variantov, zerno });
  kOtvet.innerHTML =
    `<p class="tg-karta">Готово: ${tekKontr.length} ${tekKontr.length === 1 ? 'вариант' : 'варианта'}, по ${slovoVopros(skolko)} (${esc(nazvTemy(tema))}). Номер партии: ${zerno}.</p>` +
    `<details><summary>Предпросмотр ключей ответов</summary>` +
    tekKontr.map((v) => `<p><b>Вариант ${v.nomer}:</b> ${v.voprosy.map((q, i) => `${i + 1}–${BUKVY[q.o]}`).join(', ')}.</p>`).join('') +
    `</details>`;
}

function sobratListyKontrolnoy(varianty, temaNazv) {
  const listy = [];
  const line = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const text = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, sleva: true, ...o });

  // Страницы вариантов
  for (const v of varianty) {
    let items = [
      { t: `Контрольная по географии. Вариант ${v.nomer}`, x: 105, y: 18, size: 6.4, zhirno: true },
      { t: `Тема: ${temaNazv}`, x: 105, y: 24, size: 4.1, c: '#444444' },
      text('Фамилия, имя, класс:', 12, 32, 4.1),
      line(56, 33, 198, 33, 0.3, '#222222'),
    ];
    let y = 41;
    v.voprosy.forEach((q, i) => {
      const vopr = perenos(`${i + 1}. ${q.q}`, 74);
      const pary = [[0, 1], [2, 3]].map((r) => r.map((j) => perenos(`${'АБВГ'[j]}) ${q.v[j]}`, 38)));
      const vys = vopr.length * 5.1 + pary.reduce((s, [l, r]) => s + Math.max(l.length, r.length) * 4.8, 0);
      if (y + vys > 282) {
        listy.push(items);
        items = [{ t: `Вариант ${v.nomer}, продолжение`, x: 105, y: 18, size: 5.2, zhirno: true }];
        y = 30;
      }
      for (const s of vopr) {
        items.push(text(s, 12, y, 4.0, { zhirno: true }));
        y += 5.1;
      }
      for (const [l, r] of pary) {
        l.forEach((s, j) => items.push(text(s, 16, y + j * 4.8, 3.8)));
        r.forEach((s, j) => items.push(text(s, 108, y + j * 4.8, 3.8)));
        y += Math.max(l.length, r.length) * 4.8;
      }
      y += 1.8;
    });
    listy.push(items);
  }

  // Лист-бланк для ответов
  const blank = [
    { t: 'Бланк ответов для класса', x: 105, y: 18, size: 6.4, zhirno: true },
    { t: `Тема: ${temaNazv}. Запиши букву А, Б, В или Г.`, x: 105, y: 24, size: 4.1, c: '#444444' },
    text('Фамилия, имя:', 12, 34, 4.2),
    line(42, 35, 132, 35, 0.3, '#222222'),
    text('Вариант:', 140, 34, 4.2),
    line(160, 35, 198, 35, 0.3, '#222222'),
  ];
  const n = varianty[0]?.voprosy.length ?? 10;
  let by = 48;
  for (let i = 0; i < n; i++) {
    blank.push(text(`${i + 1}.`, 16, by, 4.4, { zhirno: true }));
    blank.push(line(26, by + 1, 70, by + 1, 0.25, '#222222'));
    by += 11;
  }
  listy.push(blank);

  // Лист ответов для учителя
  const otv = [
    { t: 'Ответы к контрольной работе', x: 105, y: 18, size: 6.4, zhirno: true },
    { t: `Тема: ${temaNazv}`, x: 105, y: 24, size: 4.1, c: '#444444' },
  ];
  let oy = 38;
  for (const v of varianty) {
    otv.push(text(`Вариант ${v.nomer}`, 12, oy, 5.0, { zhirno: true, c: '#b30062' }));
    oy += 7;
    const str = v.voprosy.map((q, i) => `${i + 1}–${BUKVY[q.o]}`).join('   ');
    for (const s of perenos(str, 72)) {
      otv.push(text(s, 14, oy, 4.3));
      oy += 6;
    }
    oy += 5;
  }
  listy.push(otv);
  return listy;
}

kTema.addEventListener('change', () => { schitaem(IGRA); obnovitKontrolnuyu(); });
kSkolko.addEventListener('input', () => { schitaem(IGRA); obnovitKontrolnuyu(); });
kVar.addEventListener('input', () => { schitaem(IGRA); obnovitKontrolnuyu(); });
kZerno.addEventListener('input', () => { schitaem(IGRA); obnovitKontrolnuyu(); });

kPdfBtn.addEventListener('click', async () => {
  schitaem(IGRA);
  kPdfBtn.disabled = true;
  kNote.textContent = 'Собираем PDF…';
  try {
    const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
    const shrifty = [new Uint8Array(reg), new Uint8Array(bold)];
    const listy = sobratListyKontrolnoy(tekKontr, nazvTemy(kTema.value));
    const bytes = await listyPdf(listy, shrifty, 'Контрольная по географии');
    const { savePdf } = await import('./save-pdf.js');
    await savePdf(bytes, 'Kontrolnaya-geografiya.pdf', kPdfBtn);
    kNote.textContent = `Готово: ${listy.length} стр.`;
  } catch {
    kNote.textContent = 'Не получилось собрать файл. Попробуйте ещё раз.';
  } finally {
    kPdfBtn.disabled = false;
  }
});

/* ---------- 3. На время (60 секунд) ---------- */
const sStart = $('tg-s-start');
const sOtvet = $('tg-s-otvet');
let sTimer = null;
let sHod = null;

function sStop() {
  if (sTimer) clearInterval(sTimer);
  sTimer = null;
}

function sRisovat() {
  if (!sHod) return;
  if (sHod.ostalos <= 0) {
    sStop();
    const o = ocenka(sHod.verno, Math.max(1, sHod.vsego));
    sOtvet.innerHTML =
      `<p class="sk-itogo"><b>${sHod.verno}</b> <span>${slovoOtvet(sHod.verno)} за минуту (всего отвечено: ${sHod.vsego})</span></p>` +
      `<p>Оценка темпа: ${esc(o.slovo)}.</p>` +
      `<div class="tg-knopki"><button type="button" class="btn primary" data-s-new="1">Сыграть ещё минуту</button></div>`;
    return;
  }
  const q = sHod.sp[sHod.idx % sHod.sp.length];
  sOtvet.innerHTML =
    `<p class="tg-timer" id="tg-s-sek">${sHod.ostalos} с</p>` +
    `<p class="tg-schet">Верно: ${sHod.verno} из ${sHod.vsego}</p>` +
    `<p class="mr-fraza">${esc(q.q)}</p>` +
    `<div class="tg-var">${q.v.map((txt, i) => `<button type="button" class="btn" data-s-otv="${i}">${BUKVY[i]}. ${esc(txt)}</button>`).join('')}</div>`;
}

function sNachat() {
  sStop();
  sHod = {
    sp: sobratTest({ tema: 'vse', skolko: 60, zerno: Math.floor(Date.now() % 100000) + 7 }),
    idx: 0,
    verno: 0,
    vsego: 0,
    ostalos: 60,
  };
  sRisovat();
  sTimer = setInterval(() => {
    sHod.ostalos--;
    const el = $('tg-s-sek');
    if (sHod.ostalos <= 0) sRisovat();
    else if (el) el.textContent = `${sHod.ostalos} с`;
  }, 1000);
}

sStart.addEventListener('click', () => { schitaem(IGRA); sNachat(); });
sOtvet.addEventListener('click', (e) => {
  if (e.target.closest('[data-s-new]')) { schitaem(IGRA); sNachat(); return; }
  const b = e.target.closest('[data-s-otv]');
  if (!b || !sHod || sHod.ostalos <= 0) return;
  schitaem(IGRA);
  const q = sHod.sp[sHod.idx % sHod.sp.length];
  sHod.vsego++;
  if (Number(b.dataset.sOtv) === q.o) sHod.verno++;
  sHod.idx++;
  sRisovat();
});

/* ---------- 4. Часовые пояса и масштаб (40 задач) ---------- */
const rZerno = $('tg-r-zerno');
const rNomer = $('tg-r-nomer');
const rVvod = $('tg-r-vvod');
const rOtvet = $('tg-r-otvet');
let rSpisok = raschetZadachi(1);

function rPokazat(provereno = false) {
  const idx = Math.max(0, Math.min(39, (Number(rNomer.value) || 1) - 1));
  const z = rSpisok[idx];
  let status = '';
  if (provereno) {
    const raw = rVvod.value.trim().replace(',', '.').replace('−', '-');
    const num = raw === '' ? NaN : Number(raw);
    if (!Number.isFinite(num)) {
      status = '<p class="tg-status tg-net">Введите число, чтобы проверить ответ.</p>';
    } else {
      const ok = Math.abs(num - z.otvet) < 0.001;
      status = `<p class="tg-status ${ok ? 'tg-da' : 'tg-net'}">${ok ? 'Верно.' : `Неверно. Правильный ответ: ${fmtNum(z.otvet)}\u00a0${z.ed}.`}</p>` +
        `<div class="tg-razbor">${esc(z.razbor)}</div>`;
    }
  }
  rOtvet.innerHTML =
    `<p class="tg-schet">Задача ${z.n} из 40 · ${esc(z.tip)}</p>` +
    `<p class="mr-fraza">${esc(z.q)}</p>` +
    status;
}

rZerno.addEventListener('input', () => {
  schitaem(IGRA);
  rSpisok = raschetZadachi(Number(rZerno.value) || 1);
  rPokazat(false);
});
rNomer.addEventListener('input', () => { schitaem(IGRA); rPokazat(false); });
$('tg-r-check').addEventListener('click', () => { schitaem(IGRA); rPokazat(true); });
$('tg-r-next').addEventListener('click', () => {
  schitaem(IGRA);
  const next = (Number(rNomer.value) || 1) >= 40 ? 1 : (Number(rNomer.value) || 1) + 1;
  rNomer.value = String(next);
  rVvod.value = '';
  rPokazat(false);
});

/* ---------- Начальное состояние ---------- */
zapustitTest(sobratTest({ tema: 'zemlya', skolko: 10, zerno: 1 }));
obnovitKontrolnuyu();
rPokazat(false);
gotovo(IGRA);
