// Простые векторные рисунки (100×100) для рабочих листов по английскому языку 2–4 классов.
// Все части описаны через d (SVG path) с fill / stroke / lw, без ellipse – совместимы с экраном и list-pdf.js.

const circ = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`;
const rect = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
const line = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;

const K = '#222222';
const RED = '#e0354a';
const YEL = '#ffd34d';
const BLU = '#4a86cf';
const SKY = '#cfe6ff';
const GRN = '#5aa845';
const LGR = '#c8ecc0';
const ORG = '#f0932b';
const PNK = '#f28bb2';
const BRN = '#a66b38';
const LBR = '#d9b38c';
const GRY = '#9aa4b2';
const LGY = '#e6eaf0';
const PUR = '#8b6fc7';
const WHT = '#ffffff';
const CRM = '#fff3d6';

const p = (d, fill = 'none', stroke = K, lw = 2.4) => ({ d, fill, stroke, lw });

export const RISUNKI = {
  // --- Животные ---
  cat: [
    p('M24 38L20 14L40 28H60L80 14L76 38C82 46 82 62 74 72C66 80 34 80 26 72C18 62 18 46 24 38Z', ORG),
    p('M26 32L24 21L35 29Z', PNK, K, 1.4),
    p('M74 32L76 21L65 29Z', PNK, K, 1.4),
    p(circ(38, 49, 4), K, K, 1),
    p(circ(62, 49, 4), K, K, 1),
    p('M46 57H54L50 62Z', PNK, K, 1.2),
    p('M50 62C47 67 42 67 40 64M50 62C53 67 58 67 60 64', 'none', K, 2),
    p('M14 54L30 56M14 62L30 60M86 54L70 56M86 62L70 60', 'none', K, 1.8),
  ],
  dog: [
    p('M14 40C10 54 14 70 24 68C28 66 28 50 26 38Z', BRN),
    p('M86 40C90 54 86 70 76 68C72 66 72 50 74 38Z', BRN),
    p('M28 32C28 20 72 20 72 32C76 48 74 78 50 80C26 78 24 48 28 32Z', LBR),
    p(circ(39, 46, 4), K, K, 1),
    p(circ(61, 46, 4), K, K, 1),
    p('M43 58C43 53 57 53 57 58C57 63 50 66 50 66C50 66 43 63 43 58Z', K, K, 1.2),
    p('M50 66V72M44 72C47 75 53 75 56 72', 'none', K, 2),
  ],
  fish: [
    p('M74 50L92 30V70Z', ORG),
    p('M10 50C24 24 62 24 76 50C62 76 24 76 10 50Z', BLU),
    p('M42 30L54 18L56 32', ORG),
    p(circ(26, 45, 4), WHT, K, 1.8),
    p(circ(25, 45, 2), K, K, 0.8),
    p('M42 42C48 48 48 54 42 58M54 44C59 48 59 54 54 58', 'none', SKY, 2),
  ],
  bird: [
    p('M12 52L26 46L26 56Z', YEL),
    p('M26 46C34 28 60 28 68 48L88 42L80 56L88 64L64 62C58 76 34 78 26 62Z', SKY),
    p('M44 48C54 46 64 52 60 62C50 64 42 58 44 48Z', BLU),
    p(circ(36, 43, 3.2), K, K, 1),
    p('M44 74V84M56 74V84M40 84H48M52 84H60', 'none', ORG, 2.2),
  ],
  frog: [
    p(circ(34, 30, 10), GRN),
    p(circ(66, 30, 10), GRN),
    p('M16 58C16 36 84 36 84 58C84 78 68 82 50 82C32 82 16 78 16 58Z', GRN),
    p(circ(34, 30, 4.5), WHT, K, 1.6),
    p(circ(66, 30, 4.5), WHT, K, 1.6),
    p(circ(34, 30, 2.2), K, K, 0.8),
    p(circ(66, 30, 2.2), K, K, 0.8),
    p('M30 62C42 74 58 74 70 62', 'none', K, 2.4),
  ],
  duck: [
    p('M34 52C46 60 62 44 78 52L92 40C94 66 80 82 56 82C36 82 24 70 26 56Z', YEL),
    p(circ(32, 36, 18), YEL),
    p('M16 34L2 42C6 48 14 48 20 45Z', ORG),
    p(circ(30, 31, 3), K, K, 0.8),
    p('M46 62C58 56 72 60 78 66C66 76 52 74 46 62Z', 'none', K, 2),
    p('M46 82V90H38M66 82V90H58', 'none', ORG, 3),
  ],
  bee: [
    p('M34 36C24 14 48 12 48 34Z', SKY, K, 1.8),
    p('M52 34C54 12 78 14 66 36Z', SKY, K, 1.8),
    p('M18 54C18 36 82 36 82 54C82 72 18 72 18 54Z', YEL),
    p('M38 39V69M52 38V70M66 40V68', 'none', K, 4.2),
    p('M82 54L92 50L82 58Z', K, K, 1.2),
    p(circ(28, 50, 3), K, K, 0.8),
    p('M22 40L14 28M28 38L24 26', 'none', K, 1.8),
  ],
  rabbit: [
    p('M34 42C24 10 38 8 42 40Z', WHT),
    p('M58 40C62 8 76 10 66 42Z', WHT),
    p('M36 36C31 18 38 18 40 36Z', PNK, PNK, 0.5),
    p('M60 36C62 18 69 18 64 36Z', PNK, PNK, 0.5),
    p(circ(50, 62, 24), WHT),
    p(circ(40, 58, 3.2), K, K, 0.8),
    p(circ(60, 58, 3.2), K, K, 0.8),
    p('M46 66H54L50 71Z', PNK, K, 1.2),
    p('M50 71C47 76 42 75 41 72M50 71C53 76 58 75 59 72', 'none', K, 1.8),
  ],
  bear: [
    p(circ(28, 28, 12), BRN),
    p(circ(72, 28, 12), BRN),
    p(circ(28, 28, 6), LBR, K, 1.4),
    p(circ(72, 28, 6), LBR, K, 1.4),
    p(circ(50, 54, 29), BRN),
    p(circ(50, 64, 13), LBR, K, 1.8),
    p(circ(39, 48, 3.2), K, K, 0.8),
    p(circ(61, 48, 3.2), K, K, 0.8),
    p('M45 60H55L50 66Z', K, K, 1),
    p('M50 66V71M45 71C48 73 52 73 55 71', 'none', K, 1.8),
  ],
  mouse: [
    p(circ(30, 32, 13), GRY),
    p(circ(70, 32, 13), GRY),
    p(circ(30, 32, 7), PNK, K, 1.2),
    p(circ(70, 32, 7), PNK, K, 1.2),
    p('M26 52C26 36 74 36 74 52C74 70 58 80 50 82C42 80 26 70 26 52Z', LGY),
    p(circ(40, 52, 3), K, K, 0.8),
    p(circ(60, 52, 3), K, K, 0.8),
    p(circ(50, 76, 4.5), PNK, K, 1.2),
    p('M18 70L38 74M18 78L38 76M82 70L62 74M82 78L62 76', 'none', K, 1.5),
  ],
  pig: [
    p('M24 38L18 18L38 26Z', PNK),
    p('M76 38L82 18L62 26Z', PNK),
    p(circ(50, 54, 29), PNK),
    p(circ(39, 46, 3.2), K, K, 0.8),
    p(circ(61, 46, 3.2), K, K, 0.8),
    p('M35 61C35 53 65 53 65 61C65 71 35 71 35 61Z', '#f9b3cf', K, 1.8),
    p(circ(44, 62, 2.4), K, K, 0.8),
    p(circ(56, 62, 2.4), K, K, 0.8),
  ],
  snake: [
    p('M22 76C14 62 26 50 50 50C72 50 82 38 74 26C66 16 42 18 32 30', 'none', GRN, 12),
    p('M22 76C14 62 26 50 50 50C72 50 82 38 74 26C66 16 42 18 32 30', 'none', K, 2.2),
    p(circ(30, 30, 10), GRN),
    p(circ(26, 28, 2.6), K, K, 0.8),
    p('M20 34L10 38M14 36L10 32', 'none', RED, 2),
  ],

  // --- Еда и фрукты ---
  apple: [
    p('M50 28C40 16 20 22 18 46C16 70 36 86 50 82C64 86 84 70 82 46C80 22 60 16 50 28Z', RED),
    p('M50 28C50 18 54 12 60 10', 'none', BRN, 3.2),
    p('M54 20C64 12 76 14 74 24C64 28 56 26 54 20Z', GRN),
  ],
  banana: [
    p('M20 72C42 86 78 68 82 26C76 20 70 22 68 28C62 56 42 68 24 62C18 60 14 68 20 72Z', YEL),
    p('M78 26L84 18', 'none', BRN, 3.2),
  ],
  orange: [
    p(circ(50, 54, 32), ORG),
    p('M50 22C54 12 66 10 74 14C66 22 56 24 50 22Z', GRN),
    p('M34 42C36 36 42 32 46 32', 'none', WHT, 2.2),
  ],
  pear: [
    p('M50 22C42 22 40 34 36 44C26 54 24 72 34 80C44 88 56 88 66 80C76 72 74 54 64 44C60 34 58 22 50 22Z', '#b8d94b'),
    p('M50 22C50 14 54 10 58 10', 'none', BRN, 3),
    p('M54 16C62 12 70 14 68 22C60 24 54 22 54 16Z', GRN),
  ],
  cake: [
    p(rect(18, 52, 64, 30), LBR),
    p('M18 52C26 60 34 44 42 52C50 60 58 44 66 52C74 60 82 48 82 52V42H18Z', PNK),
    p(rect(47, 22, 6, 20), WHT),
    p('M50 10C45 16 47 22 50 22C53 22 55 16 50 10Z', ORG),
    p(line(12, 82, 88, 82), 'none', K, 3),
  ],
  egg: [
    p('M50 14C32 14 22 44 22 60C22 76 34 86 50 86C66 86 78 76 78 60C78 44 68 14 50 14Z', CRM),
    p('M36 40C38 30 42 24 46 22', 'none', WHT, 2.4),
  ],
  milk: [
    p('M28 32H72V86H28Z', SKY),
    p('M28 32L38 14H62L72 32Z', WHT),
    p(rect(28, 48, 44, 22), WHT),
    p(line(38, 14, 62, 14), 'none', K, 2.4),
  ],
  bread: [
    p('M18 46C18 28 82 28 82 46V78H18Z', LBR),
    p('M26 42L34 36M44 40L52 34M62 42L70 36', 'none', BRN, 2.4),
  ],
  cheese: [
    p('M14 72L52 24L86 44V72Z', YEL),
    p(circ(44, 58, 6), ORG, K, 1.5),
    p(circ(66, 56, 4.5), ORG, K, 1.5),
    p(circ(54, 42, 3.5), ORG, K, 1.5),
  ],
  pizza: [
    p('M50 16L14 78C34 88 66 88 86 78Z', YEL),
    p('M18 70C36 80 64 80 82 70', 'none', BRN, 8),
    p(circ(50, 44, 6), RED, K, 1.5),
    p(circ(36, 62, 6), RED, K, 1.5),
    p(circ(64, 62, 6), RED, K, 1.5),
  ],
  carrot: [
    p('M50 26C38 26 30 34 32 42L50 88L68 42C70 34 62 26 50 26Z', ORG),
    p('M50 26L38 12M50 26V10M50 26L62 12', 'none', GRN, 4),
    p('M40 46H52M46 58H58M44 70H54', 'none', K, 1.8),
  ],
  icecream: [
    p('M32 50L50 88L68 50Z', LBR),
    p('M40 50L54 78M60 50L46 78', 'none', BRN, 1.6),
    p(circ(50, 42, 20), PNK),
    p(circ(50, 26, 12), CRM),
  ],

  // --- Школа и предметы ---
  book: [
    p('M16 20H46C50 20 50 26 50 26V80C50 80 46 76 16 76Z', BLU),
    p('M84 20H54C50 20 50 26 50 26V80C50 80 54 76 84 76Z', WHT),
    p('M58 34H76M58 46H76M58 58H72', 'none', K, 2),
  ],
  pen: [
    p('M20 72L68 24L78 34L30 82L14 86Z', BLU),
    p('M62 30L72 40', 'none', WHT, 2.2),
    p('M14 86L22 76L26 80Z', K, K, 1),
  ],
  pencil: [
    p('M22 68L68 22L80 34L34 80L16 84Z', YEL),
    p('M62 28L74 40', 'none', PNK, 6),
    p('M16 84L24 72L28 76Z', CRM, K, 1.6),
    p('M16 84L20 78L22 80Z', K, K, 1),
  ],
  ruler: [
    p(rect(10, 38, 80, 24), YEL),
    p('M22 38V50M34 38V46M46 38V50M58 38V46M70 38V50M82 38V46', 'none', K, 2),
  ],
  bag: [
    p('M36 28C36 16 64 16 64 28', 'none', K, 3.2),
    p('M20 28H80C84 28 86 32 86 36V80C86 84 82 86 78 86H22C18 86 14 84 14 80V36C14 32 18 28 20 28Z', RED),
    p(rect(28, 52, 44, 24), YEL),
    p(rect(46, 46, 8, 12), K),
  ],
  cup: [
    p('M70 38C86 38 86 64 70 64', 'none', K, 4),
    p('M24 32H70V68C70 78 60 82 47 82C34 82 24 78 24 68Z', SKY),
    p('M20 82H74', 'none', K, 3),
  ],
  mug: [
    p('M68 38C84 38 84 68 68 68', 'none', K, 4.4),
    p(rect(24, 30, 44, 52), ORG),
    p('M36 22C34 16 38 14 36 10M50 22C48 16 52 14 50 10', 'none', GRY, 2),
  ],
  clock: [
    p(circ(50, 50, 34), WHT, K, 3),
    p(circ(50, 50, 29), CRM, K, 1),
    p('M50 24V28M50 72V76M24 50H28M72 50H76', 'none', K, 2.4),
    p('M50 50V32M50 50L64 56', 'none', K, 3.2),
    p(circ(50, 50, 3), RED, K, 1),
  ],
  key: [
    p(circ(32, 50, 16), YEL),
    p(circ(32, 50, 7), WHT),
    p('M48 46H86V54H78V64H70V54H62V62H56V54H48Z', YEL),
  ],
  bell: [
    p('M50 16C34 16 26 32 26 52L18 70H82L74 52C74 32 66 16 50 16Z', YEL),
    p(circ(50, 74, 8), ORG),
    p(line(44, 14, 56, 14), 'none', K, 3),
  ],
  box: [
    p('M18 36L50 20L82 36L50 52Z', CRM),
    p('M18 36L50 52V84L18 68Z', LBR),
    p('M82 36L50 52V84L82 68Z', BRN),
  ],
  letter: [
    p(rect(14, 28, 72, 48), WHT),
    p('M14 28L50 56L86 28', 'none', K, 2.4),
    p('M14 76L38 52M86 76L62 52', 'none', GRY, 1.8),
  ],

  // --- Игрушки и транспорт ---
  ball: [
    p(circ(50, 50, 34), WHT),
    p('M50 16C34 32 34 68 50 84', 'none', RED, 2.8),
    p('M50 16C66 32 66 68 50 84', 'none', BLU, 2.8),
    p('M16 50H84', 'none', GRN, 2.8),
  ],
  kite: [
    p('M50 10L80 42L50 74L20 42Z', YEL),
    p('M50 10L80 42H50Z', RED),
    p('M50 42H20L50 74Z', BLU),
    p('M50 74C44 82 58 84 52 94', 'none', K, 2.2),
  ],
  doll: [
    p(circ(50, 28, 13), CRM),
    p('M36 24C38 14 62 14 64 24', 'none', BRN, 5),
    p(circ(45, 28, 2.2), K, K, 0.8),
    p(circ(55, 28, 2.2), K, K, 0.8),
    p('M50 41L26 76H74Z', PNK),
    p('M40 52L22 58M60 52L78 58M42 76V88M58 76V88', 'none', K, 2.6),
  ],
  car: [
    p('M14 58L24 38H68L82 58V72H14Z', RED),
    p('M28 42H48V56H22Z', SKY),
    p('M52 42H66L74 56H52Z', SKY),
    p(circ(30, 72, 10), GRY),
    p(circ(70, 72, 10), GRY),
    p(circ(30, 72, 4), K),
    p(circ(70, 72, 4), K),
  ],
  bus: [
    p(rect(10, 26, 80, 46), YEL),
    p(rect(16, 34, 16, 18), SKY),
    p(rect(36, 34, 16, 18), SKY),
    p(rect(56, 34, 16, 18), SKY),
    p(rect(76, 34, 10, 32), SKY),
    p(circ(26, 74, 10), GRY),
    p(circ(70, 74, 10), GRY),
  ],
  bike: [
    p(circ(24, 68, 16), 'none', K, 3.2),
    p(circ(76, 68, 16), 'none', K, 3.2),
    p('M24 68L42 40H64L76 68M42 40L52 68H24M64 40L60 28H72', 'none', RED, 3),
    p('M34 38H48', 'none', K, 4),
  ],
  boat: [
    p('M12 60H88L74 80H26Z', BRN),
    p('M48 60V16', 'none', K, 3),
    p('M50 18L80 54H50Z', WHT),
    p('M46 28L24 54H46Z', SKY),
  ],
  plane: [
    p('M14 52L46 46L66 20L76 24L60 46L86 44L90 52L60 58L74 80L64 82L46 58L18 62Z', SKY),
    p('M14 52L22 36H30L26 52', BLU),
  ],
  train: [
    p(rect(16, 34, 68, 36), GRN),
    p(rect(54, 18, 26, 18), RED),
    p(rect(24, 22, 10, 14), GRY),
    p(circ(28, 74, 9), GRY),
    p(circ(50, 74, 9), GRY),
    p(circ(72, 74, 9), GRY),
    p(rect(60, 22, 14, 10), SKY),
  ],
  drum: [
    p(rect(18, 34, 64, 42), RED),
    p('M18 34C18 24 82 24 82 34C82 44 18 44 18 34Z', CRM),
    p('M18 76C18 84 82 84 82 76', 'none', K, 2.4),
    p('M26 42L42 76L58 42L74 76', 'none', YEL, 2.4),
  ],

  // --- Природа и погода ---
  sun: [
    p(circ(50, 50, 20), YEL),
    p('M50 10V22M50 78V90M10 50H22M78 50H90M22 22L30 30M70 70L78 78M78 22L70 30M30 70L22 78', 'none', ORG, 4),
  ],
  moon: [
    p('M62 18C38 18 22 36 22 56C22 74 36 86 56 86C68 86 78 80 82 70C64 74 44 62 44 44C44 32 52 22 62 18Z', YEL),
  ],
  star: [
    p('M50 12L60 38H88L65 54L74 82L50 66L26 82L35 54L12 38H40Z', YEL),
  ],
  cloud: [
    p('M26 68H74C86 68 88 48 74 44C72 28 50 22 40 36C24 34 14 48 26 68Z', SKY),
  ],
  rain: [
    p('M26 52H74C86 52 88 34 74 30C72 14 50 8 40 22C24 20 14 34 26 52Z', LGY),
    p('M32 62L26 78M50 62L44 78M68 62L62 78', 'none', BLU, 3.6),
  ],
  snow: [
    p('M50 12V88M12 50H88M24 24L76 76M76 24L24 76', 'none', BLU, 3.2),
    p('M42 22L50 30L58 22M42 78L50 70L58 78M22 42L30 50L22 58M78 42L70 50L78 58', 'none', BLU, 2.2),
  ],
  tree: [
    p(rect(42, 54, 16, 32), BRN),
    p(circ(50, 38, 24), GRN),
    p(circ(32, 48, 16), GRN),
    p(circ(68, 48, 16), GRN),
  ],
  flower: [
    p('M50 56V88', 'none', GRN, 4),
    p('M50 72C36 68 34 60 50 62Z', GRN),
    p(circ(50, 26, 12), PNK),
    p(circ(30, 40, 12), PNK),
    p(circ(70, 40, 12), PNK),
    p(circ(38, 56, 12), PNK),
    p(circ(62, 56, 12), PNK),
    p(circ(50, 42, 10), YEL),
  ],
  leaf: [
    p('M20 80C20 34 52 16 82 18C84 48 66 80 20 80Z', GRN),
    p('M20 80L72 28M44 56H62M40 44V60', 'none', LGR, 2.2),
  ],
  house: [
    p('M14 48L50 18L86 48Z', RED),
    p(rect(22, 48, 56, 38), CRM),
    p(rect(42, 62, 16, 24), BRN),
    p(rect(28, 56, 10, 10), SKY),
    p(rect(62, 56, 10, 10), SKY),
  ],

  // --- Одежда и тело ---
  hat: [
    p('M12 68H88C84 60 72 56 50 56C28 56 16 60 12 68Z', PUR),
    p('M28 58C28 24 72 24 72 58Z', PUR),
    p(rect(28, 50, 44, 8), YEL),
  ],
  cap: [
    p('M18 58C18 30 74 30 74 58Z', BLU),
    p('M18 58H88C84 66 66 68 54 64Z', RED),
    p(circ(46, 30, 4), RED),
  ],
  sock: [
    p('M34 16H60V56C60 66 78 64 78 76C78 86 62 88 46 82C34 78 34 66 34 56Z', RED),
    p(rect(34, 24, 26, 8), WHT),
  ],
  shoe: [
    p('M12 48C18 44 24 52 34 52C42 52 44 46 48 46L66 58C82 60 90 66 90 74H12Z', BRN),
    p('M12 74H90V80C90 83 88 84 86 84H16C13 84 12 82 12 80Z', LBR),
    p('M46 54L54 50M52 58L60 54M58 62L66 58', 'none', K, 2.2),
  ],
  shirt: [
    p('M32 22L12 38L24 52L32 44V82H68V44L76 52L88 38L68 22H58C54 32 46 32 42 22Z', SKY),
  ],
  dress: [
    p('M36 20H64L60 44L82 84H18L40 44Z', PNK),
    p(rect(38, 42, 24, 6), RED),
  ],
  scarf: [
    p('M24 24C30 8 70 8 76 24C78 36 66 44 50 44C34 44 22 36 24 24Z', RED),
    p('M38 24C40 18 60 18 62 24C60 30 40 30 38 24Z', WHT),
    p('M38 41L26 80L46 84L54 44Z', RED),
    p('M52 43L60 74L78 68L64 40Z', RED),
    p('M27 82L25 92M33 83L31 93M39 84L38 94M45 85L45 94M62 75L65 84M68 73L71 82M74 71L78 80', 'none', K, 2.4),
    p('M31 66L49 70M56 60L73 55', 'none', YEL, 4),
  ],
  hand: [
    p('M30 82V50C30 42 36 42 36 50V30C36 22 44 22 44 30V24C44 16 52 16 52 24V28C52 20 60 20 60 28V50C66 42 74 46 70 56L62 78C58 84 40 86 30 82Z', CRM),
  ],
  eye: [
    p('M10 50C24 24 76 24 90 50C76 76 24 76 10 50Z', WHT),
    p(circ(50, 50, 16), BLU),
    p(circ(50, 50, 7), K),
    p(circ(44, 44, 3), WHT, WHT, 0.5),
  ],
  heart: [
    p('M50 82C22 60 12 44 14 30C16 18 34 14 50 30C66 14 84 18 86 30C88 44 78 60 50 82Z', RED),
  ],

  // --- Дом и другое ---
  lamp: [
    p('M26 48L36 18H64L74 48Z', YEL),
    p(line(50, 48, 50, 78), 'none', K, 4),
    p('M30 82H70L64 76H36Z', GRY),
  ],
  chair: [
    p(rect(28, 16, 44, 34), LBR),
    p(rect(24, 50, 52, 10), BRN),
    p('M28 60V86M72 60V86', 'none', K, 4),
  ],
  bed: [
    p('M12 36V82M88 50V82M12 66H88', 'none', BRN, 5),
    p(rect(16, 48, 22, 14), WHT),
    p(rect(38, 50, 48, 16), BLU),
  ],
  flag: [
    p('M22 14V88', 'none', K, 4),
    p('M24 18H82L70 36L82 54H24Z', RED),
  ],
};

/** Преобразует рисунок в части для list-pdf.js / vSvg (позиция x, y и размер s мм). */
export function risChasti(key, x, y, s, kontur = false) {
  const parts = RISUNKI[key];
  if (!parts) return [];
  const k = s / 100;
  return parts.map((q) => ({
    d: q.d,
    m: [x, y, k],
    // контур для раскраски: заливки белые, цветные линии – чёрные
    fill: kontur && q.fill && q.fill !== 'none' && q.fill !== K ? WHT : q.fill,
    stroke: kontur && q.stroke ? K : q.stroke,
    lw: (q.lw ?? 2) * k,
  }));
}

/** Преобразует рисунок в HTML SVG для экрана (без ellipse). */
export function risSvg(key, size = 56, alt = '', kontur = false) {
  const parts = RISUNKI[key];
  if (!parts) return '';
  const inner = risChasti(key, 0, 0, 100, kontur).map((q) =>
    `<path d="${q.d}" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${q.lw}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`
  ).join('');
  return `<svg class="engr-ris" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${alt}">${inner}</svg>`;
}

export const RISUNKI_KEYS = Object.keys(RISUNKI);
