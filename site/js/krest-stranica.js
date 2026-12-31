// Крестики-нолики: игра (3×3, 4×4, 10×10, 15×15, три режима), поиск выигрыша (40 задач), разбор 3×3 и тренажёр.
import {
  drugoy,
  hodII,
  imyaKletki,
  izStroki,
  novoePole,
  razbor3x3,
  sdelatHod,
  statusIgry,
} from './engine/krest.js';
import { VOPROSY_TRENAZHER, ZADACHI_VYIGRYSH } from './engine/krest-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const znakHtml = (z) => (z === 'X' ? '×' : z === 'O' ? '○' : '');
const znakSlovo = (z) => (z === 'X' ? 'крестики (×)' : 'нолики (○)');

function miniDoska(polStr) {
  const { pole } = izStroki(polStr);
  return `<div class="kn-mini" role="img" aria-label="Игровое поле 3 на 3">${pole
    .map((v, i) => {
      const cls = v === 'X' ? 'kn-x' : v === 'O' ? 'kn-o' : '';
      return `<span class="${cls}"><small>${imyaKletki(i, 3)}</small>${znakHtml(v)}</span>`;
    })
    .join('')}</div>`;
}

function initIgra() {
  const razmerEl = $('kn-razmer');
  const rezhimEl = $('kn-rezhim');
  const sopernikEl = $('kn-sopernik');
  const urovenEl = $('kn-uroven');
  const pervyyEl = $('kn-pervyy');
  const poleEl = $('kn-pole');
  const statusEl = $('kn-status');
  const schetEl = $('kn-schet');
  const zoomWrap = $('kn-zoom');
  const zoomText = $('kn-zoom-t');
  const otmenaBtn = $('kn-otmena');
  const novayaBtn = $('kn-novaya');

  let razmer = 3;
  let nado = 3;
  let rezhim = 'obychnaya';
  let sopernik = 'ii';
  let uroven = 'silnyy';
  let cellPx = 34;
  let pole = novoePole(3);
  let ochered = { X: [], O: [] };
  let hod = 'X';
  let istoriya = [];
  let schet = { X: 0, O: 0, nichya: 0 };
  let konec = false;
  let winLin = [];
  let iiTmr = null;
  let aiZnak = 'O';

  const obnovitSchet = () => {
    schetEl.innerHTML = `<span>Крестики: <b>${schet.X}</b></span><span>Нолики: <b>${schet.O}</b></span><span>Ничьи: <b>${schet.nichya}</b></span>`;
  };

  const obnovitZoom = () => {
    const pokazat = razmer >= 10;
    zoomWrap.hidden = !pokazat;
    poleEl.style.setProperty('--kn-cell', `${cellPx}px`);
    if (zoomText) zoomText.textContent = `${cellPx} px`;
  };

  const staryyZnak = (z) => (rezhim === 'tri' && ochered[z].length >= 3 ? ochered[z][0] : -1);

  const risovat = () => {
    poleEl.className = `kn-pole${razmer === 3 ? ' kn-r3' : razmer === 4 ? ' kn-r4' : ''}`;
    poleEl.style.gridTemplateColumns = `repeat(${razmer}, ${razmer <= 4 ? '1fr' : `${cellPx}px`})`;
    const oldX = staryyZnak('X');
    const oldO = staryyZnak('O');
    poleEl.innerHTML = pole
      .map((v, i) => {
        const cls = [
          'kn-kletka',
          v === 'X' ? 'kn-x' : v === 'O' ? 'kn-o' : '',
          winLin.includes(i) ? 'kn-win' : '',
          (i === oldX && hod === 'X') || (i === oldO && hod === 'O') ? 'kn-old' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const dis = konec || v !== '' ? ' disabled' : '';
        return `<button type="button" class="${cls}" data-i="${i}" aria-label="Клетка ${imyaKletki(i, razmer)}${v ? `, ${v === 'X' ? 'крестик' : 'нолик'}` : ''}"${dis}>${znakHtml(v)}</button>`;
      })
      .join('');
    otmenaBtn.disabled = istoriya.length === 0;
    obnovitZoom();
    obnovitSchet();
  };

  const napisatStatus = () => {
    if (konec) return;
    if (sopernik === 'ii' && hod === aiZnak) {
      statusEl.textContent = `Думает компьютер (${znakSlovo(hod)})…`;
    } else {
      statusEl.textContent = `Сейчас ходят ${znakSlovo(hod)}${rezhim === 'perevernutaya' ? ' (не соберите три в ряд)' : ''}.`;
    }
  };

  const zavershit = (st) => {
    konec = true;
    winLin = st.liniya;
    if (st.pobeditel === 'nichya') {
      schet.nichya++;
      statusEl.textContent = 'Ничья! Попробуйте ещё раз.';
    } else {
      schet[st.pobeditel]++;
      const kto = sopernik === 'ii' ? (st.pobeditel === aiZnak ? 'Победил компьютер' : 'Вы победили') : `Победили ${znakSlovo(st.pobeditel)}`;
      statusEl.textContent = `${kto}${rezhim === 'perevernutaya' ? ' (соперник собрал линию)' : ''}!`;
    }
    risovat();
  };

  const zapustitII = () => {
    if (iiTmr) clearTimeout(iiTmr);
    if (konec || sopernik !== 'ii' || hod !== aiZnak) return;
    napisatStatus();
    iiTmr = setTimeout(() => {
      iiTmr = null;
      if (konec || hod !== aiZnak) return;
      const idx = hodII([...pole], razmer, nado, hod, uroven, rezhim, ochered);
      if (idx >= 0) vypolnitHod(idx, true);
    }, 50);
  };

  const vypolnitHod = (idx, otII = false) => {
    if (konec || pole[idx]) return;
    if (!otII) schitaem('krest');
    istoriya.push({ pole: [...pole], ochered: { X: [...ochered.X], O: [...ochered.O] }, hod });
    const next = sdelatHod(pole, ochered, idx, hod, rezhim);
    pole = next.pole;
    ochered = next.ochered;
    const st = statusIgry(pole, razmer, nado, rezhim);
    if (st.konec) {
      zavershit(st);
      return;
    }
    hod = drugoy(hod);
    risovat();
    napisatStatus();
    if (sopernik === 'ii' && hod === aiZnak) zapustitII();
  };

  const start = () => {
    if (iiTmr) { clearTimeout(iiTmr); iiTmr = null; }
    rezhim = rezhimEl.value;
    if (rezhim === 'tri' && razmerEl.value !== '3') razmerEl.value = '3';
    razmer = Number(razmerEl.value);
    nado = razmer === 3 ? 3 : razmer === 4 ? 4 : 5;
    sopernik = sopernikEl.value;
    uroven = urovenEl.value;
    urovenEl.disabled = sopernik !== 'ii';
    aiZnak = pervyyEl.value === 'ii' ? 'X' : 'O';
    pole = novoePole(razmer);
    ochered = { X: [], O: [] };
    hod = 'X';
    istoriya = [];
    konec = false;
    winLin = [];
    if (razmer === 15 && cellPx > 34) cellPx = 30;
    risovat();
    napisatStatus();
    if (sopernik === 'ii' && hod === aiZnak) zapustitII();
  };

  poleEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-i]');
    if (!btn || btn.disabled) return;
    if (sopernik === 'ii' && hod === aiZnak) return;
    vypolnitHod(Number(btn.dataset.i), false);
  });

  otmenaBtn.addEventListener('click', () => {
    if (iiTmr) { clearTimeout(iiTmr); iiTmr = null; }
    if (!istoriya.length) return;
    schitaem('krest');
    let prev = istoriya.pop();
    if (sopernik === 'ii' && prev.hod === aiZnak && istoriya.length) {
      prev = istoriya.pop();
    }
    pole = prev.pole;
    ochered = prev.ochered;
    hod = prev.hod;
    konec = false;
    winLin = [];
    risovat();
    napisatStatus();
  });

  novayaBtn.addEventListener('click', () => { schitaem('krest'); start(); });
  for (const el of [razmerEl, rezhimEl, sopernikEl, urovenEl, pervyyEl]) {
    el.addEventListener('change', () => { schitaem('krest'); start(); });
  }
  $('kn-zoom-in').addEventListener('click', () => { cellPx = Math.min(48, cellPx + 4); risovat(); });
  $('kn-zoom-out').addEventListener('click', () => { cellPx = Math.max(24, cellPx - 4); risovat(); });

  start();
}

function initZadachi() {
  const filtrEl = $('kn-z-filtr');
  const schetEl = $('kn-z-schet');
  const textEl = $('kn-z-text');
  const poleEl = $('kn-z-pole');
  const itogEl = $('kn-z-itog');
  const predBtn = $('kn-z-pred');
  const podskBtn = $('kn-z-podsk');
  const sledBtn = $('kn-z-sled');

  let spisok = [...ZADACHI_VYIGRYSH];
  let idx = 0;
  let resheno = false;
  let vernyy = -1;
  let oshibka = -1;

  const sobrat = () => {
    const f = filtrEl.value;
    spisok = ZADACHI_VYIGRYSH.filter((z) => (f === 'vse' ? true : f === '3' ? z.razmer === 3 : z.razmer > 3));
    idx = 0;
    pokazat();
  };

  const pokazat = () => {
    const z = spisok[idx];
    const { pole, razmer } = izStroki(z.pole);
    resheno = false;
    vernyy = -1;
    oshibka = -1;
    schetEl.textContent = `Задача ${idx + 1} из ${spisok.length} (${z.razmer === 3 ? '3 × 3' : `${z.razmer} × ${z.razmer}, пять в ряд`})`;
    textEl.textContent = `Ходят ${znakSlovo(z.hod)}. Найдите единственный выигрышный ход.`;
    itogEl.textContent = '';
    const cp = razmer === 3 ? '' : '34px';
    poleEl.className = `kn-pole${razmer === 3 ? ' kn-r3' : ''}`;
    poleEl.style.gridTemplateColumns = `repeat(${razmer}, ${razmer === 3 ? '1fr' : cp})`;
    poleEl.innerHTML = pole
      .map((v, i) => {
        const cls = ['kn-kletka', v === 'X' ? 'kn-x' : v === 'O' ? 'kn-o' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-i="${i}" aria-label="Клетка ${imyaKletki(i, razmer)}"${v ? ' disabled' : ''}>${znakHtml(v)}</button>`;
      })
      .join('');
    predBtn.disabled = idx === 0;
    sledBtn.disabled = idx >= spisok.length - 1;
  };

  const obnovitCvet = () => {
    for (const btn of poleEl.querySelectorAll('[data-i]')) {
      const i = Number(btn.dataset.i);
      btn.classList.toggle('kn-ok', i === vernyy);
      btn.classList.toggle('kn-bad', i === oshibka);
    }
  };

  poleEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-i]');
    if (!btn || btn.disabled || resheno) return;
    schitaem('krest');
    const z = spisok[idx];
    const i = Number(btn.dataset.i);
    if (i === z.otvet) {
      resheno = true;
      vernyy = i;
      oshibka = -1;
      btn.textContent = znakHtml(z.hod);
      btn.classList.add(z.hod === 'X' ? 'kn-x' : 'kn-o');
      itogEl.textContent = `Верно! Клетка ${imyaKletki(i, z.razmer)}. ${z.podskazka}`;
      obnovitCvet();
    } else {
      oshibka = i;
      itogEl.textContent = `Не туда (${imyaKletki(i, z.razmer)}). Попробуйте другую клетку.`;
      obnovitCvet();
    }
  });

  filtrEl.addEventListener('change', () => { schitaem('krest'); sobrat(); });
  predBtn.addEventListener('click', () => { if (idx > 0) { idx--; pokazat(); } });
  sledBtn.addEventListener('click', () => { if (idx < spisok.length - 1) { idx++; pokazat(); } });
  podskBtn.addEventListener('click', () => {
    const z = spisok[idx];
    itogEl.textContent = `Подсказка: ${z.podskazka}`;
  });

  sobrat();
}

function initRazbor() {
  const hodEl = $('kn-r-hod');
  const rezhimEl = $('kn-r-rezhim');
  const poleEl = $('kn-r-pole');
  const itogEl = $('kn-r-itog');
  const sbrosBtn = $('kn-r-sbros');
  const primerBtn = $('kn-r-primer');

  let pole = izStroki('X../.O./..X').pole;
  poleEl.style.gridTemplateColumns = 'repeat(3, 1fr)';

  const risovat = () => {
    const hod = hodEl.value;
    const rezhim = rezhimEl.value;
    const st = statusIgry(pole, 3, 3, rezhim);
    const map = new Map();
    if (!st.konec) {
      for (const x of razbor3x3([...pole], hod, rezhim)) map.set(x.idx, x);
    }

    poleEl.innerHTML = pole
      .map((v, i) => {
        const oc = map.get(i);
        const cls = [
          'kn-kletka',
          v === 'X' ? 'kn-x' : v === 'O' ? 'kn-o' : '',
          st.liniya.includes(i) ? 'kn-win' : '',
          oc ? (oc.ocenka === 1 ? 'kn-razb-pob' : oc.ocenka === 0 ? 'kn-razb-nich' : 'kn-razb-pr') : '',
        ]
          .filter(Boolean)
          .join(' ');
        const telo = v ? znakHtml(v) : oc ? `<span class="kn-razb-metka">${oc.slovo}</span>` : '';
        return `<button type="button" class="${cls}" data-i="${i}" aria-label="Клетка ${imyaKletki(i, 3)}">${telo}</button>`;
      })
      .join('');

    if (st.konec) {
      itogEl.textContent = st.pobeditel === 'nichya' ? 'Партия уже закончена: ничья.' : `Партия уже закончена: победили ${znakSlovo(st.pobeditel)}.`;
    } else {
      const pob = [...map.values()].filter((x) => x.ocenka === 1).length;
      const nich = [...map.values()].filter((x) => x.ocenka === 0).length;
      const pr = [...map.values()].filter((x) => x.ocenka === -1).length;
      itogEl.textContent = `Для «${znakHtml(hod)}»: победных ходов – ${pob}, ничейных – ${nich}, проигрышных – ${pr}.`;
    }
  };

  poleEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-i]');
    if (!btn) return;
    schitaem('krest');
    const i = Number(btn.dataset.i);
    pole[i] = pole[i] === '' ? 'X' : pole[i] === 'X' ? 'O' : '';
    risovat();
  });

  hodEl.addEventListener('change', () => { schitaem('krest'); risovat(); });
  rezhimEl.addEventListener('change', () => { schitaem('krest'); risovat(); });
  sbrosBtn.addEventListener('click', () => { schitaem('krest'); pole = novoePole(3); risovat(); });
  primerBtn.addEventListener('click', () => { schitaem('krest'); pole = izStroki('X../.O./..X').pole; hodEl.value = 'O'; risovat(); });

  risovat();
}

function initTrenazher() {
  const naborEl = $('kn-tr-nabor');
  const skolkoEl = $('kn-tr-skolko');
  const peremesh = (a) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const vzyat = () => {
    const tip = naborEl.value;
    const n = Number(skolkoEl.value);
    const pool = VOPROSY_TRENAZHER.filter((q) => tip === 'vse' || q.tip === tip);
    return peremesh(pool).slice(0, Math.min(n, pool.length));
  };
  const obnovit = trenazher({
    vzyat,
    shag: ({ q, k }) => {
      if (k > 0) return null;
      const poleHtml = q.doska
        ? miniDoska(q.doska)
        : `<p class="mr-fraza"><mark>${q.pole}</mark></p>`;
      return {
        pole: poleHtml,
        vopros: q.vopros,
        v: q.v,
      };
    },
    karta: (q) => `<p>${q.razbor}</p>`,
    imya: (q) => q.vopros,
    nachali: () => schitaem('krest'),
  });
  naborEl.addEventListener('change', () => obnovit());
  skolkoEl.addEventListener('change', () => obnovit());
}

if (typeof document !== 'undefined' && $('krest')) {
  initIgra();
  initZadachi();
  initRazbor();
  initTrenazher();
  gotovo('krest');
}
