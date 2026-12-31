// Наборы печатных листов А4 для страницы «ВПР по русскому языку 5 класс 2027».
// Использует listy и dva из chasti-lista.mjs / shkola-listy.mjs. Без URL сайта внизу листов.
import { PLAN_6_NEDEL, TASKS_META, buildVariant, pointsLabel } from '../../site/js/engine/vpru5.js';
import { abzac, bezPovtorov, levo, liniya, listy, OTV, pamyatka, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, shapkaVarianta, stranicy } from './vpr-potok.mjs';

const SHIR = 172;

// Вариант: тексты печатаются целиком, под каждым заданием – место для ответа.
const naListe = (s) => String(s ?? '').replace(/: нажми на ударную гласную букву/, '');
const blok = (t, ...kuski) => (y0) => {
  const out = []; let y = y0 + 3.2;
  const para = (s, o = {}) => { for (const k of String(s).split('\n')) { const a = abzacD(k, o.x ?? 14, y, o.w ?? 178, o.size ?? 4.4, o); out.push(...a.chasti); y = a.niz + 0.8; } };
  const linii = (n) => { y += 2.5; for (let k = 0; k < n; k++) { out.push(liniya(14, y + 1, 194, y + 1, 0.2, '#999')); y += 7.4; } y -= 2; };
  for (const k of kuski) k({ para, linii });
  return { chasti: out, niz: y };
};
const uslovie = (t, dop = '') => ({ para }) => para(`${t.num}. ${naListe(t.prompt)}${dop} (${pointsLabel(t.max)})`, { zhirno: true });
function listyVarianta(vi) {
  const { tasks } = buildVariant(vi, vi, vi, `Вариант ${vi + 1}`);
  const n = (k) => tasks.find((x) => x.num === k);
  const polya = (t) => (t.fields ?? []).map((f, i) => ({ para, linii }) => { para(`${i + 1}) ${f.prompt ?? f.label}`, { size: 4.2 }); linii(f.rows + 1); });
  const ch1 = [
    blok(n(1), uslovie(n(1)), ({ para }) => para(n(1).context, { size: 4.7, shag: 7 }), ({ linii }) => linii(11)),
    blok(n(2), uslovie(n(2)), ...polya(n(2))),
    blok(n(3), uslovie(n(3)), ({ para }) => para(`«${n(3).context}»`, { size: 4.4 }), ...polya(n(3)).map((k) => k)),
    blok(n(4), uslovie(n(4)), ({ para }) => para(n(4).words.map((w) => w.w).join(',   '), { size: 5 })),
  ];
  const ch2 = [
    blok(n(5), ({ para }) => para('Прочитай текст и выполни задания 5–10.', { size: 4.2 }), ({ para }) => para(n(5).context, { size: 4.4, shag: 6.4 })),
    blok(n(5), uslovie(n(5)), ({ linii }) => linii(5)),
    blok(n(6), uslovie(n(6)), ({ linii }) => linii(1)),
    blok(n(7), uslovie(n(7)), ({ linii }) => linii(3)),
    blok(n(8), uslovie(n(8)), ...(n(8).fields ?? []).map((f) => ({ para, linii }) => { para(f.label, { size: 4.2 }); linii(1); })),
    blok(n(9), uslovie(n(9)), ({ linii }) => linii(4)),
    blok(n(10), uslovie(n(10)), ({ linii }) => linii(1)),
  ];
  return [ch1, ch2].flatMap((b, i) => stranicy(shapkaVarianta(`ВПР · Русский язык · 5 класс · Вариант ${vi + 1} · Часть ${i + 1}`, 'По описанию ВПР 2027 года. На эту часть 45 минут.'), b, { niz: 280, mezh: 4, bolshe: 14 }));
}
const variantyPages = [0, 1, 2, 3].flatMap((vi) => listyVarianta(vi).map((l) => () => l));
const otvetyPages = [0, 1, 2, 3].flatMap((vi) => listyOtvetov(
  buildVariant(vi, vi, vi, '').tasks.map((t) => ({ type: String(t.num), points: t.max, auto: t.kind === 'auto', displayAnswer: t.kind === 'auto' ? t.answer : t.sample })),
  { nazv: `Ответы и баллы · Вариант ${vi + 1}`, pod: 'Максимум 35 баллов · 0–17: «2», 18–23: «3», 24–29: «4», 30–35: «5»', itog: 'Твой итог: ____ из 35 баллов · отметка: ____', klyuch: `Ключ к варианту ${vi + 1}` },
).map((l) => () => l));

function pamyatkaSheet() {
  return [
    ...pamyatka('Памятка: ВПР по русскому языку, 5 класс (2027)', [
      ['Устройство работы', [
        '10 заданий базового уровня, 2 части по 45 минут, всего 35 баллов.',
        ['0–17 б. – «2»   18–23 б. – «3»   24–29 б. – «4»   30–35 б. – «5»'],
      ]],
      ['Часть 1 (№ 1–4)', [
        '№ 1 (9 б.): списывание 90–100 слов. Проверь корни, приставки, -тся/-ться, запятые и прямую речь.',
        '№ 2 (9 б.): 3 разбора (фонетический, морфологический, синтаксический).',
        '№ 3 (3 б.): найди все грамматические основы, определи простое или сложное предложение.',
        '№ 4 (2 б.): ударения – звони́т, то́рты, ба́нты, щаве́ль, свёкла, догово́р, включи́т.',
      ]],
      ['Часть 2 (№ 5–10)', [
        '№ 5 (3 б.): раздели текст на абзацы (микротемы) и запиши план из 3–4 пунктов.',
        '№ 6 (1 б.): найди номер предложения с главной мыслью текста.',
        '№ 7 (2 б.): дай полный грамотный ответ на вопрос по содержанию.',
        '№ 8–9 (2 и 3 б.): значение слова, синонимы/антонимы, прямое и переносное значение.',
        '№ 10 (1 б.): повествование (действия), описание (признаки), рассуждение (причины).',
      ]],
      ['Главные орфограммы и знаки', [
        'Проверяемая гласная в корне: подбери однокоренное слово с ударением.',
        'Чередование в корне: -лаг-/-лож-, -раст-/-рос-, -бер-/-бир-, -гар-/-гор-.',
        'Непроизносимые согласные: солнце, лестница, праздник, здравствуй.',
        'Предлоги со словами пишутся раздельно, приставки – слитно.',
        'Запятая ставится между частями сложного предложения перед «и», «а», «но», «поэтому», «чтобы».',
        'Перед одиночным союзом «и» между однородными членами запятая не ставится.',
      ]],
      ['Частые ударения (№ 4)', [
        'Существительные: то́рты, ба́нты, ша́рфы, кра́ны, догово́р, катало́г, щаве́ль, алфави́т, свёкла.',
        'Прилагательные: краси́вее, ку́хонный, сли́вовый, гру́шевый.',
        'Глаголы: звони́т, включи́т, повтори́т, балова́ть, начала́, поняла́, взяла́, ждала́, звала́.',
      ]],
    ], { size: 4.5, verh: 34, niz: 280 }),
  ];
}

function planAndBlankSheet() {
  const out = [
    ...zagolovok('План на 6 недель и бланк «Мои баллы»', 'Отмечай готовые недели и записывай баллы по каждому номеру'),
  ];
  let y = 34;
  PLAN_6_NEDEL.forEach((s) => {
    const a = abzac(s, 12, y, SHIR, 4.3);
    out.push(...a.chasti);
    y = a.niz + 2.5;
  });
  const rows = [
    ['Номер', 'Макс.', 'Вар. 1', 'Вар. 2', 'Вар. 3', 'Вар. 4'],
    ...TASKS_META.map((m) => [`№ ${m.num}`, String(m.max), '', '', '', '']),
    ['Итого', '35', '', '', '', ''],
  ];
  const tbl = tablica(12, Math.max(y + 4, 128), [28, 22, 30, 30, 30, 32], 10.5, rows, { shapka: 10, levyy: [0], size: 4.2, shs: 4.2 });
  out.push(...tbl.chasti);
  out.push(levo('Твоя цель: набрать от 24 баллов («4») или от 30 баллов («5»).', 12, Math.min(tbl.niz + 8, 276), 4.2));
  return out;
}

const rawList = [
  { id: 'varianty', n: 'ВПР по русскому языку 5 класс: 4 варианта А4', alt: 'четыре варианта с текстами и строчками для ответов', t: '4 варианта с текстами', listy: listy(...variantyPages) },
  { id: 'otvety', n: 'ВПР по русскому языку 5 класс: ответы ко всем вариантам', alt: 'полные образцы ответов и баллы', t: 'Ответы к четырём вариантам', listy: listy(...otvetyPages) },
  { id: 'pamyatka', n: 'Памятка ВПР русский язык 5 класс 2027', alt: 'правила по всем 10 заданиям и шкала перевода баллов', t: 'Памятка по правилам', listy: listy(pamyatkaSheet) },
  { id: 'plan-ballov', n: 'План подготовки на 6 недель и бланк баллов', alt: 'расписание повторения и таблица «Мои баллы»', t: 'План и бланк баллов', listy: listy(planAndBlankSheet) },
];

bezPovtorov(rawList);

export const NABORY = {
  vpru5: nabor(
    'vpr-po-russkomu-yazyku-5-klass',
    rawList,
    [0, 2, 3, '#2a5db0'],
    ['ВПР русский 5 класс', '2027 год · 10 заданий', `<rect x="20" y="22" width="80" height="54" rx="4" fill="#ffe27a" stroke="#222" stroke-width="1.6"/>${T('ВПР 2027', 60, 46, 12, {})}${T('35 б.', 60, 65, 11, { c: OTV })}`],
  ),
};
