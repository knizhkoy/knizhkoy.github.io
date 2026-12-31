// Листы А4 для страницы «ВПР по географии 5 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprgeo5-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprgeo5.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 169;
const SER = '#777';

// Задания 7–9 образуют один печатный блок; план 160 мм, 1 единица SVG = 1 мм.
function taskBlock(tasks,strok,answers=false){return y0=>{
 const out=[];let y=y0+4.5;
 const para=(txt,o={})=>{const a=abzacD(txt,14,y,SHIR,4.5,o);out.push(...a.chasti);y=a.niz+1;};
 for(const t of tasks){
   if(answers){para(t.type+'. '+t.displayAnswer+' ('+ballySlovo(t.points)+')',{c:OTV});if(!t.auto){for(const step of t.steps)if(step!==t.displayAnswer)para(step);para(t.criteria);}continue;}
   para(t.type+'. '+t.prompt.replace(' На экране длина подписана.','')+' ('+ballySlovo(t.points)+')');
   if(t.svgType&&(!['8','9'].includes(t.type))){
     const w=t.svgType==='plan'?160:['world','crust'].includes(t.svgType)?169:t.svgType==='tree'?114:82;
     const z=svgNaList(svgZadaniya(t,{print:true}),14,y-2,w);out.push(...z.chasti);y=z.niz+5;
   }
   if(t.table){
     const widths=t.table[0].length===3?[56,56,57]:[125,44];
     const z=tablica(14,y-3,widths,t.type==='4'?14:10,t.table,{size:4.5,levyy:[0],shapka:11});out.push(...z.chasti);y=z.niz+5;
   }
   if(t.options&&t.mode!=='bank'){
     if(t.options.every(o=>o.length<36)){for(let i=0;i<t.options.length;i+=2){const a=abzacD((i+1)+') '+t.options[i],14,y,80,4.5);out.push(...a.chasti);const b=t.options[i+1]?abzacD((i+2)+') '+t.options[i+1],102,y,80,4.5):a;if(b!==a)out.push(...b.chasti);y=Math.max(a.niz,b.niz)+1;}}
     else t.options.forEach((o,i)=>para((i+1)+') '+o));
   }
   if(t.mode!=='bank'){const m=mestoOtveta(18,y,192,t.auto?0:strok);out.push(...m.chasti);y=m.niz+7;}
   else y+=2;
 }
 return {chasti:out,niz:y};
};}
function fillBottom(l){const last=Math.max(...l.filter(x=>x.t!==undefined).map(x=>Number(x.y)||0),0);if(last>0&&last<235){let y=last+14;l.push(levo('Черновик и место для дополнений',14,y,4.5,{zhirno:true}));for(let k=y+8;k<268;k+=8)l.push(liniya(14,k,196,k,0.2,'#999'));l.push(levo('Проверь ответы перед переходом к следующему листу.',14,276,4.2));}return l;}
function listyVarianta(vi,strok){
 const all=gotovyyVariant(vi);const first=all.slice(0,6).map(t=>taskBlock([t],strok));first.push(taskBlock(all.slice(6,9),strok));const second=all.slice(9).map(t=>taskBlock([t],strok));
 return [first,second].flatMap((bs,i)=>stranicy(shapkaVarianta(`ВПР · География · Вариант ${vi+1} · Часть ${i+1}`,'На эту часть 45 минут. Разрешены атлас и простой калькулятор.'),bs,{niz:280,mezh:4,bolshe:28}));
}
const variantyPages=[0,1,2,3].flatMap(vi=>prostorno(n=>listyVarianta(vi,n),3,1).map(l=>()=>fillBottom(l)));
const answerPages=[0,1,2,3].flatMap(vi=>listyOtvetov(gotovyyVariant(vi).map(t=>t.type==='13'?{...t,displayAnswer:t.steps.join(' ')}:t),{nazv:`Ответы и баллы · Вариант ${vi+1}`,pod:'Максимум 18 баллов · 0–4: «2», 5–9: «3», 10–15: «4», 16–18: «5»',itog:'Твой итог: ____ из 18 баллов · отметка: ____',klyuch:`Ключ к варианту ${vi+1}`,chist:s=>String(s).replace(/^(\d\d+) \(.*$/,'$1')}).map(l=>()=>l));

// Бланк «Мои баллы» (16 заданий)
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 5 класс',
    'Отмечай баллы за каждый пробный вариант и следи за ростом'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, , pts]) => [num, topic, pts, '', '', '', '']),
    ['Итог', 'Всего за работу', '18', '', '', '', ''],
  ];
  const tb = tablica(12, 33, [14, 100, 16, 14, 14, 14, 14], 9.8, rows, {
    size: 3.4,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 6, 224);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (ВПР 2027):', 18, scaleY + 9, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–9: «3» · 10–15: «4» · 16–18: «5»', 18, scaleY + 19, 4.2, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: ______________________________', 18, scaleY + 32, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами по географии 5 класса
const listPamyatka = () => pamyatka('Памятка · География 5 класс', [
  ['Материки и океаны', [
    'Материки: Евразия, Африка, Северная Америка, Южная Америка.', 'Антарктида, Австралия.',
    'Тихий, Атлантический, Индийский, Северный Ледовитый и Южный океаны.',
  ]],
  ['План местности и масштаб', [
    'Встань лицом вниз по течению (по стрелке).', 'Справа – правый берег, слева – левый.',
    ['расстояние на местности = (см на плане) · (метров в 1 см)'],
  ]],
  ['Градусная сеть', [
    'Параллели идут с запада на восток. Широта от 0° до 90° к северу или югу.',
    'Меридианы идут с севера на юг (отсчёт долготы от 0° до 180° в. д. и з. д.).',
    ['1° дуги меридиана ≈ 111 км', 'одно полушарие: вычитай · разные: складывай'],
  ]],
  ['Равноденствия и солнцестояния', [
    '21 марта и 23 сентября – Солнце в зените над экватором, день равен ночи (12 ч).',
    'В июньское солнцестояние Солнце в зените над Северным тропиком.', 'В декабрьское – над Южным тропиком.',
  ]],
  ['Крупные формы рельефа', [
    'Высочайшие горы – Гималаи, длиннейшие на суше – Анды.', 'Между Европой и Азией – Уральские горы.',
    'Крупнейшая низменность – Амазонская.', 'В России есть Восточно-Европейская и Западно-Сибирская равнины.',
  ]],
  ['Внутреннее строение Земли', [
    'Снаружи внутрь: 1) земная кора, 2) мантия, 3) внешнее ядро, 4) внутреннее ядро.',
    'Материковая кора: осадочный, гранитный, базальтовый слои.', 'Океаническая кора – без гранитного слоя.',
  ]],
  ['Шкала перевода баллов (максимум 18 баллов)', [
    ['0–4: «2» · 5–9: «3» · 10–15: «4» · 16–18: «5»'],
  ]],
], { size: 4.8, verh: 33, niz: 280 });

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
  const tb = tablica(12, 36, [26, 136, 24], 24, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 200);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Занимайся 2–3 раза в неделю по 35–40 минут с атласом 5 класса.',
    '2. После каждого варианта выписывай номера с ошибками в бланк «Мои баллы».',
    '3. Потренируйся определять берег реки, стороны горизонта и координаты.',
    '4. На 6-й неделе реши полный вариант за два урока по 45 минут.',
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

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">5 класс</text>`;

export const NABORY = {
  vprgeo5: nabor(
    'vpr-po-geografii-5-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по географии 5 класс: 4 варианта',
        alt: 'четыре полных варианта с планами местности и местом для ответов',
        t: '4 варианта для печати',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по географии 5 класс: ответы и баллы',
        alt: 'ключи и шкала перевода баллов к четырём вариантам',
        t: 'Ответы и баллы к четырём вариантам',
        listy: listy(...answerPages),
      },
      {
        id: 'blank',
        n: 'ВПР по географии 5 класс: бланк «Мои баллы»',
        alt: 'таблица баллов по 16 заданиям и шкала отметки',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по географии 5 класс: памятка с правилами',
        alt: 'главные правила по географии 5 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по географии 5 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 5 класс', 'география: варианты', iconSvg]
  ),
};
