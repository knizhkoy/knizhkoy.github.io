// Страница «Игра 2048»: основное поле, другие правила, 30 задач и тренажёр.
import {
  celPobedy,
  maksPlitka,
  novayaIgra,
  podskazka,
  podpisPlitki,
  sdelatHod,
  sdvigPole,
} from './engine/dvatysh.js';
import { VOPROSY_TRENAZHERA, ZADACHI_30 } from './engine/dvatysh-slova.js';
import { trenazher } from './engine/trenazher.js';

const KLYUCH_SOHR = 'kn-igra-2048';
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const NAPR_IMYA = { left: 'влево', right: 'вправо', up: 'вверх', down: 'вниз' };
const NAPR_STR = { left: '←', right: '→', up: '↑', down: '↓' };
const REZHIM_IMYA = {
  classic: 'Классика 2048',
  fib: 'Фибоначчи',
  threes: 'Тройки',
  bukvy: 'Буквы А–Я',
};

const CVETA_PLITOK = {
  0: ['#cdc1b4', '#776e65'],
  1: ['#eee4da', '#3c3631'],
  2: ['#eee4da', '#3c3631'],
  3: ['#e6f0ff', '#1b3556'],
  4: ['#ede0c8', '#3c3631'],
  5: ['#d8ebff', '#1b3556'],
  6: ['#f2d2a9', '#3c3631'],
  8: ['#f2b179', '#2b1808'],
  12: ['#f5b882', '#2b1808'],
  13: ['#f5be8e', '#2b1808'],
  16: ['#f59563', '#ffffff'],
  21: ['#f59563', '#ffffff'],
  24: ['#f59563', '#ffffff'],
  32: ['#f67c5f', '#ffffff'],
  34: ['#f67c5f', '#ffffff'],
  48: ['#f67c5f', '#ffffff'],
  55: ['#f65e3b', '#ffffff'],
  64: ['#f65e3b', '#ffffff'],
  89: ['#e04f2a', '#ffffff'],
  96: ['#d9534f', '#ffffff'],
  128: ['#c7931d', '#ffffff'],
  144: ['#c7931d', '#ffffff'],
  192: ['#b38314', '#ffffff'],
  233: ['#b38314', '#ffffff'],
  256: ['#a6770a', '#ffffff'],
  377: ['#9c6e06', '#ffffff'],
  384: ['#8c5f04', '#ffffff'],
  512: ['#855900', '#ffffff'],
  610: ['#754d00', '#ffffff'],
  768: ['#664200', '#ffffff'],
  987: ['#523400', '#ffffff'],
  1024: ['#3d2b00', '#ffffff'],
  2048: ['#1d4f91', '#ffffff'],
  4096: ['#6a1b9a', '#ffffff'],
  8192: ['#8e144b', '#ffffff'],
  16384: ['#1b5e20', '#ffffff'],
  32768: ['#004d40', '#ffffff'],
  65536: ['#263238', '#ffffff'],
  131072: ['#111111', '#ffd200'],
};

function cvetPlitki(v) {
  if (CVETA_PLITOK[v]) return CVETA_PLITOK[v];
  return ['#1e293b', '#ffffff'];
}

function chitatSohr() {
  try {
    const raw = localStorage.getItem(KLYUCH_SOHR);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function pisatSohr(d) {
  try {
    localStorage.setItem(KLYUCH_SOHR, JSON.stringify(d));
  } catch {
    /* приватный режим – играем без сохранения */
  }
}

function sluchZerno() {
  return Math.floor(Math.random() * 999999) + 1;
}

function otkritPoleSvg(pole, rezhim, poslednyaya, podskazkaNapr) {
  const n = pole.length;
  const gap = n === 5 ? 8 : 10;
  const size = 360;
  const cell = (size - gap * (n + 1)) / n;
  let body = `<rect x="0" y="0" width="${size}" height="${size}" rx="10" fill="#bbada0"/>`;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = gap + c * (cell + gap);
      const y = gap + r * (cell + gap);
      const v = pole[r][c];
      const [bg, fg] = cvetPlitki(v);
      const isNew = poslednyaya && poslednyaya.r === r && poslednyaya.c === c;
      const stroke = isNew ? ' stroke="#b30062" stroke-width="3"' : '';
      body += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="7" fill="${bg}"${stroke}/>`;
      if (v > 0) {
        const txt = podpisPlitki(v, rezhim);
        const len = txt.length;
        let fs = cell * 0.44;
        if (len === 3) fs = cell * 0.36;
        else if (len === 4) fs = cell * 0.3;
        else if (len === 5) fs = cell * 0.25;
        else if (len >= 6) fs = cell * 0.21;
        body += `<text x="${(x + cell / 2).toFixed(1)}" y="${(y + cell / 2 + fs * 0.34).toFixed(1)}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="${fs.toFixed(1)}" fill="${fg}">${esc(txt)}</text>`;
      }
    }
  }
  if (podskazkaNapr) {
    const cx = size / 2;
    const cy = size / 2;
    const map = {
      left: [28, cy, 80, cy],
      right: [size - 28, cy, size - 80, cy],
      up: [cx, 28, cx, 80],
      down: [cx, size - 28, cx, size - 80],
    };
    const [x2, y2] = map[podskazkaNapr];
    body += `<circle cx="${x2}" cy="${y2}" r="22" fill="#ffd200" fill-opacity="0.92" stroke="#121212" stroke-width="2.5"/>`;
    body += `<text x="${x2}" y="${y2 + 9}" text-anchor="middle" font-size="26" font-weight="700" fill="#121212">${NAPR_STR[podskazkaNapr]}</text>`;
  }
  return `<svg class="dt-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="Поле ${n} на ${n}">${body}</svg>`;
}

function peremesh(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function init(root) {
  let goal = () => {};
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'dvatysh' });
    }
  };

  import('./stats.js').then((m) => { goal = m.goal; }).catch(() => {});

  const sohr = chitatSohr();
  let luchshiy = sohr?.luchshiy ?? {};
  let igra = sohr?.igra?.pole?.length ? sohr.igra : novayaIgra({ razmer: 4, rezhim: 'classic', zerno: 2048 });
  let istoriya = Array.isArray(sohr?.istoriya) ? sohr.istoriya.slice(-40) : [];
  let tekPodsk = null;
  let pokazPobeda = false;

  const luchKlyuch = (g) => `${g.rezhim}-${g.razmer}`;
  function sohranit() {
    const k = luchKlyuch(igra);
    if ((luchshiy[k] ?? 0) < igra.schet) luchshiy[k] = igra.schet;
    pisatSohr({ igra, istoriya: istoriya.slice(-40), luchshiy });
  }

  function risovatIgru() {
    const k = luchKlyuch(igra);
    const best = Math.max(luchshiy[k] ?? 0, igra.schet);
    if ($('dt-schet')) $('dt-schet').textContent = String(igra.schet);
    if ($('dt-luch')) $('dt-luch').textContent = String(best);
    if ($('dt-hodov')) $('dt-hodov').textContent = String(igra.hodov);
    if ($('dt-pole-box')) $('dt-pole-box').innerHTML = otkritPoleSvg(igra.pole, igra.rezhim, igra.poslednyaya, tekPodsk);
    if ($('dt-otmena')) $('dt-otmena').disabled = istoriya.length === 0;
    if ($('dt-zerno')) $('dt-zerno').value = String(igra.zerno);
    if ($('dt-razmer')) $('dt-razmer').value = String(igra.razmer);
    if ($('dt-rezhim')) $('dt-rezhim').value = igra.rezhim;

    const status = $('dt-status');
    const cel = celPobedy(igra.rezhim, igra.razmer);
    const celText = podpisPlitki(cel, igra.rezhim);
    if (status) {
      if (igra.konec) {
        status.innerHTML = `<b>Ходы закончились.</b> Итог: ${igra.schet}, наибольшая плитка: ${esc(podpisPlitki(maksPlitka(igra.pole), igra.rezhim))}. Нажмите «Новая игра».`;
        status.className = 'dt-status dt-konec';
      } else if (igra.pobeda && !igra.prodolzhaem && !pokazPobeda) {
        pokazPobeda = true;
        status.innerHTML = `<b>Победа! Вы собрали ${esc(celText)}.</b> Можно <button type="button" class="btn primary dt-mini" id="dt-dalshe">Играть дальше</button> или начать заново.`;
        status.className = 'dt-status dt-pobeda';
        const btn = $('dt-dalshe');
        if (btn) {
          btn.addEventListener('click', () => {
            igra = { ...igra, prodolzhaem: true };
            sohranit();
            risovatIgru();
          });
        }
      } else if (tekPodsk) {
        status.textContent = `Подсказка: сдвиг ${NAPR_IMYA[tekPodsk]} (${NAPR_STR[tekPodsk]}).`;
        status.className = 'dt-status';
      } else {
        status.textContent = `${REZHIM_IMYA[igra.rezhim]}, поле ${igra.razmer} × ${igra.razmer}, цель ${celText}.`;
        status.className = 'dt-status';
      }
    }
  }

  function hod(napr) {
    if (!napr || igra.konec) return;
    const snap = { ...igra, pole: igra.pole.map((r) => [...r]) };
    const res = sdelatHod(igra, napr);
    if (!res.izmenilos) return;
    nachali();
    istoriya.push(snap);
    if (istoriya.length > 40) istoriya.shift();
    igra = res.igra;
    tekPodsk = null;
    sohranit();
    risovatIgru();
  }

  function novaya(razmer = igra.razmer, rezhim = igra.rezhim, zerno = sluchZerno()) {
    nachali();
    igra = novayaIgra({ razmer, rezhim, zerno });
    istoriya = [];
    tekPodsk = null;
    pokazPobeda = false;
    sohranit();
    risovatIgru();
  }

  // Кнопки управления основной игрой
  if ($('dt-novaya')) $('dt-novaya').addEventListener('click', () => novaya());
  if ($('dt-otmena')) {
    $('dt-otmena').addEventListener('click', () => {
      if (!istoriya.length) return;
      igra = istoriya.pop();
      tekPodsk = null;
      sohranit();
      risovatIgru();
    });
  }
  if ($('dt-podsk')) {
    $('dt-podsk').addEventListener('click', () => {
      nachali();
      tekPodsk = podskazka(igra.pole, igra.rezhim, 220);
      risovatIgru();
    });
  }
  if ($('dt-razmer')) {
    $('dt-razmer').addEventListener('change', (e) => {
      novaya(Number(e.target.value), igra.rezhim);
    });
  }
  if ($('dt-rezhim')) {
    $('dt-rezhim').addEventListener('change', (e) => {
      novaya(igra.razmer, e.target.value);
    });
  }
  if ($('dt-po-zernu')) {
    $('dt-po-zernu').addEventListener('click', () => {
      const z = parseInt($('dt-zerno').value, 10);
      novaya(igra.razmer, igra.rezhim, Number.isFinite(z) && z > 0 ? z : 1);
    });
  }
  if ($('dt-full')) {
    $('dt-full').addEventListener('click', () => {
      const box = $('dt-igra-wrap');
      if (!box) return;
      const on = box.classList.toggle('dt-full');
      $('dt-full').textContent = on ? 'Выйти из полного экрана' : 'Во весь экран';
      $('dt-full').setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  // Быстрый переключатель режимов в разделе «Другие правила»
  document.querySelectorAll('[data-dt-rezhim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.dtRezhim;
      novaya(igra.razmer, r);
      const box = $('dt-igra-wrap');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Стрелки под полем
  document.querySelectorAll('[data-dt-dir]').forEach((btn) => {
    btn.addEventListener('click', () => hod(btn.dataset.dtDir));
  });

  // Клавиатура
  const KLA = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    a: 'left',
    d: 'right',
    w: 'up',
    s: 'down',
    ф: 'left',
    в: 'right',
    ц: 'up',
    ы: 'down',
  };
  document.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const d = KLA[e.key] || KLA[e.key?.toLowerCase()];
    if (!d) return;
    if (e.key.startsWith('Arrow')) e.preventDefault();
    hod(d);
  });

  // Свайпы мышью и пальцем внутри поля
  const poleBox = $('dt-pole-box');
  if (poleBox) {
    let sx = 0;
    let sy = 0;
    let act = false;
    poleBox.addEventListener('pointerdown', (e) => {
      sx = e.clientX;
      sy = e.clientY;
      act = true;
    });
    poleBox.addEventListener('pointerup', (e) => {
      if (!act) return;
      act = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) hod(dx > 0 ? 'right' : 'left');
      else hod(dy > 0 ? 'down' : 'up');
    });
    poleBox.addEventListener('pointercancel', () => { act = false; });
  }

  risovatIgru();

  // Помощник 3: 30 задач «собери нужное число за 3, 4, 5 ходов»
  const zSel = $('dt-z-vybor');
  if (zSel) {
    zSel.innerHTML = ZADACHI_30.map(
      (z) => `<option value="${z.id}">Задача ${z.id}: собрать ${z.cel} за ${z.hodov} ${z.hodov < 5 ? 'хода' : 'ходов'}</option>`
    ).join('');
    let zTek = ZADACHI_30[0];
    let zPole = zTek.pole.map((r) => [...r]);
    let zOst = zTek.hodov;
    let zGotovo = false;

    const zRis = (msg = '') => {
      $('dt-z-pole').innerHTML = otkritPoleSvg(zPole, 'classic', null, null);
      const max = maksPlitka(zPole);
      if (max >= zTek.cel) {
        zGotovo = true;
        $('dt-z-info').textContent = `Решено! Собрано ${zTek.cel}.`;
        $('dt-z-info').className = 'dt-status dt-pobeda';
      } else if (zOst <= 0) {
        $('dt-z-info').textContent = `Ходы закончились (нужно ${zTek.cel}). Нажмите «Сбросить» или «Решение».`;
        $('dt-z-info').className = 'dt-status dt-konec';
      } else {
        $('dt-z-info').textContent = msg || `Цель: ${zTek.cel}. Осталось ходов: ${zOst}.`;
        $('dt-z-info').className = 'dt-status';
      }
    };

    const zZagruzit = (id) => {
      zTek = ZADACHI_30.find((q) => q.id === Number(id)) || ZADACHI_30[0];
      zPole = zTek.pole.map((r) => [...r]);
      zOst = zTek.hodov;
      zGotovo = false;
      $('dt-z-otvet').textContent = '';
      zRis();
    };

    zSel.addEventListener('change', (e) => zZagruzit(e.target.value));
    $('dt-z-sbros').addEventListener('click', () => zZagruzit(zTek.id));
    $('dt-z-otv').addEventListener('click', () => {
      $('dt-z-otvet').textContent = `Решение (${zTek.hodov} ${zTek.hodov < 5 ? 'хода' : 'ходов'}): ${zTek.reshenie.map((d) => `${NAPR_STR[d]} ${NAPR_IMYA[d]}`).join(', ')}.`;
    });
    document.querySelectorAll('[data-dt-zdir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (zGotovo || zOst <= 0) return;
        const s = sdvigPole(zPole, btn.dataset.dtZdir, 'classic');
        if (!s.izmenilos) {
          zRis(`Сдвиг ${NAPR_IMYA[btn.dataset.dtZdir]} ничего не меняет.`);
          return;
        }
        zPole = s.pole;
        zOst--;
        zRis();
      });
    });
    zZagruzit(1);
  }

  // Тренажёр (trenazher.js) без процентов
  const trOk = $('tr-schet');
  if (trOk) {
    const tr = trenazher({
      vzyat: () => peremesh(VOPROSY_TRENAZHERA).slice(0, Number($('tr-skolko')?.value || 5)),
      shag: ({ q, k }) =>
        k
          ? null
          : {
              pole: `<p class="mr-fraza">${esc(q.fraza)}</p>`,
              vopros: 'Выберите верный ответ:',
              v: peremesh(q.var).map((t) => ({
                t: esc(t),
                verno: t === q.verno,
                h: q.oby,
              })),
            },
      karta: (q) => `<p><b>Ответ: ${esc(q.verno)}</b></p><p>${esc(q.oby)}</p>`,
      imya: (q) => `${esc(q.fraza)} Ответ: ${esc(q.verno)}.`,
      nachali,
    });
    const trSk = $('tr-skolko');
    if (trSk) trSk.addEventListener('change', () => tr());
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('dvatysh');
  if (root) init(root);
}
