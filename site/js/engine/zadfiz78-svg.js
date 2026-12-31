// Простые векторные чертежи для задач по физике 7–8 классов.
// Используются только path, circle и text (без ellipse и внешних картинок).

export function svgShkala(minVal, stepMajor, delCount, ed) {
  const x0 = 24;
  const w = 232;
  const yBase = 54;
  const totalTicks = 2 * delCount;
  let marks = '';
  for (let i = 0; i <= totalTicks; i++) {
    const x = x0 + (i / totalTicks) * w;
    const isMajor = i % delCount === 0;
    const h = isMajor ? 18 : 10;
    marks += `<path d="M${x.toFixed(1)} ${yBase - h}V${yBase}" stroke="#222" stroke-width="${isMajor ? 2 : 1.2}"/>`;
    if (isMajor) {
      const val = minVal + (i / delCount) * stepMajor;
      marks += `<text x="${x.toFixed(1)}" y="${yBase - 24}" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${val}</text>`;
    }
  }
  return `<svg viewBox="0 0 280 82" class="zfsk-svg" role="img" aria-label="Шкала прибора">` +
    `<path d="M12 16H268V70H12Z" fill="#fffdf3" stroke="#222" stroke-width="1.6"/>` +
    `<path d="M${x0} ${yBase}H${x0 + w}" stroke="#222" stroke-width="2"/>` +
    marks +
    `<text x="256" y="65" font-size="11" text-anchor="end" fill="#555">${ed}</text></svg>`;
}

/** dolya – часть длины рычага, приходящаяся на левое плечо. */
export function svgRychag(labelL1, labelL2, labelF1, labelF2, dolya = 0.5) {
  const x1 = 40;
  const x2 = 260;
  const o = Math.round(x1 + (x2 - x1) * Math.min(0.8, Math.max(0.2, dolya)));
  const sila = (x, c) => `<path d="M${x} 42V86M${x - 6} 78L${x} 88L${x + 6} 78" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
  const podpis = (x, y, t, c) => `<text x="${x}" y="${y}" font-size="12" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  return `<svg viewBox="0 0 300 110" class="zfsk-svg" role="img" aria-label="Схема рычага">` +
    `<path d="M${x1 - 8} 42H${x2 + 8}" stroke="#222" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M${o} 42L${o - 16} 74H${o + 16}Z" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>` +
    `<circle cx="${o}" cy="42" r="4.5" fill="#b30062"/>` +
    sila(x1, '#1b4d8a') + sila(x2, '#b30062') +
    `<path d="M${x1} 24H${x2}M${x1} 19V29M${o} 19V29M${x2} 19V29" fill="none" stroke="#555" stroke-width="1.3"/>` +
    podpis((x1 + o) / 2, 15, labelL1, '#222') + podpis((o + x2) / 2, 15, labelL2, '#222') +
    podpis(x1, 102, labelF1, '#1b4d8a') + podpis(x2, 102, labelF2, '#b30062') +
    `</svg>`;
}

/** Керосин (слева) и вода (справа); высоты над границей раздела относятся как 5 : 4. */
export function svgSosudy(levyy, pravyy) {
  return `<svg viewBox="0 0 280 128" class="zfsk-svg" role="img" aria-label="Сообщающиеся сосуды с двумя жидкостями">` +
    `<path d="M59 30H89V80H59Z" fill="#ffe9a8"/>` +
    `<path d="M59 80H89V95H191V40H221V111H59Z" fill="#cfe3ff"/>` +
    `<path d="M58 16V112H222V16M90 16V94H190V16" fill="none" stroke="#222" stroke-width="2.2"/>` +
    `<path d="M40 80H240" stroke="#555" stroke-width="1.1" stroke-dasharray="5 4"/>` +
    `<path d="M46 30H54M46 80H54M50 30V80M226 40H234M226 80H234M230 40V80" fill="none" stroke="#222" stroke-width="1.2"/>` +
    `<text x="74" y="12" font-size="11" font-weight="700" text-anchor="middle" fill="#1b4d8a">${levyy}</text>` +
    `<text x="206" y="12" font-size="11" font-weight="700" text-anchor="middle" fill="#1b4d8a">${pravyy}</text>` +
    `</svg>`;
}

export function svgCep(tip, r1Label = 'R₁', r2Label = 'R₂') {
  if (tip === 'posled') {
    return `<svg viewBox="0 0 300 96" class="zfsk-svg" role="img" aria-label="Последовательное соединение резисторов">` +
      `<path d="M24 48H72M126 48H174M228 48H276" stroke="#222" stroke-width="2.2"/>` +
      `<path d="M72 34H126V62H72Z" fill="#fff3c9" stroke="#222" stroke-width="2"/>` +
      `<path d="M174 34H228V62H174Z" fill="#fff3c9" stroke="#222" stroke-width="2"/>` +
      `<circle cx="24" cy="48" r="3.5" fill="#222"/>` +
      `<circle cx="276" cy="48" r="3.5" fill="#222"/>` +
      `<text x="99" y="53" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${r1Label}</text>` +
      `<text x="201" y="53" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${r2Label}</text>` +
      `</svg>`;
  }
  if (tip === 'parall') {
    return `<svg viewBox="0 0 300 116" class="zfsk-svg" role="img" aria-label="Параллельное соединение резисторов">` +
      `<path d="M24 58H72M228 58H276M72 28V88M228 28V88M72 28H120M180 28H228M72 88H120M180 88H228" fill="none" stroke="#222" stroke-width="2.2"/>` +
      `<path d="M120 14H180V42H120Z" fill="#fff3c9" stroke="#222" stroke-width="2"/>` +
      `<path d="M120 74H180V102H120Z" fill="#fff3c9" stroke="#222" stroke-width="2"/>` +
      `<circle cx="72" cy="58" r="3.5" fill="#222"/>` +
      `<circle cx="228" cy="58" r="3.5" fill="#222"/>` +
      `<text x="150" y="33" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${r1Label}</text>` +
      `<text x="150" y="93" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${r2Label}</text>` +
      `</svg>`;
  }
  return `<svg viewBox="0 0 280 96" class="zfsk-svg" role="img" aria-label="Участок цепи с резистором">` +
    `<path d="M30 48H105M175 48H250" stroke="#222" stroke-width="2.2"/>` +
    `<path d="M105 32H175V64H105Z" fill="#fff3c9" stroke="#222" stroke-width="2"/>` +
    `<circle cx="30" cy="48" r="3.5" fill="#222"/>` +
    `<circle cx="250" cy="48" r="3.5" fill="#222"/>` +
    `<text x="140" y="53" font-size="14" font-weight="700" text-anchor="middle" fill="#222">${r1Label}</text>` +
    `</svg>`;
}

export function svgLinza(fLabel = 'F') {
  return `<svg viewBox="0 0 280 112" class="zfsk-svg" role="img" aria-label="Собирающая линза">` +
    `<path d="M20 56H260" stroke="#555" stroke-width="1.4" stroke-dasharray="5 4"/>` +
    `<path d="M140 16V96M134 24L140 14L146 24M134 88L140 98L146 88" fill="none" stroke="#1b4d8a" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="80" cy="56" r="3.2" fill="#b30062"/>` +
    `<circle cx="200" cy="56" r="3.2" fill="#b30062"/>` +
    `<circle cx="140" cy="56" r="3" fill="#222"/>` +
    `<text x="80" y="75" font-size="12" font-weight="700" text-anchor="middle" fill="#b30062">${fLabel}</text>` +
    `<text x="200" y="75" font-size="12" font-weight="700" text-anchor="middle" fill="#b30062">${fLabel}</text>` +
    `<text x="150" y="75" font-size="11" fill="#222">O</text>` +
    `</svg>`;
}
