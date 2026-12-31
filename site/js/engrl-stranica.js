// Интерактивная страница «Рабочие листы по английскому языку 2, 3 и 4 класс».
// Выбор темы и вида листа, «Новый лист», решение на экране, озвучка en-GB, сборка PDF (list-pdf.js).
import { VIDY_LISTOV, dannyeKlassa, dostupnyeVidy, esc, listVChasti, proveritOtvet, sobratList } from './engine/engrl.js';
import { risSvg } from './engine/engrl-ris.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('engrl');
if (root) {
  const klass = Number(root.dataset.klass) || 2;
  const d = dannyeKlassa(klass);
  const el = (id) => document.getElementById(`er-${id}`);
  const temaSel = el('tema');
  const vidSel = el('vid');
  const pdfBtn = el('pdf');
  const box = el('list');
  const otvBox = el('otvety');
  const statusEl = el('status');
  let seed = 101;
  let current = null;

  temaSel.innerHTML = [
    ['all', 'Все темы класса'],
    ...d.temy.map((t) => [t.id, t.n]),
    ...[1, 2, 3, 4].map((q) => [`q${q}`, `Проверочная за ${q} четверть`]),
  ].map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
  vidSel.innerHTML = VIDY_LISTOV.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('');

  const speak = (text) => {
    if (typeof speechSynthesis === 'undefined') return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'en-GB';
    u.rate = 0.85;
    speechSynthesis.speak(u);
  };
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-say]');
    if (btn) { schitaem('engrl'); speak(btn.dataset.say); }
  });

  const BUKVY = ['A', 'B', 'C', 'D'];
  const pole = (ok, label, shirokoe = false) => `<input type="text" class="engr-inp${shirokoe ? ' engr-wide' : ''}" data-ans="${esc(JSON.stringify([].concat(ok)))}" aria-label="${esc(label)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><span class="engr-mark" role="status"></span>`;
  const podskazka = (h) => (h?.length ? `<details class="engr-hint"><summary>Подсказка</summary>${h.map((s) => `<p>${esc(s)}</p>`).join('')}</details>` : '');
  const spisok = (items) => `<ul>${items.map((s) => `<li>${s}</li>`).join('')}</ul>`;
  const tablica = (rows, klassCss) => `<div class="engr-prokrutka" tabindex="0" role="region" aria-label="Сетка"><table class="${klassCss}"><tbody>${rows}</tbody></table></div>`;
  const voprosy = (items, bi) => items.map((it, i) =>
    `<div class="engr-q" data-correct="${it.a}">
      <p><b>${i + 1}.</b> ${esc(it.q)}${it.f ? ` <span class="engr-fraza">${esc(it.f)}</span>` : ''}</p>
      <div class="engr-opts">${it.o.map((opt, oi) => `<label class="engr-opt"><input type="radio" name="er-${bi}-${i}" value="${oi}"> <span>${BUKVY[oi]}) ${esc(opt)}</span></label>`).join('')}</div>
      <span class="engr-mark" role="status"></span>
    </div>`).join('');
  const otvetyVoprosov = (items) => spisok(items.map((it) => `<b>${BUKVY[it.a]}) ${esc(it.o[it.a])}</b> – ${esc(it.e)}`));

  /** Каждый вид задания: [разметка на экране, разметка ответов]. */
  const VID = {
    match: (b) => [
      b.items.map((it, i) => `<div class="engr-row">${risSvg(it.img, 54, `рисунок ${i + 1}`)} ${pole(it.en, `слово к рисунку ${i + 1}`)}</div>`).join('')
        + `<p>Слова: <b>${esc(b.items.map((it) => it.sprava).join(', '))}</b></p>`,
      spisok(b.items.map((it) => `<b>${esc(it.en)}</b> ${esc(it.rd)} – ${esc(it.ru)}`)),
    ],
    letters: (b) => [
      b.items.map((it) => `<div class="engr-row"><span><b>${esc(it.masked)}</b> – ${esc(it.ru)}</span> ${pole(it.answer, `слово целиком: ${it.ru}`)}</div>`).join(''),
      spisok(b.items.map((it) => `<b>${esc(it.answer)}</b> ${esc(it.rd)} – ${esc(it.ru)}`)),
    ],
    translate: (b) => [
      b.items.map((it) => `<div class="engr-row"><span>${esc(it.ru)}</span> ${pole(it.ok, `по-английски: ${it.ru}`)}</div>`).join(''),
      spisok(b.items.map((it) => `<b>${esc(it.answer)}</b> – ${esc(it.ru)}`)),
    ],
    choice: (b, bi) => [voprosy(b.items, bi) + podskazka(b.h), otvetyVoprosov(b.items)],
    reading: (b, bi) => [
      `<div class="engr-text"><p><b>${esc(b.nazv)}</b></p><p>${esc(b.text)}</p><button type="button" class="btn engr-say" data-say="${esc(b.text)}">Слушать текст</button></div>${voprosy(b.items, bi)}`,
      otvetyVoprosov(b.items),
    ],
    build: (b) => [
      b.items.map((it, i) => `<div class="engr-row"><p>${i + 1}. ${esc(it.words.join(' / '))}</p>${pole(it.ok, `предложение ${i + 1}`, true)}</div>`).join('') + podskazka(b.h),
      spisok(b.items.map((it) => `<b>${esc(it.answer)}</b> – ${esc(it.ru)}`)),
    ],
    fix: (b) => [
      b.items.map((it, i) => `<div class="engr-row"><p>${i + 1}. ${esc(it.bad)}</p>${pole(it.ok, `исправленное предложение ${i + 1}`, true)}</div>`).join('') + podskazka(b.h),
      spisok(b.items.map((it) => `<b>${esc(it.answer)}</b> – ${esc(it.e)}`)),
    ],
    wordsearch: (b) => [
      tablica(b.grid.map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join('')}</tr>`).join(''), 'engr-grid')
        + `<p><b>Найди эти слова по-английски:</b> ${esc(b.words.map((w) => w.ru).join(', '))}.</p>`,
      spisok(b.words.map((w) => `<b>${esc(w.en)}</b> – ${esc(w.ru)}`)),
    ],
    crossword: (b) => {
      const rows = Array.from({ length: b.H }, (_, r) => `<tr>${Array.from({ length: b.W }, (_, c) => {
        const w = b.words.find((q) => (q.h ? q.r === r && c >= q.c && c < q.c + q.word.length : q.c === c && r >= q.r && r < q.r + q.word.length));
        const nachalo = b.words.find((q) => q.r === r && q.c === c);
        return w ? `<td class="engr-kl">${nachalo ? nachalo.n : ''}</td>` : '<td></td>';
      }).join('')}</tr>`).join('');
      const polya = b.words.map((w) => `<div class="engr-row"><span>${w.n}, ${w.h ? 'по горизонтали' : 'по вертикали'}: ${esc(w.ru)} (букв: ${w.word.length})</span> ${pole(w.en, `слово ${w.n}: ${w.ru}`)}</div>`).join('');
      return [tablica(rows, 'engr-cross') + polya, spisok(b.words.map((w) => `${w.n}. <b>${esc(w.en)}</b> – ${esc(w.ru)}`))];
    },
    dialogue: (b) => [
      `<p>Слова: <b>${esc(b.bank.join(', '))}</b></p><div class="engr-text">${b.repliki.map(([who, line]) => `<p><b>${esc(who)}:</b> ${esc(line)}</p>`).join('')}</div>`
        + b.answers.map((a, i) => `<div class="engr-row"><span>(${i + 1})</span> ${pole(a, `пропуск ${i + 1}`)}</div>`).join(''),
      `${spisok(b.answers.map((a, i) => `(${i + 1}) <b>${esc(a)}</b>`))}<p>Перевод: ${esc(b.per)}</p>`,
    ],
    colour: (b) => [
      `<div class="engr-cards">${b.items.map((it) => `<div class="engr-card">${risSvg(it.img, 84, it.ru, true)}<p><b>${esc(it.fraza)}</b></p><button type="button" class="btn engr-say" data-say="${esc(it.fraza)}">Слушать</button></div>`).join('')}</div><p>Раскрасьте на распечатанном листе.</p>`,
      spisok(b.items.map((it) => `<b>${esc(it.fraza)}</b> – ${esc(it.ru)} ${esc(it.cRu)} цвета`)),
    ],
    own: (b) => [
      `<textarea class="engr-svoi" rows="${b.lines}" aria-label="Свои предложения по-английски" spellcheck="false"></textarea>`,
      '<p>Прочитай предложения вслух и проверь заглавную букву и знак в конце.</p>',
    ],
  };

  const obnovit = () => {
    const tema = temaSel.value;
    const est = dostupnyeVidy(klass, tema);
    for (const o of vidSel.options) o.disabled = !est.includes(o.value);
    if (!est.includes(vidSel.value)) vidSel.value = 'mix';
    current = sobratList(klass, { tema, vid: vidSel.value, seed });
    const parts = [];
    const ans = [];
    current.bloki.forEach((b, bi) => {
      const [zadanie, otvet] = VID[b.vid](b, bi);
      const zag = `${bi + 1}. ${esc(b.zag)}`;
      parts.push(`<section class="engr-block"><h3>${zag}</h3>${zadanie}</section>`);
      ans.push(`<div><p><b>${zag}</b></p>${otvet}</div>`);
    });
    box.innerHTML = `<p class="engr-sheet-head"><b>${esc(current.zagolovok)}</b></p>${parts.join('')}`;
    otvBox.innerHTML = ans.join('');
    statusEl.textContent = `Лист готов: ${current.zagolovok}.`;
    statusEl.className = 'sk-itog';
  };

  const proverit = () => {
    schitaem('engrl');
    let ok = 0;
    let vsego = 0;
    box.querySelectorAll('.engr-inp').forEach((inp) => {
      vsego++;
      const varianty = JSON.parse(inp.dataset.ans);
      const da = proveritOtvet(inp.value, varianty);
      if (da) ok++;
      inp.classList.toggle('engr-ok', da);
      inp.classList.toggle('engr-bad', !da);
      inp.nextElementSibling.textContent = da ? 'Верно' : `Ответ: ${varianty[0]}`;
    });
    box.querySelectorAll('.engr-q').forEach((q) => {
      vsego++;
      const vybor = q.querySelector('input:checked');
      const da = Boolean(vybor) && vybor.value === q.dataset.correct;
      if (da) ok++;
      q.classList.toggle('engr-ok-box', da);
      q.classList.toggle('engr-bad-box', !da);
      q.querySelector('.engr-mark').textContent = da ? 'Верно' : 'Пока нет: выберите другой вариант или откройте ответы';
    });
    statusEl.textContent = vsego ? `Верно: ${ok} из ${vsego}.` : 'Этот лист проверяется по ответам ниже.';
    statusEl.className = `sk-itog${vsego && ok === vsego ? ' da' : ''}`;
  };

  const skachatPdf = async () => {
    if (!current) return;
    schitaem('engrl');
    pdfBtn.disabled = true;
    statusEl.textContent = 'Собираем PDF…';
    try {
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./engine/holst.js'),
        import('./save-pdf.js'),
      ]);
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const pages = [listVChasti(current), listVChasti(current, { otvety: true })];
      const bytes = await listyPdf(pages, [new Uint8Array(reg), new Uint8Array(bold)], `Рабочий лист ${klass} класс`);
      await savePdf(bytes, `angliyskiy-${klass}-klass-${current.tema}.pdf`, pdfBtn);
      statusEl.textContent = 'PDF готов: лист заданий и лист ответов.';
    } catch {
      statusEl.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      pdfBtn.disabled = false;
    }
  };

  temaSel.addEventListener('change', () => { schitaem('engrl'); obnovit(); });
  vidSel.addEventListener('change', () => { schitaem('engrl'); obnovit(); });
  el('novyy').addEventListener('click', () => { schitaem('engrl'); seed += 1; obnovit(); });
  el('proverit').addEventListener('click', proverit);
  pdfBtn.addEventListener('click', skachatPdf);
  obnovit();
  gotovo('engrl');
}
