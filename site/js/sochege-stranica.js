// Страница «Сочинение ЕГЭ 2027 по русскому языку»: помощник с подсчётом слов,
// самопроверкой К1–К10, таймером по желанию, PDF, поиском проблем и клише, тренажёром «Найдите недочёт».
import {
  KLISHE,
  MAX_BALLOV,
  TEKSTY,
  TRENAZHER,
  abzacyTekst,
  formatTekst,
  razobratChernovik,
  slovTekst,
  stranicyPdf,
  tekstPoId,
  tekstPoTeme,
} from './engine/sochege.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('sochege');
if (root) {
  const KLUCH = 'sochege-chernovik-2027';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (id) => document.getElementById(`sgeg-${id}`);

  const zapomnit = (d) => { try { localStorage.setItem(KLUCH, JSON.stringify(d)); } catch { /* память недоступна */ } };
  const vspomnit = () => { try { return JSON.parse(localStorage.getItem(KLUCH)); } catch { return null; } };

  const chitatPolya = () => ({
    tekstId: el('tema-vybor').value,
    tema: el('tema').value.trim(),
    chernovik: el('tekst').value,
    proverka: {
      opora: el('ck-opora').checked,
      k1: el('ck-k1').checked,
      p1: el('ck-p1').checked,
      p2: el('ck-p2').checked,
      svyaz: el('ck-svyaz').checked,
      k3: el('k3').value,
      k4: el('ck-k4').checked,
      logOsh: Number(el('log').value),
      k6: el('ck-k6').checked,
      orfOsh: Number(el('orf').value),
      punkOsh: Number(el('punk').value),
      gramOsh: Number(el('gram').value),
      rechOsh: Number(el('rech').value),
    },
  });

  const pokazatIshodnyy = (d) => {
    const t = tekstPoId(d.tekstId) || tekstPoTeme(d.tema);
    el('ishodnyy').hidden = !t;
    if (t) {
      el('ishodnyy-zag').textContent = `Учебный текст: «${t.nazv}»`;
      el('ishodnyy-tekst').textContent = formatTekst(t.predl);
    }
  };

  const obnovit = () => {
    const d = chitatPolya();
    const r = razobratChernovik(d);
    const b = r.bally;
    const povt = r.povtory.length
      ? `<p class="sgeg-povt">Часто повторяются: ${r.povtory.map((x) => `<b>${esc(x.slovo)}</b> (${x.skolko})`).join(', ')}. Проверьте, нельзя ли заменить часть повторов.</p>`
      : '';
    const zadanie = r.minus ? `<p class="sgeg-povt">Вопрос из задания переписан полностью: эти слова (${r.minus}) в объём не входят.</p>` : '';
    const detail = b.nol
      ? `<p class="sgeg-warn">${esc(b.prichina)}</p>`
      : `<p class="sgeg-bally">К1 – ${b.K1}/1, К2 – ${b.K2}/3, К3 – ${b.K3}/2, К4 – ${b.K4}/1, К5 – ${b.K5}/2, К6 – ${b.K6}/1, К7 – ${b.K7}/3, К8 – ${b.K8}/3, К9 – ${b.K9}/3, К10 – ${b.K10}/3</p>${b.prichina ? `<p class="sgeg-warn">${esc(b.prichina)}</p>` : ''}`;

    el('itog').innerHTML = `<p class="sk-itogo"><b>${slovTekst(r.slov)}</b> <span>${abzacyTekst(r.abzacy)} · самопроверка ${b.vsego}\u00a0из\u00a0${MAX_BALLOV}</span></p>
      <p class="sgeg-sovet sgeg-st-${r.status}">${esc(r.sovet)}</p>${detail}${zadanie}${povt}`;
    pokazatIshodnyy(d);
    zapomnit(d);
  };

  const izmenit = (fn) => () => { schitaem('sochege'); if (fn) fn(); obnovit(); };

  const zapolnitVstavki = () => {
    const nach = KLISHE.filter((x) => x[0] === 'Позиция автора' || x[0] === 'Первый пример' || x[0] === 'Второй пример').slice(0, 12);
    const sv = KLISHE.filter((x) => x[0] === 'Смысловая связь' || x[0] === 'Своё отношение' || x[0] === 'Вывод').slice(0, 12);
    el('nachalo').innerHTML = nach.map(([, f]) => `<option value="${esc(f)}">${esc(f)}</option>`).join('');
    el('svyazka').innerHTML = sv.map(([, f]) => `<option value="${esc(f)}">${esc(f)}</option>`).join('');
  };

  const vstavit = (id, sNovoy) => izmenit(() => {
    const ta = el('tekst');
    const v = ta.value.trimEnd();
    const fraza = el(id).value;
    ta.value = v ? `${v}${sNovoy ? '\n\n' : ' '}${fraza}` : fraza;
    ta.focus();
  });

  el('tema-vybor').onchange = izmenit(() => {
    const t = tekstPoId(el('tema-vybor').value);
    if (t) { el('tema').value = t.tema; return; }
    if (tekstPoTeme(el('tema').value)) el('tema').value = '';
    el('tema').focus();
  });
  el('tema').oninput = izmenit();
  el('tekst').oninput = izmenit();

  for (const id of ['ck-opora', 'ck-k1', 'ck-p1', 'ck-p2', 'ck-svyaz', 'ck-k4', 'ck-k6', 'k3', 'log', 'orf', 'punk', 'gram', 'rech']) {
    el(id).onchange = izmenit();
  }
  el('vst-nach').onclick = vstavit('nachalo', true);
  el('vst-sv').onclick = vstavit('svyazka', false);

  // Свой текст без вопроса не стираем.
  const mozhnoSteret = (vopros) => {
    const v = el('tekst').value.trim();
    return !v || TEKSTY.some((x) => x.sochinenie.join('\n\n') === v) || window.confirm(vopros);
  };

  el('primer-btn').onclick = () => {
    const t = tekstPoId(el('tema-vybor').value) || TEKSTY[0];
    if (!mozhnoSteret('Заменить ваш черновик образцом?')) return;
    izmenit(() => {
      el('tema-vybor').value = t.id;
      el('tema').value = t.tema;
      el('tekst').value = t.sochinenie.join('\n\n');
      el('ck-opora').checked = true;
      el('ck-k1').checked = true;
      el('ck-p1').checked = true;
      el('ck-p2').checked = true;
      el('ck-svyaz').checked = t.bally.K2 === 3;
      el('k3').value = String(t.bally.K3);
      el('ck-k4').checked = t.bally.K4 === 1;
      el('log').value = t.bally.K5 === 2 ? '0' : t.bally.K5 === 1 ? '1' : '3';
      el('ck-k6').checked = t.bally.K6 === 1;
      el('orf').value = '0';
      el('punk').value = '0';
      el('gram').value = '0';
      el('rech').value = t.bally.K10 === 3 ? '0' : '1';
    })();
  };

  el('ochistit').onclick = () => {
    if (!mozhnoSteret('Стереть черновик и отметки?')) return;
    izmenit(() => {
      el('tekst').value = '';
      el('ck-opora').checked = true;
      el('ck-k1').checked = false;
      el('ck-p1').checked = false;
      el('ck-p2').checked = false;
      el('ck-svyaz').checked = false;
      el('k3').value = '0';
      el('ck-k4').checked = true;
      el('log').value = '0';
      el('ck-k6').checked = true;
      el('orf').value = '0';
      el('punk').value = '0';
      el('gram').value = '0';
      el('rech').value = '0';
    })();
  };

  // Счётчик времени по желанию (выключен при открытии).
  let sec = 0;
  let timerId = null;
  const formatVremya = (s) => {
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const r = String(s % 60).padStart(2, '0');
    return `${m}:${r}`;
  };
  const pokazatVremya = () => { el('timer-val').textContent = formatVremya(sec); };
  el('timer-toggle').onclick = () => {
    schitaem('sochege');
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
      el('timer-toggle').textContent = 'Продолжить таймер';
    } else {
      timerId = window.setInterval(() => { sec += 1; pokazatVremya(); }, 1000);
      el('timer-toggle').textContent = 'Пауза';
    }
  };
  el('timer-reset').onclick = () => {
    if (timerId) { window.clearInterval(timerId); timerId = null; }
    sec = 0;
    pokazatVremya();
    el('timer-toggle').textContent = 'Запустить таймер';
  };

  // Фильтр 60 клише по разделу.
  if (el('klishe-filtr')) {
    el('klishe-filtr').onchange = () => {
      const val = el('klishe-filtr').value;
      root.querySelectorAll('.sgeg-klishe-row').forEach((tr) => {
        tr.hidden = Boolean(val) && tr.dataset.razd !== val;
      });
    };
  }

  // Поиск по 24 кругам проблем.
  if (el('prob-poisk')) {
    el('prob-poisk').oninput = () => {
      const q = el('prob-poisk').value.trim().toLowerCase().replaceAll('ё', 'е');
      let count = 0;
      root.querySelectorAll('.sgeg-prob-card').forEach((card) => {
        const hit = !q || card.dataset.poisk.includes(q);
        card.hidden = !hit;
        if (hit) count += 1;
      });
      el('prob-net').hidden = count > 0;
    };
  }

  // Тренажёр «Найдите недочёт».
  const pokazatTrenazher = () => {
    el('tr-list').innerHTML = TRENAZHER.map((q, i) => `
      <div class="sgeg-vopr" id="sgeg-q${i}" role="group" aria-labelledby="sgeg-qt${i}">
        <p id="sgeg-qt${i}"><b>${i + 1}.</b> ${esc(q.otryvok)}</p>
        <details class="sgeg-podsk"><summary>Подсказка</summary><p>${esc(q.podskazka)}</p></details>
        <div class="sgeg-var">${q.varianty.map((v, j) => `<label class="sgeg-check"><input type="radio" name="sgeg-q${i}" value="${j}"> <span>${esc(v)}</span></label>`).join('')}</div>
      </div>`).join('');
    el('tr-itog').textContent = '';
  };

  el('tr-check').onclick = () => {
    schitaem('sochege');
    let verno = 0;
    TRENAZHER.forEach((q, i) => {
      const box = el(`q${i}`);
      box.classList.remove('sgeg-da', 'sgeg-net');
      box.querySelector('.sgeg-razb')?.remove();
      const val = box.querySelector('input:checked')?.value;
      const ok = val !== undefined && Number(val) === q.verno;
      if (ok) verno += 1;
      box.classList.add(ok ? 'sgeg-da' : 'sgeg-net');
      box.insertAdjacentHTML(
        'beforeend',
        `<p class="sgeg-razb"><b>${ok ? 'Верно.' : val === undefined ? 'Ответ не выбран.' : 'Пока неточно.'}</b> ${ok ? '' : `Правильный ответ: ${esc(q.varianty[q.verno])}. `}${esc(q.poyasnenie.replace(/^К\d+\. /, ''))}</p>`,
      );
    });
    el('tr-itog').innerHTML = `<p class="sk-itogo">Верных ответов: ${verno} из ${TRENAZHER.length}</p>`;
  };
  el('tr-snova').onclick = () => { schitaem('sochege'); pokazatTrenazher(); };

  // Сборка PDF прямо на странице.
  const zagruzitShrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  el('pdf').onclick = async () => {
    schitaem('sochege');
    const st = el('pdf-status');
    el('pdf').disabled = true;
    st.textContent = 'Собираем PDF…';
    try {
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        zagruzitShrift('Regular'),
        zagruzitShrift('Bold'),
      ]);
      const d = chitatPolya();
      const bytes = await listyPdf(stranicyPdf(d), shrifty, 'Сочинение ЕГЭ 2027: черновик');
      savePdf(bytes, 'sochinenie-ege-chernovik.pdf', el('pdf'));
      st.textContent = 'Файл PDF готов.';
    } catch {
      st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или возьмите лист для черновика ниже.';
    } finally {
      el('pdf').disabled = false;
    }
  };

  // Восстановление черновика при открытии.
  zapolnitVstavki();
  const bylo = vspomnit();
  if (bylo && typeof bylo === 'object') {
    if (bylo.tekstId && (bylo.tekstId === 'svoy' || tekstPoId(bylo.tekstId))) el('tema-vybor').value = bylo.tekstId;
    if (typeof bylo.tema === 'string') el('tema').value = String(bylo.tema).slice(0, 300);
    if (bylo.chernovik) el('tekst').value = String(bylo.chernovik).slice(0, 12000);
    const p = bylo.proverka || {};
    el('ck-opora').checked = p.opora !== false;
    el('ck-k1').checked = Boolean(p.k1);
    el('ck-p1').checked = Boolean(p.p1);
    el('ck-p2').checked = Boolean(p.p2);
    el('ck-svyaz').checked = Boolean(p.svyaz);
    if (['0', '1', '2'].includes(String(p.k3))) el('k3').value = String(p.k3);
    el('ck-k4').checked = p.k4 !== false;
    if (['0', '1', '3'].includes(String(p.logOsh))) el('log').value = String(p.logOsh);
    el('ck-k6').checked = p.k6 !== false;
    for (const [k, id] of [['orfOsh', 'orf'], ['punkOsh', 'punk'], ['gramOsh', 'gram'], ['rechOsh', 'rech']]) {
      if (['0', '1', '3', '5'].includes(String(p[k]))) el(id).value = String(p[k]);
    }
  } else {
    el('tema-vybor').value = TEKSTY[0].id;
    el('tema').value = TEKSTY[0].tema;
  }

  obnovit();
  pokazatTrenazher();
  gotovo('sochege');
}
