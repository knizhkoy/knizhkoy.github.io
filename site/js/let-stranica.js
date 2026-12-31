// Страница «Сколько лет»: калькулятор возраста, несколько человек, обратный расчёт, таблица текущего года, тренажёр.
import {
  esc, formatDatu, formatKratko, obratnyy, razobratDatu, segodnya,
  sklonitDen, sklonitGod, sklonitMesyac, sklonitNedelya, tablicaVozrasta,
  vozrast, vozrastSpisok,
} from './engine/let.js';
import { VOPROSY_TRENAZHERA } from './engine/let-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const fmtNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function opisatVozrast(r) {
  if (r.oshibka) return `<p class="hint">${esc(r.oshibka)}</p>`;
  if (r.tolkoGod) {
    const e2 = r.eshcheNeByl === null
      ? 'ребёнок ещё не родился'
      : `<b>${sklonitGod(r.eshcheNeByl)}</b>`;
    return `<p class="sk-itogo"><span>В ${r.naGod} году:</span> <b>${sklonitGod(r.uzheByl)}</b></p>`
      + `<ul class="sk-shagi">`
      + `<li>Если день рождения уже был: <b>${sklonitGod(r.uzheByl)}</b>.</li>`
      + `<li>Если день рождения ещё не был: ${e2}.</li>`
      + `</ul>`
      + `<p class="hint">Укажите день и месяц, чтобы узнать точный возраст в месяцах и днях.</p>`;
  }

  const chasti = [sklonitGod(r.let)];
  if (r.mes) chasti.push(sklonitMesyac(r.mes));
  if (r.dney) chasti.push(sklonitDen(r.dney));
  const full = chasti.join(', ');

  const drText = r.segodnyaDR
    ? `Сегодня день рождения! Исполняется <b>${sklonitGod(r.let)}</b>. Следующий: ${formatDatu(r.sledDR.data)} (${r.sledDR.denNedeli}), через ${sklonitDen(r.sledDR.cherezDney)}.`
    : `Следующий день рождения: <b>${formatDatu(r.sledDR.data)}</b> (${r.sledDR.denNedeli}) – исполнится ${sklonitGod(r.sledDR.ispolnitsya)}, осталось ${sklonitDen(r.sledDR.cherezDney)}.`;

  const d10 = r.desyatTysyach;
  const d10Text = d10.segodnya
    ? `Ровно сегодня исполняется <b>10&nbsp;000 дней</b> (${d10.denNedeli}).`
    : d10.uzheBylo
      ? `10&nbsp;000 дней исполнилось <b>${formatDatu(d10.data)}</b> (${d10.denNedeli}), ${fmtNum(d10.cherezDney)}\u00a0дн. назад.`
      : `10&nbsp;000 дней исполнится <b>${formatDatu(d10.data)}</b> (${d10.denNedeli}), через ${sklonitDen(fmtNum(d10.cherezDney))}.`;

  const p29 = r.eto29Fev
    ? `<p class="hint">Дата рождения – 29 февраля. В невисокосный год использовано правило: <b>${r.pravilo29 === 'feb28' ? '28 февраля' : '1 марта'}</b>. Поменять его можно в списке выше.</p>`
    : '';

  return `<p class="sk-itogo"><b>${esc(full)}</b></p>`
    + `<ul class="sk-shagi">`
    + `<li>${drText}</li>`
    + `<li>Всего прожито: <b>${sklonitDen(fmtNum(r.vsegoDney))}</b> (${sklonitNedelya(fmtNum(r.vsegoNedel))}${r.ostatokDney ? ` и ${sklonitDen(r.ostatokDney)}` : ''}; полных месяцев – ${fmtNum(r.vsegoMesyacev)}).</li>`
    + `<li>${d10Text}</li>`
    + `</ul>${p29}`;
}

function schitatOsnovnoy() {
  const drRaw = $('lt-dr').value;
  const naRaw = $('lt-na').value;
  const pravilo = $('lt-p29').value;
  const dr = razobratDatu(drRaw, true);
  const out = $('lt-otvet');
  if (dr.oshibka) { out.innerHTML = `<p class="hint">${esc(dr.oshibka)}</p>`; return; }
  const na = naRaw.trim() ? razobratDatu(naRaw, false) : segodnya();
  if (na.oshibka) { out.innerHTML = `<p class="hint">Дата расчёта: ${esc(na.oshibka)}</p>`; return; }
  out.innerHTML = opisatVozrast(vozrast(dr, na, pravilo));
}

// ---------- Второй помощник: до 8 человек ----------
const START_LYUDI = [
  ['Игорь', '12.04.1986'],
  ['Лена', '28.09.1989'],
  ['Миша', '05.03.2016'],
];

function dobavitStroku(imya = '', data = '') {
  const list = $('lt-lyudi');
  if (list.children.length >= 8) return;
  const div = document.createElement('div');
  div.className = 'lt-row';
  div.innerHTML = `<input type="text" class="lt-imya" placeholder="Имя" maxlength="24" value="${esc(imya)}" aria-label="Имя">`
    + `<input type="text" class="lt-data" placeholder="ДД.ММ.ГГГГ или год" maxlength="12" value="${esc(data)}" aria-label="Дата рождения">`
    + `<button type="button" class="btn lt-del" aria-label="Убрать строку">×</button>`;
  list.append(div);
  obnovitKnopkuDobavit();
}

function obnovitKnopkuDobavit() {
  const btn = $('lt-add');
  if (btn) btn.disabled = $('lt-lyudi').children.length >= 8;
}

function schitatSpisok() {
  const naRaw = $('lt-na2').value;
  const na = naRaw.trim() ? razobratDatu(naRaw, false) : segodnya();
  const out = $('lt-otvet2');
  if (na.oshibka) { out.innerHTML = `<p class="hint">Дата расчёта: ${esc(na.oshibka)}</p>`; return; }
  const zapisi = [...$('lt-lyudi').querySelectorAll('.lt-row')].map((row) => ({
    imya: row.querySelector('.lt-imya').value,
    data: row.querySelector('.lt-data').value,
  })).filter((z) => z.imya.trim() || z.data.trim());

  if (!zapisi.length) {
    out.innerHTML = '<p class="hint">Впишите хотя бы одну дату рождения.</p>';
    return;
  }

  const { rows, raznica } = vozrastSpisok(zapisi, na, $('lt-p29').value);
  const trs = rows.map((x) => {
    if (x.oshibka) return `<tr><td>${esc(x.imya)}</td><td>${esc(x.oshibka)}</td></tr>`;
    const v = x.vozrast;
    const t = v.tolkoGod
      ? `${sklonitGod(v.uzheByl)} (если ДР был) или ${v.eshcheNeByl === null ? 'ещё не родился' : sklonitGod(v.eshcheNeByl)}`
      : [sklonitGod(v.let), v.mes ? sklonitMesyac(v.mes) : '', v.dney ? sklonitDen(v.dney) : ''].filter(Boolean).join(', ');
    return `<tr><td>${esc(x.imya)}</td><td>${esc(t)}</td></tr>`;
  }).join('');

  let razText = '';
  if (raznica) {
    const ch = [sklonitGod(raznica.let), raznica.mes ? sklonitMesyac(raznica.mes) : '', raznica.dney ? sklonitDen(raznica.dney) : ''].filter(Boolean).join(', ');
    razText = `<p class="hint">Старше всех – <b>${esc(raznica.starshiyImya)}</b>, младше всех – <b>${esc(raznica.mladshiyImya)}</b>. Разница: <b>${esc(ch)}</b> (${sklonitDen(fmtNum(raznica.vsegoDney))}).</p>`;
  }

  out.innerHTML = `<table class="sheets lt-tab-mini"><thead><tr><th>Имя</th><th>Возраст</th></tr></thead><tbody>${trs}</tbody></table>${razText}`;
}

// ---------- Третий помощник: обратный ----------
function schitatObratnyy() {
  const letVal = $('lt-let').value.trim();
  const naRaw = $('lt-na3').value;
  const out = $('lt-otvet3');
  if (!/^\d+$/.test(letVal)) {
    out.innerHTML = '<p class="hint">Введите целое число полных лет от 0 до 150.</p>';
    return;
  }
  const na = naRaw.trim() ? razobratDatu(naRaw, false) : segodnya();
  if (na.oshibka) { out.innerHTML = `<p class="hint">Дата: ${esc(na.oshibka)}</p>`; return; }
  const r = obratnyy(Number(letVal), na);
  if (r.oshibka) { out.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`; return; }
  out.innerHTML = `<p class="sk-itogo"><span>Год рождения:</span> <b>${r.godNeByl}</b> или <b>${r.godByl}</b></p>`
    + `<ul class="sk-shagi">`
    + `<li>Если день рождения в ${r.naGod} году уже был: <b>${r.godByl} год</b>.</li>`
    + `<li>Если день рождения в ${r.naGod} году ещё не был: <b>${r.godNeByl} год</b>.</li>`
    + `</ul>`;
}

// ---------- Динамическая таблица на текущий год ----------
function risovatTablicuTekuschegoGoda() {
  const el = $('lt-tab-tek');
  if (!el) return;
  const tekGod = segodnya().god;
  const zag = $('lt-tab-tek-god');
  if (zag) zag.textContent = String(tekGod);
  const pary = tablicaVozrasta(tekGod, 1940, tekGod);
  // 2 узкие колонки для телефона (пополам)
  const polovina = Math.ceil(pary.length / 2);
  let rows = '';
  for (let i = 0; i < polovina; i++) {
    const a = pary[i];
    const b = pary[i + polovina];
    rows += `<tr><td>${a[0]}</td><td>${a[1]}</td><td>${b ? b[0] : ''}</td><td>${b ? b[1] : ''}</td></tr>`;
  }
  el.innerHTML = `<table class="sheets lt-tab-gody"><thead><tr><th>Год</th><th>Лет</th><th>Год</th><th>Лет</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function init() {
  const seg = formatKratko(segodnya());
  if (!$('lt-na').value) $('lt-na').value = seg;
  if (!$('lt-na2').value) $('lt-na2').value = seg;
  if (!$('lt-na3').value) $('lt-na3').value = seg;

  for (const id of ['lt-dr', 'lt-na', 'lt-p29']) {
    $(id).addEventListener('input', () => { schitaem('let'); schitatOsnovnoy(); schitatSpisok(); });
    $(id).addEventListener('change', () => { schitaem('let'); schitatOsnovnoy(); schitatSpisok(); });
  }
  $('lt-na2').addEventListener('input', () => { schitaem('let'); schitatSpisok(); });

  for (const [imya, data] of START_LYUDI) dobavitStroku(imya, data);
  $('lt-add').addEventListener('click', () => { schitaem('let'); dobavitStroku('', ''); schitatSpisok(); });
  $('lt-lyudi').addEventListener('input', () => { schitaem('let'); schitatSpisok(); });
  $('lt-lyudi').addEventListener('click', (e) => {
    const btn = e.target.closest('.lt-del');
    if (!btn) return;
    btn.closest('.lt-row').remove();
    obnovitKnopkuDobavit();
    schitaem('let');
    schitatSpisok();
  });

  for (const id of ['lt-let', 'lt-na3']) {
    $(id).addEventListener('input', () => { schitaem('let'); schitatObratnyy(); });
  }

  // Тренажёр (не меньше 60 уникальных вопросов, без процентов)
  const tr = trenazher({
    vzyat: () => shuffle(VOPROSY_TRENAZHERA).slice(0, Number($('tr-skolko').value || 8)),
    shag: ({ q, k }) => (k ? null : {
      pole: `<p class="lt-usl">${esc(q.q)}</p>`,
      vopros: 'Выберите верный ответ:',
      v: shuffle(q.v.map((t, i) => ({ t: esc(t), verno: i === 0, h: q.h }))),
    }),
    karta: (q) => `<p><b>Ответ:</b> ${esc(q.v[0])}</p><p class="hint">${esc(q.r)}</p>`,
    imya: (q) => `${esc(q.q)} Ответ: ${esc(q.v[0])}`,
    nachali: () => schitaem('let'),
  });
  $('tr-skolko').addEventListener('change', () => tr());

  schitatOsnovnoy();
  schitatSpisok();
  schitatObratnyy();
  risovatTablicuTekuschegoGoda();
  gotovo('let');
}

if (typeof document !== 'undefined' && $('let')) {
  init();
}
