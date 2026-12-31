// Страница «Калькулятор взносов ИП за себя 2026–2027».
// Все расчёты идут прямо в браузере, без отправки данных в сеть, без localStorage и cookies.

import { esc } from './engine/schet.js';
import {
  formatDatu,
  formatDatuSlovo,
  formatRub,
  raschetOsvobozhdeniya,
  raschetPoChastyam,
  raschetUmensheniya,
  raschetVznosov,
  REZHIMY,
  sklonenie,
  STAVKI_PO_GODAM,
} from './engine/vznos.js';
import { godSeychas, gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);

let posledniyRaschet = null;

function znakRavno(tochno) {
  return tochno ? '=' : '≈';
}

function obnovitPodskazkuRezhima() {
  const r = $('vz-rezhim').value;
  const info = REZHIMY.find((x) => x[0] === r);
  $('vz-rezhim-info').textContent = info ? info[2] : '';
}

function obnovitVidimostDat() {
  const polnyy = $('vz-polnyy').checked;
  $('vz-daty-blok').hidden = polnyy;
}

function obnovitVidimostStavok() {
  const god = Number($('vz-god').value);
  const izvesten = Boolean(STAVKI_PO_GODAM[god]);
  if (izvesten) {
    $('vz-fiks-vvod').value = String(STAVKI_PO_GODAM[god].fiksKop / 100n);
    $('vz-predel-vvod').value = String(STAVKI_PO_GODAM[god].predelDopKop / 100n);
  }
}

function narisovatRaschet() {
  obnovitPodskazkuRezhima();
  obnovitVidimostDat();

  const god = Number($('vz-god').value);
  const polnyy = $('vz-polnyy').checked;
  const dataReg = polnyy ? null : ($('vz-reg').value.trim() || null);
  const dataZak = polnyy ? null : ($('vz-zak').value.trim() || null);
  const dohod = $('vz-dohod').value;
  const rezhim = $('vz-rezhim').value;
  const svoi = $('vz-svoi-stavki').checked;

  const r = raschetVznosov({
    god,
    dataReg,
    dataZak,
    dohod,
    rezhim,
    fiksKop: svoi ? $('vz-fiks-vvod').value : null,
    predelDopKop: svoi ? $('vz-predel-vvod').value : null,
  });

  const otv = $('vz-otvet');
  if (r.oshibka) {
    posledniyRaschet = null;
    otv.innerHTML = `<p class="vz-oshibka">${esc(r.oshibka)}</p>`;
    return;
  }

  posledniyRaschet = r;
  const zn = znakRavno(r.tochno);

  const srokFiksTxt = `${formatDatu(r.srokFiks.itog)}${r.srokFiks.pereneseno ? ` (перенос с ${formatDatu(r.srokFiks.ishodnaya)})` : ''}`;
  const srokDopTxt = `${formatDatu(r.srokDop.itog)}${r.srokDop.pereneseno ? ` (перенос с ${formatDatu(r.srokDop.ishodnaya)})` : ''}`;

  const shagiHtml = r.shagi
    .map((s) => `<div class="vz-karta"><strong>${esc(s.zag)}</strong><span>${esc(s.tekst)}</span></div>`)
    .join('');

  const mesRows = r.mesyacy
    .map((m) => `<tr><td>${esc(m.nazv)}</td><td>${m.dney} из ${m.vsegoDney}</td><td>${formatRub(m.vznosKop)}</td></tr>`)
    .join('');

  otv.innerHTML =
    `<p class="sk-itogo"><span>Итого за ${r.god} год ${zn}</span> <b id="vz-itog">${formatRub(r.itogoKop)}</b></p>` +
    `<div class="vz-svodka">` +
    `<div><span>Фиксированная часть</span><strong>${formatRub(r.fiksItogoKop)}</strong></div>` +
    `<div><span>Дополнительный 1 %</span><strong>${formatRub(r.dopItogoKop)}</strong></div>` +
    `<div><span>Срок фикс. взносов</span><strong>${esc(srokFiksTxt)}</strong></div>` +
    `<div><span>Срок 1 %</span><strong>${esc(srokDopTxt)}</strong></div>` +
    `</div>` +
    (r.obrezano ? `<p class="vz-zametka">Взнос 1 % ограничен верхней границей ${formatRub(r.predelDopKop)} (ст. 430 НК РФ).</p>` : '') +
    (r.zakrytVGodu ? `<p class="vz-zametka">ИП закрывается в ${r.god} году: срок уплаты обоих платежей – не позднее 15 календарных дней с даты снятия с учёта (п. 5 ст. 432 НК РФ).</p>` : '') +
    `<div class="vz-karty">${shagiHtml}</div>` +
    `<details class="vz-details"><summary>Помесячная разбивка фиксированной части (${r.vsegoDney} ${sklonenie(r.vsegoDney, 'день', 'дня', 'дней')})</summary>` +
    `<div class="sk-shirokaya"><table class="sheets vz-tabl"><thead><tr><th>Месяц</th><th>Дни</th><th>Сумма</th></tr></thead><tbody>${mesRows}</tbody></table></div>` +
    `</details>`;

  // Синхронизируем начальные суммы с помощниками 2 и 3, если пользователь их не менял вручную.
  if (!$('vz-um-vznosy').dataset.ruchnoe) {
    $('vz-um-vznosy').value = String((r.itogoKop + 50n) / 100n);
    narisovatUmenshenie();
  }
  if (!$('vz-ch-summa').dataset.ruchnoe) {
    $('vz-ch-summa').value = String((r.itogoKop + 50n) / 100n);
    narisovatChasti();
  }
}

function narisovatUmenshenie() {
  const r = raschetUmensheniya({
    kvartaly: [$('vz-q1').value, $('vz-q2').value, $('vz-q3').value, $('vz-q4').value],
    vznosy: $('vz-um-vznosy').value,
    sRabotnikami: $('vz-rabotniki').checked,
  });
  const otv = $('vz-um-otvet');
  if (r.oshibka) {
    otv.innerHTML = `<p class="vz-oshibka">${esc(r.oshibka)}</p>`;
    return;
  }
  const rows = r.stroki
    .map((s) => `<tr><td>${s.kvartal} кв.</td><td>${formatRub(s.nalogKop)}</td><td>${formatRub(s.umenshenoKop)}</td><td>${formatRub(s.kUplateKop)}</td></tr>`)
    .join('');

  otv.innerHTML =
    `<p class="sk-itogo"><span>Налог к уплате за год =</span> <b id="vz-um-itog">${formatRub(r.vsegoKUplateKop)}</b></p>` +
    `<p>Уменьшено на ${formatRub(r.vsegoUmenshenoKop)} из ${formatRub(r.vznosyKop)} (${r.sRabotnikami ? 'предел 50 % с работниками' : 'до 100 % без работников'}).` +
    (r.neIspolzovanoKop > 0n ? ` Остаток взносов ${formatRub(r.neIspolzovanoKop)} не поместился в лимит налога.` : '') +
    `</p>` +
    `<div class="sk-shirokaya"><table class="sheets vz-tabl vz-tabl-4"><thead><tr><th>Период</th><th>Налог</th><th>Вычет</th><th>К уплате</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function narisovatChasti() {
  const r = raschetPoChastyam({
    summa: $('vz-ch-summa').value,
    period: $('vz-ch-period').value,
  });
  const otv = $('vz-ch-otvet');
  if (r.oshibka) {
    otv.innerHTML = `<p class="vz-oshibka">${esc(r.oshibka)}</p>`;
    return;
  }
  const rows = r.spiski
    .map((s) => `<tr><td>${esc(s.podpis)}</td><td>${formatRub(s.summaKop)}</td></tr>`)
    .join('');

  otv.innerHTML =
    `<p class="sk-itogo"><span>Откладывать ${r.period === 'mesyac' ? 'каждый месяц' : 'каждый квартал'} ${r.ostatokKop === 0n ? '=' : '≈'}</span> <b id="vz-ch-itog">${formatRub(r.bazaKop)}</b></p>` +
    (r.ostatokKop !== 0n ? `<p>В последнем платеже чуть больше из-за округления копеек: ${formatRub(r.poslednyayaKop)}</p>` : '') +
    `<details class="vz-details"><summary>Показать график (${r.chastey} ${sklonenie(r.chastey, 'часть', 'части', 'частей')})</summary>` +
    `<div class="sk-shirokaya"><table class="sheets vz-tabl"><thead><tr><th>Период</th><th>Сумма</th></tr></thead><tbody>${rows}</tbody></table></div>` +
    `</details>`;
}

function narisovatOsvobozhdenie() {
  const god = Number($('vz-osv-god').value);
  const r = raschetOsvobozhdeniya({
    god,
    nachalo: $('vz-osv-nach').value,
    konec: $('vz-osv-kon').value,
    prichina: $('vz-osv-prichina').value,
  });
  const otv = $('vz-osv-otvet');
  if (r.oshibka) {
    otv.innerHTML = `<p class="vz-oshibka">${esc(r.oshibka)}</p>`;
    return;
  }
  const zn = znakRavno(r.tochno);
  otv.innerHTML =
    `<p class="sk-itogo"><span>Меньше на ${zn}</span> <b id="vz-osv-itog">${formatRub(r.umenshenieKop)}</b></p>` +
    `<p>Период освобождения: ${r.dney} ${sklonenie(r.dney, 'день', 'дня', 'дней')} (${formatDatu(r.nachalo)} – ${formatDatu(r.konec)}). ` +
    `К уплате за ${r.god} год остаётся ${zn} <strong>${formatRub(r.kUplateKop)}</strong> из ${formatRub(r.fiksGodKop)} ` +
    `Освобождение действует только при отсутствии дохода и деятельности в этот период (п. 7 ст. 430 НК РФ).</p>`;
}

async function skachatPdf() {
  if (!posledniyRaschet) return;
  const btn = $('vz-pdf');
  const old = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Готовлю PDF…';
  try {
    const { createDocWithFont } = await import('./engine/compose.js');
    const [regBytes, boldBytes] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((res) => res.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((res) => res.arrayBuffer()),
    ]);
    const { doc, font, bold } = await createDocWithFont(regBytes, boldBytes);
    const r = posledniyRaschet;
    doc.setTitle(`Расчёт взносов ИП за ${r.god} год`);
    const page = doc.addPage([595.28, 841.89]);
    let y = 790;
    const draw = (t, size = 12, isBold = false) => {
      page.drawText(String(t), { x: 42, y, size, font: isBold ? bold : font });
      y -= size * 1.55;
    };
    draw(`Расчёт взносов ИП за себя – ${r.god} год`, 18, true);
    draw('Расчёт примерный. Точную сумму показывает личный кабинет налоговой.', 10, false);
    y -= 8;
    draw(`Период работы: ${formatDatu(r.nachalo)} – ${formatDatu(r.konec)} (${r.vsegoDney} дн.)`, 12, false);
    draw(`Доход для 1 %: ${formatRub(r.dohodKop)}`, 12, false);
    y -= 6;
    draw(`Фиксированная часть: ${formatRub(r.fiksItogoKop)}`, 13, true);
    draw(`Дополнительный взнос 1 %: ${formatRub(r.dopItogoKop)}`, 13, true);
    draw(`ИТОГО: ${formatRub(r.itogoKop)}`, 15, true);
    y -= 6;
    draw(`Срок фиксированных взносов: ${formatDatuSlovo(r.srokFiks.itog)}`, 11, false);
    draw(`Срок 1 %: ${formatDatuSlovo(r.srokDop.itog)}`, 11, false);
    draw(`КБК (ЕНП): ${r.kbk}`, 11, false);
    y -= 10;
    draw('Ход расчёта:', 12, true);
    for (const s of r.shagi) {
      if (y < 60) break;
      draw(`${s.zag}: ${s.tekst}`, 10.5, false);
    }
    const bytes = await doc.save();
    await savePdf(bytes, `vznosy-ip-${r.god}.pdf`, btn);
  } catch {
    $('vz-pdf-oshibka').textContent = 'Не удалось собрать PDF в этом браузере. Вы можете распечатать страницу через меню браузера.';
  } finally {
    btn.disabled = false;
    btn.textContent = old;
  }
}

function svyazat() {
  const pervyi = () => schitaem('vznos');

  $('vz-god').addEventListener('change', () => {
    pervyi();
    obnovitVidimostStavok();
    narisovatRaschet();
  });
  $('vz-polnyy').addEventListener('change', () => {
    pervyi();
    narisovatRaschet();
  });
  $('vz-svoi-stavki').addEventListener('change', () => {
    pervyi();
    $('vz-stavki-polya').hidden = !$('vz-svoi-stavki').checked;
    narisovatRaschet();
  });
  for (const id of ['vz-reg', 'vz-zak', 'vz-dohod', 'vz-rezhim', 'vz-fiks-vvod', 'vz-predel-vvod']) {
    $(id).addEventListener('input', () => { pervyi(); narisovatRaschet(); });
    $(id).addEventListener('change', () => { pervyi(); narisovatRaschet(); });
  }
  $('vz-pdf').addEventListener('click', () => { pervyi(); skachatPdf(); });

  for (const id of ['vz-q1', 'vz-q2', 'vz-q3', 'vz-q4', 'vz-um-vznosy', 'vz-rabotniki']) {
    $(id).addEventListener('input', () => {
      pervyi();
      if (id === 'vz-um-vznosy') $('vz-um-vznosy').dataset.ruchnoe = '1';
      narisovatUmenshenie();
    });
    $(id).addEventListener('change', () => { pervyi(); narisovatUmenshenie(); });
  }

  for (const id of ['vz-ch-summa', 'vz-ch-period']) {
    $(id).addEventListener('input', () => {
      pervyi();
      if (id === 'vz-ch-summa') $('vz-ch-summa').dataset.ruchnoe = '1';
      narisovatChasti();
    });
    $(id).addEventListener('change', () => { pervyi(); narisovatChasti(); });
  }

  for (const id of ['vz-osv-god', 'vz-osv-nach', 'vz-osv-kon', 'vz-osv-prichina']) {
    $(id).addEventListener('input', () => { pervyi(); narisovatOsvobozhdenie(); });
    $(id).addEventListener('change', () => { pervyi(); narisovatOsvobozhdenie(); });
  }

  obnovitVidimostStavok();
  $('vz-stavki-polya').hidden = !$('vz-svoi-stavki').checked;
  narisovatRaschet();
  narisovatUmenshenie();
  narisovatChasti();
  narisovatOsvobozhdenie();
  gotovo('vznos');
}

godSeychas('vz-god');
svyazat();
