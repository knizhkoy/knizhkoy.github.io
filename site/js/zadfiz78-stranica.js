// Страницы «Задачи по физике 7 класс» и «Задачи по физике 8 класс».
import {
  EDINICY,
  generirovat,
  KLASSY,
  proveritOtvet,
  razborHTML,
  sobratNabor,
  TEMY,
} from './engine/zadfiz78.js';
import { listyZadachFiz } from './engine/zadfiz78-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('zadfiz78');
if (root) {
  const rawKlass = Number(root.dataset.klass);
  const klass = KLASSY.includes(rawKlass) ? rawKlass : 7;
  const q = (id) => document.getElementById(id);

  const elTema = q('zf-tema');
  const elUroven = q('zf-uroven');
  const elZadacha = q('zf-zadacha');
  const elPodskazka = q('zf-podskazka');
  const elReshenie = q('zf-reshenie');
  const elOtvet = q('zf-otvet');
  const elEd = q('zf-ed');
  const elItog = q('zf-itog');
  const elSchet = q('zf-schet');
  const elTemyList = q('zf-temy-list');
  const elKol = q('zf-kol');
  const elPdfMsg = q('zf-pdf-msg');

  let tek = null;
  let seed = klass * 100 + 17;
  let verno = 0;
  let vsego = 0;
  let schitana = false;

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function obnovitSchet() {
    if (!elSchet) return;
    elSchet.textContent = vsego
      ? `Решено верно: ${verno} из ${vsego}`
      : 'Решите задачу и впишите ответ с единицей измерения';
  }

  function zapolnitTemy() {
    const prev = elTema ? elTema.value : '';
    if (elTema) {
      elTema.innerHTML = TEMY[klass]
        .map(([id, nazv]) => `<option value="${esc(id)}">${esc(nazv)}</option>`)
        .join('');
      if (TEMY[klass].some(([id]) => id === prev)) elTema.value = prev;
    }
    if (elTemyList) {
      elTemyList.innerHTML = TEMY[klass]
        .map(([id, nazv], i) => `<label class="zfsk-gal"><input type="checkbox" value="${esc(id)}"${i < 3 ? ' checked' : ''}><span>${esc(nazv)}</span></label>`)
        .join('');
    }
  }

  function zapolnitEd() {
    if (!elEd) return;
    elEd.innerHTML = '<option value="?">выберите</option>' + EDINICY
      .map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`)
      .join('');
  }

  function pokazatZadachu() {
    const t = elTema ? elTema.value : TEMY[klass][0][0];
    const u = Number(elUroven?.value) || 2;
    tek = generirovat(klass, t, u, seed);
    schitana = false;
    elZadacha.innerHTML =
      `<p class="zfsk-meta">${esc(tek.klass)} класс · ${esc(tek.temaNazv)} · уровень ${esc(tek.uroven)}</p>` +
      `<p class="zfsk-usl">${esc(tek.uslovie)}</p>` +
      (tek.svg ? `<div class="zfsk-rys">${tek.svg}</div>` : '');
    if (elPodskazka) {
      elPodskazka.hidden = true;
      elPodskazka.innerHTML = `<p><b>Подсказка:</b> ${esc(tek.podskazka).replace(/_([а-яёА-Я]+)/g, '<sub>$1</sub>')}</p>`;
    }
    if (elReshenie) {
      elReshenie.hidden = true;
      elReshenie.innerHTML = razborHTML(tek);
    }
    if (elOtvet) elOtvet.value = '';
    if (elEd) elEd.value = '?';
    if (elItog) {
      elItog.textContent = '';
      elItog.className = 'sk-itog';
    }
    obnovitSchet();
  }

  function proverit(e) {
    if (e) e.preventDefault();
    if (!tek) return;
    schitaem('zadfiz78');
    const r = proveritOtvet(tek, elOtvet?.value, elEd ? elEd.value : null);
    if (elItog) {
      elItog.textContent = r.msg;
      elItog.className = `sk-itog ${r.ok ? 'da' : 'net'}`;
    }
    if (!schitana && elOtvet?.value.trim()) {
      schitana = true;
      vsego++;
      if (r.ok) verno++;
      obnovitSchet();
    }
    if (r.ok && elReshenie) elReshenie.hidden = false;
  }

  async function skachatPdf(otvety) {
    try {
      schitaem('zadfiz78');
      if (elPdfMsg) elPdfMsg.textContent = 'Собираем PDF…';
      const checked = elTemyList
        ? Array.from(elTemyList.querySelectorAll('input:checked')).map((el) => el.value)
        : [];
      const kol = Number(elKol?.value) || 6;
      const nabor = sobratNabor(klass, checked, kol, seed + 41);
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./engine/holst.js'),
        import('./save-pdf.js'),
      ]);
      const shr = await Promise.all(['Regular', 'Bold'].map(async (s) => new Uint8Array(await shrift(s))));
      const title = otvety ? `Задачи по физике ${klass} класс: ответы` : `Задачи по физике ${klass} класс`;
      const sheets = listyZadachFiz(
        `Задачи по физике, ${klass} класс`,
        'Реши задачи и запиши ответы с единицами измерения',
        nabor,
        otvety,
      );
      const bytes = await listyPdf(sheets, shr, title);
      await savePdf(
        bytes,
        otvety ? `fizika-${klass}-klass-otvety.pdf` : `fizika-${klass}-klass-zadachi.pdf`,
        q(otvety ? 'zf-btn-pdf-otv' : 'zf-btn-pdf'),
      );
      if (elPdfMsg) elPdfMsg.textContent = 'Файл готов.';
    } catch {
      if (elPdfMsg) elPdfMsg.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    }
  }

  zapolnitEd();
  zapolnitTemy();
  pokazatZadachu();

  elTema?.addEventListener('change', () => {
    schitaem('zadfiz78');
    seed += 13;
    pokazatZadachu();
  });
  elUroven?.addEventListener('change', () => {
    schitaem('zadfiz78');
    seed += 17;
    pokazatZadachu();
  });
  q('zf-form')?.addEventListener('submit', proverit);
  q('zf-btn-podskazka')?.addEventListener('click', () => {
    schitaem('zadfiz78');
    if (elPodskazka) elPodskazka.hidden = !elPodskazka.hidden;
  });
  q('zf-btn-reshenie')?.addEventListener('click', () => {
    schitaem('zadfiz78');
    if (!schitana) {
      schitana = true;
      vsego++;
      obnovitSchet();
    }
    if (elReshenie) elReshenie.hidden = false;
  });
  q('zf-btn-novaya')?.addEventListener('click', () => {
    schitaem('zadfiz78');
    seed += 23;
    pokazatZadachu();
  });
  q('zf-btn-pdf')?.addEventListener('click', () => skachatPdf(false));
  q('zf-btn-pdf-otv')?.addEventListener('click', () => skachatPdf(true));

  gotovo('zadfiz78');
}
