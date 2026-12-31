// Страница «Проект „Международная Красная книга“, 4 класс».
// Все данные, фото и тексты обрабатываются локально в браузере и никуда не отправляются.
import {
  VIDY,
  MATERIKI,
  MATERIK_BY_ID,
  KATEGORII,
  CVETA_LISTA,
  VYVODY,
  poOdnomuSMaterika,
  poluchitVid,
  sobratProektListy,
  sobratRasskaz,
  sobratViktorinu,
} from './engine/kkmira.js';
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { trenazher } from './engine/trenazher.js';
import { schitaem, gotovo } from './engine/zadachka.js';

const STORAGE_KEY = 'kkmira-proekt-v1';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (id) => document.getElementById(id);

const sostoyanie = {
  imya: 'Коля Смирнов',
  klass: '4 «А»',
  shkola: 'Школа № 5',
  gorod: 'Воронеж',
  god: '2027',
  cvet: 'krasnyy',
  vidy: ['gornaya-gorilla', 'bolshaya-panda', 'kaliforniyskiy-kondor', 'ochkovyy-medved', 'koala', 'imperatorskiy-pingvin'],
  vyvod: VYVODY[1],
  pravki: {},
  fony: {}, // { vidId: Uint8Array (JPEG) }
  listIndex: 0,
  rasskazLen: 8,
  rasskazStrok: [],
};

let stranicy = [];

function sohranit() {
  try {
    const data = {
      imya: sostoyanie.imya,
      klass: sostoyanie.klass,
      shkola: sostoyanie.shkola,
      gorod: sostoyanie.gorod,
      god: sostoyanie.god,
      cvet: sostoyanie.cvet,
      vidy: sostoyanie.vidy,
      vyvod: sostoyanie.vyvod,
      pravki: sostoyanie.pravki,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    soobshchit('Проект сохранён на этом устройстве.', 'ok');
  } catch {
    soobshchit('Не удалось сохранить в браузере.', 'err');
  }
}

function steret() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    soobshchit('Сохранённые данные удалены с этого устройства.', 'ok');
  } catch {
    soobshchit('Не удалось очистить хранилище.', 'err');
  }
}

function soobshchit(tekst, vid = '') {
  const el = $('km-note');
  if (!el) return;
  el.textContent = tekst;
  el.className = vid ? `km-note ${vid}` : 'km-note';
}

function risovatPredprosmotr() {
  stranicy = sobratProektListy({
    imya: sostoyanie.imya,
    klass: sostoyanie.klass,
    shkola: sostoyanie.shkola,
    gorod: sostoyanie.gorod,
    god: sostoyanie.god,
    cvet: sostoyanie.cvet,
    vidy: sostoyanie.vidy,
    pravki: sostoyanie.pravki,
    vyvod: sostoyanie.vyvod,
  });
  if (sostoyanie.listIndex >= stranicy.length) sostoyanie.listIndex = 0;
  if (sostoyanie.listIndex < 0) sostoyanie.listIndex = stranicy.length - 1;
  const view = $('km-view');
  const schyot = $('km-schyot');
  if (view && stranicy[sostoyanie.listIndex]) {
    view.innerHTML = `<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Предпросмотр листа ${sostoyanie.listIndex + 1}">${vSvg(stranicy[sostoyanie.listIndex])}</svg>`;
  }
  if (schyot) {
    schyot.textContent = `Лист ${sostoyanie.listIndex + 1} из ${stranicy.length}`;
  }
}

function risovatPravki() {
  const box = $('km-pravki-spisok');
  if (!box) return;
  box.innerHTML = sostoyanie.vidy.map((id) => {
    const v = poluchitVid(id);
    if (!v) return '';
    const p = sostoyanie.pravki[id] ?? {};
    const estFoto = !!sostoyanie.fony[id];
    return `<div class="km-pravka-karta" data-vid="${esc(id)}">
      <strong>${esc(v.imya)} (${esc(v.status)})</strong>
      <label>Текст о виде
        <textarea data-pravka="rasskaz" data-id="${esc(id)}">${esc(p.rasskaz ?? v.rasskaz)}</textarea>
      </label>
      <label>Интересный факт
        <textarea data-pravka="neobychnoe" data-id="${esc(id)}">${esc(p.neobychnoe ?? v.neobychnoe)}</textarea>
      </label>
      <div class="km-foto-row">
        <label class="btn" style="cursor:pointer;margin:0">
          Выбрать снимок <input type="file" accept="image/*" data-foto="${esc(id)}" style="display:none">
        </label>
        ${estFoto ? `<button type="button" class="btn" data-ubrat-foto="${esc(id)}">Убрать снимок</button><span class="km-foto-status">Снимок добавлен</span>` : '<span class="hint">или оставь рамку «наклей фото»</span>'}
      </div>
    </div>`;
  }).join('');
}

async function umenshitFoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('Не удалось прочитать картинку'));
      i.src = url;
    });
    const maxW = 1600;
    const k = Math.min(1, maxW / img.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * k));
    canvas.height = Math.max(1, Math.round(img.height * k));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.82));
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

function obnovitRasskaz(peregenerirovat = true) {
  if (peregenerirovat) {
    sostoyanie.rasskazStrok = sobratRasskaz(sostoyanie.vidy, sostoyanie.rasskazLen, sostoyanie.imya.split(' ')[0] || 'Коля');
  }
  const ol = $('km-rasskaz-list');
  if (!ol) return;
  ol.innerHTML = sostoyanie.rasskazStrok.map((s, i) => `<li><textarea data-ridx="${i}" aria-label="Предложение ${i + 1}">${esc(s)}</textarea></li>`).join('');
}

function sinhrPolya() {
  if ($('km-imya')) $('km-imya').value = sostoyanie.imya;
  if ($('km-klass')) $('km-klass').value = sostoyanie.klass;
  if ($('km-shkola')) $('km-shkola').value = sostoyanie.shkola;
  if ($('km-gorod')) $('km-gorod').value = sostoyanie.gorod;
  if ($('km-god')) $('km-god').value = sostoyanie.god;
  if ($('km-cvet')) $('km-cvet').value = sostoyanie.cvet;
  if ($('km-vyvod')) $('km-vyvod').value = sostoyanie.vyvod;
  document.querySelectorAll('#km-vidy-box input[type="checkbox"]').forEach((ch) => {
    ch.checked = sostoyanie.vidy.includes(ch.value);
  });
}

function obnovitVse(peregenerirovatRasskaz = true) {
  risovatPredprosmotr();
  risovatPravki();
  obnovitRasskaz(peregenerirovatRasskaz);
}

function zapolnitVidySpisok() {
  const box = $('km-vidy-box');
  if (!box) return;
  box.innerHTML = VIDY.map((v) => {
    const m = MATERIK_BY_ID[v.materik]?.kratko ?? '';
    const checked = sostoyanie.vidy.includes(v.id) ? ' checked' : '';
    return `<label class="km-galka">
      <input type="checkbox" value="${esc(v.id)}"${checked}>
      <span class="km-galka-telo">
        <span>${esc(v.imya)}</span>
        <small>${esc(m)}, ${esc(v.status)}</small>
      </span>
    </label>`;
  }).join('');
}

async function skachatPdf() {
  schitaem('kkmira');
  soobshchit('Собираем PDF на вашем устройстве...');
  try {
    const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
    const shrifty = [new Uint8Array(reg), new Uint8Array(bold)];
    const fony = {};
    // Если есть обложка + карта, страницы видов начинаются с индекса 2
    sostoyanie.vidy.forEach((id, i) => {
      if (sostoyanie.fony[id]) {
        fony[i + 2] = { jpg: sostoyanie.fony[id], x: 22, y: 50, w: 166, h: 70 };
      }
    });
    const bytes = await listyPdf(stranicy, shrifty, 'Международная Красная книга', fony);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mezhdunarodnaya-krasnaya-kniga.pdf';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    soobshchit('PDF готов и сохранён.', 'ok');
  } catch (e) {
    soobshchit(`Не удалось собрать PDF: ${e.message}`, 'err');
  }
}

function skachatTekst() {
  schitaem('kkmira');
  const text = sostoyanie.rasskazStrok.join('\n');
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rasskaz-krasnaya-kniga.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  soobshchit('Рассказ сохранён текстовым файлом.', 'ok');
}

function kopirovatRasskaz() {
  schitaem('kkmira');
  const text = sostoyanie.rasskazStrok.join(' ');
  navigator.clipboard?.writeText(text).then(
    () => soobshchit('Рассказ скопирован.', 'ok'),
    () => soobshchit('Не удалось скопировать: выделите текст вручную.', 'err'),
  );
}

// ---------- Инициализация ----------
const root = $('kkmira');
if (root) {
  zapolnitVidySpisok();
  sinhrPolya();
  obnovitVse(true);

  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'km-imya') { schitaem('kkmira'); sostoyanie.imya = t.value; obnovitVse(true); }
    if (t.id === 'km-klass') { schitaem('kkmira'); sostoyanie.klass = t.value; risovatPredprosmotr(); }
    if (t.id === 'km-shkola') { schitaem('kkmira'); sostoyanie.shkola = t.value; risovatPredprosmotr(); }
    if (t.id === 'km-gorod') { schitaem('kkmira'); sostoyanie.gorod = t.value; risovatPredprosmotr(); }
    if (t.id === 'km-god') { schitaem('kkmira'); sostoyanie.god = t.value; risovatPredprosmotr(); }
    if (t.id === 'km-vyvod') { schitaem('kkmira'); sostoyanie.vyvod = t.value; risovatPredprosmotr(); }
    if (t.dataset.pravka && t.dataset.id) {
      schitaem('kkmira');
      sostoyanie.pravki[t.dataset.id] ??= {};
      sostoyanie.pravki[t.dataset.id][t.dataset.pravka] = t.value;
      risovatPredprosmotr();
    }
    if (t.dataset.ridx !== undefined) {
      schitaem('kkmira');
      sostoyanie.rasskazStrok[Number(t.dataset.ridx)] = t.value;
    }
  });

  root.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.id === 'km-cvet') { schitaem('kkmira'); sostoyanie.cvet = t.value; risovatPredprosmotr(); }
    if (t.id === 'km-vyvod-shablon') {
      schitaem('kkmira');
      const v = VYVODY[Number(t.value)];
      if (v) { sostoyanie.vyvod = v; $('km-vyvod').value = v; risovatPredprosmotr(); }
    }
    if (t.id === 'km-rasskaz-len') {
      schitaem('kkmira');
      sostoyanie.rasskazLen = Number(t.value) || 8;
      obnovitRasskaz(true);
    }
    if (t.closest('#km-vidy-box') && t.type === 'checkbox') {
      schitaem('kkmira');
      const checked = [...document.querySelectorAll('#km-vidy-box input[type="checkbox"]:checked')].map((x) => x.value);
      if (checked.length > 8) {
        t.checked = false;
        soobshchit('В проект можно выбрать не больше 8 видов.', 'err');
        return;
      }
      if (checked.length < 1) {
        t.checked = true;
        soobshchit('Нужен хотя бы один вид.', 'err');
        return;
      }
      sostoyanie.vidy = checked;
      obnovitVse(true);
    }
    if (t.dataset.foto && t.files?.[0]) {
      schitaem('kkmira');
      try {
        sostoyanie.fony[t.dataset.foto] = await umenshitFoto(t.files[0]);
        risovatPravki();
        soobshchit('Снимок добавлен и будет встроен в PDF.', 'ok');
      } catch (err) {
        soobshchit(err.message, 'err');
      }
    }
  });

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'km-po-materiku') {
      schitaem('kkmira');
      sostoyanie.vidy = poOdnomuSMaterika(Math.floor(Math.random() * 4) + 1);
      sinhrPolya();
      obnovitVse(true);
      soobshchit('Выбрано по одному виду с каждого материка.', 'ok');
    }
    if (b.id === 'km-pdf') skachatPdf();
    if (b.id === 'km-txt') skachatTekst();
    if (b.id === 'km-save') sohranit();
    if (b.id === 'km-clear') steret();
    if (b.id === 'km-copy') kopirovatRasskaz();
    if (b.id === 'km-prev') { sostoyanie.listIndex--; risovatPredprosmotr(); }
    if (b.id === 'km-next') { sostoyanie.listIndex++; risovatPredprosmotr(); }
    if (b.dataset.ubratFoto) {
      delete sostoyanie.fony[b.dataset.ubratFoto];
      risovatPravki();
      soobshchit('Снимок убран.', 'ok');
    }
  });

  // Тренажёр «Кто где живёт» (10 вопросов, обёртка .mr-fraza)
  if ($('tr-schet')) {
    trenazher({
      vzyat: () => sobratViktorinu(10, Math.floor(Math.random() * 50) + 1),
      shag: (d) => {
        if (d.k > 0) return null;
        return {
          pole: `<p class="mr-fraza">${esc(d.q.vopros)}</p>`,
          vopros: 'Выбери один верный вариант:',
          v: d.q.varianty.map((t, i) => ({
            t: esc(t),
            verno: i === d.q.vernyyIndex,
            h: i === d.q.vernyyIndex ? d.q.poyasnenie : 'Попробуй другой вариант.',
          })),
        };
      },
      karta: (q) => `<p><b>Ответ:</b> ${esc(q.vernyyText)}. ${esc(q.poyasnenie)}</p>`,
      imya: (q) => esc(q.vopros),
      nachali: () => schitaem('kkmira'),
    });
  }

  gotovo('kkmira');
}
