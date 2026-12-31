// Страница «Сроки сдачи отчётности 2027»: личный календарь, перенос срока, обзор по месяцам, выгрузка ICS и PDF.
import {
  dneySlovom,
  formatRu,
  formatSlovo,
  gruppirovatPoMesyacam,
  moiSroki,
  perenosSroka,
  sdelatIcs,
  sklonenie,
  srokiMesyaca,
} from './engine/srokot.js';
import { MESYACY } from './engine/srokot-slova.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem, zadachka } from './engine/zadachka.js';

const STORAGE_KEY = 'srokot-sdano-2027';
const el = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function chitatSdano() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function pisatSdano(obj) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // Без сохранения в приватном режиме.
  }
}

function segodnyaIso() {
  const now = new Date();
  const y = now.getFullYear();
  if (y === 2027) {
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '2027-01-11';
}

function tekVybor() {
  return {
    kto: el('sr-kto').value,
    rezhim: el('sr-rezhim').value,
    rab: el('sr-rab').checked,
    nds: el('sr-nds').checked,
  };
}

function zagruzitShrifty() {
  const load = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Не удалось загрузить шрифт для PDF');
    return new Uint8Array(await res.arrayBuffer());
  };
  return Promise.all([
    load('../../fonts/PTSans-Regular.ttf'),
    load('../../fonts/PTSans-Bold.ttf'),
  ]);
}

function stranicyPdf(spisok, zag) {
  const strPerList = 24;
  const listov = [];
  for (let i = 0; i < spisok.length; i += strPerList) {
    const chast = spisok.slice(i, i + strPerList);
    const items = [
      { t: zag, x: 105, y: 16, size: 6.2, zhirno: true },
      { t: `Лист ${Math.floor(i / strPerList) + 1}`, x: 105, y: 22.5, size: 3.8, c: '#555' },
    ];
    let y = 32;
    for (const z of chast) {
      const srok = `${z.srokFaktRu}${z.srokFakt !== z.srokZakon ? ' *' : ''}`;
      items.push({ d: `M12 ${y - 3.6}h4v4h-4Z`, m: [0, 0, 1], fill: 'none', stroke: '#222', lw: 0.35 });
      items.push({ t: srok, x: 19, y, size: 3.9, sleva: true, zhirno: true });
      items.push({ t: `${z.chto} (${z.period})`, x: 46, y, size: 3.9, sleva: true });
      items.push({ t: z.kuda, x: 184, y, size: 3.5, c: '#555' });
      items.push({ d: `M12 ${y + 2.8}L198 ${y + 2.8}`, m: [0, 0, 1], stroke: '#ddd', lw: 0.25 });
      y += 10.2;
    }
    items.push({ t: '* срок перенесён с выходного дня. Проверено 31.12.2026.', x: 12, y: 281, size: 3.6, sleva: true, c: '#555' });
    listov.push(items);
  }
  return listov;
}

function skachatFayl(blob, imya) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = imya;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function obnovitMoiSroki() {
  const vybor = tekVybor();
  const isNpd = vybor.rezhim === 'npd';
  el('sr-rab-wrap').classList.toggle('srot-hidden', isNpd);
  el('sr-nds-wrap').classList.toggle('srot-hidden', isNpd);

  const sdano = chitatSdano();
  const seg = segodnyaIso();
  const { spisok, blizhayshiy, vsego } = moiSroki(vybor, seg);

  let blizHtml = '';
  if (blizhayshiy) {
    const dneyTxt = blizhayshiy.ostalos === 0
      ? 'сегодня'
      : `осталось ${dneySlovom(blizhayshiy.ostalos)}`;
    blizHtml = `<div class="srot-bliz"><div class="hint">Ближайший срок (на ${formatRu(seg)})</div><div class="srot-bliz-nazv">${esc(blizhayshiy.srokFaktRu)} – ${esc(blizhayshiy.chto)}</div><div>${esc(blizhayshiy.period)} · ${esc(blizhayshiy.kuda)} · <span class="srot-bliz-dney">${dneyTxt}</span></div></div>`;
  }

  const gruppy = gruppirovatPoMesyacam(spisok);
  const mesHtml = gruppy.map((g, idx) => {
    const rows = g.items.map((z) => {
      const done = Boolean(sdano[z.id]);
      const per = z.srokFakt !== z.srokZakon ? ` (перенос с ${z.srokZakonRu})` : '';
      return `<li class="srot-item${done ? ' srot-sdano' : ''}"><input type="checkbox" data-sdano="${esc(z.id)}"${done ? ' checked' : ''} aria-label="Отметить как сдано: ${esc(z.chto)}"><div class="srot-item-telo"><span class="srot-item-data">${esc(z.srokFaktRu)}</span> – ${esc(z.chto)}<span class="srot-item-meta">${esc(z.period)} · ${esc(z.kuda)}${esc(per)}</span></div></li>`;
    }).join('');
    const cnt = `${g.items.length}\u00a0${sklonenie(g.items.length, 'срок', 'срока', 'сроков')}`;
    const nazv = g.nazvanie[0].toUpperCase() + g.nazvanie.slice(1);
    return `<details class="srot-mes"${idx === 0 ? ' open' : ''}><summary>${nazv} <span>${cnt}</span></summary><ul class="srot-spisok">${rows}</ul></details>`;
  }).join('');

  el('sr-otvet').innerHTML = `${blizHtml}<p>Подобрано <b>${vsego}</b>\u00a0${sklonenie(vsego, 'дата', 'даты', 'дат')} на 2027 год. Отметки «сдано» сохраняются только в вашем браузере.</p><div class="srot-knopki"><button type="button" class="btn primary" id="sr-pdf-btn">Скачать PDF А4</button><button type="button" class="btn" id="sr-ics-btn">Скачать .ics</button></div>${mesHtml}<p class="srot-prim" id="sr-eksp-msg"></p>`;

  el('sr-otvet').querySelectorAll('input[data-sdano]').forEach((cb) => {
    cb.addEventListener('change', () => {
      schitaem('srokot');
      const cur = chitatSdano();
      if (cb.checked) cur[cb.dataset.sdano] = 1;
      else delete cur[cb.dataset.sdano];
      pisatSdano(cur);
      cb.closest('.srot-item')?.classList.toggle('srot-sdano', cb.checked);
    });
  });

  el('sr-ics-btn')?.addEventListener('click', () => {
    schitaem('srokot');
    const ics = sdelatIcs(spisok, 'Сроки сдачи отчётности 2027');
    skachatFayl(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), 'sroki-otchetnosti-2027.ics');
    el('sr-eksp-msg').textContent = 'Файл календаря .ics готов (напоминание за 3 дня).';
  });

  el('sr-pdf-btn')?.addEventListener('click', async () => {
    schitaem('srokot');
    const msg = el('sr-eksp-msg');
    msg.textContent = 'Собираем PDF…';
    try {
      const shrifty = await zagruzitShrifty();
      const vse = stranicyPdf(spisok, 'Мои сроки отчётности на 2027 год');
      const bytes = await listyPdf(vse, shrifty, 'Сроки отчётности 2027');
      skachatFayl(new Blob([bytes], { type: 'application/pdf' }), 'moi-sroki-2027.pdf');
      msg.textContent = 'PDF готов.';
    } catch {
      msg.textContent = 'Не удалось собрать PDF. Попробуйте скачать готовый лист ниже.';
    }
  });
}

function obnovitPerenos() {
  const val = el('sr-data').value;
  const tip = el('sr-tip').value;
  const res = perenosSroka(val, tip);
  if (res.oshibka) {
    el('sr-perenos-otvet').innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }
  const kl = res.perenesen ? 'srot-perenos-itog' : 'srot-perenos-itog srot-perenos-ok';
  const zag = res.perenesen
    ? `Крайний срок: <b>${esc(formatSlovo(res.itog))}</b> (${esc(res.denItog)})`
    : `Без переноса: <b>${esc(formatSlovo(res.itog))}</b> (${esc(res.denItog)})`;
  el('sr-perenos-otvet').innerHTML = `<p class="${kl}">${zag}</p><p>${esc(res.prichina)}</p>`;
}

function obnovitMesyac() {
  const m = Number(el('sr-mesyac').value);
  const items = srokiMesyaca(m);
  if (!items.length) {
    el('sr-mesyac-otvet').innerHTML = `<p>В месяце «${esc(MESYACY[m - 1])}» общих сроков в этом списке нет.</p>`;
    return;
  }
  const rows = items.map((z) => {
    const per = z.srokFakt !== z.srokZakon ? `<br><span class="hint">перенос с ${esc(z.srokZakonRu)}</span>` : '';
    return `<tr><td class="srot-tabl-data">${esc(z.srokFaktRu)}${per}</td><td><b>${esc(z.chto)}</b><br><span class="hint">${esc(z.period)} · ${esc(z.kuda)}</span></td></tr>`;
  }).join('');
  el('sr-mesyac-otvet').innerHTML = `<div class="srot-tabl-wrap"><table class="srot-tabl"><thead><tr><th>Срок</th><th>Отчёт или платёж</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

const VOPROSY_TREN = [
  {
    v: '25 апреля 2027 года – воскресенье. На какую дату перенесётся сдача декларации по УСН для ИП за 2026 год?',
    o: '26.04.2027',
    norm: (s) => ['26.04.2027', '26.04', '26 апреля'].includes(s.trim().toLowerCase()),
    r: '<p>По п. 7 ст. 6.1 НК РФ срок переносится на ближайший следующий рабочий день – понедельник 26 апреля 2027 года.</p>',
  },
  {
    v: '31 декабря 2027 года – нерабочая пятница (перенос с 3 января). На какую дату перенесётся уведомление и уплата НДФЛ за 23–31 декабря?',
    o: '30.12.2027',
    norm: (s) => ['30.12.2027', '30.12', '30 декабря'].includes(s.trim().toLowerCase()),
    r: '<p>По Закону от 30.11.2026 № 363-ФЗ сроки налогов 28–31 декабря переносятся на предыдущий рабочий день – четверг 30 декабря 2027 года.</p>',
  },
  {
    v: 'До какого числа ООО на УСН сдают декларацию за 2026 год?',
    o: '25.03.2027',
    norm: (s) => ['25.03.2027', '25.03', '25 марта'].includes(s.trim().toLowerCase()),
    r: '<p>Для организаций срок сдачи декларации по УСН – 25 марта следующего года (четверг, без переноса).</p>',
  },
  {
    v: 'До какого числа ИП платят фиксированные страховые взносы за 2027 год (61 154 руб.)?',
    o: '28.12.2027',
    norm: (s) => ['28.12.2027', '28.12', '28 декабря'].includes(s.trim().toLowerCase()),
    r: '<p>Срок уплаты фиксированных взносов ИП – не позднее 28 декабря (вторник, рабочий день).</p>',
  },
  {
    v: 'До какого числа все ООО сдают годовую бухгалтерскую отчётность за 2026 год?',
    o: '31.03.2027',
    norm: (s) => ['31.03.2027', '31.03', '31 марта'].includes(s.trim().toLowerCase()),
    r: '<p>Годовая бухотчётность сдаётся в ГИР БО не позднее 31 марта 2027 года (среда).</p>',
  },
  {
    v: 'До какого числа ИП платят допвзнос 1 % с дохода свыше 300 000 руб. за 2026 год?',
    o: '01.07.2027',
    norm: (s) => ['01.07.2027', '01.07', '1.07', '1 июля', '01 июля'].includes(s.trim().toLowerCase()),
    r: '<p>Дополнительный взнос 1 % за 2026 год платят до 1 июля 2027 года (четверг).</p>',
  },
];

let trenIdx = 0;
function novayaZadacha() {
  const z = VOPROSY_TREN[trenIdx % VOPROSY_TREN.length];
  trenIdx++;
  return {
    vopros: `<p>${esc(z.v)}</p>`,
    verno: z.norm,
    otvet: z.o,
    razbor: z.r,
  };
}

// Подключаем события.
['sr-kto', 'sr-rezhim', 'sr-rab', 'sr-nds'].forEach((id) => {
  el(id)?.addEventListener('change', () => {
    schitaem('srokot');
    obnovitMoiSroki();
  });
});

['sr-data', 'sr-tip'].forEach((id) => {
  el(id)?.addEventListener('input', () => {
    schitaem('srokot');
    obnovitPerenos();
  });
  el(id)?.addEventListener('change', () => {
    schitaem('srokot');
    obnovitPerenos();
  });
});

el('sr-mesyac')?.addEventListener('change', () => {
  schitaem('srokot');
  obnovitMesyac();
});

// Первый рендер сразу при открытии.
obnovitMoiSroki();
obnovitPerenos();
obnovitMesyac();
if (el('sr-trenazher')) {
  zadachka(el('sr-trenazher'), 'srokot', novayaZadacha, 'например: 26.04.2027');
}

gotovo('srokot');
