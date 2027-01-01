// Скрипт страниц «Словарные слова, 5 и 6 класс».
// Работает в памяти вкладки: без localStorage, cookies и отправки данных.
import {
  kartochkiDlyaLista,
  klassSlova,
  mesta,
  otmetka,
  peremeshat,
  podskazkaBezOtveta,
  poAlfavitu,
  poiskSlov,
  proverit,
  skl,
  strokaTablicy,
  vydelitHtml,
  zadanieOshibka,
  zadanieSobrat,
} from './engine/slv56.js';
import { stroki } from './engine/list.js';
import { shirina } from './engine/shirina.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('slv56');
if (root) {
  const k = Number(root.dataset.klass);
  const el = (id) => document.getElementById(`vq-${id}`);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const vsyaBaza = poAlfavitu(klassSlova(k));
  let rezhim = 'propuski';
  let ochered = [];
  let idx = 0;
  let vernoCnt = 0;
  let oshibokCnt = 0;
  let trudnye = [];
  let seed = 1 + Math.floor(Math.random() * 1e6); // каждый заход – новый набор
  let otvecheno = false;
  let schetZapushchen = false;
  let vybranoBukv = {};
  let sobrano = [];
  let zadSobrat = null;
  let zadOshibka = null;

  const otmetitAktivnost = () => {
    if (!schetZapushchen) {
      schetZapushchen = true;
      schitaem('slv56');
    }
  };

  const podderzhkaRechi = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
  const skazat = (tekst) => {
    if (!podderzhkaRechi()) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(tekst);
      u.lang = 'ru-RU';
      u.rate = 0.88;
      window.speechSynthesis.speak(u);
      return true;
    } catch {
      return false;
    }
  };

  function vybratSpisok() {
    const gr = el('gruppa').value;
    if (gr === 'trudnye') return trudnye.length ? [...trudnye] : [...vsyaBaza];
    if (gr.startsWith('vid:')) return vsyaBaza.filter((w) => w.vid === gr.slice(4));
    if (gr.startsWith('tema:')) return vsyaBaza.filter((w) => w.tema === gr.slice(5));
    return [...vsyaBaza];
  }

  function obnovitTrudnye() {
    const sel = el('gruppa');
    if (sel) {
      const opt = sel.querySelector('option[value="trudnye"]');
      if (opt) {
        opt.textContent = trudnye.length ? `Слова с ошибками (${trudnye.length})` : 'Слова с ошибками (пока пусто)';
        opt.disabled = trudnye.length === 0;
      }
    }
    const info = el('trudnye-info');
    if (info) {
      info.textContent = trudnye.length
        ? `На повторе: ${trudnye.length} ${skl(trudnye.length, 'слово', 'слова', 'слов')}.`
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

  function obnovitSchet() {
    const st = el('schet');
    if (!st) return;
    const total = ochered.length;
    st.textContent = `Слово ${Math.min(idx + 1, total)} из ${total}. Верно: ${vernoCnt}, ошибок: ${oshibokCnt}.`;
  }

  function startTrenazher() {
    const baza = vybratSpisok();
    const kol = Number(el('skolko').value) || 10;
    seed += 17;
    ochered = peremeshat(baza, seed).slice(0, Math.min(kol, baza.length));
    idx = 0;
    vernoCnt = 0;
    oshibokCnt = 0;
    pokazatZadanie();
  }

  function pokazatItog() {
    const area = el('arena');
    const ots = otmetka(ochered.length, oshibokCnt);
    area.innerHTML = `
      <div class="slvv-card">
        <p class="slvv-word-big">Готово! Оценка: ${ots}</p>
        <p>Разобрано слов: ${ochered.length}. Верно: ${vernoCnt}. Ошибок: ${oshibokCnt}.</p>
        <p class="slvv-meta">${trudnye.length ? `Слова с ошибками добавлены в повтор (${trudnye.length}).` : 'Все слова написаны без ошибок.'}</p>
        <div class="slvv-actions">
          <button type="button" class="btn primary" id="vq-zanovo">Начать заново</button>
          ${trudnye.length ? '<button type="button" class="btn" id="vq-povtor">Повторить ошибки</button>' : ''}
        </div>
      </div>
    `;
    el('zanovo')?.addEventListener('click', () => { otmetitAktivnost(); startTrenazher(); });
    el('povtor')?.addEventListener('click', () => {
      otmetitAktivnost();
      el('gruppa').value = 'trudnye';
      startTrenazher();
    });
    obnovitSchet();
  }

  function knopkiPodskazki(podskazkaTekst, golos = true, vStroke = 'Выберите ответ или нажмите «Подсказка».') {
    return `
      <div class="slvv-actions">
        <button type="button" class="btn" id="vq-hint-btn">Подсказка</button>
        ${golos && podderzhkaRechi() ? '<button type="button" class="btn" id="vq-say-btn">Произнести</button>' : ''}
        <button type="button" class="btn primary" id="vq-next-btn" style="display:none">Дальше</button>
      </div>
      <div id="vq-otvet" class="slvv-status" role="status">${vStroke}</div>
      <div id="vq-hint" class="slvv-meta" style="display:none">${esc(podskazkaTekst)}</div>
    `;
  }

  const prochitat = (q) => (rezhim === 'diktant' ? `${q.s}. ${q.f} ${q.s}.` : q.s);

  function privyazatObshchie(q) {
    el('hint-btn')?.addEventListener('click', () => {
      otmetitAktivnost();
      const h = el('hint');
      if (h) h.style.display = 'block';
    });
    el('say-btn')?.addEventListener('click', () => {
      otmetitAktivnost();
      skazat(prochitat(q));
    });
    el('next-btn')?.addEventListener('click', () => {
      otmetitAktivnost();
      idx += 1;
      pokazatZadanie();
    });
  }

  function zafiksirovat(q, verno, text) {
    otvecheno = true;
    const out = el('otvet');
    if (verno) {
      vernoCnt += 1;
      ubratTrudnoe(q);
      if (out) { out.className = 'slvv-status ok'; out.innerHTML = text; }
    } else {
      oshibokCnt += 1;
      dobavitTrudnoe(q);
      if (out) { out.className = 'slvv-status err'; out.innerHTML = text; }
    }
    const nxt = el('next-btn');
    if (nxt) nxt.style.display = 'inline-block';
    obnovitSchet();
  }

  function risovatPropuski(q) {
    const ms = mesta(q);
    vybranoBukv = {};
    const podpis = { '-': 'дефис', ' ': 'раздельно', '–': ms.some((m) => m.v.includes(' ')) ? 'слитно' : 'ничего' };
    const render = () => {
      const aktivM = ms.find((m) => vybranoBukv[m.i] === undefined);
      let html = '';
      let pos = 0;
      const s = q.s;
      for (const m of ms) {
        html += esc(s.slice(pos, m.i));
        const val = vybranoBukv[m.i];
        const cls = m.i === aktivM?.i && val === undefined ? 'slvv-gap slvv-gap-active' : 'slvv-gap';
        html += `<span class="${cls}">${val !== undefined ? esc(val === '–' ? '' : val) : '_'}</span>`;
        pos = m.i + m.n;
      }
      html += esc(s.slice(pos));
      const wordEl = el('word-view');
      if (wordEl) wordEl.innerHTML = html;
      const optsEl = el('gap-opts');
      if (optsEl) {
        const sled = ms.find((m) => vybranoBukv[m.i] === undefined);
        if (!sled) {
          optsEl.innerHTML = '';
        } else {
          optsEl.innerHTML = sled.v.map((v) =>
            `<button type="button" class="btn" data-m="${sled.i}" data-v="${esc(v)}">${esc(podpis[v] ?? v)}</button>`
          ).join('');
          optsEl.querySelectorAll('button').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (otvecheno) return;
              otmetitAktivnost();
              const mi = Number(btn.dataset.m);
              const val = btn.dataset.v;
              const obj = ms.find((x) => x.i === mi);
              if (val !== obj.verno) {
                zafiksirovat(q, false, `Ошибка. Верно: ${vydelitHtml(q)}. ${esc(q.p)}`);
                if (wordEl) wordEl.innerHTML = vydelitHtml(q);
                optsEl.innerHTML = '';
                return;
              }
              vybranoBukv[mi] = val;
              if (ms.every((x) => vybranoBukv[x.i] === x.verno)) {
                zafiksirovat(q, true, `Верно! ${vydelitHtml(q)}. ${esc(q.p)}`);
                if (wordEl) wordEl.innerHTML = vydelitHtml(q);
                optsEl.innerHTML = '';
              } else {
                render();
              }
            });
          });
        }
      }
    };
    el('arena').innerHTML = `
      <div class="slvv-card">
        <p class="slvv-meta">Вставьте пропущенную букву. Значение: ${esc(q.z)}</p>
        <p class="slvv-word-big" id="vq-word-view"></p>
        <div class="slvv-opts" id="vq-gap-opts"></div>
        ${knopkiPodskazki(podskazkaBezOtveta(q))}
      </div>
    `;
    privyazatObshchie(q);
    render();
  }

  function risovatSobrat(q) {
    zadSobrat = zadanieSobrat(q, seed + idx * 13);
    sobrano = [];
    const render = () => {
      const target = el('sobr-view');
      if (target) target.textContent = sobrano.map((x) => x.b).join('') || '…';
      el('arena').querySelectorAll('.slvv-tile').forEach((btn) => {
        btn.disabled = otvecheno || sobrano.some((x) => x.i === Number(btn.dataset.i));
      });
    };
    el('arena').innerHTML = `
      <div class="slvv-card">
        <p class="slvv-meta">Соберите слово по значению: ${esc(q.z)}</p>
        <p class="slvv-word-big" id="vq-sobr-view">…</p>
        <div class="slvv-tiles">
          ${zadSobrat.bukvy.map((b, i) => `<button type="button" class="slvv-tile" data-i="${i}" data-b="${esc(b)}">${b === ' ' ? 'пробел' : esc(b)}</button>`).join('')}
        </div>
        <div class="slvv-actions">
          <button type="button" class="btn" id="vq-sobr-clear">Стереть</button>
          <button type="button" class="btn primary" id="vq-sobr-check">Проверить</button>
        </div>
        ${knopkiPodskazki(zadSobrat.podskazka, true, 'Нажимайте на буквы, потом «Проверить».')}
      </div>
    `;
    privyazatObshchie(q);
    el('arena').querySelectorAll('.slvv-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (otvecheno) return;
        otmetitAktivnost();
        sobrano.push({ i: Number(btn.dataset.i), b: btn.dataset.b });
        render();
      });
    });
    el('sobr-clear')?.addEventListener('click', () => {
      if (otvecheno) return;
      sobrano = [];
      render();
    });
    el('sobr-check')?.addEventListener('click', () => {
      if (otvecheno) return;
      otmetitAktivnost();
      const vvod = sobrano.map((x) => x.b).join('');
      const res = proverit(q, vvod);
      if (res === '') zafiksirovat(q, true, `Верно! ${vydelitHtml(q)}. ${esc(q.p)}`);
      else zafiksirovat(q, false, `Вышло «${esc(vvod || 'пусто')}». Верно: ${vydelitHtml(q)}. ${esc(q.p)}`);
      render();
    });
    render();
  }

  function risovatOshibka(q) {
    zadOshibka = zadanieOshibka(q, vsyaBaza, seed + idx * 19);
    el('arena').innerHTML = `
      <div class="slvv-card">
        <p class="slvv-meta">Найдите слово с ошибкой:</p>
        <div class="slvv-opts">
          ${zadOshibka.varianty.map((w, i) => `<button type="button" class="btn" data-i="${i}">${esc(w)}</button>`).join('')}
        </div>
        ${knopkiPodskazki(zadOshibka.podskazka, false)}
      </div>
    `;
    privyazatObshchie(zadOshibka.slovo);
    el('arena').querySelectorAll('.slvv-opts button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (otvecheno) return;
        otmetitAktivnost();
        const i = Number(btn.dataset.i);
        if (i === zadOshibka.verno) {
          zafiksirovat(zadOshibka.slovo, true, `Верно! Ошибка в слове «${esc(zadOshibka.wrong)}». ${vydelitHtml(zadOshibka.slovo)}. ${esc(zadOshibka.slovo.p)}`);
        } else {
          zafiksirovat(zadOshibka.slovo, false, `Ошибка. Неверно написано «${esc(zadOshibka.wrong)}». Правильно: ${vydelitHtml(zadOshibka.slovo)}.`);
        }
      });
    });
  }

  function risovatDiktant(q) {
    el('arena').innerHTML = `
      <div class="slvv-card">
        <p class="slvv-meta">${podderzhkaRechi() ? 'Нажмите «Произнести» и запишите слово. Значение:' : 'Запишите слово по значению:'} ${esc(q.z)}</p>
        <div class="slvv-actions">
          <input type="text" id="vq-dict-inp" class="slvv-dict-input" placeholder="Введите слово" aria-label="Слово" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
          <button type="button" class="btn primary" id="vq-dict-check">Проверить</button>
        </div>
        ${knopkiPodskazki(podskazkaBezOtveta(q), true, 'Запишите слово и нажмите «Проверить».')}
      </div>
    `;
    privyazatObshchie(q);
    const proveritVvod = () => {
      if (otvecheno) return;
      otmetitAktivnost();
      const val = el('dict-inp').value;
      const res = proverit(q, val);
      if (res === '') zafiksirovat(q, true, `Верно! ${vydelitHtml(q)}. ${esc(q.p)}`);
      else if (res === 'bukva') zafiksirovat(q, false, `Слово верное, но нужна большая буква: ${vydelitHtml(q)}.`);
      else zafiksirovat(q, false, `Вы написали «${esc(val.trim() || 'пусто')}». Верно: ${vydelitHtml(q)}. ${esc(q.p)}`);
    };
    el('dict-check')?.addEventListener('click', proveritVvod);
    el('dict-inp')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') proveritVvod(); });
    if (podderzhkaRechi()) skazat(prochitat(q));
  }

  function pokazatZadanie() {
    if (!ochered.length) { startTrenazher(); return; }
    if (idx >= ochered.length) { pokazatItog(); return; }
    otvecheno = false;
    const q = ochered[idx];
    if (rezhim === 'propuski') risovatPropuski(q);
    else if (rezhim === 'sobrat') risovatSobrat(q);
    else if (rezhim === 'oshibka') risovatOshibka(q);
    else risovatDiktant(q);
    obnovitSchet();
  }

  // Переключатели режимов
  root.querySelectorAll('[data-rezhim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      otmetitAktivnost();
      rezhim = btn.dataset.rezhim;
      root.querySelectorAll('[data-rezhim]').forEach((b) => b.classList.toggle('primary', b === btn));
      startTrenazher();
    });
  });

  el('gruppa')?.addEventListener('change', () => { otmetitAktivnost(); startTrenazher(); });
  el('skolko')?.addEventListener('change', () => { otmetitAktivnost(); startTrenazher(); });
  el('novyy')?.addEventListener('click', () => { otmetitAktivnost(); startTrenazher(); });

  // Поиск по алфавитному списку
  const tbody = el('slova-tbody');
  const countEl = el('poisk-count');
  function risovatTablicu() {
    if (!tbody) return;
    const q = el('poisk')?.value || '';
    const v = el('filtr-vid')?.value || 'vse';
    const base = v === 'vse' ? vsyaBaza : vsyaBaza.filter((w) => w.vid === v);
    const list = poiskSlov(base, q);
    if (countEl) {
      countEl.textContent = `Показано: ${list.length} ${skl(list.length, 'слово', 'слова', 'слов')} из ${vsyaBaza.length}.`;
    }
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="2">По вашему запросу слов не нашлось. Попробуйте другое слово или сбросьте фильтр.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(strokaTablicy).join('');
  }

  el('poisk')?.addEventListener('input', () => { otmetitAktivnost(); risovatTablicu(); });
  el('filtr-vid')?.addEventListener('change', () => { otmetitAktivnost(); risovatTablicu(); });

  // Карточки в PDF: 12 на лист, трудные буквы цветом
  function kartochkaPdf(w, x, y) {
    const ch = [{ d: `M${x} ${y}h90v38h-90Z`, m: [0, 0, 1], stroke: '#555555', lw: 0.3, fill: 'none' }];
    const size = Math.min(6.6, (6.6 * 80) / shirina(w.s, 6.6, true));
    let kx = x + 5;
    [...w.s].forEach((b, i) => {
      if (b !== ' ') ch.push({ t: b, x: kx, y: y + 9, size, sleva: true, zhirno: true, c: w.t.includes(i) ? '#b30062' : '#222222' });
      const sh = shirina(b, size, true);
      if (i === w.u && b !== 'ё') ch.push({ d: `M${kx + sh / 2 - 0.3} ${y + 9 - size * 0.62}L${kx + sh / 2 + 0.7} ${y + 9 - size * 0.76}`, m: [0, 0, 1], stroke: '#222222', lw: 0.35 });
      kx += sh;
    });
    const tekst = [...stroki(w.z, 80, 4.2).map((s) => [s, '#222222']), ...stroki(w.p, 80, 4.2).map((s) => [s, '#555555'])];
    tekst.forEach(([s, c], i) => ch.push({ t: s, x: x + 5, y: y + 16 + i * 5, size: 4.2, sleva: true, c }));
    return ch;
  }

  el('pdf-btn')?.addEventListener('click', async () => {
    otmetitAktivnost();
    const btn = el('pdf-btn');
    const msg = el('pdf-msg');
    btn.disabled = true;
    msg.textContent = 'Собираем PDF с карточками…';
    try {
      const shrifty = await Promise.all(['Regular', 'Bold'].map((v) => fetch(`../../fonts/PTSans-${v}.ttf`).then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b))));
      const { listyPdf } = await import('./engine/list-pdf.js');
      const kol = Number(el('pdf-skolko').value);
      const list = kol ? vybratSpisok().slice(0, kol) : vybratSpisok();
      const vse = kartochkiDlyaLista(list, 12).map((p, pi) => [
        { t: `Словарные слова, ${k} класс: карточки, лист ${pi + 1}`, x: 105, y: 18, size: 6.5, c: '#222222' },
        { t: 'Разрежь по линиям', x: 105, y: 26, size: 4.6, c: '#444444' },
        ...p.flatMap((w, i) => kartochkaPdf(w, 14 + (i % 2) * 92, 34 + Math.floor(i / 2) * 41)),
      ]);
      await savePdf(await listyPdf(vse, shrifty, `Словарные слова, ${k} класс: карточки`), `slovarnye-slova-${k}-klass-kartochki.pdf`, btn);
      msg.textContent = `Готово: ${list.length} ${skl(list.length, 'карточка', 'карточки', 'карточек')}.`;
    } catch {
      msg.textContent = 'Не удалось собрать PDF. Скачайте готовые карточки в разделе «Листы для печати» ниже.';
    } finally {
      btn.disabled = false;
    }
  });

  obnovitTrudnye();
  risovatTablicu();
  startTrenazher();
  gotovo('slv56');
}
