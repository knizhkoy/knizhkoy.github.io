// Страница «Калькулятор времени»: 5 помощников, тренажёр и PDF-лист табеля.
import {
  slozhitSpisok,
  proshloMezhdu,
  sdvigVremeni,
  poschitatTabel,
  perevestiChasy,
  formatCHMS,
} from './engine/vremya.js';
import { TRENAZHER_VOPROSY, TIPY_TRENAZHERA } from './engine/vremya-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

let igrali = false;
const nachali = () => { if (!igrali) { igrali = true; schitaem('vremya'); } };

/* ---------- 1. Сложить и вычесть (до 20 строк) ---------- */
function initSlozhenie() {
  const wrap = $('vr-stroki');
  const otv = $('vr-sl-otvet');
  const btnAdd = $('vr-sl-add');
  const btnClear = $('vr-sl-clear');
  if (!wrap || !otv) return;

  const nachalnye = [
    ['+', '2:45'],
    ['+', '1 ч 35 мин'],
    ['−', '20 мин'],
  ];

  const strokaHtml = (i, znak = '+', val = '') => `
    <div class="vr-row" data-idx="${i}">
      <select class="vr-znak" id="vr-z-${i}" aria-label="Знак строки ${i + 1}">
        <option value="+"${znak === '+' ? ' selected' : ''}>+</option>
        <option value="−"${znak !== '+' ? ' selected' : ''}>−</option>
      </select>
      <input class="vr-val" id="vr-v-${i}" type="text" value="${esc(val)}" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="2:45, 90 мин, 1:20:30" aria-label="Время строки ${i + 1}">
      <button type="button" class="btn vr-del" data-del="${i}" aria-label="Удалить строку ${i + 1}" title="Удалить строку">×</button>
    </div>`;

  const renderRows = (data) => {
    wrap.innerHTML = data.map(([z, v], i) => strokaHtml(i, z, v)).join('');
    btnAdd.disabled = data.length >= 20;
    pereschitat();
  };

  const getRows = () => [...wrap.querySelectorAll('.vr-row')].map((row) => ({
    znak: row.querySelector('.vr-znak').value,
    tekst: row.querySelector('.vr-val').value,
  }));

  const pereschitat = () => {
    const r = slozhitSpisok(getRows());
    if (!r.ok) {
      otv.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
      return;
    }
    const shagi = r.razbor.map((s) => `${s.nomer === 1 && s.znak === '+' ? '' : `${s.znak} `}${esc(s.chms)}`).join(' ');
    otv.innerHTML = `
      <p class="sk-itogo"><span>Ответ:</span> <b>${esc(r.chms)}</b> <span>(${esc(r.dvoet)})</span></p>
      <p class="sk-stroka">Только в минутах: ${r.minuty.znak === '=' ? '' : '≈ '}<b>${esc(r.minuty.stroka)}</b> · В секундах: <b>${esc(r.sekundy)}</b> · Десятичными часами: ${r.desyat.znak === '=' ? '' : '≈ '}<b>${esc(r.desyat.stroka)} ч</b></p>
      <p class="hint">Выражение: ${shagi}.</p>
      ${r.otricatelno ? '<p class="hint">Знак «−» означает, что вычли больше, чем было.</p>' : ''}`;
  };

  wrap.addEventListener('input', () => { nachali(); pereschitat(); });
  wrap.addEventListener('change', () => { nachali(); pereschitat(); });
  wrap.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (!del) return;
    nachali();
    const cur = getRows();
    if (cur.length <= 1) {
      renderRows([['+', '']]);
      return;
    }
    cur.splice(Number(del.dataset.del), 1);
    renderRows(cur.map((x) => [x.znak, x.tekst]));
  });

  btnAdd.addEventListener('click', () => {
    nachali();
    const cur = getRows();
    if (cur.length >= 20) return;
    cur.push({ znak: '+', tekst: '' });
    renderRows(cur.map((x) => [x.znak, x.tekst]));
    wrap.querySelector('.vr-row:last-child .vr-val')?.focus();
  });

  btnClear.addEventListener('click', () => {
    nachali();
    renderRows([['+', ''], ['+', '']]);
  });

  renderRows(nachalnye);
}

/* ---------- 2. Сколько прошло от … до … ---------- */
function initMezhdu() {
  const fOt = $('vr-m-ot');
  const fDo = $('vr-m-do');
  const fDOt = $('vr-m-dat-ot');
  const fDDo = $('vr-m-dat-do');
  const otv = $('vr-m-otvet');
  if (!fOt || !fDo || !otv) return;

  const pereschitat = () => {
    const r = proshloMezhdu(fOt.value, fDo.value, fDOt.value, fDDo.value);
    if (!r.ok) {
      otv.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
      return;
    }
    otv.innerHTML = `
      <p class="sk-itogo"><span>Прошло:</span> <b>${esc(r.chms)}</b> <span>(${esc(r.dvoet)})</span></p>
      <p class="sk-stroka">В минутах: ${r.minuty.znak === '=' ? '' : '≈ '}<b>${esc(r.minuty.stroka)}</b> · В секундах: <b>${esc(r.sekundy)}</b> · Десятичными часами: ${r.desyat.znak === '=' ? '' : '≈ '}<b>${esc(r.desyat.stroka)} ч</b></p>
      ${r.cherezPolnoch ? '<p class="hint">Промежуток переходит через полночь (00:00).</p>' : ''}
      ${r.otricatelno ? '<p class="hint">Конец раньше начала: проверьте даты и время.</p>' : ''}`;
  };

  for (const el of [fOt, fDo, fDOt, fDDo]) {
    el.addEventListener('input', () => { nachali(); pereschitat(); });
    el.addEventListener('change', () => { nachali(); pereschitat(); });
  }
  pereschitat();
}

/* ---------- 3. Который будет час / был раньше ---------- */
function initSdvig() {
  const fNach = $('vr-s-nach');
  const fZnak = $('vr-s-znak');
  const fLen = $('vr-s-len');
  const otv = $('vr-s-otvet');
  if (!fNach || !fZnak || !fLen || !otv) return;

  const pereschitat = () => {
    const r = sdvigVremeni(fNach.value, fLen.value, fZnak.value);
    if (!r.ok) {
      otv.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
      return;
    }
    const slovo = fZnak.value === '+' ? 'Будет:' : 'Было:';
    otv.innerHTML = `
      <p class="sk-itogo"><span>${slovo}</span> <b>${esc(r.vremya)}</b> <span>(${esc(r.podpisDney)})</span></p>
      <p class="hint">Сдвиг: ${fZnak.value === '+' ? '+' : '−'}${esc(r.sdvigTekst)}. Без перевода часов и смены часовых поясов.</p>`;
  };

  for (const el of [fNach, fZnak, fLen]) {
    el.addEventListener('input', () => { nachali(); pereschitat(); });
    el.addEventListener('change', () => { nachali(); pereschitat(); });
  }
  pereschitat();
}

/* ---------- 4. Табель рабочего времени + PDF ---------- */
function initTabel() {
  const selDni = $('vr-tab-dni');
  const fStavka = $('vr-stavka');
  const body = $('vr-tab-body');
  const otv = $('vr-tab-otvet');
  const btnPdf = $('vr-tab-pdf');
  const note = $('vr-tab-note');
  if (!selDni || !body || !otv) return;

  const primer7 = [
    ['09:00', '18:00', '60'],
    ['09:00', '17:30', '45'],
    ['08:30', '17:00', '30'],
    ['09:15', '18:15', '60'],
    ['09:00', '16:30', '30'],
    ['', '', ''],
    ['', '', ''],
  ];

  let tekushiy = null;

  const strokiDan = (n, kopiya = []) => Array.from({ length: n }, (_, i) => {
    const k = kopiya[i] ?? (n === 7 ? primer7[i] : ['', '', '']);
    return { den: i + 1, prihod: k[0] ?? '', uhod: k[1] ?? '', obed: k[2] ?? '' };
  });

  const getRows = () => [...body.querySelectorAll('tr')].map((tr, i) => ({
    den: i + 1,
    prihod: tr.querySelector('.vr-tp').value,
    uhod: tr.querySelector('.vr-tu').value,
    obed: tr.querySelector('.vr-to').value,
  }));

  const renderTable = (n, kopiya = []) => {
    const rows = strokiDan(n, kopiya);
    body.innerHTML = rows.map((r) => `
      <tr>
        <td class="vr-td-d">${r.den}</td>
        <td><input class="vr-tp" type="text" value="${esc(r.prihod)}" maxlength="10" placeholder="09:00" aria-label="День ${r.den}, приход"></td>
        <td><input class="vr-tu" type="text" value="${esc(r.uhod)}" maxlength="10" placeholder="18:00" aria-label="День ${r.den}, уход"></td>
        <td><input class="vr-to" type="text" value="${esc(r.obed)}" maxlength="10" placeholder="60" aria-label="День ${r.den}, обед, мин"></td>
        <td class="vr-td-itog" data-out="${r.den}">–</td>
      </tr>`).join('');
    pereschitat();
  };

  const pereschitat = () => {
    const r = poschitatTabel(getRows(), fStavka.value);
    tekushiy = r.ok ? r : null;
    if (!r.ok) {
      otv.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
      btnPdf.disabled = true;
      return;
    }
    btnPdf.disabled = false;
    for (const d of r.dni) {
      const cell = body.querySelector(`[data-out="${d.den}"]`);
      if (cell) cell.textContent = d.sek ? d.dvoet : '–';
    }
    otv.innerHTML = `
      <p class="sk-itogo"><span>Итого за ${r.dni.length} дн.:</span> <b>${esc(r.chms)}</b> <span>(${esc(r.dvoet)})</span></p>
      <p class="sk-stroka">Заполнено дней: <b>${r.zapolneno}</b> · Десятичными часами: ${r.desyat.znak === '=' ? '' : '≈ '}<b>${esc(r.desyat.stroka)} ч</b>${r.oplata !== null ? ` · К оплате: <b>${esc(r.oplata)}</b>` : ''}</p>`;
  };

  body.addEventListener('input', () => { nachali(); pereschitat(); });
  fStavka.addEventListener('input', () => { nachali(); pereschitat(); });
  selDni.addEventListener('change', () => {
    nachali();
    const cur = getRows().map((x) => [x.prihod, x.uhod, x.obed]);
    renderTable(Number(selDni.value), cur);
  });

  btnPdf.addEventListener('click', async () => {
    if (!tekushiy) return;
    nachali();
    btnPdf.disabled = true;
    note.textContent = 'Собираем лист PDF…';
    try {
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./engine/holst.js'),
        import('./save-pdf.js'),
      ]);
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const list = sobratListTabelya(tekushiy);
      const bytes = await listyPdf([list], [reg, bold], 'Табель времени');
      await savePdf(bytes, 'tabel-vremeni.pdf', btnPdf);
      note.textContent = 'Лист с расчётом готов.';
    } catch {
      note.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      btnPdf.disabled = false;
    }
  });

  renderTable(Number(selDni.value));
}

/** Простой векторный лист А4 для экспорта табеля в PDF через list-pdf.js. */
function sobratListTabelya(r) {
  const out = [];
  const line = (x1, y1, x2, y2, lw = 0.25, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const rect = (x, y, w, h, fill) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill });
  const txt = (t, x, y, size, sleva = true, zhirno = false, c = '#222') => ({ t: String(t), x, y, size, sleva, zhirno, c });

  out.push(txt('Табель рабочего времени', 105, 16, 7.2, false, true));
  const itogStr = `Итого: ${r.chms} (${r.dvoet}), десятичных часов ${r.desyat.znak === '=' ? '' : '≈ '}${r.desyat.stroka}${r.oplata ? `, оплата: ${r.oplata}` : ''}`;
  out.push(txt(itogStr, 12, 24, 4.1, true, false, '#444'));

  const x0 = 12;
  const cols = [18, 36, 36, 40, 56]; // sum = 186
  const headers = ['День', 'Приход', 'Уход', 'Обед', 'Отработано'];
  const y0 = 30;
  const rowH = r.dni.length > 10 ? 7.2 : 12;
  const headH = 8.5;

  out.push(rect(x0, y0, 186, headH, '#ffe27a'));
  let cx = x0;
  headers.forEach((h, i) => {
    out.push(txt(h, cx + cols[i] / 2, y0 + 5.6, 3.8, false, true));
    cx += cols[i];
  });

  let y = y0 + headH;
  r.dni.forEach((d, idx) => {
    if (idx % 2 === 1) out.push(rect(x0, y, 186, rowH, '#f6f3e8'));
    cx = x0;
    const vals = [d.den, d.prihod || '–', d.uhod || '–', d.sek ? d.obed : '–', d.sek ? d.chms : '–'];
    vals.forEach((v, i) => {
      out.push(txt(v, cx + cols[i] / 2, y + rowH / 2 + 1.3, r.dni.length > 10 ? 3.5 : 4.2, false, i === 4 && d.sek > 0));
      cx += cols[i];
    });
    y += rowH;
  });

  // Сетка
  cx = x0;
  for (const w of [...cols, 0]) {
    out.push(line(cx, y0, cx, y, 0.25));
    cx += w;
  }
  out.push(line(x0, y0, x0 + 186, y0, 0.45));
  out.push(line(x0, y0 + headH, x0 + 186, y0 + headH, 0.4));
  for (let i = 1; i <= r.dni.length; i++) {
    out.push(line(x0, y0 + headH + i * rowH, x0 + 186, y0 + headH + i * rowH, i === r.dni.length ? 0.45 : 0.2));
  }
  return out;
}

/* ---------- 5. Перевод часов ---------- */
function initPerevod() {
  const f = $('vr-per-vvod');
  const otv = $('vr-per-otvet');
  if (!f || !otv) return;

  const pereschitat = () => {
    const r = perevestiChasy(f.value);
    if (!r.ok) {
      otv.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
      return;
    }
    otv.innerHTML = `
      <p class="sk-itogo"><span>Это:</span> <b>${esc(r.chms)}</b> <span>(${esc(r.dvoet)})</span></p>
      <div class="vr-cards">
        <div><span>Минуты</span><b>${r.minuty.znak === '=' ? '' : '≈ '}${esc(r.minuty.stroka)}</b></div>
        <div><span>Секунды</span><b>${esc(r.sekundy)}</b></div>
        <div><span>Десятичные часы</span><b>${r.desyat.znak === '=' ? '' : '≈ '}${esc(r.desyat.stroka)} ч</b></div>
        <div><span>Сутки</span><b>${r.sutki.znak === '=' ? '' : '≈ '}${esc(r.sutki.stroka)}</b></div>
      </div>`;
  };

  f.addEventListener('input', () => { nachali(); pereschitat(); });
  pereschitat();
}

/* ---------- 6. Тренажёр (без процентов) ---------- */
function initTrenazher() {
  const box = $('vr-tr-box');
  if (!box) return;
  const selTip = $('tr-nabor');
  const selSkolko = $('tr-skolko');
  selTip.innerHTML = TIPY_TRENAZHERA.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');

  const zapusk = trenazher({
    vzyat: () => {
      const tip = selTip.value;
      const n = Number(selSkolko.value) || 5;
      const pul = tip === 'vse' ? TRENAZHER_VOPROSY : TRENAZHER_VOPROSY.filter((q) => q.tip === tip);
      return shuffle(pul).slice(0, n);
    },
    shag: ({ q, k }) => (k ? null : {
      pole: `<p class="vr-tr-usl">${esc(q.uslovie)}</p>`,
      vopros: 'Выберите верный ответ:',
      v: shuffle(q.varianty.map((v) => ({ t: esc(v.t), verno: v.verno, h: v.h }))),
    }),
    karta: (q) => `<p><b>Ответ: ${esc(q.verno)}</b></p><p>${esc(q.razbor)}</p>`,
    imya: (q) => `${esc(q.uslovie)} Ответ: <b>${esc(q.verno)}</b>`,
    nachali,
  });

  selTip.addEventListener('change', () => { nachali(); zapusk(); });
  selSkolko.addEventListener('change', () => { nachali(); zapusk(); });
}

if (typeof document !== 'undefined') {
  const root = $('vremya');
  if (root) {
    initSlozhenie();
    initMezhdu();
    initSdvig();
    initTabel();
    initPerevod();
    initTrenazher();
    gotovo('vremya');
  }
}

export { formatCHMS };
