// Чистый генератор заданий: входные таблицы слов и грамматические правила.
import { VERBS } from './trangl-glagoly.js';
import { NOUNS, MASS, ADJECTIVES, TIME } from './trangl-slova.js';
import { basicTask } from './trangl-to-be.js';
import { nounTask } from './trangl-imena.js';
import { prepTask } from './trangl-predlogi.js';
export {VERBS,NOUNS,MASS,ADJECTIVES,TIME};
export const THEMES=[
 ['be','Am / is / are','A1'],['have','Have / has','A1'],['presentSimple','Present Simple','A1'],['presentContinuous','Present Continuous','A1'],['pastSimple','Past Simple','A1'],['wasWere','Was / were','A1'],
 ['presentPerfect','Present Perfect','A2'],['future','Future Simple и be going to','A2'],['modal','Can / must / should','A1'],['articles','A / an / the','A1'],['quantifiers','Some / any / much / many','A1'],['plural','Множественное число','A1'],['pronouns','Личные и притяжательные местоимения','A1'],['possessive','Притяжательный падеж','A1'],['comparison','Степени сравнения','A2'],['prepTime','Предлоги времени','A1'],['prepPlace','Предлоги места','A1'],['questions','Общие вопросы','A1'],['negatives','Отрицания','A1'],['order','Порядок слов','A1']
].map(([id,name,min])=>({id,name,min}));
export const LEVELS=['A1','A2','B1'];
const rank=l=>Math.max(0,LEVELS.indexOf(l));
export const allowed=(level)=>THEMES.filter(t=>rank(t.min)<=rank(level));
export const title=id=>THEMES.find(t=>t.id===id)?.name||'Все темы';
const choose=(a,rng)=>a[Math.floor(rng()*a.length)];
export function shuffle(a,rng=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
export function seeded(seed){let x=seed>>>0||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
export function dailySeed(date,level){const day=[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-')+'-'+level;let h=2166136261;for(const c of day){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const cap=s=>s[0].toUpperCase()+s.slice(1),low=s=>s[0].toLowerCase()+s.slice(1);
const SUBJECTS=[['I',1],['you',2],['he',3],['she',3],['we',2],['they',2],['Kate',3],['Tom',3],['Ann',3],['Ben',3],['Lucy',3],['Sam',3]];
const be=k=>k===1?'am':k===3?'is':'are',have=k=>k===3?'has':'have',obj=(v,rng)=>choose(v.objects,rng);
const word=(s)=>['Kate','Tom','Ann','Ben','Lucy','Sam','I'].includes(s)?s:low(s);
const forms=(v)=>[v.base,v.third,v.past,v.pp,v.ing];
const pickVerb=(level,rng,dynamic=false)=>choose(VERBS.filter(v=>rank(v.level)<=rank(level)&&(!dynamic||v.continuous)),rng);
const tenseTitle={presentSimple:'Present Simple',presentContinuous:'Present Continuous',pastSimple:'Past Simple',presentPerfect:'Present Perfect',future:'Future Simple'};
const RULE={
 presentSimple:'В Present Simple с he, she, it и именем ставим глагол с окончанием -s или -es. С I, you, we, they используем начальную форму.',
 presentContinuous:'Present Continuous: am, is или are + глагол с -ing. Форму to be выбираем по подлежащему.',
 pastSimple:'В Past Simple используем вторую форму глагола. У правильных глаголов она с -ed, у неправильных – особая.',
 presentPerfect:'Present Perfect: have или has + третья форма глагола. С he, she, it и именем ставим has.',
 future:'Future Simple: will + начальная форма глагола. После will окончание -s не ставим.',
 going:'Для заранее принятого решения используем am, is или are + going to + начальная форма. Выбираем to be по подлежащему.'
};
function cue(tense,rng,state=false){
 const tag={presentSimple:'present',presentContinuous:'continuous',pastSimple:'past',presentPerfect:'perfect',future:'future'}[tense];
 const a=TIME.filter(t=>t.tense===tag&&typeof t.text==='string');
 let good=a.filter(t=>!t.text.includes('___')&& !/^(usually|often|always|never|sometimes|already|yet|just)$/i.test(t.text));
 // Для прошедшего времени берём только подсказки, естественные с любым действием.
 if(tense==='pastSimple')good=good.filter(t=>['yesterday','last Monday','last week','the day before yesterday','three days ago'].includes(t.text));
 if(tense==='presentPerfect'){
   // Only cues which can accompany completed actions in affirmative statements.
   const b=state?good.filter(t=>t.use==='state'):good.filter(t=>['recently','this week','in the past seven days'].includes(t.text));
   return choose(b.length?b.map(t=>t.text):state?['since Monday','for three years']:['recently','this week'],rng)
 }
 return choose(good.length?good.map(t=>t.text):({presentSimple:['every day','on Mondays'],presentContinuous:['right now','at the moment'],pastSimple:['yesterday','last week'],future:['tomorrow','next week']}[tense]),rng)
}
function baseSentence(tense,level,rng,withCue=true,noI=false){
 // Present Perfect uses dynamic actions, to avoid unnatural perfect states.
 const [sub,k]=choose(noI?SUBJECTS.filter(x=>x[0]!=='I'):SUBJECTS,rng);
 const available=VERBS.filter(v=>rank(v.level)<=rank(level));
 const routine=new Set(['read','write','eat','drink','make','take','go','run','swim','sing','sit','stand','sleep','do','draw','wear','speak','teach','drive','ride','play','watch','listen','work','study','walk','cook','clean','wash','open','close','paint','dance','help','carry','enjoy','practise','repair','prepare','compare']);
 const progressive=new Set(['read','write','eat','drink','make','take','buy','bring','go','come','run','swim','sing','sit','stand','sleep','do','draw','wear','speak','teach','send','build','drive','ride','sell','choose','cut','give','tell','meet','play','watch','listen','work','study','walk','cook','clean','wash','open','close','paint','dance','visit','help','carry','enjoy','live','travel','plan','shop','practise','borrow','collect','repair','prepare','explain','wait','improve','organise','compare','design','discuss','develop']);
 const perfectState=new Set(['know','have','live','work','study']);
 const state=tense==='presentPerfect'&&withCue&&rng()<.25;
 let vp=available;
 if(tense==='presentSimple'&&withCue)vp=available.filter(v=>routine.has(v.base));
 if(tense==='presentContinuous')vp=available.filter(v=>v.continuous&&progressive.has(v.base));
 if(tense==='presentPerfect')vp=available.filter(v=>state?perfectState.has(v.base):v.continuous&&!['stand','sit','sleep','wear','live','wait','go','come'].includes(v.base));
 if(tense==='pastSimple'&&withCue)vp=available.filter(v=>v.continuous&&!['live','travel','keep'].includes(v.base));
 if(tense==='future')vp=available.filter(v=>v.continuous&&!['live','break'].includes(v.base));
 const v=choose(vp.length?vp:available,rng),o=obj(v,rng);
 let aux='',verb='',neg='',qaux='',qverb='',rule=RULE[tense],mode=tense;
 if(tense==='presentSimple'){verb=k===3?v.third:v.base;qaux=k===3?'does':'do';qverb=v.base;neg=qaux+' not '+v.base}
 else if(tense==='pastSimple'){verb=v.past;qaux='did';qverb=v.base;neg='did not '+v.base}
 else if(tense==='presentContinuous'){aux=be(k);verb=v.ing;qaux=aux;qverb=verb;neg=aux+' not '+verb}
 else if(tense==='presentPerfect'){aux=have(k);verb=v.pp;qaux=aux;qverb=verb;neg=aux+' not '+verb}
 else if(tense==='future'){
   if(rng()<.5){aux='will';verb=v.base;qaux='will';qverb=v.base;neg='will not '+v.base}
   else{aux=be(k);verb='going to '+v.base;qaux=aux;qverb=verb;neg=aux+' not '+verb;rule=RULE.going;mode='going'}
 }
 const time=withCue?' '+cue(tense,rng,state):'';
 return {sub,k,v,o,aux,verb,neg,qaux,qverb,rule,mode,time,full:cap(sub)+' '+[aux,verb].filter(Boolean).join(' ')+' '+o+time+'.'}
}
const normal=s=>String(s??'').normalize('NFKC').replace(/[’‘`´]/g,"'").trim().replace(/\s+/g,' ').replace(/\s*([?.!])\s*$/,'').trim().toLowerCase();
const contractedNeg=[['do not',"don't"],['does not',"doesn't"],['did not',"didn't"],['is not',"isn't"],['are not',"aren't"],['was not',"wasn't"],['were not',"weren't"],['have not',"haven't"],['has not',"hasn't"],['will not',"won't"],['cannot',"can't"],['can not',"can't"],['must not',"mustn't"],['should not',"shouldn't"]];
function alternatives(answer,blank=false){
 const out=new Set([normal(answer)]),s=normal(answer);
 for(const [full,short] of contractedNeg){if(s.includes(full))out.add(s.replace(full,short));if(s.includes(short))out.add(s.replace(short,full))}
 // Contractions after pronouns and names; after nouns only where normal in speech.
 const sc={am:"'m",is:"'s",are:"'re",have:"'ve",has:"'s",will:"'ll"};
 for(const [full,short] of Object.entries(sc)){
  const pat=new RegExp("\\b(i|you|he|she|it|we|they|kate|tom|ann|ben|lucy|sam) "+full+"\\b");
  if(pat.test(s))out.add(s.replace(pat,(_,a)=>a+short));
  if(blank&&(s===full||s.startsWith(full+' ')))out.add(short+s.slice(full.length))
 }
 if(s.startsWith("i'm not"))out.add(s.replace("i'm not","i am not"));
 return [...out]
}
export function isCorrect(q,value){return q.accepted.includes(normal(value))}
function complete(spec,topic,level,rng,forced){
 if(typeof spec.sentence!=='string'||(spec.sentence.match(/___/g)||[]).length!==1)throw Error('Неверный пропуск: '+topic);
 const kind=forced==='choice'||forced==='input'?forced:rng()<.58?'choice':'input';
 let choices=[...new Set([spec.answer,...spec.options])].filter((x,i,a)=>a.findIndex(y=>normal(y)===normal(x))===i);
 const extra=topic==='have'?[spec.answer+' got']:PREP.includes(topic)?({to:['until','till'],until:['till'],under:['underneath','beneath']}[spec.answer]||[]):[];
 const accepted=[...new Set([...alternatives(spec.answer,true),...extra,...(spec.accepted||[]).map(normal)])];
 choices=choices.filter(o=>o===spec.answer||!accepted.includes(normal(o)));
 if(choices.length<2)throw Error('Недостаточно вариантов: '+topic);
 choices=shuffle(choices.slice(0,4),rng);
 const solution=spec.sentence.replace('___',spec.answer);
 let prompt=spec.prompt.replace(/Выберите/g,kind==='input'?'Впиши':'Выбери').replace(/Выбери/g,kind==='input'?'Впиши':'Выбери').replace(/Укажите/g,'Укажи').replace(/Поставьте/g,'Поставь').replace(/Вставьте/g,'Вставь');
 if(kind==='input'&&(PREP.includes(topic)||topic==='modal'))prompt+=' Варианты: '+choices.join(' / ')+'.';
 return {...spec,prompt,topic,level,kind,options:choices,accepted,solution};
}
function tenseGap(t,level,rng){
 const z=baseSentence(t,level,rng),{sub,k,v,o,aux,verb,time,mode}=z;
 let answer=[aux,verb].filter(Boolean).join(' '),opts;
 if(t==='presentSimple'||t==='pastSimple')opts=forms(v);
 else if(t==='presentContinuous')opts=['am '+v.ing,'is '+v.ing,'are '+v.ing,v.base];
 else if(t==='presentPerfect')opts=['have '+v.pp,'has '+v.pp,have(k)+' '+v.base,have(k)+' '+v.ing];
 else if(mode==='going')opts=['am going to '+v.base,'is going to '+v.base,'are going to '+v.base,be(k)+' going to '+v.third];
 else opts=['will '+v.base,'will '+v.third,'will '+v.ing,'will '+v.past];
 // Keep the requested form in the instruction so alternatives such as another future construction are not valid.
 const prompt=mode==='going'?'Поставь глагол в форму be going to (план).':`Поставь глагол в ${tenseTitle[t]}.`;
 return {prompt:prompt+' Глагол: '+v.base+'.',sentence:cap(sub)+' ___ '+o+time+'.',answer,options:[answer,...opts],rule:z.rule}
}
const BASIC=['be','have','wasWere','modal'],NOM=['articles','quantifiers','plural','pronouns','possessive','comparison'],PREP=['prepTime','prepPlace'];
const tenses=['presentSimple','presentContinuous','pastSimple','presentPerfect','future'];
export function task(topic='all',level='A1',rng=Math.random,forced){
 if(!LEVELS.includes(level))throw Error('Неизвестный уровень');
 const possible=allowed(level);
 if(topic==='all')topic=choose(possible,rng).id;
 if(!possible.some(t=>t.id===topic))throw Error('Тема недоступна на этом уровне');
 if(BASIC.includes(topic))return complete(basicTask(topic,level,rng),topic,level,rng,forced);
 if(NOM.includes(topic))return complete(nounTask(topic,level,rng),topic,level,rng,forced);
 if(PREP.includes(topic))return complete(prepTask(topic,level,rng),topic,level,rng,forced);
 if(tenses.includes(topic))return complete(tenseGap(topic,level,rng),topic,level,rng,forced);
 // В вопросах, отрицаниях и порядке слов выбираем знакомое время.
 const available=tenses.filter(t=>possible.some(x=>x.id===t));
 const t=choose(available,rng),z=baseSentence(t,level,rng,false,topic==='questions');
 if(topic==='questions'){
   const object=z.o.replace(/^some\b/,'any');
   const answer=cap(z.qaux)+' '+word(z.sub)+' '+z.qverb+' '+object+'?';
   const rule=(t==='presentSimple'?'Ставим Do или Does перед подлежащим. После вспомогательного глагола – начальная форма.':t==='pastSimple'?'Ставим Did перед подлежащим. После Did – начальная форма глагола.':'Вспомогательный глагол переносим перед подлежащим. Остальные слова оставляем в прежнем порядке.');
   return {topic,level,kind:'transform',prompt:'Сделай общий вопрос (да или нет).',sentence:z.full,answer,options:[],rule,accepted:[...new Set([...alternatives(answer),...(object!==z.o?alternatives(cap(z.qaux)+' '+word(z.sub)+' '+z.qverb+' '+z.o+'?'):[])])],solution:answer};
 }
 if(topic==='negatives'){
   const answer=cap(z.sub)+' '+z.neg+' '+z.o.replace(/^some\b/,'any')+'.';
   const rule=t==='presentSimple'?'После подлежащего используем do not или does not, затем начальную форму. В обычном отрицании some меняем на any.':t==='pastSimple'?'Для Past Simple используем did not и начальную форму. В обычном отрицании some меняем на any.':'Добавляем not после вспомогательного глагола. В обычном отрицании some меняем на any.';
   return {topic,level,kind:'transform',prompt:'Сделай отрицательное предложение.',sentence:z.full,answer,options:[],rule,accepted:alternatives(answer),solution:answer};
 }
 if(topic==='order'){
   // Без точки и без лишней прописной буквы, чтобы плитки не выдавали начало и конец.
   const answer=z.full,words=answer.replace(/\.$/,'').split(' ');words[0]=word(words[0]);let tokens=shuffle(words,rng);
   if(tokens.join(' ')===words.join(' '))tokens=[...tokens.slice(1),tokens[0]];
   return {topic,level,kind:'order',prompt:'Собери утвердительное предложение.',sentence:'',answer,options:[],tokens,rule:'Сначала ставим подлежащее, затем сказуемое. После глагола ставим дополнение или обстоятельство.',accepted:alternatives(answer),solution:answer};
 }
 throw Error('Неизвестная тема')
}
export const signature=q=>q.topic+'|'+q.sentence+'|'+q.answer;
export function series(topic,level,rng=Math.random,n=10){
 const q=[],seen=new Set();let tries=0;
 while(q.length<n&&tries++<n*200){const a=task(topic,level,rng);const k=signature(a);if(!seen.has(k)){seen.add(k);q.push(a)}}
 if(q.length<n)throw Error('Недостаточно разных заданий');return q
}
export function daily(level,date=new Date()){return series('all',level,seeded(dailySeed(date,level)))}
// Очередь для десяти новых заданий. Ошибка повторяется ровно через три других.
export function session(qs,makeBridge=()=>task('all','A1')){
 const pending=[], queue=qs.map((q,i)=>({q,type:'main',number:i+1})),seen=new Set(qs.map(signature));let active=null,step=0,correct=0,main=0,done=false,stopped=false;
 function next(){
   if(active||done)return active;
   const due=pending.findIndex(x=>x.due<=step+1);
   if(due>=0){active=pending.splice(due,1)[0];return active}
   if(queue.length){active=queue.shift();return active}
   if(pending.length){let q;for(let i=0;i<200;i++){q=makeBridge();if(!seen.has(signature(q)))break;}seen.add(signature(q));active={q,type:'bridge'};return active}
   done=true;return null;
 }
 function check(value){
   if(!active)return null;
   const right=isCorrect(active.q,value);step++;
   if(active.type==='main'){main++;if(right)correct++;}
   if(!right)pending.push({q:active.q,type:'retry',number:active.number,due:step+4});
   const out={...active,right,step,main,correct};active=null;return out
 }
 return {next,check,stop:()=>{active=null;queue.length=0;pending.length=0;done=true;stopped=true},summary:()=>({step,main,correct,total:qs.length,done,stopped})}
}
