// Страница «Правила баскетбола»: интерактивная площадка, 40 случаев судьи, табло с секундомером и тренажёр.
import {
  SLUCHAI,
  TIPY_SLUCHAEV,
  filtrSluchaev,
  formatVremya,
  imyaTrenazhera,
  izmenitFol,
  izmenitOchki,
  kartaTrenazhera,
  naytiSluchay,
  naytiZonu,
  nazvanieChetverti,
  novoeTablo,
  otmenit,
  shagTrenazhera,
  sleduyushchayaChetvert,
  statusFolov,
  vzyatVoprosy,
} from './engine/basket.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// SVG площадки 28 × 15 м (масштаб: 1 м = 20 ед., viewBox = 0 0 600 340, отступы 20 по краям)
// Поле: x ∈ [20, 580] (560 = 28 м), y ∈ [20, 320] (300 = 15 м). Центр: (300, 170).
// Кольца: x = 20 + 1.575*20 = 51.5 и x = 580 - 31.5 = 548.5.
// Трёхсекундная зона: длина 5.80*20 = 116, ширина 4.90*20 = 98 (y ∈ [121, 219]).
// Трёхочковая дуга: r = 6.75*20 = 135; прямые в углах на 0.90*20 = 18 от боковых (y = 38 и y = 302).
// Пересечение дуги r=135 с y=38 (Δy = 132): Δx = sqrt(135^2 - 132^2) = 28.3 -> x = 51.5 + 28.3 = 79.8.
function svgPloshchadka() {
  return `<svg class="bk-svg-pole" viewBox="0 0 600 340" role="img" aria-label="Схема баскетбольной площадки 28 на 15 метров">
  <rect x="0" y="0" width="600" height="340" fill="#efe4cc" rx="6"/>
  <rect x="20" y="20" width="560" height="300" fill="#f7d59c" class="bk-zona" data-zona="trehochk-zona"/>
  <!-- Двухочковая зона (левая и правая) -->
  <path d="M20 38 H79.8 A135 135 0 0 1 79.8 302 H20 Z" fill="#f3be72" class="bk-zona" data-zona="dvuhochk-zona"/>
  <path d="M580 38 H520.2 A135 135 0 0 0 520.2 302 H580 Z" fill="#f3be72" class="bk-zona" data-zona="dvuhochk-zona"/>
  <!-- Трёхсекундные зоны -->
  <rect x="20" y="121" width="116" height="98" fill="#d96b43" fill-opacity="0.72" class="bk-zona" data-zona="krasnaya-zona"/>
  <rect x="464" y="121" width="116" height="98" fill="#d96b43" fill-opacity="0.72" class="bk-zona" data-zona="krasnaya-zona"/>
  <!-- Полукруги штрафного броска (пунктир внутрь, сплошная наружу) -->
  <path d="M136 134 A36 36 0 0 1 136 206" fill="none" stroke="#fff" stroke-width="2.5"/>
  <path d="M136 134 A36 36 0 0 0 136 206" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>
  <path d="M464 134 A36 36 0 0 0 464 206" fill="none" stroke="#fff" stroke-width="2.5"/>
  <path d="M464 134 A36 36 0 0 1 464 206" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>
  <!-- Полукруг без фола столкновения r=1.25 м (25 ед.) -->
  <path d="M44 145 H51.5 A25 25 0 0 1 51.5 195 H44" fill="none" stroke="#fff" stroke-width="2.5" class="bk-zona" data-zona="polukrug"/>
  <path d="M556 145 H548.5 A25 25 0 0 0 548.5 195 H556" fill="none" stroke="#fff" stroke-width="2.5" class="bk-zona" data-zona="polukrug"/>
  <!-- Центральная линия и круг r=1.80 м (36 ед.) -->
  <line x1="300" y1="17" x2="300" y2="323" stroke="#fff" stroke-width="4" class="bk-zona-lin" data-zona="centr-liniya"/>
  <circle cx="300" cy="170" r="36" fill="#d96b43" fill-opacity="0.72" stroke="#fff" stroke-width="3" class="bk-zona" data-zona="centr-krug"/>
  <!-- Лицевые и боковые линии -->
  <line x1="20" y1="20" x2="580" y2="20" stroke="#fff" stroke-width="4" class="bk-zona-lin" data-zona="bokovaya"/>
  <line x1="20" y1="320" x2="580" y2="320" stroke="#fff" stroke-width="4" class="bk-zona-lin" data-zona="bokovaya"/>
  <line x1="20" y1="20" x2="20" y2="320" stroke="#fff" stroke-width="4" class="bk-zona-lin" data-zona="licevaya"/>
  <line x1="580" y1="20" x2="580" y2="320" stroke="#fff" stroke-width="4" class="bk-zona-lin" data-zona="licevaya"/>
  <!-- Трёхочковые дуги (выделенные кликабельные линии) -->
  <path d="M20 38 H79.8 A135 135 0 0 1 79.8 302 H20" fill="none" stroke="#fff" stroke-width="3.2"/>
  <path d="M20 38 H79.8 A135 135 0 0 1 79.8 302 H20" fill="none" stroke="transparent" stroke-width="14" class="bk-zona-lin" data-zona="trehochk-duga"/>
  <path d="M580 38 H520.2 A135 135 0 0 0 520.2 302 H580" fill="none" stroke="#fff" stroke-width="3.2"/>
  <path d="M580 38 H520.2 A135 135 0 0 0 520.2 302 H580" fill="none" stroke="transparent" stroke-width="14" class="bk-zona-lin" data-zona="trehochk-duga"/>
  <!-- Линии штрафного броска -->
  <line x1="136" y1="134" x2="136" y2="206" stroke="#fff" stroke-width="3.2"/>
  <line x1="136" y1="134" x2="136" y2="206" stroke="transparent" stroke-width="14" class="bk-zona-lin" data-zona="shtraf-liniya"/>
  <line x1="464" y1="134" x2="464" y2="206" stroke="#fff" stroke-width="3.2"/>
  <line x1="464" y1="134" x2="464" y2="206" stroke="transparent" stroke-width="14" class="bk-zona-lin" data-zona="shtraf-liniya"/>
  <!-- Щиты и кольца -->
  <line x1="44" y1="152" x2="44" y2="188" stroke="#121212" stroke-width="3"/>
  <circle cx="51.5" cy="170" r="6" fill="none" stroke="#b30062" stroke-width="3" class="bk-zona" data-zona="kolco"/>
  <circle cx="51.5" cy="170" r="14" fill="transparent" class="bk-zona" data-zona="kolco"/>
  <line x1="556" y1="152" x2="556" y2="188" stroke="#121212" stroke-width="3"/>
  <circle cx="548.5" cy="170" r="6" fill="none" stroke="#b30062" stroke-width="3" class="bk-zona" data-zona="kolco"/>
  <circle cx="548.5" cy="170" r="14" fill="transparent" class="bk-zona" data-zona="kolco"/>
  <!-- Подписи размеров по краям -->
  <text x="300" y="13" text-anchor="middle" font-size="11" font-weight="700" fill="#121212">28 м</text>
  <text x="12" y="174" text-anchor="middle" font-size="11" font-weight="700" fill="#121212" transform="rotate(-90 12 174)">15 м</text>
  <text x="300" y="335" text-anchor="middle" font-size="10" fill="#444">Нажмите на любую зону или линию</text>
</svg>`;
}

function init(root) {
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'basket' });
    }
  };

  // --- Помощник 1: Площадка ---
  const elPole = document.getElementById('bk-pole-svg');
  const elZonaOtvet = document.getElementById('bk-zona-otvet');
  function pokazatZonu(id) {
    const z = naytiZonu(id);
    if (!elZonaOtvet) return;
    elZonaOtvet.innerHTML = `<p class="sk-itogo"><b>${esc(z.n)}</b></p><p><strong>Размер:</strong> ${esc(z.razmer)}<br><strong>Очки:</strong> ${esc(z.ochki)}</p><p>${esc(z.opisanie)}</p>`;
  }
  if (elPole) {
    elPole.innerHTML = svgPloshchadka();
    elPole.addEventListener('click', (e) => {
      const target = e.target.closest('[data-zona]');
      if (!target) return;
      nachali();
      pokazatZonu(target.dataset.zona);
    });
    const elZonaSelect = document.getElementById('bk-zona-select');
    if (elZonaSelect) {
      elZonaSelect.addEventListener('change', () => {
        nachali();
        pokazatZonu(elZonaSelect.value);
      });
    }
    pokazatZonu('trehochk-duga');
  }

  // --- Помощник 2: Что свистнул судья? (40 случаев) ---
  const elTip = document.getElementById('bk-sluchay-tip');
  const elNomer = document.getElementById('bk-sluchay-nomer');
  const elSluchayTekst = document.getElementById('bk-sluchay-tekst');
  const elSluchayOtvet = document.getElementById('bk-sluchay-otvet');
  const elSluchayPokaz = document.getElementById('bk-sluchay-pokaz');
  let tekushchiySluchay = SLUCHAI[0];

  function obnovitSpisokSluchaev() {
    if (!elTip || !elNomer) return;
    const spisok = filtrSluchaev(elTip.value);
    elNomer.innerHTML = spisok.map((x) => `<option value="${x.id}">Случай ${x.id}: ${esc(x.s.slice(0, 42))}…</option>`).join('');
    pokazatSluchay(spisok[0]?.id ?? 1, false);
  }

  function pokazatSluchay(id, otkrytOtvet) {
    tekushchiySluchay = naytiSluchay(id);
    if (elSluchayTekst) {
      elSluchayTekst.innerHTML = `<p class="bk-situaciya">${esc(tekushchiySluchay.s)}</p>`;
    }
    if (elSluchayOtvet) {
      if (otkrytOtvet) {
        elSluchayOtvet.innerHTML = `<p class="sk-itogo"><b>${esc(tekushchiySluchay.otv)}</b></p><p>${esc(tekushchiySluchay.p)}</p>`;
      } else {
        elSluchayOtvet.innerHTML = '<p class="hint">Подумайте, кому достанется мяч, и нажмите «Показать решение судьи».</p>';
      }
    }
  }

  if (elTip && elNomer) {
    elTip.innerHTML = TIPY_SLUCHAEV.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
    elTip.addEventListener('change', () => {
      nachali();
      obnovitSpisokSluchaev();
    });
    elNomer.addEventListener('change', () => {
      nachali();
      pokazatSluchay(elNomer.value, false);
    });
    elSluchayPokaz?.addEventListener('click', () => {
      nachali();
      pokazatSluchay(tekushchiySluchay.id, true);
    });
    obnovitSpisokSluchaev();
    pokazatSluchay(1, true);
  }

  // --- Помощник 3: Табло ---
  const elTablo = document.getElementById('bk-tablo');
  if (elTablo) {
    let st = novoeTablo();
    let timerId = null;

    function narisovatTablo() {
      const a = document.getElementById('bk-schet-a');
      const b = document.getElementById('bk-schet-b');
      const fa = document.getElementById('bk-fol-a');
      const fb = document.getElementById('bk-fol-b');
      const ch = document.getElementById('bk-chetvert');
      const vr = document.getElementById('bk-vremya');
      const btnOtmena = document.getElementById('bk-otmenit');
      const btnStart = document.getElementById('bk-timer-start');
      if (a) a.textContent = String(st.a);
      if (b) b.textContent = String(st.b);
      if (fa) fa.textContent = `${st.folA} (${statusFolov(st.folA)})`;
      if (fb) fb.textContent = `${st.folB} (${statusFolov(st.folB)})`;
      if (ch) ch.textContent = nazvanieChetverti(st.chetvert);
      if (vr) vr.textContent = formatVremya(st.vremya);
      if (btnOtmena) btnOtmena.disabled = st.istoriya.length === 0;
      if (btnStart) btnStart.textContent = timerId ? 'Пауза' : 'Старт';
    }

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    elTablo.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      nachali();
      if (btn.dataset.ochki) {
        const [k, d] = btn.dataset.ochki.split(':');
        st = izmenitOchki(st, k, Number(d));
      } else if (btn.dataset.fol) {
        st = izmenitFol(st, btn.dataset.fol);
      } else if (btn.id === 'bk-otmenit') {
        st = otmenit(st);
      } else if (btn.id === 'bk-sled-ch') {
        stopTimer();
        st = sleduyushchayaChetvert(st);
      } else if (btn.id === 'bk-sbros-vr') {
        stopTimer();
        st = { ...st, vremya: st.chetvert > 4 ? 300 : 600 };
      } else if (btn.id === 'bk-timer-start') {
        if (timerId) {
          stopTimer();
        } else if (st.vremya > 0) {
          timerId = setInterval(() => {
            if (st.vremya <= 1) {
              st = { ...st, vremya: 0 };
              stopTimer();
            } else {
              st = { ...st, vremya: st.vremya - 1 };
            }
            narisovatTablo();
          }, 1000);
        }
      }
      narisovatTablo();
    });

    narisovatTablo();
  }

  // --- Тренажёр «Проверьте себя» (trenazher.js) ---
  const trTema = document.getElementById('bk-tr-tema');
  const trSkolko = document.getElementById('bk-tr-skolko');
  if (document.getElementById('tr-pole')) {
    const startTr = trenazher({
      vzyat: () => vzyatVoprosy(trTema?.value ?? 'vse', Number(trSkolko?.value ?? 5)),
      shag: (d) => shagTrenazhera(d),
      karta: (q) => kartaTrenazhera(q),
      imya: (q) => imyaTrenazhera(q),
      nachali,
    });
    trTema?.addEventListener('change', () => startTr());
    trSkolko?.addEventListener('change', () => startTr());
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('basket');
  if (root) {
    import('./stats.js')
      .then((m) => {
        goal = m.goal;
      })
      .catch(() => {})
      .finally(() => init(root));
  }
}
