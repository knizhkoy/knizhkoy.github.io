// Страница «Калькулятор пеней»: расчёт по ключевой ставке ЦБ РФ и по договору, дни просрочки, таблица ставок.
import {
  DATA_OBNOVLENIYA_RU,
  dneyMezhdu,
  esc,
  fmtKop,
  fmtRub,
  PRIMECHANIE_ZAKONA,
  raschetPeney,
  tablicaStavok,
  VIDY_DOLGA,
  vPechat,
} from './engine/peni.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const NAZV_VID = Object.fromEntries(VIDY_DOLGA);

let posledniyRes = null;
let platezhiSost = [];

function vidUpravlenie() {
  const vid = $('pn-vid').value;
  $('pn-blok-zhkh').hidden = vid !== 'zhkh';
  $('pn-blok-nalog').hidden = vid !== 'nalog';
  $('pn-blok-dogovor').hidden = vid !== 'dogovor';
  $('pn-pravilo-korotko').textContent = PRIMECHANIE_ZAKONA[vid] ?? '';
}

function narisovatPlatezhi() {
  const wrap = $('pn-platezhi-spisok');
  wrap.innerHTML = platezhiSost
    .map(
      (pl, i) => `
      <div class="pn-plat-row" data-idx="${i}">
        <label>Дата ${i + 1} <input type="date" class="pn-pl-data" data-i="${i}" value="${esc(pl.data)}"></label>
        <label>Сумма, ₽ <input type="text" class="pn-pl-summa" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(pl.summa)}" placeholder="5000"></label>
        <button type="button" class="btn pn-pl-del" data-i="${i}" aria-label="Убрать оплату ${i + 1}">Убрать</button>
      </div>`,
    )
    .join('');
  $('pn-pl-dob').disabled = platezhiSost.length >= 12;
  $('pn-pl-info').textContent = platezhiSost.length
    ? `Добавлено оплат: ${platezhiSost.length} из 12. Оплата уменьшает долг со следующего дня.`
    : 'Если долг гасили частями, можно добавить до 12 оплат.';
}

function schitat() {
  vidUpravlenie();
  const res = raschetPeney({
    vid: $('pn-vid').value,
    summa: $('pn-summa').value,
    s: $('pn-s').value,
    po: $('pn-po').value,
    zhkhLimit: $('pn-zhkh-limit').checked,
    nalogPoryadok: $('pn-nalog-por').value,
    dogovorProcent: $('pn-dog-proc').value,
    dogovorPredel: $('pn-dog-predel').value,
    novayaStavka: $('pn-novaya').value,
    platezhi: platezhiSost,
  });

  const out = $('pn-otvet');
  if (!res.ok) {
    posledniyRes = null;
    out.innerHTML = `<p class="pn-oshibka">${esc(res.error)}</p>`;
    $('pn-knopki-itog').hidden = true;
    return;
  }
  posledniyRes = res;
  $('pn-knopki-itog').hidden = false;

  const znak = res.itogTochno ? '=' : '≈';
  const predelTxt = res.predelSrabo
    ? `<p class="pn-warn">Сработал предел по договору: начислено не больше ${esc(fmtRub(res.predelKop))}.</p>`
    : '';
  const dataTxt = res.posleObnovleniya
    ? `<p class="pn-warn">В периоде есть дни после ${esc(DATA_OBNOVLENIYA_RU)}. Если ЦБ изменил ставку, впишите её в поле «Ставка после ${esc(DATA_OBNOVLENIYA_RU)}».</p>`
    : '';
  const okrNote =
    res.summaOkrPeriodov !== res.itogKop
      ? `<p class="hint">Сумма округлённых строк: ${esc(fmtRub(res.summaOkrPeriodov))}. Итог посчитан без промежуточного округления.</p>`
      : '';

  const karty = res.periodov
    .map(
      (p) => `
      <div class="pn-karta">
        <div class="pn-karta-h"><b>${esc(p.sData)} – ${esc(p.poData)}</b><span>${p.dney}\u00a0дн.</span></div>
        <div class="pn-karta-g">
          <div><span>Долг</span><b>${esc(fmtRub(p.dolgKop))}</b></div>
          <div><span>Ставка</span><b>${esc(p.stavkaLabel)}</b></div>
          <div><span>Доля</span><b>${esc(p.drobLabel)}</b></div>
          <div><span>Пени</span><b class="pn-accent">${p.tochno ? '=' : '≈'}\u00a0${esc(fmtRub(p.penyaKop))}</b></div>
        </div>
      </div>`,
    )
    .join('');

  const stroki = res.periodov
    .map(
      (p) => `<tr>
        <td>${esc(p.sData)} – ${esc(p.poData)}</td>
        <td>${p.dney}</td>
        <td>${esc(fmtKop(p.dolgKop))}</td>
        <td>${esc(p.stavkaLabel)}</td>
        <td>${esc(p.drobLabel)}</td>
        <td><b>${esc(fmtKop(p.penyaKop))}</b></td>
      </tr>`,
    )
    .join('');

  out.innerHTML = `
    <p class="sk-itogo"><span>Пени ${znak}</span> <b id="pn-itog-summa">${esc(fmtRub(res.itogKop))}</b></p>
    <p class="pn-svodka">Период: ${esc(res.sData)} – ${esc(res.poData)} (${res.dneyVsego}\u00a0дн.). Остаток долга: <b>${esc(fmtRub(res.dolgOstatokKop))}</b>. Вместе с пенями: <b>${esc(fmtRub(res.vsegoOplataKop))}</b>.</p>
    ${predelTxt}${dataTxt}
    <div class="pn-karty">${karty}</div>
    <div class="sk-shirokaya pn-tab-desk" tabindex="0" role="region" aria-label="Расчёт пеней по периодам">
      <table class="sheets pn-tab">
        <thead><tr><th>Период</th><th>Дн.</th><th>Долг, ₽</th><th>Ставка</th><th>Доля</th><th>Пени, ₽</th></tr></thead>
        <tbody>${stroki}</tbody>
      </table>
    </div>
    ${okrNote}
    <p class="hint">Ставка ЦБ обновлена ${esc(DATA_OBNOVLENIYA_RU)}. Расчёт примерный: точный делает тот, кто начислил, или суд.</p>
  `;
}

function kopirovatTablicu() {
  if (!posledniyRes) return;
  const r = posledniyRes;
  const head = ['Период', 'Дней', 'Долг, руб.', 'Ставка', 'Доля', 'Пени, руб.'].join('\t');
  const lines = r.periodov.map((p) =>
    [`${p.sData} – ${p.poData}`, p.dney, fmtKop(p.dolgKop), p.stavkaLabel, p.drobLabel, fmtKop(p.penyaKop)].join('\t'),
  );
  const foot = `Итого пени (${NAZV_VID[r.vid]}): ${fmtKop(r.itogKop)} руб.`;
  const text = [head, ...lines, foot].join('\n');
  const status = $('pn-kop-status');
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(
      () => { status.textContent = 'Таблица скопирована.'; },
      () => { status.textContent = 'Не удалось скопировать. Выделите таблицу вручную.'; },
    );
  } else {
    status.textContent = 'Не удалось скопировать. Выделите таблицу вручную.';
  }
}

async function skachatPdf() {
  if (!posledniyRes) return;
  const btn = $('pn-pdf');
  const status = $('pn-kop-status');
  btn.disabled = true;
  status.textContent = 'Готовим PDF…';
  try {
    const [{ listyPdf }, { savePdf }] = await Promise.all([
      import('./engine/list-pdf.js'),
      import('./save-pdf.js'),
    ]);
    const shrifty = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const bytes = await listyPdf(vPechat(posledniyRes), shrifty, 'Расчёт пеней');
    savePdf(bytes, `raschet-peney-${posledniyRes.sData}-${posledniyRes.poData}.pdf`, btn);
    status.textContent = 'PDF готов.';
  } catch (e) {
    status.textContent = 'Не удалось собрать PDF в этом браузере.';
  } finally {
    btn.disabled = false;
  }
}

function schitatDni() {
  const r = dneyMezhdu($('pn-d-s').value, $('pn-d-po').value, $('pn-d-vkl').checked);
  const out = $('pn-d-otvet');
  if (!r.ok) {
    out.innerHTML = `<p class="pn-oshibka">${esc(r.error)}</p>`;
    return;
  }
  const vis = r.visokosnyh ? ` В период входит 29 февраля (${r.visokosnyh} раз).` : '';
  out.innerHTML = `<p class="sk-itogo"><span>Дней просрочки</span> <b id="pn-d-itog">${r.dney}</b></p><p>${esc(r.opisanie)}${vis}</p>`;
}

function pokazatStavki() {
  const t = tablicaStavok($('pn-st-god').value, $('pn-st-poisk').value);
  const pOut = $('pn-st-naideno');
  if (t.naidena) {
    pOut.textContent = t.naidena.ok
      ? `На ${t.naidena.dataRu} действует ставка ${t.naidena.stavka}` +
        (t.naidena.posleObnovleniya ? ` (последняя проверенная на ${DATA_OBNOVLENIYA_RU}).` : '.')
      : t.naidena.error;
  } else {
    pOut.textContent = `В таблице данные с 2015 года по ${DATA_OBNOVLENIYA_RU}.`;
  }
  const rowsHtml = t.rows
    .map(
      (r) => `<tr><td>${esc(r.sRu)} – ${esc(r.poRu)}</td><td><b>${esc(r.stavka)}</b></td></tr>`,
    )
    .join('');
  $('pn-st-telo').innerHTML = rowsHtml || '<tr><td colspan="2">Нет изменений в этом году.</td></tr>';
}

function zapolnitGody() {
  const { gody } = tablicaStavok('all');
  const sel = $('pn-st-god');
  sel.innerHTML =
    '<option value="all">Все годы</option>' +
    gody.map((g) => `<option value="${g}">${g}</option>`).join('');
}

// Слушатели событий
for (const id of ['pn-vid', 'pn-summa', 'pn-s', 'pn-po', 'pn-zhkh-limit', 'pn-nalog-por', 'pn-dog-proc', 'pn-dog-predel', 'pn-novaya']) {
  const el = $(id);
  el.addEventListener('input', () => { schitaem('peni'); schitat(); });
  el.addEventListener('change', () => { schitaem('peni'); schitat(); });
}

$('pn-pl-dob').addEventListener('click', () => {
  if (platezhiSost.length >= 12) return;
  schitaem('peni');
  platezhiSost.push({ data: $('pn-s').value, summa: '' });
  narisovatPlatezhi();
  schitat();
});

$('pn-platezhi-spisok').addEventListener('input', (e) => {
  const i = Number(e.target.dataset.i);
  if (Number.isNaN(i) || !platezhiSost[i]) return;
  if (e.target.classList.contains('pn-pl-data')) platezhiSost[i].data = e.target.value;
  if (e.target.classList.contains('pn-pl-summa')) platezhiSost[i].summa = e.target.value;
  schitaem('peni');
  schitat();
});

$('pn-platezhi-spisok').addEventListener('click', (e) => {
  if (!e.target.classList.contains('pn-pl-del')) return;
  const i = Number(e.target.dataset.i);
  if (Number.isNaN(i)) return;
  platezhiSost.splice(i, 1);
  narisovatPlatezhi();
  schitat();
});

$('pn-kop').addEventListener('click', kopirovatTablicu);
$('pn-pdf').addEventListener('click', skachatPdf);

for (const id of ['pn-d-s', 'pn-d-po', 'pn-d-vkl']) {
  $(id).addEventListener('input', schitatDni);
  $(id).addEventListener('change', schitatDni);
}

$('pn-st-god').addEventListener('change', pokazatStavki);
$('pn-st-poisk').addEventListener('input', pokazatStavki);

zapolnitGody();
narisovatPlatezhi();
schitat();
schitatDni();
pokazatStavki();
gotovo('peni');
