// Страницы «Биографии писателей», «Биография Пушкина», «Биография Лермонтова».
import {
  esc,
  filtrPisateley,
  kartochkaHtml,
  LERMONTOV,
  listyDoklada,
  listyRasskaza,
  minutVsluh,
  PISATELI,
  poschitatSlova,
  PUSHKIN,
  sklonenie,
  slovSlovom,
  sobratDoklad,
  sovremHtml,
} from './engine/biogp.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('biogp');
if (root) {
  const $ = (id) => document.getElementById(id);
  const na = (el, sobytie, f) => el.addEventListener(sobytie, (e) => { schitaem('biogp'); f(e); });
  if (root.dataset.klass === 'all') spisok(); else monografiya(root.dataset.klass === 'lermontov' ? LERMONTOV : PUSHKIN);
  gotovo('biogp');

  // ---------- Общая страница: 30 писателей ----------
  function spisok() {
    const [poisk, klass, sort, box, schet, kto] = ['xb-poisk', 'xb-klass', 'xb-sort', 'xb-spisok', 'xb-schet', 'xb-sovrem-kto'].map($);
    const risovat = () => {
      const list = filtrPisateley({ poisk: poisk.value, klass: klass.value, sortirovka: sort.value });
      schet.textContent = list.length ? `Найдено писателей: ${list.length} из ${PISATELI.length}` : 'Никого не нашли. Попробуйте фамилию, город или название книги.';
      box.innerHTML = list.map(kartochkaHtml).join('');
    };
    na(poisk, 'input', risovat);
    na(klass, 'change', risovat);
    na(sort, 'change', risovat);
    na(kto, 'change', () => { $('xb-sovrem-otvet').innerHTML = sovremHtml(kto.value); });
    risovat(); // браузер мог восстановить поля после возврата на страницу
    $('xb-sovrem-otvet').innerHTML = sovremHtml(kto.value);
  }

  // ---------- Страница о Пушкине или Лермонтове ----------
  function monografiya(data) {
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
    const pokazat = (d) => {
      dlina = d;
      vkladki.forEach((b) => { b.classList.toggle('biog-aktivna', b.dataset.dlina === d); b.setAttribute('aria-pressed', String(b.dataset.dlina === d)); });
      root.querySelectorAll('[data-rasskaz]').forEach((el) => { el.hidden = el.dataset.rasskaz !== d; });
      const n = poschitatSlova(data.rasskazy[d]);
      $('xb-rasskaz-slov').textContent = `Объём: ${slovSlovom(n)}, читать вслух примерно ${minutVsluh(n, d)} мин.`;
    };
    vkladki.forEach((b) => na(b, 'click', () => pokazat(b.dataset.dlina)));
    const pdfR = $('xb-rasskaz-pdf');
    na(pdfR, 'click', () => skachat(pdfR, $('xb-rasskaz-status'), listyRasskaza(data.imya, data.rasskazy[dlina], `Биография, ${dlina.replace('-', '–')} класс`), `${data.id}-${dlina}-klass.pdf`, data.imya));
    pokazat('1-4');

    // Помощник «Собрать доклад»
    const [klass, minuty, tekst, slov, pdfD] = ['xb-dok-klass', 'xb-dok-min', 'xb-dok-text', 'xb-dok-slov', 'xb-dok-pdf'].map($);
    const chasti = [...root.querySelectorAll('input[name="xb-chast"]')];
    let doklad;
    const obyom = () => {
      const n = poschitatSlova(tekst.value);
      const min = minutVsluh(n, klass.value);
      const korotko = min < Number(minuty.value) && chasti.some((c) => !c.checked);
      slov.textContent = `В тексте ${slovSlovom(n)}, это примерно ${min} ${sklonenie(min, 'минута', 'минуты', 'минут')} вслух.${korotko ? ' Чтобы доклад стал длиннее, отметьте ещё одну часть.' : ''}`;
    };
    const obnovit = () => {
      doklad = sobratDoklad({ geroj: data.id, klass: klass.value, minuty: minuty.value, chasti: chasti.filter((c) => c.checked).map((c) => c.value) });
      $('xb-dok-plan').innerHTML = `<p>План доклада</p><ol>${doklad.plan.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
      tekst.value = doklad.tekst;
      obyom();
    };
    [klass, minuty, ...chasti].forEach((el) => na(el, 'change', obnovit));
    na(tekst, 'input', obyom);
    na(pdfD, 'click', () => skachat(pdfD, $('xb-dok-status'), listyDoklada({ ...doklad, tekst: tekst.value }), `doklad-${data.id}.pdf`, doklad.zagolovok));
    obnovit();

    // Викторина
    const box = $('xb-viktorina');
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
      const verno = [...otvety].filter(([qi, oi]) => data.viktorina[qi].verno === oi).length;
      $('xb-viktorina-schet').textContent = otvety.size ? `Отвечено: ${otvety.size} из ${data.viktorina.length}, верно: ${verno}.` : `Всего вопросов: ${data.viktorina.length}. Выберите ответ или откройте подсказку.`;
    };
    const zanovo = () => {
      otvety.clear();
      box.innerHTML = data.viktorina.map((q, qi) => `<div class="biog-viktorina-karta">${karta(q, qi)}</div>`).join('');
      schetchik();
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-qi]');
      if (!b || b.disabled) return;
      schitaem('biogp');
      const qi = Number(b.dataset.qi);
      otvety.set(qi, Number(b.dataset.oi));
      box.children[qi].innerHTML = karta(data.viktorina[qi], qi); // перерисовываем только этот вопрос: чужие подсказки остаются открытыми
      schetchik();
    });
    na($('xb-viktorina-sbros'), 'click', zanovo);
    zanovo();
  }
}
