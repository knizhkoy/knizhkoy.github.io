// Скрипт страниц «Задачи по геометрии 7, 8 и 9 класс».
// Работает с #zadgeo79 по атрибуту data-klass ("7", "8", "9" или "all").
import {
  generirovat,
  sobratNabor,
  spisokTem,
} from './engine/zadgeo79.js';
import { listyZadachGeo } from './engine/zadgeo79-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('zadgeo79');
if (root) {
  const rawKlass = root.dataset.klass || '7';
  const q = (id) => document.getElementById(id);
  const elTema = q('zq-tema');
  const elUslovie = q('zq-uslovie');
  const elSvg = q('zq-svg');
  const elVopros = q('zq-vopros');
  const elInputWrap = q('zq-input-wrap');
  const elOtvet = q('zq-otvet');
  const elEd = q('zq-ed');
  const elVybor = q('zq-vybor');
  const elForm = q('zq-form');
  const elCheck = q('zq-check');
  const elHintBtn = q('zq-hint-btn');
  const elSolBtn = q('zq-sol-btn');
  const elNext = q('zq-next');
  const elPdf = q('zq-pdf');
  const elPdfMsg = q('zq-pdf-msg');
  const elItog = q('zq-itog');
  const elHint = q('zq-hint');
  const elSol = q('zq-sol');
  const elSchet = q('zq-schet');

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const klass = rawKlass === 'all' ? 7 : Number(rawKlass);
  let seed = klass * 1000 + 107;
  let tek = null;
  let hintOpen = false;
  let verno = 0;
  let vsego = 0;
  let schitana = false;

  const obnovitSchet = () => {
    if (!elSchet) return;
    elSchet.textContent = vsego ? `Решено верно: ${verno} из ${vsego}` : 'Решите задачу и впишите ответ';
  };

  function pokazatZadachu() {
    const tema = elTema ? elTema.value : spisokTem(klass)[0].id;
    tek = generirovat(klass, tema, seed);
    hintOpen = false;
    schitana = false;

    if (elUslovie) elUslovie.textContent = tek.uslovie;
    if (elSvg) elSvg.innerHTML = tek.svg;
    if (elVopros) elVopros.textContent = tek.vopros;
    if (elEd) elEd.textContent = tek.edinica ? ` ${tek.edinica}` : '';

    if (tek.tip === 'vybor') {
      if (elInputWrap) elInputWrap.hidden = true;
      if (elVybor) {
        elVybor.hidden = false;
        elVybor.innerHTML = tek.varianti.map((v, i) =>
          `<label class="zgsk-gal"><input type="radio" name="zq-opt" value="${i}"><span>${esc(v)}</span></label>`
        ).join('');
      }
    } else {
      if (elInputWrap) elInputWrap.hidden = false;
      if (elVybor) {
        elVybor.hidden = true;
        elVybor.innerHTML = '';
      }
      if (elOtvet) {
        elOtvet.value = '';
        elOtvet.inputMode = tek.tip === 'koord' ? 'text' : 'decimal';
      }
    }

    if (elItog) {
      elItog.textContent = '';
      elItog.className = 'zgsk-itog';
    }
    if (elHint) {
      elHint.hidden = true;
      elHint.textContent = '';
    }
    if (elSol) {
      elSol.hidden = true;
      elSol.innerHTML = '';
    }
    if (elHintBtn) elHintBtn.textContent = 'Подсказка';
    obnovitSchet();
  }

  function proveritTek() {
    if (!tek) return;
    schitaem('zadgeo79');
    let val = '';
    if (tek.tip === 'vybor') {
      const checked = root.querySelector('input[name="zq-opt"]:checked');
      if (!checked) {
        if (elItog) {
          elItog.textContent = 'Сначала выберите один из вариантов ответа.';
          elItog.className = 'zgsk-itog net';
        }
        return;
      }
      val = checked.value;
    } else {
      val = elOtvet ? elOtvet.value.trim() : '';
      if (!val) {
        if (elItog) {
          elItog.textContent = 'Введите число в поле ответа.';
          elItog.className = 'zgsk-itog net';
        }
        return;
      }
    }

    const ok = tek.proverit(val);
    if (!schitana) {
      schitana = true;
      vsego++;
      if (ok) verno++;
    }
    if (elItog) {
      elItog.textContent = ok
        ? `Верно! Ответ: ${tek.otvetText}`
        : 'Пока неверно. Нажмите «Подсказка» или откройте решение.';
      elItog.className = `zgsk-itog ${ok ? 'da' : 'net'}`;
    }
    if (ok) pokazatReshenie();
    obnovitSchet();
  }

  function pokazatPodskazku() {
    if (!tek || !elHint) return;
    schitaem('zadgeo79');
    hintOpen = !hintOpen;
    if (hintOpen) {
      elHint.textContent = `Подсказка: ${tek.podskazka}`;
      elHint.hidden = false;
      if (elSvg) elSvg.innerHTML = tek.svgHint;
      if (elHintBtn) elHintBtn.textContent = 'Скрыть подсказку';
    } else {
      elHint.hidden = true;
      if (elSvg) elSvg.innerHTML = tek.svg;
      if (elHintBtn) elHintBtn.textContent = 'Подсказка';
    }
  }

  function pokazatReshenie() {
    if (!tek || !elSol) return;
    schitaem('zadgeo79');
    if (!schitana) {
      schitana = true;
      vsego++;
      obnovitSchet();
    }
    elSol.innerHTML = `<p><b>Ответ: ${esc(tek.otvetText)}</b></p><ol>${tek.reshenie.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
    elSol.hidden = false;
  }

  async function zagruzitShrift(imya) {
    const r = await fetch(`../../fonts/PTSans-${imya}.ttf`);
    if (!r.ok) throw new Error('Не удалось загрузить шрифт');
    return new Uint8Array(await r.arrayBuffer());
  }

  async function skachatPdf() {
    if (!elPdf) return;
    schitaem('zadgeo79');
    elPdf.disabled = true;
    if (elPdfMsg) elPdfMsg.textContent = 'Собираю лист А4 в PDF…';
    try {
      const tema = elTema ? elTema.value : spisokTem(klass)[0].id;
      const zadachi = sobratNabor(klass, tema, 6, seed);
      const nazv = `Геометрия, ${klass} класс: ${zadachi[0].temaNazv}`;
      const pages = listyZadachGeo(zadachi, nazv);
      const [{ listyPdf }, { savePdf }, reg, bold] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        zagruzitShrift('Regular'),
        zagruzitShrift('Bold'),
      ]);
      const bytes = await listyPdf(pages, [reg, bold], nazv);
      await savePdf(bytes, `geometriya-${klass}-klass-${tema}.pdf`, elPdf);
      if (elPdfMsg) elPdfMsg.textContent = `Готово: листов ${pages.length}.`;
    } catch {
      if (elPdfMsg) elPdfMsg.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      elPdf.disabled = false;
    }
  }

  if (elTema) {
    elTema.addEventListener('change', () => {
      schitaem('zadgeo79');
      seed += 19;
      pokazatZadachu();
    });
  }
  if (elForm) {
    elForm.addEventListener('submit', (e) => {
      e.preventDefault();
      proveritTek();
    });
  }
  if (elCheck && !elForm) {
    elCheck.addEventListener('click', proveritTek);
  }
  if (elHintBtn) elHintBtn.addEventListener('click', pokazatPodskazku);
  if (elSolBtn) elSolBtn.addEventListener('click', pokazatReshenie);
  if (elNext) {
    elNext.addEventListener('click', () => {
      schitaem('zadgeo79');
      seed += 37;
      pokazatZadachu();
    });
  }
  if (elPdf) elPdf.addEventListener('click', skachatPdf);

  const temaIzAdresa = new URLSearchParams(window.location.search).get('tema');
  if (elTema && spisokTem(klass).some((t) => t.id === temaIzAdresa)) elTema.value = temaIzAdresa;

  if (elUslovie && elSvg) {
    pokazatZadachu();
  }
  gotovo('zadgeo79');
}
