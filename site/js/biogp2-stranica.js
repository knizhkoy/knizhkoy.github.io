// Страницы «Биография Толстого», «Биография Чехова», «Биография Некрасова», «Биография Есенина».
import {
  esc,
  listyDoklada,
  listyRasskaza,
  minutVsluh,
  PO_ID,
  poschitatSlova,
  sklonenie,
  slovSlovom,
  sobratDoklad,
  TOLSTOY,
} from './engine/biogp2.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('biogp2');
if (root) {
  const $ = (id) => document.getElementById(id);
  const na = (el, sobytie, f) => el.addEventListener(sobytie, (e) => { schitaem('biogp2'); f(e); });
  const data = PO_ID[root.dataset.klass] ?? TOLSTOY;
  monografiya(data);
  gotovo('biogp2');

  function monografiya(d) {
    async function skachat(knopka, status, listy, fayl, nazvanie) {
      knopka.disabled = true;
      status.textContent = 'Собираем PDF…';
      try {
        const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
        const { listyPdf } = await import('./engine/list-pdf.js');
        savePdf(await listyPdf(listy, [new Uint8Array(reg), new Uint8Array(bold)], nazvanie), fayl, knopka);
        status.textContent = 'Файл PDF готов.';
      } catch (e) {
        console.error(e);
        status.textContent = 'Не получилось собрать PDF. Обновите страницу и попробуйте ещё раз.';
      }
      knopka.disabled = false;
    }

    // Три рассказа: все лежат в странице, вкладка показывает один.
    let dlina = '1-4';
    const vkladki = root.querySelectorAll('[data-dlina]');
    const pokazat = (k) => {
      dlina = k;
      vkladki.forEach((b) => {
        b.classList.toggle('biog-aktivna', b.dataset.dlina === k);
        b.setAttribute('aria-pressed', String(b.dataset.dlina === k));
      });
      root.querySelectorAll('[data-rasskaz]').forEach((el) => { el.hidden = el.dataset.rasskaz !== k; });
      const n = poschitatSlova(d.rasskazy[k]);
      $('xw-rasskaz-slov').textContent = `Объём: ${slovSlovom(n)}, читать вслух примерно ${minutVsluh(n, k)} мин.`;
    };
    vkladki.forEach((b) => na(b, 'click', () => pokazat(b.dataset.dlina)));
    const pdfR = $('xw-rasskaz-pdf');
    na(pdfR, 'click', () => skachat(pdfR, $('xw-rasskaz-status'), listyRasskaza(d.imya, d.rasskazy[dlina], `Биография, ${dlina.replace('-', '–')} класс`), `${d.id}-${dlina}-klass.pdf`, d.imya));
    pokazat('1-4');

    // Помощник «Собрать доклад»
    const [klass, minuty, tekst, slov, pdfD] = ['xw-dok-klass', 'xw-dok-min', 'xw-dok-text', 'xw-dok-slov', 'xw-dok-pdf'].map($);
    const chasti = [...root.querySelectorAll('input[name="xw-chast"]')];
    let doklad;
    const obyom = () => {
      const n = poschitatSlova(tekst.value);
      const min = minutVsluh(n, klass.value);
      const korotko = min < Number(minuty.value) && chasti.some((c) => !c.checked);
      slov.textContent = `В тексте ${slovSlovom(n)}, это примерно ${min} ${sklonenie(min, 'минута', 'минуты', 'минут')} вслух.${korotko ? ' Чтобы доклад стал длиннее, отметьте ещё одну часть.' : ''}`;
    };
    const obnovit = () => {
      doklad = sobratDoklad({ geroj: d.id, klass: klass.value, minuty: minuty.value, chasti: chasti.filter((c) => c.checked).map((c) => c.value) });
      $('xw-dok-plan').innerHTML = `<p>План доклада</p><ol>${doklad.plan.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
      tekst.value = doklad.tekst;
      obyom();
    };
    [klass, minuty, ...chasti].forEach((el) => na(el, 'change', obnovit));
    na(tekst, 'input', obyom);
    na(pdfD, 'click', () => skachat(pdfD, $('xw-dok-status'), listyDoklada({ ...doklad, tekst: tekst.value }), `doklad-${d.id}.pdf`, doklad.zagolovok));
    obnovit();

    // Викторина
    const box = $('xw-viktorina');
    const otvety = new Map();
    const karta = (q, qi) => {
      const o = otvety.get(qi);
      const knopki = q.otvety.map((t, oi) => `<button type="button" class="btn${o === undefined ? '' : oi === q.verno ? ' biog-verno' : oi === o ? ' biog-oshibka' : ''}" data-qi="${qi}" data-oi="${oi}"${o === undefined ? '' : ' disabled'}>${'АБВГ'[oi]}) ${esc(t)}</button>`).join('');
      const niz = o === undefined
        ? `<details class="biog-podskazka"><summary>Подсказка</summary><p>${esc(q.podskazka)}</p></details>`
        : `<div class="biog-poyasnenie" role="status"><b>${o === q.verno ? 'Верно.' : `Нет, правильный ответ – ${'АБВГ'[q.verno]}.`}</b> ${esc(q.poyasnenie)}</div>`;
      return `<p class="biog-viktorina-vopros">${qi + 1}. ${esc(q.vopros)}</p><div class="biog-viktorina-otvety">${knopki}</div>${niz}`;
    };
    const schetchik = () => {
      const verno = [...otvety].filter(([qi, oi]) => d.viktorina[qi].verno === oi).length;
      $('xw-viktorina-schet').textContent = otvety.size ? `Отвечено: ${otvety.size} из ${d.viktorina.length}, верно: ${verno}.` : `Всего вопросов: ${d.viktorina.length}. Выберите ответ или откройте подсказку.`;
    };
    const zanovo = () => {
      otvety.clear();
      box.innerHTML = d.viktorina.map((q, qi) => `<div class="biog-viktorina-karta">${karta(q, qi)}</div>`).join('');
      schetchik();
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-qi]');
      if (!b || b.disabled) return;
      schitaem('biogp2');
      const qi = Number(b.dataset.qi);
      otvety.set(qi, Number(b.dataset.oi));
      box.children[qi].innerHTML = karta(d.viktorina[qi], qi);
      schetchik();
    });
    na($('xw-viktorina-sbros'), 'click', zanovo);
    zanovo();
  }
}
