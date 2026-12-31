// 6 наборов листов А4 для страницы «Богатства, отданные людям».
import { LYUDI, VIKTORINA } from '../../site/js/engine/bogat.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const SER = '#777';
const najti = (id) => LYUDI.find((p) => p.id === id) ?? LYUDI[0];

/* 1. Проект со строчками (два листа: титульный и основной) */
const proektL1 = () => [
  ...zagolovok('Богатства, отданные людям', 'титульный лист твоего проекта'),
  pole(16, 34, 178, 242, 'none', 0.45),
  pole(48, 48, 114, 96, '#fff3c9', 0.45),
  T('Вклей портрет или нарисуй символ дела', 105, 92, 4.2, { c: '#555' }),
  T('место для рисунка или фото', 105, 101, 4.4, { c: OTV }),
  levo('О ком мой проект:', 24, 160, 4.8, { zhirno: true }),
  liniya(24, 170, 186, 170, 0.3, SER),
  levo('Годы жизни и чем прославился человек:', 24, 184, 4.6, { zhirno: true }),
  liniya(24, 194, 186, 194, 0.3, SER),
  liniya(24, 205, 186, 205, 0.3, SER),
  levo('Кто выполнил проект (имя, класс):', 24, 222, 4.6, { zhirno: true }),
  liniya(24, 232, 186, 232, 0.3, SER),
  levo('Город или село:', 24, 246, 4.6, { zhirno: true }),
  liniya(24, 256, 186, 256, 0.3, SER),
  levo('Дата выступления:', 24, 268, 4.4, { zhirno: true }),
  liniya(68, 269, 130, 269, 0.3, SER),
];

const proektL2 = () => {
  const out = [...zagolovok('Мой рассказ для проекта', 'пиши коротко и понятно, как рассказываешь в классе')];
  let y = 40;
  const bloki = [
    ['1. Кто этот человек и когда жил', 2],
    ['2. Что он сделал для людей', 4],
    ['3. Один интересный случай из жизни', 4],
    ['4. Чему я могу у него научиться', 3],
    ['5. Где я нашёл сведения (книга, музей, энциклопедия)', 2],
  ];
  for (const [nazv, strok] of bloki) {
    out.push(levo(nazv, 16, y, 4.6, { zhirno: true, c: OTV }));
    y += 6;
    for (let i = 0; i < strok; i++) {
      out.push(liniya(16, y + 6, 194, y + 6, 0.25, SER));
      y += 10.5;
    }
    y += 5;
  }
  out.push(levo('Проверь себя: даты проверены по двум источникам, в тексте нет лишних сложных слов.', 16, 272, 4.1, { c: '#444' }));
  return out;
};

/* Общий помощник для образцов о враче и учёном */
const obrazecList = (id, rolNazv) => () => {
  const p = najti(id);
  const out = [
    ...zagolovok(p.imya, `${rolNazv} · ${p.rozhdenie}–${p.smert}`),
    pole(16, 34, 178, 30, '#fff3c9', 0.4),
    levo('Кто это:', 22, 44, 4.4, { zhirno: true, c: OTV }),
    ...abzac(`${p.kem}.`, 46, 44, 142, 4.4).chasti,
    levo('Для людей:', 22, 55, 4.4, { zhirno: true, c: OTV }),
    ...abzac(`${p.dlyaLyudey}.`, 50, 55, 138, 4.2).chasti,
  ];
  let y = 76;
  out.push(levo('Рассказ простыми словами', 16, y, 4.8, { zhirno: true, c: OTV }));
  y += 9;
  for (const pred of p.rasskaz) {
    const a = abzac(pred, 16, y, 172, 4.4);
    out.push(...a.chasti);
    y = a.niz + 3.5;
  }
  y = Math.max(y + 4, 196);
  out.push(pole(16, y, 178, 28, '#f6f3e8', 0.35));
  out.push(levo('Проверенный случай из жизни', 22, y + 8, 4.4, { zhirno: true, c: OTV }));
  out.push(...abzac(p.sluchay, 22, y + 16, 166, 4.2).chasti);

  const y2 = y + 36;
  out.push(pole(16, y2, 178, 26, '#fff3c9', 0.35));
  out.push(levo('Чему можно научиться', 22, y2 + 8, 4.4, { zhirno: true, c: OTV }));
  out.push(...abzac(p.urok, 22, y2 + 16, 166, 4.3, { zhirno: true }).chasti);
  return out;
};

/* 4. Вопросы для беседы со знакомым человеком */
const VOPR_BESEDA = [
  ['Как зовут человека и кем он работает?', 'Перед беседой обязательно спроси разрешения записать рассказ.'],
  ['Какое дело в твоей работе или жизни кажется самым важным?', ''],
  ['Кому твоя помощь нужна чаще всего?', ''],
  ['Расскажи один случай, когда удалось помочь другим.', ''],
  ['Что было самым трудным в этом деле?', ''],
  ['Чему тебя научили твои учителя или старшие?', ''],
  ['Что ты посоветуешь школьнику, который хочет быть полезным людям?', ''],
];

const besedaL = () => {
  const out = [...zagolovok('Вопросы для беседы с человеком', 'попроси разрешения записать ответы и сделать фото')];
  let y = 40;
  VOPR_BESEDA.forEach(([q, pod], i) => {
    const a = abzac(`${i + 1}. ${q}`, 16, y, 172, 4.4, { zhirno: true });
    out.push(...a.chasti);
    y = a.niz + 1;
    if (pod) {
      const b = abzac(pod, 20, y, 168, 3.8, { c: '#555' });
      out.push(...b.chasti);
      y = b.niz + 1;
    }
    out.push(liniya(20, y + 6, 194, y + 6, 0.25, SER));
    out.push(liniya(20, y + 16, 194, y + 16, 0.25, SER));
    y += 23;
  });
  out.push(levo('Спасибо за беседу! Запиши, кто помог тебе собрать материал.', 16, 272, 4.2, { c: '#444' }));
  return out;
};

/* 5. Обложки для проекта (2 варианта) */
const oblozhka = (zag, pod, ramkaPod) => () => [
  pole(14, 14, 182, 269, '#ffffff', 0.6),
  pole(20, 20, 170, 257, 'none', 0.3),
  pole(20, 20, 170, 34, '#ffe27a', 0.35),
  T('ШКОЛЬНЫЙ ПРОЕКТ', 105, 34, 4.8, { c: OTV }),
  T(zag, 105, 46, 6.2),
  T(pod, 105, 68, 4.4, { c: '#444' }),
  pole(48, 82, 114, 110, '#fff3c9', 0.45),
  T(ramkaPod, 105, 138, 4.8, { c: OTV }),
  pole(28, 208, 154, 54, '#fafafa', 0.3),
  levo('Автор проекта:', 36, 222, 4.5, { zhirno: true }),
  liniya(72, 223, 174, 223, 0.3, SER),
  levo('Класс:', 36, 236, 4.5, { zhirno: true }),
  liniya(56, 237, 174, 237, 0.3, SER),
  levo('Город или село:', 36, 250, 4.5, { zhirno: true }),
  liniya(74, 251, 174, 251, 0.3, SER),
];

/* 6. Викторина с ответами (2 листа через dva) */
const VIK_LIST = VIKTORINA.slice(0, 9).map((q) => [
  `${q.vopros} (${q.varianty.join('; ')})`,
  `${q.varianty[q.verno]}. ${q.poyasnenie}`,
]);

export const NABORY = {
  bogat: nabor(
    'bogatstva-otdannye-lyudyam',
    [
      {
        id: 'proekt',
        n: 'Шаблон проекта со строчками',
        alt: 'титульный лист с рамкой для портрета и лист для рассказа',
        t: 'Шаблон проекта: 2 листа со строчками',
        listy: listy(proektL1, proektL2),
      },
      {
        id: 'vrach',
        n: 'Образец проекта о враче: Н. И. Пирогов',
        alt: 'готовый рассказ о хирурге Пирогове на одном листе',
        t: 'Образец о враче: Н. И. Пирогов',
        listy: listy(obrazecList('pirogov', 'Врач и хирург')),
      },
      {
        id: 'uchenyy',
        n: 'Образец проекта об учёном: М. В. Ломоносов',
        alt: 'готовый рассказ об учёном Ломоносове на одном листе',
        t: 'Образец об учёном: М. В. Ломоносов',
        listy: listy(obrazecList('lomonosov', 'Учёный и просветитель')),
      },
      {
        id: 'beseda',
        n: 'Вопросы для беседы с человеком',
        alt: 'семь вопросов и строчки для записи ответов',
        t: 'Вопросы для беседы со знакомым',
        listy: listy(besedaL),
      },
      {
        id: 'oblozhki',
        n: 'Обложки для проекта',
        alt: 'два варианта обложки с местом для портрета или рисунка',
        t: 'Обложки проекта: 2 варианта',
        listy: listy(
          oblozhka('Богатства, отданные людям', 'герой прошлого, которого я выбрал', 'вклей портрет'),
          oblozhka('Человек рядом со мной', 'добрые дела моего знакомого', 'нарисуй или вклей фото')
        ),
      },
      {
        id: 'viktorina',
        n: 'Викторина «Кто это сделал» с ответами',
        alt: 'девять вопросов о врачах, учёных и писателях и лист ответов',
        t: 'Викторина с ответами',
        listy: dva((o) => zadaniya('Викторина: кто это сделал', 'прочитай вопрос и запиши имя человека', VIK_LIST, { otvety: o, strok: 1, shir: 172, size: 4.2, shag: 8.2 })),
      },
    ],
    [1, 2, 0, '#b30062'],
    ['Богатства людям', '36 историй и шаблон', `<rect x="24" y="20" width="72" height="54" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><path d="M36 36h48M36 48h48M36 60h32" stroke="#222" stroke-width="2.4" stroke-linecap="round"/>${text('ПРОЕКТ', 60, 70, 8.2, 'b')}`]
  ),
};
