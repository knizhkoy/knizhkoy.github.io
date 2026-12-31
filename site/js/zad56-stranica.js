// Страницы «Задачи по математике, 5 класс» и «6 класс»: тренажёр, краткая запись, подсказка, сборка PDF.
// Класс страницы берётся из data-klass контейнера #zad56.
import {
  EDINICY, generirovat, KLASSY, proveritOtvet, sobratNabor, TEMY,
} from './engine/zad56.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyZad } from './engine/zad56-list.js';

const root = document.getElementById('zad56');
if (root) {
  const klass = KLASSY.includes(Number(root.dataset.klass)) ? Number(root.dataset.klass) : 5;
  const q = (id) => document.getElementById(id);
  const elTema = q('zv-tema');
  const elUroven = q('zv-uroven');
  const elZadacha = q('zv-zadacha');
  const elKratkaya = q('zv-kratkaya');
  const elPodskazka = q('zv-podskazka');
  const elReshenie = q('zv-reshenie');
  const elOtvet = q('zv-otvet');
  const elEd = q('zv-ed');
  const elItog = q('zv-itog');
  const elSchet = q('zv-schet');
  const elTemyList = q('zv-temy-list');
  const elKol = q('zv-kol');
  const elPdfMsg = q('zv-pdf-msg');

  let tek = null;
  let seed = 107;
  let verno = 0;
  let vsego = 0;
  let schitana = false;

  const esc = (s) => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function obnovitSchet() {
    if (!elSchet) return;
    elSchet.textContent = vsego
      ? `Решено верно: ${verno} из ${vsego}`
      : 'Решите задачу и впишите ответ (целое число, 0,75 или 3/4)';
  }

  function zapolnitTemy() {
    if (elTema) {
      elTema.innerHTML = TEMY[klass]
        .map(([id, nazv]) => `<option value="${esc(id)}">${esc(nazv)}</option>`)
        .join('');
    }
    if (elTemyList) {
      elTemyList.innerHTML = TEMY[klass]
        .map(([id, nazv], i) => `<label class="zdpv-gal"><input type="checkbox" value="${esc(id)}"${i < 3 ? ' checked' : ''}><span>${esc(nazv)}</span></label>`)
        .join('');
    }
  }

  function zapolnitEd() {
    if (!elEd) return;
    elEd.innerHTML = EDINICY
      .map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`)
      .join('');
  }

  function pokazatZadachu() {
    const t = elTema ? elTema.value : TEMY[klass][0][0];
    const u = Number(elUroven?.value) || 2;
    tek = generirovat(klass, t, u, seed);
    schitana = false;
    elZadacha.innerHTML = `<p class="zdpv-meta">${esc(tek.temaNazv)}</p><p class="zdpv-usl">${esc(tek.uslovie)}</p>`;
    elKratkaya.hidden = true;
    elKratkaya.innerHTML = `<p><b>Краткая запись</b></p><ul>${tek.kratkaya.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="zdpv-svg">${tek.svg}</div>`;
    elPodskazka.hidden = true;
    elPodskazka.innerHTML = `<p><b>Подсказка:</b> ${esc(tek.podskazka)}</p>`;
    elReshenie.hidden = true;
    const sp2 = tek.sposob2 ? `<p class="zdpv-sposob2"><b>Второй способ:</b> ${esc(tek.sposob2)}</p>` : '';
    elReshenie.innerHTML = `<p><b>Решение</b></p><ol class="sk-shagi">${tek.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>${sp2}<p class="zdpv-otv"><b>Ответ:</b> ${esc(tek.otvetPolnyy)}</p>`;
    if (elOtvet) elOtvet.value = '';
    if (elEd) elEd.value = tek.ed || '';
    if (elItog) {
      elItog.textContent = '';
      elItog.className = 'sk-itog';
    }
    obnovitSchet();
  }

  function proverit(e) {
    if (e) e.preventDefault();
    if (!tek) return;
    schitaem('zad56');
    const r = proveritOtvet(tek, elOtvet.value, elEd ? elEd.value : null);
    elItog.textContent = r.msg;
    elItog.className = `sk-itog ${r.ok ? 'da' : 'net'}`;
    if (!schitana && elOtvet.value.trim()) {
      schitana = true;
      vsego++;
      if (r.ok) verno++;
      obnovitSchet();
    }
    if (r.ok) elReshenie.hidden = false;
  }

  async function skachatPdf(otvety) {
    try {
      schitaem('zad56');
      if (elPdfMsg) elPdfMsg.textContent = 'Собираю PDF…';
      const checked = elTemyList
        ? Array.from(elTemyList.querySelectorAll('input:checked')).map((el) => el.value)
        : [];
      const kol = Number(elKol?.value) || 6;
      const nabor = sobratNabor(klass, checked, kol, seed + 31);
      const nazv = `Задачи по математике, ${klass} класс`;
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./engine/holst.js'),
        import('./save-pdf.js'),
      ]);
      const shr = await Promise.all(['Regular', 'Bold'].map(async (s) => new Uint8Array(await shrift(s))));
      const title = otvety ? `Задачи ${klass} класс: ответы` : `Задачи ${klass} класс`;
      const bytes = await listyPdf(
        listyZad(nazv, 'Прочитай задачу, запиши решение с пояснениями и ответ.', nabor, otvety),
        shr,
        title,
      );
      await savePdf(
        bytes,
        otvety ? `zadachi-${klass}-klass-otvety.pdf` : `zadachi-${klass}-klass.pdf`,
        q(otvety ? 'zv-btn-pdf-otv' : 'zv-btn-pdf'),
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
    schitaem('zad56');
    seed += 7;
    pokazatZadachu();
  });
  elUroven?.addEventListener('change', () => {
    schitaem('zad56');
    seed += 11;
    pokazatZadachu();
  });
  q('zv-form')?.addEventListener('submit', proverit);
  q('zv-btn-kratkaya')?.addEventListener('click', () => {
    schitaem('zad56');
    elKratkaya.hidden = !elKratkaya.hidden;
  });
  q('zv-btn-podskazka')?.addEventListener('click', () => {
    schitaem('zad56');
    elPodskazka.hidden = !elPodskazka.hidden;
  });
  q('zv-btn-reshenie')?.addEventListener('click', () => {
    schitaem('zad56');
    if (!schitana) {
      schitana = true;
      vsego++;
      obnovitSchet();
    }
    elReshenie.hidden = false;
  });
  q('zv-btn-novaya')?.addEventListener('click', () => {
    schitaem('zad56');
    seed += 19;
    pokazatZadachu();
  });
  q('zv-btn-pdf')?.addEventListener('click', () => skachatPdf(false));
  q('zv-btn-pdf-otv')?.addEventListener('click', () => skachatPdf(true));

  gotovo('zad56');
}
