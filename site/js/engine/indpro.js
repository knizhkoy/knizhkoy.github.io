import {TOPICS,SUBJECTS,KINDS,SKILLS,CHECKS,QUIZ} from './indpro-slova.js';
export {TOPICS,SUBJECTS,KINDS,SKILLS,CHECKS,QUIZ};
export const topic=id=>TOPICS.find(x=>x.id===id)||TOPICS[0];
export function findTopics({grade=10,subject='',kind='',weeks=4,skill=''}={}){
 return TOPICS.filter(t=>t.grades.includes(Number(grade))&&(!subject||t.subject===subject)&&(!kind||t.kind===kind)&&t.weeks<=Number(weeks)&&(!skill||t.skill===skill));
}
export const clean=x=>String(x??'').trim().replace(/\s+/g,' ').replace(/\s+([,.!?;:])/g,'$1').replace(/\.{2,}/g,'.');
const plain=x=>clean(x).replace(/[.!?;:]+$/,'');
const sentence=x=>{const a=plain(x);return a?a+'.':'';};
export const FIELDS=[['relevance','Актуальность'],['goal','Цель'],['tasks','Задачи'],['object','Объект'],['focus','Предмет'],['hypothesis','Гипотеза или предположение'],['methods','Методы'],['use','Практическая польза']];
export function defaults(t){
 const methods=t.kind==='Исследование'?'Сравнение, наблюдение или расчёт по плану темы':t.kind==='Опрос'?'Добровольный анонимный опрос и подсчёт ответов':t.kind==='Справочник'?'Поиск, проверка и классификация сведений':t.kind==='Мероприятие'?'Планирование, пробное проведение и анализ': 'Проектирование, изготовление и проверка результата';
 return {relevance:'Вопрос «'+t.question+'» важен для понимания темы «'+t.title+'». Его можно проверить на доступных учебных материалах.',goal:t.goal,tasks:t.tasks.join('\n'),object:t.object,focus:t.focus,hypothesis:t.hypothesis,methods,use:'Результат проекта ('+t.product+') можно использовать для объяснения темы и проверки собственных выводов.'};
}
export function intro(t,answers={},length='medium'){
 const base=defaults(t),a={};for(const [key] of FIELDS)a[key]=clean(answers[key])?answers[key]:base[key];
 const ts=String(a.tasks).split(/\n|;/).map(x=>plain(x).replace(/^\d+[.)]\s*/, '')).filter(Boolean);if(!ts.length)ts.push(...t.tasks);
 const list=ts.map((v,i)=>(i+1)+'. '+sentence(v)).join('\n');
 const pairs=[['Актуальность',sentence(a.relevance)],['Цель',sentence(a.goal)],['Задачи',list],['Объект',sentence(a.object)],['Предмет',sentence(a.focus)],['Гипотеза или предположение',sentence(a.hypothesis)],['Методы',sentence(a.methods)],['Практическая польза',sentence(a.use)]];
 if(length==='short')return pairs.map(([k,v])=>k+': '+v.replace(/\n/g,' ')).join('\n');
 const body=pairs.map(([k,v])=>k+(k==='Задачи'?':\n':': ')+v).join('\n\n');
 return length==='long'?'Введение\nТема: '+t.title+'\nВопрос проекта: '+t.question+'\n\n'+body+'\n\nПлан проверки: '+sentence(t.check)+'\nИсточники для поиска: '+sentence(t.source):'Введение\nТема: '+t.title+'\n\n'+body;
}
export function topicText(t){return ['Тема: '+t.title,'Предмет: '+t.subject,'Класс: '+t.grades.join(' и '),'Вид: '+t.kind,'Вопрос: '+t.question,'Цель: '+sentence(t.goal),'Задачи:\n'+t.tasks.map((s,i)=>(i+1)+'. '+sentence(s)).join('\n'),'Предположение: '+sentence(t.hypothesis),'Результат: '+t.product,'Как проверить: '+sentence(t.check),'Источники: '+t.source,'Трудность: '+t.difficulty].join('\n\n');}
const DAY=86400000;
const parseDate=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s?+d:null;};
const iso=t=>new Date(t).toISOString().slice(0,10);
export const date=s=>String(s).split('-').reverse().join('.');
export const STAGES=['Уточнить тему и требования школы','Сформулировать вопрос, цель и задачи','Подобрать и проверить источники','Выбрать способ проверки, подготовить материалы','Выполнить наблюдения, расчёты или разработку','Обработать результаты и проверить их','Доработать продукт проекта','Написать основную часть и выводы','Оформить текст, источники и приложения','Подготовить речь, проверить готовность к защите'];
export function plan(end,weeks){
 const e=parseDate(end),n=Number(weeks);if(e===null||!Number.isInteger(n)||n<1||n>52)throw Error('Укажите настоящую дату защиты и срок от 1 до 52 недель.');
 const start=e-(n*7-1)*DAY;
 return Array.from({length:n},(_,i)=>{
  const tasks=STAGES.filter((_,j)=>(j===STAGES.length-1?n-1:Math.floor(j*n/STAGES.length))===i);
  return {week:i+1,from:iso(start+i*7*DAY),to:iso(start+(i*7+6)*DAY),tasks:tasks.length?tasks:['Продолжить текущий этап и записать промежуточный результат']};
 });
}
export function planText(end,weeks){return 'План подготовки проекта к защите '+date(end)+'\n\n'+plan(end,weeks).map(r=>'Неделя '+r.week+' ('+date(r.from)+' – '+date(r.to)+')\n'+r.tasks.map(sentence).join('\n')).join('\n\n');}
export const checklist=ids=>({done:CHECKS.filter((_,i)=>ids.includes(i)),remaining:CHECKS.filter((_,i)=>!ids.includes(i))});
export function checklistText(ids){const c=checklist(ids);return 'Проверка оформления: '+c.done.length+' из '+CHECKS.length+'\n\nВыполнено:\n'+(c.done.join('\n')||'Нет отметок')+'\n\nОсталось:\n'+(c.remaining.join('\n')||'Все пункты отмечены')+'\n\nСверьте список с положением своей школы.';}
const need=(v,label)=>{const a=plain(v);if(!a)throw Error('Заполните поле «'+label+'».');return a;};
const year=v=>{const a=need(v,'Год');if(!/^\d{4}$/.test(a)||Number(a)<1000)throw Error('Укажите год четырьмя цифрами.');return a;};
const count=v=>{const a=need(v,'Число страниц');if(!/^\d{1,6}$/.test(a)||Number(a)<1)throw Error('Укажите положительное число страниц.');return a;};
const pageRange=v=>{const a=need(v,'Страницы');const m=/^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(a);if(!m||Number(m[1])<1||(m[2]&&Number(m[2])<Number(m[1])))throw Error('Укажите диапазон страниц, например 12–19.');return m[2]?m[1]+'–'+m[2]:m[1];};
export function bibliography(b){
 const title=need(b.title,'Название'),author=plain(b.author),responsibility=plain(b.responsibility);
 const head=author?author+'. '+title:title;
 const resp=responsibility?' / '+responsibility:'';
 if(b.kind==='book')return head+resp+'. – '+need(b.city,'Место издания')+' : '+need(b.publisher,'Издательство')+', '+year(b.year)+'. – '+count(b.pages)+' с. – Текст : непосредственный.';
 if(b.kind==='article')return head+resp+'. – Текст : непосредственный // '+need(b.journal,'Журнал')+'. – '+year(b.year)+(plain(b.issue)?'. – № '+plain(b.issue):'')+'. – С. '+pageRange(b.pages)+'.';
 if(b.kind==='site'){
  const url=need(b.url,'Адрес страницы');let u;try{u=new URL(url);}catch{throw Error('Введите полный адрес с https:// или http://.');}
  if(!['https:','http:'].includes(u.protocol))throw Error('Введите адрес с https:// или http://.');
  if(parseDate(b.access)===null)throw Error('Укажите дату обращения.');
  const site=plain(b.site);
  return head+resp+'. – Текст : электронный'+(site?' // '+site:'')+'. – URL: '+url+' (дата обращения: '+date(b.access)+').';
 }
 throw Error('Выберите вид источника.');
}
export const sortBibliography=entries=>entries.slice().sort((a,b)=>a.localeCompare(b,'ru'));
export function quizAt(i){const q=QUIZ[i];if(!q)return null;const reverse=(i*7+Math.floor(i/4))%2===1;return {question:q[0],options:reverse?[q[2],q[1]]:[q[1],q[2]],correct:reverse?1:0,explanation:q[3]};}
