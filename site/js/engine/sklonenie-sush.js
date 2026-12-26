/**
 * Склонение существительных. Чистый ES-модуль, Safari 15+.
 * sklonit(slovo) -> {status:'ok'|'ambiguous'|'unknown',slovo,varianty,
 *   soobshchenie}. При одном словарном ответе поля record также наверху.
 * record: nachalnaya, rod, odush, sklonenie (строка 1/2/3 либо тип),
 * ed,mn – по 6 форм [И,Р,Д,В,Т,П]; null – формы нет.
 * variantyEd/Mn – варианты каждого падежа; окончанияEd/Mn – actual
 * okonchaniyaEd/Mn: '' нулевое, null нет/не выделяем без уточнения.
 * shagi [{chto,tekst}], pomoshchnik {slovo,ed,mn} или null, primechanie.
 * Ввод с Е ищет варианты Е и Ё; явно введённая Ё сохраняет различие.
 * Не найденное слово получает только предположение по регулярному правилу:
 * status unknown, predpolozhenie true, одушевлённость неизвестна.
 */
import {SLOVA} from './sklonenie-slova.js';
export {SLOVA};
export const PADEZHI=[
 {id:'И',nazvanie:'Именительный',voprosy:'кто? что?',pomoshchnik:'есть',predlogi:''},
 {id:'Р',nazvanie:'Родительный',voprosy:'кого? чего?',pomoshchnik:'нет',predlogi:'у, без, из, от, до, около'},
 {id:'Д',nazvanie:'Дательный',voprosy:'кому? чему?',pomoshchnik:'дать',predlogi:'к, по'},
 {id:'В',nazvanie:'Винительный',voprosy:'кого? что?',pomoshchnik:'вижу',predlogi:'в, на, за, через, про'},
 {id:'Т',nazvanie:'Творительный',voprosy:'кем? чем?',pomoshchnik:'доволен',predlogi:'с, над, под, перед, за'},
 {id:'П',nazvanie:'Предложный',voprosy:'о ком? о чём?',pomoshchnik:'думаю',predlogi:'о, об, обо, в, на, при'}
];
export const POMOSHCHNIKI=[
 {sklonenie:'1',slova:['стена','земля']},
 {sklonenie:'2',slova:['стол','окно']},
 {sklonenie:'3',slova:['степь']}
];
export const OKONCHANIYA=[
 {sklonenie:'1',ed:['а, я','ы, и','е','у, ю','ой, ей, ёй; ою, ею, ёю','е'],mn:['ы, и','нулевое, ей и др.','ам, ям','как И. или Р.','ами, ями','ах, ях'],pomoshchniki:['стена','земля']},
 {sklonenie:'2',ed:['нулевое, о, е, ё','а, я','у, ю','как И. или Р.','ом, ем, ём','е'],mn:['ы, и, а, я','ов, ев, ей, нулевое и др.','ам, ям','как И. или Р.','ами, ями','ах, ях'],pomoshchniki:['стол','окно']},
 {sklonenie:'3',ed:['нулевое','и','и','нулевое','ю','и'],mn:['и','ей','ам, ям','как И. или Р.','ами, ями, ми','ах, ях'],pomoshchniki:['степь']}
];
const normalized=x=>x.normalize('NFC').replace(/[\u0300\u0301]/g,'').toLowerCase();
const noYo=x=>x.replace(/ё/g,'е');
const exact=new Map(),plain=new Map(),lemmas=new Map(),lemmasPlain=new Map();
const push=(m,k,i)=>{if(!m.has(k))m.set(k,[]);const a=m.get(k);if(!a.includes(i))a.push(i);};
SLOVA.forEach((r,i)=>{
 const k=normalized(r.nachalnaya);push(lemmas,k,i);push(lemmasPlain,noYo(k),i);
 for(const f of [r.nachalnaya,...r.variantyEd.flat(),...r.variantyMn.flat()]){
  const q=normalized(f);push(exact,q,i);push(plain,noYo(q),i);
 }
});
function copy(r){
 return {...r,ed:r.ed.slice(),mn:r.mn.slice(),variantyEd:r.variantyEd.map(a=>a.slice()),variantyMn:r.variantyMn.map(a=>a.slice()),okonchaniyaEd:r.okonchaniyaEd.slice(),okonchaniyaMn:r.okonchaniyaMn.slice()};
}
const exceptions=r=>['разносклоняемое','несклоняемое','особое','только множественное'].includes(r.sklonenie)||r.nachalnaya.endsWith('ия')||r.nachalnaya.endsWith('ий')||r.nachalnaya.endsWith('ие');
function helper(r){
 if(exceptions(r)||r.predpolozhenie)return null;
 const w=r.sklonenie==='1'?(r.nachalnaya.endsWith('я')?'земля':'стена'):r.sklonenie==='2'?(r.rod==='средний'?'окно':'стол'):r.sklonenie==='3'?'степь':null;
 if(!w)return null;const i=lemmas.get(w)?.[0];if(i===undefined)return null;
 const a=SLOVA[i];return {slovo:w,ed:a.ed.slice(),mn:a.mn.slice()};
}
function enriched(record,raw){
 const r=copy(record),initial=r.nachalnaya,e=r.okonchaniyaEd[0],type=r.sklonenie;
 const changed=noYo(raw)!==noYo(initial);
 const rodText=r.rod==='мужской'?'Мужской род: он, мой.':r.rod==='женский'?'Женский род: она, моя.':r.rod==='средний'?'Средний род: оно, моё.':r.rod==='общий'?'Общий род зависит от того, о ком говорится.':'Род не определяем без дополнительного контекста.';
 const endingText=e===''?'В начальной форме нулевое окончание.':e===null?'Окончание не выделяем: слово неизменяемое либо разбор особый.':'В начальной форме окончание -'+e+'.';
 let why=type==='1'?'Первое склонение: существительные мужского, женского или общего рода на -а, -я.':type==='2'?'Второе склонение: мужской род с нулевым окончанием либо средний род на -о, -е, -ё.':type==='3'?'Третье склонение: существительное женского рода с нулевым окончанием и мягким знаком на конце.':type==='разносклоняемое'?'Это разносклоняемое существительное; обычная таблица трёх склонений не подходит.':type==='несклоняемое'?'Слово не изменяет форму по падежам. Номер склонения не определяется.':type==='только множественное'?'Слово употребляется только во множественном числе. Номер склонения и род не определяем.':'Особый тип склонения; ориентируйтесь на приведённые формы.';
 if(r.predpolozhenie)why='Это лишь предполагаемый тип по форме слова. '+why+' Проверьте по словарю.';
 r.shagi=[
  {chto:'Начальная форма',tekst:(changed?'Введена форма «'+raw+'». ': '')+(r.predpolozhenie?'Предполагаемая начальная форма: ':'Начальная форма: ')+initial+'. '+(type==='только множественное'?'Именительный падеж множественного числа.':'Именительный падеж единственного числа.')},
  {chto:'Род',tekst:rodText},
  {chto:'Окончание',tekst:endingText},
  {chto:'Склонение',tekst:why}
 ];
 r.pomoshchnik=helper(r);
 if(r.pomoshchnik)r.shagi.push({chto:'Слово-помощник',tekst:'В единственном числе сравните форму в том же падеже со словом «'+r.pomoshchnik.slovo+'». Ударное окончание помогает проверить безударное; во множественном числе пользуйтесь отдельной таблицей.'});
 if(r.primechanie)r.shagi.push({chto:'Особенность',tekst:r.primechanie});
 return r;
}
function candidate(w,rod,type,ed,mn,E,P,v={}){
 const vals=[...ed,...mn].map(x=>x?[x]:[]);
 for(const [i,a] of Object.entries(v))vals[+i]=a.filter(Boolean);
 return {nachalnaya:w,rod,odush:null,sklonenie:type,ed,mn,variantyEd:vals.slice(0,6),variantyMn:vals.slice(6),okonchaniyaEd:E,okonchaniyaMn:P,
  primechanie:'Предположение по регулярной модели: одушевлённость, беглые гласные, ударение, форма множественного числа и даже начальная форма могут быть другими. В винительном множественного возможны формы И. или Р. в зависимости от значения. Пропущенную форму нужно проверить отдельно.',
  istochnik:'предположение по правилу',predpolozhenie:true};
}
function fallback(w){
 const last=w.slice(-1),base=w.slice(0,-1),hard=/[гкхжчшщ]$/.test(base),sibilant=/[жчшщц]$/.test(base);
 if(w.length<2||w.includes('-'))return [];
 if(last==='а'||last==='я'){
  const soft=last==='я',ia=w.endsWith('ия'),g=soft||hard?'и':'ы',d=ia?'и':'е',t=soft?'ей':'ой',p=base+g;
  const uncertainGen=soft||/[бвгджзклмнпрстфхцчшщ]{2}$|[кгх]$/.test(base);
  const ed=[w,base+g,base+d,base+(soft?'ю':'у'),base+t,base+d],mn=[p,uncertainGen?null:base,base+(soft?'ям':'ам'),p,base+(soft?'ями':'ами'),base+(soft?'ях':'ах')];
  const E=[last,g,d,soft?'ю':'у',t,d],P=[g,uncertainGen?null:'',soft?'ям':'ам',g,soft?'ями':'ами',soft?'ях':'ах'];
  const ins=soft?[base+t,base+'ёй',base+'ею',base+'ёю']:sibilant?[base+'ой',base+'ей',base+'ою',base+'ею']:[base+'ой',base+'ою'];
  return [candidate(w,null,'1',ed,mn,E,P,{4:[...new Set(ins)],9:[p,mn[1]]})];
 }
 if(last==='о'||last==='е'||last==='ё'){
  const soft=last!=='о',ie=w.endsWith('ие'),g=soft?'я':'а',d=soft?'ю':'у',t=soft?'ем':'ом',prep=ie?'и':'е',p=base+(soft?'я':'а');
  const ed=[w,base+g,base+d,w,base+t,base+prep],mn=[p,soft?null:base,base+(soft?'ям':'ам'),p,base+(soft?'ями':'ами'),base+(soft?'ях':'ах')];
  return [candidate(w,'средний','2',ed,mn,[last,g,d,last,t,prep],[soft?'я':'а',soft?null:'',soft?'ям':'ам',soft?'я':'а',soft?'ями':'ами',soft?'ях':'ах'],{9:[p,mn[1]]})];
 }
 if(last==='ь'){
  const fEd=[w,base+'и',base+'и',w,w+'ю',base+'и'],fMn=[base+'и',base+'ей',base+'ям',base+'и',base+'ями',base+'ях'];
  const mEd=[w,base+'я',base+'ю',w,base+'ем',base+'е'],mMn=[base+'и',base+'ей',base+'ям',base+'и',base+'ями',base+'ях'];
  return [candidate(w,'женский','3',fEd,fMn,['','и','и','','ю','и'],['и','ей','ям','и','ями','ях'],{9:[fMn[0],fMn[1]]}),candidate(w,'мужской','2',mEd,mMn,['','я','ю','','ем','е'],['и','ей','ям','и','ями','ях'],{3:[w,mEd[1]],4:[base+'ем',base+'ём'],9:[mMn[0],mMn[1]]})];
 }
 if(last==='й'){
  const ii=w.endsWith('ий'),ed=[w,base+'я',base+'ю',w,base+'ем',base+(ii?'и':'е')],mn=[base+'и',base+'ев',base+'ям',base+'и',base+'ями',base+'ях'];
  return [candidate(w,'мужской','2',ed,mn,['','я','ю','','ем',ii?'и':'е'],['и','ев','ям','и','ями','ях'],{3:[w,ed[1]],9:[mn[0],mn[1]]})];
 }
 if(/[бвгджзклмнпрстфхцчшщ]$/.test(w)){
  const soft=/[гкхжчшщ]$/.test(w),t=/[жчшщц]$/.test(w)?'ем':'ом',p=soft?'и':'ы',g=/[жчшщ]$/.test(w)?'ей':'ов';
  const ed=[w,w+'а',w+'у',w,w+t,w+'е'],mn=[w+p,w+g,w+'ам',w+p,w+'ами',w+'ах'];
  return [candidate(w,'мужской','2',ed,mn,['','а','у','',t,'е'],[p,g,'ам',p,'ами','ах'],{3:[w,ed[1]],9:[mn[0],mn[1]]})];
 }
 return [];
}
export function sklonit(slovo){
 if(typeof slovo!=='string')throw Error('Введите существительное одним словом.');
 const w=normalized(slovo.trim());
 if(!w||w.length>60||!/^[а-яё]+(?:-[а-яё]+)*$/.test(w))throw Error('Введите одно русское существительное без пробелов и цифр.');
 // Explicit ё narrows the lookup; plain е retains all ё alternatives.
 // Prefer a direct lemma, otherwise recognize any attested case form.
 const hasYo=w.includes('ё'),direct=(hasYo?lemmas.get(w):lemmasPlain.get(noYo(w)))||[];
 const ids=direct.length?direct:(hasYo?exact.get(w):plain.get(noYo(w)))||[];
 if(ids.length){
  const varianty=ids.map(i=>enriched(SLOVA[i],w));
  const status=varianty.length===1?'ok':'ambiguous';
  const soobshchenie=status==='ambiguous'?'У слова несколько возможных значений или начальных форм. Выберите подходящий вариант по контексту.':noYo(w)!==noYo(varianty[0].nachalnaya)?'Начальная форма: '+varianty[0].nachalnaya+'.':'';
  return {status,slovo:w,varianty,soobshchenie,...(status==='ok'?varianty[0]:{})};
 }
 const varianty=fallback(w).map(r=>enriched(r,w)),soobshchenie='Слова нет в нашем словаре, проверьте по словарю. '+(varianty.length?'Ниже только предположение по регулярной модели, не словарные формы.':'Нельзя надёжно определить начальную форму или склонение без контекста.');
 return {status:'unknown',slovo:w,varianty,soobshchenie,predpolozhenie:true,...(varianty.length===1?varianty[0]:{})};
}
export const sklonenie=sklonit;

