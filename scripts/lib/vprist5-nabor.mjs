// Листы А4 для страницы «ВПР по истории 5 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { CONCEPTS_TABLE, META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprist5-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprist5.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 169;
const SER = '#777';

function block(t,strok,answers=false){return y0=>{
 const out=[];let y=y0+4.5;
 const para=(txt,o={})=>{for(const line of String(txt).split('\n')){const a=abzacD(line,14,y,SHIR,4.5,o);out.push(...a.chasti);y=a.niz+1;}};
 const draw=()=>{const w=t.svgType==='timeline'||t.svgType==='map'||t.svgType==='pickmap'||t.svgType==='monuments'?169:100;const r=svgNaList(svgZadaniya(t,{answers}),14,y-2,w);out.push(...r.chasti);y=r.niz+5;};
 if(answers){para(t.type+'. '+ballySlovo(t.points),{zhirno:true,c:OTV});para(t.displayAnswer,{c:OTV});if(t.svgType==='timeline'||t.svgType==='pickmap')draw();if(t.criteria)para(t.criteria);return {chasti:out,niz:y};}
 para(t.type+'. '+t.prompt.replace('На экране нажми по карте для каждой буквы. На листе поставь точки и подпиши их.','Поставь точки и подпиши их.').replace('Запиши номера делений в порядке А, Б или отметь их на рисунке.','Поставь отметки на ленте и подпиши А и Б.')+' ('+ballySlovo(t.points)+')');
 if(t.svgType)draw();
 if(t.options){
  if(t.options.every(o=>o.length<39)){for(let i=0;i<t.options.length;i+=2){const a=abzacD((t.optionLabels?t.optionLabels[i]:i+1)+') '+t.options[i],14,y,80,4.5);out.push(...a.chasti);const b=t.options[i+1]?abzacD((t.optionLabels?t.optionLabels[i+1]:i+2)+') '+t.options[i+1],102,y,80,4.5):a;if(b!==a)out.push(...b.chasti);y=Math.max(a.niz,b.niz)+1;}}
  else t.options.forEach((o,i)=>para((t.optionLabels?t.optionLabels[i]:i+1)+') '+o));
 }
 if(t.mode!=='map'&&t.mode!=='timeline'){const m=mestoOtveta(18,y,192,t.auto?0:strok);out.push(...m.chasti);y=m.niz+2;}
 else y+=2;
 return {chasti:out,niz:y};};}
function fillBottom(l){const last=Math.max(...l.filter(x=>x.t!==undefined).map(x=>Number(x.y)||0),0);if(last>0&&last<235){const y=last+14;l.push(levo('Черновик и дополнения к ответам',14,y,4.5,{zhirno:true}));for(let k=y+8;k<268;k+=8)l.push(liniya(14,k,196,k,0.2,'#999'));l.push(levo('Проверь, все ли задания на этом листе выполнены.',14,276,4.2));}return l;}
function listyVarianta(vi,strok){return stranicy(shapkaVarianta(`ВПР · История, 5 класс · Вариант ${vi+1}`,'На всю работу 45 минут. Дополнительные материалы не требуются.'),gotovyyVariant(vi).map(t=>block(t,strok)),{niz:280,mezh:4,bolshe:28});}
const variantyPages=[0,1,2,3].flatMap(vi=>prostorno(n=>listyVarianta(vi,n),4,2).map(l=>()=>fillBottom(l)));
const answerPages=[0,1,2,3].flatMap(vi=>stranicy(shapkaVarianta(`Ответы · Вариант ${vi+1}`,'Максимум 18 баллов. 0–4: 2 · 5–9: 3 · 10–13: 4 · 14–18: 5.'),gotovyyVariant(vi).map(t=>block(t,0,true)),{niz:280,mezh:4,bolshe:24}).map(l=>()=>l));

function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 5 класс',
    'Записывай баллы после каждого варианта и следи за своим ростом'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Итог', 'Всего за работу', '18', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [14, 96, 16, 15, 15, 15, 15], 15.6, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 10, 220);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 9, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–9: «3» · 10–13: «4» · 14–18: «5»', 18, scaleY + 20, 4.4, { zhirno: true }));
  out.push(levo('Какой номер повторю первым: ___________________________', 18, scaleY + 34, 4.0));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

const listPamyatka = () => pamyatka('Памятка · История 5 класс', [
  ['Счёт лет до н. э. и н. э.', [
    'Нулевого года на ленте времени нет. Даты до н. э. убывают к рубежу эр.',
    ['Одна эра: вычитаем. Разные эры: складываем и вычитаем 1.'],
    'От 753 г. до н. э. до 509 г. до н. э. прошло 244 года.', 'От 44 г. до н. э. до 476 г. н. э. прошло 519 лет.',
  ]],
  ['Главные реки Древнего Востока', [
    'Египет – Нил; Междуречье – Тигр и Евфрат.', 'Индия – Инд и Ганг; Китай – Хуанхэ и Янцзы.',
  ]],
  ['Ключевые понятия по странам', CONCEPTS_TABLE.map(([s, words]) => `${s}: ${words}.`)],
  ['Важные даты курса', [
    '776 г. до н. э. – первые Олимпийские игры в Греции.',
    '753 г. до н. э. – основание Рима; 509 г. до н. э. – начало Римской республики.',
    '490 г. до н. э. – Марафонская битва; 480 г. до н. э. – Саламинское сражение.',
    '334–324 гг. до н. э. – восточный поход Александра Македонского.',
    '476 г. н. э. – падение Западной Римской империи.',
  ]],
  ['Как писать ответы в заданиях 6–9', [
    'Отвечай прямо на вопрос: коротко, с точными фактами.',
    'В задании 6 ищи ответ прямо в тексте.', 'В задании 7 выбери страну, затем термин и объясни его смысл.',
  ]],
  ['Шкала перевода баллов (всего 18 баллов)', [
    ['0–4: «2» · 5–9: «3» · 10–13: «4» · 14–18: «5»'],
  ]],
], { size: 4.5, verh: 34, niz: 280 });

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
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 200);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться к работе:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 2–3 раза в неделю по 30 минут.',
    '2. После каждого варианта отмечай ошибки в бланке «Мои баллы».',
    '3. В задании 1 сначала определи эру обеих дат, потом считай.',
    '4. В заданиях 6–9 пиши коротко и ясно: 2–3 полных предложения.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, SHIR, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей работы: ____________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">5 класс</text>`;

export const NABORY = {
  vprist5: nabor(
    'vpr-po-istorii-5-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по истории 5 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для ответа',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по истории 5 класс: ответы ко всем вариантам',
        alt: 'ответы, образцы и баллы к четырём вариантам',
        t: 'Ответы и баллы к четырём вариантам',
        listy: listy(...answerPages),
      },
      {
        id: 'blank',
        n: 'ВПР по истории 5 класс: бланк «Мои баллы»',
        alt: 'таблица баллов по номерам и шкала перевода',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по истории 5 класс: памятка с правилами',
        alt: 'счёт лет до н. э., реки, понятия и даты на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по истории 5 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 5 класс', 'история: варианты', iconSvg]
  ),
};
