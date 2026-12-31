// Страница «Калькулятор материнского капитала»: 4 помощника и проверка себя.
import {
  DATA_PROVERKI,
  SLUCHAI_30,
  SOOBSHENIE_2027,
  SUMMA_2026,
  TEKUSHIY_GOD,
  VOPROSY_BANK,
  filtrSluchaev,
  formatRub,
  ipoteka,
  ostatok,
  parseChislo,
  parseRub,
  polozheno,
  sklonenie,
} from './engine/matkap.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MESYACY = [
  [1, 'январь (до индексации)'],
  [2, 'февраль'],
  [3, 'март'],
  [4, 'апрель'],
  [5, 'май'],
  [6, 'июнь'],
  [7, 'июль'],
  [8, 'август'],
  [9, 'сентябрь'],
  [10, 'октябрь'],
  [11, 'ноябрь'],
  [12, 'декабрь'],
];

const statusBadge = (s) => {
  if (s === 'можно') return '<span class="mk-status mk-status-da">можно</span>';
  if (s === 'при условиях') return '<span class="mk-status mk-status-usl">при условиях</span>';
  return '<span class="mk-status mk-status-net">нельзя</span>';
};

/* ---------- Помощник 1: Сколько положено ---------- */
function obnovitPolozheno() {
  const godEl = $('mk-p-god');
  const nomerEl = $('mk-p-nomer');
  const polEl = $('mk-p-poluchali');
  const polWrap = $('mk-p-pol-wrap');
  const otv = $('mk-p-otvet');
  if (!godEl || !nomerEl || !polEl || !otv) return;

  const nomer = Number(nomerEl.value);
  if (polWrap) polWrap.hidden = nomer === 1;

  const res = polozheno({
    god: Number(godEl.value),
    nomer,
    poluchali: nomer > 1 && polEl.checked,
  });

  if (!res.ok) {
    otv.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }

  otv.innerHTML = `<div class="sk-itogo"><b>${esc(res.zagolovok)}</b></div>
<p class="mk-karta-otv">${esc(res.obyasnenie)}</p>
<p class="mk-hint">Основание: ${esc(res.norma)}. Проверено ${esc(DATA_PROVERKI)}.</p>`;
}

/* ---------- Помощник 2: Остаток с индексацией ---------- */
let tratyList = [
  { id: 1, god: 2024, mesyac: 6, summa: '200000' },
];
let nextTrataId = 2;

function narisovatTraty() {
  const box = $('mk-o-traty');
  if (!box) return;
  if (!tratyList.length) {
    box.innerHTML = '<p class="mk-hint">Траты пока не добавлены. Показана сумма с ежегодной индексацией.</p>';
    return;
  }
  const gody = [];
  for (let g = 2007; g <= TEKUSHIY_GOD; g++) gody.push(g);

  box.innerHTML = tratyList
    .map(
      (t) => `<div class="mk-trata-ryad" data-id="${t.id}">
  <label class="mk-pole">Год
    <select data-pole="god">${gody.map((g) => `<option value="${g}"${g === Number(t.god) ? ' selected' : ''}>${g}</option>`).join('')}</select>
  </label>
  <label class="mk-pole">Месяц
    <select data-pole="mesyac">${MESYACY.map(([m, n]) => `<option value="${m}"${m === Number(t.mesyac) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
  </label>
  <div class="mk-trata-sum">
    <label class="mk-pole">Сумма, руб.
      <input type="text" inputmode="decimal" data-pole="summa" value="${esc(t.summa)}" maxlength="20" autocomplete="off">
    </label>
    <button type="button" class="mk-btn-udalit" data-udalit="${t.id}" aria-label="Удалить трату">Убрать</button>
  </div>
</div>`
    )
    .join('');
}

function obnovitOstatok() {
  const sumEl = $('mk-o-summa');
  const godEl = $('mk-o-god');
  const otv = $('mk-o-otvet');
  if (!sumEl || !godEl || !otv) return;

  const startKop = parseRub(sumEl.value, { allowZero: false });
  if (startKop === null) {
    otv.innerHTML = '<p>Впишите начальную сумму сертификата в рублях, например 630 380,78.</p>';
    return;
  }

  const parsedTraty = [];
  for (const t of tratyList) {
    const k = parseRub(t.summa, { allowZero: true });
    if (k === null) {
      otv.innerHTML = '<p>Проверьте сумму траты: пишите только цифры и запятую для копеек.</p>';
      return;
    }
    if (k > 0) parsedTraty.push({ god: Number(t.god), mesyac: Number(t.mesyac), summaKop: k });
  }

  const res = ostatok({
    startKop,
    startGod: Number(godEl.value),
    traty: parsedTraty,
    konecGod: TEKUSHIY_GOD,
  });

  if (!res.ok) {
    otv.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }

  const nalTxt = res.mozhnoNalichnymi
    ? 'Остаток не превышает 10\u00a0000\u00a0руб. – его можно получить одной выплатой на банковский счёт.'
    : res.ostatokKop === 0
      ? 'Средства полностью израсходованы.'
      : 'Остаток больше 10\u00a0000\u00a0руб. – его можно тратить только на разрешённые законом цели.';

  const bezRub = (x) => x.replace(/\s*руб\.$/, '');
  const rows = res.shagi
    .map(
      (s) => `<tr>
  <td>${esc(s.data)}</td>
  <td>${esc(s.opisanie)}</td>
  <td>${bezRub(s.tip === 'start' ? formatRub(s.izmenenieKop) : `${s.izmenenieKop >= 0 ? '+' : ''}${formatRub(s.izmenenieKop)}`)}</td>
  <td><b>${bezRub(formatRub(s.ostatokKop))}</b></td>
</tr>`
    )
    .join('');

  otv.innerHTML = `<div class="sk-itogo"><b>≈ ${formatRub(res.ostatokKop)}</b></div>
<p class="mk-karta-otv">${esc(nalTxt)}</p>
<div class="mk-tab-wrap"><table class="mk-tab">
  <thead><tr><th>Дата</th><th>Шаг</th><th>Сумма,<br>руб.</th><th>Остаток,<br>руб.</th></tr></thead>
  <tbody>${rows}</tbody>
</table></div>
<p class="mk-hint">${esc(SOOBSHENIE_2027)} Точный остаток всегда указан в выписке СФР на «Госуслугах».</p>`;
}

/* ---------- Помощник 3: Ипотека с капиталом ---------- */
function srokSlovom(mes) {
  const let_ = Math.floor(mes / 12);
  const ost = mes % 12;
  const parts = [];
  if (let_ > 0) parts.push(`${let_}\u00a0${sklonenie(let_, 'год', 'года', 'лет')}`);
  if (ost > 0 || !let_) parts.push(`${ost}\u00a0${sklonenie(ost, 'месяц', 'месяца', 'месяцев')}`);
  return parts.join(' ');
}

function obnovitIpoteku() {
  const dolgEl = $('mk-i-dolg');
  const stavkaEl = $('mk-i-stavka');
  const srokEl = $('mk-i-srok');
  const kapEl = $('mk-i-kapital');
  const rezhimEl = $('mk-i-rezhim');
  const otv = $('mk-i-otvet');
  if (!dolgEl || !stavkaEl || !srokEl || !kapEl || !rezhimEl || !otv) return;

  const dolgKop = parseRub(dolgEl.value, { allowZero: false, maxRub: 500000000 });
  const stavka = parseChislo(stavkaEl.value);
  const srokMes = parseChislo(srokEl.value);
  const kapitalKop = parseRub(kapEl.value, { allowZero: true, maxRub: 50000000 });

  if (dolgKop === null) {
    otv.innerHTML = '<p>Впишите остаток долга по ипотеке в рублях, больше нуля.</p>';
    return;
  }
  if (stavka === null || stavka < 0 || stavka > 100) {
    otv.innerHTML = '<p>Впишите годовую ставку от 0 до 100 %.</p>';
    return;
  }
  if (srokMes === null || srokMes < 1 || srokMes > 600) {
    otv.innerHTML = '<p>Впишите оставшийся срок от 1 до 600 месяцев.</p>';
    return;
  }
  if (kapitalKop === null) {
    otv.innerHTML = '<p>Впишите сумму материнского капитала в рублях.</p>';
    return;
  }

  const res = ipoteka({
    dolgKop,
    stavka,
    srokMes: Math.round(srokMes),
    kapitalKop,
    rezhim: rezhimEl.value,
  });

  if (!res.ok) {
    otv.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }

  if (res.zakryto) {
    otv.innerHTML = `<div class="sk-itogo"><b>Ипотека закрывается полностью</b></div>
<p class="mk-karta-otv">Экономия на процентах ≈ ${formatRub(res.ekonomiyaKop)} Неизрасходованный остаток капитала = ${formatRub(res.ostatokKapitalaKop)}</p>`;
    return;
  }

  if (res.rezhim === 'srok') {
    otv.innerHTML = `<div class="sk-itogo"><b>Новый срок ≈ ${esc(srokSlovom(res.novyySrokMes))}</b></div>
<p class="mk-karta-otv">Срок сократится на ${esc(srokSlovom(res.sokrashchenieMes))}. Платёж останется ≈ ${formatRub(res.staryyPlatezhKop)}</p>
<p class="mk-karta-otv">Новый долг = ${formatRub(res.novyyDolgKop)} Экономия на процентах ≈ ${formatRub(res.ekonomiyaKop)}</p>
<p class="mk-hint">Расчёт по обычной формуле аннуитетного платежа, без страховок и разовых комиссий.</p>`;
  } else {
    otv.innerHTML = `<div class="sk-itogo"><b>Новый платёж ≈ ${formatRub(res.novyyPlatezhKop)}</b></div>
<p class="mk-karta-otv">Было ≈ ${formatRub(res.staryyPlatezhKop)} Снижение ≈ ${formatRub(res.snizheniePlatezhaKop)} в месяц.</p>
<p class="mk-karta-otv">Новый долг = ${formatRub(res.novyyDolgKop)} Экономия на процентах ≈ ${formatRub(res.ekonomiyaKop)}</p>
<p class="mk-hint">Расчёт по обычной формуле аннуитетного платежа, без страховок и разовых комиссий.</p>`;
  }
}

/* ---------- Помощник 4: На что можно (30 случаев) ---------- */
function obnovitSluchai() {
  const stEl = $('mk-s-status');
  const grEl = $('mk-s-gruppa');
  const pEl = $('mk-s-poisk');
  const spisok = $('mk-s-spisok');
  const schet = $('mk-s-schet');
  if (!stEl || !grEl || !spisok || !schet) return;

  const list = filtrSluchaev({
    status: stEl.value,
    gruppa: grEl.value,
    poisk: pEl ? pEl.value : '',
  });

  schet.textContent = `Показано случаев: ${list.length} из ${SLUCHAI_30.length}.`;
  if (!list.length) {
    spisok.innerHTML = '<li class="mk-sluchay">По этому фильтру ничего не нашлось. Попробуйте сбросить поиск.</li>';
    return;
  }

  spisok.innerHTML = list
    .map(
      (item) => `<li class="mk-sluchay">
  <div class="mk-sluchay-zag"><span>${esc(item.nazv)}</span>${statusBadge(item.status)}</div>
  <p class="mk-sluchay-meta">${esc(item.gruppa)} · ${esc(item.srok)} · ${esc(item.statya)}</p>
  <p>${esc(item.poyasn)}</p>
</li>`
    )
    .join('');
}

/* ---------- Проверьте себя (10 вопросов) ---------- */
let quizIdx = 0;
let quizVerno = 0;
let quizAnswered = false;

function narisovatQuiz() {
  const box = $('mk-quiz');
  if (!box) return;
  if (quizIdx >= VOPROSY_BANK.length) {
    box.innerHTML = `<p class="sk-schet">Готово: верных ответов ${quizVerno} из ${VOPROSY_BANK.length}</p>
<p class="sostav-knopki"><button type="button" class="btn primary" id="mk-q-zanovo">Пройти ещё раз</button></p>`;
    $('mk-q-zanovo')?.addEventListener('click', () => {
      schitaem('matkap');
      quizIdx = 0;
      quizVerno = 0;
      quizAnswered = false;
      narisovatQuiz();
    });
    return;
  }

  const item = VOPROSY_BANK[quizIdx];
  quizAnswered = false;
  box.innerHTML = `<p class="sk-schet">Вопрос ${quizIdx + 1} из ${VOPROSY_BANK.length}</p>
<p class="mr-fraza">${esc(item.q)}</p>
<div class="mk-quiz-v">${item.v.map((t, i) => `<button type="button" class="btn" data-qv="${i}">${esc(t)}</button>`).join('')}</div>
<p id="mk-q-itog" class="sk-itog" role="status"></p>
<div id="mk-q-razbor" class="sk-razbor" hidden></div>
<p class="sostav-knopki"><button type="button" class="btn primary" id="mk-q-dalshe" hidden>${quizIdx + 1 < VOPROSY_BANK.length ? 'Следующий вопрос' : 'Показать итог'}</button></p>`;

  box.querySelectorAll('[data-qv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (quizAnswered) return;
      schitaem('matkap');
      quizAnswered = true;
      const pick = Number(btn.dataset.qv);
      const ok = pick === item.ok;
      if (ok) quizVerno++;
      const itog = $('mk-q-itog');
      const razbor = $('mk-q-razbor');
      const dalshe = $('mk-q-dalshe');
      if (itog) {
        itog.textContent = ok ? 'Верно.' : `Неверно. Правильный ответ: ${item.v[item.ok]}`;
        itog.className = `sk-itog ${ok ? 'da' : 'net'}`;
      }
      if (razbor) {
        razbor.textContent = item.h;
        razbor.hidden = false;
      }
      if (dalshe) dalshe.hidden = false;
    });
  });

  $('mk-q-dalshe')?.addEventListener('click', () => {
    quizIdx++;
    narisovatQuiz();
  });
}

/* ---------- Запуск ---------- */
const root = $('matkap');
if (root) {
  // Помощник 1
  for (const id of ['mk-p-god', 'mk-p-nomer', 'mk-p-poluchali']) {
    $(id)?.addEventListener('input', () => { schitaem('matkap'); obnovitPolozheno(); });
    $(id)?.addEventListener('change', () => { schitaem('matkap'); obnovitPolozheno(); });
  }
  obnovitPolozheno();

  // Помощник 2
  const addBtn = $('mk-o-dobavit');
  const tratyBox = $('mk-o-traty');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      schitaem('matkap');
      tratyList.push({ id: nextTrataId++, god: 2025, mesyac: 6, summa: '100000' });
      narisovatTraty();
      obnovitOstatok();
    });
  }
  if (tratyBox) {
    const syncTraty = (e) => {
      const row = e.target.closest('.mk-trata-ryad');
      if (!row) return;
      const id = Number(row.dataset.id);
      const item = tratyList.find((x) => x.id === id);
      const pole = e.target.dataset.pole;
      if (item && pole) {
        item[pole] = e.target.value;
        schitaem('matkap');
        obnovitOstatok();
      }
    };
    tratyBox.addEventListener('input', syncTraty);
    tratyBox.addEventListener('change', syncTraty);
    tratyBox.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-udalit]');
      if (!btn) return;
      schitaem('matkap');
      const id = Number(btn.dataset.udalit);
      tratyList = tratyList.filter((x) => x.id !== id);
      narisovatTraty();
      obnovitOstatok();
    });
  }
  for (const id of ['mk-o-summa', 'mk-o-god']) {
    $(id)?.addEventListener('input', () => { schitaem('matkap'); obnovitOstatok(); });
    $(id)?.addEventListener('change', () => { schitaem('matkap'); obnovitOstatok(); });
  }
  narisovatTraty();
  obnovitOstatok();

  // Помощник 3
  for (const id of ['mk-i-dolg', 'mk-i-stavka', 'mk-i-srok', 'mk-i-kapital', 'mk-i-rezhim']) {
    $(id)?.addEventListener('input', () => { schitaem('matkap'); obnovitIpoteku(); });
    $(id)?.addEventListener('change', () => { schitaem('matkap'); obnovitIpoteku(); });
  }
  obnovitIpoteku();

  // Помощник 4
  for (const id of ['mk-s-status', 'mk-s-gruppa', 'mk-s-poisk']) {
    $(id)?.addEventListener('input', () => { schitaem('matkap'); obnovitSluchai(); });
    $(id)?.addEventListener('change', () => { schitaem('matkap'); obnovitSluchai(); });
  }
  obnovitSluchai();

  // Проверка себя
  narisovatQuiz();

  // Начальная подсказка по суммам на 2026 год доступна через импорт
  void SUMMA_2026;
  gotovo('matkap');
}
