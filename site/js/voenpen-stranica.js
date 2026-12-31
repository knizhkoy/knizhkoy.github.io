// Интерактивная логика страницы «Калькулятор военной пенсии 2026–2027».
import {
  chisloStr,
  grafikVyplat,
  okladPoTarifu,
  okladPoZvaniyu,
  proveritVyplatu,
  raschetPensii,
  razborChisla,
  rub,
  sklonBall,
  sklonLet,
  vtorayaPensiya,
} from './engine/voenpen.js';
import { DATA_PROVERKI, NORMY, TARIFY, ZVANIYA } from './engine/voenpen-slova.js';
import { gotovo, schitaem, sluch, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

function tekushiyOklad(selectId, inputId, fn) {
  const val = $(selectId).value;
  if (val === 'svoy') return razborChisla($(inputId).value);
  return fn(val);
}

let poslednyayaPensiya = 0;

function obnovitOsnovnoy() {
  const tarifVal = $('vp-tarif').value;
  const zvanieVal = $('vp-zvanie').value;
  $('vp-ovd-wrap').hidden = tarifVal !== 'svoy';
  $('vp-ovz-wrap').hidden = zvanieVal !== 'svoy';

  const ovd = tekushiyOklad('vp-tarif', 'vp-ovd', okladPoTarifu);
  const ovz = tekushiyOklad('vp-zvanie', 'vp-ovz', okladPoZvaniyu);
  const vysluga = razborChisla($('vp-vysluga').value);
  const smeshannaya = $('vp-smesh').checked;
  const rk = razborChisla($('vp-rk').value);
  const periodId = $('vp-period').value;
  const uhod80 = $('vp-uhod').checked;
  const izhdivency = Number($('vp-izh').value) || 0;
  const invalidnost = $('vp-inv').value;

  const r = raschetPensii({
    ovd,
    ovz,
    vysluga,
    smeshannaya,
    rk,
    periodId,
    uhod80,
    izhdivency,
    invalidnost,
  });

  const out = $('vp-otvet');
  if (r.oshibka) {
    poslednyayaPensiya = 0;
    out.innerHTML = `<p class="voenp-badge-no">${r.oshibka}</p>`;
    obnovitProverku();
    return;
  }

  poslednyayaPensiya = r.itogo;
  const znak26 = r.raznicaS2026 >= 0 ? '+' : '';
  const znak27 = r.raznicaK2027 >= 0 ? '+' : '';

  const shagi = [
    `Сумма окладов: ${rub(r.ovdI, false)} + ${rub(r.ovzI, false)} = ${rub(r.okSumma)}`,
    `Надбавка за выслугу лет (${r.nvp}\u00a0%): ${rub(r.nadbVysluga)}`,
    `Денежное довольствие: ${rub(r.dd)}`,
    `Процент за выслугу${r.bezPredela > r.procent ? ` (предел ${NORMY.vyslugaPredel}\u00a0%, расчёт без предела ${r.bezPredela}\u00a0%)` : ''}: ${r.procent}\u00a0%`,
    `Без понижающего коэффициента: ${rub(r.bezPk)}`,
    `С коэффициентом ${chisloStr(r.pk * 100, 2)}\u00a0%: ${rub(r.sPk)}`,
  ];
  if (r.rk !== 1) shagi.push(`С районным коэффициентом ${chisloStr(r.rk, 2)}: ${rub(r.sRk)}`);
  if (r.doplataUhod > 0) shagi.push(`Надбавка на уход (100\u00a0% РРП): +${rub(r.doplataUhod)}`);
  if (r.doplataIzh > 0) shagi.push(`Надбавка на иждивенцев: +${rub(r.doplataIzh)}`);
  if (r.doplataInv > 0) shagi.push(`Увеличение за инвалидность: +${rub(r.doplataInv)}`);

  out.innerHTML =
    `<p class="voenp-otvet-glav"><span>Итого в месяц</span> <b>≈\u00a0${rub(r.itogo)}</b></p>` +
    `<div class="voenp-sravn">` +
    `${r.doplatySum > 0 ? '<p>Сравнение без надбавок:</p>' : ''}<p>До 1 октября 2026 года (93,59\u00a0%): ≈\u00a0${rub(r.doOktyabrya)} (разница ${znak26}${rub(r.raznicaS2026)})</p>` +
    `<p>С 1 октября 2027 года, план (+4\u00a0% к окладам): ≈\u00a0${rub(r.posle2027)} (${znak27}${rub(r.raznicaK2027)})</p>` +
    `</div>` +
    `<details class="voenp-details"><summary>Все шаги расчёта</summary>` +
    `<ol class="voenp-shagi">${shagi.map((s) => `<li>${s}</li>`).join('')}</ol>` +
    `<p class="hint">РРП в выбранном периоде = ${rub(r.rrp)} (проверено ${DATA_PROVERKI}).</p></details>`;

  obnovitProverku();
}

function obnovitProverku() {
  const out = $('vp-prov-otvet');
  if (poslednyayaPensiya <= 0) {
    out.innerHTML = '<p>Сначала заполните расчёт пенсии выше.</p>';
    return;
  }
  const fakt = razborChisla($('vp-fakt').value);
  const r = proveritVyplatu(fakt, poslednyayaPensiya);
  if (r.oshibka) {
    out.innerHTML = `<p class="voenp-badge-no">${r.oshibka}</p>`;
    return;
  }
  const znak = r.razn > 0 ? '+' : '';
  const cls = Math.abs(r.razn) < 5 ? 'voenp-badge-ok' : '';
  out.innerHTML =
    `<p class="voenp-otvet-glav"><span>Разница</span> <b class="${cls}">${znak}${rub(r.razn)}</b></p>` +
    `<p>Получаете ${rub(r.fakt)}, по расчёту ≈\u00a0${rub(r.raschet)} (${znak}${chisloStr(r.proc, 1)}\u00a0%).</p>` +
    `<ul>${r.prichiny.map((t) => `<li>${t}</li>`).join('')}</ul>`;
}

function obnovitVtoruyu() {
  const stazh = razborChisla($('vp-stazh').value);
  const ipk = razborChisla($('vp-ipk').value);
  const god = $('vp-g2').value;
  const r = vtorayaPensiya({ stazh, ipk, god });
  const out = $('vp-vtor-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p class="voenp-badge-no">${r.oshibka}</p>`;
    return;
  }
  const status = r.pravo
    ? '<span class="voenp-badge-ok">Право по стажу и баллам есть</span>'
    : `<span class="voenp-badge-no">Пока не хватает:</span> ${[
      r.stazhNuzhno > 0 ? `${chisloStr(r.stazhNuzhno, 1)}\u00a0${sklonLet(r.stazhNuzhno)} стажа` : '',
      r.ipkNuzhno > 0 ? `${chisloStr(r.ipkNuzhno, 1)}\u00a0${sklonBall(r.ipkNuzhno)}` : '',
    ].filter(Boolean).join(' и ')}`;

  const summaText = r.god === 2026
    ? `В 2026 году (156,76\u00a0руб. за балл): <b>=\u00a0${rub(r.summa2026)}</b>`
    : `С 1 февраля 2027 (план, 167,42\u00a0руб. за балл): <b>≈\u00a0${rub(r.summa2027Fev)}</b><br>С 1 апреля 2027 (план, 172,94\u00a0руб. за балл): <b>≈\u00a0${rub(r.summa2027Apr)}</b>`;

  out.innerHTML =
    `<p>${status}</p>` +
    `<p>${summaText}</p>` +
    `<p class="hint">Условие: от ${NORMY.vtorayaStazhMin}\u00a0лет гражданского стажа, от ${NORMY.vtorayaIpkMin}\u00a0баллов и достижение пенсионного возраста. Фиксированная выплата не начисляется.</p>`;
}

function obnovitGrafik() {
  const den = razborChisla($('vp-day').value);
  const god = $('vp-day-god').value;
  const r = grafikVyplat(god, den);
  const out = $('vp-day-otvet');
  const cal = $('vp-day-cal');
  if (r.oshibka) {
    out.innerHTML = `<p class="voenp-badge-no">${r.oshibka}</p>`;
    cal.innerHTML = '';
    return;
  }
  const perenosov = r.stroki.filter((x) => x.perenos).length;
  out.innerHTML =
    `<p>Обычное число: <b>${r.den}-е</b> (${r.god}\u00a0год). Переносов на рабочий день накануне: <b>${perenosov}</b> из 12.</p>` +
    `<p>В январе: <b>${r.stroki[0].faktText}</b>${r.stroki[0].perenos ? ` <span class="voenp-perenos">(вместо ${r.stroki[0].planText})</span>` : ''}</p>`;

  cal.innerHTML =
    `<table class="voenp-tabl"><thead><tr><th>Месяц</th><th>Дата</th><th>Примечание</th></tr></thead><tbody>` +
    r.stroki.map((s) => `<tr><td>${s.mesyacNazv}</td><td><b>${s.faktText}</b></td><td>${s.perenos ? `<span class="voenp-perenos">перенос с ${s.planText}</span>` : 'по графику'}</td></tr>`).join('') +
    `</tbody></table>`;
}

function novayaZadacha() {
  const letVysl = [20, 22, 24, 25, 27, 29, 30, 32][sluch(0, 7)];
  const smesh = sluch(0, 3) === 0;
  const t = TARIFY[sluch(0, 17)];
  const z = ZVANIYA[sluch(3, 14)];
  const tip = sluch(0, 1);

  if (tip === 0) {
    const res = raschetPensii({ ovd: t[1], ovz: z[2], vysluga: letVysl, smeshannaya: smesh, periodId: '2026_posle' });
    const vopros = smesh
      ? `У Коли общий стаж ${Math.max(25, letVysl)}\u00a0лет (смешанная пенсия). Какой процент денежного довольствия пойдёт в расчёт пенсии?`
      : `У Оли выслуга ${letVysl}\u00a0${sklonLet(letVysl)}. Какой процент денежного довольствия пойдёт в расчёт пенсии?`;
    const rSmesh = smesh ? raschetPensii({ ovd: t[1], ovz: z[2], vysluga: Math.max(25, letVysl), smeshannaya: true }) : res;
    const ans = rSmesh.procent;
    return {
      vopros,
      otvet: `${ans}\u00a0%`,
      verno: (v) => {
        const n = razborChisla(String(v).replace('%', ''));
        return Number.isFinite(n) && Math.abs(n - ans) < 0.01;
      },
      razbor: smesh
        ? `<p>За 25 лет общего стажа дают 50\u00a0%, за каждый год сверх 25 добавляют по 1\u00a0%. Итого 50 + ${Math.max(25, letVysl) - 25} = ${ans}\u00a0%.</p>`
        : `<p>За 20 лет службы дают 50\u00a0%, за каждый год сверх 20 добавляют по 3\u00a0%. 50 + 3 · (${letVysl} − 20) = ${Math.min(85, 50 + 3 * (letVysl - 20))}\u00a0% (предел 85\u00a0%).</p>`,
    };
  }

  const base = Math.round((t[1] + z[2]) / 100) * 100;
  const doP = Math.round(base * 0.5 * NORMY.pkDoOktyabrya2026 * 100) / 100;
  const posleP = Math.round(base * 0.5 * NORMY.pkSOktyabrya2026 * 100) / 100;
  const razn = Math.round((posleP - doP) * 100) / 100;
  return {
    vopros: `Денежное довольствие Пети составляет ${rub(base)}, выслуга 20\u00a0лет (50\u00a0%). На сколько рублей вырастет пенсия при переходе с доли 93,59\u00a0% на 97,34\u00a0%?`,
    otvet: rub(razn),
    verno: (v) => {
      const n = razborChisla(String(v).replace(/руб\.?/i, ''));
      return Number.isFinite(n) && Math.abs(n - razn) < 1;
    },
    razbor: `<p>До повышения: ${rub(base, false)} · 0,5 · 0,9359 = ${rub(doP)}. После: ${rub(base, false)} · 0,5 · 0,9734 = ${rub(posleP)}. Разница: ${rub(razn)}</p>`,
  };
}

function svyazat() {
  const kont = $('voenpen');
  if (!kont) return;

  kont.addEventListener('input', (e) => {
    const id = e.target.id;
    schitaem('voenpen');
    if (['vp-period', 'vp-tarif', 'vp-ovd', 'vp-zvanie', 'vp-ovz', 'vp-vysluga', 'vp-smesh', 'vp-rk', 'vp-uhod', 'vp-izh', 'vp-inv'].includes(id)) {
      obnovitOsnovnoy();
    } else if (id === 'vp-fakt') {
      obnovitProverku();
    } else if (['vp-g2', 'vp-stazh', 'vp-ipk'].includes(id)) {
      obnovitVtoruyu();
    } else if (['vp-day', 'vp-day-god'].includes(id)) {
      obnovitGrafik();
    }
  });

  kont.addEventListener('change', (e) => {
    const id = e.target.id;
    schitaem('voenpen');
    if (['vp-period', 'vp-tarif', 'vp-zvanie', 'vp-smesh', 'vp-uhod', 'vp-izh', 'vp-inv'].includes(id)) {
      obnovitOsnovnoy();
    } else if (['vp-g2'].includes(id)) {
      obnovitVtoruyu();
    } else if (['vp-day-god'].includes(id)) {
      obnovitGrafik();
    }
  });

  obnovitOsnovnoy();
  obnovitVtoruyu();
  obnovitGrafik();
  if ($('vp-task')) zadachka($('vp-task'), 'voenpen', novayaZadacha, 'числом');
  gotovo('voenpen');
}

svyazat();
