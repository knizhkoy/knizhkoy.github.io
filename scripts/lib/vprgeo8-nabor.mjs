// Листы А4 для страницы «ВПР по географии 8 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprgeo8-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprgeo8.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 169;
const SER = '#777';

// Убираем редкий символ ‰ на печатных листах (заменяем на «на 1000 чел.»)
const bezRedkih = (s) => String(s ?? '').replace(/‰/g, 'на 1000').replace(/→/g, '-').replace(/км²/g,'кв. км');

function block(tasks,strok){return y0=>{
 const out=[];let y=y0+4.5;
 function para(txt,o={}){const a=abzacD(bezRedkih(txt),14,y,SHIR,4.5,o);out.push(...a.chasti);y=a.niz+1;}
 for(const t of tasks){
   para(t.type+'. '+t.prompt+' ('+ballySlovo(t.points)+')');
  if(t.svgType&&!['9','11'].includes(t.type)){const w=t.svgType==='strata'?100:t.svgType==='climato'?146:169;const z=svgNaList(svgZadaniya(t),14,y-2,w);out.push(...z.chasti);y=z.niz+5;}
  if(t.table){const col=t.table[0].length, widths=col===4?[42,42,42,43]:col===3?[91,39,39]:t.type==='3'?[84,85]:[105,64];const z=tablica(14,y-3,widths,t.type==='14'?14:col===4?14:12,t.table,{size:4.5,levyy:[0],shapka:15});out.push(...z.chasti);y=z.niz+8;}
  if(t.options){if(t.options.every(o=>o.length<=35)){for(let i=0;i<t.options.length;i+=2){const a=abzacD((i+1)+') '+t.options[i],14,y,80,4.5);out.push(...a.chasti);const b=t.options[i+1]?abzacD((i+2)+') '+t.options[i+1],102,y,80,4.5):a;if(b!==a)out.push(...b.chasti);y=Math.max(a.niz,b.niz)+1;}}else t.options.forEach((o,i)=>para((i+1)+') '+o));}
  const m=mestoOtveta(18,y,192,t.auto?0:strok);out.push(...m.chasti);y=m.niz+8;
 }
 return {chasti:out,niz:y-6};
};}
function fillBottom(l){const last=Math.max(...l.filter(x=>x.t!==undefined).map(x=>Number(x.y)||0),0);if(last>0&&last<235){const y=last+14;l.push(levo('Черновик и место для дополнений',14,y,4.5,{zhirno:true}));for(let k=y+8;k<268;k+=8)l.push(liniya(14,k,196,k,0.2,'#999'));l.push(levo('Проверь ответы перед переходом к следующим заданиям.',14,276,4.2));}return l;}
function listyVarianta(vi,strok){const all=gotovyyVariant(vi);const first=all.slice(0,7).map(t=>block([t],strok));first.push(block(all.slice(7,9),strok));const second=[block(all.slice(9,11),strok),...all.slice(11).map(t=>block([t],strok))];return [first,second].flatMap((bs,i)=>stranicy(shapkaVarianta(`ВПР · География · 8 класс · Вариант ${vi+1} · Часть ${i+1}`,'На эту часть 45 минут; разрешены атлас и простой калькулятор.'),bs,{niz:280,mezh:4,bolshe:26}));}
const variantyPages=[0,1,2,3].flatMap(vi=>prostorno(n=>listyVarianta(vi,n),3,1).map(l=>()=>fillBottom(l)));
const answerPages=[0,1,2,3].flatMap(vi=>listyOtvetov(gotovyyVariant(vi).map(t=>({...t,displayAnswer:bezRedkih(t.auto?t.displayAnswer:`${String(t.displayAnswer).replace(/[.\s]*$/,'.')} Оценка: ${t.criteria??'1 балл – верный ответ с объяснением.'}`)})),{nazv:`Ответы и баллы · Вариант ${vi+1}`,pod:'Максимум 19 баллов · 0–5: «2», 6–10: «3», 11–16: «4», 17–19: «5»',itog:'Твой итог: ____ из 19 баллов · отметка: ____',klyuch:`Ключ к варианту ${vi+1}`}).map(l=>()=>l));

function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 8 класс',
    'Записывай баллы после каждого пробного варианта и смотри на свой рост'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Ит.', 'Всего за работу', '19', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [14, 96, 16, 15, 15, 15, 15], 11.4, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 7, 240);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 9, 4.1, { zhirno: true, c: OTV }));
  out.push(levo('0–5: «2» · 6–10: «3» · 11–16: «4» · 17–19: «5»', 18, scaleY + 19, 4.2, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: ________________________', 18, scaleY + 30, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами 8 класса
const listPamyatka = () => pamyatka('Памятка · География 8 класс', [
  ['Часовые зоны России', [
    'При движении на восток прибавляй разницу часовых зон.',
    ['Екатеринбург МСК+2 · Новосибирск МСК+4 · Владивосток МСК+7'],
  ]],
  ['Природные ресурсы', [
    'Неисчерпаемые: ветер, солнце, приливы.', 'Возобновляемые: лес, почва, рыба. Невозобновляемые: нефть, руда.',
  ]],
  ['Геологический разрез и рельеф', [
    'При ненарушенном залегании нижний слой древнее верхнего.', 'На плите древний фундамент покрыт осадочным чехлом.',
  ]],
  ['Климат и погода', [
    'Циклон (Ц): низкое давление, часто облака и осадки.', 'Антициклон (А): высокое давление, обычно ясно.',
    ['Коэффициент увлажнения K = осадки : испаряемость'],
  ]],
  ['Реки и почвы России', [
    'Половодье – ежегодный длительный сезонный подъём воды.', 'Паводок – краткий подъём уровня воды после дождя или таяния снега.',
    'Чернозёмы характерны для степей и лесостепей.', 'Подзолистые почвы формируются под хвойными лесами.',
  ]],
  ['Население России', [
    ['Естественный прирост = рождаемость − смертность'],
    ['Плотность населения = численность : площадь (чел./км²)'],
  ]],
  ['Шкала перевода баллов (всего 19 баллов)', [
    ['0–5: «2» · 6–10: «3» · 11–16: «4» · 17–19: «5»'],
  ]],
], { size: 4.5, verh: 33, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ВПР 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 36, [28, 134, 24], 24, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 200);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 3 раза в неделю по 35–40 минут с атласом 8 класса.',
    '2. После каждого варианта выписывай номера с ошибками в бланк «Мои баллы».',
    '3. Особо проверь задачи на часовые зоны (№ 3) и климатограммы (№ 10–11).',
    '4. На 6-й неделе реши один полный вариант за 90 минут без подсказок.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, 172, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей работы: ____________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">8 класс</text>`;

export const NABORY = {
  vprgeo8: nabor(
    'vpr-po-geografii-8-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по географии 8 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по географии 8 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы к четырём вариантам',
        listy: listy(...answerPages),
      },
      {
        id: 'blank',
        n: 'ВПР по географии 8 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по географии 8 класс: памятка с правилами',
        alt: 'основные правила по географии 8 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по географии 8 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 8 класс', 'география: варианты', iconSvg]
  ),
};
