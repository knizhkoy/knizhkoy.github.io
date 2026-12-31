// 6 наборов листов А4 для страницы «Проект „Международная Красная книга“, 4 класс».
// Используются только listy и dva; адрес сайта внизу добавляет общий сборщик sheet().
import {
  VIDY,
  ZHIVOTNYE,
  KATEGORII,
  MATERIKI,
  MATERIK_BY_ID,
  VYVODY,
  sobratProektListy,
  sobratViktorinu,
  kartaMaterikovChasti,
  poluchitCvet,
} from '../../site/js/engine/kkmira.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const cv = poluchitCvet('krasnyy');
const primerVidy = ['gornaya-gorilla', 'bolshaya-panda', 'kaliforniyskiy-kondor', 'ochkovyy-medved'];
const gotovye8 = sobratProektListy({
  imya: 'Коля Смирнов',
  klass: '4 «А»',
  shkola: 'Школа № 5',
  gorod: 'Воронеж',
  god: '2027',
  cvet: 'krasnyy',
  vidy: primerVidy,
  vyvod: VYVODY[1],
  vklyuchitKartu: true,
  vklyuchitVyvod: true,
  vklyuchitIstochniki: true,
});

// 1. Пустые страницы видов со строчками (животное и растение)
const pustayaStranica = (tip) => {
  const nazv = tip === 'rastenie' ? 'Растение из Красной книги' : 'Животное из Красной книги';
  const out = [
    ...zagolovok(nazv, 'заполни паспорт вида и нарисуй его в рамке'),
    levo('Название (русское и латинское):', 12, 37, 4.4, { zhirno: true }),
    liniya(82, 38, 198, 38, 0.25, '#888'),
    pole(12, 44, 186, 86, '#fafafa', 0.4),
    T('Нарисуй или наклей фото', 105, 84, 5.2, { c: '#777' }),
    T(tip === 'rastenie' ? 'подпиши листья, плоды или цветы' : 'подпиши характерные признаки', 105, 92, 4.0, { c: '#999' }),
    levo('Материк и страна:', 12, 141, 4.4, { zhirno: true }),
    liniya(56, 142, 198, 142, 0.25, '#888'),
    levo('Статус МСОП и год оценки:', 12, 152, 4.4, { zhirno: true }),
    liniya(72, 153, 198, 153, 0.25, '#888'),
    levo('Как выглядит и чем питается:', 12, 165, 4.4, { zhirno: true, c: cv.osnovnoy }),
  ];
  for (let k = 0; k < 3; k++) out.push(liniya(12, 174 + k * 9, 198, 174 + k * 9, 0.2, '#999'));
  out.push(levo('Почему стало мало:', 12, 206, 4.4, { zhirno: true, c: cv.osnovnoy }));
  for (let k = 0; k < 2; k++) out.push(liniya(12, 215 + k * 9, 198, 215 + k * 9, 0.2, '#999'));
  out.push(levo('Как его берегут люди:', 12, 239, 4.4, { zhirno: true, c: cv.osnovnoy }));
  for (let k = 0; k < 2; k++) out.push(liniya(12, 248 + k * 9, 198, 248 + k * 9, 0.2, '#999'));
  out.push(levo('Самый необычный факт:', 12, 272, 4.4, { zhirno: true, c: cv.osnovnoy }));
  out.push(liniya(64, 273, 198, 273, 0.2, '#999'));
  return out;
};

// 2. Карточки 12 животных (2 листа по 6 карточек)
const KART_IDS = [
  'chernyy-nosorog', 'gornaya-gorilla', 'afrikanskiy-pingvin', 'gepard', 'bolshaya-panda', 'pireneyskaya-rys',
  'loshad-przhevalskogo', 'kaliforniyskiy-kondor', 'vakita', 'giacintovyy-ara', 'koala', 'kakapo',
];
const kartochkiList = (part) => {
  const vybr = KART_IDS.slice(part * 6, part * 6 + 6).map((id) => ZHIVOTNYE.find((z) => z.id === id));
  const out = [...zagolovok(part === 0 ? 'Карточки редких животных (1–6)' : 'Карточки редких животных (7–12)', 'разрежь по линиям и собери свою коллекцию')];
  vybr.forEach((v, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 12 + col * 96;
    const y = 34 + row * 82;
    const kat = KATEGORII[v.status];
    const mName = MATERIK_BY_ID[v.materik]?.kratko ?? '';
    out.push(pole(x, y, 90, 76, '#ffffff', 0.4));
    out.push(pole(x, y, 90, 12, kat.fond, 0.2));
    out.push(levo(v.imya, x + 3, y + 8, 4.4, { zhirno: true, c: '#222' }));
    out.push(T(v.status, x + 82, y + 8, 4.2, { zhirno: true, c: kat.cvet }));
    out.push(levo(v.lat, x + 3, y + 18, 3.6, { c: '#555' }));
    out.push(levo(`${mName} – ${v.strana}`, x + 3, y + 25, 3.6, { c: kat.cvet, zhirno: true }));
    const a = abzac(v.rasskaz, x + 3, y + 33, 84, 3.6, { shag: 5.0 });
    out.push(...a.chasti);
    const f = abzac(`Факт: ${v.neobychnoe}`, x + 3, y + 58, 84, 3.4, { shag: 4.5, c: '#444' });
    out.push(...f.chasti);
  });
  out.push(T(`Лист ${part + 1} из 2`, 105, 282, 3.8, { c: '#666' }));
  return out;
};

// 3. Карта материков для меток + таблица видов
const kartaList = () => {
  const out = [
    ...zagolovok('Карта материков для проекта', 'поставь свои метки и запиши названия видов в таблицу'),
    ...kartaMaterikovChasti(21, 36, [], cv),
    levo('Таблица для твоих находок:', 12, 138, 4.6, { zhirno: true }),
  ];
  const stroki = [
    ['Материк', 'Какой вид живёт', 'Статус МСОП'],
    ...MATERIKI.map((m) => [m.imya, '', '']),
  ];
  const t = tablica(12, 144, [52, 98, 36], 18, stroki, { shapka: 10, levyy: [0, 1], size: 4.2 });
  out.push(...t.chasti);
  out.push(levo('Подсказка: коды категорий – CR, EN, VU, NT, LC. Запиши их справа.', 12, t.niz + 10, 4.0, { c: '#555' }));
  out.push(levo('На карте можно отметить цифрами виды из твоего проекта.', 12, t.niz + 17, 4.0, { c: '#555' }));
  return out;
};

// 4. Титульный лист проекта
const titulList = () => [
  pole(10, 10, 190, 273, '#ffffff', 0.8),
  pole(10, 10, 190, 6, cv.osnovnoy),
  pole(24, 30, 162, 72, cv.fon, 0.5),
  T('ПРОЕКТ ПО ОКРУЖАЮЩЕМУ МИРУ', 105, 48, 4.8, { c: cv.osnovnoy, zhirno: true }),
  T('МЕЖДУНАРОДНАЯ', 105, 68, 10.5, { c: '#222', zhirno: true }),
  T('КРАСНАЯ КНИГА', 105, 84, 10.5, { c: cv.osnovnoy, zhirno: true }),
  T('4 класс', 105, 96, 5.2, { c: '#222', zhirno: true }),
  pole(42, 118, 126, 58, '#ffffff', 0.45),
  T('Нарисуй здесь обложку или вклей эмблему', 105, 148, 4.6, { c: '#666' }),
  pole(24, 192, 162, 68, '#fafafa', 0.35),
  levo('Ученик(ца):', 32, 208, 4.8, { c: '#444' }),
  liniya(66, 209, 178, 209, 0.25, '#666'),
  levo('Класс:', 32, 222, 4.8, { c: '#444' }),
  liniya(54, 223, 178, 223, 0.25, '#666'),
  levo('Школа:', 32, 236, 4.8, { c: '#444' }),
  liniya(56, 237, 178, 237, 0.25, '#666'),
  levo('Город:', 32, 250, 4.8, { c: '#444' }),
  liniya(54, 251, 178, 251, 0.25, '#666'),
  T('2027 год', 105, 274, 4.8, { c: '#444', zhirno: true }),
];

// 5. Викторина с ответами (10 вопросов, shir: 172, варианты А–Г в двух ровных столбцах!)
const VIK = sobratViktorinu(10, 3);
const BUKVY = ['А', 'Б', 'В', 'Г'];
const viktorinaList = (otvety) => {
  const out = [...zagolovok(otvety ? 'Викторина «Кто где живёт»: ответы' : 'Викторина «Кто где живёт»', otvety ? 'проверь свои ответы по списку ниже' : 'обведи верную букву А, Б, В или Г')];
  let y = 36;
  VIK.forEach((q, i) => {
    const a = abzac(`${i + 1}. ${q.vopros}`, 12, y, 172, otvety ? 4 : 4.2, { zhirno: true, shag: 5.4 });
    out.push(...a.chasti);
    y = a.niz + (otvety ? 0.6 : 1.5);
    // Две ровные колонки для А–Г
    q.varianty.forEach((val, j) => {
      const col = j % 2;
      const row = Math.floor(j / 2);
      const vx = 18 + col * 86;
      const vy = y + row * (otvety ? 5 : 6.0);
      const etoVernyy = j === q.vernyyIndex;
      const krasit = otvety && etoVernyy;
      out.push(levo(`${BUKVY[j]}) ${val}`, vx, vy, otvety ? 3.6 : 3.9, krasit ? { zhirno: true, c: OTV } : { c: '#222' }));
    });
    y += otvety ? 10.4 : 13.5;
    if (otvety) {
      const p = abzac(`Ответ: ${BUKVY[q.vernyyIndex]}. ${q.poyasnenie}`, 18, y, 146, 3.4, { c: OTV, shag: 4.3 });
      out.push(...p.chasti);
      y = p.niz + 2.4;
    } else {
      out.push(liniya(12, y - 2, 198, y - 2, 0.18, '#ccc'));
      y += 4;
    }
  });
  if (!otvety) out.push(T('Сколько правильных ответов у тебя получилось: _____ из 10', 105, Math.min(282, y + 4), 4.0, { c: '#444' }));
  return out;
};

const kkmira = nabor('krasnaya-kniga-mira', [
  {
    id: 'gotovyy-proekt',
    n: 'Готовый проект «Международная Красная книга», 8 листов',
    alt: 'обложка, карта материков, четыре редких вида, вывод и источники',
    t: 'Готовый проект, 8 страниц',
    listy: listy(...gotovye8.map((str) => () => str)),
  },
  {
    id: 'pustye-stranicy',
    n: 'Пустые страницы видов со строчками',
    alt: 'бланки животного и растения с рамкой для рисунка и строчками',
    t: 'Пустые страницы со строчками',
    listy: listy(() => pustayaStranica('zhivotnoe'), () => pustayaStranica('rastenie')),
  },
  {
    id: 'kartochki-12',
    n: 'Карточки 12 редких животных мира',
    alt: 'двенадцать карточек для вырезания с кратким рассказом и статусом МСОП',
    t: 'Карточки 12 животных',
    listy: listy(() => kartochkiList(0), () => kartochkiList(1)),
  },
  {
    id: 'karta-materikov',
    n: 'Карта материков для меток и таблица видов',
    alt: 'схема шести материков и таблица для заполнения',
    t: 'Карта материков для меток',
    listy: listy(kartaList),
  },
  {
    id: 'titulnyy-list',
    n: 'Титульный лист проекта «Международная Красная книга»',
    alt: 'обложка для проекта с местом под рисунок и полями для имени и класса',
    t: 'Титульный лист проекта',
    listy: listy(titulList),
  },
  {
    id: 'viktorina',
    n: 'Викторина «Кто где живёт» с ответами',
    alt: 'десять вопросов с вариантами А–Г и отдельный лист с ответами',
    t: 'Викторина с ответами',
    listy: dva(viktorinaList),
  },
], [1, 3, 0, '#b31217'], [
  'Красная книга мира',
  'проект для 4 класса',
  `<rect x="28" y="20" width="64" height="54" rx="4" fill="#fde2e2" stroke="#b31217" stroke-width="2"/><path d="M40 36H80M40 46H74M40 56H68" stroke="#b31217" stroke-width="3" stroke-linecap="round"/>${text('МСОП', 60, 32, 9, 'b').replace('<text', '<text style="fill:#b31217"')}`,
]);

export const NABORY = { kkmira };
