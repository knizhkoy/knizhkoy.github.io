// Страница «Змейка»: игра в браузере без сети, режим «По шагам» и 40 задач «Программа».
import {
  KARTY,
  ZADACHI,
  formatChislo,
  kluchRezhima,
  maksDlina,
  naytiReshenie,
  povoroti,
  shag,
  skorostMs,
  sozdatIgru,
  tekstKomand,
  zapustitProgrammu,
} from './engine/zmey.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'kn_zmeyka';
const IGR = 'zmey';

function chitatHranilishche() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function pisatHranilishche(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* приватный режим */
  }
}

// ---------- SVG рисунки плодов и игрового поля ----------
function svgPlod(tip, x, y, s) {
  const cx = x + s * 0.5;
  const cy = y + s * 0.54;
  if (tip === 'grusha') {
    return `<g aria-label="Груша">
      <path d="M${cx} ${cy - s * 0.34} Q${cx + s * 0.14} ${cy - s * 0.34} ${cx + s * 0.22} ${cy - s * 0.06} Q${cx + s * 0.34} ${cy + s * 0.28} ${cx} ${cy + s * 0.32} Q${cx - s * 0.34} ${cy + s * 0.28} ${cx - s * 0.22} ${cy - s * 0.06} Q${cx - s * 0.14} ${cy - s * 0.34} ${cx} ${cy - s * 0.34}Z" fill="#a8cf3b" stroke="#222" stroke-width="${s * 0.05}"/>
      <path d="M${cx} ${cy - s * 0.34} L${cx + s * 0.06} ${cy - s * 0.46}" stroke="#5b3a29" stroke-width="${s * 0.07}" stroke-linecap="round"/>
      <ellipse cx="${cx - s * 0.08}" cy="${cy + s * 0.06}" rx="${s * 0.06}" ry="${s * 0.12}" fill="#e6f59e" opacity="0.7"/>
    </g>`;
  }
  if (tip === 'sliva') {
    return `<g aria-label="Слива">
      <ellipse cx="${cx}" cy="${cy}" rx="${s * 0.28}" ry="${s * 0.31}" fill="#7c3fa0" stroke="#222" stroke-width="${s * 0.05}"/>
      <path d="M${cx} ${cy - s * 0.3} L${cx + s * 0.05} ${cy - s * 0.43}" stroke="#5b3a29" stroke-width="${s * 0.07}" stroke-linecap="round"/>
      <ellipse cx="${cx - s * 0.1}" cy="${cy - s * 0.08}" rx="${s * 0.07}" ry="${s * 0.13}" fill="#d1a6ed" opacity="0.65"/>
    </g>`;
  }
  // яблоко
  return `<g aria-label="Яблоко">
    <circle cx="${cx}" cy="${cy}" r="${s * 0.3}" fill="#e53935" stroke="#222" stroke-width="${s * 0.05}"/>
    <path d="M${cx} ${cy - s * 0.28} L${cx + s * 0.04} ${cy - s * 0.44}" stroke="#5b3a29" stroke-width="${s * 0.07}" stroke-linecap="round"/>
    <path d="M${cx + s * 0.04} ${cy - s * 0.36} Q${cx + s * 0.24} ${cy - s * 0.46} ${cx + s * 0.22} ${cy - s * 0.24} Z" fill="#2e7d32"/>
    <circle cx="${cx - s * 0.1}" cy="${cy - s * 0.09}" r="${s * 0.07}" fill="#ffcdd2" opacity="0.8"/>
  </g>`;
}

function risovatGlaza(hx, hy, dir, s) {
  const cx = hx * s + s / 2;
  const cy = hy * s + s / 2;
  const off = s * 0.18;
  const fwd = s * 0.16;
  const r = Math.max(1.8, s * 0.1);
  const g = [];
  if (dir === 0) g.push([cx + fwd, cy - off], [cx + fwd, cy + off]);
  else if (dir === 2) g.push([cx - fwd, cy - off], [cx - fwd, cy + off]);
  else if (dir === 1) g.push([cx - off, cy + fwd], [cx + off, cy + fwd]);
  else g.push([cx - off, cy - fwd], [cx + off, cy - fwd]);
  return g
    .map(
      ([ex, ey]) =>
        `<circle cx="${ex}" cy="${ey}" r="${r}" fill="#fff"/><circle cx="${ex}" cy="${ey}" r="${r * 0.5}" fill="#121212"/>`,
    )
    .join('');
}

function svgPole(igra) {
  const n = igra.n;
  const s = 300 / n;
  const cells = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if ((x + y) % 2 === 1) {
        cells.push(`<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="#e2efd9"/>`);
      }
    }
  }
  const steny = igra.steny
    .map(
      ([x, y]) =>
        `<rect x="${x * s + 1}" y="${y * s + 1}" width="${Math.max(1, s - 2)}" height="${Math.max(1, s - 2)}" rx="${s * 0.14}" fill="#6e655f" stroke="#3a332f" stroke-width="0.8"/>`,
    )
    .join('');
  const eda = igra.eda ? svgPlod(igra.eda.tip, igra.eda.x * s, igra.eda.y * s, s) : '';
  const telo = igra.telo
    .map((seg, i) => {
      const pad = i === 0 ? s * 0.06 : s * 0.1;
      const w = Math.max(2, s - pad * 2);
      const fill = i === 0 ? '#1b5e20' : i % 2 === 0 ? '#2e7d32' : '#388e3c';
      return `<rect x="${seg.x * s + pad}" y="${seg.y * s + pad}" width="${w}" height="${w}" rx="${i === 0 ? s * 0.28 : s * 0.2}" fill="${fill}" stroke="#123816" stroke-width="0.7"/>`;
    })
    .join('');
  const glaza = igra.telo.length ? risovatGlaza(igra.telo[0].x, igra.telo[0].y, igra.dir, s) : '';
  return `<svg class="zmey-svg" viewBox="0 0 300 300" role="img" aria-label="Игровое поле ${n} на ${n}">
    <rect width="300" height="300" fill="#eef6e8"/>
    ${cells.join('')}
    ${steny}
    ${eda}
    ${telo}
    ${glaza}
  </svg>`;
}

// ---------- Состояние игры и сохранение ----------
const saved = chitatHranilishche();
const luchshie = saved.luchshie && typeof saved.luchshie === 'object' ? saved.luchshie : {};
let poShagam = Boolean(saved.poShagam);
let igra =
  saved.igra && Array.isArray(saved.igra.telo) && saved.igra.n
    ? saved.igra
    : sozdatIgru({ razmer: 15, skorost: 2, skvoz: false, karta: 0, zerno: 1024 });

let timerId = null;

function sohranit() {
  pisatHranilishche({ igra, luchshie, poShagam });
}

function obnovitLuchshiy() {
  const k = kluchRezhima(igra);
  const tek = Number(luchshie[k]) || 0;
  if (igra.schet > tek) luchshie[k] = igra.schet;
  return luchshie[k] || 0;
}

function tekstStatusa() {
  if (igra.status === 'pobeda') return 'Победа! Всё поле заполнено.';
  if (igra.status === 'proigrysh') {
    const p =
      igra.prichina === 'stena'
        ? 'Змейка врезалась в стену.'
        : igra.prichina === 'prepyatstvie'
          ? 'Змейка наткнулась на препятствие.'
          : 'Змейка задела свой хвост.';
    return `Конец партии: ${p}`;
  }
  if (igra.status === 'pauza') return 'Пауза. Нажмите пробел или «Дальше».';
  if (poShagam) return 'Режим «По шагам»: нажимайте стрелки.';
  return `Идёт игра · партия № ${igra.zerno}`;
}

function otrisovat() {
  const wrap = $('zm-pole');
  if (!wrap) return;
  wrap.innerHTML = svgPole(igra);
  const rek = obnovitLuchshiy();
  const maxD = maksDlina(igra.n, igra.karta);
  $('zm-schet').textContent = formatChislo(igra.schet);
  $('zm-dlina').textContent = `${igra.telo.length}/${maxD}`;
  $('zm-rekord').textContent = formatChislo(rek);
  $('zm-yablok').textContent = formatChislo(igra.yablok);
  const st = $('zm-status');
  st.textContent = tekstStatusa();
  st.className = 'zmey-status' + (igra.status === 'pobeda' ? ' zmey-ok' : igra.status === 'proigrysh' ? ' zmey-err' : '');
  const btnP = $('zm-pauza');
  if (btnP) btnP.textContent = igra.status === 'pauza' ? 'Дальше' : 'Пауза';
  const btnS = $('zm-shagi-btn');
  if (btnS) btnS.textContent = poShagam ? 'Обычный ход' : 'По шагам';
}

function ostanovitTaymer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function zapustitTaymer() {
  ostanovitTaymer();
  if (poShagam || igra.status !== 'igra') return;
  timerId = setInterval(() => {
    igra = shag(igra);
    otrisovat();
    sohranit();
    if (igra.status !== 'igra') ostanovitTaymer();
  }, skorostMs(igra.skorost));
}

function novayaIgra(novoeZerno) {
  schitaem(IGR);
  const z = novoeZerno !== undefined ? novoeZerno : Math.floor(Math.random() * 89999 + 10000);
  igra = sozdatIgru({
    razmer: Number($('zm-razmer').value),
    skorost: Number($('zm-skorost').value),
    skvoz: $('zm-skvoz').checked,
    karta: Number($('zm-karta').value),
    zerno: z,
  });
  $('zm-zerno').value = String(igra.zerno);
  otrisovat();
  sohranit();
  zapustitTaymer();
}

function naprv(dir) {
  schitaem(IGR);
  if (igra.status === 'proigrysh' || igra.status === 'pobeda') return;
  if (poShagam) {
    igra = { ...igra, status: 'igra' };
    igra = povoroti(igra, dir);
    igra = shag(igra);
    otrisovat();
    sohranit();
    return;
  }
  if (igra.status === 'pauza') {
    igra = { ...igra, status: 'igra' };
    zapustitTaymer();
  }
  igra = povoroti(igra, dir);
  sohranit();
}

function pereklPauza() {
  schitaem(IGR);
  if (igra.status === 'igra') {
    igra = { ...igra, status: 'pauza' };
    ostanovitTaymer();
  } else if (igra.status === 'pauza') {
    igra = { ...igra, status: 'igra' };
    zapustitTaymer();
  }
  otrisovat();
  sohranit();
}

function inicializirovatIgru() {
  const kSel = $('zm-karta');
  if (kSel && !kSel.options.length) {
    kSel.innerHTML = KARTY.map((k) => `<option value="${k.id}">${k.id + 1}. ${k.nazv}</option>`).join('');
  }
  $('zm-razmer').value = String(igra.n);
  $('zm-skorost').value = String(igra.skorost);
  $('zm-skvoz').checked = Boolean(igra.skvoz);
  $('zm-karta').value = String(igra.karta);
  $('zm-zerno').value = String(igra.zerno);

  $('zm-novaya').addEventListener('click', () => novayaIgra());
  $('zm-pauza').addEventListener('click', pereklPauza);
  $('zm-shagi-btn').addEventListener('click', () => {
    schitaem(IGR);
    poShagam = !poShagam;
    if (poShagam) ostanovitTaymer();
    else if (igra.status === 'igra') zapustitTaymer();
    otrisovat();
    sohranit();
  });
  $('zm-full').addEventListener('click', () => {
    const box = $('zm-box');
    const full = box.classList.toggle('zmey-full');
    $('zm-full').textContent = full ? 'Обычный экран' : 'Во весь экран';
  });

  $('zm-razmer').addEventListener('change', () => novayaIgra(igra.zerno));
  $('zm-karta').addEventListener('change', () => novayaIgra(igra.zerno));
  $('zm-skvoz').addEventListener('change', () => {
    igra = { ...igra, skvoz: $('zm-skvoz').checked };
    otrisovat();
    sohranit();
  });
  $('zm-skorost').addEventListener('change', () => {
    igra = { ...igra, skorost: Number($('zm-skorost').value) };
    sohranit();
    if (!poShagam && igra.status === 'igra') zapustitTaymer();
  });
  $('zm-povtor').addEventListener('click', () => {
    const z = Math.abs(Math.floor(Number($('zm-zerno').value))) || 1;
    novayaIgra(z);
  });

  // 4 кнопки управления под полем
  $('zm-up').addEventListener('click', () => naprv(3));
  $('zm-down').addEventListener('click', () => naprv(1));
  $('zm-left').addEventListener('click', () => naprv(2));
  $('zm-right').addEventListener('click', () => naprv(0));

  // Клавиатура: стрелки, WASD, ЦФЫВ, пробел (пауза)
  document.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'arrowright' || k === 'd' || k === 'в') { e.preventDefault(); naprv(0); }
    else if (k === 'arrowdown' || k === 's' || k === 'ы') { e.preventDefault(); naprv(1); }
    else if (k === 'arrowleft' || k === 'a' || k === 'ф') { e.preventDefault(); naprv(2); }
    else if (k === 'arrowup' || k === 'w' || k === 'ц') { e.preventDefault(); naprv(3); }
    else if (k === ' ') { e.preventDefault(); pereklPauza(); }
  });

  // Свайпы внутри поля (страница не прокручивается)
  let tx = 0;
  let ty = 0;
  const pole = $('zm-pole');
  pole.addEventListener(
    'touchstart',
    (e) => {
      if (!e.touches.length) return;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    },
    { passive: true },
  );
  pole.addEventListener(
    'touchmove',
    (e) => {
      e.preventDefault();
    },
    { passive: false },
  );
  pole.addEventListener(
    'touchend',
    (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - tx;
      const dy = e.changedTouches[0].clientY - ty;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      if (Math.abs(dx) > Math.abs(dy)) naprv(dx > 0 ? 0 : 2);
      else naprv(dy > 0 ? 1 : 3);
    },
    { passive: true },
  );

  // Автопауза при уходе со вкладки
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && igra.status === 'igra' && !poShagam) {
      igra = { ...igra, status: 'pauza' };
      ostanovitTaymer();
      otrisovat();
      sohranit();
    }
  });

  otrisovat();
  if (!poShagam && igra.status === 'igra') zapustitTaymer();
}

// ---------- Помощник 3: «Программа» (40 задач) ----------
let zadachaIdx = 0;
let komandyProg = [];
let progTimer = null;

function svgZadacha(z, state) {
  const n = z.n;
  const s = 260 / n;
  const cells = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if ((x + y) % 2 === 1) {
        cells.push(`<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="#e2efd9"/>`);
      }
    }
  }
  const steny = z.steny
    .map(
      ([x, y]) =>
        `<rect x="${x * s + 1.5}" y="${y * s + 1.5}" width="${s - 3}" height="${s - 3}" rx="${s * 0.14}" fill="#6e655f"/>`,
    )
    .join('');
  const mask = state ? state.mask : 0;
  const yabloki = z.yabloki
    .map(([x, y], i) => ((mask & (1 << i)) === 0 ? svgPlod('yabloko', x * s, y * s, s) : ''))
    .join('');
  const px = state ? state.x : z.start[0];
  const py = state ? state.y : z.start[1];
  const pd = state ? state.dir : z.start[2];
  const head = `<rect x="${px * s + s * 0.1}" y="${py * s + s * 0.1}" width="${s * 0.8}" height="${s * 0.8}" rx="${s * 0.25}" fill="#1b5e20" stroke="#123816" stroke-width="1"/>${risovatGlaza(px, py, pd, s)}`;
  return `<svg class="zmey-svg" viewBox="0 0 260 260" role="img" aria-label="Задача ${z.id}: ${z.nazv}">
    <rect width="260" height="260" fill="#eef6e8"/>
    ${cells.join('')}
    ${steny}
    ${yabloki}
    ${head}
  </svg>`;
}

function nazvKomandy(c) {
  if (c === 'F') return 'Вперёд';
  if (c === 'R') return 'Направо';
  if (c === 'L') return 'Налево';
  if (c && c.povtor) return `Повтори ${c.povtor}: ${c.telo.map(nazvKomandy).join(', ')}`;
  return '';
}

function obnovitProgrammu(state = null) {
  const z = ZADACHI[zadachaIdx];
  $('zm-prog-pole').innerHTML = svgZadacha(z, state);
  const listEl = $('zm-cmd-list');
  if (!komandyProg.length) {
    listEl.innerHTML = '<span class="hint">Добавьте команды кнопками выше.</span>';
  } else {
    listEl.innerHTML = komandyProg
      .map(
        (c) =>
          `<span class="zmey-chip${c && c.povtor ? ' zmey-chip-rep' : ''}">${nazvKomandy(c)}</span>`,
      )
      .join('');
  }
}

function stopProg() {
  if (progTimer !== null) {
    clearInterval(progTimer);
    progTimer = null;
  }
}

function inicializirovatProgrammu() {
  const sel = $('zm-zadacha');
  if (!sel) return;
  sel.innerHTML = ZADACHI.map(
    (z) => `<option value="${z.id - 1}">${z.id}. ${z.nazv} (уровень ${z.ur})</option>`,
  ).join('');

  const sbrosZadachi = () => {
    stopProg();
    komandyProg = [];
    $('zm-prog-otvet').textContent = 'Соберите все яблоки командами.';
    $('zm-prog-otvet').className = 'zmey-status';
    $('zm-prog-sol').hidden = true;
    $('zm-prog-sol').textContent = '';
    obnovitProgrammu();
  };

  sel.addEventListener('change', () => {
    zadachaIdx = Number(sel.value) || 0;
    sbrosZadachi();
  });

  $('zm-cmd-f').addEventListener('click', () => { schitaem(IGR); komandyProg.push('F'); obnovitProgrammu(); });
  $('zm-cmd-r').addEventListener('click', () => { schitaem(IGR); komandyProg.push('R'); obnovitProgrammu(); });
  $('zm-cmd-l').addEventListener('click', () => { schitaem(IGR); komandyProg.push('L'); obnovitProgrammu(); });
  $('zm-cmd-rep').addEventListener('click', () => {
    schitaem(IGR);
    const n = Number($('zm-rep-n').value) || 2;
    komandyProg.push({ povtor: n, telo: ['F'] });
    obnovitProgrammu();
  });
  $('zm-cmd-del').addEventListener('click', () => { komandyProg.pop(); obnovitProgrammu(); });
  $('zm-cmd-clr').addEventListener('click', sbrosZadachi);

  $('zm-prog-run').addEventListener('click', () => {
    schitaem(IGR);
    stopProg();
    const z = ZADACHI[zadachaIdx];
    const res = zapustitProgrammu(z, komandyProg);
    const opt = naytiReshenie(z);
    let i = 0;
    obnovitProgrammu(res.trassa[0]);
    $('zm-prog-otvet').textContent = 'Выполняем команды…';
    $('zm-prog-otvet').className = 'zmey-status';
    progTimer = setInterval(() => {
      i++;
      if (i >= res.trassa.length) {
        stopProg();
        const st = $('zm-prog-otvet');
        if (res.resheno) {
          st.textContent = `Решено! Команд: ${res.komand} (минимум = ${opt ? opt.length : res.komand}).`;
          st.className = 'zmey-status zmey-ok';
        } else if (res.oshibka === 'stena') {
          st.textContent = 'Змейка упёрлась в стену. Поправьте команды.';
          st.className = 'zmey-status zmey-err';
        } else if (res.oshibka === 'prepyatstvie') {
          st.textContent = 'Змейка задела камень. Поправьте команды.';
          st.className = 'zmey-status zmey-err';
        } else {
          st.textContent = `Собрано ${res.sobrano} из ${res.vsego}. Добавьте команды.`;
          st.className = 'zmey-status zmey-err';
        }
        return;
      }
      obnovitProgrammu(res.trassa[i]);
    }, 280);
  });

  $('zm-prog-hint').addEventListener('click', () => {
    const z = ZADACHI[zadachaIdx];
    const opt = naytiReshenie(z);
    const el = $('zm-prog-sol');
    el.hidden = false;
    el.textContent = opt
      ? `Самое короткое решение (${opt.length} шагов): ${tekstKomand(opt)}.`
      : 'Решение не найдено.';
  });

  sbrosZadachi();
}

inicializirovatIgru();
inicializirovatProgrammu();
gotovo(IGR);
