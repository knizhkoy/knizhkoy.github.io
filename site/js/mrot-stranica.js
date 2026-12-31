// Страница «МРОТ 2027»: живые помощники без кнопки «Вычислить» и тренажёр «Проверь себя».
import {
  MROT_2027,
  fmtChislo,
  fmtRub,
  mrotVChas,
  naRuki,
  posobiyaMin,
  proveritZarplatu,
  tablicaChasy2027,
} from './engine/mrot.js';
import { VOPROSY_BANK } from './engine/mrot-slova.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

function initZarplata() {
  const reg = $('mr27-region');
  const oklad = $('mr27-oklad');
  const nadb = $('mr27-nadbavki');
  const stavka = $('mr27-stavka');
  const rk = $('mr27-rk');
  const sn = $('mr27-sn');
  const out = $('mr27-otvet-zp');
  if (!reg || !out) return;

  const risuj = () => {
    const r = proveritZarplatu({
      region: reg.value,
      oklad: oklad.value,
      nadbavki: nadb.value,
      stavka: stavka.value,
      rk: rk.value,
      sn: sn.value,
    });
    if (r.oshibka) {
      out.innerHTML = `<p class="mr27-oshibka">${r.oshibka}</p>`;
      return;
    }
    const status = r.hvataet
      ? `<p class="mr27-ok">Зарплата не ниже минимума (запас ${fmtRub(r.raznica, true)})</p>`
      : `<p class="mr27-net">Не хватает до минимума: <b>${fmtRub(r.doplata, true)}</b></p>`;
    out.innerHTML =
      `<div class="sk-itogo"><span>Должно быть не меньше</span> <b>${fmtRub(r.minimum, true)}</b></div>` +
      status +
      `<ul class="sk-shagi">` +
      `<li>Минимум в регионе (${r.region.nazv}): ${fmtRub(r.region.summa, false)}</li>` +
      `<li>С учётом ставки: ${fmtRub(r.baza, true)}</li>` +
      `<li>Множитель (коэффициент + северная надбавка): ${fmtChislo(r.mnogitel, 2)}</li>` +
      `<li>Ваша сумма до вычета НДФЛ: ${fmtRub(r.vsego, true)}</li>` +
      `<li>Минимум на руки после НДФЛ 13 % (без вычетов): ≈ ${fmtRub(r.naRukiMin, true)}</li>` +
      `</ul>`;
  };

  [reg, oklad, nadb, stavka, rk, sn].forEach((el) => {
    el.addEventListener('input', () => { schitaem('mrot'); risuj(); });
    el.addEventListener('change', () => { schitaem('mrot'); risuj(); });
  });
  risuj();
}

function initChasy() {
  const mes = $('mr27-mesyac');
  const ned = $('mr27-nedelya');
  const out = $('mr27-otvet-ch');
  const tablBox = $('mr27-tabl-chasy');
  if (!mes || !ned || !out) return;

  const risuj = () => {
    const r = mrotVChas({ mesyac: Number(mes.value), nedelya: Number(ned.value), baza: MROT_2027 });
    out.innerHTML =
      `<div class="sk-itogo"><span>В час (${r.nazv}, ${r.nedelya} ч/нед)</span> <b>≈ ${fmtRub(r.vChas, true)}</b></div>` +
      `<ul class="sk-shagi">` +
      `<li>В рабочий день (${r.rabDni} раб. дн.): ≈ ${fmtRub(r.vDen, true)}</li>` +
      `<li>Норма часов в месяце: ${fmtChislo(r.chasy, 1)} ч</li>` +
      `<li>Среднее за год (${fmtChislo(r.godChasy, 1)} ч): ≈ ${fmtRub(r.vChasGod, true)}/ч</li>` +
      `</ul>`;

    if (tablBox) {
      const rows = tablicaChasy2027(Number(ned.value), MROT_2027);
      tablBox.innerHTML =
        `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="МРОТ в час по месяцам 2027"><table class="sheets mr27-tabl">` +
        `<thead><tr><th>Месяц</th><th>Часов</th><th>В час</th></tr></thead><tbody>` +
        rows
          .map(
            (x) =>
              `<tr${x.mesyac === r.mesyac ? ' class="mr27-aktiv"' : ''}>` +
              `<td>${x.nazv}</td><td>${fmtChislo(x.chasy, 1)}</td><td>≈ ${fmtRub(x.vChas, true)}</td></tr>`,
          )
          .join('') +
        `</tbody></table></div>`;
    }
  };

  [mes, ned].forEach((el) => {
    el.addEventListener('change', () => { schitaem('mrot'); risuj(); });
  });
  risuj();
}

function initNaRuki() {
  const sum = $('mr27-zarplata');
  const deti = $('mr27-deti');
  const inv = $('mr27-invalid');
  const edin = $('mr27-edinstvennyy');
  const out = $('mr27-otvet-ndfl');
  if (!sum || !out) return;

  const risuj = () => {
    const r = naRuki({
      summa: sum.value,
      deti: Number(deti.value),
      detiInvalid: Number(inv.value),
      edinstvennyy: edin.checked,
    });
    if (r.oshibka) {
      out.innerHTML = `<p class="mr27-oshibka">${r.oshibka}</p>`;
      return;
    }
    out.innerHTML =
      `<div class="sk-itogo"><span>На руки</span> <b>${fmtRub(r.itogo, true)}</b></div>` +
      `<ul class="sk-shagi">` +
      `<li>Сумма до вычета налога: ${fmtRub(r.summa, true)}</li>` +
      `<li>Стандартный вычет на детей (ст. 218 НК РФ): ${fmtRub(r.vychet, false)}</li>` +
      `<li>База для НДФЛ: ${fmtRub(r.bazaNdfl, true)}</li>` +
      `<li>НДФЛ 13 %: ${fmtRub(r.ndfl, true)} (в бюджет целыми рублями: ${fmtRub(r.ndflCelyy, false)})</li>` +
      (r.ekonomiya > 0 ? `<li>Экономия на налоге за счёт вычета: ${fmtRub(r.ekonomiya, true)}</li>` : '') +
      `</ul>`;
  };

  [sum, deti, inv, edin].forEach((el) => {
    el.addEventListener('input', () => { schitaem('mrot'); risuj(); });
    el.addEventListener('change', () => { schitaem('mrot'); risuj(); });
  });
  risuj();
}

function initPosobiya() {
  const rk = $('mr27-pos-rk');
  const out = $('mr27-otvet-pos');
  if (!rk || !out) return;

  const risuj = () => {
    const r = posobiyaMin(MROT_2027, rk.value);
    out.innerHTML =
      `<ul class="sk-shagi">` +
      `<li>Больничный (ср. дневной из МРОТ · 24 : 730): <b>≈ ${fmtRub(r.bolnSrz, true)}</b> в день (ст. 14 № 255-ФЗ)</li>` +
      `<li>Больничный минимум за полный месяц (30 / 31 / 28 дн.): ≈ ${fmtRub(r.boln30, true)} / ${fmtRub(r.boln31, true)} / ${fmtRub(r.boln28, true)} в день</li>` +
      `<li>Отпускные минимум (МРОТ : 29,3): <b>≈ ${fmtRub(r.otpuskDen, true)}</b> в день (ст. 139 ТК РФ)</li>` +
      `<li>Декрет (БиР) 140 дней минимум: <b>≈ ${fmtRub(r.bir140, true)}</b> (ст. 14 № 255-ФЗ)</li>` +
      `</ul>`;
  };

  rk.addEventListener('change', () => { schitaem('mrot'); risuj(); });
  risuj();
}

function initTrenazher() {
  const box = $('mr27-trenazher');
  if (!box) return;
  let i = 0;
  let verno = 0;
  let vsego = 0;
  let otvecheno = false;

  const risuj = () => {
    if (i >= VOPROSY_BANK.length) {
      box.innerHTML =
        `<p class="mr27-schet">Готово: верных ответов ${verno} из ${VOPROSY_BANK.length}</p>` +
        `<p class="sostav-knopki"><button type="button" class="btn primary" id="mr27-zanovo">Пройти ещё раз</button></p>`;
      $('mr27-zanovo')?.addEventListener('click', () => { i = 0; verno = 0; vsego = 0; otvecheno = false; risuj(); });
      return;
    }
    const q = VOPROSY_BANK[i];
    otvecheno = false;
    box.innerHTML =
      `<p class="mr27-schet">Вопрос ${i + 1} из ${VOPROSY_BANK.length}${vsego ? ` · Верно: ${verno} из ${vsego}` : ''}</p>` +
      `<p class="mr27-vopros">${q.vopros}</p>` +
      `<p class="mr-fraza">${q.fraza}</p>` +
      `<div class="mr27-varianty">${q.varianty.map((t, j) => `<button type="button" class="btn mr27-var" data-j="${j}">${t}</button>`).join('')}</div>` +
      `<p class="sk-itog" id="mr27-tr-itog" role="status"></p>` +
      `<div class="sk-razbor" id="mr27-tr-razbor" hidden><p>${q.razbor}</p></div>` +
      `<p class="sostav-knopki"><button type="button" class="btn" id="mr27-tr-pokazat">Показать разбор</button> <button type="button" class="btn primary" id="mr27-tr-dalshe" hidden>Следующий вопрос</button></p>`;

    box.querySelectorAll('.mr27-var').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (otvecheno) return;
        schitaem('mrot');
        otvecheno = true;
        vsego++;
        const j = Number(btn.dataset.j);
        const da = j === q.verno;
        if (da) verno++;
        btn.classList.add(da ? 'mr27-verno' : 'mr27-mimo');
        if (!da) box.querySelector(`.mr27-var[data-j="${q.verno}"]`)?.classList.add('mr27-verno');
        const itogEl = $('mr27-tr-itog');
        itogEl.textContent = da ? 'Верно!' : 'Пока нет. Посмотрите разбор ниже.';
        itogEl.className = `sk-itog ${da ? 'da' : 'net'}`;
        $('mr27-tr-razbor').hidden = false;
        $('mr27-tr-pokazat').hidden = true;
        $('mr27-tr-dalshe').hidden = false;
      });
    });

    $('mr27-tr-pokazat').addEventListener('click', () => {
      if (!otvecheno) { otvecheno = true; vsego++; }
      $('mr27-tr-razbor').hidden = false;
      $('mr27-tr-pokazat').hidden = true;
      $('mr27-tr-dalshe').hidden = false;
    });

    $('mr27-tr-dalshe').addEventListener('click', () => { i++; risuj(); });
  };

  risuj();
}

initZarplata();
initChasy();
initNaRuki();
initPosobiya();
initTrenazher();
gotovo('mrot');
