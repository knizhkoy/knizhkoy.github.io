// Листы А4 в общем формате частей, отдельные ответы.
import {shirina} from './shirina.js';
import {vSvg} from './list.js';
import {PRONOUNS,shuffle,rndPosev} from './gram.js';
import {memo} from './gram-memo.js';
const C='#222',G='#777',R='#c2185b';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=(t,x,y,size=5,c=C,b=false,ipa=false)=>({t:String(t),x,y,size,c,sleva:false,zhirno:b,...(ipa?{ipa:true}:{})});
const left=(t,x,y,size=5,c=C,b=false,ipa=false)=>({...tx(t,x,y,size,c,b,ipa),sleva:true});
const l=(x,y,X,Y,c=G,lw=.35)=>({d:'M'+x+' '+y+'L'+X+' '+Y,m:[0,0,1],stroke:c,lw});
const box=(x,y,w,h,fill='#fff',stroke='#bbb')=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill,stroke,lw:.28});
const ip=s=>/[ɪʊəæɑɒɔʃʒθðŋːˈˌ]/.test(s);
function wrap(s,w,z,b=false){const a=[];for(const part of String(s??'').split(/\n/)){let t='';for(const q of part.trim().split(/\s+/)){if(!q)continue;const next=t?t+' '+q:q;if(t&&shirina(next,z,b)>w){a.push(t);t=q;}else t=next;}if(t)a.push(t);}return a;}
function block(p,s,x,y,w,z=5,c=C,b=false,center=false){const rows=wrap(s,w,z,b);rows.forEach((a,i)=>p.push((center?tx:left)(a,x,y+i*(z+1.1),z,c,b,ip(a))));return rows.length;}
function title(t,sub,name=false){const p=[tx(t,105,18,Math.max(7,Math.min(8.1,186/shirina(t,1,true))),C,true),tx(sub,105,27,Math.max(4.4,Math.min(4.6,185/shirina(sub,1,true))),G)];if(name)p.push(left('Имя:',12,36,4.6),l(28,37,198,37));return p;}
const page=p=>Object.assign(p,{width:210,height:297});
export function svgGramParts(p){return p.map(q=>q.ipa?'<text x="'+q.x+'" y="'+q.y+'" font-size="'+q.size+'" style="font-family:GramIPA, Liberation Serif, serif;font-weight:400;text-anchor:'+(q.sleva?'start':'middle')+';fill:'+q.c+'">'+escape(q.t)+'</text>':q.t?vSvg([q]).replace('<text ','<text style="text-anchor:'+(q.sleva?'start':'middle')+';fill:'+q.c+'" '):vSvg([q])).join('');}
const displayName=d=>['vremya-na-angliyskom','voprosy-v-angliyskom','poryadok-slov-v-angliyskom','complex-object','narechiya-v-angliyskom','povelitelnoe-naklonenie-v-angliyskom','prichastie-v-angliyskom'].includes(d.id)?d.h1:d.h1.replace(/ на английском.*$/i,'').replace(/ в английском.*$/i,'');
const names={gap:'Раскрой скобки',transform:'Преобразуй предложение',error:'Найди и исправь ошибку',compare:'Выбери нужную форму',hint:'Слова-подсказки'};
const instr={gap:'Впиши подходящее слово или форму.',transform:'Выполни преобразование по указанию.',error:'Исправь ошибку и запиши верный вариант.',compare:'Выбери верное по смыслу, запиши ответ.',hint:'Впиши подходящее слово по смыслу.'};
function questions(d,kind,part=0){
 const pool=d.questions.filter(q=>q.kind===kind),limit=kind==='gap'?12:10;let chosen=pool.slice(part*12,part*12+limit);
 if(chosen.length<10){chosen=pool.slice(0,12);if(part&&pool.length>=20)chosen=pool.slice(-12);}
 if(chosen.length<10)throw Error('Недостаточно заданий: '+d.id+' '+kind);
 return [false,true].map(answer=>{const label=d.id==='artikli-v-angliyskom'&&kind==='gap'?'Впиши a, an, the или поставь прочерк':names[kind]||'Впиши слово';
 const p=title(answer?'Ответы: '+label.toLowerCase():label,displayName(d)+(kind==='gap'?' · часть '+(part+1):'')+' · '+(answer?'ответы':kind==='compare'||kind==='hint'?'обведи ответ':'запиши ответ'),true);
 const height=237/chosen.length;const rnd=rndPosev(42+part);
 chosen.forEach((q,i)=>{const top=41+i*height;const prompt=String(q.prompt);block(p,(i+1)+')',12,top+5.5,13,5.3,C,true);const rr=block(p,prompt,29,top+5.5,169,4.8,C);
 const options=shuffle(q.options,rnd);
 if(kind==='compare'||kind==='hint'){
  const long=options.some(o=>shirina(o,4.4)>77),single=long&&options.length<=3;
  options.forEach((o,k)=>{const x=single?29:29+(k%2)*85,y=top+10.5+(rr-1)*5.3+Math.floor(k/(single?1:2))*5;block(p,String.fromCharCode(65+k)+') '+o,x,y,single?168:82,4.4,answer&&o===q.answer?R:C,answer&&o===q.answer);});
  p.push(l(12,top+height-.8,198,top+height-.8,'#ddd',.2));
 }else {
  const show=kind==='gap'&&!/\([^)]*\)/.test(prompt);
  if(show){const choices=options.join('  /  ');block(p,choices,30,top+5.5+(rr*5.7),166,4.4,G);}
  const answerY=top+height-2.8;p.push(l(29,answerY+1,198,answerY+1,'#999',.28));if(answer){const z=4.5,lines=wrap(q.answer,166,z),by=answerY-(lines.length-1)*(z+1.1);block(p,q.answer,30,by,166,z,R,true);}
 }
 });
 return page(p);});
}
function cards(d){if(d.id==='mestoimeniya-v-angliyskom'){const p=title('Местоимения: полоски','Вырежи и повторяй формы'),h=244/PRONOUNS.length;PRONOUNS.forEach((r,i)=>{const y=32+i*h;p.push(box(12,y,186,h));block(p,r[0]+' – '+r[5],22,y+9,48,6,C,true);block(p,'Объект: '+r[1]+' · перед словом: '+r[2]+' · отдельно: '+r[3],22,y+19,170,5);block(p,'Возвратное: '+r[4],22,y+28,170,5);});return[page(p)];}const a=d.ruleRows.slice(0,8),p=title('Карточки: '+displayName(d),'Вырежи по линиям · правило и пример');const h=244/Math.ceil(a.length/2);a.forEach((r,i)=>{const shir=i===a.length-1&&i%2===0?186:93,y=32+Math.floor(i/2)*h,x=12+(i%2)*93+(shir-93)/2;p.push(box(12+(i%2)*93,y,shir,h));block(p,r.kind,x+46.5,y+10,86,6.4,C,true,true);const formula=wrap(r.formula,83,5.3);block(p,r.formula,x+46.5,y+21,83,5.3,C,true,true);block(p,r.example,x+46.5,y+26+formula.length*6.4,83,5.1,C,false,true);});return [page(p)];}
export function listyGram(d,tip='memo'){if(tip==='memo'||tip==='bw')return [memo(d.id,displayName(d),tip==='bw')];if(tip==='cards')return cards(d);if(tip==='gap2')return questions(d,'gap',1);return questions(d,tip);}
