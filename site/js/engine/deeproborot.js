import {slova, oshibki, sluchai} from './deeproborot-slova.js';

const cap = s => s[0].toUpperCase()+s.slice(1);
const norm = s => String(s??'').toLowerCase().replace(/ё/g,'е').replace(/[,.!?«»]/g,' ').trim().replace(/\s+/g,' ');
export const mesta = ['В начале','В середине','В конце'];
export function razbor(row) {
  const {ger,dep,who,main,sv,pos}=row;
  const group=[row.prefix,ger,dep].filter(Boolean).join(' '), verb=main.split(' ')[0];
  const left=[ '',cap(who),cap(who)+' '+main ][pos];
  const right=[who+' '+main,main,''][pos];
  const phrase=pos ? group : cap(group);
  const sentence=[left,phrase,right].filter(Boolean).join(', ')+'.';
  const why=[
    `Оборот открывает предложение. Запятая после «${dep.split(' ').slice(-1)[0]}» отделяет его от основной части.`,
    `Оборот стоит между «${who}» и «${verb}». Выделяем его с двух сторон.`,
    `Оборот завершает предложение. Ставим запятую перед «${group.split(' ')[0]}». После оборота стоит точка.`
  ][pos];
  const question=sv?'что сделав?':'что делая?';
  const vid=sv?'совершенный':'несовершенный';
  return {...row,verb,group,phrase,left,right,sentence,why,question,vid};
}
export const razbory=slova.map(razbor);
export function poisk(query,where='all') {
  const key=norm(query);
  if(!key && String(query??'').trim()) return [];
  return razbory.filter(r=>(where==='all'||String(r.pos)===where) &&
    (norm(r.sentence).includes(key)||norm(r.inf).startsWith(key)));
}

// В разметку попадают только записи словаря.
export function pokaz(r) {
  if(!r) return 'Совпадений нет. Выберите все позиции и введите слово из списка, например «маяк».';
  const {phrase,verb,ger,who,why,question,vid,inf,dep}=r;
  const comma='<b class="deeproborot-comma">,</b> ';
  const marked=s=>s.split(' ').map(w=>w===verb?`<strong class="deeproborot-verb">${w}</strong>`:w).join(' ');
  const underline=phrase.split(' ').map(w=>w.toLowerCase()===ger?`<b>${w}</b>`:w).join(' ');
  const part=`<span class="deeproborot-line">${underline}</span>`;
  const dependents=[r.prefix,dep].filter(Boolean).map(s=>'«'+s+'»').join(' и ');
  return `<div class="deeproborot-sentence">${[marked(r.left),part,marked(r.right)].filter(Boolean).join(comma)}.</div>
    <div>От глагола «${verb}» задаём вопрос «${question}». Деепричастие <b>${ger}</b> (${inf}, ${vid} вид). ${!r.prefix && !dep.includes(' ') ? 'Зависимое слово' : 'Зависимые слова'} – ${dependents}.</div>
    <div><b>Кто делает оба действия?</b> ${cap(who)}. Проверка двумя глаголами – «${who} ${r.action}» и «${who} ${verb}».</div>
    <div>${why}</div>`;
}

export const temy=['Запятые','Границы оборота','Вид и вопрос','Кто делает оба действия','Особые случаи'];
function task(theme,pole,vopros,answer,wrong,h,karta,index) {
  const v=wrong.map(t=>({t,verno:false,h}));
  v.splice((index*7+Math.floor(index/4)+theme)% (v.length+1),0,{t:answer,verno:true,h:''});
  return {theme,pole,vopros,v,karta};
}
const noCommas=s=>s.replace(/,/g,'');
export const zadachi=razbory.flatMap((r,i)=>{
  const {sentence,group,ger,dep,verb,pos,vid,question,phrase,left,right}=r;
  const plain=noCommas(sentence);
  const wrong=pos===1?[left+' '+phrase+', '+right+'.',left+', '+phrase+' '+right+'.']:
    [plain,plain.replace(phrase,phrase.replace(' ', ', '))];
  const card=pokaz(r);
  return [
    task(0,plain,'Выбери верную расстановку запятых.',sentence,wrong,
      `Найди все слова, которые зависят от «${ger}». Выдели всю группу целиком.`,card,i),
    task(1,sentence,'Найди весь деепричастный оборот.',group,[ger,r.prefix?ger+' '+dep:dep],
      `От «${verb}» задай вопрос «${question}». Возьми деепричастие вместе с зависимыми словами.`,card,i),
    task(2,sentence,`Определи вид и вопрос к слову «${ger}».`,vid+' – '+question,
      [r.sv?'несовершенный – что делая?':'совершенный – что сделав?','это причастие – какой?'],
      `Вернись к глаголу «${r.inf}». Он отвечает на вопрос «что делать?» или «что сделать?»`,card,i)
  ];
});
oshibki.forEach(([start,bad,good,subject],i)=>{
  const fixed=start+', '+good+'.', error=start+', '+bad+'.';
  const reason=`В ошибочной фразе подлежащее – «${subject}». Получается, что действие «${start.toLowerCase()}» приписано этому предмету или явлению.`;
  zadachi.push(task(3,start+'…','Выбери продолжение, в котором оба действия выполняет один и тот же человек или одни и те же люди.',good,[bad],reason,
    `<b>${fixed}</b><div>Ошибка в предложении «${error.slice(0,-1)}». ${reason}</div>`,i));
});
sluchai.forEach(([s,part,reason],i)=>{
  const yes='Нужны запятые или одна запятая', no='Запятых нет', flag=s.includes(',');
  zadachi.push(task(4,noCommas(s)+'.',`Нужно ли обособить «${part}» в этом предложении?`,
    flag?yes:no,[flag?no:yes],'Проверь, есть ли отдельное действие. Вспомни об устойчивых выражениях.',
    `<b>${s}.</b> ${reason}`,i));
});

export function seriya(theme='all',count=10) {
  const pool=zadachi.filter(q=>theme==='all'||String(q.theme)===theme);
  for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  const seen=new Set();
  return pool.filter(q=>{
    const key=norm(q.pole);
    if(seen.has(key)) return false;
    seen.add(key); return true;
  }).slice(0,count);
}
