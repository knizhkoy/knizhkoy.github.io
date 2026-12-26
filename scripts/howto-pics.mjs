// «Как собрать» в картинках: каждый сгиб и надрез — отдельной картинкой (стиль «Типографский»).
// Скрипт рисует шаги и вставляет их в страницы между метками <!-- steps:… --> … <!-- /steps:… -->.
// Цвета — классами из css/style.css (hs-*), поэтому картинки следуют оформлению сайта.
// Запуск: node scripts/howto-pics.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const svg = (label, inner) => `<svg viewBox="0 0 240 170" role="img" aria-label="${label}">${inner}</svg>`;
const rect = (cls, x, y, w, h) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
const text = (cls, x, y, t, rot = 0) => `<text class="${cls}" x="${x}" y="${y}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${t}</text>`;

// Лист книжки-малышки: альбомный, 4 × 2 клетки. Левый верхний угол (36, 30), 168 × 119.
const X = [36, 78, 120, 162, 204];
const Y0 = 30;
const YM = 89.5;
const Y1 = 149;
const TOP = [5, 4, 3, 2]; // верхний ряд — вверх ногами
const BOTTOM = [6, 7, 8, 1];

function cells({ rows = [0, 1], cover = true } = {}) {
  let s = '';
  if (cover && rows.includes(1)) s += rect('hs-cover', 162, YM, 42, 59.5);
  for (const r of rows) {
    (r ? BOTTOM : TOP).forEach((n, i) => {
      const cx = X[i] + 21;
      const cy = r ? (YM + Y1) / 2 : (Y0 + YM) / 2;
      s += text('hs-num', cx, cy, n, r ? 0 : 180);
    });
  }
  return s;
}
const sheet = () => rect('hs-paper', 36, Y0, 168, 119);
const grid = () => path('hs-crease', `M78 ${Y0}V${Y1}M120 ${Y0}V${Y1}M162 ${Y0}V${Y1}M36 ${YM}H78M162 ${YM}H204`);
const scissors = (x, y) =>
  `<g class="hs-scissors" transform="translate(${x} ${y})"><circle cx="-9" cy="-5" r="4.5"/><circle cx="-9" cy="5" r="4.5"/><path d="M-5 -3 L12 4 M-5 3 L12 -4"/></g>`;

// Последние движения — в объёме: клетка стоит от точки (x, y) по верхнему краю вдоль (dx, dy), высота 50.
const wall = (cls, x, y, dx, dy, n) =>
  `<polygon class="${cls}" points="${x},${y} ${x + dx},${y + dy} ${x + dx},${y + dy + 50} ${x},${y + 50}"/>` +
  (n ? `<text class="hs-num hs-wall" transform="matrix(${(dx / 42).toFixed(3)} ${(dy / 42).toFixed(3)} 0 0.85 ${x + dx / 2} ${y + dy / 2 + 25})">${n}</text>` : '');

const MINI = [
  {
    svg: svg('Лист с восемью страницами: верхний ряд вверх ногами, посередине — красный пунктир', sheet() + grid() + path('hs-cut', `M78 ${YM}H162`) + cells()),
    text: 'Напечатайте лист с одной стороны. Верхний ряд — вверх ногами: так и нужно.',
  },
  {
    svg: svg('Сгиб пополам: верхний край к нижнему', sheet() + path('hs-fold', `M36 ${YM}H204`) + path('hs-arrow', 'M212 36 C236 52 236 128 212 143')),
    text: 'Сложите пополам: верхний край к нижнему. Прогладьте и разверните.',
  },
  {
    svg: svg('Сгиб пополам: левый край к правому', sheet() + path('hs-crease', `M36 ${YM}H204`) + path('hs-fold', `M120 ${Y0}V${Y1}`) + path('hs-arrow', 'M44 24 C72 2 168 2 196 24')),
    text: 'Сложите левый край к правому. Прогладьте и разверните.',
  },
  {
    svg: svg(
      'Края к середине: получатся четыре столбика',
      sheet() + path('hs-crease', `M36 ${YM}H204M120 ${Y0}V${Y1}`) + path('hs-fold', `M78 ${Y0}V${Y1}M162 ${Y0}V${Y1}`) + path('hs-arrow', 'M42 24 C56 8 96 8 112 22') + path('hs-arrow', 'M198 24 C184 8 144 8 128 22'),
    ),
    text: 'Сложите края к середине — получится 4 столбика. Разверните: на листе 8 клеток.',
  },
  {
    svg: svg('Надрез ножницами по красному пунктиру между средними клетками', sheet() + grid() + path('hs-cut', `M78 ${YM}H162`) + scissors(66, YM) + cells()),
    text: 'Прорежьте щель по красному пунктиру (на чёрно-белой печати он тёмный): только между четырьмя средними клетками. До краёв не режьте, лист остаётся целым. Малышу щель прорезает взрослый.',
  },
  {
    svg: svg(
      'Сгиб пополам картинками наружу: верхняя половина уходит назад',
      rect('hs-ghost', 36, Y0, 168, 59.5) +
        rect('hs-paper', 36, YM, 168, 59.5) +
        rect('hs-cover', 162, YM, 42, 59.5) +
        path('hs-crease', `M78 ${YM}V${Y1}M120 ${YM}V${Y1}M162 ${YM}V${Y1}`) +
        path('hs-edge', `M36 ${YM}H78M162 ${YM}H204`) +
        path('hs-cut', `M78 ${YM}H162`) +
        cells({ rows: [1] }) +
        path('hs-arrow', 'M212 36 C234 50 234 74 212 84'),
    ),
    text: 'Верхнюю половину отогните назад, картинками наружу. Вышла полоска, щель у неё сверху.',
  },
  {
    svg: svg(
      'Края полоски сдвигаются навстречу, щель раскрывается окошком',
      wall('hs-paper2', 92, 66, 28, -20) +
        wall('hs-paper2', 120, 46, 28, 20) +
        wall('hs-paper', 50, 66, 42, 0, 6) +
        wall('hs-cover', 148, 66, 42, 0, 1) +
        wall('hs-paper', 92, 66, 28, 20, 7) +
        wall('hs-paper', 120, 86, 28, -20, 8) +
        path('hs-slit', 'M92 66 L120 46 L148 66 L120 86 Z') +
        path('hs-arrow', 'M12 91 H40') +
        path('hs-arrow', 'M228 91 H200'),
    ),
    text: 'Возьмите полоску за левый и правый край и двигайте руки навстречу. Щель раскроется окошком.',
  },
  {
    svg: svg(
      'Окошко закрылось, сверху виден крест из четырёх лепестков',
      wall('hs-paper', 120, 66, -17, -25) +
        wall('hs-cover', 120, 66, 38, -11, 1) +
        wall('hs-paper', 82, 77, 38, -11, 6) +
        wall('hs-paper', 120, 66, 17, 25, 7) +
        path('hs-slit', 'M103 41 L137 91') +
        path('hs-arrow', 'M34 112 L66 103') +
        path('hs-arrow', 'M206 70 L174 79'),
    ),
    text: 'Двигайте до конца, пока окошко не закроется. Сверху получится крест.',
  },
  {
    svg: svg(
      'Готовая книжка: обложка — страница 1',
      rect('hs-paper', 98, 38, 64, 112) + rect('hs-paper', 94, 34, 64, 112) + rect('hs-cover', 88, 28, 66, 114) + text('hs-big', 121, 85, '1'),
    ),
    text: 'Обложку (страница 1) держите спереди, остальные лепестки заверните за неё. Книжка готова.',
  },
];

// Брошюра: пробный лист, печать, стопка, сгиб, скобы.
const upArrow = (x, y1, y2) => path('hs-arrow', `M${x} ${y1} V${y2}`);
const BROSH = [
  {
    svg: svg(
      'Пробный лист: на лице и на обороте стрелки смотрят вверх',
      rect('hs-paper', 12, 46, 102, 74) + upArrow(63, 108, 62) + text('hs-small', 63, 136, 'ЛИЦО') +
        rect('hs-paper', 126, 46, 102, 74) + upArrow(177, 108, 62) + text('hs-small', 177, 136, 'ОБОРОТ'),
    ),
    text: 'Сначала — пробный лист с двух сторон: на обороте стрелки тоже вверх. Вверх ногами — поменяйте переворот.',
  },
  {
    svg: svg(
      'Печать файла с двух сторон листа',
      rect('hs-paper', 68, 22, 104, 58) +
        path('hs-fold', 'M120 22V80') +
        text('hs-num', 94, 50, '8') +
        text('hs-num', 146, 50, '1') +
        `<rect class="hs-printer" x="44" y="72" width="152" height="62" rx="8"/>` +
        rect('hs-slot', 62, 82, 116, 6) +
        `<circle class="hs-led" cx="176" cy="116" r="4"/>` +
        path('hs-arrow2', 'M214 70 A16 16 0 1 1 200 54'),
    ),
    text: 'Напечатайте файл с двух сторон — с тем же переворотом, что у пробного листа.',
  },
  {
    svg: svg(
      'Стопка листов: лист 1 с обложкой — сверху',
      rect('hs-paper2', 52, 50, 160, 100) +
        rect('hs-paper2', 44, 40, 160, 100) +
        rect('hs-paper', 36, 30, 160, 100) +
        rect('hs-cover', 116, 30, 80, 100) +
        path('hs-fold', 'M116 26V134') +
        text('hs-big', 76, 80, '8') +
        text('hs-big', 156, 80, '1') +
        text('hs-small', 124, 164, 'ЛИСТ 1 — СВЕРХУ'),
    ),
    text: 'Сложите листы стопкой по порядку, лицом вверх: лист 1 с обложкой — сверху.',
  },
  {
    svg: svg(
      'Сгиб стопки пополам: левая половина уходит назад',
      rect('hs-ghost', 36, 30, 84, 110) +
        rect('hs-paper2', 124, 34, 84, 110) +
        rect('hs-cover', 120, 30, 84, 110) +
        text('hs-big', 162, 85, '1') +
        path('hs-fold', 'M120 24V146') +
        path('hs-arrow', 'M42 24 C66 2 150 2 198 22'),
    ),
    text: 'Согните всю стопку пополам: левую половину — назад. Сверху — обложка «1». Прогладьте сгиб.',
  },
  {
    svg: svg(
      'Две скобы по сгибу брошюры',
      rect('hs-paper2', 92, 34, 74, 116) + rect('hs-cover', 86, 28, 74, 116) + text('hs-big', 123, 86, '1') + rect('hs-staple', 80, 52, 10, 20) + rect('hs-staple', 80, 100, 10, 20),
    ),
    text: 'Скрепите двумя скобами по сгибу (степлер с длинным плечом) или прошейте нитью в 3 прокола.',
  },
];

// Книга из тетрадей: раскладка, сгиб тетради, блок, шитьё, корешок и обложка.
const pile = (x, label) =>
  rect('hs-paper2', x + 8, 52, 56, 40) + rect('hs-paper2', x + 4, 48, 56, 40) + rect('hs-paper', x, 44, 56, 40) + path('hs-crease', `M${x + 28} 44V84`) + text('hs-small', x + 32, 112, label);
const spineBlock = (y, n) => `<path class="hs-paper" d="M66 ${y} H196 V${y + 28} H66 Q50 ${y + 14} 66 ${y} Z"/>` + text('hs-num', 132, y + 14, n);
const KNIGA = [
  {
    svg: svg('Листы разложены по тетрадям: тетрадь 1, 2, 3', pile(10, 'ТЕТРАДЬ 1') + pile(88, 'ТЕТРАДЬ 2') + pile(166, 'ТЕТРАДЬ 3')),
    text: 'Разложите листы по тетрадям: какие листы в какой тетради — в памятке и в таблице листов.',
  },
  {
    svg: svg(
      'Тетрадь: листы стопкой, сгиб пополам',
      rect('hs-ghost', 40, 34, 80, 104) + rect('hs-paper2', 124, 38, 80, 104) + rect('hs-paper', 120, 34, 80, 104) + path('hs-fold', 'M120 28V144') + path('hs-arrow', 'M46 28 C70 6 150 6 194 26'),
    ),
    text: 'Каждую тетрадь — стопкой по порядку и согните пополам, как маленькую брошюру.',
  },
  {
    svg: svg('Тетради по порядку, сгибами в одну сторону', spineBlock(34, '1') + spineBlock(70, '2') + spineBlock(106, '3') + path('hs-arrow2', 'M34 48 V122')),
    text: 'Сложите тетради по порядку, сгибами (корешками) в одну сторону, и выровняйте.',
  },
  {
    svg: svg(
      'Шитьё: проколы по сгибу каждой тетради и нить между тетрадями',
      rect('hs-paper', 36, 36, 168, 24) +
        rect('hs-paper', 36, 72, 168, 24) +
        rect('hs-paper', 36, 108, 168, 24) +
        path('hs-thread', 'M60 48 H180 V84 H60 V120 H180') +
        [48, 84, 120].map((y) => [60, 100, 140, 180].map((x) => `<circle class="hs-hole" cx="${x}" cy="${y}" r="3.5"/>`).join('')).join(''),
    ),
    text: 'Проколите шилом 4 отверстия по сгибу каждой тетради (для высокой книги 6), везде одинаково, и сшейте тетради между собой.',
  },
  {
    svg: svg(
      'Готовая книга: корешок проклеен, обложка',
      rect('hs-paper2', 84, 34, 110, 116) + rect('hs-cover', 78, 28, 110, 116) + rect('hs-glue', 64, 28, 16, 116) + text('hs-big', 133, 86, '1'),
    ),
    text: 'Промажьте корешок клеем ПВА, приклейте полоску ткани или марли и обложку. Готово!',
  },
];

const list = (steps) => '\n<ol class="steps-pics">\n' + steps.map((s) => `  <li>${s.svg}<p>${s.text}</p></li>`).join('\n') + '\n</ol>\n';
const DEFS =
  '<svg class="hs-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
  '<marker id="hs-ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#e5007d"/></marker>' +
  '<marker id="hs-ar2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#009fe3"/></marker>' +
  '</defs></svg>';
// Живой показ сборки (site/js/fold.js); путь к скрипту — от папки страницы.
// В разделах (книжка, брошюра, книга) показ стоит в самой странице: его переставляет app.js.
const fold = (key) => (file) => `\n<div class="fold" data-fold="${key}"></div>\n<script type="module" src="${'../'.repeat(file.split('/').length - 2)}js/fold.js"></script>\n`;
const BLOCKS = {
  defs: () => '\n' + DEFS + '\n',
  mini: () => list(MINI),
  fold: fold('minibook'),
  brosh: () => list(BROSH),
  'fold-brosh': fold('booklet'),
  kniga: () => list(KNIGA),
  'fold-kniga': fold('book'),
};

const FILES = [
  'site/kak-sobrat/index.html',
  'site/stati/kak-sdelat-knizhku-malyshku/index.html',
  'site/knizhka-iz-lista/index.html', // «Как сложить» внизу разделов — те же шаги
  'site/shablony/index.html', // шаги коротким списком и живой показ
  'site/broshyura/index.html',
  'site/kniga-iz-tetradey/index.html',
];
for (const file of FILES) {
  let html = readFileSync(file, 'utf8');
  const before = html;
  for (const [key, block] of Object.entries(BLOCKS)) {
    html = html.replace(new RegExp(`<!-- steps:${key} -->[\\s\\S]*?<!-- /steps:${key} -->`), `<!-- steps:${key} -->${block(file)}<!-- /steps:${key} -->`);
  }
  if (html !== before) writeFileSync(file, html, 'utf8');
  console.log(`  ${file}${html !== before ? ' — обновлено' : ''}`);
}
