// Страница «Размеры детской одежды»: одежда по росту и обхватам, обувь по стопе, шапка и варежки.
import {
  podborObuvi,
  podborOdezhd,
  podborShapki,
  podborVarezhek,
  razobratChislo,
} from './engine/razm.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const igra = 'razm';

function pokazatOdezhdu() {
  const rost = razobratChislo($('rz-rost').value);
  const pol = $('rz-pol').value;
  const grud = $('rz-grud').value.trim() ? razobratChislo($('rz-grud').value) : null;
  const taliya = $('rz-taliya').value.trim() ? razobratChislo($('rz-taliya').value) : null;
  const bedra = $('rz-bedra').value.trim() ? razobratChislo($('rz-bedra').value) : null;
  const out = $('rz-otvet');

  if ($('rz-grud').value.trim() && grud === null) {
    out.innerHTML = '<p>Проверьте обхват груди: напишите число в сантиметрах, например 58.</p>';
    return;
  }
  if ($('rz-taliya').value.trim() && taliya === null) {
    out.innerHTML = '<p>Проверьте обхват талии: напишите число в сантиметрах, например 53.</p>';
    return;
  }
  if ($('rz-bedra').value.trim() && bedra === null) {
    out.innerHTML = '<p>Проверьте обхват бёдер: напишите число в сантиметрах, например 62.</p>';
    return;
  }

  const r = podborOdezhd({ rost, pol, grud, taliya, bedra });
  if (r.oshibka) {
    out.innerHTML = `<p>${r.oshibka}</p>`;
    return;
  }

  const strokiMerok = [];
  if (r.poGrudi) strokiMerok.push(`по груди: <b>${r.poGrudi.rost}</b> (RU ${r.poGrudi.ru})`);
  if (r.poTalii) strokiMerok.push(`по талии: <b>${r.poTalii.rost}</b> (RU ${r.poTalii.ru})`);
  if (r.poBedram) strokiMerok.push(`по бёдрам: <b>${r.poBedram.rost}</b> (RU ${r.poBedram.ru})`);

  const sovetyHtml = r.estRaznye
    ? `<p class="rz-razno">Мерки попали в разные размеры (${strokiMerok.join(', ')}):</p><ul class="sk-shagi">${r.sovety
        .map((s) => `<li><b>${s.vid}:</b> размер <b>${s.razmer}</b> (RU ${s.ru}) – ${s.pochemu}.</li>`)
        .join('')}</ul>`
    : strokiMerok.length
      ? `<p>Все вписанные мерки сходятся с размером <b>${r.eu}</b>.</p>`
      : '<p>Если ребёнок крупнее или стройнее сверстников, допишите обхваты выше – проверим по груди, талии и бёдрам.</p>';

  out.innerHTML = `<p class="sk-itogo"><span>Размер по росту:</span> <b id="rz-itog-eu">${r.eu}</b> <span>(Россия: <b id="rz-itog-ru">${r.ru}</b>)</span></p><p class="rz-stroka">Возраст: <b>${r.vozrast}</b> · Буквенный: <b>${r.bukva}</b> · Для куртки лучше: <b>${r.kurtka}</b></p>${sovetyHtml}<p class="hint">У производителей мерки отличаются – перед покупкой сверьте таблицу на упаковке.</p>`;
}

function pokazatObuv() {
  const mm = razobratChislo($('rz-stopa').value);
  const zap = razobratChislo($('rz-zapas').value);
  const out = $('rz-obuv-otvet');
  const r = podborObuvi(mm, zap === null ? 7 : zap);
  if (r.oshibka) {
    out.innerHTML = `<p>${r.oshibka}</p>`;
    return;
  }
  out.innerHTML = `<p class="sk-itogo"><span>С запасом ${r.zapasMm} мм:</span> <b id="rz-obuv-eu">${r.euS}</b> <span>EU (метрика: <b id="rz-obuv-mm">${r.metrikaS}</b>)</span></p><p class="rz-stroka">Без запаса: <b>${r.metrikaBez} мм</b> (EU <b>${r.euBez}</b>) · Стелька от <b>${r.sZapasomMm} мм</b> · Группа: ${r.gruppa} · Носки по ГОСТ: <b>${r.nosok}</b></p>`;
}

function pokazatShapku() {
  const golova = razobratChislo($('rz-golova').value);
  const ladon = razobratChislo($('rz-ladon').value);
  const out = $('rz-shapka-otvet');
  const sh = podborShapki(golova);
  const vr = podborVarezhek(ladon);
  const chasti = [];
  if (sh.oshibka) chasti.push(`<p>Шапка: ${sh.oshibka}</p>`);
  else chasti.push(`<p class="sk-itogo"><span>Шапка:</span> <b id="rz-itog-shapka">${sh.razmer}</b> <span>(примерно ${sh.vozrast})</span></p>`);
  if (vr.oshibka) chasti.push(`<p>Варежки: ${vr.oshibka}</p>`);
  else chasti.push(`<p class="rz-stroka">Варежки: размер <b>${vr.razmer}</b> (международный: <b>${vr.mezhd}</b>, примерно ${vr.vozrast})</p>`);
  out.innerHTML = chasti.join('');
}

for (const id of ['rz-rost', 'rz-pol', 'rz-grud', 'rz-taliya', 'rz-bedra']) {
  $(id).addEventListener('input', () => { schitaem(igra); pokazatOdezhdu(); });
  $(id).addEventListener('change', () => { schitaem(igra); pokazatOdezhdu(); });
}
for (const id of ['rz-stopa', 'rz-zapas']) {
  $(id).addEventListener('input', () => { schitaem(igra); pokazatObuv(); });
  $(id).addEventListener('change', () => { schitaem(igra); pokazatObuv(); });
}
for (const id of ['rz-golova', 'rz-ladon']) {
  $(id).addEventListener('input', () => { schitaem(igra); pokazatShapku(); });
}

pokazatOdezhdu();
pokazatObuv();
pokazatShapku();
gotovo(igra);
