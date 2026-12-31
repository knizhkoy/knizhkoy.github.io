// Интерактивная страница «Тесты по информатике»: тест онлайн, контрольная PDF, тест на время, 80 задач.
import {
  TEMY,
  forma,
  generirovatZadachu,
  ocenka,
  proveritOtvet,
  sobratKontrolnuyu,
  vybratVoprosy,
  zagruzitTemu,
  zagruzitVse,
} from './engine/testinf.js';
import { shrift } from './engine/holst.js';

const BUKVY = ['А', 'Б', 'В', 'Г'];
let goal = () => {};
let started = false;
const nachali = () => { if (!started) { started = true; goal('play', { igra: 'testinf' }); } };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (id) => document.getElementById(id);

/** Построение PDF контрольной (варианты, бланк, ответы отдельно) через общий list-pdf.js. */
function pdfKontrolnoy(varianty, nazvTema) {
  const listy = [];
  const ch = (s) => String(s).replace(/\s*→\s*/g, ', ').replace(/↔/g, ' = ').replace(/≥/g, '>=').replace(/—/g, '–');
  const razb = (t, max) => {
    const out = [''];
    for (const s of String(t).split(' ')) {
      const p = `${out[out.length - 1]} ${s}`.trim();
      if (out[out.length - 1] && p.length > max) out.push(s);
      else out[out.length - 1] = p;
    }
    return out;
  };
  for (const v of varianty) {
    let p = [{ t: `Контрольная: ${ch(nazvTema)} (Вариант ${v.nomer})`, x: 105, y: 18, size: 6.2 }];
    p.push({ t: 'Фамилия, имя: ____________________________   Класс: ______', x: 12, y: 27, size: 4.1, sleva: true });
    let y = 36;
    v.voprosy.forEach((q, i) => {
      const vopr = razb(`${i + 1}. ${ch(q.q)}`, 74);
      const pary = [[0, 1], [2, 3]].map((r) => r.map((j) => razb(`${BUKVY[j]}) ${ch(q.v[j])}`, 38)));
      const vys = vopr.length * 5.2 + (q.kod ? q.kod.split('\n').length * 4.3 + 1 : 0) + pary.reduce((s, [l, r]) => s + Math.max(l.length, r.length) * 4.8, 0);
      if (y + vys > 282) {
        listy.push(p);
        p = [{ t: `Вариант ${v.nomer} (продолжение)`, x: 105, y: 18, size: 5.4 }];
        y = 28;
      }
      for (const st of vopr) {
        p.push({ t: st, x: 12, y, size: 4.1, sleva: true, zhirno: true });
        y += 5.2;
      }
      if (q.kod) {
        for (const ks of ch(q.kod).split('\n')) {
          p.push({ t: ks.trim(), x: 16 + (ks.length - ks.trimStart().length) * 1.6, y, size: 3.7, sleva: true });
          y += 4.3;
        }
        y += 1;
      }
      for (const [l, r] of pary) {
        l.forEach((s, j) => p.push({ t: s, x: 16, y: y + j * 4.8, size: 3.9, sleva: true }));
        r.forEach((s, j) => p.push({ t: s, x: 108, y: y + j * 4.8, size: 3.9, sleva: true }));
        y += Math.max(l.length, r.length) * 4.8;
      }
      y += 2;
    });
    listy.push(p);
  }
  // Бланк ответов
  const blank = [{ t: 'Бланк ответов для класса', x: 105, y: 18, size: 6.4 }];
  let by = 32;
  for (const v of varianty) {
    blank.push({ t: `Вариант ${v.nomer}. Фамилия, имя: ______________________`, x: 12, y: by, size: 4.3, sleva: true, zhirno: true });
    by += 7;
    v.voprosy.forEach((_, i) => {
      const col = i % 5;
      if (i > 0 && col === 0) by += 7;
      blank.push({ t: `${i + 1}: ____`, x: 16 + col * 36, y: by, size: 4.1, sleva: true });
    });
    by += 14;
    if (by > 260) {
      listy.push(blank.splice(0, blank.length));
      blank.push({ t: 'Бланк ответов (продолжение)', x: 105, y: 18, size: 5.4 });
      by = 30;
    }
  }
  if (blank.length > 1) listy.push(blank);
  // Ответы отдельно
  const otv = [{ t: 'Ключ ответов для учителя', x: 105, y: 18, size: 6.4 }];
  let oy = 32;
  for (const v of varianty) {
    otv.push({ t: `Вариант ${v.nomer}`, x: 12, y: oy, size: 4.8, sleva: true, zhirno: true, c: '#b30062' });
    oy += 6.5;
    v.voprosy.forEach((q, i) => {
      const st = razb(`${i + 1}. ${BUKVY[q.a]}) ${ch(q.v[q.a])} – ${ch(q.o)}`, 82);
      for (const s of st) {
        if (oy > 278) {
          listy.push(otv.splice(0, otv.length));
          otv.push({ t: 'Ключ ответов (продолжение)', x: 105, y: 18, size: 5.4 });
          oy = 28;
        }
        otv.push({ t: s, x: 14, y: oy, size: 3.9, sleva: true });
        oy += 4.9;
      }
      oy += 1.4;
    });
    oy += 4;
  }
  listy.push(otv);
  return listy;
}

async function skachatPdfKontrolnoy(varianty, nazvTema) {
  const pages = pdfKontrolnoy(varianty, nazvTema);
  const [{ listyPdf }, reg, bold] = await Promise.all([
    import('./engine/list-pdf.js'),
    shrift('Regular'),
    shrift('Bold'),
  ]);
  const bytes = await listyPdf(pages, [new Uint8Array(reg), new Uint8Array(bold)], `Контрольная: ${nazvTema}`);
  const { savePdf } = await import('./save-pdf.js');
  await savePdf(bytes, 'kontrolnaya-informatika.pdf', $('testinf'));
}

async function init(root) {
  let luchshiy = 0;
  let sesVoprosy = [];
  let sesN = 0;
  let sesVerno = 0;
  let sesOshibki = [];
  let sesOtvecheno = false;
  let nomerPop = 1;

  // --- Помощник 1: Тест онлайн ---
  const tTema = $('tk-tema');
  const tSkolko = $('tk-skolko');
  const tSrazu = $('tk-srazu');
  const tStart = $('tk-start');
  const tSchet = $('tk-schet');
  const tLuch = $('tk-luchshiy');
  const tPole = $('tk-pole');
  const tVar = $('tk-varianty');
  const tOtvet = $('tk-otvet');
  const tItog = $('tk-itog');
  const tKnopki = $('tk-knopki');

  function pokazatVopros() {
    tItog.hidden = true;
    tOtvet.textContent = '';
    tOtvet.className = '';
    sesOtvecheno = false;
    if (sesN >= sesVoprosy.length) {
      konecTesta();
      return;
    }
    const q = sesVoprosy[sesN];
    tSchet.textContent = `Вопрос ${sesN + 1} из ${sesVoprosy.length}`;
    tPole.hidden = false;
    tVar.hidden = false;
    tPole.innerHTML = `<p class="mr-fraza">${esc(q.q)}</p>${q.kod ? `<pre class="testinf-kod">${esc(q.kod)}</pre>` : ''}`;
    tVar.innerHTML = q.v.map((x, i) => `<button type="button" class="btn" data-tv="${i}"><b>${BUKVY[i]})</b> ${esc(x)}</button>`).join('');
    tKnopki.innerHTML = '';
  }

  function konecTesta() {
    tPole.hidden = true;
    tVar.hidden = true;
    tSchet.textContent = `Итог: ${sesVerno} из ${sesVoprosy.length} верно`;
    if (sesVerno > luchshiy) luchshiy = sesVerno;
    tLuch.textContent = `Лучший результат за сеанс: ${luchshiy} ${forma(luchshiy, 'верный ответ', 'верных ответа', 'верных ответов')}`;
    const o = ocenka(sesVerno, sesVoprosy.length);
    const spOsh = sesOshibki.length
      ? `<p>Разберите ошибки:</p><ul>${sesOshibki.map((q) => `<li><b>${esc(q.q)}</b> Ответ: ${esc(q.v[q.a])}. ${esc(q.o)}</li>`).join('')}</ul>`
      : '<p>Ошибок нет.</p>';
    tItog.hidden = false;
    tItog.innerHTML = `<p class="sk-itogo"><b>Отметка: ${o.ball}</b> <span>${esc(o.slova)}</span></p>${spOsh}`;
    tKnopki.innerHTML = `<button type="button" class="btn primary" data-tk="novyy">Пройти снова</button>${sesOshibki.length ? ' <button type="button" class="btn" data-tk="oshibki">Повторить ошибки</button>' : ''}`;
  }

  async function zapustitTest(povtorOshibok = false) {
    if (povtorOshibok && sesOshibki.length) {
      sesVoprosy = [...sesOshibki];
    } else {
      const tema = tTema.value;
      const baza = await zagruzitTemu(tema);
      nomerPop++;
      sesVoprosy = vybratVoprosy(baza, { tema, skolko: Number(tSkolko.value), nomer: nomerPop });
    }
    sesN = 0;
    sesVerno = 0;
    sesOshibki = [];
    pokazatVopros();
  }

  tVar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tv]');
    if (!b || sesOtvecheno) return;
    nachali();
    sesOtvecheno = true;
    const i = Number(b.dataset.tv);
    const q = sesVoprosy[sesN];
    const r = proveritOtvet(q, i);
    if (r.ok) sesVerno++;
    else sesOshibki.push(q);

    tVar.querySelectorAll('button').forEach((btn, idx) => {
      btn.disabled = true;
      if (tSrazu.checked) {
        if (idx === r.vernyy) btn.classList.add('testinf-da');
        else if (idx === i) btn.classList.add('testinf-net');
      }
    });

    if (tSrazu.checked) {
      tOtvet.textContent = r.ok ? `Верно. ${r.obyasnenie}` : `Неверно. Правильный ответ: ${BUKVY[r.vernyy]}) ${r.vernyyTekst}. ${r.obyasnenie}`;
      tOtvet.className = r.ok ? 'sk-itog da' : 'sk-itog net';
    } else {
      tOtvet.textContent = 'Ответ принят.';
      tOtvet.className = 'sk-itog';
    }
    tKnopki.innerHTML = `<button type="button" class="btn primary" data-tk="dalshe">${sesN + 1 < sesVoprosy.length ? 'Следующий вопрос' : 'Показать итог'}</button>`;
  });

  tKnopki.addEventListener('click', (e) => {
    const k = e.target.closest('[data-tk]')?.dataset.tk;
    if (!k) return;
    nachali();
    if (k === 'dalshe') { sesN++; pokazatVopros(); }
    if (k === 'novyy') zapustitTest(false);
    if (k === 'oshibki') zapustitTest(true);
  });

  tStart.addEventListener('click', () => { nachali(); zapustitTest(false); });
  tTema.addEventListener('change', () => { nachali(); zapustitTest(false); });
  tSkolko.addEventListener('change', () => { nachali(); zapustitTest(false); });

  // --- Помощник 2: Контрольная для класса ---
  const kTema = $('tk-ktema');
  const kSkolko = $('tk-kskolko');
  const kVar = $('tk-kvar');
  const kPdf = $('tk-kpdf');
  const kStat = $('tk-kstat');

  function obnovitKontrolnuyu() {
    const t = TEMY.find((x) => x.id === kTema.value);
    kStat.textContent = `Готово к сборке: ${t ? t.nazv : 'Все темы'}, ${kSkolko.value} ${forma(Number(kSkolko.value), 'вопрос', 'вопроса', 'вопросов')}, вариантов: ${kVar.value}.`;
  }
  kTema.addEventListener('change', obnovitKontrolnuyu);
  kSkolko.addEventListener('change', obnovitKontrolnuyu);
  kVar.addEventListener('change', obnovitKontrolnuyu);
  obnovitKontrolnuyu();

  kPdf.addEventListener('click', async () => {
    nachali();
    kPdf.disabled = true;
    kStat.textContent = 'Собираем PDF...';
    try {
      const tema = kTema.value;
      const baza = await zagruzitTemu(tema);
      const varArr = sobratKontrolnuyu(baza, { tema, skolko: Number(kSkolko.value), variantov: Number(kVar.value), nomer: Math.floor(Date.now() / 1000) % 10000 });
      const nazv = tema === 'vse' ? 'Все темы' : (TEMY.find((x) => x.id === tema)?.nazv ?? 'Информатика');
      await skachatPdfKontrolnoy(varArr, nazv);
      kStat.textContent = `PDF готов: вариантов ${varArr.length}, бланк и ответы на отдельных листах.`;
      goal('download', { mode: 'testinf-kontrolnaya', variants: varArr.length });
    } catch {
      kStat.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      kPdf.disabled = false;
    }
  });

  // --- Помощник 3: На время ---
  const mStart = $('tk-mstart');
  const mTimer = $('tk-mtimer');
  const mPole = $('tk-mpole');
  const mVar = $('tk-mvar');
  const mItog = $('tk-mitog');
  let mPul = [];
  let mIdx = 0;
  let mVerno = 0;
  let mOstalos = 60;
  let mInt = null;

  function mPokaz() {
    if (mIdx >= mPul.length) mIdx = 0;
    const q = mPul[mIdx];
    mPole.innerHTML = `<p class="mr-fraza">${esc(q.q)}</p>${q.kod ? `<pre class="testinf-kod">${esc(q.kod)}</pre>` : ''}`;
    mVar.innerHTML = q.v.map((x, i) => `<button type="button" class="btn" data-mv="${i}"><b>${BUKVY[i]})</b> ${esc(x)}</button>`).join('');
  }

  mStart.addEventListener('click', async () => {
    nachali();
    if (mInt) clearInterval(mInt);
    mPul = vybratVoprosy(await zagruzitVse(), { tema: 'vse', skolko: 60, nomer: (Date.now() % 10000) + 1 });
    mIdx = 0;
    mVerno = 0;
    mOstalos = 60;
    mItog.textContent = 'Счёт: 0 верных.';
    mTimer.textContent = 'Осталось: 60 с';
    mPokaz();
    mInt = setInterval(() => {
      mOstalos--;
      mTimer.textContent = `Осталось: ${mOstalos} с`;
      if (mOstalos <= 0) {
        clearInterval(mInt);
        mInt = null;
        mVar.innerHTML = '';
        mPole.innerHTML = '<p>Минута закончилась.</p>';
        mItog.textContent = `Время вышло: ${mVerno} ${forma(mVerno, 'верный ответ', 'верных ответа', 'верных ответов')} за минуту.`;
      }
    }, 1000);
  });

  mVar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mv]');
    if (!b || !mInt) return;
    if (Number(b.dataset.mv) === mPul[mIdx].a) mVerno++;
    mItog.textContent = `Счёт: ${mVerno} ${forma(mVerno, 'верный ответ', 'верных ответа', 'верных ответов')}.`;
    mIdx++;
    mPokaz();
  });

  // --- Помощник 4: Задача с числами (1–80) ---
  const zNum = $('tk-znum');
  const zPrev = $('tk-zprev');
  const zNext = $('tk-znext');
  const zBox = $('tk-zbox');
  const zShow = $('tk-zshow');
  let zRazbor = false;

  function pokazZadachu() {
    let n = Number(zNum.value);
    if (!Number.isFinite(n) || n < 1) n = 1;
    if (n > 80) n = 80;
    zNum.value = String(Math.floor(n));
    const z = generirovatZadachu(n);
    zBox.innerHTML = `<p><b>Задача № ${z.nomer} · ${esc(z.tema)}</b></p><p class="mr-fraza">${esc(z.uslovie)}</p>${zRazbor ? `<p class="sk-itogo"><b>Ответ: ${esc(z.otvet)}</b></p><ol class="testinf-shagi">${z.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : '<p class="hint">Решите задачу и нажмите кнопку ниже, чтобы сверить ответ и шаги.</p>'}`;
    zShow.textContent = zRazbor ? 'Скрыть разбор' : 'Показать разбор';
  }
  zNum.addEventListener('input', () => { zRazbor = false; pokazZadachu(); });
  zPrev.addEventListener('click', () => { zNum.value = String(Math.max(1, Number(zNum.value) - 1)); zRazbor = false; pokazZadachu(); });
  zNext.addEventListener('click', () => { zNum.value = String(Math.min(80, Number(zNum.value) + 1)); zRazbor = false; pokazZadachu(); });
  zShow.addEventListener('click', () => { nachali(); zRazbor = !zRazbor; pokazZadachu(); });
  pokazZadachu();

  await zapustitTest(false);
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('testinf');
  if (root) {
    import('./stats.js').then((m) => { goal = m.goal; }).catch(() => {}).finally(() => { init(root); });
  }
}
