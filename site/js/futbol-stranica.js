// Страница «Правила футбола»: интерактивное поле, вне игры, свисток судьи, табло и тренажёр.
import {
  POLYA, OFSAIDY, SVISTKI, SVISTOK_VIDY, TRENAZHER,
  poleInfo, poleSvg, razobratOfsayd, ofsaydSvg, razobratSvistok,
  novoeTablo, deystvieTablo, formatVremya,
} from './engine/futbol.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function init(root) {
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'futbol' });
    }
  };
  const $ = (id) => document.getElementById(id);

  /* 1. Помощник «Поле» */
  let vidPolya = 'futbol';
  let zonaPolya = 'shtrafnaya';
  function risujPole() {
    const box = $('ft-pole-svg');
    const info = $('ft-pole-info');
    if (!box || !info) return;
    box.innerHTML = poleSvg(vidPolya, zonaPolya);
    const d = poleInfo(vidPolya, zonaPolya);
    info.innerHTML = `<p class="sk-itogo">${esc(d.n)}</p><p><strong>Размер:</strong> ${esc(d.r)}</p><p>${esc(d.o)}</p><p class="hint">${esc(d.pole)}: ${esc(d.razmerPolya)}</p>`;
  }
  const poleSel = $('ft-pole-vid');
  if (poleSel) {
    poleSel.addEventListener('change', () => {
      vidPolya = poleSel.value;
      if (!POLYA[vidPolya]?.zony[zonaPolya]) zonaPolya = 'shtrafnaya';
      risujPole();
      nachali();
    });
  }
  const poleSvgBox = $('ft-pole-svg');
  if (poleSvgBox) {
    poleSvgBox.addEventListener('click', (e) => {
      const z = e.target.closest('[data-z]')?.dataset.z;
      if (z) {
        zonaPolya = z;
        risujPole();
        nachali();
      }
    });
  }
  const poleZonaSel = $('ft-pole-zona');
  function obnovitSpisokZon() {
    if (!poleZonaSel) return;
    const zony = POLYA[vidPolya].zony;
    poleZonaSel.innerHTML = Object.entries(zony).map(([k, v]) => `<option value="${k}"${k === zonaPolya ? ' selected' : ''}>${esc(v.n)}</option>`).join('');
  }
  if (poleSel) poleSel.addEventListener('change', obnovitSpisokZon);
  if (poleZonaSel) {
    poleZonaSel.addEventListener('change', () => {
      zonaPolya = poleZonaSel.value;
      risujPole();
      nachali();
    });
  }
  obnovitSpisokZon();
  risujPole();

  /* 2. Помощник «Было ли вне игры?» (40 положений) */
  let ofsIdx = 0;
  let ofsOtvet = null;
  const ofsSel = $('ft-ofs-sel');
  if (ofsSel) {
    ofsSel.innerHTML = OFSAIDY.map((x, i) => `<option value="${i}">${i + 1}. ${esc(x.t)}</option>`).join('');
    ofsSel.addEventListener('change', () => {
      ofsIdx = Number(ofsSel.value) || 0;
      ofsOtvet = null;
      risujOfsayd();
      nachali();
    });
  }
  function risujOfsayd() {
    const svgBox = $('ft-ofs-svg');
    const out = $('ft-ofs-otvet');
    if (!svgBox || !out) return;
    const sc = razobratOfsayd(ofsIdx);
    svgBox.innerHTML = ofsaydSvg(sc, ofsOtvet !== null);
    if (ofsOtvet === null) {
      out.innerHTML = `<p><strong>Положение ${ofsIdx + 1} из ${OFSAIDY.length}:</strong> ${esc(sc.t)}.</p><p class="hint">Выберите ответ выше – линия офсайда появится после вашего выбора.</p>`;
    } else {
      const verno = ofsOtvet === sc.byl;
      out.innerHTML = `<p class="${verno ? 'da' : 'net'}"><strong>${verno ? 'Верно.' : 'Не совсем.'}</strong> ${sc.byl ? 'Было положение «вне игры».' : 'Положения «вне игры» не было.'}</p><p>${esc(sc.o)}</p>`;
    }
  }
  $('ft-ofs-da')?.addEventListener('click', () => { ofsOtvet = true; risujOfsayd(); nachali(); });
  $('ft-ofs-net')?.addEventListener('click', () => { ofsOtvet = false; risujOfsayd(); nachali(); });
  $('ft-ofs-sled')?.addEventListener('click', () => {
    ofsIdx = (ofsIdx + 1) % OFSAIDY.length;
    if (ofsSel) ofsSel.value = String(ofsIdx);
    ofsOtvet = null;
    risujOfsayd();
    nachali();
  });
  risujOfsayd();

  /* 3. Помощник «Что свистнул судья?» (40 случаев) */
  let svIdx = 0;
  let svOtvet = null;
  const svSel = $('ft-sv-sel');
  if (svSel) {
    svSel.innerHTML = SVISTKI.map((x, i) => `<option value="${i}">${i + 1}. ${esc(x.s.slice(0, 48))}${x.s.length > 48 ? '…' : ''}</option>`).join('');
    svSel.addEventListener('change', () => {
      svIdx = Number(svSel.value) || 0;
      svOtvet = null;
      risujSvistok();
      nachali();
    });
  }
  function risujSvistok() {
    const opis = $('ft-sv-opis');
    const out = $('ft-sv-otvet');
    if (!opis || !out) return;
    const sc = razobratSvistok(svIdx);
    opis.textContent = `Случай ${svIdx + 1} из ${SVISTKI.length}: ${sc.s}`;
    if (svOtvet === null) {
      out.innerHTML = '<p class="hint">Выберите решение судьи в списке и нажмите «Проверить».</p>';
    } else {
      const verno = svOtvet === sc.v;
      out.innerHTML = `<p class="${verno ? 'da' : 'net'}"><strong>${verno ? 'Верно.' : 'Не совсем.'}</strong> Правильное решение: ${esc(sc.nazvanie)}.</p><p>${esc(sc.o)}</p>`;
    }
  }
  $('ft-sv-proverit')?.addEventListener('click', () => {
    svOtvet = $('ft-sv-vybor')?.value || 'shtrafnoy';
    risujSvistok();
    nachali();
  });
  $('ft-sv-sled')?.addEventListener('click', () => {
    svIdx = (svIdx + 1) % SVISTKI.length;
    if (svSel) svSel.value = String(svIdx);
    svOtvet = null;
    risujSvistok();
    nachali();
  });
  const svVybor = $('ft-sv-vybor');
  if (svVybor) {
    svVybor.innerHTML = Object.entries(SVISTOK_VIDY).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  }
  risujSvistok();

  /* 4. Помощник «Табло» */
  let tablo = novoeTablo(45);
  let timerId = null;
  function risujTablo() {
    const sc = $('ft-tb-schet');
    const vr = $('ft-tb-vremya');
    const info = $('ft-tb-info');
    const log = $('ft-tb-log');
    if (!sc || !vr || !info || !log) return;
    sc.textContent = `${tablo.schetA} : ${tablo.schetB}`;
    vr.textContent = `${tablo.taym}-й тайм · ${formatVremya(tablo.sek)} / ${tablo.minutyTayma}:00`;
    info.textContent = `Жёлтые: ${tablo.zheltA}–${tablo.zheltB} · Красные: ${tablo.krasnA}–${tablo.krasnB} · Замены: ${tablo.zamA}–${tablo.zamB}`;
    log.innerHTML = tablo.sobytiya.slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join('') || '<li>Событий пока нет.</li>';
    const undoBtn = $('ft-tb-otmena');
    if (undoBtn) undoBtn.disabled = tablo.istoriya.length === 0;
  }
  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    const btn = $('ft-tb-start');
    if (btn) btn.textContent = 'Старт';
  }
  $('ft-tb-start')?.addEventListener('click', () => {
    nachali();
    if (timerId !== null) { stopTimer(); return; }
    timerId = setInterval(() => {
      if (tablo.sek < tablo.minutyTayma * 60) {
        tablo = { ...tablo, sek: tablo.sek + 1 };
        risujTablo();
      } else {
        stopTimer();
      }
    }, 1000);
    const btn = $('ft-tb-start');
    if (btn) btn.textContent = 'Пауза';
  });
  $('ft-tb-min-sel')?.addEventListener('change', (e) => {
    const val = e.target.value;
    const svoy = $('ft-tb-min-svoy');
    if (val === 'svoy') {
      if (svoy) svoy.closest('label').hidden = false;
      return;
    }
    if (svoy) svoy.closest('label').hidden = true;
    stopTimer();
    tablo = deystvieTablo(tablo, 'minuty', 'A', Number(val));
    risujTablo();
    nachali();
  });
  $('ft-tb-min-svoy')?.addEventListener('input', (e) => {
    const n = Number(String(e.target.value).replace(/[^\d]/g, ''));
    if (n >= 1 && n <= 90) {
      stopTimer();
      tablo = deystvieTablo(tablo, 'minuty', 'A', n);
      risujTablo();
      nachali();
    }
  });
  const bindTb = (id, tip, kom) => $(id)?.addEventListener('click', () => {
    if (tip === 'sbros') stopTimer();
    tablo = deystvieTablo(tablo, tip, kom);
    risujTablo();
    nachali();
  });
  bindTb('ft-tb-ga', 'gol', 'A');
  bindTb('ft-tb-gb', 'gol', 'B');
  bindTb('ft-tb-za', 'zhelt', 'A');
  bindTb('ft-tb-zb', 'zhelt', 'B');
  bindTb('ft-tb-ka', 'krasn', 'A');
  bindTb('ft-tb-kb', 'krasn', 'B');
  bindTb('ft-tb-zama', 'zam', 'A');
  bindTb('ft-tb-zamb', 'zam', 'B');
  bindTb('ft-tb-taym', 'taym', 'A');
  bindTb('ft-tb-otmena', 'otmenit', 'A');
  bindTb('ft-tb-sbros', 'sbros', 'A');
  risujTablo();

  /* 5. Тренажёр «Проверь себя» (>= 70 вопросов, без процентов) */
  if ($('tr-schet')) {
    const vzyatVoprosy = () => {
      const n = Number($('tr-skolko')?.value) || 10;
      return shuffle(TRENAZHER).slice(0, Math.min(TRENAZHER.length, n));
    };
    const tr = trenazher({
      vzyat: vzyatVoprosy,
      shag: ({ q, k }) => {
        if (k) return null;
        const opts = shuffle(q.v.map((t, idx) => ({ t: esc(t), verno: idx === q.i, h: q.o })));
        return {
          pole: `<p class="mr-fraza"><strong>${esc(q.q)}</strong></p>`,
          vopros: 'Выберите верный ответ:',
          v: opts,
        };
      },
      karta: (q) => `<p><strong>Верный ответ:</strong> ${esc(q.v[q.i])}</p><p>${esc(q.o)}</p>`,
      imya: (q) => `${esc(q.q)} Ответ: ${esc(q.v[q.i])}.`,
      nachali,
    });
    $('tr-skolko')?.addEventListener('change', () => tr());
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('futbol');
  if (root) {
    import('./stats.js').then((m) => { goal = m.goal; }).catch(() => {}).finally(() => init(root));
  }
}
