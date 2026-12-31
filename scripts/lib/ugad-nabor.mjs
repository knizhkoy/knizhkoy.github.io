// Листы для печати к странице «Угадай слово»: 4 набора.
import { text } from './listy.mjs';
import { abzac, bezPovtorov, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { ocenka } from '../../site/js/engine/ugad.js';
import { ZAGADKI_40 } from '../../site/js/engine/ugad-slova.js';

const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const krug = (cx, cy, r, fill) => ({
  d: `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
  m: [0, 0, 1],
  fill,
});

// 1. Поле для игры на бумаге (6 партий)
function listPole() {
  const out = [...zagolovok('Поле для игры на бумаге: 6 партий', 'загадай слово из 5 букв и отмечай: ● на месте, – не там, пусто – нет в слове')];
  const cw = 12, ch = 8.2, gap = 1.4;
  const gw = 5 * cw + 4 * gap; // 66.4
  const startX = [20, 123];
  const startY = [39, 119, 199];
  const alf1 = 'А Б В Г Д Е Ж З И Й К';
  const alf2 = 'Л М Н О П Р С Т У Ф Х';
  const alf3 = 'Ц Ч Ш Щ Ъ Ы Ь Э Ю Я';

  for (let p = 0; p < 6; p++) {
    const col = p % 2;
    const row = Math.floor(p / 2);
    const x0 = startX[col];
    const y0 = startY[row];
    out.push(levo(`Партия ${p + 1}`, x0, y0 - 2.5, 4.4, { zhirno: true, c: OTV }));
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 5; c++) {
        out.push(pole(x0 + c * (cw + gap), y0 + r * (ch + gap), cw, ch, '#fff', 0.35));
      }
    }
    const ay = y0 + 6 * (ch + gap) + 3.2;
    out.push(levo(alf1, x0, ay, 3.3, { c: '#444' }));
    out.push(levo(alf2, x0, ay + 4.1, 3.3, { c: '#444' }));
    out.push(levo(alf3, x0, ay + 8.2, 3.3, { c: '#444' }));
  }
  out.push(levo('Вычёркивай буквы, которых нет. Обводи те, что стоят на своём месте.', 105, 281, 4.2, { sleva: false, c: '#444' }));
  return out;
}

// 2. Правила игры «Угадай слово»
function listPravila() {
  const out = pamyatka('Правила игры «Угадай слово»', [
    ['Как играть', [
      'Один человек загадывает обычное существительное из 5 букв. Второй называет слова и пытается угадать за 6 попыток.',
      'Буквы Ё и Е считаются одной буквой.',
    ]],
    ['Три вида подсказок', [
      ['● (точка, зелёный) – буква стоит на своём месте'],
      ['– (черта, жёлтый) – буква есть в слове, но в другом месте'],
      ['пустая клетка (серый) – этой буквы нет в слове'],
    ]],
    ['Если буква повторяется', [
      'Считай столько раз, сколько она есть в загаданном слове. Сначала отметь точные совпадения, потом остальные.',
      'Пример: загадано слово КОШКА, попытка КАКТУ. Первая К – на месте, вторая К – есть в слове, но не там.',
    ]],
    ['Как играть вдвоём на бумаге', [
      'Коля записывает тайное слово у себя на листке. Лена вписывает попытки на игровом поле и отмечает буквы.',
      'Затем Петя и Оля меняются ролями: побеждает тот, кто угадает слово за меньшее число попыток.',
    ]],
  ], { size: 4.8, verh: 34, niz: 215 });

  // Схема трёх попыток внизу листа (расчёт координат без наложений)
  const ryady = [['ОКЕАН', 'КАРТА'], ['МОТОР', 'КАРТА'], ['КАРТА', 'КАРТА']];
  const cw = 18, ch = 16, gap = 3;
  const ox = 105 - (5 * cw + 4 * gap) / 2;
  const oy = 212;
  const cveta = { da: '#2e8b57', est: '#e0a800', net: '#7a7e82' };

  out.push(T('Разбор примера: загадано слово КАРТА', 105, oy - 6, 4.8, { zhirno: true }));
  ryady.forEach(([p, o], r) => {
    const oc = ocenka(p, o);
    for (let c = 0; c < 5; c++) {
      const x = ox + c * (cw + gap);
      const y = oy + r * (ch + gap);
      const st = oc[c];
      out.push(pole(x, y, cw, ch, cveta[st], 0.4));
      const textColor = st === 'est' ? '#121212' : '#fff';
      out.push(T(p[c], x + cw / 2, y + ch / 2 + 2.4, 7, { zhirno: true, c: textColor }));
      if (st === 'da') out.push(krug(x + cw - 3, y + 3, 1.3, '#fff'));
      if (st === 'est') out.push(put(`M${x + cw - 5} ${y + 2.6}h3.6`, { stroke: '#121212', lw: 0.9 }));
    }
  });
  out.push(T('Попытка 1: К и А есть, но не там. Попытка 2: Р и Т открылись. Попытка 3: победа!', 105, 278, 4.2, { c: '#444' }));
  return out;
}

// 3. Загадки ведущего – 40 слов с подсказками (2 листа по 20 слов)
function listZagadki(chast) {
  const start = chast * 20;
  const kusok = ZAGADKI_40.slice(start, start + 20);
  const nazv = chast === 0 ? 'Загадки ведущего: слова 1–20' : 'Загадки ведущего: слова 21–40';
  const pod = 'ведущий читает подсказку, если игроку трудно после четвёртой попытки';
  const stroki = [['№', 'Слово', 'Подсказка ведущего']];
  kusok.forEach(([w, c], i) => {
    stroki.push([String(start + i + 1), w, c]);
  });
  const t = tablica(12, 34, [12, 28, 146], 11.2, stroki, {
    size: 4.0,
    levyy: [2],
    shapka: 9.5,
    shs: 4.0,
    cveta: (i, j) => (i > 0 && j === 1 ? OTV : null),
  });
  const out = [...zagolovok(nazv, pod), ...t.chasti];
  out.push(levo('Вырежи карточки или закрой второй столбец линейкой, когда играешь сам.', 12, t.niz + 8, 4.1, { c: '#444' }));
  return out;
}

// 4. «Собери слово по подсказкам» с ответами (через dva)
const SOBERI_ZAD = [
  { otvet: 'КОШКА', popytki: ['КАРТА', 'ЛОДКА'], pod: 'Домашний питомец, любит мурлыкать.' },
  { otvet: 'ГРОЗА', popytki: ['ГОРОД', 'ДОСКА'], pod: 'Ненастье с громом и молнией.' },
  { otvet: 'ВЕТЕР', popytki: ['ВЕСНА', 'БЕРЕГ'], pod: 'Движение воздуха на улице.' },
  { otvet: 'ПЧЕЛА', popytki: ['ПОЛКА', 'МЕЧТА'], pod: 'Насекомое, которое делает мёд.' },
  { otvet: 'ЛАМПА', popytki: ['КАРТА', 'ЛАПША'], pod: 'Прибор, который светит вечером.' },
  { otvet: 'ШКОЛА', popytki: ['ШУТКА', 'СЛОН', 'КОШКА'].filter((w) => w.length === 5), pod: 'Здание, куда ходят учиться.' },
  { otvet: 'ВОЛНА', popytki: ['ВОРОН', 'ЛОДКА'], pod: 'Водяной гребень на море.' },
  { otvet: 'ПИРОГ', popytki: ['ПОРОГ', 'ИГРОК'], pod: 'Выпечка с вкусной начинкой.' },
];

function listSoberi(o) {
  const out = [...zagolovok(o ? 'Собери слово по подсказкам: ответы' : 'Собери слово по подсказкам', o ? '' : '● на своём месте, – есть в слове, серый – нет')];
  const cw = 9.5, ch = 8.2, gap = 1.2;
  const cveta = { da: '#2e8b57', est: '#e0a800', net: '#7a7e82' };

  SOBERI_ZAD.forEach((z, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x0 = 12 + col * 96;
    const y0 = 34 + row * 60;
    out.push(levo(`${idx + 1}.`, x0, y0 + 5.5, 4.4, { zhirno: true }));
    z.popytki.forEach((p, pr) => {
      const oc = ocenka(p, z.otvet);
      for (let c = 0; c < 5; c++) {
        const x = x0 + 7 + c * (cw + gap);
        const y = y0 + pr * (ch + 1.5);
        const st = oc[c];
        out.push(pole(x, y, cw, ch, cveta[st], 0.3));
        const tc = st === 'est' ? '#121212' : '#fff';
        out.push(T(p[c], x + cw / 2, y + ch / 2 + 1.8, 4.8, { zhirno: true, c: tc }));
        if (st === 'da') out.push(krug(x + cw - 1.8, y + 1.8, 0.85, '#fff'));
        if (st === 'est') out.push(put(`M${x + cw - 3.2} ${y + 1.6}h2.3`, { stroke: '#121212', lw: 0.6 }));
      }
    });
    const py = y0 + z.popytki.length * (ch + 1.5) + 4.2;
    const a = abzac(z.pod, x0 + 7, py, 82, 3.8, { c: '#444' });
    out.push(...a.chasti);
    const oy = Math.max(a.niz + 4, y0 + 38);
    if (o) {
      out.push(levo(`Ответ: ${z.otvet}`, x0 + 7, oy, 4.6, { zhirno: true, c: OTV }));
    } else {
      out.push(levo('Ответ:', x0 + 7, oy, 4.2));
      out.push(liniya(x0 + 23, oy + 0.8, x0 + 68, oy + 0.8, 0.3, '#555'));
    }
  });
  out.push(T('Буквы Е и Ё в игре считаются одной.', 105, 281, 4.2, { c: '#444' }));
  return out;
}

const L = [
  {
    id: 'pole',
    n: 'Поле для игры на бумаге (6 партий)',
    alt: 'шесть сеток пять на шесть клеток и алфавит для отметок',
    t: 'Игровое поле: 6 партий на одном листе',
    listy: listy(listPole),
  },
  {
    id: 'pravila',
    n: 'Правила игры «Угадай слово»',
    alt: 'памятка с тремя цветами, повторами букв и разбором трёх попыток',
    t: 'Правила и разбор трёх попыток',
    listy: listy(listPravila),
  },
  {
    id: 'zagadki',
    n: 'Загадки ведущего: 40 слов с подсказками',
    alt: 'сорок существительных из пяти букв и короткие подсказки на двух листах',
    t: '40 слов с подсказками для ведущего',
    listy: listy(() => listZagadki(0), () => listZagadki(1)),
  },
  {
    id: 'soberi',
    n: 'Собери слово по подсказкам',
    alt: 'восемь задач с цветными подсказками и лист ответов',
    t: 'Собери слово по подсказкам, с ответами',
    listy: dva(listSoberi),
  },
];

bezPovtorov(L);

const ikonka = [
  '<rect x="26" y="24" width="20" height="20" rx="2" fill="#2e8b57" stroke="#222" stroke-width="1.4"/>',
  '<rect x="50" y="24" width="20" height="20" rx="2" fill="#e0a800" stroke="#222" stroke-width="1.4"/>',
  '<rect x="74" y="24" width="20" height="20" rx="2" fill="#7a7e82" stroke="#222" stroke-width="1.4"/>',
  text('С', 36, 39, 12, 'b').replace('<text', '<text style="fill:#fff"'),
  text('Л', 60, 39, 12, 'b'),
  text('О', 84, 39, 12, 'b').replace('<text', '<text style="fill:#fff"'),
  '<rect x="26" y="48" width="20" height="20" rx="2" fill="#2e8b57" stroke="#222" stroke-width="1.4"/>',
  '<rect x="50" y="48" width="20" height="20" rx="2" fill="#2e8b57" stroke="#222" stroke-width="1.4"/>',
  '<rect x="74" y="48" width="20" height="20" rx="2" fill="#2e8b57" stroke="#222" stroke-width="1.4"/>',
  text('В', 36, 63, 12, 'b').replace('<text', '<text style="fill:#fff"'),
  text('О', 60, 63, 12, 'b').replace('<text', '<text style="fill:#fff"'),
  text('!', 84, 63, 12, 'b').replace('<text', '<text style="fill:#fff"'),
].join('');

export const NABORY = {
  ugad: nabor('ugaday-slovo', L, [0, 1, 3, '#2e8b57'], ['Угадай слово', 'поле, правила и загадки', ikonka]),
};
