// Страница «Задачи для 1 класса»: тренажёр с рисунками и кнопками-числами, озвучка, сборка PDF.
import {
  generirovat,
  proveritOtvet,
  sobratNabor,
  TEMY,
  UROVNI,
} from './engine/zadk1.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyZadach } from './engine/zadk1-list.js';

const root = document.getElementById('zadk1');
if (root) {
  const q = (id) => document.getElementById(id);
  const elTema = q('zo-tema');
  const elUroven = q('zo-uroven');
  const elZadacha = q('zo-zadacha');
  const elVarianty = q('zo-varianty');
  const elShema = q('zo-shema');
  const elPodsk = q('zo-podskazka');
  const elResh = q('zo-reshenie');
  const elItog = q('zo-itog');
  const elSchet = q('zo-schet');
  const elGolosMsg = q('zo-golos-msg');
  const elTemyList = q('zo-temy-list');
  const elKol = q('zo-kol');
  const elListUroven = q('zo-list-uroven');
  const elPdfMsg = q('zo-pdf-msg');

  let tek = null;
  let seed = 109;
  let verno = 0;
  let vsego = 0;
  let reshenoTek = false;

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function obnovitSchet() {
    if (!elSchet) return;
    elSchet.textContent = vsego
      ? `Решено верно: ${verno} из ${vsego}`
      : 'Прочитайте задачу и выберите ответ';
  }

  function zapolnitSpiski() {
    if (elTema) {
      elTema.innerHTML = TEMY
        .map(([id, nazv]) => `<option value="${esc(id)}">${esc(nazv)}</option>`)
        .join('');
    }
    const urovniHtml = UROVNI
      .map(([k, n]) => `<option value="${k}"${k === 10 ? ' selected' : ''}>${esc(n)}</option>`)
      .join('');
    if (elUroven) elUroven.innerHTML = urovniHtml;
    if (elListUroven) elListUroven.innerHTML = urovniHtml;
    if (elTemyList) {
      elTemyList.innerHTML = TEMY
        .map(([id, nazv], i) => `<label class="zdon-gal"><input type="checkbox" value="${esc(id)}"${i < 3 ? ' checked' : ''}><span>${esc(nazv)}</span></label>`)
        .join('');
    }
  }

  function pokazatZadachu() {
    const t = elTema ? elTema.value : TEMY[0][0];
    const u = Number(elUroven?.value) || 10;
    tek = generirovat(t, u, seed);
    reshenoTek = false;

    if (elZadacha) {
      elZadacha.innerHTML = `<p class="zdon-meta">1 класс · ${esc(tek.temaNazv)}</p><p class="zdon-usl">${esc(tek.uslovie)}</p><div class="zdon-svg">${tek.svg}</div>`;
    }
    if (elVarianty) {
      elVarianty.innerHTML = tek.varianty
        .map((v) => `<button type="button" class="btn" data-otv="${v}">${v}</button>`)
        .join('');
    }
    if (elShema) {
      elShema.hidden = true;
      elShema.innerHTML = `<p><b>Схема из кружков</b></p>${tek.shemaSvg}`;
    }
    if (elPodsk) {
      elPodsk.hidden = true;
      elPodsk.innerHTML = `<p><b>Подсказка:</b> ${esc(tek.podskazka)}</p>`;
    }
    if (elResh) {
      elResh.hidden = true;
      elResh.innerHTML = `<p><b>Решение</b></p><ol class="sk-shagi">${tek.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p class="zdon-otv">Ответ: ${esc(tek.otvetPolnyy)}</p>`;
    }
    if (elItog) {
      elItog.textContent = '';
      elItog.className = 'sk-itog';
    }
    if (elGolosMsg) elGolosMsg.textContent = '';
    obnovitSchet();
  }

  function otvetil(val, btn) {
    if (!tek) return;
    schitaem('zadk1');
    const r = proveritOtvet(tek, val);
    if (elItog) {
      elItog.textContent = r.msg;
      elItog.className = `sk-itog ${r.ok ? 'da' : 'net'}`;
    }
    if (btn) {
      btn.classList.remove('zdon-da', 'zdon-net');
      btn.classList.add(r.ok ? 'zdon-da' : 'zdon-net');
    }
    if (!reshenoTek) {
      reshenoTek = true;
      vsego++;
      if (r.ok) verno++;
      obnovitSchet();
    }
    if (r.ok && elResh) {
      elResh.hidden = false;
    }
  }

  function prochitat() {
    if (!tek) return;
    schitaem('zadk1');
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      if (elGolosMsg) elGolosMsg.textContent = 'На этом устройстве озвучка не поддерживается.';
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(tek.uslovie);
      u.lang = 'ru-RU';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
      if (elGolosMsg) elGolosMsg.textContent = 'Читаю задачу вслух…';
    } catch {
      if (elGolosMsg) elGolosMsg.textContent = 'Не получилось озвучить. Прочитайте задачу вместе.';
    }
  }

  async function skachatPdf(otvety) {
    try {
      schitaem('zadk1');
      if (elPdfMsg) elPdfMsg.textContent = 'Собираю PDF…';
      const checked = elTemyList
        ? Array.from(elTemyList.querySelectorAll('input:checked')).map((el) => el.value)
        : [];
      const kol = Number(elKol?.value) === 4 ? 4 : 6;
      const u = Number(elListUroven?.value) || 10;
      const nabor = sobratNabor(checked, kol, seed + 41, u);
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./engine/holst.js'),
        import('./save-pdf.js'),
      ]);
      const shr = await Promise.all(['Regular', 'Bold'].map(async (s) => new Uint8Array(await shrift(s))));
      const title = otvety ? 'Задачи 1 класс: ответы' : 'Задачи 1 класс';
      const pages = listyZadach('Задачи, 1 класс', 'Посмотри на рисунок, реши в клетках и запиши ответ', nabor, otvety);
      const bytes = await listyPdf(pages, shr, title);
      const fname = otvety ? 'zadachi-1-klass-otvety.pdf' : 'zadachi-1-klass.pdf';
      await savePdf(bytes, fname, q(otvety ? 'zo-btn-pdf-otv' : 'zo-btn-pdf'));
      if (elPdfMsg) elPdfMsg.textContent = 'Файл готов.';
    } catch {
      if (elPdfMsg) elPdfMsg.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    }
  }

  zapolnitSpiski();
  pokazatZadachu();

  elTema?.addEventListener('change', () => {
    schitaem('zadk1');
    seed += 11;
    pokazatZadachu();
  });
  elUroven?.addEventListener('change', () => {
    schitaem('zadk1');
    seed += 13;
    pokazatZadachu();
  });
  elVarianty?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-otv]');
    if (btn) otvetil(btn.dataset.otv, btn);
  });
  q('zo-btn-golos')?.addEventListener('click', prochitat);
  q('zo-btn-shema')?.addEventListener('click', () => {
    schitaem('zadk1');
    if (elShema) elShema.hidden = !elShema.hidden;
  });
  q('zo-btn-podskazka')?.addEventListener('click', () => {
    schitaem('zadk1');
    if (elPodsk) elPodsk.hidden = !elPodsk.hidden;
  });
  q('zo-btn-reshenie')?.addEventListener('click', () => {
    schitaem('zadk1');
    if (!reshenoTek) {
      reshenoTek = true;
      vsego++;
      obnovitSchet();
    }
    if (elResh) elResh.hidden = false;
  });
  q('zo-btn-novaya')?.addEventListener('click', () => {
    schitaem('zadk1');
    seed += 23;
    pokazatZadachu();
  });
  q('zo-btn-pdf')?.addEventListener('click', () => skachatPdf(false));
  q('zo-btn-pdf-otv')?.addEventListener('click', () => skachatPdf(true));

  gotovo('zadk1');
}
