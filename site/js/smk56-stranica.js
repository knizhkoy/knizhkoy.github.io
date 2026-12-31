// Скрипт страниц самостоятельных работ по математике (5 или 6 класс по data-klass).
import {
  escHtml,
  htmlDrobi,
  proveritVariant,
  sobratRabotu,
} from './engine/smk56.js';
import { sklon } from './engine/smk56-obsh.js';
import { risunok } from './engine/smk56-risunki.js';
import { vSvg } from './engine/list.js';
import { skachatRabotuPdf } from './engine/smk56-list.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('smk56');
const chertezh = (ris) => { const r = risunok(ris); return `<svg class="smks-ris" viewBox="0 0 ${r.w} ${r.h}" style="max-width:${r.w * 6}px" role="img" aria-label="Чертёж к заданию">${vSvg(r.els)}</svg>`; };
if (root) {
  const el = (id) => document.getElementById(id);
  const klass = Number(root.dataset.klass) === 6 ? 6 : 5;
  let partiya = 1;
  let tekushaya = null;

  const readParams = () => ({
    klass,
    temaId: el('so-tema')?.value || '',
    variantov: Number(el('so-var')?.value || 2),
    partiya,
  });

  const renderRabota = () => {
    const p = readParams();
    tekushaya = sobratRabotu(p);
    const box = el('so-rabota');
    if (box) {
      box.innerHTML = tekushaya.varianty.map((vObj) => {
        const zadHtml = vObj.zadaniya.map((z) => `
          <div class="smks-zadanie" data-zid="${escHtml(z.id)}">
            <div class="smks-zad-shapka">
              <span class="smks-nomer">Задание ${z.nomer}${z.zvezdochka ? ' *' : ''}</span>
              <span class="smks-ball">${z.bally}\u00a0${sklon(z.bally, 'балл', 'балла', 'баллов')}</span>
            </div>
            <p class="smks-vopros">${htmlDrobi(z.vopros)}</p>
            ${z.ris ? chertezh(z.ris) : ''}
            <div class="smks-vvod">
              <label for="so-inp-${escHtml(z.id)}">Ваш ответ:</label>
              <input id="so-inp-${escHtml(z.id)}" class="smks-input" type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-zid="${escHtml(z.id)}" data-var="${vObj.variant}">
            </div>
            <details class="smks-podskazka">
              <summary>Подсказка</summary>
              <p>${htmlDrobi(z.podskazka)}</p>
            </details>
            <div class="smks-razbor" id="so-raz-${escHtml(z.id)}" hidden></div>
          </div>
        `).join('');

        return `
          <div class="smks-variant" data-var="${vObj.variant}">
            <h3>${escHtml(vObj.temaNazv)} – вариант ${vObj.variant}</h3>
            <p class="smks-meta">${vObj.klass}\u00a0класс · заданий:\u00a0${vObj.zadaniya.length} · максимум:\u00a0${vObj.maxBally}\u00a0${sklon(vObj.maxBally, 'балл', 'балла', 'баллов')} · партия\u00a0№\u00a0${vObj.partiya}</p>
            ${zadHtml}
            <div class="smks-var-itog" id="so-vitog-${vObj.variant}" hidden></div>
          </div>
        `;
      }).join('');
    }

    const out = el('so-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">Готово: ${tekushaya.klass}\u00a0класс · ${escHtml(tekushaya.temaNazv)} · ${tekushaya.variantov}\u00a0${sklon(tekushaya.variantov, 'вариант', 'варианта', 'вариантов')}</p><p>Впишите ответы (дробь пишите как 3/4, смешанное число – как 1 1/2, координаты – как 2; −3) и нажмите «Проверить». Разбор решений появится после проверки.</p>`;
    }
  };

  const proverit = () => {
    if (!tekushaya) return;
    schitaem('smk56');
    const summaryParts = [];
    tekushaya.varianty.forEach((vObj) => {
      const answers = {};
      root.querySelectorAll(`.smks-input[data-var="${vObj.variant}"]`).forEach((inp) => {
        answers[inp.dataset.zid] = inp.value;
      });
      const res = proveritVariant(vObj, answers);
      res.detali.forEach((d) => {
        const card = root.querySelector(`.smks-zadanie[data-zid="${d.id}"]`);
        const raz = el(`so-raz-${d.id}`);
        if (card) {
          card.classList.remove('smks-da', 'smks-net');
          card.classList.add(d.verno ? 'smks-da' : 'smks-net');
        }
        if (raz) {
          raz.innerHTML = `<p class="smks-itog-stroka"><b>${d.verno ? 'Верно.' : d.userOtvet ? 'Есть ошибка.' : 'Нет ответа.'}</b> Правильный ответ: <b>${htmlDrobi(d.otvet)}</b> (${d.bally} из ${d.maxBally}\u00a0б.)</p><p class="smks-shagi">${htmlDrobi(d.razbor)}</p>`;
          raz.hidden = false;
        }
      });
      const vi = el(`so-vitog-${vObj.variant}`);
      if (vi) {
        vi.innerHTML = `<p>Вариант ${vObj.variant}: <b>${res.nabrano} из ${res.maxBally}\u00a0б.</b> · примерная отметка «${res.otmetka}». ${escHtml(res.poyasnenie)}</p>`;
        vi.hidden = false;
      }
      summaryParts.push(`Вар.\u00a0${vObj.variant}: ${res.nabrano}/${res.maxBally}\u00a0б. («${res.otmetka}»)`);
    });

    const out = el('so-otvet');
    if (out) {
      out.innerHTML = `<p class="sk-itogo">${summaryParts.join(' · ')}</p><p>Разбор решений открыт под каждым заданием. Окончательную отметку ставит школа по своим правилам.</p>`;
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
    schitaem('smk56');
    const out = el('so-otvet');
    try {
      const [{ listyPdf }, { savePdf }, shrift] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        loadFonts(),
      ]);
      await skachatRabotuPdf(tekushaya, sOtvety, {
        listyPdf,
        shrift,
        savePdf: (bytes, name) => savePdf(bytes, name, el(sOtvety ? 'so-pdf-otv' : 'so-pdf')),
      });
    } catch {
      if (out) {
        out.insertAdjacentHTML('beforeend', '<p>Не удалось собрать PDF. Скачайте готовый лист в разделе «Листы для печати» ниже.</p>');
      }
    }
  };

  ['so-tema', 'so-var'].forEach((id) => {
    el(id)?.addEventListener('change', () => {
      schitaem('smk56');
      renderRabota();
    });
  });

  el('so-novyy')?.addEventListener('click', () => {
    schitaem('smk56');
    partiya += 1;
    renderRabota();
  });

  el('so-proverit')?.addEventListener('click', proverit);
  el('so-pdf')?.addEventListener('click', () => onDownloadPdf(false));
  el('so-pdf-otv')?.addEventListener('click', () => onDownloadPdf(true));

  renderRabota();
  gotovo('smk56');
}
