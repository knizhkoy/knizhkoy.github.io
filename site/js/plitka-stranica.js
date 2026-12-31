// Страница «Калькулятор плитки»: пять помощников, PDF А4 и тренажёр с вопросами.
import {
  ch,
  fmt,
  fmtCel,
  raschetKleyZatirka,
  raschetNachaloRyada,
  raschetPlitki,
  raschetStoimost,
  raschetVannaya,
  sklon,
  svgRaskladka,
} from './engine/plitka.js';
import { VOPROSY_TEST } from './engine/plitka-slova.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);

let posledniy1 = null;
let posledniy2 = null;

function renderPovSpisok(el, items, tip) {
  const nameA = tip === 'pov' ? 'Длина, м' : 'Ширина, м';
  const nameB = tip === 'pov' ? 'Ширина/высота, м' : 'Высота, м';
  el.innerHTML = items.map((p, i) => `
    <div class="pk-ryad-kart" data-tip="${tip}" data-i="${i}">
      <label>${nameA}<input type="text" inputmode="decimal" data-k="d" value="${esc(p.d)}"></label>
      <label>${nameB}<input type="text" inputmode="decimal" data-k="sh" value="${esc(p.sh)}"></label>
      <button type="button" class="btn" data-del="${i}" aria-label="Удалить строку">Удалить</button>
    </div>
  `).join('');
}

const povList = [{ d: '1,7', sh: '1,7' }];
const vyrList = [];

function chitatSpisok(items) {
  return items.map((p) => ({ d: ch(p.d, 0, 500) ?? 0, sh: ch(p.sh, 0, 500) ?? 0 }));
}

function obnovit1() {
  const out = $('pk-otvet1');
  if (!out) return;
  const pdSm = ch($('pk-pd').value, 0.5, 500);
  const pshSm = ch($('pk-psh').value, 0.5, 500);
  const shovMm = ch($('pk-shov').value, 0, 30);
  const zapasPct = ch($('pk-zapas').value, 0, 50);
  const vUpak = ch($('pk-upak').value, 1, 1000);
  const sposob = $('pk-sposob').value;
  const nachalo = $('pk-nachalo').value;

  if (pdSm == null || pshSm == null || shovMm == null || zapasPct == null || vUpak == null) {
    out.innerHTML = '<p class="pk-pred">Проверьте поля: размеры плитки, шов, запас и штук в коробке должны быть числами.</p>';
    posledniy1 = null;
    return;
  }

  const r = raschetPlitki({
    poverhnosti: chitatSpisok(povList),
    vyrezy: chitatSpisok(vyrList),
    pdSm,
    pshSm,
    shovMm,
    sposob,
    nachalo,
    zapasPct,
    vUpak: Math.round(vUpak),
  });

  if (r.oshibka) {
    out.innerHTML = `<p class="pk-pred">${esc(r.oshibka)}</p>`;
    posledniy1 = null;
    return;
  }
  posledniy1 = r;

  const korSl = sklon(r.upakovok, 'коробка', 'коробки', 'коробок');
  const shtSl = sklon(r.sZapasom, 'плитка', 'плитки', 'плиток');

  out.innerHTML = `
    <div class="sk-itogo">
      <b>≈ ${fmtCel(r.sZapasom)} ${shtSl}</b>
      <span>(${fmtCel(r.upakovok)} ${korSl} по ${fmtCel(r.vUpak)} шт.)</span>
    </div>
    <p class="sk-stroka">
      Чистая площадь: <b>= ${fmt(r.nettoM2, 2)} м²</b>${r.vychetM2 > 0 ? ` (вычет ${fmt(r.vychetM2, 2)} м²)` : ''}.
      Без запаса: <b>= ${fmtCel(r.baza)} шт.</b> (целых ${fmtCel(r.celyh)}, резаных ${fmtCel(r.rezanyh)}).
      С запасом ${fmt(r.zapasPct, 0)} %: <b>≈ ${fmt(r.m2Pokupka, 2)} м²</b>.
      Покупать: ${fmtCel(r.upakovok)} ${korSl}, это <b>= ${fmtCel(r.shtukVItoge)} шт.</b> (${fmt(r.m2VUpak, 2)} м²).
    </p>
    <div class="pk-risunok">${svgRaskladka(r.raskladka)}</div>
  `;

  // Синхронизируем площадь в помощник 2, если пользователь её не менял
  const sField = $('pk-kz-s');
  if (sField && !sField.dataset.svoy) sField.value = fmt(r.nettoM2, 2);
}

function obnovit2() {
  const out = $('pk-otvet2');
  if (!out) return;
  const r = raschetKleyZatirka({
    ploshchad: ch($('pk-kz-s').value, 0.01, 10000),
    sloyMm: ch($('pk-kz-sloy').value, 0.5, 30),
    rashodKleyMm: ch($('pk-kz-r').value, 0.2, 5),
    meshokKg: ch($('pk-kz-meshok').value, 1, 100),
    pdSm: ch($('pk-kz-pd').value, 1, 500),
    pshSm: ch($('pk-kz-psh').value, 1, 500),
    tolshchinaMm: ch($('pk-kz-tolsh').value, 1, 40),
    shovMm: ch($('pk-kz-shov').value, 0.5, 30),
    plotnost: ch($('pk-kz-plot').value, 0.5, 3),
    zapasZatirka: ch($('pk-kz-zapas').value, 0, 50) ?? 10,
    bankaKg: ch($('pk-kz-banka').value, 0.5, 50),
  });

  if (r.oshibka) {
    out.innerHTML = `<p class="pk-pred">${esc(r.oshibka)}</p>`;
    posledniy2 = null;
    return;
  }
  posledniy2 = r;

  const meshSl = sklon(r.kleyMeshkov, 'мешок', 'мешка', 'мешков');
  const banSl = sklon(r.zatirkaBanok, 'банка', 'банки', 'банок');
  out.innerHTML = `
    <div class="sk-itogo">
      <b>Клей: ≈ ${fmt(r.kleyKg, 1)} кг</b> <span>(${fmtCel(r.kleyMeshkov)} ${meshSl} по ${fmt(r.meshokKg, 0)} кг)</span>
    </div>
    <p class="sk-stroka">Расход клея: ${fmt(r.sloyMm, 1)} мм · ${fmt(r.rashodKleyMm, 2)} кг/м² = <b>${fmt(r.kleyNaM2, 2)} кг/м²</b>.</p>
    <div class="sk-itogo" style="margin-top:8px">
      <b>Затирка: ≈ ${fmt(r.zatirkaKg, 2)} кг</b> <span>(${fmtCel(r.zatirkaBanok)} ${banSl} по ${fmt(r.bankaKg, 1)} кг)</span>
    </div>
    <p class="sk-stroka">
      По формуле: (${fmt(r.A, 0)} + ${fmt(r.B, 0)}) : (${fmt(r.A, 0)} · ${fmt(r.B, 0)}) · ${fmt(r.tolshchinaMm, 0)} · ${fmt(r.shovMm, 1)} · ${fmt(r.plotnost, 2)} = <b>≈ ${fmt(r.zatirkaNaM2, 3)} кг/м²</b>.
      С запасом ${fmt(r.zapasZatirka, 0)} % выйдет ${fmt(r.zatirkaKg, 2)} кг.
    </p>
  `;
}

function obnovit3() {
  const out = $('pk-otvet3');
  if (!out) return;
  const d = ch($('pk-nr-d').value, 0.1, 100);
  const p = ch($('pk-nr-p').value, 1, 300);
  const s = ch($('pk-nr-s').value, 0, 20);
  if (d == null || p == null || s == null) {
    out.innerHTML = '<p class="pk-pred">Введите длину стены, ширину плитки и шов.</p>';
    return;
  }
  const r = raschetNachaloRyada(d, p, s);
  const ugolClass = r.ugol.uzko ? 'pk-pred' : 'pk-ok';
  const centrClass = r.luchshiyCentr.uzko ? 'pk-pred' : 'pk-ok';
  const centrNazv = r.luchshiyCentr.tip === 'plitka' ? 'плитка по центру' : 'шов по центру';
  out.innerHTML = `
    <p class="${ugolClass}">От угла: крайняя подрезка = <b>${fmt(r.ugol.krayMm / 10, 1)} см</b>${r.ugol.uzko ? ` (уже трети плитки, меньше ${fmt(r.porogMm / 10, 1)} см!)` : ' (нормально).'}</p>
    <p class="${centrClass}">От середины (${centrNazv}): по краям по <b>${fmt(r.luchshiyCentr.krayMm / 10, 1)} см</b>${r.luchshiyCentr.uzko ? ' (узковато)' : ' (ровные широкие края).'}</p>
    <p class="sk-stroka">Выгоднее начинать: <b>${r.rekomendaciya === 'centr' ? 'от середины стены' : 'от угла целой плиткой'}</b>.</p>
  `;
}

function obnovit4() {
  const out = $('pk-otvet4');
  if (!out) return;
  const cPl = ch($('pk-st-pl').value, 0, 1000000) ?? 0;
  const cKl = ch($('pk-st-kl').value, 0, 1000000) ?? 0;
  const cZt = ch($('pk-st-zt').value, 0, 1000000) ?? 0;
  const cRb = ch($('pk-st-rab').value, 0, 1000000) ?? 0;

  const r = raschetStoimost({
    m2Plitki: posledniy1 ? posledniy1.m2VUpak : 0,
    cenaPlitkiM2: cPl,
    meshkovKleya: posledniy2 ? posledniy2.kleyMeshkov : 0,
    cenaKleyaMeshok: cKl,
    banokZatirki: posledniy2 ? posledniy2.zatirkaBanok : 0,
    cenaZatirkiBanka: cZt,
    ploshchadRaboty: posledniy1 ? posledniy1.nettoM2 : 0,
    cenaRabotyM2: cRb,
  });

  if (!r.estCeny) {
    out.innerHTML = '<p class="pk-podskazka">Впишите ваши цены в поля выше, чтобы получить сумму. Готовых цен здесь нет.</p>';
    return;
  }

  const stroki = [];
  if (r.plitka > 0) stroki.push(`Плитка (${fmt(posledniy1.m2VUpak, 2)} м²): <b>≈ ${fmtCel(r.plitka)} руб.</b>`);
  if (r.kley > 0) stroki.push(`Клей (${fmtCel(posledniy2.kleyMeshkov)} мешк.): <b>= ${fmtCel(r.kley)} руб.</b>`);
  if (r.zatirka > 0) stroki.push(`Затирка (${fmtCel(posledniy2.zatirkaBanok)} бан.): <b>= ${fmtCel(r.zatirka)} руб.</b>`);
  if (r.rabota > 0) stroki.push(`Работа (${fmt(posledniy1.nettoM2, 2)} м²): <b>≈ ${fmtCel(r.rabota)} руб.</b>`);

  out.innerHTML = `
    <div class="sk-itogo"><b>Итого: ≈ ${fmtCel(r.itogo)} руб.</b></div>
    <p class="sk-stroka">${stroki.join('<br>')}</p>
  `;
}

function obnovit5() {
  const out = $('pk-otvet5');
  if (!out) return;
  const dlina = ch($('pk-vn-d').value, 0.5, 50);
  const shirina = ch($('pk-vn-sh').value, 0.5, 50);
  const vysota = ch($('pk-vn-v').value, 1, 10);
  if (dlina == null || shirina == null || vysota == null) {
    out.innerHTML = '<p class="pk-pred">Укажите длину, ширину и высоту ванной.</p>';
    return;
  }
  const r = raschetVannaya({
    dlina,
    shirina,
    vysota,
    dverSh: ch($('pk-vn-dver-sh').value, 0, 5) ?? 0,
    dverV: ch($('pk-vn-dver-v').value, 0, 4) ?? 0,
    vannaDl: ch($('pk-vn-vanna-d').value, 0, 4) ?? 0,
    vannaSh: ch($('pk-vn-vanna-sh').value, 0, 3) ?? 0,
  });
  if (r.oshibka) {
    out.innerHTML = `<p class="pk-pred">${esc(r.oshibka)}</p>`;
    return;
  }
  out.innerHTML = `
    <div class="sk-itogo"><b>Всего: ≈ ${fmtCel(r.vsegoShtuk)} плиток</b> <span>(${fmt(r.summaM2, 2)} м²)</span></div>
    <p class="sk-stroka">
      Пол (плитка 30 × 30 см): <b>= ${fmt(r.pol.nettoM2, 2)} м²</b>, с запасом <b>≈ ${fmtCel(r.pol.sZapasom)} шт.</b> (${fmtCel(r.pol.upakovok)} кор.)<br>
      Стены (плитка 20 × 30 см): <b>= ${fmt(r.steny.nettoM2, 2)} м²</b>, с запасом <b>≈ ${fmtCel(r.steny.sZapasom)} шт.</b> (${fmtCel(r.steny.upakovok)} кор.)<br>
      Клей ориентировочно: <b>≈ ${fmt(r.kleyKg, 0)} кг</b> (${fmtCel(r.kleyMeshkov)} мешк. по 25 кг).
    </p>
  `;
}

async function skachatPdf() {
  const btn = $('pk-pdf');
  if (!posledniy1) return;
  btn.disabled = true;
  const staryy = btn.textContent;
  btn.textContent = 'Собираю PDF…';
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
    ]);
    const list1 = [
      { t: 'Расчёт плитки и список покупок', x: 105, y: 20, size: 7.2, zhirno: true },
      { t: `Чистая площадь: ${fmt(posledniy1.nettoM2, 2)} м²`, x: 14, y: 36, size: 4.8, sleva: true },
      { t: `Без запаса: ${fmtCel(posledniy1.baza)} шт. (целых ${fmtCel(posledniy1.celyh)}, резаных ${fmtCel(posledniy1.rezanyh)})`, x: 14, y: 46, size: 4.6, sleva: true },
      { t: `С запасом ${fmt(posledniy1.zapasPct, 0)} %: ${fmtCel(posledniy1.sZapasom)} шт. (${fmt(posledniy1.m2Pokupka, 2)} м²)`, x: 14, y: 56, size: 4.6, sleva: true, zhirno: true },
      { t: `Коробок по ${fmtCel(posledniy1.vUpak)} шт.: ${fmtCel(posledniy1.upakovok)} (всего ${fmtCel(posledniy1.shtukVItoge)} шт.)`, x: 14, y: 66, size: 4.6, sleva: true },
    ];
    if (posledniy2) {
      list1.push(
        { t: `Клей: ${fmt(posledniy2.kleyKg, 1)} кг (${fmtCel(posledniy2.kleyMeshkov)} мешк. по ${fmt(posledniy2.meshokKg, 0)} кг)`, x: 14, y: 80, size: 4.6, sleva: true },
        { t: `Затирка: ${fmt(posledniy2.zatirkaKg, 2)} кг (${fmtCel(posledniy2.zatirkaBanok)} бан. по ${fmt(posledniy2.bankaKg, 1)} кг)`, x: 14, y: 90, size: 4.6, sleva: true },
      );
    }
    list1.push(
      { d: 'M14 102H196', m: [0, 0, 1], stroke: '#888', lw: 0.4 },
      { t: 'Памятка перед покупкой:', x: 14, y: 114, size: 4.8, sleva: true, zhirno: true },
      { t: '1. Проверь один тон и номер партии на всех коробках.', x: 14, y: 124, size: 4.4, sleva: true },
      { t: '2. Оставь 2–3 целые плитки после ремонта про запас.', x: 14, y: 133, size: 4.4, sleva: true },
      { t: '3. Осмотри углы плиток в магазине на отсутствие сколов.', x: 14, y: 142, size: 4.4, sleva: true },
    );
    const bytes = await listyPdf([list1], [reg, bold], 'Расчёт плитки');
    savePdf(bytes, 'raschet-plitki.pdf', btn);
  } catch (e) {
    console.error(e);
  } finally {
    btn.disabled = false;
    btn.textContent = staryy;
  }
}

function initTest() {
  const el = $('pk-test');
  if (!el) return;
  let idx = 0;
  let verno = 0;
  let vsego = 0;
  let otvechen = false;

  const risuj = () => {
    otvechen = false;
    const z = VOPROSY_TEST[idx % VOPROSY_TEST.length];
    el.innerHTML = `
      <p class="sk-schet">${vsego ? `Верно: ${verno} из ${vsego}` : `Вопрос ${idx + 1} из ${VOPROSY_TEST.length}`}</p>
      <p class="mr-fraza">${esc(z.q)}</p>
      <div class="pk-test-var">
        ${z.v.map((t, i) => `<button type="button" class="btn" data-tv="${i}">${esc(t)}</button>`).join('')}
      </div>
      <p class="sk-itog" role="status"></p>
      <div class="sk-razbor" hidden></div>
      <p class="pk-knopki"><button type="button" class="btn primary" data-next="1" hidden>Следующий вопрос</button></p>
    `;
  };

  el.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tv]');
    if (btn && !otvechen) {
      schitaem('plitka');
      otvechen = true;
      const z = VOPROSY_TEST[idx % VOPROSY_TEST.length];
      const vybr = Number(btn.dataset.tv);
      vsego++;
      const ok = vybr === z.a;
      if (ok) verno++;
      btn.classList.add(ok ? 'pk-verno' : 'pk-neverno');
      const vernBtn = el.querySelector(`[data-tv="${z.a}"]`);
      if (vernBtn) vernBtn.classList.add('pk-verno');
      const itog = el.querySelector('.sk-itog');
      itog.textContent = ok ? 'Верно!' : 'Пока нет. Посмотрите пояснение ниже.';
      itog.className = `sk-itog ${ok ? 'da' : 'net'}`;
      const razbor = el.querySelector('.sk-razbor');
      razbor.textContent = z.h;
      razbor.hidden = false;
      el.querySelector('.sk-schet').textContent = `Верно: ${verno} из ${vsego}`;
      el.querySelector('[data-next]').hidden = false;
    }
    if (e.target.closest('[data-next]')) {
      idx = (idx + 1) % VOPROSY_TEST.length;
      risuj();
    }
  });

  risuj();
}

function init() {
  renderPovSpisok($('pk-pov-spisok'), povList, 'pov');
  renderPovSpisok($('pk-vyr-spisok'), vyrList, 'vyr');

  const root = $('plitka');
  if (!root) return;

  root.addEventListener('input', (e) => {
    schitaem('plitka');
    const kart = e.target.closest('.pk-ryad-kart');
    if (kart) {
      const tip = kart.dataset.tip;
      const i = Number(kart.dataset.i);
      const k = e.target.dataset.k;
      const arr = tip === 'pov' ? povList : vyrList;
      if (arr[i]) arr[i][k] = e.target.value;
    }
    if (e.target.id === 'pk-kz-s') e.target.dataset.svoy = '1';
    obnovit1();
    obnovit2();
    obnovit3();
    obnovit4();
    obnovit5();
  });

  root.addEventListener('change', () => {
    schitaem('plitka');
    obnovit1();
    obnovit2();
    obnovit3();
    obnovit4();
    obnovit5();
  });

  root.addEventListener('click', (e) => {
    if (e.target.id === 'pk-add-pov') {
      povList.push({ d: '2,0', sh: '2,5' });
      renderPovSpisok($('pk-pov-spisok'), povList, 'pov');
      obnovit1();
      obnovit4();
    }
    if (e.target.id === 'pk-add-vyr') {
      vyrList.push({ d: '0,7', sh: '2,0' });
      renderPovSpisok($('pk-vyr-spisok'), vyrList, 'vyr');
      obnovit1();
      obnovit4();
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      const kart = del.closest('.pk-ryad-kart');
      const tip = kart.dataset.tip;
      const i = Number(del.dataset.del);
      if (tip === 'pov' && povList.length > 1) {
        povList.splice(i, 1);
        renderPovSpisok($('pk-pov-spisok'), povList, 'pov');
      } else if (tip === 'vyr') {
        vyrList.splice(i, 1);
        renderPovSpisok($('pk-vyr-spisok'), vyrList, 'vyr');
      }
      obnovit1();
      obnovit4();
    }
  });

  $('pk-pdf')?.addEventListener('click', skachatPdf);

  obnovit1();
  obnovit2();
  obnovit3();
  obnovit4();
  obnovit5();
  initTest();
  gotovo('plitka');
}

init();
