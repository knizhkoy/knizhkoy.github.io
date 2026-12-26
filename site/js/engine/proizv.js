/**
 * Производственный календарь РФ на 2027 год, ES-модуль Safari 15+.
 * Правила: ст. 95, 112, 120 ТК РФ; приказ Минздравсоцразвития 13.08.2009
 * № 588н; постановление Правительства 17.09.2026 № 1187.
 * Региональные данные импортируются из proizv-dannye.js; неподтверждённые
 * даты не влияют на расчёт, статус региона "provisional" сохраняется.
 *
 * kalendar({nedelya:5|6,region:'rf'}) -> {god,nedelya,region,regionInfo,status,
 * dni,mesyacy,kvartaly,polugodiya,godItog}. Даты ISO, месяцы 1..12, дни
 * недели 1 (понедельник)..7 (воскресенье).
 * День: tip rabochiy/vyhodnoy/prazdnik/sokrashchennyy, rabochiy, prazdnik
 * (именно нерабочий праздник, не перенос), sokrashchennyy, perenos,
 * regionalnyy, nazvaniePrazdnika, prichina, status.
 * Периоды: kalendarnye,rabochie,vyhodnye (включая праздники),prazdnichnye,
 * sokrashchennye,normy (ключи 40,39,36,35,33,30,24,20,18).
 * НОРМА ВСЕГДА по расчётной пятидневке, даже при выбранной шестидневке.
 * den(data,opts) – день; mezhdu(a,b,opts) – включительно обе даты,
 * опционально vklyuchitNachalo/vklyuchitKonec=false.
 * posleRabochih(data,n,opts) – дата после n рабочих дней, исходная дата
 * НЕ считается; n=0 возвращает исходную дату. Только в пределах 2027.
 * otpusk(data,n,opts) – отпуск из n календарных дней с исключением только
 * нерабочих праздничных дней (в т.ч. применимых региональных по данным).
 * Возвращает nachalo,konec,vyhodNaRabotu (null если за пределами календаря),
 * kalendarnye,prazdniki (ISO),dniOtpuska,status,primechanie.
 * Сроки, выходящие за 2027 год, не экстраполируем на неподтверждённый 2028.
 * Все даты календарные, без влияния часового пояса и DST.
 */
import {REGION_DATA} from './proizv-dannye.js';
export const NORMY=Object.freeze([40,39,36,35,33,30,24,20,18]);
export const MESYACY=Object.freeze(['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']);
const fail=t=>{throw Error(t);};
const SOURCE='https://publication.pravo.gov.ru/document/0001202609180037';
const RF=Object.freeze({id:'rf',nazvanie:'Россия (федеральный календарь)',status:'confirmed',istochnik:SOURCE,istochniki:[SOURCE,'https://www.consultant.ru/document/cons_doc_LAW_544706/','https://base.garant.ru/414931980/'],primechanie:'Переносы 2027 года утверждены постановлением Правительства РФ № 1187 от 17.09.2026.',prazdniki:[],perenosy:[]});
function frozenCopy(v){if(Array.isArray(v))return Object.freeze(v.map(frozenCopy));if(v&&typeof v==='object')return Object.freeze(Object.fromEntries(Object.entries(v).map(([k,x])=>[k,frozenCopy(x)])));return v;}
export const REGIONY=Object.freeze([RF,...REGION_DATA].map(q=>frozenCopy({...q,status:regionStatus(q),nepodtverzhdennye:[...(q.prazdniki||[]).filter(h=>h.status==='provisional'),...(q.perenosy||[]).filter(h=>h.status==='provisional')]})));
function regionStatus(q){return q.status==='provisional'||(q.prazdniki||[]).some(h=>h.status==='provisional')||(q.perenosy||[]).some(h=>h.status==='provisional')?'provisional':'confirmed';}
const fixed={
 '2027-01-01':'Новогодние каникулы','2027-01-02':'Новогодние каникулы','2027-01-03':'Новогодние каникулы','2027-01-04':'Новогодние каникулы','2027-01-05':'Новогодние каникулы','2027-01-06':'Новогодние каникулы','2027-01-07':'Рождество Христово','2027-01-08':'Новогодние каникулы',
 '2027-02-23':'День защитника Отечества','2027-03-08':'Международный женский день','2027-05-01':'Праздник Весны и Труда','2027-05-09':'День Победы','2027-06-12':'День России','2027-11-04':'День народного единства'
};
export const FEDERAL_PRAZDNIKI=Object.freeze({...fixed});
const pp=[
 {otkuda:'2027-01-02',kuda:'2027-11-05',nedelya:[5]},
 {otkuda:'2027-01-03',kuda:'2027-12-31',nedelya:[5,6]},
 {otkuda:'2027-02-20',kuda:'2027-02-22',nedelya:[5]}
];
const tk=[
 {otkuda:'2027-05-01',kuda:'2027-05-03',nedelya:[5]},
 {otkuda:'2027-05-09',kuda:'2027-05-10',nedelya:[5,6]},
 {otkuda:'2027-06-12',kuda:'2027-06-14',nedelya:[5]}
];
export const FEDERAL_PERENOSY=Object.freeze([...pp,...tk].map(q=>Object.freeze({...q,nedelya:Object.freeze(q.nedelya.slice())})));
const dayMs=86400000,origin=Date.UTC(2027,0,1);
const iso=i=>new Date(origin+i*dayMs).toISOString().slice(0,10);
function index(s){
 if(typeof s!=='string')fail('Укажите дату в формате ГГГГ-ММ-ДД.');
 let v=s.trim();
 if(/^\d{2}\.\d{2}\.\d{4}$/.test(v)){const [d,m,y]=v.split('.');v=y+'-'+m+'-'+d;}
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v))fail('Укажите дату в формате ГГГГ-ММ-ДД.');
 const [y,m,d]=v.split('-').map(Number);
 if(y!==2027)fail('Доступен подтверждённый производственный календарь только за 2027 год.');
 const t=Date.UTC(y,m-1,d),i=(t-origin)/dayMs;
 if(!Number.isInteger(i)||i<0||i>=365||iso(i)!==v)fail('Такой даты нет. Проверьте число и месяц.');
 return i;
}
function config(o={}){
 if(!o||typeof o!=='object'||Array.isArray(o))fail('Укажите настройки календаря.');
 const nedelya=o.nedelya??5,region=o.region??'rf';
 if(nedelya!==5&&nedelya!==6)fail('Выберите пятидневную или шестидневную рабочую неделю.');
 const regionInfo=REGIONY.find(r=>r.id===region);
 if(!regionInfo)fail('Неизвестный регион. Выберите его из списка.');
 return {nedelya,region,regionInfo,status:regionInfo.status};
}
function applicable(q,n){return q.nedelya===undefined||q.nedelya===null||q.nedelya===n||Array.isArray(q.nedelya)&&q.nedelya.includes(n);}
function labelDate(s){const [y,m,d]=s.split('-');return d+'.'+m+'.'+y;}
function build(n,region){
 const dni=Array.from({length:365},(_,i)=>{
  const date=new Date(origin+i*dayMs),denNedeli=date.getUTCDay()||7,rabochiy=denNedeli!==7&&(n===6||denNedeli!==6),data=iso(i);
  return {data,god:2027,mesyac:date.getUTCMonth()+1,chislo:date.getUTCDate(),denNedeli,
   rabochiy,prazdnik:false,sokrashchennyy:false,perenos:false,regionalnyy:false,nazvaniePrazdnika:null,prichina:rabochiy?'Рабочий день':'Выходной по графику',status:'confirmed',tip:rabochiy?'rabochiy':'vyhodnoy'};
 });
 const day=s=>dni[index(s)],append=(q,t)=>{if(!q.prichina.includes(t))q.prichina+=(q.prichina?'; ':'')+t;};
 function holiday(data,name,regionalnyy=false){
  const q=day(data);q.rabochiy=false;q.prazdnik=true;q.regionalnyy=q.regionalnyy||regionalnyy;
  q.nazvaniePrazdnika=q.nazvaniePrazdnika?q.nazvaniePrazdnika+'; '+name:name;q.prichina=q.nazvaniePrazdnika;
 }
 for(const [date,name] of Object.entries(fixed))holiday(date,name);
 const regionTransfers=[];
 for(const h of region.prazdniki||[]){
  if(!applicable(h,n))continue;
  if(h.status==='provisional'){
   const date=h.data||h.preliminaryDate;
   if(typeof date==='string'&&/^2027-\d{2}-\d{2}$/.test(date)){const q=day(date);q.status='provisional';append(q,'Предварительная региональная дата: '+h.nazvanie+' (не включена в расчёт)');}continue;
  }
  if(h.kind==='holiday')holiday(h.data,h.nazvanie,true);
  else if(h.kind==='dayoff'){
   const q=day(h.data);q.rabochiy=false;q.regionalnyy=true;append(q,h.nazvanie+' (дополнительный выходной)');
  }else fail('Некорректный вид регионального дня: '+h.kind+'.');
  const target=h.perenos?.[n];
  if(target)regionTransfers.push({otkuda:h.data,kuda:target,regionalnyy:true});
 }
 for(const t of region.perenosy||[]){
  if(!applicable(t,n))continue;
  if(t.status==='provisional'){
   for(const date of [t.otkuda,t.kuda])if(typeof date==='string'&&/^2027-\d{2}-\d{2}$/.test(date)){const a=day(date);a.status='provisional';append(a,'Предварительный перенос не учтён');}continue;
  }
  regionTransfers.push({...t,regionalnyy:true});
 }
 const transfers=[...FEDERAL_PERENOSY.filter(t=>applicable(t,n)),...regionTransfers];
 const movedWork=new Map();
 const targetSeen=new Set(),sourceSeen=new Set();
 for(const t of transfers){
  const a=day(t.otkuda),b=day(t.kuda);
  // If a regional rule repeats an already-applied federal transfer, don't
  // duplicate the reason or turn the holiday into a working day.
  const route=t.otkuda+'>'+t.kuda;
  if(sourceSeen.has(route))continue;sourceSeen.add(route);
  const originWasHoliday=a.prazdnik;
  const targetWasWork=b.rabochiy;
  a.perenos=true;b.perenos=true;
  a.regionalnyy=a.regionalnyy||!!t.regionalnyy;b.regionalnyy=b.regionalnyy||!!t.regionalnyy;
  if(!originWasHoliday&&!a.rabochiy&&targetWasWork){
   a.rabochiy=true;a.prichina='Рабочий день вместо '+labelDate(t.kuda);
   movedWork.set(t.otkuda,t.kuda);
  }else append(a,'Перенос выходного на '+labelDate(t.kuda));
  b.rabochiy=false;
  if(!targetSeen.has(t.kuda)){if(!b.prazdnik)b.prichina='Выходной: перенос с '+labelDate(t.otkuda);else append(b,'Совпадает с переносом с '+labelDate(t.otkuda));targetSeen.add(t.kuda);}
 }
 // Накануне праздника сокращается только непосредственно предшествующий
 // рабочий день; рабочая суббота сохраняет продолжительность перенесённого
 // рабочего дня (п.1 порядка 588н). Не сокращаем обычные выходные.
 for(let i=0;i<365;i++){
  const q=dni[i];
  if(q.rabochiy){
   const next=i<364?dni[i+1]:null;
   let short=!!next?.prazdnik;
   if(movedWork.has(q.data)){
    const j=index(movedWork.get(q.data));
    short=short||j<364&&dni[j+1].prazdnik;
   }
   q.sokrashchennyy=short;
   if(short)append(q,'Рабочий день сокращён на один час');
  }
  q.tip=q.prazdnik?'prazdnik':q.rabochiy?(q.sokrashchennyy?'sokrashchennyy':'rabochiy'):'vyhodnoy';
 }
 return dni;
}
function stats(a,b,d,ref,nazvanie,extra={}){
 const slice=d.slice(a,b+1),basis=ref.slice(a,b+1),rabochie=slice.filter(x=>x.rabochiy).length,
  sokrashchennye=slice.filter(x=>x.sokrashchennyy).length,prazdnichnye=slice.filter(x=>x.prazdnik).length,
  normaRabochie=basis.filter(x=>x.rabochiy).length,normaSokrashchennye=basis.filter(x=>x.sokrashchennyy).length;
 const normy=Object.fromEntries(NORMY.map(h=>[h,(h*2*normaRabochie-10*normaSokrashchennye)/10]));
 return {nazvanie,kalendarnye:slice.length,rabochie,vyhodnye:slice.length-rabochie,prazdnichnye,vyhodnyeBezPrazdnikov:slice.length-rabochie-prazdnichnye,sokrashchennye,normy,normaRabochie,normaSokrashchennye,...extra};
}
export function kalendar(o={}){
 const c=config(o),dni=build(c.nedelya,c.regionInfo),ref=c.nedelya===5?dni:build(5,c.regionInfo);
 const mesyacy=MESYACY.map((nazvanie,i)=>{
  const start=(Date.UTC(2027,i,1)-origin)/dayMs,end=(Date.UTC(2027,i+1,1)-origin)/dayMs-1;
  return stats(start,end,dni,ref,nazvanie,{mesyac:i+1,nachalo:iso(start),konec:iso(end),status:c.status});
 });
 const kvartaly=Array.from({length:4},(_,i)=>{const a=index(mesyacy[i*3].nachalo),b=index(mesyacy[i*3+2].konec);return stats(a,b,dni,ref,(i+1)+' квартал',{kvartal:i+1,nachalo:iso(a),konec:iso(b),status:c.status});});
 const polugodiya=Array.from({length:2},(_,i)=>{const a=index(mesyacy[i*6].nachalo),b=index(mesyacy[i*6+5].konec);return stats(a,b,dni,ref,(i+1)+' полугодие',{polugodie:i+1,nachalo:iso(a),konec:iso(b),status:c.status});});
 return {god:2027,...c,dni,mesyacy,kvartaly,polugodiya,godItog:stats(0,364,dni,ref,'2027 год',{nachalo:iso(0),konec:iso(364),status:c.status})};
}
export function den(data,o={}){
 const c=config(o);return build(c.nedelya,c.regionInfo)[index(data)];
}
export function mezhdu(a,b,o={}){
 const c=config(o),i=index(a),j=index(b);
 if(i>j)fail('Дата начала должна быть не позднее даты окончания.');
 if(o.vklyuchitNachalo!==undefined&&typeof o.vklyuchitNachalo!=='boolean'||o.vklyuchitKonec!==undefined&&typeof o.vklyuchitKonec!=='boolean')fail('Неверная настройка включения границ периода.');
 const from=i+(o.vklyuchitNachalo===false?1:0),to=j-(o.vklyuchitKonec===false?1:0);
 const d=build(c.nedelya,c.regionInfo),ref=c.nedelya===5?d:build(5,c.regionInfo);
 return stats(from,to,d,ref,'Выбранный период',{nachalo:iso(i),konec:iso(j),status:c.status,nedelya:c.nedelya,region:c.region});
}
export function posleRabochih(data,n,o={}){
 const c=config(o),i=index(data);
 if(!Number.isInteger(n)||n<0||n>365)fail('Укажите целое количество рабочих дней от 0 до 365.');
 if(n===0)return iso(i);
 const d=build(c.nedelya,c.regionInfo);
 for(let j=i+1;j<365;j++)if(d[j].rabochiy&&--n===0)return iso(j);
 fail('Результат выходит за пределы 2027 года. Календарь 2028 года не рассчитан.');
}
export function otpusk(data,n,o={}){
 const c=config(o),i=index(data);
 if(!Number.isInteger(n)||n<1||n>365)fail('Укажите количество дней отпуска от 1 до 365.');
 const dniOtpuska=n,d=build(c.nedelya,c.regionInfo),prazdniki=[],holidaysNamed=[];
 let end=-1;
 for(let j=i;j<365;j++){
  if(d[j].prazdnik){prazdniki.push(d[j].data);holidaysNamed.push({data:d[j].data,nazvanie:d[j].nazvaniePrazdnika});}
  else if(--n===0){end=j;break;}
 }
 if(end<0)fail('Отпуск заканчивается после 2027 года. Календарь следующего года не рассчитан; проверьте даты отдельно.');
 let vyhodNaRabotu=null;
 for(let j=end+1;j<365;j++)if(d[j].rabochiy){vyhodNaRabotu=d[j].data;break;}
 const primechanie=(c.status==='provisional'?'Региональный календарь предварительный: неподтверждённые даты не включены. ':'')+(vyhodNaRabotu===null?'Дата выхода на работу приходится на следующий год и здесь не рассчитана.':'Выход на работу рассчитан для выбранной рабочей недели, без индивидуального сменного графика.');
 return {nachalo:iso(i),konec:iso(end),vyhodNaRabotu,kalendarnye:end-i+1,prazdniki,prazdnikiPodrobno:holidaysNamed,dniOtpuska,status:c.status,primechanie,region:c.region,nedelya:c.nedelya};
}

