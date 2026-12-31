// Страницы «Задачи по математике: 2, 3 и 4 класс»: тренажёр, краткая запись, подсказка, сборка PDF.
import {
  EDINICY,
  generirovat,
  KLASSY,
  proveritOtvet,
  sobratNabor,
  TEMY,
} from './engine/zadkl.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyZadach } from './engine/zadkl-list.js';

const root = document.getElementById('zadkl');
if (root) {
  const rawKlass = Number(root.dataset.klass);
  const klass = KLASSY.includes(rawKlass) ? rawKlass : 2;
  const q = (id) => document.getElementById(id);
  const elTema = q('zk-tema');
  const elUroven = q('zk-uroven');
  const elZadacha = q('zk-zadacha');
  const elKratkaya = q('zk-kratkaya');
  const elPodskazka = q('zk-podskazka');
  const elReshenie = q('zk-reshenie');
  const elOtvet = q('zk-otvet');
  const elEd = q('zk-ed');
  const elItog = q('zk-itog');
  const elSchet = q('zk-schet');
  const elTemyList = q('zk-temy-list');
  const elKol = q('zk-kol');
  const elPdfMsg = q('zk-pdf-msg');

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
    elSchet.textContent = vsego ? `Решено верно: ${verno} из ${vsego}` : 'Решите задачу и впишите ответ';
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
        .map(([id, nazv], i) => `<label class="zdkl-gal"><input type="checkbox" value="${esc(id)}"${i < 3 ? ' checked' : ''}><span>${esc(nazv)}</span></label>`)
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
    elZadacha.innerHTML = `<p class="zdkl-meta">${esc(tek.klass)} класс · ${esc(tek.temaNazv)}</p><p class="zdkl-usl">${esc(tek.uslovie)}</p>`;
    elKratkaya.hidden = true;
    elKratkaya.innerHTML = `<p><b>Краткая запись</b></p><ul>${tek.kratkaya.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="zdkl-svg">${tek.svg}</div>`;
    elPodskazka.hidden = true;
    elPodskazka.innerHTML = `<p><b>Подсказка:</b> ${esc(tek.podskazka)}</p>`;
    elReshenie.hidden = true;
    elReshenie.innerHTML = `<p><b>Решение</b></p><ol class="sk-shagi">${tek.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p class="zdkl-otv"><b>Ответ:</b> ${esc(tek.otvetPolnyy)}</p>`;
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
    schitaem('zadkl');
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
      schitaem('zadkl');
      if (elPdfMsg) elPdfMsg.textContent = 'Собираю PDF…';
      const checked = elTemyList
        ? Array.from(elTemyList.querySelectorAll('input:checked')).map((el) => el.value)
        : [];
      const kol = Number(elKol?.value) || 6;
      const nabor = sobratNabor(klass, checked, kol, seed + 31);
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]);
      const shr = await Promise.all(['Regular', 'Bold'].map(async (s) => new Uint8Array(await shrift(s))));
      const title = otvety ? `Задачи ${klass} класс: ответы` : `Задачи ${klass} класс`;
      const bytes = await listyPdf(listyZadach(`Задачи по математике, ${klass} класс`, 'Прочитай условие, запиши решение и ответ', nabor, otvety), shr, title);
      await savePdf(bytes, otvety ? `zadachi-${klass}-klass-otvety.pdf` : `zadachi-${klass}-klass.pdf`, q(otvety ? 'zk-btn-pdf-otv' : 'zk-btn-pdf'));
      if (elPdfMsg) elPdfMsg.textContent = 'Файл готов.';
    } catch {
      if (elPdfMsg) elPdfMsg.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    }
  }

  zapolnitEd();
  zapolnitTemy();
  pokazatZadachu();

  elTema?.addEventListener('change', () => {
    schitaem('zadkl');
    seed += 7;
    pokazatZadachu();
  });
  elUroven?.addEventListener('change', () => {
    schitaem('zadkl');
    seed += 11;
    pokazatZadachu();
  });
  q('zk-form')?.addEventListener('submit', proverit);
  q('zk-btn-kratkaya')?.addEventListener('click', () => {
    schitaem('zadkl');
    elKratkaya.hidden = !elKratkaya.hidden;
  });
  q('zk-btn-podskazka')?.addEventListener('click', () => {
    schitaem('zadkl');
    elPodskazka.hidden = !elPodskazka.hidden;
  });
  q('zk-btn-reshenie')?.addEventListener('click', () => {
    schitaem('zadkl');
    if (!schitana) {
      schitana = true;
      vsego++;
      obnovitSchet();
    }
    elReshenie.hidden = false;
  });
  q('zk-btn-novaya')?.addEventListener('click', () => {
    schitaem('zadkl');
    seed += 19;
    pokazatZadachu();
  });
  q('zk-btn-pdf')?.addEventListener('click', () => skachatPdf(false));
  q('zk-btn-pdf-otv')?.addEventListener('click', () => skachatPdf(true));

  gotovo('zadkl');
}
