// Страница «Проект Заповедники и национальные парки»: конструктор проекта, рассказ, вопросы, викторина и PDF.
import {
  CHASTI,
  KVIZ,
  MESTA,
  OBRAZEC,
  RAZL,
  VOPROSY_KLASSA,
  ZONY,
  chastNazv,
  filtrMest,
  formatPloshchad,
  mestoPoId,
  proektVListy,
  proektVTekst,
  proveritKviz,
  proveritSluchay,
  sostavitProekt,
  sostavitRasskaz,
  zonaNazv,
} from './engine/zapov.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const STORAGE_KEY = 'knizhkoy-zapov-v1';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const state = {
  imya: OBRAZEC.imya,
  klass: OBRAZEC.klass,
  mesta: [...OBRAZEC.mesta],
  pravki: {},
  ramki: {},
  fotos: {}, // id -> { dataUrl, jpgBytes }
  kusochki: { ohrana: true, fakt: true, vizit: true },
  zameny: {},
  dlina: 8,
  kvizIdx: 0,
  kvizOtv: null,
  razlIdx: 0,
  razlOtv: null,
};

const showStatus = (msg, err = false) => {
  const el = $('zp-status');
  if (!el) return;
  el.textContent = msg;
  el.className = err ? 'zp-status zp-err' : 'zp-status';
};

function populateFilters() {
  const zSel = $('zp-zona');
  zSel.innerHTML = '<option value="">Все зоны</option>' + ZONY.map((z) => `<option value="${z.id}">${esc(z.n)}</option>`).join('');
  const cSel = $('zp-chast');
  cSel.innerHTML = '<option value="">Все части света</option>' + CHASTI.map((c) => `<option value="${c.id}">${esc(c.n)}</option>`).join('');
}

function renderMestaList() {
  const z = $('zp-zona').value;
  const c = $('zp-chast').value;
  const q = $('zp-poisk').value;
  const found = filtrMest({ z, c, q });
  const box = $('zp-mesta-spisok');
  if (!found.length) {
    box.innerHTML = '<p style="margin:6px 0;color:#555">Ничего не найдено. Сбросьте фильтр или измените слово поиска.</p>';
    return;
  }
  box.innerHTML = found
    .map((m) => {
      const checked = state.mesta.includes(m.id);
      return `<label class="zp-list-item">
        <input type="checkbox" data-mid="${m.id}"${checked ? ' checked' : ''}>
        <span><b>${esc(m.kratko)}</b><span class="zp-list-meta">${esc(m.region)} · ${m.god} г. · ${esc(zonaNazv(m.zona))} · ${esc(chastNazv(m.chast))}</span></span>
      </label>`;
    })
    .join('');
}

function renderEditors() {
  const box = $('zp-redaktor');
  const chosen = state.mesta.map(mestoPoId).filter(Boolean);
  box.innerHTML = chosen
    .map((m) => {
      const val = typeof state.pravki[m.id] === 'string' ? state.pravki[m.id] : m.soobshchenie.join(' ');
      const rMode = state.ramki[m.id] || 'narisuy';
      const hasFoto = Boolean(state.fotos[m.id]);
      return `<details class="zp-card-edit" data-eid="${m.id}">
        <summary>Текст и фото: ${esc(m.kratko)}</summary>
        <div class="zp-field" style="margin-top:8px">
          <label for="zp-txt-${m.id}">Сообщение (можно менять любой текст)</label>
          <textarea id="zp-txt-${m.id}" data-edit="${m.id}">${esc(val)}</textarea>
        </div>
        <div class="zp-foto-row">
          <label class="btn" style="cursor:pointer;display:inline-flex;align-items:center">Выбрать снимок<input type="file" accept="image/*" data-foto="${m.id}" style="display:none"></label>
          <select data-ramka="${m.id}" aria-label="Что оставить в рамке">
            <option value="narisuy"${rMode === 'narisuy' ? ' selected' : ''}>Рамка «Нарисуй»</option>
            <option value="nakley"${rMode === 'nakley' ? ' selected' : ''}>Рамка «Наклей фото»</option>
            <option value="foto"${rMode === 'foto' ? ' selected' : ''}>Свой снимок</option>
          </select>
          ${hasFoto ? `<button type="button" class="btn" data-dropfoto="${m.id}">Убрать фото</button>` : ''}
        </div>
      </details>`;
    })
    .join('');
}

function renderPreview() {
  const proekt = sostavitProekt({
    imya: state.imya,
    klass: state.klass,
    mestoIds: state.mesta,
    pravki: state.pravki,
    kusochki: state.kusochki,
    ramki: state.ramki,
  });

  const out = proekt.stranicy.map((s) => {
    if (s.tip === 'titul') {
      return `<div class="zp-sheet zp-sheet-titul">
        <p class="zp-sheet-kicker">Школьный проект · Окружающий мир</p>
        <p class="zp-sheet-title">Заповедники и национальные парки</p>
        <div class="zp-frame">Место для рисунка или герба</div>
        <p><b>${/ и |,/.test(proekt.imya) ? 'Выполнили' : 'Автор'}:</b> ${esc(proekt.imya)}<br><b>Класс:</b> ${esc(proekt.klass)}</p>
        <p class="zp-sheet-num">Стр. 1</p>
      </div>`;
    }
    if (s.tip === 'oglavlenie') {
      return `<div class="zp-sheet">
        <p class="zp-sheet-h">Содержание</p>
        <ol style="margin:6px 0;padding-left:1.3em">
          ${proekt.oglavlenie.map((x) => `<li>${esc(x.nazvanie)} – стр. ${x.nomer}</li>`).join('')}
        </ol>
        <p class="zp-sheet-num">Стр. ${s.nomer}</p>
      </div>`;
    }
    if (s.tip === 'mesto') {
      const m = s.mesto;
      const f = state.fotos[m.id];
      const frame = f
        ? `<div class="zp-frame"><img src="${f.dataUrl}" alt="${esc(m.kratko)}"></div>`
        : `<div class="zp-frame">${s.ramka === 'nakley' ? 'Наклей фото здесь' : 'Нарисуй это место здесь'}</div>`;
      return `<div class="zp-sheet">
        <p class="zp-sheet-h">${esc(m.kratko)}</p>
        <div class="zp-sheet-meta"><b>Регион / страна:</b> ${esc(m.region)}<br><b>Год создания:</b> ${m.god} · <b>Площадь:</b> ${esc(formatPloshchad(m.ploshchadKm2))}<br><b>Природная зона:</b> ${esc(zonaNazv(m.zona))}</div>
        ${frame}
        <p>${esc(s.tekst)}</p>
        ${s.pokazOhrana ? `<p><b>Охраняют:</b> ${esc(m.ohranyayut.join(', '))}.</p>` : ''}
        ${s.pokazFakt ? `<p><b>Удивительный факт:</b> ${esc(m.fakt)}</p>` : ''}
        ${s.pokazVizit ? `<p><b>Можно ли приехать:</b> ${esc(m.mozhnoLi)}</p>` : ''}
        <p class="zp-sheet-num">Стр. ${s.nomer}</p>
      </div>`;
    }
    if (s.tip === 'sravnenie') {
      return `<div class="zp-sheet">
        <p class="zp-sheet-h">Сравнение выбранных мест</p>
        <table class="zp-tbl">
          <thead><tr><th>Место</th><th>Год</th><th>Зона</th></tr></thead>
          <tbody>${s.stroki.map((r) => `<tr><td>${esc(r.kratko)}</td><td>${r.god}</td><td>${esc(r.zona)}</td></tr>`).join('')}</tbody>
        </table>
        <p class="zp-sheet-num">Стр. ${s.nomer}</p>
      </div>`;
    }
    return `<div class="zp-sheet">
      <p class="zp-sheet-h">Вывод и источники</p>
      <p>${esc(s.vyvod)}</p>
      <p style="font-size:.9rem;margin-bottom:4px"><b>Источники фактов:</b></p>
      <ul style="font-size:.85rem;margin:0;padding-left:1.2em">
        ${s.istochniki.map((it) => `<li>${esc(it.kratko)}: ${esc(it.url)}</li>`).join('')}
      </ul>
      <p class="zp-sheet-num">Стр. ${s.nomer}</p>
    </div>`;
  });

  $('zp-predprosmotr').innerHTML = out.join('');
}

function renderRasskaz() {
  const r = sostavitRasskaz({
    imya: state.imya,
    mestoIds: state.mesta,
    kolvo: state.dlina,
    zameny: state.zameny,
  });
  $('zp-rasskaz-out').innerHTML = r.predlozheniya
    .map(
      (x) => `<div class="zp-sent">
      <span>${x.index + 1}. ${esc(x.tekst)}</span>
      <button type="button" class="btn" data-swap="${x.index}">Другой вариант</button>
    </div>`,
    )
    .join('');
}

function renderClassQuestions() {
  $('zp-voprosy-klassa').innerHTML = VOPROSY_KLASSA.map(
    ([q, a], i) => `<details class="zp-qa"><summary>${i + 1}. ${esc(q)}</summary><p>${esc(a)}</p></details>`,
  ).join('');
}

function renderKviz() {
  const v = KVIZ[state.kvizIdx];
  $('zp-kviz-schet').textContent = `Вопрос ${state.kvizIdx + 1} из ${KVIZ.length}`;
  $('zp-kviz-q').textContent = v.vopros;
  $('zp-kviz-opts').innerHTML = v.otvety
    .map((o, i) => `<button type="button" class="btn" data-kopt="${i}">${esc(o)}</button>`)
    .join('');
  const msg = $('zp-kviz-msg');
  msg.hidden = true;
  msg.textContent = '';
  msg.className = 'zp-quiz-msg';
}

function renderRazl() {
  const s = RAZL[state.razlIdx];
  const tipNames = { zapovednik: 'Заповедник', park: 'Национальный парк', zakaznik: 'Заказник', pamyatnik: 'Памятник природы' };
  $('zp-razl-schet').textContent = `Ситуация ${state.razlIdx + 1} из ${RAZL.length}`;
  $('zp-razl-q').textContent = `${tipNames[s.tip]}: ${s.chto.toLowerCase()}?`;
  const msg = $('zp-razl-msg');
  msg.hidden = true;
  msg.textContent = '';
  msg.className = 'zp-quiz-msg';
}

function shrinkPhotoToJpeg(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Файл не похож на снимок.'));
      img.onload = () => {
        const max = 1600;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > max || h > max) {
          const k = max / Math.max(w, h);
          w = Math.round(w * k);
          h = Math.round(h * k);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        canvas.toBlob(
          async (blob) => {
            if (!blob) return reject(new Error('Не удалось сжать снимок.'));
            resolve({ dataUrl, jpgBytes: new Uint8Array(await blob.arrayBuffer()) });
          },
          'image/jpeg',
          0.85,
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function downloadPdf() {
  showStatus('Собираю PDF...');
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const proekt = sostavitProekt({
      imya: state.imya,
      klass: state.klass,
      mestoIds: state.mesta,
      pravki: state.pravki,
      kusochki: state.kusochki,
      ramki: state.ramki,
    });
    const fotoMap = {};
    Object.entries(state.fotos).forEach(([id, f]) => {
      if (f && f.jpgBytes) fotoMap[id] = f.jpgBytes;
    });
    const { vse, fony } = proektVListy(proekt, fotoMap);
    const bytes = await listyPdf(vse, [new Uint8Array(reg), new Uint8Array(bold)], 'Проект Заповедники и национальные парки', fony);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: 'proekt-zapovedniki.pdf' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showStatus('PDF готов и скачан.');
  } catch (e) {
    showStatus('Не получилось собрать PDF. Проверьте, что открыта версия с шрифтами.', true);
  }
}

function downloadTxt() {
  const proekt = sostavitProekt({
    imya: state.imya,
    klass: state.klass,
    mestoIds: state.mesta,
    pravki: state.pravki,
    kusochki: state.kusochki,
    ramki: state.ramki,
  });
  const blob = new Blob([proektVTekst(proekt)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: 'proekt-zapovedniki.txt' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showStatus('Текстовый рассказ скачан.');
}

function bindEvents() {
  $('zp-imya').addEventListener('input', (e) => {
    schitaem('zapov');
    state.imya = e.target.value;
    renderPreview();
    renderRasskaz();
  });
  $('zp-klass').addEventListener('input', (e) => {
    schitaem('zapov');
    state.klass = e.target.value;
    renderPreview();
  });
  ['zp-zona', 'zp-chast', 'zp-poisk'].forEach((id) => {
    $(id).addEventListener('input', renderMestaList);
    $(id).addEventListener('change', renderMestaList);
  });
  $('zp-mesta-spisok').addEventListener('change', (e) => {
    const inp = e.target.closest('input[data-mid]');
    if (!inp) return;
    schitaem('zapov');
    const id = inp.dataset.mid;
    if (inp.checked) {
      if (state.mesta.length >= 6) {
        inp.checked = false;
        showStatus('Можно выбрать не больше 6 мест.', true);
        return;
      }
      if (!state.mesta.includes(id)) state.mesta.push(id);
    } else {
      if (state.mesta.length <= 1) {
        inp.checked = true;
        showStatus('Должно остаться хотя бы 1 место.', true);
        return;
      }
      state.mesta = state.mesta.filter((x) => x !== id);
    }
    showStatus(`Выбрано мест: ${state.mesta.length}.`);
    renderEditors();
    renderPreview();
    renderRasskaz();
  });
  ['ohrana', 'fakt', 'vizit'].forEach((k) => {
    $(`zp-k-${k}`).addEventListener('change', (e) => {
      state.kusochki[k] = e.target.checked;
      renderPreview();
    });
  });
  $('zp-redaktor').addEventListener('input', (e) => {
    const ta = e.target.closest('textarea[data-edit]');
    if (!ta) return;
    state.pravki[ta.dataset.edit] = ta.value;
    renderPreview();
  });
  $('zp-redaktor').addEventListener('change', async (e) => {
    const sel = e.target.closest('select[data-ramka]');
    if (sel) {
      state.ramki[sel.dataset.ramka] = sel.value;
      renderPreview();
      return;
    }
    const fileInp = e.target.closest('input[data-foto]');
    if (fileInp && fileInp.files && fileInp.files[0]) {
      const id = fileInp.dataset.foto;
      showStatus('Уменьшаю снимок...');
      try {
        const res = await shrinkPhotoToJpeg(fileInp.files[0]);
        state.fotos[id] = res;
        state.ramki[id] = 'foto';
        showStatus('Снимок добавлен в проект (никуда не отправляется).');
        renderEditors();
        renderPreview();
      } catch (err) {
        showStatus(err.message || 'Не удалось добавить снимок.', true);
      }
    }
  });
  $('zp-redaktor').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-dropfoto]');
    if (!btn) return;
    const id = btn.dataset.dropfoto;
    delete state.fotos[id];
    state.ramki[id] = 'narisuy';
    renderEditors();
    renderPreview();
  });

  $('zp-btn-pdf').addEventListener('click', downloadPdf);
  $('zp-btn-txt').addEventListener('click', downloadTxt);
  $('zp-btn-save').addEventListener('click', () => {
    try {
      const payload = {
        imya: state.imya,
        klass: state.klass,
        mesta: state.mesta,
        pravki: state.pravki,
        ramki: state.ramki,
        kusochki: state.kusochki,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      showStatus('Сохранено на этом устройстве.');
    } catch {
      showStatus('Браузер не дал сохранить данные.', true);
    }
  });
  $('zp-btn-clear').addEventListener('click', () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    state.imya = OBRAZEC.imya;
    state.klass = OBRAZEC.klass;
    state.mesta = [...OBRAZEC.mesta];
    state.pravki = {};
    state.ramki = {};
    state.fotos = {};
    state.zameny = {};
    $('zp-imya').value = state.imya;
    $('zp-klass').value = state.klass;
    renderMestaList();
    renderEditors();
    renderPreview();
    renderRasskaz();
    showStatus('Сохранённые данные стёрты, возвращён образец.');
  });

  $('zp-dlina').addEventListener('change', (e) => {
    state.dlina = Number(e.target.value);
    renderRasskaz();
  });
  $('zp-rasskaz-out').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-swap]');
    if (!btn) return;
    const i = Number(btn.dataset.swap);
    state.zameny[i] = (state.zameny[i] || 0) + 1;
    renderRasskaz();
  });

  $('zp-kviz-opts').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-kopt]');
    if (!btn) return;
    const r = proveritKviz(state.kvizIdx, Number(btn.dataset.kopt));
    const msg = $('zp-kviz-msg');
    msg.hidden = false;
    msg.className = r.da ? 'zp-quiz-msg zp-ok' : 'zp-quiz-msg zp-bad';
    msg.textContent = (r.da ? 'Верно! ' : `Неверно. Правильный ответ: ${r.vernoTekst}. `) + r.poyasn;
  });
  $('zp-kviz-next').addEventListener('click', () => {
    state.kvizIdx = (state.kvizIdx + 1) % KVIZ.length;
    renderKviz();
  });

  const handleRazl = (boolVal) => {
    const r = proveritSluchay(state.razlIdx, boolVal);
    const msg = $('zp-razl-msg');
    msg.hidden = false;
    msg.className = r.da ? 'zp-quiz-msg zp-ok' : 'zp-quiz-msg zp-bad';
    msg.textContent = (r.da ? 'Верно! ' : `Неверно. Правильно: ${r.mozhno ? 'можно' : 'нельзя'}. `) + r.poyasn;
  };
  $('zp-razl-da').addEventListener('click', () => handleRazl(true));
  $('zp-razl-net').addEventListener('click', () => handleRazl(false));
  $('zp-razl-next').addEventListener('click', () => {
    state.razlIdx = (state.razlIdx + 1) % RAZL.length;
    renderRazl();
  });
}

function init() {
  populateFilters();
  renderMestaList();
  renderEditors();
  renderPreview();
  renderRasskaz();
  renderClassQuestions();
  renderKviz();
  renderRazl();
  bindEvents();
  gotovo('zapov');
}

if (document.getElementById('zapov')) init();
