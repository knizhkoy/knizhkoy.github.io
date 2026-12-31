// Страница «Калькулятор УСН 2026–2027»: 4 помощника и тренажёр с вопросами.
import {
  fmtProc,
  fmtRub,
  grafikSravneniya,
  kalendarUsn,
  parseChislo,
  proveritNds,
  schetUsn,
  sravnitUsn,
  vznosyIpZaGod,
} from './engine/usn.js';
import { VOPROSY_TRENAZHER } from './engine/usn-slova.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shagiHtml = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t.replace(/руб\.\./g, 'руб.'))}</li>`).join('')}</ol>`;

function chitPole(id, opts = {}) {
  const el = $(id);
  return parseChislo(el ? el.value : '', opts);
}

/* Помощник 1: налог за год по кварталам */
function obnovitOsnovnoy() {
  const god = Number($('us-god').value);
  const obyekt = $('us-obyekt').value;
  const vid = $('us-vid').value;
  const rab = $('us-rab').checked;
  const isDr = obyekt === 'dr';

  $('us-st-wrap').classList.toggle('us-hidden', false);
  const stRes = chitPole('us-stavka', { pustoe: isDr ? 15 : 6, max: 20 });
  if (!stRes.ok) {
    $('us-otvet').innerHTML = `<p>${esc(stRes.oshibka)}</p>`;
    return;
  }

  for (let i = 1; i <= 4; i++) {
    const rWrap = $(`us-r${i}-wrap`);
    if (rWrap) rWrap.classList.toggle('us-hidden', !isDr);
  }
  const rGodWrap = $('us-r-god-wrap');
  if (rGodWrap) rGodWrap.classList.toggle('us-hidden', !isDr);

  const detaliOtkryty = $('us-kv-details').open;
  const dohod = [];
  const rashod = [];
  const vznosy = [];

  if (detaliOtkryty) {
    for (let i = 1; i <= 4; i++) {
      const d = chitPole(`us-d${i}`);
      const r = isDr ? chitPole(`us-r${i}`) : { ok: true, v: 0 };
      const v = chitPole(`us-v${i}`);
      if (!d.ok || !r.ok || !v.ok) {
        $('us-otvet').innerHTML = `<p>${esc((!d.ok && d.oshibka) || (!r.ok && r.oshibka) || v.oshibka)}</p>`;
        return;
      }
      dohod.push(d.v);
      rashod.push(r.v);
      vznosy.push(v.v);
    }
  } else {
    const dG = chitPole('us-d-god');
    const rG = isDr ? chitPole('us-r-god') : { ok: true, v: 0 };
    const vG = chitPole('us-v-god');
    if (!dG.ok || !rG.ok || !vG.ok) {
      $('us-otvet').innerHTML = `<p>${esc((!dG.ok && dG.oshibka) || (!rG.ok && rG.oshibka) || vG.oshibka)}</p>`;
      return;
    }
    const dKv = Math.round(dG.v / 4);
    const rKv = Math.round(rG.v / 4);
    const vKv = Math.round(vG.v / 4);
    dohod.push(dKv, dKv, dKv, dG.v - dKv * 3);
    rashod.push(rKv, rKv, rKv, rG.v - rKv * 3);
    vznosy.push(vKv, vKv, vKv, vG.v - vKv * 3);
  }

  const r = schetUsn({
    god,
    obyekt,
    vid,
    rabotniki: rab,
    dohod,
    rashod,
    vznosy,
    stavka: stRes.v,
  });

  const podskazkaVznos = vid === 'ip'
    ? (() => {
      const vi = vznosyIpZaGod(god, r.dohodZaGod);
      return `<p class="us-prim">Для ориентира: фиксированные взносы ИП за ${god} год = ${fmtRub(vi.fix)}, дополнительный взнос 1 % = ${fmtRub(vi.dop)} (итого ${fmtRub(vi.vsego)})</p>`;
    })()
    : '';

  const tbl = `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Расчёт по кварталам"><table class="sheets us-tabl">
    <thead><tr><th>Период</th><th>К уплате</th><th>Срок</th></tr></thead>
    <tbody>${r.kvartaly.map((k) => {
    const tSum = k.kUplate < 0 ? `переплата ${fmtRub(Math.abs(k.kUplate))}` : fmtRub(k.kUplate);
    return `<tr><td>${esc(k.nazv)}</td><td>${esc(tSum)}</td><td>${esc(k.dataUplaty)}</td></tr>`;
  }).join('')}</tbody>
  </table></div>`;

  const pred = r.prevysilLimit
    ? `<p><b>Внимание:</b> доход выше лимита УСН на ${god} год (${fmtRub(r.nds.limitUsn)}), право на УСН утрачивается.</p>`
    : r.nds.status === 'platelshchik'
      ? `<p><b>НДС:</b> доход выше 20\u00a0000\u00a0000\u00a0руб., поэтому на УСН возникает обязанность платить НДС (${esc(r.nds.stavkaText)}).</p>`
      : '';

  $('us-otvet').innerHTML = `
    <p class="sk-itogo"><span>Налог за ${god} год =</span> <b id="us-itog">${fmtRub(r.nalogZaGod)}</b></p>
    ${r.srabotalMin ? `<p>Сработал минимальный налог 1 % от доходов (${fmtRub(r.minNalog)}).</p>` : ''}
    ${pred}
    ${tbl}
    ${podskazkaVznos}
    ${shagiHtml(r.shagi)}
    <p class="us-prim">Это расчёт для проверки, точную сумму смотрите в личном кабинете налоговой.</p>
  `;
}

/* Помощник 2: сравнение 6 % и 15 % */
function obnovitSravnenie() {
  const god = Number($('us-sr-god').value);
  const d = chitPole('us-sr-d');
  const r = chitPole('us-sr-r');
  const v = chitPole('us-sr-v');
  const rab = $('us-sr-rab').checked;
  if (!d.ok || !r.ok || !v.ok) {
    $('us-sr-otvet').innerHTML = `<p>${esc((!d.ok && d.oshibka) || (!r.ok && r.oshibka) || v.oshibka)}</p>`;
    return;
  }
  const s = sravnitUsn({ god, dohod: d.v, rashod: r.v, vznosy: v.v, vid: 'ip', rabotniki: rab });
  const nadp = s.vygodnee === 'ravno'
    ? 'Оба варианта равны'
    : s.vygodnee === 'dr'
      ? `Выгоднее «Доходы минус расходы» на ${fmtRub(s.raznica)}`
      : `Выгоднее «Доходы» 6 % на ${fmtRub(s.raznica)}`;
  $('us-sr-otvet').innerHTML = `
    <p class="sk-itogo"><span>Итог:</span> <b id="us-sr-itog">${esc(nadp)}</b></p>
    <p>Налог 6 % = ${fmtRub(s.nalogD)}<br>Налог 15 % = ${fmtRub(s.nalogDR)}<br>Доля расходов ≈ ${fmtProc(s.dolyaRashodov, 1)} (точка равенства без взносов = ${fmtProc(s.tochkaRavenstva, 0)}).</p>
    <div class="us-grafik">${grafikSravneniya(s.tochki, s.dolyaRashodov)}</div>
    ${shagiHtml(s.shagi)}
  `;
}

/* Помощник 3: появится ли НДС */
function obnovitNds() {
  const god = Number($('us-nds-god').value);
  const dp = chitPole('us-nds-p');
  const dt = chitPole('us-nds-t');
  if (!dp.ok || !dt.ok) {
    $('us-nds-otvet').innerHTML = `<p>${esc((!dp.ok && dp.oshibka) || dt.oshibka)}</p>`;
    return;
  }
  const res = proveritNds({ god, dohodProshlyy: dp.v, dohodTekushchiy: dt.v });
  const zag = res.status === 'osvobozhden'
    ? 'НДС не нужен'
    : res.status === 'poterya'
      ? 'Право на УСН теряется'
      : `Нужно платить НДС: ${res.stavkaText}`;
  $('us-nds-otvet').innerHTML = `
    <p class="sk-itogo"><b id="us-nds-itog">${esc(zag)}</b></p>
    ${shagiHtml(res.shagi)}
  `;
}

/* Помощник 4: календарь платежей */
function obnovitKalendar() {
  const god = Number($('us-kal-god').value);
  const vid = $('us-kal-vid').value;
  const k = kalendarUsn(god, vid);
  $('us-kal-otvet').innerHTML = `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Календарь платежей УСН"><table class="sheets us-tabl">
    <thead><tr><th>Что сдать или оплатить</th><th>Уведомление</th><th>Срок оплаты</th></tr></thead>
    <tbody>${k.stroki.map(([chto, uv, op, prim]) => `<tr><td>${esc(chto)}<br><span class="hint">${esc(prim)}</span></td><td>${esc(uv)}</td><td>${esc(op)}</td></tr>`).join('')}</tbody>
  </table></div>`;
}

/* Тренажёр с вопросами */
function zapuskTrenazher() {
  const box = $('us-tren');
  if (!box) return;
  let idx = 0;
  let otvecheno = false;

  const perem = (arr, smesh) => {
    const k = arr.map((t, i) => ({ t, verno: i === 0 }));
    const s = (smesh * 3 + 1) % 4;
    return k.slice(s).concat(k.slice(0, s));
  };

  function risuj() {
    const q = VOPROSY_TRENAZHER[idx];
    const vars = perem(q.varianty, idx);
    otvecheno = false;
    box.innerHTML = `
      <p class="sk-schet">Вопрос ${idx + 1} из ${VOPROSY_TRENAZHER.length}</p>
      <p class="mr-fraza">${esc(q.vopros)}</p>
      <div class="us-var-grid">${vars.map((v, i) => `<button type="button" class="btn" data-v="${i}">${esc(v.t)}</button>`).join('')}</div>
      <p class="sk-itog" id="us-tr-itog" role="status"></p>
      <div class="sk-razbor" id="us-tr-razbor" hidden></div>
      <p class="sostav-knopki"><button type="button" class="btn primary" id="us-tr-dalshe">${idx + 1 < VOPROSY_TRENAZHER.length ? 'Следующий вопрос' : 'Начать сначала'}</button></p>
    `;
    box.querySelectorAll('[data-v]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (otvecheno) return;
        otvecheno = true;
        schitaem('usn');
        const v = vars[Number(btn.dataset.v)];
        const itog = $('us-tr-itog');
        itog.textContent = v.verno ? 'Верно.' : 'Не совсем. Посмотрите разбор ниже.';
        itog.className = `sk-itog ${v.verno ? 'da' : 'net'}`;
        const raz = $('us-tr-razbor');
        raz.innerHTML = `<p>${esc(q.razbor)}</p>`;
        raz.hidden = false;
      });
    });
    $('us-tr-dalshe').addEventListener('click', () => {
      idx = (idx + 1) % VOPROSY_TRENAZHER.length;
      risuj();
    });
  }
  risuj();
}

/* Подписка на события */
$('us-obyekt').addEventListener('change', () => {
  $('us-stavka').value = $('us-obyekt').value === 'dr' ? '15' : '6';
  schitaem('usn');
  obnovitOsnovnoy();
});

for (const id of [
  'us-god', 'us-vid', 'us-rab', 'us-stavka', 'us-d-god', 'us-r-god', 'us-v-god',
  'us-d1', 'us-d2', 'us-d3', 'us-d4', 'us-r1', 'us-r2', 'us-r3', 'us-r4', 'us-v1', 'us-v2', 'us-v3', 'us-v4',
]) {
  const el = $(id);
  if (el) el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => { schitaem('usn'); obnovitOsnovnoy(); });
}
$('us-kv-details').addEventListener('toggle', obnovitOsnovnoy);

for (const id of ['us-sr-god', 'us-sr-d', 'us-sr-r', 'us-sr-v', 'us-sr-rab']) {
  const el = $(id);
  if (el) el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => { schitaem('usn'); obnovitSravnenie(); });
}
for (const id of ['us-nds-god', 'us-nds-p', 'us-nds-t']) {
  const el = $(id);
  if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { schitaem('usn'); obnovitNds(); });
}
for (const id of ['us-kal-god', 'us-kal-vid']) {
  const el = $(id);
  if (el) el.addEventListener('change', () => { schitaem('usn'); obnovitKalendar(); });
}

obnovitOsnovnoy();
obnovitSravnenie();
obnovitNds();
obnovitKalendar();
zapuskTrenazher();
gotovo('usn');
