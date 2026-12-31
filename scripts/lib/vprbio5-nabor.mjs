// Листы А4 для страницы «ВПР по биологии 5 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprbio5-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprbio5.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 169;
const SER = '#777';

// Листы варианта: рисунки клетки/растения и автоматическая раскладка по страницам
function block(t,strok,answers=false){return (y0)=>{
  const out=[];let y=y0+4.5;
  function para(str,options={}){const a=abzacD(str,14,y,SHIR,4.5,options);out.push(...a.chasti);y=a.niz+1;}
  para(t.type+'. '+(answers?t.title:t.prompt)+' ('+ballySlovo(t.points)+')',{zhirno:true});
  if(t.svgType&&!answers){
    const w=['three','community','food','foodweb','scheme'].includes(t.svgType)?154:['cell','animalcell','plant','microscope','loupe'].includes(t.svgType)?90:(t.type==='5'?56:70);
    const r=svgNaList(svgZadaniya(t),18,y,w);out.push(...r.chasti);y=r.niz+5;
  }
  for(const p of t.parts){
    if(answers){para(p.label+'. '+p.displayAnswer.replace(/\.$/,'')+' ('+ballySlovo(p.points)+').',{c:OTV});if(!p.auto)para(p.criteria);continue;}
    para((t.parts.length>1?p.label+'. ':'')+p.prompt+' ('+ballySlovo(p.points)+')');
    if(p.table){const tb=tablica(14,y-3,[140,32],15,p.table,{size:4.5,levyy:[0],shapka:10});out.push(...tb.chasti);y=tb.niz+5;}
    if(p.options){
      if(p.options.every(o=>o.length<=40)){
        for(let i=0;i<p.options.length;i+=2){const a=abzacD((i+1)+') '+p.options[i],14,y,80,4.5);out.push(...a.chasti);const b=p.options[i+1]?abzacD((i+2)+') '+p.options[i+1],102,y,80,4.5):a;if(b!==a)out.push(...b.chasti);y=Math.max(a.niz,b.niz)+1;}
      }else for(let i=0;i<p.options.length;i++)para((i+1)+') '+p.options[i]);
    }
    const m=mestoOtveta(18,y,192,p.auto?0:strok);out.push(...m.chasti);y=m.niz+7;
  }
  return {chasti:out,niz:y-4};
};}
function listyVarianta(vi,strok){
  // части печатаются отдельно, как два урока.
  const all=gotovyyVariant(vi);
  return [all.slice(0,8),all.slice(8)].flatMap((ts,i)=>stranicy(
    shapkaVarianta(`ВПР · Биология · Вариант ${vi+1} · Часть ${i+1}`,'На эту часть отводится 45 минут.'),
    ts.map(t=>block(t,strok)),{niz:280,mezh:4,bolshe:28}
  ));
}
function dopMesto(l){
  const last=Math.max(...l.filter(x=>x.t!==undefined).map(x=>Number(x.y)||0),0);
  if(last>0&&last<235){
    const y=last+14;
    l.push(levo('Черновик и дополнения к ответам',14,y,4.5,{zhirno:true}));
    for(let k=y+8;k<266;k+=8)l.push(liniya(14,k,196,k,0.2,'#999'));
    l.push(levo('Проверь, все ли задания на этом листе выполнены.',14,276,4.2));
  }
  return l;
}
const variantyPages=[0,1,2,3].flatMap(vi=>prostorno(n=>listyVarianta(vi,n),3,1).map(l=>()=>dopMesto(l)));
const punkty=vi=>gotovyyVariant(vi).flatMap(t=>t.parts.map(p=>({type:t.parts.length>1?p.label:t.type,points:p.points,auto:p.auto,displayAnswer:p.displayAnswer,answer:p.answer,criteria:p.criteria,title:t.title})));
const answerPages=[0,1,2,3].flatMap(vi=>listyOtvetov(punkty(vi),{nazv:`Ответы и баллы · Вариант ${vi+1}`,pod:'Максимум 40 баллов · 0–10: «2», 11–21: «3», 22–32: «4», 33–40: «5»',itog:'Итог: ____ из 40 баллов · отметка: ____',klyuch:`Ключ к варианту ${vi+1}`}).map(l=>()=>l));

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 5 класс',
    'Записывай баллы после каждого пробного варианта и смотри на свой рост'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Итог', 'Всего за работу', '40', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [15, 95, 16, 15, 15, 15, 15], 10.1, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 246);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 8, 4.1, { zhirno: true, c: OTV }));
  out.push(levo('0–10: «2» · 11–21: «3» · 22–32: «4» · 33–40: «5»', 18, scaleY + 17, 4.1, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: __________________________', 18, scaleY + 23, 3.8));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами 5 класса
const listPamyatka = () => pamyatka('Памятка · Биология 5 класс', [
  ['Признаки живого', [
    'Дыхание, питание, выделение, рост, развитие.', 'Размножение, раздражимость, обмен веществ.',
  ]],
  ['Группы организмов', [
    'Растения (фотосинтез), Животные (готовая пища, движение), Грибы (грибница, нет хлорофилла), Бактерии (нет оформленного ядра).',
  ]],
  ['Увеличение микроскопа', [
    ['общее увеличение = окуляр · объектив'],
    'Пример: окуляр 10 и объектив 20 дают увеличение 200.',
  ]],
  ['Строение растительной клетки', [
    'Стенка защищает клетку и сохраняет форму. Мембрана регулирует обмен.', 'Ядро хранит наследственную информацию. Вакуоль содержит клеточный сок.', 'Цитоплазма – внутренняя среда. Хлоропласты участвуют в фотосинтезе.',
  ]],
  ['Фотосинтез и дыхание', [
    'На свету из воды и углекислого газа образуются органические вещества.', 'При фотосинтезе выделяется кислород.',
    'При дыхании организм получает энергию из органических веществ.',
  ]],
  ['Четыре среды обитания', [
    'Наземно-воздушная, водная, почвенная и организменная.',
  ]],
  ['Цепи питания', [
    ['растение (производитель) – травоядное – хищник'],
    'Бактерии и грибы – разрушители, возвращающие вещества в почву.',
  ]],
  ['Шкала перевода баллов (всего 40 баллов)', [
    ['0–10: «2» · 11–21: «3» · 22–32: «4» · 33–40: «5»'],
  ]],
], { size: 4.6, verh: 33, niz: 280 });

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
  const tb = tablica(12, 36, [28, 134, 24], 23, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 23 + 8, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 196);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 2–3 раза в неделю по 30 минут.',
    '2. После каждого варианта записывай номера с ошибками в бланк «Мои баллы».',
    '3. Повторяй термины: клетка, хлоропласт, фотосинтез, среда обитания, цепь питания.',
    '4. В развёрнутых ответах пиши вывод и объясняй причину.',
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

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#e6f5e2" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#1d7a37">5 класс</text>`;

export const NABORY = {
  vprbio5: nabor(
    'vpr-po-biologii-5-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по биологии 5 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по биологии 5 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы к 4 вариантам',
        listy: listy(...answerPages),
      },
      {
        id: 'blank',
        n: 'ВПР по биологии 5 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по биологии 5 класс: памятка с правилами',
        alt: 'основные правила по биологии 5 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по биологии 5 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#1d7a37'],
    ['ВПР 5 класс', 'биология: варианты', iconSvg]
  ),
};
