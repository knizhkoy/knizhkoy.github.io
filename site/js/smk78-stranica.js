// Скрипт страниц самостоятельных работ по алгебре и геометрии (7 или 8 класс по data-klass).
import {
  escHtml,
  htmlDrobi,
  proveritVariant,
  sobratRabotu,
} from './engine/smk78.js';
import { sklon } from './engine/smk78-obsh.js';
import { risunok } from './engine/smk78-risunki.js';
import { vSvg } from './engine/list.js';
import { skachatRabotuPdf } from './engine/smk78-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('smk78');
const chertezh = (ris) => {
  const r = risunok(ris);
  return `<svg class="smso-ris" viewBox="0 0 ${r.w} ${r.h}" style="max-width:${r.w * 5.6}px" role="img" aria-label="Чертёж к заданию">${vSvg(r.els)}</svg>`;
};

if (root) {
  const el = (id) => document.getElementById(id);
  const klass = Number(root.dataset.klass) === 8 ? 8 : 7;
  let partiya = 1;
  let tekushaya = null;

  const readParams = () => ({
    klass,
    temaId: el('sq-tema')?.value || '',
    variantov: Number(el('sq-var')?.value || 2),
    partiya,
  });

  const renderRabota = () => {
    const p = readParams();
    tekushaya = sobratRabotu(p);
    const box = el('sq-rabota');
    if (box) {
      box.innerHTML = tekushaya.varianty.map((vObj) => {
        const zadHtml = vObj.zadaniya.map((z) => `
          <div class="smso-zadanie" data-zid="${escHtml(z.id)}">
            <div class="smso-zad-shapka">
              <span class="smso-nomer">Задание ${z.nomer}${z.zvezdochka ? ' *' : ''}</span>
              <span class="smso-ball">${z.bally}\u00a0${sklon(z.bally, 'балл', 'балла', 'баллов')}</span>
            </div>
            <p class="smso-vopros">${htmlDrobi(z.vopros)}</p>
            ${z.ris ? chertezh(z.ris) : ''}
            <div class="smso-vvod">
              <label for="sq-inp-${escHtml(z.id)}">Ваш ответ:</label>
              <input id="sq-inp-${escHtml(z.id)}" class="smso-input" type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${escHtml(z.id)}" data-var="${vObj.variant}">
            </div>
            <details class="smso-podskazka">
              <summary>Подсказка</summary>
              <p>${htmlDrobi(z.podskazka)}</p>
            </details>
            <div class="smso-razbor" id="sq-raz-${escHtml(z.id)}" hidden></div>
          </div>
        `).join('');

        return `
          <div class="smso-variant" data-var="${vObj.variant}">
            <h3>${escHtml(vObj.temaNazv)} – вариант ${vObj.variant}</h3>
            <p class="smso-meta">${vObj.klass}\u00a0класс · заданий:\u00a0${vObj.zadaniya.length} · максимум:\u00a0${vObj.maxBally}\u00a0${sklon(vObj.maxBally, 'балл', 'балла', 'баллов')} · номер партии:\u00a0${vObj.partiya}</p>
            ${zadHtml}
            <div class="smso-var-itog" id="sq-vitog-${vObj.variant}" hidden></div>
          </div>
        `;
      }).join('');
    }

    const out = el('sq-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Готово: ${tekushaya.klass}\u00a0класс · ${escHtml(tekushaya.temaNazv)} · ${tekushaya.variantov}\u00a0${sklon(tekushaya.variantov, 'вариант', 'варианта', 'вариантов')}</p><p>Впишите ответы (дробь пишите как 3/4, пару чисел – как 2; 5) и нажмите «Проверить». Разбор решений появится после проверки.</p>`;
    }
  };

  const proverit = () => {
    if (!tekushaya) return;
    schitaem('smk78');
    const summaryParts = [];
    tekushaya.varianty.forEach((vObj) => {
      const answers = {};
      root.querySelectorAll(`.smso-input[data-var="${vObj.variant}"]`).forEach((inp) => {
        answers[inp.dataset.zid] = inp.value;
      });
      const res = proveritVariant(vObj, answers);
      res.detali.forEach((d) => {
        const card = root.querySelector(`.smso-zadanie[data-zid="${d.id}"]`);
        const raz = el(`sq-raz-${d.id}`);
        if (card) {
          card.classList.remove('smso-da', 'smso-net');
          card.classList.add(d.verno ? 'smso-da' : 'smso-net');
        }
        if (raz) {
          raz.innerHTML = `<p class="smso-itog-stroka"><b>${d.verno ? 'Верно.' : d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.'}</b> Правильный ответ: <b>${htmlDrobi(d.otvet)}</b> (${d.bally} из ${d.maxBally}\u00a0б.)</p><p class="smso-shagi">${htmlDrobi(d.razbor)}</p>`;
          raz.hidden = false;
        }
      });
      const vi = el(`sq-vitog-${vObj.variant}`);
      if (vi) {
        vi.innerHTML = `<p>Вариант ${vObj.variant}: <b>${res.nabrano} из ${res.maxBally}\u00a0б.</b> · примерная отметка «${res.otmetka}». ${escHtml(res.poyasnenie)}</p>`;
        vi.hidden = false;
      }
      summaryParts.push(`Вар.\u00a0${vObj.variant}: ${res.nabrano}/${res.maxBally}\u00a0б. («${res.otmetka}»)`);
    });

    const out = el('sq-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">${summaryParts.join(' · ')}</p><p>Разбор решений открыт под каждым заданием. Окончательную отметку ставит учитель.</p>`;
      out.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  let shriftyCache = null;
  const loadFonts = async () => {
    if (shriftyCache) return shriftyCache;
    const [r1, r2] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf'),
      fetch('../../fonts/PTSans-Bold.ttf'),
    ]);
    shriftyCache = [new Uint8Array(await r1.arrayBuffer()), new Uint8Array(await r2.arrayBuffer())];
    return shriftyCache;
  };

  const onDownloadPdf = async (sOtvety) => {
    if (!tekushaya) return;
    schitaem('smk78');
    const out = el('sq-otvet');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        loadFonts(),
      ]);
      await skachatRabotuPdf(tekushaya, sOtvety, {
        listyPdf,
        shrift,
        savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'sq-pdf-otv' : 'sq-pdf')),
      });
    } catch {
      if (out) {
        out.insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Скачайте готовый лист в разделе «Листы для печати» ниже.</p>');
      }
    }
  };

  ['sq-tema', 'sq-var'].forEach((id) => {
    el(id)?.addEventListener('change', () => {
      schitaem('smk78');
      renderRabota();
    });
  });

  el('sq-novyy')?.addEventListener('click', () => {
    schitaem('smk78');
    partiya += 1;
    renderRabota();
  });

  el('sq-proverit')?.addEventListener('click', proverit);
  el('sq-pdf')?.addEventListener('click', () => onDownloadPdf(false));
  el('sq-pdf-otv')?.addEventListener('click', () => onDownloadPdf(true));

  renderRabota();
  gotovo('smk78');
}
