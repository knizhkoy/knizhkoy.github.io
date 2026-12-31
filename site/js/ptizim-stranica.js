// Страница «Как помочь птицам зимой»: сборщик проекта с предпросмотром А4 и PDF,
// рассказ для класса, фильтр 40 продуктов, расчёт кормушки и викторина.
import {
  filtrProduktov,
  NACHALO,
  normOptions,
  peremeshatVarianty,
  pulyPredlozheniy,
  raschetKormushki,
  rasskazTekst,
  sobratRasskaz,
  stranicyProekta,
} from './engine/ptizim.js';
import { PTICY, VIKTORINA } from './engine/ptizim-slova.js';
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';
import { otkrytFoto } from './pick.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'pz-proekt-v1';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let fotoBytes = null;
let fotoDataUrl = '';
let dlinaRasskaza = 8;
let zameny = {};

function chitatPolya() {
  const pticy = [...document.querySelectorAll('#pz-pticy input[type="checkbox"]:checked')].map((el) => el.value);
  return normOptions({
    imya: $('pz-imya').value,
    klass: $('pz-klass').value,
    mesto: $('pz-mesto').value,
    kormushka: $('pz-kormushka').value,
    korm: $('pz-korm').value,
    pticy: pticy.length ? pticy : NACHALO.pticy,
    zametil: $('pz-zametil').value,
  });
}

function zapisatPolya(o) {
  $('pz-imya').value = o.imya ?? NACHALO.imya;
  $('pz-klass').value = o.klass ?? NACHALO.klass;
  $('pz-mesto').value = o.mesto ?? NACHALO.mesto;
  $('pz-kormushka').value = o.kormushka ?? NACHALO.kormushka;
  $('pz-korm').value = o.korm ?? NACHALO.korm;
  $('pz-zametil').value = o.zametil ?? NACHALO.zametil;
  const set = new Set(o.pticy ?? NACHALO.pticy);
  document.querySelectorAll('#pz-pticy input[type="checkbox"]').forEach((cb) => {
    cb.checked = set.has(cb.value);
  });
}

function risovatPticyGalki() {
  const wrap = $('pz-pticy');
  if (!wrap) return;
  const start = new Set(NACHALO.pticy);
  wrap.innerHTML = PTICY.map(
    (p) => `<label class="pz-gal"><input type="checkbox" value="${p.id}"${start.has(p.id) ? ' checked' : ''}> <span>${esc(p.name)}</span></label>`,
  ).join('');
}

function risovatProekt() {
  const o = chitatPolya();
  const pages = stranicyProekta(o, Boolean(fotoBytes));
  const nazv = [
    '1. Обложка',
    '2. Кто зимует',
    '3. Почему трудно',
    '4. Моя кормушка',
    '5. Что можно и нельзя',
    '6. Наблюдения',
    '7. Мой вывод',
  ];
  const imgTag = fotoDataUrl
    ? `<image href="${fotoDataUrl}" x="37" y="94" width="136" height="98" preserveAspectRatio="xMidYMid slice"/>`
    : '';
  $('pz-preview').innerHTML = pages
    .map((list, i) => `<div class="pz-stranica"><p class="pz-stranica-nom">${nazv[i]}</p><svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg"><rect width="210" height="297" fill="#fff"/>${i === 0 ? imgTag : ''}${vSvg(list)}</svg></div>`)
    .join('');
  $('pz-itog-stroka').textContent = `Готово: 7 страниц А4. ${o.imya}, ${o.klass}, кормушка ${o.mestoTekst}.`;
}

function risovatRasskaz() {
  const o = chitatPolya();
  const predl = sobratRasskaz(o, dlinaRasskaza, zameny);
  const wrap = $('pz-rasskaz-list');
  wrap.innerHTML = predl
    .map((s, i) => `<li><span>${i + 1}. ${esc(s)}</span><button type="button" class="btn" data-pz-zam="${i}">Другой вариант</button></li>`)
    .join('');
  $('pz-rasskaz-schet').textContent = `В рассказе предложений: ${predl.length}`;
}

function risovatEdu() {
  const tip = $('pz-eda-tip').value;
  const poisk = $('pz-eda-poisk').value;
  const list = filtrProduktov(tip, poisk);
  const metki = {
    mozhno: ['Можно', 'pz-mozhno'],
    ponemnogu: ['Понемногу', 'pz-ponemnogu'],
    nelzya: ['Нельзя', 'pz-nelzya'],
  };
  $('pz-eda-schet').textContent = `Показано продуктов: ${list.length}`;
  $('pz-eda-spisok').innerHTML = list.length
    ? list
      .map((p) => {
        const [label, cls] = metki[p.tip];
        return `<div class="pz-eda-card ${cls}"><span class="pz-eda-badge">${label}</span><div><strong>${esc(p.name)}</strong></div><p>Кому: ${esc(p.komu)}.</p><p>${esc(p.pochemu)}</p></div>`;
      })
      .join('')
    : '<p>Ничего не найдено. Попробуйте другое слово, например «семечки» или «хлеб».</p>';
}

function risovatKormushku() {
  const id = $('pz-korm-vid').value;
  const km = raschetKormushki(id);
  const svgMap = {
    korobka: `<svg class="pz-korm-svg" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема кормушки из коробки"><polygon points="80,60 130,30 180,60" fill="#e6f2eb" stroke="#1f5e3b" stroke-width="2"/><rect x="80" y="60" width="100" height="130" fill="#fffdf3" stroke="#1f5e3b" stroke-width="2"/><rect x="95" y="100" width="70" height="62" rx="4" fill="#d9ecff" stroke="#1f5e3b" stroke-width="2"/><line x1="80" y1="162" x2="180" y2="162" stroke="#c4183c" stroke-width="1.5" stroke-dasharray="4 3"/><line x1="130" y1="12" x2="130" y2="30" stroke="#444" stroke-width="2"/><text x="190" y="178" font-size="11" fill="#c4183c" font-family="PT Sans, sans-serif">30 мм</text><text x="190" y="135" font-size="11" fill="#1f5e3b" font-family="PT Sans, sans-serif">70×90 мм</text><text x="130" y="210" font-size="11" text-anchor="middle" fill="#333" font-family="PT Sans, sans-serif">Дно 100×100 мм, высота 200 мм</text></svg>`,
    butylka: `<svg class="pz-korm-svg" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема кормушки из бутылки"><rect x="118" y="18" width="24" height="14" rx="2" fill="#1f5e3b"/><path d="M118 32 L92 66 L92 184 Q92 194 102 194 L158 194 Q168 194 168 184 L168 66 L142 32 Z" fill="#eef6fb" stroke="#1f5e3b" stroke-width="2"/><rect x="102" y="96" width="56" height="68" rx="6" fill="#fffdf3" stroke="#1f5e3b" stroke-width="2"/><line x1="76" y1="168" x2="184" y2="168" stroke="#8d6e4c" stroke-width="4" stroke-linecap="round"/><text x="180" y="132" font-size="11" fill="#1f5e3b" font-family="PT Sans, sans-serif">80×100 мм</text><text x="180" y="186" font-size="11" fill="#c4183c" font-family="PT Sans, sans-serif">бортик 30 мм</text><text x="130" y="212" font-size="11" text-anchor="middle" fill="#333" font-family="PT Sans, sans-serif">Жёрдочка 160 мм</text></svg>`,
    doshchechki: `<svg class="pz-korm-svg" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема деревянной кормушки"><polygon points="35,92 130,36 225,92" fill="#d9a66c" stroke="#5c3d1e" stroke-width="2"/><rect x="64" y="92" width="10" height="82" fill="#c48f52" stroke="#5c3d1e" stroke-width="1.5"/><rect x="186" y="92" width="10" height="82" fill="#c48f52" stroke="#5c3d1e" stroke-width="1.5"/><rect x="54" y="160" width="152" height="22" fill="#e6c396" stroke="#5c3d1e" stroke-width="2"/><text x="130" y="205" font-size="11" text-anchor="middle" fill="#333" font-family="PT Sans, sans-serif">Дно 220×180 мм, бортик 30 мм, крыша 260×140 мм</text></svg>`,
  };
  $('pz-korm-otvet').innerHTML = `
    <p class="pz-korm-opasno">Безопасность: ${esc(km.bezopasnost)}</p>
    ${svgMap[km.id] ?? ''}
    <div class="sk-shirokaya"><table class="sheets pz-tablica">
      <thead><tr><th>Деталь</th><th>Размер</th></tr></thead>
      <tbody>${km.detali.map(([n, v]) => `<tr><td>${esc(n)}</td><td><strong>${esc(v)}</strong></td></tr>`).join('')}</tbody>
    </table></div>
    <h3>Что понадобится</h3>
    <ul>${km.materialy.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
    <h3>Порядок работы</h3>
    <ol>${km.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
  `;
}

async function obrabotatFoto(file) {
  if (!file) return;
  const info = $('pz-foto-info');
  info.textContent = 'Подготавливаем снимок на вашем устройстве...';
  try {
    const bmp = await otkrytFoto(file);
    const maxSide = 1600;
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * scale));
    c.height = Math.max(1, Math.round(bmp.height * scale));
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    if (typeof bmp.close === 'function') bmp.close();
    const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.86));
    fotoBytes = new Uint8Array(await blob.arrayBuffer());
    fotoDataUrl = c.toDataURL('image/jpeg', 0.72);
    info.textContent = `Снимок добавлен (${c.width} × ${c.height} пикс.). Он остаётся только на вашем устройстве.`;
    risovatProekt();
  } catch {
    info.textContent = 'Не удалось открыть этот файл. Выберите обычный снимок JPG или PNG.';
  }
}

async function skachatPdfProekta(btn) {
  schitaem('ptizim');
  const st = $('pz-save-status');
  st.textContent = 'Собираем PDF из 7 страниц...';
  btn.disabled = true;
  try {
    const o = chitatPolya();
    const pages = stranicyProekta(o, Boolean(fotoBytes));
    const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
    const fony = fotoBytes ? { 0: { jpg: fotoBytes, x: 37, y: 94, w: 136, h: 98 } } : {};
    const bytes = await listyPdf(pages, [new Uint8Array(reg), new Uint8Array(bold)], `Как помочь птицам зимой – ${o.imya}`, fony);
    savePdf(bytes, 'kak-pomoch-pticam-zimoy.pdf', btn);
    st.textContent = 'PDF готов и передан на скачивание.';
  } catch {
    st.textContent = 'Не удалось собрать PDF. Попробуйте обновить страницу или скачать рассказ текстом.';
  } finally {
    btn.disabled = false;
  }
}

function skachatTekst() {
  schitaem('ptizim');
  const o = chitatPolya();
  const text = rasskazTekst(o, dlinaRasskaza, zameny);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: 'rasskaz-pticy-zimoy.txt' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('pz-save-status').textContent = 'Рассказ сохранён в текстовом файле.';
}

function zapomnit() {
  try {
    const o = chitatPolya();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      imya: o.imya,
      klass: o.klass,
      mesto: o.mesto,
      kormushka: o.kormushka,
      korm: o.korm,
      pticy: o.pticy,
      zametil: o.zametil,
    }));
    $('pz-save-status').textContent = 'Сохранено на этом устройстве. Кнопка «Стереть» удалит запись.';
  } catch {
    $('pz-save-status').textContent = 'Браузер не разрешил сохранить данные локально.';
  }
}

function steret() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  fotoBytes = null;
  fotoDataUrl = '';
  $('pz-foto').value = '';
  $('pz-foto-info').textContent = 'Без снимка на обложке останется рамка «наклей фото или нарисуй».';
  zameny = {};
  zapisatPolya(NACHALO);
  risovatProekt();
  risovatRasskaz();
  $('pz-save-status').textContent = 'Сохранённые данные удалены. Показан стартовый образец.';
}

function obnovitVse() {
  schitaem('ptizim');
  risovatProekt();
  risovatRasskaz();
}

function zapustit() {
  risovatPticyGalki();
  ['pz-imya', 'pz-klass', 'pz-mesto', 'pz-kormushka', 'pz-korm', 'pz-zametil'].forEach((id) => {
    $(id).addEventListener('input', obnovitVse);
    $(id).addEventListener('change', obnovitVse);
  });
  $('pz-pticy').addEventListener('change', obnovitVse);
  $('pz-foto').addEventListener('change', (e) => {
    schitaem('ptizim');
    obrabotatFoto(e.target.files?.[0]);
  });
  $('pz-foto-ubrat').addEventListener('click', () => {
    fotoBytes = null;
    fotoDataUrl = '';
    $('pz-foto').value = '';
    $('pz-foto-info').textContent = 'Снимок убран. На обложке осталась рамка.';
    risovatProekt();
  });
  $('pz-pdf').addEventListener('click', (e) => skachatPdfProekta(e.currentTarget));
  $('pz-txt').addEventListener('click', skachatTekst);
  $('pz-zapomnit').addEventListener('click', zapomnit);
  $('pz-steret').addEventListener('click', steret);

  $('pz-dlina').addEventListener('change', () => {
    schitaem('ptizim');
    dlinaRasskaza = Number($('pz-dlina').value) || 8;
    zameny = {};
    risovatRasskaz();
  });
  $('pz-rasskaz-list').addEventListener('click', (e) => {
    const idx = e.target.closest('[data-pz-zam]')?.dataset.pzZam;
    if (idx === undefined) return;
    schitaem('ptizim');
    const puly = pulyPredlozheniy(chitatPolya());
    zameny[idx] = ((zameny[idx] ?? 0) + 1) % puly[0].length;
    risovatRasskaz();
  });

  $('pz-eda-tip').addEventListener('change', () => { schitaem('ptizim'); risovatEdu(); });
  $('pz-eda-poisk').addEventListener('input', () => { schitaem('ptizim'); risovatEdu(); });
  $('pz-korm-vid').addEventListener('change', () => { schitaem('ptizim'); risovatKormushku(); });

  // Тренажёр (викторина по правилам зимней подкормки)
  if ($('tr-pole')) {
    trenazher({
      vzyat: () => VIKTORINA.slice(0, 8),
      shag: (d) => {
        if (d.k > 0) return null;
        return {
          pole: `<p class="mr-fraza">${d.q.fraza}</p>`,
          vopros: esc(d.q.vopros),
          v: peremeshatVarianty(d.q, VIKTORINA.indexOf(d.q)),
        };
      },
      karta: (q) => `<p><strong>${esc(q.v[q.verno])}</strong></p><p>${esc(q.h)}</p>`,
      imya: (q) => q.vopros,
      nachali: () => schitaem('ptizim'),
    });
  }

  risovatProekt();
  risovatRasskaz();
  risovatEdu();
  risovatKormushku();
  gotovo('ptizim');
}

zapustit();
