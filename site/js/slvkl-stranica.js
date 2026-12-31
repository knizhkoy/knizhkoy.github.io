// Скрипт страниц «Словарные слова, 2, 3 и 4 класс».
// Работает в памяти вкладки: без localStorage, cookies и отправки данных.
import {
  kartochkiDlyaLista,
  klassSlova,
  mesta,
  otmetka,
  peremeshat,
  propuskiTekst,
  proverit,
  skl,
  slovaChetverti,
  vydelitHtml,
  zadanieOshibka,
  zadanieZnachenie,
} from './engine/slvkl.js';
import { shirina } from './engine/shirina.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('slvkl');
if (root) {
  const k = Number(root.dataset.klass);
  const el = (id) => document.getElementById(`sv-${id}`);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let pool = klassSlova(k);
  let ochered = [];
  let idx = 0;
  let vernoCnt = 0;
  let vsegoCnt = 0;
  let trudnye = []; // слова с ошибками в текущей сессии
  let seed = 17;
  let otvecheno = false;
  let vybranyBukvy = {};

  // Голос устройства (Web Speech API)
  const podderzhkaRechi = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
  const skazat = (tekst) => {
    if (!podderzhkaRechi()) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(tekst);
      u.lang = 'ru-RU';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
      return true;
    } catch {
      return false;
    }
  };

  function vybratSpisok() {
    const ch = el('chetvert').value;
    if (ch === 'trudnye' && trudnye.length) return [...trudnye];
    return slovaChetverti(k, Number(ch));
  }

  function obnovitTrudnye() {
    const opt = el('chetvert').querySelector('option[value="trudnye"]');
    if (opt) {
      opt.textContent = trudnye.length ? `Трудные слова (${trudnye.length})` : 'Трудные слова (пока пусто)';
      opt.disabled = trudnye.length === 0;
    }
    if (el('trudnye-info')) {
      el('trudnye-info').textContent = trudnye.length
        ? `В повторе: ${trudnye.length} ${skl(trudnye.length, 'слово', 'слова', 'слов')}.`
        : 'Ошибок пока нет.';
    }
  }

  function dobavitTrudnoe(q) {
    if (!trudnye.some((w) => w.s === q.s)) trudnye.push(q);
    obnovitTrudnye();
  }

  function ubratTrudnoe(q) {
    trudnye = trudnye.filter((w) => w.s !== q.s);
    obnovitTrudnye();
  }

  function startTrenazher() {
    const baza = vybratSpisok();
    const n = Number(el('skolko').value);
    seed += 13;
    const perem = peremeshat(baza, seed);
    ochered = n > 0 ? perem.slice(0, n) : perem;
    idx = 0;
    vernoCnt = 0;
    vsegoCnt = 0;
    obnovitTrudnye();
    pokazatSlovo();
  }

  function obnovitStatus() {
    const vsego = ochered.length;
    el('status').textContent = vsego
      ? `Слово ${Math.min(idx + 1, vsego)} из ${vsego}. Верно: ${vernoCnt} из ${vsegoCnt}.`
      : 'Выберите четверть, чтобы начать.';
  }

  function pokazatItog() {
    if (!vsegoCnt) {
      el('pole').innerHTML = '<div class="slkl-itog"><p>Слова закончились, но ответов пока нет. Нажмите «Начать заново».</p></div>';
      el('otvet').textContent = '';
      el('podskazka-box').hidden = true;
      obnovitStatus();
      return;
    }
    const mark = otmetka(vsegoCnt, vsegoCnt - vernoCnt);
    el('pole').innerHTML = `<div class="slkl-itog">
      <p class="sk-itogo">Готово: верно ${vernoCnt} из ${vsegoCnt}</p>
      <p>Ориентир отметки: «${mark}».</p>
      ${trudnye.length ? `<p>Слова для повтора: ${trudnye.map((w) => esc(w.s)).join(', ')}.</p>` : '<p>В этом круге всё верно.</p>'}
    </div>`;
    el('otvet').textContent = '';
    el('podskazka-box').hidden = true;
    obnovitStatus();
  }

  function pokazatSlovo() {
    otvecheno = false;
    vybranyBukvy = {};
    el('otvet').textContent = '';
    el('otvet').className = 'slkl-otvet';
    el('podskazka-box').hidden = true;
    obnovitStatus();
    if (!ochered.length || idx >= ochered.length) {
      if (ochered.length) pokazatItog();
      return;
    }

    const q = ochered[idx];
    const rezhim = el('rezhim').value;
    el('podskazka-btn').hidden = false;
    el('slushat-btn').hidden = rezhim !== 'sluh';

    if (rezhim === 'vstavit') {
      const ms = mesta(q);
      let html = '';
      let pos = 0;
      for (const m of ms) {
        html += esc(q.s.slice(pos, m.i));
        html += `<span class="slkl-gap" data-gi="${m.i}">`;
        html += m.v.map((b) => `<button type="button" class="btn slkl-b" data-gi="${m.i}" data-v="${esc(b)}">${esc(b)}</button>`).join('');
        html += '</span>';
        pos = m.i + m.n;
      }
      html += esc(q.s.slice(pos));
      el('pole').innerHTML = `<p class="slkl-slovo">${html}</p><p class="hint">Выберите верную букву на каждом месте. Прочерк значит, что буква не нужна.</p>`;
    } else if (rezhim === 'sluh') {
      el('pole').innerHTML = `<p class="slkl-slovo">Послушайте слово и запишите</p>
        <div class="slkl-vvod">
          <input id="sv-vvod" type="text" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Введите слово">
          <button type="button" class="btn primary" id="sv-proverit-sluh">Проверить</button>
        </div>
        <p class="hint">Если слово не слышно, нажмите «Подсказка»: там есть его значение.</p>`;
      el('proverit-sluh').onclick = () => proveritSluh(q);
      el('vvod').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); proveritSluh(q); }
      });
    } else if (rezhim === 'oshibka') {
      const zo = zadanieOshibka(q, pool, seed + idx * 7);
      ochered[idx] = zo.slovo;
      el('pole').innerHTML = `<p class="hint">Найдите слово с ошибкой:</p>
        <div class="slkl-vybor-4">${zo.varianty.map((w, i) => `<button type="button" class="btn slkl-opt" data-ok="${i === zo.verno ? '1' : '0'}" data-otv="${esc(zo.poyasnenie)}">${esc(w)}</button>`).join('')}</div>`;
    } else if (rezhim === 'znachenie') {
      const zz = zadanieZnachenie(q, pool, seed + idx * 11);
      el('pole').innerHTML = `<p class="slkl-znach">${esc(zz.znachenie)}</p>
        <div class="slkl-vybor-4">${zz.varianty.map((w, i) => `<button type="button" class="btn slkl-opt" data-ok="${i === zz.verno ? '1' : '0'}" data-otv="${esc(zz.poyasnenie)}">${esc(w)}</button>`).join('')}</div>`;
    }
  }

  function zafiksirovat(q, ok, text) {
    if (otvecheno) return;
    otvecheno = true;
    vsegoCnt++;
    if (ok) {
      vernoCnt++;
      ubratTrudnoe(q);
      el('otvet').className = 'slkl-otvet slkl-ok';
      el('otvet').innerHTML = `<b>Верно.</b> ${esc(text)} <span class="slkl-razbor-slovo">${vydelitHtml(q)}</span>`;
    } else {
      dobavitTrudnoe(q);
      el('otvet').className = 'slkl-otvet slkl-err';
      el('otvet').innerHTML = `<b>Ошибка.</b> ${esc(text)} Правильно: <span class="slkl-razbor-slovo">${vydelitHtml(q)}</span>`;
    }
    obnovitStatus();
  }

  function proveritSluh(q) {
    schitaem('slvkl');
    const v = el('vvod').value;
    const r = proverit(q, v);
    if (r === '') zafiksirovat(q, true, q.p);
    else if (r === 'bukva') zafiksirovat(q, false, 'Нужна большая буква.');
    else zafiksirovat(q, false, q.p);
  }

  el('pole').addEventListener('click', (e) => {
    const q = ochered[idx];
    if (!q || otvecheno) return;

    const btnB = e.target.closest('.slkl-b');
    if (btnB) {
      schitaem('slvkl');
      const gi = Number(btnB.dataset.gi);
      const val = btnB.dataset.v;
      const ms = mesta(q);
      const m = ms.find((x) => x.i === gi);
      if (!m) return;
      btnB.parentElement.querySelectorAll('.slkl-b').forEach((b) => b.classList.remove('slkl-picked', 'slkl-bad'));
      vybranyBukvy[gi] = val;
      if (val === m.verno) btnB.classList.add('slkl-picked');
      else btnB.classList.add('slkl-bad');
      if (Object.keys(vybranyBukvy).length === ms.length) {
        const allOk = ms.every((x) => vybranyBukvy[x.i] === x.verno);
        zafiksirovat(q, allOk, q.p);
      }
      return;
    }

    const btnOpt = e.target.closest('.slkl-opt');
    if (btnOpt) {
      schitaem('slvkl');
      const ok = btnOpt.dataset.ok === '1';
      btnOpt.classList.add(ok ? 'slkl-picked' : 'slkl-bad');
      zafiksirovat(q, ok, btnOpt.dataset.otv);
    }
  });

  el('podskazka-btn').onclick = () => {
    const q = ochered[idx];
    if (!q) return;
    const znach = el('rezhim').value === 'sluh' ? ` Значение: ${q.z}` : '';
    el('podskazka-box').textContent = `Подсказка: ${q.p}${znach}`;
    el('podskazka-box').hidden = false;
  };
  el('slushat-btn').onclick = () => {
    const q = ochered[idx];
    if (!q) return;
    if (!skazat(q.s)) {
      el('podskazka-box').textContent = 'На этом устройстве не найден русский голос. Попробуйте режим «Вставь букву».';
      el('podskazka-box').hidden = false;
    }
  };
  el('dalshe-btn').onclick = () => {
    schitaem('slvkl');
    if (idx < ochered.length - 1) {
      idx++;
      pokazatSlovo();
    } else {
      pokazatItog();
    }
  };
  el('zanovo-btn').onclick = () => {
    schitaem('slvkl');
    startTrenazher();
  };
  el('chetvert').onchange = () => { schitaem('slvkl'); startTrenazher(); };
  el('rezhim').onchange = () => { schitaem('slvkl'); startTrenazher(); };
  el('skolko').onchange = () => { schitaem('slvkl'); startTrenazher(); };

  // ---------- Словарный диктант голосом ----------
  let diktList = [];
  let diktIdx = 0;

  function obnovitDiktant() {
    const n = Number(el('dikt-n').value);
    diktList = peremeshat(slovaChetverti(k, Number(el('dikt-ch').value)), seed + 99).slice(0, n);
    diktIdx = 0;
    el('dikt-rezultat').innerHTML = '';
    el('dikt-vvod').value = '';
    el('dikt-status').textContent = `Готово слов для диктанта: ${diktList.length}.`;
  }
  el('dikt-ch').onchange = obnovitDiktant;
  el('dikt-n').onchange = obnovitDiktant;
  el('dikt-play').onclick = () => {
    schitaem('slvkl');
    if (!diktList.length) obnovitDiktant();
    const q = diktList[diktIdx];
    if (!q) return;
    const ok = skazat(`${q.s}. ${q.f} ${q.s}.`);
    el('dikt-status').textContent = ok
      ? `Слово ${diktIdx + 1} из ${diktList.length} произнесено.`
      : `Русский голос недоступен. Слово для записи: ${propuskiTekst(q)} (${q.z})`;
  };
  el('dikt-next').onclick = () => {
    if (diktIdx < diktList.length - 1) {
      diktIdx++;
      el('dikt-status').textContent = `Перешли к слову ${diktIdx + 1} из ${diktList.length}. Нажмите «Произнести».`;
    } else {
      el('dikt-status').textContent = 'Все слова прочитаны. Проверьте написанное ниже.';
    }
  };
  el('dikt-check').onclick = () => {
    schitaem('slvkl');
    const vvod = el('dikt-vvod').value.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
    if (!vvod.length) {
      el('dikt-rezultat').textContent = 'Сначала запишите слова через запятую или с новой строки.';
      return;
    }
    let oshibok = 0;
    const stroki = diktList.map((q, i) => {
      const est = vvod[i] ?? '';
      const r = proverit(q, est);
      if (r !== '') { oshibok++; dobavitTrudnoe(q); }
      return `<li class="${r === '' ? 'slkl-li-ok' : 'slkl-li-err'}"><b>${esc(est || '–')}</b> – ${r === '' ? 'верно' : `правильно: ${vydelitHtml(q)}`}</li>`;
    });
    const m = otmetka(diktList.length, oshibok);
    el('dikt-rezultat').innerHTML = `<p class="sk-itogo">Ошибок: ${oshibok} из ${diktList.length}. Ориентир отметки: «${m}».</p><ol class="slkl-dikt-res">${stroki.join('')}</ol>`;
  };

  // ---------- Сборщик карточек (8 / 12 / 24 слова на лист + PDF) ----------
  function previewKartochki() {
    const ch = Number(el('kart-ch').value);
    const razmer = Number(el('kart-n').value);
    const slova = slovaChetverti(k, ch).slice(0, razmer);
    el('kart-preview').innerHTML = slova.map((q) =>
      `<div class="slkl-mini-card"><div class="slkl-mini-front">${esc(propuskiTekst(q))}</div><div class="slkl-mini-back">${vydelitHtml(q)}</div></div>`
    ).join('');
  }
  el('kart-ch').onchange = previewKartochki;
  el('kart-n').onchange = previewKartochki;

  function kartochkiPdfChasti(slova, razmer, oborot) {
    const kol = razmer === 8 ? 2 : razmer === 12 ? 3 : 3;
    const ryadov = Math.ceil(razmer / kol);
    const w = 186 / kol;
    const h = 236 / ryadov;
    const x0 = 12;
    const y0 = 36;
    const out = [
      { t: oborot ? `Карточки, ${k} класс (оборот)` : `Карточки, ${k} класс (лицо)`, x: 105, y: 18, size: 7.4, c: '#222222' },
      { t: oborot ? 'Проверь себя: слово целиком' : 'Вставь буквы. Печать с двух сторон, переворот по длинному краю', x: 105, y: 26, size: 4.6, c: '#555555' },
    ];
    for (let i = 0; i <= kol; i++) out.push({ d: `M${x0 + i * w} ${y0}V${y0 + h * ryadov}`, m: [0, 0, 1], stroke: '#999999', lw: 0.25 });
    for (let j = 0; j <= ryadov; j++) out.push({ d: `M${x0} ${y0 + j * h}H${x0 + kol * w}`, m: [0, 0, 1], stroke: '#999999', lw: 0.25 });
    slova.forEach((q, i) => {
      const r = Math.floor(i / kol);
      const c = oborot ? kol - 1 - (i % kol) : i % kol;
      const txt = oborot ? q.s : propuskiTekst(q);
      const maxS = razmer === 24 ? 6.2 : 8.4;
      const sw = shirina(txt, maxS, true);
      const sz = sw > w - 8 ? (maxS * (w - 8)) / sw : maxS;
      out.push({ t: txt, x: x0 + c * w + w / 2, y: y0 + r * h + h / 2 + sz * 0.35, size: sz, c: oborot ? '#b30062' : '#222222', zhirno: true });
    });
    return out;
  }

  el('kart-pdf').onclick = async () => {
    schitaem('slvkl');
    const btn = el('kart-pdf');
    btn.disabled = true;
    const oldText = btn.textContent;
    btn.textContent = 'Собираем PDF…';
    try {
      const ch = Number(el('kart-ch').value);
      const razmer = Number(el('kart-n').value);
      const chunks = kartochkiDlyaLista(slovaChetverti(k, ch), razmer);
      const vse = chunks.flatMap((chunk) => [
        kartochkiPdfChasti(chunk, razmer, false),
        kartochkiPdfChasti(chunk, razmer, true),
      ]);
      const [reg, bold] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
        fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      ]);
      const { listyPdf } = await import('./engine/list-pdf.js');
      const bytes = await listyPdf(vse, [reg, bold], `Карточки, ${k} класс`);
      await savePdf(bytes, `slovarnye-slova-${k}-kartochki.pdf`, btn);
    } catch {
      el('kart-msg').textContent = 'Не удалось собрать PDF на этом устройстве. Используйте готовые листы ниже.';
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  };

  startTrenazher();
  obnovitDiktant();
  previewKartochki();
  gotovo('slvkl');
}
