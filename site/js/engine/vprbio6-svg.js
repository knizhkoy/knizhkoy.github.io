// Рисунки ВПР по биологии, 6 класс: без ellipse, чтобы печатались на листах
const R = '#b30062';

const holst = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;
const liniya = (x1, y1, x2, y2, sw = 1.6, c = '#222', dop = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"${dop}/>`;
const put = (d, fill = 'none', sw = 1.8, c = '#222') => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
const krug = (cx, cy, r, fill = '#fff', sw = 1.5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#222" stroke-width="${sw}"/>`;
const tekst = (x, y, s, size = 11.5, anchor = 'middle', c = '#222') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${c}">${s}</text>`;
const nomer = (x, y, n) => `<text x="${x}" y="${y}" font-size="13" font-weight="700" text-anchor="middle" fill="${R}">${n}</text>`;
const vynoska = (x1, y1, x2, y2) => liniya(x1, y1, x2, y2, 1.1, R);
// стрелка: линия и треугольный наконечник в точке (x2, y2)
const strelka = (x1, y1, x2, y2, c = '#222') => {
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const bx = x2 - ux * 8;
  const by = y2 - uy * 8;
  const p = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  return liniya(x1, y1, bx.toFixed(1), by.toFixed(1), 1.8, c)
    + `<polygon points="${p(x2, y2)} ${p(bx - uy * 4.5, by + ux * 4.5)} ${p(bx + uy * 4.5, by - ux * 4.5)}" fill="${c}"/>`;
};

function process(mode) {
  if (mode === 'respiration') {
    return holst(240, 120, 'Схема газообмена живой клетки',
      `<rect x="68" y="36" width="104" height="48" rx="16" fill="#eee" stroke="#222" stroke-width="2"/>`
      + tekst(120, 57, 'Живая клетка', 12) + tekst(120, 73, 'днём и ночью', 11)
      + strelka(14, 60, 66, 60) + tekst(38, 52, 'O₂', 12)
      + strelka(174, 60, 228, 60) + tekst(201, 52, 'CO₂', 12)
      + tekst(120, 106, 'освобождается энергия', 12));
  }
  if (mode === 'transpiration') {
    return holst(240, 130, 'Схема: вода уходит из листа в воздух',
      put('M40 80 Q100 42 200 80 Q100 118 40 80 Z', '#eee', 2)
      + liniya(14, 80, 190, 80, 1.6)
      + tekst(120, 93, 'лист')
      + strelka(95, 62, 85, 24) + strelka(125, 60, 125, 20) + strelka(155, 64, 167, 26)
      + tekst(208, 30, 'пар', 12)
      + strelka(14, 108, 40, 85) + tekst(34, 122, 'вода', 12));
  }
  if (mode === 'pollination') {
    const cvetok = (cx) => liniya(cx, 92, cx, 106, 2)
      + put(`M${cx} 92 Q${cx - 46} 84 ${cx - 34} 50 Q${cx - 14} 62 ${cx} 92 Z`, '#fff', 1.6)
      + put(`M${cx} 92 Q${cx + 46} 84 ${cx + 34} 50 Q${cx + 14} 62 ${cx} 92 Z`, '#fff', 1.6)
      + krug(cx, 85, 7, '#eee') + liniya(cx, 78, cx, 54, 2) + krug(cx, 52, 3.5, '#eee')
      + liniya(cx - 5, 82, cx - 16, 56, 1.4) + krug(cx - 17, 54, 3.5, '#222')
      + liniya(cx + 5, 82, cx + 16, 56, 1.4) + krug(cx + 17, 54, 3.5, '#222');
    // пчела над серединой пути: крылья, брюшко с полосками, голова
    const pchela = put('M116 17 Q104 2 118 5 Q123 9 121 17 Z', '#fff', 1.2)
      + put('M124 17 Q128 2 138 7 Q138 14 126 18 Z', '#fff', 1.2)
      + put('M108 24 Q112 15 122 15 Q133 16 134 24 Q132 32 122 33 Q111 32 108 24 Z', '#fff', 1.6)
      + liniya(117, 16, 117, 32, 2.4) + liniya(125, 16, 125, 32, 2.4)
      + krug(139, 23, 5.5, '#222', 1);
    return holst(240, 120, 'Схема: пчела переносит пыльцу с цветка на цветок',
      cvetok(55) + cvetok(185) + pchela
      + `<path d="M72 46 Q84 26 103 24" fill="none" stroke="${R}" stroke-width="1.6" stroke-dasharray="4 3"/>`
      + `<path d="M147 26 Q172 30 182 39" fill="none" stroke="${R}" stroke-width="1.6" stroke-dasharray="4 3"/>`
      + `<polygon points="185,47 177,41 185,36" fill="${R}"/>`
      + tekst(55, 117, 'цветок 1', 11) + tekst(185, 117, 'цветок 2', 11));
  }
  if (mode === 'mineral') {
    return holst(240, 130, 'Схема: поступление веществ из почвы в растение',
      liniya(14, 52, 226, 52, 1.8)
      + tekst(36, 68, 'почва', 12)
      + liniya(120, 14, 120, 108, 3)
      + put('M120 30 Q146 14 160 26 Q142 40 120 30 Z', '#eee', 1.4)
      + put('M120 40 Q94 24 80 36 Q98 50 120 40 Z', '#eee', 1.4)
      + liniya(120, 70, 86, 100, 2) + liniya(120, 80, 154, 110, 2)
      + [[92, 95, 84, 93], [100, 88, 94, 82], [92, 95, 90, 104], [146, 103, 154, 100], [140, 98, 140, 108]].map((a) => liniya(...a, 1)).join('')
      + strelka(52, 102, 82, 101, R) + strelka(196, 106, 160, 110, R)
      + tekst(196, 95, 'вода и соли', 11)
      + strelka(108, 92, 108, 58, R));
  }
  return holst(240, 120, 'Схема газообмена листа на свету',
    `<rect x="85" y="42" width="76" height="44" rx="22" fill="#eee" stroke="#222" stroke-width="2"/>`
    + liniya(85, 64, 161, 64, 1.2)
    + tekst(123, 59, 'Лист', 13) + tekst(123, 78, 'крахмал', 11.5)
    + strelka(123, 14, 123, 41, R) + tekst(123, 11, 'свет', 12)
    + strelka(28, 64, 83, 64) + tekst(52, 56, 'CO₂', 12)
    + strelka(164, 64, 218, 64) + tekst(190, 56, 'O₂', 12)
    + strelka(123, 112, 123, 87) + tekst(148, 107, 'вода', 12));
}

// цветок: 1 – рыльце пестика, 2 – тычинка, 3 – лепесток, 4 – чашелистик
function flower() {
  return holst(240, 140, 'Строение цветка',
    liniya(120, 116, 120, 136, 3)
    + put('M108 108 Q40 92 52 40 Q96 48 114 100 Z', '#fff')
    + put('M132 108 Q200 92 188 40 Q144 48 126 100 Z', '#fff')
    + put('M112 114 Q80 108 62 122 Q92 134 118 118 Z', '#eee', 1.5)
    + put('M128 114 Q160 108 178 122 Q148 134 122 118 Z', '#eee', 1.5)
    // пестик: завязь, столбик, рыльце
    + put('M120 76 Q138 88 134 104 Q130 116 120 116 Q110 116 106 104 Q102 88 120 76 Z', '#eee', 2)
    + put('M117 78 L117 38 L123 38 L123 78', '#fff', 1.5)
    + put('M110 36 Q108 26 115 30 Q120 22 125 30 Q132 26 130 36 Q120 42 110 36 Z', '#bbb', 1.6)
    // тычинки: нить и пыльник
    + put('M110 112 Q88 80 88 48', 'none', 1.6) + put('M130 112 Q152 80 152 48', 'none', 1.6)
    + put('M82 48 Q80 34 88 34 Q96 34 94 48 Q88 53 82 48 Z', '#bbb', 1.5) + liniya(88, 36, 88, 49, 1)
    + put('M146 48 Q144 34 152 34 Q160 34 158 48 Q152 53 146 48 Z', '#bbb', 1.5) + liniya(152, 36, 152, 49, 1)
    + vynoska(120, 29, 120, 16) + nomer(120, 13, 1)
    + vynoska(84, 37, 50, 20) + nomer(42, 20, 2)
    + vynoska(178, 58, 204, 52) + nomer(214, 56, 3)
    + vynoska(164, 123, 204, 116) + nomer(214, 119, 4));
}

// пестик в разрезе: 1 – завязь, 2 – семязачатки
function pistil() {
  return holst(240, 140, 'Пестик в продольном разрезе',
    put('M116 62 L116 24 L124 24 L124 62', '#fff', 1.8)
    + put('M104 24 Q100 10 111 15 Q120 4 129 15 Q140 10 136 24 Q120 30 104 24 Z', '#bbb', 1.6)
    + put('M116 60 Q84 72 82 100 Q84 128 120 130 Q156 128 158 100 Q156 72 124 60 Z', '#eee', 2.4)
    + put('M119 70 Q96 78 94 100 Q96 118 120 119 Q144 118 146 100 Q144 78 121 70 Z', '#fff', 1.4)
    + [[108, 92], [132, 92], [120, 106]].map(([x, y]) => put(`M${x} ${y - 9} Q${x + 8} ${y - 5} ${x + 7} ${y + 2} Q${x} ${y + 10} ${x - 7} ${y + 2} Q${x - 8} ${y - 5} ${x} ${y - 9} Z`, '#bbb', 1.5)).join('')
    + vynoska(85, 112, 48, 112) + nomer(38, 117, 1)
    + vynoska(134, 92, 196, 80) + nomer(206, 83, 2));
}

// лист: 1 – листовая пластинка, 2 – черешок
function leaf() {
  return holst(240, 125, 'Строение листа',
    liniya(30, 14, 30, 114, 4)
    + put('M31 84 Q55 66 84 64', 'none', 3.5)
    + put('M84 64 Q128 6 206 60 Q128 118 84 64 Z', '#eee', 2)
    + liniya(84, 64, 200, 60, 1.8)
    + [[110, 63, 132, 42], [110, 63, 132, 85], [140, 62, 162, 44], [140, 62, 162, 82], [170, 61, 186, 50], [170, 61, 186, 73]].map((a) => liniya(...a, 1.1)).join('')
    + vynoska(150, 45, 168, 16) + nomer(174, 13, 1)
    + vynoska(56, 71, 62, 100) + nomer(64, 114, 2));
}

// кончик корня: 1 – корневой чехлик, 2 – зона деления
function root() {
  const voloski = [22, 28, 34, 40, 46].map((y, i) => liniya(92, y, 66 - (i % 2) * 6, y - 4, 1.1) + liniya(128, y + 2, 154 + (i % 2) * 6, y - 2, 1.1)).join('');
  return holst(220, 140, 'Кончик корня в продольном разрезе',
    put('M92 8 L128 8 L127 96 Q126 108 122 114 L98 114 Q94 108 93 96 Z', '#fff', 2)
    + voloski
    + put('M93 100 Q94 134 110 136 Q126 134 127 100 Q124 116 110 116 Q96 116 93 100 Z', '#bbb', 1.8)
    // мелкие клетки зоны деления
    + [[98, 78], [108, 78], [118, 78], [103, 87], [113, 87], [98, 96], [108, 98], [118, 96]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="7" fill="#eee" stroke="#222" stroke-width="0.8"/>`).join('')
    // вытянутые клетки зоны роста
    + [97, 107, 117].map((x) => `<rect x="${x}" y="54" width="7" height="20" fill="#fff" stroke="#222" stroke-width="0.8"/>`).join('')
    + vynoska(118, 128, 164, 128) + nomer(174, 133, 1)
    + vynoska(122, 90, 164, 88) + nomer(174, 93, 2));
}

// поперечный срез ствола: 1 – кора, 2 – древесина
function stem() {
  return holst(220, 130, 'Поперечный срез ствола дерева',
    krug(110, 65, 56, '#bbb', 2.2)
    + krug(110, 65, 45, '#eee', 1.2)
    + krug(110, 65, 43, '#fff', 1.2) // между двумя окружностями – камбий
    + krug(110, 65, 32, '#fff', 1) + krug(110, 65, 20, '#fff', 1)
    + krug(110, 65, 7, '#eee', 1.4)
    + [20, 75, 135, 200, 260, 320].map((g) => {
      const c = Math.cos((g * Math.PI) / 180);
      const s = Math.sin((g * Math.PI) / 180);
      return liniya((110 + 7 * c).toFixed(1), (65 + 7 * s).toFixed(1), (110 + 43 * c).toFixed(1), (65 + 43 * s).toFixed(1), 0.6);
    }).join('')
    + vynoska(155, 41, 186, 30) + nomer(196, 33, 1)
    + vynoska(135, 79, 186, 94) + nomer(196, 99, 2));
}

// семя фасоли, вскрытое: 1 – семенная кожура, 2 – семядоля
function seed() {
  return holst(220, 130, 'Семя фасоли в разрезе',
    put('M48 66 Q48 14 112 18 Q178 24 172 68 Q166 118 108 112 Q92 110 90 100 Q86 96 78 104 Q48 92 48 66 Z', '#bbb', 2.2)
    + put('M58 66 Q58 26 112 29 Q166 33 162 68 Q156 106 108 102 Q58 98 58 66 Z', '#fff', 1.4)
    // зародышевые корешок и почечка
    + put('M94 70 Q70 74 66 90 Q84 92 98 76 Z', '#eee', 1.5)
    + put('M96 70 Q94 52 108 46 Q112 56 100 70 Q116 58 120 66 Q112 76 96 72 Z', '#eee', 1.5)
    + vynoska(52, 48, 30, 38) + nomer(21, 40, 1)
    + vynoska(140, 68, 188, 68) + nomer(198, 72, 2));
}

// растительная клетка: 1 – ядро, 2 – хлоропласт, 3 – вакуоль, 4 – клеточная стенка
function cell() {
  const hloroplast = (x, y) => put(`M${x - 10} ${y} Q${x} ${y - 9} ${x + 10} ${y} Q${x} ${y + 9} ${x - 10} ${y} Z`, '#bbb', 1.3)
    + liniya(x - 5, y - 1.5, x + 5, y - 1.5, 0.8) + liniya(x - 5, y + 1.5, x + 5, y + 1.5, 0.8);
  return holst(240, 130, 'Растительная клетка',
    `<rect x="46" y="14" width="148" height="102" rx="10" fill="#bbb" stroke="#222" stroke-width="1.8"/>`
    + `<rect x="53" y="21" width="134" height="88" rx="7" fill="#fff" stroke="#222" stroke-width="1.4"/>`
    + put('M108 40 Q140 30 164 44 Q178 66 164 86 Q136 96 108 88 Q96 64 108 40 Z', '#eee', 1.4)
    + krug(78, 50, 14, '#eee', 1.8) + krug(81, 52, 4.5, '#222', 1)
    + hloroplast(76, 90) + hloroplast(110, 99) + hloroplast(148, 31) + hloroplast(172, 98)
    + vynoska(68, 43, 28, 30) + nomer(18, 34, 1)
    + vynoska(68, 92, 28, 102) + nomer(18, 106, 2)
    + vynoska(150, 62, 210, 56) + nomer(220, 60, 3)
    + vynoska(190.5, 82, 210, 88) + nomer(220, 93, 4));
}

// устьице среди клеток кожицы (без подписи щели внутри рисунка)
function stoma() {
  const zerna = [[90, 46], [86, 62], [90, 78], [130, 46], [134, 62], [130, 78]].map(([x, y]) => krug(x, y, 3.5, '#bbb', 0.8)).join('');
  return holst(220, 125, 'Участок кожицы листа под микроскопом',
    `<rect x="24" y="8" width="172" height="108" fill="#fff" stroke="#222" stroke-width="1.5"/>`
    + put('M24 40 Q44 30 62 44 Q70 26 92 8', 'none', 1.2) + put('M62 44 Q52 66 66 88 Q40 96 24 84', 'none', 1.2)
    + put('M66 88 Q78 100 74 116', 'none', 1.2) + put('M128 8 Q146 30 158 42 Q178 28 196 36', 'none', 1.2)
    + put('M158 42 Q170 66 156 86 Q176 98 196 88', 'none', 1.2) + put('M156 86 Q140 100 146 116', 'none', 1.2)
    + put('M110 24 Q78 30 76 62 Q78 94 110 100 Q96 88 101 62 Q96 36 110 24 Z', '#eee', 2)
    + put('M110 24 Q142 30 144 62 Q142 94 110 100 Q124 88 119 62 Q124 36 110 24 Z', '#eee', 2)
    + zerna);
}

export function svgZadaniya(task) {
  if (!task || !task.svgType) return '';
  const d = task.svgData || {};
  switch (task.svgType) {
    case 'process': return process(d.mode || 'photosynthesis');
    case 'flower': return d.mode === 'pistil' ? pistil() : flower();
    case 'leaf': return leaf();
    case 'root': return root();
    case 'stem': return stem();
    case 'seed': return seed();
    case 'cell': return cell();
    case 'stoma': return stoma();
    default: return '';
  }
}
