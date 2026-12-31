// Чистые функции секундомера. Время (мс) передаётся снаружи.
const limit=Number.MAX_SAFE_INTEGER;
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=limit;
const valid=t=>{if(!positive(t))throw Error('Некорректное время.');return t;};
const safe=t=>Math.min(limit,Math.max(0,t));
export const initial=()=>({elapsed:0,start:null,laps:[]});
export function elapsed(s,now){
 valid(now);
 const t=s.elapsed+(s.start===null?0:Math.max(0,now-s.start));
 return Math.max(s.laps.at(-1)??0,safe(t));
}
export function update(s,action,now){
 valid(now);
 switch(action){
 case 'start':return s.start===null?{...s,start:now}:s;
 case 'stop':return s.start===null?s:{...s,elapsed:elapsed(s,now),start:null};
 case 'lap':return s.start===null?s:{...s,laps:[...s.laps,elapsed(s,now)]};
 case 'reset':return initial();
 default:throw Error('Неизвестная команда.');
 }
}
const cs=ms=>Math.floor(safe(ms)/10);
const part=(v,k)=>String(v).padStart(k,'0');
export function formatTime(ms){
 valid(ms);
 const t=cs(ms);
 return part(Math.floor(t/360000),2)+':'+part(Math.floor(t/6000)%60,2)+':'+part(Math.floor(t/100)%60,2)+','+part(t%100,2);
}
export function laps(s){
 const times=s.laps.map((total,i)=>cs(total)*10-cs(s.laps[i-1]??0)*10);
 if(!times.length)return {rows:[],average:null};
 const min=times.reduce((a,b)=>Math.min(a,b),Infinity),max=times.reduce((a,b)=>Math.max(a,b),0);
 return {rows:times.map((lap,i)=>({number:i+1,lap,total:cs(s.laps[i])*10,fast:lap===min,slow:lap===max})),average:times.reduce((a,b)=>a+b/times.length,0)};
}
// Сохраняется отметка системных часов, а не значение performance.now из старой вкладки.
export function serialize(s,mono,wall){
 valid(wall);
 return {v:1,elapsed:elapsed(s,mono),running:s.start!==null,wall,laps:s.laps.slice()};
}
export function restore(o,mono,wall){
 valid(mono);valid(wall);
 if(!o||o.v!==1||!positive(o.wall)||!positive(o.elapsed)||typeof o.running!=='boolean'||!Array.isArray(o.laps)||o.laps.length>20000)return initial();
 if(o.laps.some((x,i)=>!positive(x)||x>o.elapsed||(i&&x<o.laps[i-1])))return initial();
 return {elapsed:safe(o.elapsed+(o.running?Math.max(0,wall-o.wall):0)),start:o.running?mono:null,laps:o.laps.slice()};
}
export function raceInitial(names){
 if(!Array.isArray(names)||names.length<1||names.length>8)throw Error('Можно выбрать от 1 до 8 участников.');
 return {names:names.map((x,i)=>String(x??'').trim()||'Участник '+(i+1)),start:null,finish:names.map(()=>null)};
}
export function raceUpdate(s,action,now,index){
 valid(now);
 if(action==='start')return s.start===null?{...s,start:now}:s;
 if(action==='reset')return raceInitial(s.names);
 if(action!=='finish')throw Error('Неизвестная команда.');
 if(!Number.isInteger(index)||index<0||index>=s.names.length)throw Error('Нет такой дорожки.');
 if(s.start===null||s.finish[index]!==null)return s;
 const finish=s.finish.slice();finish[index]=Math.max(0,now-s.start);return {...s,finish};
}
export function raceResults(s){
 const done=s.finish.map((t,index)=>({index,time:t===null?null:cs(t)*10})).filter(x=>x.time!==null).sort((a,b)=>a.time-b.time||a.index-b.index);
 const places=new Map();
 done.forEach((x,i)=>places.set(x.index,{place:i&&x.time===done[i-1].time?places.get(done[i-1].index).place:i+1,behind:x.time-done[0].time}));
 // По дорожкам, чтобы номер и участник не меняли место в интерфейсе.
 return s.names.map((name,index)=>({name,index,time:s.finish[index]===null?null:cs(s.finish[index])*10,place:places.get(index)?.place??null,behind:places.get(index)?.behind??null}));
}
export function speed(distance,timeMs,unit='m'){
 if(typeof distance!=='number'||!Number.isFinite(distance)||distance<=0||distance>1e12)throw Error('Введите расстояние больше нуля, до триллиона.');
 if(!positive(timeMs)||timeMs<=0)throw Error('Введите время больше нуля.');
 if(unit!=='m'&&unit!=='km')throw Error('Выберите метры или километры.');
 const m=distance*(unit==='km'?1000:1), ms=m/(timeMs/1000),kmh=ms*3.6,paceMs=timeMs*1000/m;
 if(![ms,kmh,paceMs].every(Number.isFinite)||paceMs>limit)throw Error('Проверьте величины: результат слишком велик.');
 return {kmh,ms,paceMs};
}
export function blind(timeMs){return valid(timeMs)-10000;}
const ru=n=>String(n).replace('.',',');
export function train(){
 const list=[];
 const add=(question,num,unit,note)=>{
  const wrong=[num+1,num+2,num-1,num*2,num+10].filter(v=>v>=0&&v!==num);
  const answer=ru(num)+' '+unit, choices=[answer,...[...new Set(wrong)].slice(0,3).map(v=>ru(v)+' '+unit)];
  const at=list.length%4;choices.splice(at,0,choices.shift());list.push({question,answer,choices,note});
 };
 for(let i=2;i<19;i++){
  add('Сколько секунд в '+i+' мин?',i*60,'с',i+' · 60 = '+i*60+'.');
  add('Сколько минут в '+(i*60)+' с?',i,'мин',i*60+' : 60 = '+i+'.');
  add('Скорость: '+(i*12)+' м за 12 с.',i,'м/с',i*12+' : 12 = '+i+'.');
  add('Пройдено '+i+' км за 30 мин. Найдите скорость.',2*i,'км/ч','30 мин = 0,5 ч. '+i+' : 0,5 = '+2*i+'.');
  add('Сколько секунд прошло с отметки '+(i+3)+' с до отметки '+(2*i+7)+' с?',i+4,'с',(2*i+7)+' − '+(i+3)+' = '+(i+4)+'.');
 }
 return list;
}
