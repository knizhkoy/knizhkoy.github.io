// Страница «Тесты 5 класс»: тренажёр с разбором, контрольная PDF для класса, блиц на минуту.
import { esc } from './engine/schet.js';
import {
  BUKVY,
  naytiPredmet,
  ocenka,
  peremeshat,
  PREDMETY,
  proverit,
  sklonenie,
  sobratKontrolnuyu,
  temaImya,
  vernayaBukva,
  vernyyTekst,
  vybratVoprosy,
} from './engine/test5.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const cache = {};
const luchshiy = {};

/** Подгрузить файл с вопросами выбранного предмета. */
async function zagruzit(predmetId) {
  if (cache[predmetId]) return cache[predmetId];
  const p = naytiPredmet(predmetId);
  const mod = await import(`./engine/test5-slova-${p.fayl}.js`);
  cache[predmetId] = mod[p.id];
  return cache[predmetId];
}

function zapolnitTemy(selectEl, predmetId) {
  const p = naytiPredmet(predmetId);
  const opts = [['vse', 'Всё вместе'], ...p.temy];
  selectEl.innerHTML = opts.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('');
}

function voprosHtml(q) {
  const fraza = q.f ? `<p class="mr-fraza">${q.f}</p>` : '';
  return `${fraza}<p class="t5-tekst">${esc(q.q)}</p>`;
}

/* ---------- Переключение вкладок ---------- */
for (const btn of document.querySelectorAll('#test5 [data-tab]')) {
  btn.addEventListener('click', () => {
    const k = btn.dataset.tab;
    for (const b of document.querySelectorAll('#test5 [data-tab]')) {
      b.classList.toggle('t5-akt', b === btn);
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    }
    for (const pan of document.querySelectorAll('#test5 .t5-panel')) {
      pan.hidden = pan.id !== `t5-pan-${k}`;
    }
    schitaem('test5');
  });
}

/* ---------- Помощник 1: Тренажёр ---------- */
let tr = { ryad: [], n: 0, verno: 0, oshibki: [], otvety: [], vybrano: [], otvecheno: false };

function trPokazat() {
  const box = $('t5-pole');
  const q = tr.ryad[tr.n];
  if (!q) {
    trItog();
    return;
  }
  const tip = q.tip || 'odin';
  const predmet = $('t5-predmet').value;
  const best = luchshiy[`${predmet}:${$('t5-tema').value}`];
  const podskazka = tip === 'dva' ? 'Выбери два варианта и нажми «Ответить».' : tip === 'poryadok' ? 'Нажимай варианты в правильном порядке.' : '';
  const porHtml = tip === 'poryadok'
    ? `<div class="t5-poryadok" id="t5-por">${tr.vybrano.length ? tr.vybrano.map((i, k) => `${k + 1}) ${esc(q.v[i])}`).join(' → ') : 'Порядок пока не выбран'}</div>`
    : '';
  const varHtml = q.v.map((t, i) => {
    const cls = ['btn'];
    if (tr.otvecheno) {
      const okIdx = tip === 'odin' ? [q.o] : q.o;
      if (okIdx.includes(i)) cls.push('t5-verno');
      else if (tr.vybrano.includes(i)) cls.push('t5-oshibka');
    } else if (tr.vybrano.includes(i)) {
      cls.push('t5-vybran');
    }
    return `<button type="button" class="${cls.join(' ')}" data-v="${i}"${tr.otvecheno ? ' disabled' : ''}>${BUKVY[i]}) ${esc(t)}</button>`;
  }).join('');
  const srazu = $('t5-rezhim').value === 'srazu';
  let razborHtml = '';
  if (tr.otvecheno && srazu) {
    const da = proverit(q, tip === 'odin' ? tr.vybrano[0] : tr.vybrano);
    razborHtml = `<div class="t5-razbor ${da ? 't5-da' : 't5-net'}"><b>${da ? 'Верно.' : 'Не совсем.'}</b> Ответ: ${esc(vernyyTekst(q))}. ${esc(q.h)}</div>`;
  }
  const knopkiHtml = tr.otvecheno
    ? `<button type="button" class="btn primary" id="t5-dalshe">${tr.n + 1 < tr.ryad.length ? 'Дальше' : 'Показать итог'}</button>`
    : tip === 'dva'
      ? `<button type="button" class="btn primary" id="t5-otvetit"${tr.vybrano.length === 2 ? '' : ' disabled'}>Ответить</button>`
      : tip === 'poryadok'
        ? `<button type="button" class="btn primary" id="t5-otvetit"${tr.vybrano.length === 4 ? '' : ' disabled'}>Ответить</button><button type="button" class="btn" id="t5-sbros">Сбросить</button>`
        : '';

  box.innerHTML = `<div class="t5-vopros-box">
    <div class="t5-schet"><span>Вопрос ${tr.n + 1} из ${tr.ryad.length}</span><span>${best ? `Лучший в сеансе: ${best.v}/${best.k}` : `Верно: ${tr.verno}`}</span></div>
    ${voprosHtml(q)}
    ${podskazka ? `<p class="hint">${podskazka}</p>` : ''}
    ${porHtml}
    <div class="t5-varianty">${varHtml}</div>
    ${razborHtml}
    <div class="t5-knopki">${knopkiHtml}</div>
  </div>`;

  for (const b of box.querySelectorAll('[data-v]')) {
    b.addEventListener('click', () => {
      schitaem('test5');
      const idx = Number(b.dataset.v);
      if (tip === 'odin') {
        tr.vybrano = [idx];
        trZafiksirovat(q, idx);
      } else if (tip === 'dva') {
        if (tr.vybrano.includes(idx)) tr.vybrano = tr.vybrano.filter((x) => x !== idx);
        else if (tr.vybrano.length < 2) tr.vybrano.push(idx);
        trPokazat();
      } else if (tip === 'poryadok') {
        if (!tr.vybrano.includes(idx)) tr.vybrano.push(idx);
        trPokazat();
      }
    });
  }
  $('t5-sbros')?.addEventListener('click', () => { tr.vybrano = []; trPokazat(); });
  $('t5-otvetit')?.addEventListener('click', () => trZafiksirovat(q, tr.vybrano));
  $('t5-dalshe')?.addEventListener('click', () => {
    tr.n++;
    tr.vybrano = [];
    tr.otvecheno = false;
    trPokazat();
  });
}

function trZafiksirovat(q, otv) {
  const da = proverit(q, otv);
  if (da) tr.verno++;
  else tr.oshibki.push(q);
  tr.otvety.push({ q, otv, da });
  tr.otvecheno = true;
  if ($('t5-rezhim').value === 'konec') {
    tr.n++;
    tr.vybrano = [];
    tr.otvecheno = false;
  }
  trPokazat();
}

function trItog() {
  const o = ocenka(tr.verno, tr.ryad.length);
  const key = `${$('t5-predmet').value}:${$('t5-tema').value}`;
  if (!luchshiy[key] || tr.verno > luchshiy[key].v) luchshiy[key] = { v: tr.verno, k: tr.ryad.length };
  const oshHtml = tr.oshibki.length
    ? `<h3>Разбор ошибок (${tr.oshibki.length})</h3><ul class="t5-spisok-osh">${tr.oshibki.map((q) => `<li><b>${esc(q.q)}</b><br>Верный ответ: ${esc(vernyyTekst(q))}. ${esc(q.h)}</li>`).join('')}</ul>`
    : '<p>Ошибок нет. Отличный результат!</p>';
  $('t5-pole').innerHTML = `<div class="t5-itog">
    <p class="t5-itog-ball">Отметка «${o.ball}» – ${tr.verno} из ${tr.ryad.length}</p>
    <p>${esc(o.slova)}</p>
    <p class="hint">Лучший результат в этом сеансе: ${luchshiy[key].v} из ${luchshiy[key].k}.</p>
    ${oshHtml}
    <div class="t5-knopki">
      <button type="button" class="btn primary" id="t5-zanovo">Новый тест</button>
      ${tr.oshibki.length ? '<button type="button" class="btn" id="t5-povtor">Повторить ошибки</button>' : ''}
    </div>
  </div>`;
  $('t5-zanovo').addEventListener('click', () => trStart());
  $('t5-povtor')?.addEventListener('click', () => {
    tr = { ryad: tr.oshibki.slice(), n: 0, verno: 0, oshibki: [], otvety: [], vybrano: [], otvecheno: false };
    trPokazat();
  });
}

async function trStart() {
  const predmet = $('t5-predmet').value;
  const tema = $('t5-tema').value;
  const kol = Number($('t5-kol').value) || 10;
  $('t5-pole').innerHTML = '<p>Загружаем вопросы…</p>';
  const vse = await zagruzit(predmet);
  tr = { ryad: vybratVoprosy(vse, tema, kol), n: 0, verno: 0, oshibki: [], otvety: [], vybrano: [], otvecheno: false };
  trPokazat();
}

$('t5-predmet').addEventListener('change', () => {
  zapolnitTemy($('t5-tema'), $('t5-predmet').value);
  schitaem('test5');
  trStart();
});
$('t5-tema').addEventListener('change', () => { schitaem('test5'); trStart(); });
$('t5-kol').addEventListener('change', () => { schitaem('test5'); trStart(); });
$('t5-rezhim').addEventListener('change', () => { schitaem('test5'); trStart(); });
$('t5-nachat').addEventListener('click', () => { schitaem('test5'); trStart(); });

/* ---------- Помощник 2: Контрольная для класса (PDF) ---------- */
function strokaPerenos(text, maxChars) {
  const out = [''];
  for (const w of String(text).split(' ')) {
    const p = `${out[out.length - 1]} ${w}`.trim();
    if (out[out.length - 1] && p.length > maxChars) out.push(w);
    else out[out.length - 1] = p;
  }
  return out;
}

function sobratListyPdf(predmetName, temaName, varianty) {
  const pages = [];
  const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
  const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const lin = (x1, y1, x2, y2, c = '#888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw: 0.25 });

  for (const v of varianty) {
    const p = [];
    p.push(T(`${predmetName} (5 класс): вариант ${v.nomer}`, 105, 16, 6.2));
    p.push(T(temaName, 105, 22.5, 4.0, { c: '#444' }));
    p.push(levo('Имя: ______________________  Класс: ______  Дата: ___________', 12, 31, 4.0));
    let y = 39;
    v.voprosy.forEach((q, i) => {
      const lines = strokaPerenos(`${i + 1}. ${q.q}`, 74);
      if (y + lines.length * 5.2 + 12 > 282) {
        pages.push(p.slice());
        p.length = 0;
        p.push(T(`${predmetName}: вариант ${v.nomer} (продолжение)`, 105, 16, 5.6));
        y = 26;
      }
      lines.forEach((s, j) => p.push(levo(s, 12, y + j * 5.2, 4.0, { zhirno: true })));
      y += lines.length * 5.2 + 1;
      const opt1 = strokaPerenos(`А) ${q.v[0]}   Б) ${q.v[1]}`, 76);
      const opt2 = strokaPerenos(`В) ${q.v[2]}   Г) ${q.v[3]}`, 76);
      [...opt1, ...opt2].forEach((s, j) => p.push(levo(s, 16, y + j * 4.8, 3.8)));
      y += (opt1.length + opt2.length) * 4.8 + 1.5;
      p.push(lin(16, y, 196, y, '#ccc'));
      y += 4.2;
    });
    pages.push(p);
  }

  // Пустой бланк ответов
  const b = [];
  b.push(T(`Бланк ответов: ${predmetName} (5 класс)`, 105, 16, 6.2));
  b.push(levo('Имя: ______________________  Класс: ______  Вариант: ____', 12, 28, 4.2));
  const maxN = varianty[0]?.voprosy.length || 10;
  for (let i = 0; i < maxN; i++) {
    const col = Math.floor(i / 10);
    const row = i % 10;
    const x = 14 + col * 92;
    const y = 42 + row * 12;
    b.push(levo(`${i + 1}.   А (  )   Б (  )   В (  )   Г (  )`, x, y, 4.4));
    b.push(lin(x, y + 3, x + 78, y + 3, '#ddd'));
  }
  b.push(levo('Верно: ____ из ____   Отметка: ____', 14, 178, 4.6, { zhirno: true }));
  pages.push(b);

  // Лист ключей ответов
  const k = [];
  k.push(T(`Ответы: ${predmetName} (5 класс)`, 105, 16, 6.2));
  let yk = 28;
  for (const v of varianty) {
    k.push(levo(`Вариант ${v.nomer}`, 12, yk, 4.6, { zhirno: true, c: '#b30062' }));
    yk += 7;
    const str = v.voprosy.map((q, i) => `${i + 1}. ${vernayaBukva(q)}`).join('   ');
    for (const s of strokaPerenos(str, 78)) {
      k.push(levo(s, 14, yk, 4.2));
      yk += 6;
    }
    yk += 4;
  }
  pages.push(k);
  return pages;
}

async function pdfPredprosmotr() {
  const pid = $('t5-p-predmet').value;
  const vse = await zagruzit(pid);
  const varList = sobratKontrolnuyu(vse, {
    tema: $('t5-p-tema').value,
    skolko: Number($('t5-p-kol').value) || 10,
    varianty: Number($('t5-p-var').value) || 2,
    nomer: Number($('t5-p-nomer').value) || 1,
  });
  const p = naytiPredmet(pid);
  $('t5-pdf-otvet').innerHTML = `<p>Готово к сборке: ${sklonenie(varList.length, 'вариант', 'варианта', 'вариантов')} по ${sklonenie(varList[0].voprosy.length, 'вопросу', 'вопроса', 'вопросов')} (${esc(p.n)}, ${esc(temaImya(pid, $('t5-p-tema').value))}), плюс бланк и отдельный лист ответов.</p>`;
}

$('t5-p-predmet').addEventListener('change', () => {
  zapolnitTemy($('t5-p-tema'), $('t5-p-predmet').value);
  schitaem('test5');
  pdfPredprosmotr();
});
for (const id of ['t5-p-tema', 't5-p-kol', 't5-p-var', 't5-p-nomer']) {
  $(id).addEventListener('change', () => { schitaem('test5'); pdfPredprosmotr(); });
  $(id).addEventListener('input', () => { schitaem('test5'); pdfPredprosmotr(); });
}

$('t5-pdf-btn').addEventListener('click', async () => {
  schitaem('test5');
  const st = $('t5-pdf-otvet');
  st.innerHTML = '<p>Собираем PDF…</p>';
  try {
    const pid = $('t5-p-predmet').value;
    const p = naytiPredmet(pid);
    const vse = await zagruzit(pid);
    const varList = sobratKontrolnuyu(vse, {
      tema: $('t5-p-tema').value,
      skolko: Number($('t5-p-kol').value) || 10,
      varianty: Number($('t5-p-var').value) || 2,
      nomer: Number($('t5-p-nomer').value) || 1,
    });
    const [{ listyPdf }, { savePdf }, f1, f2] = await Promise.all([
      import('./engine/list-pdf.js'),
      import('./save-pdf.js'),
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const pages = sobratListyPdf(p.n, temaImya(pid, $('t5-p-tema').value), varList);
    const bytes = await listyPdf(pages, [new Uint8Array(f1), new Uint8Array(f2)], `Контрольная ${p.n} 5 класс`);
    savePdf(bytes, `kontrolnaya-${p.id}-5-klass.pdf`, $('t5-pdf-btn'));
    st.innerHTML = `<p>Файл собран: ${sklonenie(pages.length, 'страница', 'страницы', 'страниц')} А4.</p>`;
  } catch {
    st.innerHTML = '<p>Не удалось собрать PDF. Обновите страницу и попробуйте ещё раз.</p>';
  }
});

/* ---------- Помощник 3: На время (1 минута) ---------- */
let blic = { timer: null, ostalos: 60, verno: 0, vsego: 0, pool: [], cur: null };

function blicStop() {
  clearInterval(blic.timer);
  blic.timer = null;
  $('t5-b-pole').innerHTML = `<div class="t5-itog">
    <p class="t5-itog-ball">Время вышло: ${blic.verno} верных из ${blic.vsego}</p>
    <p>${blic.verno >= 10 ? 'Быстрый и точный счёт!' : 'Попробуйте ещё раз – результат улучшится.'}</p>
    <button type="button" class="btn primary" id="t5-b-again">Ещё минута</button>
  </div>`;
  $('t5-b-again').addEventListener('click', blicStart);
}

function blicSled() {
  if (!blic.pool.length) return;
  blic.cur = blic.pool.shift();
  blic.pool.push(blic.cur);
  const q = blic.cur;
  $('t5-b-pole').innerHTML = `<div class="t5-vopros-box">
    <div class="t5-schet"><span class="t5-taymer" id="t5-b-t">${blic.ostalos} с</span><span>Верно: ${blic.verno} / ${blic.vsego}</span></div>
    ${voprosHtml(q)}
    <div class="t5-varianty">${q.v.map((t, i) => `<button type="button" class="btn" data-b="${i}">${BUKVY[i]}) ${esc(t)}</button>`).join('')}</div>
  </div>`;
  for (const btn of $('t5-b-pole').querySelectorAll('[data-b]')) {
    btn.addEventListener('click', () => {
      blic.vsego++;
      if (proverit(q, Number(btn.dataset.b))) blic.verno++;
      blicSled();
    });
  }
}

async function blicStart() {
  schitaem('test5');
  clearInterval(blic.timer);
  const vse = await zagruzit($('t5-b-predmet').value);
  const odin = vse.filter((q) => !q.tip || q.tip === 'odin');
  blic = { timer: null, ostalos: 60, verno: 0, vsego: 0, pool: peremeshat(odin), cur: null };
  blicSled();
  blic.timer = setInterval(() => {
    blic.ostalos--;
    const tEl = $('t5-b-t');
    if (tEl) tEl.textContent = `${blic.ostalos} с`;
    if (blic.ostalos <= 0) blicStop();
  }, 1000);
}

$('t5-b-start').addEventListener('click', blicStart);

/* ---------- Старт при открытии ---------- */
zapolnitTemy($('t5-tema'), $('t5-predmet').value);
zapolnitTemy($('t5-p-tema'), $('t5-p-predmet').value);
trStart();
pdfPredprosmotr();
gotovo('test5');
