// Страницы «Карточки по математике, 2, 3 и 4 класс»:
// подбор карточек, предпросмотр со схемами, скачивание PDF с ответами и режим «Решать на экране».
import {
  analizTrenazhera,
  esc,
  novyyTrenazher,
  proveritOtvet,
  shemaSvg,
  skl,
  sobratKartochki,
  sobratListy,
} from './engine/karmat.js';
import { html as drobHtml, kusochki } from './engine/drob-pokaz.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('karmat');
/** Текст задания или ответа: «2/7» показываем дробью с горизонтальной чертой. */
const dr = (t) => drobHtml(kusochki(String(t)));
const estDrob = (z) => /\d\/\d/.test(`${z.q} ${z.otvet}`);
if (root) {
  const klass = Number(root.dataset.klass) || 3;
  const el = (id) => document.getElementById(`km-${id}`);

  let partiya = 1;
  let trPartiya = 101;
  let trZad = [];
  let trIdx = 0;
  let trZapisi = [];

  const tekTema = () => el('tema').value;
  const tekVid = () => el('vid').value;
  const tekVar = () => Number(el('var').value) || 4;
  const bezResh = () => Boolean(el('bez-resh')?.checked);

  async function zagruzitShrift(vid) {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('Не удалось загрузить шрифт для PDF.');
    return new Uint8Array(await r.arrayBuffer());
  }

  async function skachatPdf(sOtvety) {
    const btn = sOtvety ? el('pdf-otv') : el('pdf');
    const st = el('pdf-status');
    const starText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Готовим PDF…';
    if (st) st.textContent = 'Собираем листы А4 в PDF…';
    try {
      const [{ listyPdf }, { savePdf }, reg, bold] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        zagruzitShrift('Regular'),
        zagruzitShrift('Bold'),
      ]);
      const pages = sobratListy(klass, tekTema(), tekVid(), tekVar(), partiya, sOtvety, !bezResh());
      const nazv = sOtvety
        ? `Карточки по математике, ${klass} класс: ответы`
        : `Карточки по математике, ${klass} класс`;
      const bytes = await listyPdf(pages, [reg, bold], nazv);
      const imya = `kartochki-matematika-${klass}-klass-${tekTema()}${sOtvety ? '-otvety' : ''}.pdf`;
      savePdf(bytes, imya, btn);
      if (st) st.textContent = `Готово: ${pages.length} ${skl(pages.length, 'лист', 'листа', 'листов')} А4.`;
    } catch (e) {
      if (st) st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или выберите готовые листы ниже.';
    } finally {
      btn.disabled = false;
      btn.textContent = starText;
    }
  }

  function pokazatKartochki() {
    const nabor = sobratKartochki(klass, tekTema(), tekVid(), tekVar(), partiya);
    const out = el('preview');
    if (!out) return;
    const vidPod = nabor.vid === '4' ? '4 карточки на листе' : nabor.vid === '2' ? '2 карточки на листе' : '1 большая карточка';
    const pokazPodsk = !bezResh();
    const html = [
      `<p class="krma-meta">Партия №\u00a0${nabor.partiya} · ${esc(nabor.temaNazv)} · ${vidPod} · ${nabor.variantov} ${skl(nabor.variantov, 'вариант', 'варианта', 'вариантов')}</p>`,
      `<div class="krma-setka krma-vid-${nabor.vid}">`,
      ...nabor.kartochki.map((k) => (
        `<article class="krma-karta">`
        + `<header class="krma-karta-gl"><b>№\u00a0${k.variant}</b><span>${esc(k.temaNazv)}</span></header>`
        + `<p class="krma-imya">Имя: ________________</p>`
        + `<ol class="krma-spisok">${k.zadaniya.map((z) => (
          `<li>${dr(z.q)}`
          + (z.ris ? `<div class="krma-svg">${shemaSvg(z.ris)}</div>` : '')
          + `</li>`
        )).join('')}</ol>`
        + `<details class="krma-otv"><summary>Показать ответы к карточке №\u00a0${k.variant}</summary>`
        + `<ol>${k.zadaniya.map((z) => (
          `<li><b>${dr(z.otvet)}</b>${pokazPodsk ? ` <span class="krma-resh">${dr(z.reshenie)}</span>` : ''}</li>`
        )).join('')}</ol>`
        + `</details>`
        + `</article>`
      )),
      `</div>`,
    ].join('');
    out.innerHTML = html;
  }

  function nachatTrenazher() {
    trZad = novyyTrenazher(klass, tekTema(), trPartiya);
    trIdx = 0;
    trZapisi = [];
    pokazatVopros();
  }

  function pokazatVopros() {
    const box = el('tr-box');
    if (!box) return;
    if (trIdx >= trZad.length) {
      const it = analizTrenazhera(trZapisi);
      const povt = it.povtorit.length
        ? `<p>Стоит повторить: <b>${it.povtorit.map(esc).join(', ')}</b>.</p>`
        : '<p>Ошибок нет. Можно переходить к следующей теме или распечатать карточки.</p>';
      box.innerHTML = (
        `<p class="sk-itogo">${esc(it.soobshchenie)}</p>`
        + povt
        + `<p class="krma-knopki"><button type="button" class="btn primary" id="km-tr-esche">Решать ещё 8 заданий</button></p>`
      );
      el('tr-esche').onclick = () => {
        schitaem('karmat');
        trPartiya++;
        nachatTrenazher();
      };
      return;
    }

    const z = trZad[trIdx];
    box.innerHTML = (
      `<p class="krma-tr-schet">Задание ${trIdx + 1} из ${trZad.length} · ${esc(z.vidNazv)} · ${esc(z.temaNazv)}</p>`
      + `<p class="krma-tr-vopros">${dr(z.q)}</p>`
      + (z.ris ? `<div class="krma-svg krma-svg-tr">${shemaSvg(z.ris)}</div>` : '')
      + `<form id="km-tr-form" class="krma-tr-form" autocomplete="off">`
      + `<label for="km-tr-input">Ваш ответ</label>`
      + `<input id="km-tr-input" type="text" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${estDrob(z) ? 'Например, 2/7' : 'Число или знак'}">`
      + (estDrob(z) ? '<p class="krma-tr-kak">Дробь пишите через косую черту: 2/7 – это две седьмых.</p>' : '')
      + `<div class="krma-knopki">`
      + `<button type="submit" class="btn primary">Проверить</button>`
      + `<button type="button" class="btn" id="km-tr-podsk">Подсказка</button>`
      + `</div>`
      + `</form>`
      + `<div id="km-tr-razbor" class="krma-razbor" hidden></div>`
    );

    const inp = el('tr-input');
    const raz = el('tr-razbor');
    let otvecheno = false;

    el('tr-podsk').onclick = () => {
      schitaem('karmat');
      if (!otvecheno) {
        raz.hidden = false;
        raz.className = 'krma-razbor krma-podsk';
        raz.innerHTML = `<p><b>Подсказка:</b> ${dr(z.podskazka)}</p>`;
      }
    };

    el('tr-form').onsubmit = (e) => {
      e.preventDefault();
      if (otvecheno) {
        trIdx++;
        pokazatVopros();
        return;
      }
      const r = proveritOtvet(z, inp.value);
      if (r.pusto) {
        raz.hidden = false;
        raz.className = 'krma-razbor krma-net';
        raz.innerHTML = '<p>Сначала впишите ответ в поле.</p>';
        return;
      }
      schitaem('karmat');
      otvecheno = true;
      trZapisi.push({ verno: r.verno, temaNazv: z.temaNazv });
      raz.hidden = false;
      raz.className = `krma-razbor ${r.verno ? 'krma-da' : 'krma-net'}`;
      raz.innerHTML = (
        `<p><b>${r.verno ? 'Верно!' : 'Пока неверно.'}</b> Верный ответ: <b>${dr(z.otvet)}</b>.</p>`
        + `<p><b>Решение:</b> ${dr(z.reshenie)}</p>`
        + `<p><button type="button" class="btn primary" id="km-tr-next">${trIdx + 1 < trZad.length ? 'Следующее задание' : 'Показать итог'}</button></p>`
      );
      el('tr-next').onclick = () => {
        trIdx++;
        pokazatVopros();
      };
      inp.disabled = true;
    };
  }

  el('tema').onchange = () => { schitaem('karmat'); pokazatKartochki(); nachatTrenazher(); };
  el('vid').onchange = () => { schitaem('karmat'); pokazatKartochki(); };
  el('var').onchange = () => { schitaem('karmat'); pokazatKartochki(); };
  if (el('bez-resh')) el('bez-resh').onchange = () => { schitaem('karmat'); pokazatKartochki(); };
  el('novye').onclick = () => { schitaem('karmat'); partiya++; trPartiya++; pokazatKartochki(); nachatTrenazher(); };
  el('pdf').onclick = () => { schitaem('karmat'); skachatPdf(false); };
  el('pdf-otv').onclick = () => { schitaem('karmat'); skachatPdf(true); };

  pokazatKartochki();
  nachatTrenazher();
  gotovo('karmat');
}
