// Движок страницы «Правила футбола»: поле, вне игры, свистки судьи, табло, жесты и тренажёр.
import {
  GOD_REDAKCII, PRAVILA_17, RAZMERY_POLEY, MYACHI, IGROKI_ROLI,
  POLYA, ZHESTOV, OFSAIDY, SVISTOK_VIDY, SVISTKI, TRENAZHER, OSHIBKI, VOPROSY_6,
} from './futbol-slova.js';

export {
  GOD_REDAKCII, PRAVILA_17, RAZMERY_POLEY, MYACHI, IGROKI_ROLI,
  POLYA, ZHESTOV, OFSAIDY, SVISTOK_VIDY, SVISTKI, TRENAZHER, OSHIBKI, VOPROSY_6,
};

/** Сведения о зоне или линии на выбранном поле. */
export function poleInfo(vid, zonaId) {
  const p = POLYA[vid] ?? POLYA.futbol;
  const z = p.zony[zonaId] ?? p.zony.shtrafnaya;
  return { pole: p.nazvanie, razmerPolya: p.razmer, zonaId, ...z };
}

/** Вычисляет X линии офсайда (предпоследний защитник или мяч, в метрах от средней линии). */
export function liniyaOfsayda(sc) {
  const igroki = [...sc.zashch.map(([x]) => x), sc.vratar[0]].sort((a, b) => b - a);
  const predposledniy = igroki.length >= 2 ? igroki[1] : igroki[0] ?? 50;
  return Math.max(0, Math.min(52, predposledniy));
}

/** Разбор одного положения «вне игры» по номеру (0..39). */
export function razobratOfsayd(nomer) {
  const sc = OFSAIDY[Math.max(0, Math.min(OFSAIDY.length - 1, Number(nomer) || 0))];
  return { ...sc, liniyaX: liniyaOfsayda(sc) };
}

/** Разбор одного случая «Что свистнул судья?» по номеру (0..39). */
export function razobratSvistok(nomer) {
  const sc = SVISTKI[Math.max(0, Math.min(SVISTKI.length - 1, Number(nomer) || 0))];
  return { ...sc, nazvanie: SVISTOK_VIDY[sc.v] };
}

/** Форматирование времени секундомера в мм:сс. */
export function formatVremya(sek) {
  const s = Math.max(0, Math.floor(Number(sek) || 0));
  const m = Math.floor(s / 60);
  const o = s % 60;
  return `${String(m).padStart(2, '0')}:${String(o).padStart(2, '0')}`;
}

/** Начальное состояние табло. */
export function novoeTablo(minuty = 45) {
  const m = Math.max(1, Math.min(90, Math.round(Number(minuty) || 45)));
  return {
    komandaA: 'Команда А',
    komandaB: 'Команда Б',
    schetA: 0,
    schetB: 0,
    zheltA: 0,
    zheltB: 0,
    krasnA: 0,
    krasnB: 0,
    zamA: 0,
    zamB: 0,
    taym: 1,
    minutyTayma: m,
    sek: 0,
    istoriya: [],
    sobytiya: [],
  };
}

/** Применить действие к табло (возвращает новое состояние с возможностью «Отменить»). */
export function deystvieTablo(st, tip, komanda = 'A', znach = 0) {
  const k = komanda === 'B' ? 'B' : 'A';
  const snap = {
    schetA: st.schetA, schetB: st.schetB,
    zheltA: st.zheltA, zheltB: st.zheltB,
    krasnA: st.krasnA, krasnB: st.krasnB,
    zamA: st.zamA, zamB: st.zamB,
    taym: st.taym, minutyTayma: st.minutyTayma,
    sobytiyaLen: st.sobytiya.length,
  };
  const label = `${formatVremya(st.sek)} (${st.taym}-й тайм)`;
  const nazv = k === 'A' ? st.komandaA : st.komandaB;
  if (tip === 'otmenit') {
    if (!st.istoriya.length) return st;
    const prev = st.istoriya[st.istoriya.length - 1];
    return {
      ...st,
      schetA: prev.schetA, schetB: prev.schetB,
      zheltA: prev.zheltA, zheltB: prev.zheltB,
      krasnA: prev.krasnA, krasnB: prev.krasnB,
      zamA: prev.zamA, zamB: prev.zamB,
      taym: prev.taym, minutyTayma: prev.minutyTayma,
      istoriya: st.istoriya.slice(0, -1),
      sobytiya: st.sobytiya.slice(0, prev.sobytiyaLen),
    };
  }
  if (tip === 'sbros') return novoeTablo(st.minutyTayma);
  if (tip === 'minuty') {
    const m = Math.max(1, Math.min(90, Math.round(Number(znach) || 45)));
    return { ...st, minutyTayma: m, sek: 0, istoriya: [...st.istoriya, snap] };
  }
  if (tip === 'taym') {
    const nt = st.taym === 1 ? 2 : 1;
    return { ...st, taym: nt, sek: 0, istoriya: [...st.istoriya, snap], sobytiya: [`${label}: начался ${nt}-й тайм`, ...st.sobytiya] };
  }
  if (tip === 'gol') {
    return {
      ...st,
      [k === 'A' ? 'schetA' : 'schetB']: st[k === 'A' ? 'schetA' : 'schetB'] + 1,
      istoriya: [...st.istoriya, snap],
      sobytiya: [`${label}: гол – ${nazv}`, ...st.sobytiya],
    };
  }
  if (tip === 'zhelt') {
    return {
      ...st,
      [k === 'A' ? 'zheltA' : 'zheltB']: st[k === 'A' ? 'zheltA' : 'zheltB'] + 1,
      istoriya: [...st.istoriya, snap],
      sobytiya: [`${label}: жёлтая карточка – ${nazv}`, ...st.sobytiya],
    };
  }
  if (tip === 'krasn') {
    return {
      ...st,
      [k === 'A' ? 'krasnA' : 'krasnB']: st[k === 'A' ? 'krasnA' : 'krasnB'] + 1,
      istoriya: [...st.istoriya, snap],
      sobytiya: [`${label}: красная карточка – ${nazv}`, ...st.sobytiya],
    };
  }
  if (tip === 'zam') {
    return {
      ...st,
      [k === 'A' ? 'zamA' : 'zamB']: st[k === 'A' ? 'zamA' : 'zamB'] + 1,
      istoriya: [...st.istoriya, snap],
      sobytiya: [`${label}: замена – ${nazv}`, ...st.sobytiya],
    };
  }
  return st;
}

/** SVG интерактивного поля (футбол 11×11, мини-футбол, 8×8). */
export function poleSvg(vid = 'futbol', vybrana = 'shtrafnaya') {
  const c = (id) => (vybrana === id ? '#ffe27a' : 'rgba(255,255,255,0)');
  const l = (id) => (vybrana === id ? '#ffe27a' : '#fff');
  const lw = (id) => (vybrana === id ? 3.2 : 1.6);
  const bg = vid === 'mini' ? '#2c6fb8' : '#2f7d44';
  const krugR = vid === 'mini' ? 28 : vid === 'vosem' ? 26 : 32;
  const shtraf = vid === 'mini'
    ? `<path d="M24,62 A46,46 0 0,1 70,108 L70,122 A46,46 0 0,1 24,168 Z" fill="${c('shtrafnaya')}" stroke="${l('shtrafnaya')}" stroke-width="${lw('shtrafnaya')}" data-z="shtrafnaya" style="cursor:pointer"/>
       <path d="M356,62 A46,46 0 0,0 310,108 L310,122 A46,46 0 0,0 356,168 Z" fill="${c('shtrafnaya')}" stroke="${l('shtrafnaya')}" stroke-width="${lw('shtrafnaya')}" data-z="shtrafnaya" style="cursor:pointer"/>
       <circle cx="70" cy="115" r="4.5" fill="${l('tochka')}" stroke="#111" stroke-width="1" data-z="tochka" style="cursor:pointer"/>
       <circle cx="310" cy="115" r="4.5" fill="${l('tochka')}" stroke="#111" stroke-width="1" data-z="tochka" style="cursor:pointer"/>
       <circle cx="100" cy="115" r="4.5" fill="${l('tochka2')}" stroke="#111" stroke-width="1" data-z="tochka2" style="cursor:pointer"/>
       <circle cx="280" cy="115" r="4.5" fill="${l('tochka2')}" stroke="#111" stroke-width="1" data-z="tochka2" style="cursor:pointer"/>
       <rect x="112" y="18" width="42" height="10" fill="${vybrana === 'zamena' ? '#ffe27a' : 'rgba(255,255,255,0.28)'}" stroke="#fff" stroke-width="1" data-z="zamena" style="cursor:pointer"/>
       <rect x="226" y="18" width="42" height="10" fill="${vybrana === 'zamena' ? '#ffe27a' : 'rgba(255,255,255,0.28)'}" stroke="#fff" stroke-width="1" data-z="zamena" style="cursor:pointer"/>
       <text x="133" y="14" font-size="9" text-anchor="middle" fill="#fff">замена</text>
       <text x="247" y="14" font-size="9" text-anchor="middle" fill="#fff">замена</text>`
    : vid === 'vosem'
      ? `<rect x="24" y="65" width="54" height="100" fill="${c('shtrafnaya')}" stroke="${l('shtrafnaya')}" stroke-width="${lw('shtrafnaya')}" data-z="shtrafnaya" style="cursor:pointer"/>
         <rect x="302" y="65" width="54" height="100" fill="${c('shtrafnaya')}" stroke="${l('shtrafnaya')}" stroke-width="${lw('shtrafnaya')}" data-z="shtrafnaya" style="cursor:pointer"/>
         <circle cx="62" cy="115" r="4.2" fill="${l('tochka')}" stroke="#111" stroke-width="1" data-z="tochka" style="cursor:pointer"/>
         <circle cx="318" cy="115" r="4.2" fill="${l('tochka')}" stroke="#111" stroke-width="1" data-z="tochka" style="cursor:pointer"/>`
      : `<rect x="24" y="49" width="52" height="132" fill="${c('shtrafnaya')}" stroke="${l('shtrafnaya')}" stroke-width="${lw('shtrafnaya')}" data-z="shtrafnaya" style="cursor:pointer"/>
         <rect x="304" y="49" width="52" height="132" fill="${c('shtrafnaya')}" stroke="${l('shtrafnaya')}" stroke-width="${lw('shtrafnaya')}" data-z="shtrafnaya" style="cursor:pointer"/>
         <rect x="24" y="83" width="18" height="64" fill="${c('vratarskaya')}" stroke="${l('vratarskaya')}" stroke-width="${lw('vratarskaya')}" data-z="vratarskaya" style="cursor:pointer"/>
         <rect x="338" y="83" width="18" height="64" fill="${c('vratarskaya')}" stroke="${l('vratarskaya')}" stroke-width="${lw('vratarskaya')}" data-z="vratarskaya" style="cursor:pointer"/>
         <path d="M76,92 A28,28 0 0,1 76,138" fill="none" stroke="${l('duga')}" stroke-width="${lw('duga')}" data-z="duga" style="cursor:pointer"/>
         <path d="M304,92 A28,28 0 0,0 304,138" fill="none" stroke="${l('duga')}" stroke-width="${lw('duga')}" data-z="duga" style="cursor:pointer"/>
         <circle cx="59" cy="115" r="4" fill="${l('tochka')}" stroke="#111" stroke-width="1" data-z="tochka" style="cursor:pointer"/>
         <circle cx="321" cy="115" r="4" fill="${l('tochka')}" stroke="#111" stroke-width="1" data-z="tochka" style="cursor:pointer"/>`;

  return `<svg viewBox="0 0 380 230" class="ft-svg-pole" role="img" aria-label="Схема поля: ${POLYA[vid]?.nazvanie ?? 'футбол'}">
  <rect x="0" y="0" width="380" height="230" rx="10" fill="${bg}"/>
  <rect x="24" y="24" width="332" height="182" fill="none" stroke="#fff" stroke-width="1.6"/>
  <line x1="24" y1="24" x2="356" y2="24" stroke="${l('bokovaya')}" stroke-width="${lw('bokovaya') + 3}" data-z="bokovaya" style="cursor:pointer"/>
  <line x1="24" y1="206" x2="356" y2="206" stroke="${l('bokovaya')}" stroke-width="${lw('bokovaya') + 3}" data-z="bokovaya" style="cursor:pointer"/>
  <line x1="24" y1="24" x2="24" y2="206" stroke="${l('licevaya')}" stroke-width="${lw('licevaya') + 3}" data-z="licevaya" style="cursor:pointer"/>
  <line x1="356" y1="24" x2="356" y2="206" stroke="${l('licevaya')}" stroke-width="${lw('licevaya') + 3}" data-z="licevaya" style="cursor:pointer"/>
  <line x1="190" y1="24" x2="190" y2="206" stroke="${l('srednyaya')}" stroke-width="${lw('srednyaya') + 2}" data-z="srednyaya" style="cursor:pointer"/>
  <circle cx="190" cy="115" r="${krugR}" fill="${c('krug')}" stroke="${l('krug')}" stroke-width="${lw('krug')}" data-z="krug" style="cursor:pointer"/>
  <circle cx="190" cy="115" r="2.8" fill="#fff"/>
  ${shtraf}
  <path d="M24,33 A9,9 0 0,0 33,24" fill="none" stroke="${l('uglovoy')}" stroke-width="${lw('uglovoy') + 2}" data-z="uglovoy" style="cursor:pointer"/>
  <path d="M347,24 A9,9 0 0,0 356,33" fill="none" stroke="${l('uglovoy')}" stroke-width="${lw('uglovoy') + 2}" data-z="uglovoy" style="cursor:pointer"/>
  <path d="M24,197 A9,9 0 0,1 33,206" fill="none" stroke="${l('uglovoy')}" stroke-width="${lw('uglovoy') + 2}" data-z="uglovoy" style="cursor:pointer"/>
  <path d="M347,206 A9,9 0 0,1 356,197" fill="none" stroke="${l('uglovoy')}" stroke-width="${lw('uglovoy') + 2}" data-z="uglovoy" style="cursor:pointer"/>
  <rect x="13" y="100" width="11" height="30" fill="${vybrana === 'vorota' ? '#ffe27a' : '#fff'}" stroke="#111" stroke-width="1" data-z="vorota" style="cursor:pointer"/>
  <rect x="356" y="100" width="11" height="30" fill="${vybrana === 'vorota' ? '#ffe27a' : '#fff'}" stroke="#111" stroke-width="1" data-z="vorota" style="cursor:pointer"/>
</svg>`;
}

/** SVG эпизода «Было ли вне игры?». Линия офсайда рисуется только если pokazatLiniyu === true. */
export function ofsaydSvg(sc, pokazatLiniyu = false) {
  // Диапазон X: -6..54 м -> 16..346 px; Y: 0..68 м -> 14..216 px
  const px = (x) => 16 + ((x + 6) / 60) * 330;
  const py = (y) => 14 + (y / 68) * 202;
  const lx = px(liniyaOfsayda(sc));
  const midX = px(0);
  const goalX = px(52);
  const [mx, my] = sc.myach;
  const [ax0, ay0] = sc.atak[0];
  const lin = pokazatLiniyu
    ? `<line x1="${lx.toFixed(1)}" y1="14" x2="${lx.toFixed(1)}" y2="216" stroke="#b30062" stroke-width="2.2" stroke-dasharray="6,4"/>
       <text x="${Math.min(315, Math.max(46, lx)).toFixed(1)}" y="11" font-size="9" text-anchor="middle" fill="#b30062" font-weight="700">линия офсайда</text>`
    : '';
  const def = sc.zashch.map(([x, y]) => `<circle cx="${px(x).toFixed(1)}" cy="${py(y).toFixed(1)}" r="7.5" fill="#1d56a8" stroke="#fff" stroke-width="1.5"/>`).join('');
  const atk = sc.atak.map(([x, y], idx) => `<circle cx="${px(x).toFixed(1)}" cy="${py(y).toFixed(1)}" r="7.5" fill="${idx === 0 ? '#d93025' : '#e67e22'}" stroke="#fff" stroke-width="1.5"/>`).join('');
  const gk = `<rect x="${(px(sc.vratar[0]) - 6).toFixed(1)}" y="${(py(sc.vratar[1]) - 6).toFixed(1)}" width="12" height="12" rx="2" fill="#f1c40f" stroke="#222" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 364 230" class="ft-svg-ofsayd" role="img" aria-label="Схема: ${sc.t}">
  <rect x="0" y="0" width="364" height="230" rx="10" fill="#2f7d44"/>
  <rect x="${midX.toFixed(1)}" y="14" width="${(goalX - midX).toFixed(1)}" height="202" fill="none" stroke="#fff" stroke-width="1.5"/>
  <line x1="${midX.toFixed(1)}" y1="14" x2="${midX.toFixed(1)}" y2="216" stroke="#fff" stroke-width="2"/>
  <rect x="${px(35.5).toFixed(1)}" y="${py(13.8).toFixed(1)}" width="${(px(52) - px(35.5)).toFixed(1)}" height="${(py(54.2) - py(13.8)).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.5"/>
  <rect x="${px(46.5).toFixed(1)}" y="${py(24.8).toFixed(1)}" width="${(px(52) - px(46.5)).toFixed(1)}" height="${(py(43.2) - py(24.8)).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.2"/>
  <rect x="${goalX.toFixed(1)}" y="${py(30.3).toFixed(1)}" width="10" height="${(py(37.7) - py(30.3)).toFixed(1)}" fill="#fff" stroke="#111" stroke-width="1"/>
  <line x1="${px(mx).toFixed(1)}" y1="${py(my).toFixed(1)}" x2="${px(ax0).toFixed(1)}" y2="${py(ay0).toFixed(1)}" stroke="#fff2a8" stroke-width="1.8" stroke-dasharray="4,3"/>
  ${lin}
  ${gk}
  ${def}
  ${atk}
  <circle cx="${px(mx).toFixed(1)}" cy="${py(my).toFixed(1)}" r="4.5" fill="#fff" stroke="#111" stroke-width="1.2"/>
  <text x="12" y="226" font-size="9" fill="#fff">красные – атака, синие – защита, квадрат – вратарь</text>
</svg>`;
}

/** Простая фигурка судьи для жестов (10 видов). */
export function zhestSvg(id) {
  const ruki = {
    svobodnyy: '<line x1="40" y1="36" x2="40" y2="10" stroke="#111" stroke-width="3.2" stroke-linecap="round"/><line x1="40" y1="36" x2="54" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    shtrafnoy: '<line x1="40" y1="36" x2="68" y2="30" stroke="#111" stroke-width="3.2" stroke-linecap="round"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    penalti: '<line x1="40" y1="36" x2="64" y2="58" stroke="#111" stroke-width="3.2" stroke-linecap="round"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    preimuschestvo: '<line x1="40" y1="36" x2="14" y2="28" stroke="#111" stroke-width="3" stroke-linecap="round"/><line x1="40" y1="36" x2="66" y2="28" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    uglovoy: '<line x1="40" y1="36" x2="66" y2="16" stroke="#111" stroke-width="3.2" stroke-linecap="round"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    otvorot: '<line x1="40" y1="36" x2="68" y2="36" stroke="#111" stroke-width="3.2" stroke-linecap="round"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    aut: '<line x1="40" y1="36" x2="62" y2="18" stroke="#111" stroke-width="3" stroke-linecap="round"/><rect x="60" y="8" width="12" height="9" fill="#ffe27a" stroke="#111" stroke-width="1"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    zheltaya: '<line x1="40" y1="36" x2="56" y2="16" stroke="#111" stroke-width="3" stroke-linecap="round"/><rect x="52" y="6" width="10" height="14" rx="1" fill="#ffd600" stroke="#111" stroke-width="1.2"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    krasnaya: '<line x1="40" y1="36" x2="56" y2="16" stroke="#111" stroke-width="3" stroke-linecap="round"/><rect x="52" y="6" width="10" height="14" rx="1" fill="#d93025" stroke="#111" stroke-width="1.2"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
    ofsayd: '<line x1="40" y1="36" x2="52" y2="12" stroke="#111" stroke-width="3" stroke-linecap="round"/><rect x="52" y="5" width="14" height="9" fill="#ff7043" stroke="#111" stroke-width="1"/><line x1="40" y1="36" x2="26" y2="52" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
  };
  return `<svg viewBox="0 0 80 86" class="ft-svg-zhest" role="img" aria-label="Жест судьи: ${ZHESTOV.find((x) => x.id === id)?.n ?? id}">
  <rect x="0" y="0" width="80" height="86" rx="8" fill="#f6f3e8" stroke="#e0dbc9"/>
  <circle cx="40" cy="24" r="7.5" fill="#222"/>
  <line x1="40" y1="31" x2="40" y2="56" stroke="#222" stroke-width="4" stroke-linecap="round"/>
  ${ruki[id] ?? ruki.svobodnyy}
  <line x1="40" y1="56" x2="31" y2="78" stroke="#222" stroke-width="3.4" stroke-linecap="round"/>
  <line x1="40" y1="56" x2="49" y2="78" stroke="#222" stroke-width="3.4" stroke-linecap="round"/>
</svg>`;
}

/** Проверка ответа в тренажёре по индексу варианта. */
export function proveritOtvet(vopros, indeks) {
  return Number(indeks) === vopros.i;
}
