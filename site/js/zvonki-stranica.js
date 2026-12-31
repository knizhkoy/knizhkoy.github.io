// Страница «Расписание звонков»: составление расписания, живой таймер до звонка, проверка СанПиН, PDF-печать и тренажёр.
import { cfgIzSsylki, dlitSlovo, proveritNormy, seychas, sostavit, ssylkaIzCfg, vMin, vTablicu, zagotovka, ZAGOTOVKI } from './engine/zvonki.js';
import { CVETA, VIDY_PDF, VOPROSY_BANK } from './engine/zvonki-slova.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { shirina } from './engine/shirina.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);

let tekushchiyCfg = { ...zagotovka('u40-830') };
let svoiPeremeny = false;
let massivPeremen = [];
let zvukVkl = false;
let posledniyZvonok = '';
let audioCtx = null;
let shriftyCache = null;

function proigratZvonok() {
  if (!zvukVkl) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    [0, 0.35].forEach((offset) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.25, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.32);
    });
  } catch { /* аудио недоступно в старом окружении */ }
}

function zagrCfgVFormu(cfg) {
  $('zk-nachalo').value = cfg.nachalo;
  const dlStr = String(cfg.dlina);
  const dlSel = $('zk-dlina-sel');
  if (['30', '35', '40', '45'].includes(dlStr)) {
    dlSel.value = dlStr;
    $('zk-dlina-svoya-wrap').hidden = true;
  } else {
    dlSel.value = 'svoya';
    $('zk-dlina-svoya-wrap').hidden = false;
    $('zk-dlina-svoya').value = dlStr;
  }
  $('zk-chislo').value = String(cfg.chislo);
  $('zk-klass').value = cfg.klass ?? '2-11';
  $('zk-peremena').value = String(cfg.peremena ?? 10);
  $('zk-bp').value = String(cfg.bolshayaPosle ?? 0);
  $('zk-bd').value = String(cfg.bolshayaDlina ?? 20);
  $('zk-b2').checked = Boolean(cfg.bolshaya2);
  $('zk-s2').checked = Boolean(cfg.smena2);
  $('zk-s2-polya').hidden = !cfg.smena2;
  $('zk-s2-nach').value = cfg.s2Nachalo ?? '13:30';
  $('zk-s2-dlina').value = String(cfg.s2Dlina ?? cfg.dlina);
  $('zk-s2-chislo').value = String(cfg.s2Chislo ?? cfg.chislo);
  $('zk-s2-per').value = String(cfg.s2Peremena ?? 10);
  $('zk-s2-bp').value = String(cfg.s2BolshayaPosle ?? 3);
  $('zk-s2-bd').value = String(cfg.s2BolshayaDlina ?? 20);
  if (Array.isArray(cfg.peremeny) && cfg.peremeny.length) {
    svoiPeremeny = true;
    massivPeremen = [...cfg.peremeny];
    $('zk-svoi-gal').checked = true;
  } else {
    svoiPeremeny = false;
    massivPeremen = [];
    $('zk-svoi-gal').checked = false;
  }
  risovatSvoiPolya();
}

function chitatCfgIzFormy() {
  const dlSel = $('zk-dlina-sel').value;
  const dlina = dlSel === 'svoya' ? Number($('zk-dlina-svoya').value) : Number(dlSel);
  const chislo = Number($('zk-chislo').value);
  const cfg = {
    nachalo: $('zk-nachalo').value.trim(),
    dlina,
    chislo,
    peremena: Number($('zk-peremena').value),
    bolshayaPosle: Number($('zk-bp').value),
    bolshayaDlina: Number($('zk-bd').value),
    bolshaya2: $('zk-b2').checked,
    klass: $('zk-klass').value,
    smena2: $('zk-s2').checked,
    s2Nachalo: $('zk-s2-nach').value.trim(),
    s2Dlina: Number($('zk-s2-dlina').value),
    s2Chislo: Number($('zk-s2-chislo').value),
    s2Peremena: Number($('zk-s2-per').value),
    s2BolshayaPosle: Number($('zk-s2-bp').value),
    s2BolshayaDlina: Number($('zk-s2-bd').value),
  };
  if (svoiPeremeny) {
    cfg.peremeny = Array.from({ length: Math.max(0, chislo - 1) }, (_, i) => Number(massivPeremen[i] ?? cfg.peremena));
  }
  return cfg;
}

function risovatSvoiPolya() {
  const box = $('zk-svoi-box');
  if (!svoiPeremeny) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  const n = Math.max(0, Number($('zk-chislo').value) - 1);
  if (!n) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  const def = Number($('zk-peremena').value) || 10;
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const val = massivPeremen[i] ?? def;
    return `<label>После ${i + 1}-го урока (мин) <input type="number" min="0" max="120" data-per="${i}" value="${esc(val)}"></label>`;
  }).join('');
}

function htmlTablicy(sm, zag) {
  const rows = sm.uroki.map((u) => {
    const cls = u.bolshaya ? ' class="zk-bolshaya"' : '';
    const per = u.peremena ? (u.bolshaya ? `${u.peremena}\u00a0мин (бол.)` : `${u.peremena}\u00a0мин`) : '–';
    return `<tr${cls}><td>${u.n}</td><td>${u.nachStr}</td><td>${u.konStr}</td><td>${per}</td></tr>`;
  }).join('');
  return `${zag ? `<p class="zk-smena-zag">${esc(zag)}</p>` : ''}` +
    `<div class="zk-tabl-wrap"><table class="zk-tabl"><thead><tr><th>Урок</th><th>Начало</th><th>Конец</th><th>Перем.</th></tr></thead><tbody>${rows}</tbody></table></div>` +
    `<p class="zk-itog-stroka">Конец уроков: ${sm.konecStr} (всего в школе ${dlitSlovo(sm.vsegoMin)}: уроки ${dlitSlovo(sm.vsegoUrokov)}, перемены ${dlitSlovo(sm.vsegoPeremen)}).</p>`;
}

function obnovit() {
  tekushchiyCfg = chitatCfgIzFormy();
  const rasp = sostavit(tekushchiyCfg);
  const otv = $('zk-otvet');
  const normyBox = $('zk-normy');
  if (rasp.oshibka) {
    otv.innerHTML = `<p class="zk-itog-stroka" style="color:#c4183c">${esc(rasp.oshibka)}</p>`;
    normyBox.innerHTML = `<li class="zk-oshibka">${esc(rasp.oshibka)}</li>`;
    obnovitChasy(rasp);
    return;
  }
  const shkola = $('zk-shkola').value.trim();
  const klassTxt = $('zk-klass-txt').value.trim();
  const zag = [shkola, klassTxt].filter(Boolean).join(' – ');
  let html = zag ? `<p class="zk-smena-zag">${esc(zag)}</p>` : '';
  html += htmlTablicy(rasp, rasp.smena2 ? '1-я смена' : '');
  if (rasp.smena2) {
    html += htmlTablicy(rasp.smena2, '2-я смена');
  }
  otv.innerHTML = html;

  const prov = proveritNormy(rasp);
  normyBox.innerHTML = prov.zamechaniya.map((z) => {
    const cls = z.uroven === 'oshibka' ? 'zk-oshibka' : z.uroven === 'sovet' ? 'zk-sovet' : '';
    return `<li class="${cls}">${esc(z.tekst)}<span class="zk-normy-punkt">${esc(z.punkt)}</span></li>`;
  }).join('');

  obnovitChasy(rasp);
}

function obnovitChasy(rasp = sostavit(tekushchiyCfg)) {
  const now = new Date();
  const tekMin = now.getHours() * 60 + now.getMinutes();
  const tekSek = now.getSeconds();
  const st = seychas(rasp, tekMin, tekSek);
  $('zk-chasy-status').textContent = st.zagolovok;
  $('zk-chasy-vremya').textContent = st.doZvonkaStr;
  $('zk-chasy-pod').textContent = `${st.podrobno} (сейчас ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')})`;
  $('zk-polosa-z').style.width = `${Math.round((st.progress ?? 0) * 100)}%`;

  const klyuch = `${st.vid}-${st.smena}-${st.nomer}`;
  if (posledniyZvonok && posledniyZvonok !== klyuch && (st.vid === 'urok' || st.vid === 'peremena')) {
    proigratZvonok();
  }
  posledniyZvonok = klyuch;
}

/* ---------- Генерация PDF через listyPdf ---------- */
const ln = (x1, y1, x2, y2, lw = 0.3, c = '#222222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const rc = (x, y, w, h, fill = 'none', lw = 0, stroke = '#222222') => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke, lw } : {}) });
const tx = (t, x, y, size, c = '#222222', zhirno = true, sleva = false) => ({ t: String(t), x, y, size, c, zhirno, sleva });

function tablicaPdf(x, y, shir, vys, stroki, cvet, { size = 4.6, shapka = 9, shs = 4, pustyePredmety = false } = {}) {
  const W = shir.reduce((a, b) => a + b, 0);
  const out = [rc(x, y, W, shapka, cvet.shapka, 0)];
  let q = y;
  stroki.forEach((s, i) => {
    const h = i ? vys : shapka;
    if (i && i % 2 === 0) out.push(rc(x, q, W, h, cvet.poloska, 0));
    let a = x;
    s.forEach((val, j) => {
      const m = i ? size : shs;
      const str = String(val);
      if (str) {
        const k = Math.min(1, (shir[j] - 2.5) / Math.max(1, shirina(str, m, true)));
        const c = i && str.includes('бол.') ? cvet.akcent : cvet.tekst;
        out.push(tx(str, a + shir[j] / 2, q + h / 2 + m * 0.35, m * k, c, !pustyePredmety || i === 0 || j < 3));
      }
      a += shir[j];
    });
    q += h;
  });
  let a = x;
  for (const w of [...shir, 0]) {
    out.push(ln(a, y, a, q, 0.3, cvet.ramka));
    a += w;
  }
  q = y;
  stroki.forEach((_, i) => {
    out.push(ln(x, q, x + W, q, i < 2 ? 0.5 : 0.3, cvet.ramka));
    q += i ? vys : shapka;
  });
  out.push(ln(x, q, x + W, q, 0.5, cvet.ramka));
  return { chasti: out, niz: q };
}

function strokiIzSmeny(sm, short = false, predmety = false) {
  if (predmety) {
    return [
      ['Ур.', 'Время', 'Предмет'],
      ...sm.uroki.map((u) => [`${u.n}`, `${u.nachStr}–${u.konStr}`, '']),
    ];
  }
  if (short) {
    return [
      ['Ур.', 'Время', 'Пер.'],
      ...sm.uroki.map((u) => [`${u.n}`, `${u.nachStr}–${u.konStr}`, u.peremena ? `${u.peremena}` : '–']),
    ];
  }
  return [
    ['Урок', 'Начало', 'Конец', 'Перемена'],
    ...sm.uroki.map((u) => [`${u.n}`, u.nachStr, u.konStr, u.peremena ? (u.bolshaya ? `${u.peremena} мин (бол.)` : `${u.peremena} мин`) : 'конец']),
  ];
}

function sobratListyPdf(rasp, vid, cvet, zag) {
  const title = zag || 'Расписание звонков';
  if (vid === 'stena') {
    const sm = rasp;
    const hRow = Math.min(20, Math.floor(195 / sm.chislo));
    const t = tablicaPdf(14, 42, [26, 46, 46, 64], hRow, strokiIzSmeny(sm), cvet, { size: 6.4, shapka: 13, shs: 5.2 });
    return [[
      tx(title, 105, 22, title.length > 30 ? 7.4 : 9, cvet.tekst),
      tx(`Начало: ${sm.nachaloStr}   Окончание: ${sm.konecStr}`, 105, 32, 5.2, cvet.akcent),
      ...t.chasti,
      tx(`Уроков: ${sm.chislo}, длительность ${sm.dlina} мин, всего в школе ${dlitSlovo(sm.vsegoMin)}`, 105, Math.min(278, t.niz + 12), 4.8, cvet.tekst),
    ]];
  }
  if (vid === 'parta') {
    const out = [tx(title, 105, 16, 6.2, cvet.tekst)];
    const cw = 89; const ch = 122; const gx = 8; const gy = 10;
    const hRow = Math.min(11, Math.floor(82 / rasp.chislo));
    for (let i = 0; i < 4; i++) {
      const cx = 12 + (i % 2) * (cw + gx);
      const cy = 24 + Math.floor(i / 2) * (ch + gy);
      out.push(rc(cx, cy, cw, ch, '#ffffff', 0.4, cvet.ramka));
      out.push(tx(title, cx + cw / 2, cy + 10, 4.4, cvet.akcent));
      out.push(...tablicaPdf(cx + 4, cy + 16, [14, 49, 18], hRow, strokiIzSmeny(rasp, true), cvet, { size: 4.1, shapka: 7.5, shs: 3.6 }).chasti);
    }
    return [out];
  }
  if (vid === 'dnevnik') {
    const out = [tx(`${title}: карточки в дневник`, 105, 14, 5.4, cvet.tekst)];
    const cw = 89; const ch = 60; const gx = 8; const gy = 5;
    const hRow = Math.min(5.8, (ch - 15) / rasp.chislo);
    for (let i = 0; i < 8; i++) {
      const cx = 12 + (i % 2) * (cw + gx);
      const cy = 20 + Math.floor(i / 2) * (ch + gy);
      out.push(rc(cx, cy, cw, ch, '#ffffff', 0.35, cvet.ramka));
      out.push(tx(title, cx + cw / 2, cy + 6.5, 3.8, cvet.akcent));
      out.push(...tablicaPdf(cx + 4, cy + 9, [14, 49, 18], hRow, strokiIzSmeny(rasp, true), cvet, { size: 3.4, shapka: 5.5, shs: 3.2 }).chasti);
    }
    return [out];
  }
  if (vid === 'zakladka') {
    const out = [tx('Вырежи закладки по рамкам', 105, 15, 5.4, cvet.tekst)];
    const cw = 58; const ch = 248; const gx = 6;
    const hRow = Math.min(30, Math.floor(195 / rasp.chislo));
    for (let i = 0; i < 3; i++) {
      const cx = 12 + i * (cw + gx);
      const cy = 24;
      out.push(rc(cx, cy, cw, ch, '#ffffff', 0.45, cvet.ramka));
      out.push(rc(cx, cy, cw, 22, cvet.shapka, 0.35, cvet.ramka));
      out.push(tx('Звонки', cx + cw / 2, cy + 10, 5.4, cvet.tekst));
      out.push(tx(`${rasp.dlina} мин`, cx + cw / 2, cy + 17, 4.2, cvet.akcent));
      out.push(...tablicaPdf(cx + 3, cy + 28, [10, 31, 11], hRow, strokiIzSmeny(rasp, true), cvet, { size: 3.5, shapka: 7, shs: 3.2 }).chasti);
      out.push(tx(`Конец: ${rasp.konecStr}`, cx + cw / 2, cy + ch - 10, 4.2, cvet.tekst));
    }
    return [out];
  }
  if (vid === 'dve') {
    const sm2 = rasp.smena2;
    const hRow = Math.min(26, Math.floor(195 / Math.max(rasp.chislo, sm2.chislo)));
    const t1 = tablicaPdf(12, 42, [14, 48, 28], hRow, strokiIzSmeny(rasp, true), cvet, { size: 4.3, shapka: 9.5, shs: 4 });
    const t2 = tablicaPdf(108, 42, [14, 48, 28], hRow, strokiIzSmeny(sm2, true), cvet, { size: 4.3, shapka: 9.5, shs: 4 });
    return [[
      tx(title, 105, 20, 7.6, cvet.tekst),
      tx('1-я смена', 57, 36, 5.4, cvet.akcent),
      tx('2-я смена', 153, 36, 5.4, cvet.akcent),
      ...t1.chasti,
      ...t2.chasti,
      tx(`1-я: ${rasp.nachaloStr}–${rasp.konecStr}`, 57, t1.niz + 10, 4.4, cvet.tekst),
      tx(`2-я: ${sm2.nachaloStr}–${sm2.konecStr}`, 153, t2.niz + 10, 4.4, cvet.tekst),
    ]];
  }
  // predmety
  const hRow = Math.min(20, Math.floor(195 / rasp.chislo));
  const t = tablicaPdf(12, 40, [16, 44, 126], hRow, strokiIzSmeny(rasp, false, true), cvet, { size: 4.9, shapka: 11, shs: 4.6, pustyePredmety: true });
  return [[
    tx(`${title} – с предметами`, 105, 21, 7.2, cvet.tekst),
    tx('Впиши название урока в правый столбец', 105, 30, 4.6, cvet.akcent),
    ...t.chasti,
  ]];
}

async function skachatPdf() {
  const btn = $('zk-pdf-btn');
  const st = $('zk-pechat-st');
  const rasp = sostavit(tekushchiyCfg);
  if (rasp.oshibka) {
    st.textContent = rasp.oshibka;
    return;
  }
  if ($('zk-pdf-vid').value === 'dve' && !rasp.smena2) {
    st.textContent = 'Для этого листа сначала добавьте вторую смену в настройках выше.';
    return;
  }
  btn.disabled = true;
  st.textContent = 'Собираю PDF...';
  try {
    if (!shriftyCache) {
      const [r1, r2] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
        fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
      ]);
      shriftyCache = [new Uint8Array(r1), new Uint8Array(r2)];
    }
    const vid = $('zk-pdf-vid').value;
    const cvetId = $('zk-pdf-cvet').value;
    const cvet = CVETA.find((c) => c.id === cvetId) ?? CVETA[0];
    const shkola = $('zk-shkola').value.trim();
    const klassTxt = $('zk-klass-txt').value.trim();
    const zag = [shkola, klassTxt].filter(Boolean).join(' – ');
    const listy = sobratListyPdf(rasp, vid, cvet, zag);
    const bytes = await listyPdf(listy, shriftyCache, zag || 'Расписание звонков');
    savePdf(bytes, `raspisanie-zvonkov-${vid}.pdf`, btn);
    st.textContent = 'PDF готов.';
  } catch (e) {
    st.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.';
    console.error(e);
  } finally {
    btn.disabled = false;
  }
}

/* ---------- Тренажёр («Проверьте себя») ---------- */
function zapustitTrenazher() {
  const box = $('zk-tren');
  let i = 0;
  let verno = 0;
  let otvecheno = false;

  const risovat = () => {
    const q = VOPROSY_BANK[i];
    otvecheno = false;
    box.innerHTML =
      `<p class="sk-schet">Вопрос ${i + 1} из ${VOPROSY_BANK.length} (верно: ${verno})</p>` +
      `<p class="mr-fraza">${esc(q.vopros)}</p>` +
      `<div class="zk-var-k">${q.varianty.map((v, idx) => `<button type="button" class="btn" data-zv="${idx}">${esc(v)}</button>`).join('')}</div>` +
      `<p class="sk-itog" id="zk-tr-itog" role="status"></p>` +
      `<div class="sk-razbor" id="zk-tr-razbor" hidden></div>` +
      `<p class="zk-knopki"><button type="button" class="btn" id="zk-tr-dalshe" hidden>Следующий вопрос</button></p>`;
  };

  box.addEventListener('click', (e) => {
    const vBtn = e.target.closest('[data-zv]');
    if (vBtn && !otvecheno) {
      schitaem('zvonki');
      otvecheno = true;
      const idx = Number(vBtn.dataset.zv);
      const q = VOPROSY_BANK[i];
      const ok = idx === q.verno;
      if (ok) verno++;
      const itog = $('zk-tr-itog');
      itog.textContent = ok ? 'Верно.' : `Неверно. Правильный ответ: ${q.varianty[q.verno]}.`;
      itog.className = `sk-itog ${ok ? 'da' : 'net'}`;
      const razbor = $('zk-tr-razbor');
      razbor.textContent = q.razbor;
      razbor.hidden = false;
      const d = $('zk-tr-dalshe');
      d.textContent = i + 1 < VOPROSY_BANK.length ? 'Следующий вопрос' : 'Начать заново';
      d.hidden = false;
      box.querySelector('.sk-schet').textContent = `Вопрос ${i + 1} из ${VOPROSY_BANK.length} (верно: ${verno})`;
      return;
    }
    if (e.target.closest('#zk-tr-dalshe')) {
      if (i + 1 < VOPROSY_BANK.length) i++;
      else { i = 0; verno = 0; }
      risovat();
    }
  });

  risovat();
}

/* ---------- Инициализация ---------- */
const izUrl = cfgIzSsylki(location.search);
if (izUrl) tekushchiyCfg = { ...tekushchiyCfg, ...izUrl };
zagrCfgVFormu(tekushchiyCfg);
obnovit();

$('zk-zagotovki').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-zg]');
  if (!btn) return;
  schitaem('zvonki');
  const z = zagotovka(btn.dataset.zg);
  svoiPeremeny = false;
  massivPeremen = [];
  zagrCfgVFormu(z);
  document.querySelectorAll('#zk-zagotovki .btn').forEach((b) => b.classList.toggle('zk-akt', b === btn));
  obnovit();
});

$('zk-forma').addEventListener('input', (e) => {
  schitaem('zvonki');
  if (e.target.id === 'zk-dlina-sel') {
    $('zk-dlina-svoya-wrap').hidden = e.target.value !== 'svoya';
  }
  if (e.target.id === 'zk-chislo' && svoiPeremeny) {
    risovatSvoiPolya();
  }
  if (e.target.dataset?.per !== undefined) {
    massivPeremen[Number(e.target.dataset.per)] = Number(e.target.value);
  }
  obnovit();
});

$('zk-forma').addEventListener('change', (e) => {
  schitaem('zvonki');
  if (e.target.id === 'zk-svoi-gal') {
    svoiPeremeny = e.target.checked;
    risovatSvoiPolya();
  }
  if (e.target.id === 'zk-s2') {
    $('zk-s2-polya').hidden = !e.target.checked;
  }
  obnovit();
});

$('zk-polnyy').addEventListener('click', () => {
  const el = $('zk-chasy');
  if (!document.fullscreenElement) el.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
});

$('zk-zvuk').addEventListener('click', () => {
  zvukVkl = !zvukVkl;
  $('zk-zvuk').textContent = zvukVkl ? 'Выключить звук звонка' : 'Включить звук звонка';
  if (zvukVkl) proigratZvonok();
});

$('zk-kop').addEventListener('click', () => {
  const rasp = sostavit(tekushchiyCfg);
  const txt = vTablicu(rasp, { shkola: $('zk-shkola').value.trim(), klass: $('zk-klass-txt').value.trim() });
  navigator.clipboard?.writeText(txt).then(() => {
    $('zk-pechat-st').textContent = 'Таблица скопирована.';
  }).catch(() => {
    $('zk-pechat-st').textContent = 'Не удалось скопировать таблицу.';
  });
});

$('zk-ssylka').addEventListener('click', () => {
  const q = ssylkaIzCfg(tekushchiyCfg);
  const url = `${location.origin}${location.pathname}${q}`;
  navigator.clipboard?.writeText(url).then(() => {
    $('zk-pechat-st').textContent = 'Ссылка с настройками времени скопирована (без имени школы).';
  }).catch(() => {
    $('zk-pechat-st').textContent = url;
  });
});

$('zk-pdf-btn').addEventListener('click', skachatPdf);

// Обновляем часы каждую секунду
setInterval(() => obnovitChasy(), 1000);

// Инициализируем тренажёр
zapustitTrenazher();

gotovo('zvonki');
