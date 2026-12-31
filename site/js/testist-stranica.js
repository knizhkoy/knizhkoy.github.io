// Страница «Тесты по истории»: 4 помощника (онлайн-тест, контрольная в PDF, тест на время, карточки дат).
// Вся логика и вопросы берутся из ./engine/testist.js.

import {
  TEMY,
  DATY,
  zagruzitTemu,
  proveritOtvet,
  otmetka,
  vybratVoprosy,
  sostavitKontrolnuyu,
  peremeshat,
  slovaVoprosov,
  slovaVernyh,
  slovaOshibok,
} from './engine/testist.js';
import { shirina } from './engine/shirina.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const KLYUCH_BEST = 'testist-best-v1';
const KLYUCH_DATY = 'testist-daty-v1';
let goal = () => {};
let nachaliFlag = false;
const nachali = () => { if (!nachaliFlag) { nachaliFlag = true; goal('start', { mode: 'testist' }); } };

const chitatJson = (k, def) => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : def;
  } catch {
    return def;
  }
};
const pisatJson = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* приватный режим */ }
};

const razbitStroku = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).split(/\s+/)) {
    if (!s) continue;
    const p = `${st[st.length - 1]} ${s}`.trim();
    if (st[st.length - 1] && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};

/* ---------- Помощник 1: онлайн-тест ---------- */
function initTest() {
  const temaEl = $('ti-tema');
  const skolkoEl = $('ti-skolko');
  const rezhimEl = $('ti-rezhim');
  const startBtn = $('ti-start');
  const schetEl = $('ti-schet');
  const voprosEl = $('ti-vopros');
  const variantyEl = $('ti-varianty');
  const poyasnEl = $('ti-poyasn');
  const itogEl = $('ti-itog');
  const deystvEl = $('ti-deystviya');
  const bestEl = $('ti-luchshiy');
  if (!temaEl || !startBtn) return;

  let sess = null;

  const pokazatBest = () => {
    const best = chitatJson(KLYUCH_BEST, {});
    const key = `${temaEl.value}:${skolkoEl.value}`;
    const b = best[key];
    bestEl.textContent = b ? `Лучший результат по выбранным настройкам: ${b.verno} из ${b.vsego} (отметка ${b.ball}).` : 'Лучший результат появится после первого прохождения.';
  };

  const obnovitBest = (tema, vsego, verno, ball) => {
    const best = chitatJson(KLYUCH_BEST, {});
    const key = `${tema}:${vsego}`;
    if (!best[key] || verno > best[key].verno) {
      best[key] = { verno, vsego, ball };
      pisatJson(KLYUCH_BEST, best);
    }
    pokazatBest();
  };

  const risovatVopros = () => {
    if (!sess) return;
    if (sess.i >= sess.q.length) { pokazatItog(); return; }
    const q = sess.q[sess.i];
    itogEl.hidden = true;
    voprosEl.hidden = false;
    variantyEl.hidden = false;
    poyasnEl.hidden = true;
    schetEl.textContent = `Вопрос ${sess.i + 1} из ${sess.q.length} | Верно: ${sess.verno}`;
    voprosEl.textContent = q.vopros;
    const bukvy = ['А', 'Б', 'В', 'Г'];
    variantyEl.innerHTML = q.varianty
      .map((t, i) => `<button type="button" class="btn" data-ti-v="${i}"><b>${bukvy[i]}.</b> ${esc(t)}</button>`)
      .join('');
    deystvEl.innerHTML = '';
    sess.otvecheno = false;
  };

  const otvetit = (idx) => {
    if (!sess || sess.otvecheno) return;
    nachali();
    const q = sess.q[sess.i];
    const rez = proveritOtvet(q, idx);
    sess.otvecheno = true;
    sess.otvety.push({ q, idx, verno: rez.verno });
    if (rez.verno) sess.verno++;
    else sess.oshibki.push(q);

    if (sess.rezhim === 'srazu') {
      const btns = variantyEl.querySelectorAll('button');
      btns.forEach((b, i) => {
        b.disabled = true;
        if (i === q.otv) b.classList.add('testist-da');
        else if (i === idx && !rez.verno) b.classList.add('testist-net');
      });
      poyasnEl.hidden = false;
      poyasnEl.innerHTML = `<b>${rez.verno ? 'Верно.' : `Неверно. Правильный ответ: ${esc(rez.pravilnyy)}.`}</b> ${esc(rez.poyasnenie)}`;
      deystvEl.innerHTML = `<button type="button" class="btn primary" data-ti-act="next">${sess.i + 1 < sess.q.length ? 'Следующий вопрос' : 'Показать итог'}</button>`;
    } else {
      sess.i++;
      risovatVopros();
    }
  };

  const pokazatItog = () => {
    const o = otmetka(sess.verno, sess.q.length);
    obnovitBest(sess.tema, sess.q.length, sess.verno, o.ball);
    voprosEl.hidden = true;
    variantyEl.hidden = true;
    poyasnEl.hidden = true;
    schetEl.textContent = `Готово: ${slovaVernyh(sess.verno)} из ${sess.q.length}`;
    const razborHtml = sess.otvety
      .filter((x) => !x.verno)
      .map((x) => `<li><b>${esc(x.q.vopros)}</b> Верно: ${esc(x.q.varianty[x.q.otv])}. ${esc(x.q.poyasnenie)}</li>`)
      .join('');
    itogEl.hidden = false;
    itogEl.innerHTML = `<p class="testist-itog-ball">Отметка: ${o.ball} (${esc(o.slovo)})</p><p>${esc(o.sovet)}</p>${razborHtml ? `<details class="testist-spisok-details" open><summary>Ошибки (${slovaOshibok(sess.oshibki.length)})</summary><ul class="testist-razbor-list">${razborHtml}</ul></details>` : '<p>Ошибок нет.</p>'}`;
    deystvEl.innerHTML = `<button type="button" class="btn primary" data-ti-act="restart">Пройти снова</button>${sess.oshibki.length ? ' <button type="button" class="btn" data-ti-act="errors">Повторить ошибки</button>' : ''}`;
  };

  const zapustit = async (spisok = null) => {
    schetEl.textContent = 'Загружаем вопросы...';
    const tema = temaEl.value;
    const skolko = Number(skolkoEl.value) || 10;
    const baza = spisok || await zagruzitTemu(tema);
    const q = spisok ? peremeshat(spisok) : vybratVoprosy(baza, skolko);
    sess = {
      tema,
      rezhim: rezhimEl.value,
      q: q.map((x) => {
        const idx = peremeshat([0, 1, 2, 3]);
        return { ...x, varianty: idx.map((i) => x.varianty[i]), otv: idx.indexOf(x.otv) };
      }),
      i: 0,
      verno: 0,
      oshibki: [],
      otvety: [],
      otvecheno: false,
    };
    risovatVopros();
  };

  variantyEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ti-v]');
    if (btn) otvetit(Number(btn.dataset.tiV));
  });
  deystvEl.addEventListener('click', (e) => {
    const act = e.target.closest('[data-ti-act]')?.dataset.tiAct;
    if (!act) return;
    if (act === 'next') { sess.i++; risovatVopros(); }
    if (act === 'restart') zapustit();
    if (act === 'errors') zapustit(sess.oshibki);
  });
  startBtn.addEventListener('click', () => { nachali(); zapustit(); });
  temaEl.addEventListener('change', () => { pokazatBest(); zapustit(); });
  skolkoEl.addEventListener('change', () => { pokazatBest(); zapustit(); });
  rezhimEl.addEventListener('change', () => { if (sess) sess.rezhim = rezhimEl.value; });

  pokazatBest();
  zapustit();
}

/* ---------- Помощник 2: контрольная для класса (PDF) ---------- */
function sobratListyKontrolnoy(varianty, nazvTemy) {
  const listy = [];
  const OTV = '#b30062';
  const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
  const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const liniya = (x1, y1, x2, y2, lw = 0.25, c = '#444') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const pole = (x, y, w, h, fill = 'none', lw = 0.3) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: '#222', lw });

  for (const v of varianty) {
    let cur = [
      T(`Контрольная по истории: вариант ${v.nomer}`, 105, 16, 6.2),
      T(`${nazvTemy} | Фамилия, имя: ______________________  Класс: ____`, 105, 23, 3.8, { c: '#444' }),
      liniya(12, 26, 198, 26, 0.4, '#222'),
    ];
    let y = 33;
    v.voprosy.forEach((q, i) => {
      const qLines = razbitStroku(`${i + 1}. ${q.vopros}`, 172, 4.1, false);
      const optRows = [0, 2].map((k) => [
        razbitStroku(`${['А', 'Б', 'В', 'Г'][k]}. ${q.varianty[k]}`, 82, 3.8, false),
        razbitStroku(`${['А', 'Б', 'В', 'Г'][k + 1]}. ${q.varianty[k + 1]}`, 82, 3.8, false),
      ]);
      const needH = qLines.length * 5.2 + optRows.reduce((s, [a, b]) => s + Math.max(a.length, b.length) * 4.7, 0) + 5;
      if (y + needH > 280) {
        listy.push(cur);
        cur = [T(`Вариант ${v.nomer} (продолжение)`, 105, 16, 5.2), liniya(12, 21, 198, 21, 0.3, '#222')];
        y = 28;
      }
      qLines.forEach((ln) => { cur.push(levo(ln, 12, y, 4.1)); y += 5.2; });
      optRows.forEach(([left, right]) => {
        const m = Math.max(left.length, right.length);
        left.forEach((ln, k) => cur.push(levo(ln, 16, y + k * 4.7, 3.8)));
        right.forEach((ln, k) => cur.push(levo(ln, 106, y + k * 4.7, 3.8)));
        y += m * 4.7 + 0.8;
      });
      y += 3.2;
    });
    listy.push(cur);
  }

  // Бланк ответов
  const blank = [
    T('Бланк ответов ученика', 105, 18, 6.6),
    T('Вариант: ____   Фамилия, имя: ________________________   Класс: ____', 105, 27, 4.1, { c: '#444' }),
    liniya(12, 31, 198, 31, 0.4, '#222'),
  ];
  const nQ = varianty[0]?.voprosy.length || 0;
  for (let i = 0; i < nQ; i++) {
    const col = i >= 15 ? 1 : 0;
    const row = i % 15;
    const x = 18 + col * 92;
    const y = 42 + row * 14;
    blank.push(levo(`${i + 1}.`, x, y + 6, 4.4, { zhirno: true }));
    ['А', 'Б', 'В', 'Г'].forEach((b, k) => {
      blank.push(pole(x + 12 + k * 14, y, 10, 8, '#fff', 0.35));
      blank.push(T(b, x + 17 + k * 14, y + 5.5, 3.9));
    });
  }
  blank.push(levo('Отметь в каждом номере одну клетку крестиком или обведи букву.', 12, 270, 4, { c: '#555' }));
  listy.push(blank);

  // Ответы для учителя
  const otv = [
    T('Ответы для учителя', 105, 18, 6.6),
    T(nazvTemy, 105, 25, 4.1, { c: '#444' }),
    liniya(12, 29, 198, 29, 0.4, '#222'),
  ];
  let oy = 38;
  for (const v of varianty) {
    otv.push(levo(`Вариант ${v.nomer}`, 12, oy, 5, { zhirno: true, c: OTV }));
    oy += 7;
    const stroka = v.voprosy.map((q, i) => `${i + 1} – ${q.bukva}`);
    for (let k = 0; k < stroka.length; k += 5) {
      otv.push(levo(stroka.slice(k, k + 5).join('    '), 14, oy, 4.4));
      oy += 6.5;
    }
    oy += 5;
  }
  listy.push(otv);

  return listy;
}

function initKontrolnaya() {
  const temaEl = $('ti-kr-tema');
  const skolkoEl = $('ti-kr-skolko');
  const varEl = $('ti-kr-var');
  const btn = $('ti-kr-pdf');
  const infoEl = $('ti-kr-info');
  if (!temaEl || !btn) return;

  btn.addEventListener('click', async () => {
    nachali();
    btn.disabled = true;
    infoEl.textContent = 'Собираем PDF...';
    try {
      const baza = await zagruzitTemu(temaEl.value);
      const tObj = TEMY.find((t) => t.id === temaEl.value);
      const nazv = tObj ? tObj.nazv : 'Все темы';
      const varianty = sostavitKontrolnuyu(baza, Number(skolkoEl.value) || 10, Number(varEl.value) || 2);
      const listy = sobratListyKontrolnoy(varianty, nazv);
      const [r1, r2] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
        fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      ]);
      const { listyPdf } = await import('./engine/list-pdf.js');
      const { savePdf } = await import('./save-pdf.js');
      const bytes = await listyPdf(listy, [r1, r2], 'Контрольная по истории');
      await savePdf(bytes, 'kontrolnaya-po-istorii.pdf', btn);
      infoEl.textContent = `Готово: ${listy.length} стр. в PDF (варианты, бланк и ответы).`;
      goal('download', { mode: 'testist-kr', pages: listy.length });
    } catch {
      infoEl.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      btn.disabled = false;
    }
  });
}

/* ---------- Помощник 3: на время (60 секунд) ---------- */
function initTimer() {
  const temaEl = $('ti-tm-tema');
  const btn = $('ti-tm-start');
  const vremyaEl = $('ti-tm-vremya');
  const schetEl = $('ti-tm-schet');
  const voprosEl = $('ti-tm-vopros');
  const variantyEl = $('ti-tm-varianty');
  const itogEl = $('ti-tm-itog');
  if (!btn || !temaEl) return;

  let timer = null;
  let ostalos = 60;
  let verno = 0;
  let vsego = 0;
  let baza = [];
  let cur = null;

  const stop = () => {
    if (timer) { clearInterval(timer); timer = null; }
    variantyEl.hidden = true;
    voprosEl.hidden = true;
    btn.textContent = 'Сыграть ещё минуту';
    const o = otmetka(verno, vsego || 1);
    itogEl.hidden = false;
    itogEl.innerHTML = `<p class="testist-itog-ball">Время вышло: ${slovaVernyh(verno)} из ${slovaVoprosov(vsego)}</p><p>${esc(o.sovet)}</p>`;
  };

  const sleduyushchiy = () => {
    if (!baza.length) return;
    const raw = baza[Math.floor(Math.random() * baza.length)];
    const idx = peremeshat([0, 1, 2, 3]);
    cur = { ...raw, varianty: idx.map((i) => raw.varianty[i]), otv: idx.indexOf(raw.otv) };
    voprosEl.textContent = cur.vopros;
    variantyEl.innerHTML = cur.varianty.map((t, i) => `<button type="button" class="btn" data-ti-t="${i}">${esc(t)}</button>`).join('');
  };

  btn.addEventListener('click', async () => {
    nachali();
    if (timer) clearInterval(timer);
    baza = await zagruzitTemu(temaEl.value);
    ostalos = 60; verno = 0; vsego = 0;
    vremyaEl.textContent = '60 с';
    schetEl.textContent = 'Верно: 0';
    itogEl.hidden = true;
    voprosEl.hidden = false;
    variantyEl.hidden = false;
    btn.textContent = 'Начать заново';
    sleduyushchiy();
    timer = setInterval(() => {
      ostalos--;
      vremyaEl.textContent = `${ostalos} с`;
      if (ostalos <= 0) stop();
    }, 1000);
  });

  variantyEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ti-t]');
    if (!b || !cur || !timer) return;
    vsego++;
    if (Number(b.dataset.tiT) === cur.otv) verno++;
    schetEl.textContent = `Верно: ${verno} из ${vsego}`;
    sleduyushchiy();
  });
}

/* ---------- Помощник 4: карточки дат (120 штук) ---------- */
function initDaty() {
  const grupaEl = $('ti-dt-gruppa');
  const vidEl = $('ti-dt-vid');
  const kartaEl = $('ti-dt-karta');
  const showBtn = $('ti-dt-show');
  const okBtn = $('ti-dt-ok');
  const badBtn = $('ti-dt-bad');
  const infoEl = $('ti-dt-info');
  if (!kartaEl || !showBtn) return;

  let stat = chitatJson(KLYUCH_DATY, {});
  let cur = null;
  let pokazano = false;

  const dostupnye = () => {
    const g = grupaEl.value;
    return DATY.filter((d) => g === 'vse' || d[2] === g);
  };

  const vybrat = () => {
    const list = dostupnye();
    // Забытые карточки имеют больший вес при выборе.
    const vesa = list.map((d) => {
      const k = `${d[0]}:${d[1]}`;
      const st = stat[k] || { ok: 0, bad: 0 };
      return Math.max(1, 3 + st.bad * 3 - st.ok);
    });
    const sum = vesa.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < list.length; i++) {
      r -= vesa[i];
      if (r <= 0) return list[i];
    }
    return list[0];
  };

  const risovat = () => {
    if (!cur) cur = vybrat();
    const [god, sob] = cur;
    const vid = vidEl.value;
    const glav = vid === 'sob-god' ? sob : god;
    const otv = vid === 'sob-god' ? god : sob;
    kartaEl.innerHTML = `<div class="testist-karta-glav">${esc(glav)}</div>${pokazano ? `<div class="testist-karta-otv">${esc(otv)}</div>` : '<div class="hint">Подумайте и нажмите «Показать ответ».</div>'}`;
    const list = dostupnye();
    const vyuch = list.filter((d) => (stat[`${d[0]}:${d[1]}`]?.ok || 0) >= 2).length;
    infoEl.textContent = `Карточек в группе: ${list.length}. Уверенно запомнено: ${vyuch}.`;
  };

  showBtn.addEventListener('click', () => {
    nachali();
    pokazano = !pokazano;
    risovat();
  });

  const otmetit = (da) => {
    nachali();
    if (!cur) return;
    const k = `${cur[0]}:${cur[1]}`;
    const s = stat[k] || { ok: 0, bad: 0 };
    if (da) s.ok++;
    else s.bad++;
    stat[k] = s;
    pisatJson(KLYUCH_DATY, stat);
    cur = vybrat();
    pokazano = false;
    risovat();
  };

  okBtn.addEventListener('click', () => otmetit(true));
  badBtn.addEventListener('click', () => otmetit(false));
  grupaEl.addEventListener('change', () => { cur = vybrat(); pokazano = false; risovat(); });
  vidEl.addEventListener('change', () => { pokazano = false; risovat(); });

  cur = vybrat();
  risovat();
}

function init(root) {
  initTest();
  initKontrolnaya();
  initTimer();
  initDaty();
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('testist');
  if (root) {
    import('./stats.js').then((m) => { goal = m.goal; }).catch(() => {}).finally(() => init(root));
  }
}
