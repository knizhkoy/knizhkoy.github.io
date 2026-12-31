import { SUBJECTS } from './ogebal.js';
const T=(t,x,y,size=4.6,extra={})=>({t:String(t),x,y,size,sleva:true,...extra});
const L=(x,y,x2,y2)=>({d:`M${x} ${y}L${x2} ${y2}`,m:[0,0,1],stroke:'#777777',lw:0.28});
export function report(m){
 const out=[T('Мои баллы ОГЭ 2027',14,19,7,{zhirno:true}),T('Расчёт по шкале 2026 года, а не итог ГИА.',14,30),T('Для изменённых работ – ориентир по доле максимума.',14,38)];
 m.results.forEach((r,i)=>{
  const d=SUBJECTS[r.k],y=53+i*47;
  out.push(T(d.name,14,y,5.8,{zhirno:true}),
   T('Баллы: '+r.b+' из '+r.max,14,y+10,5),
   T((r.orient?'Ориентир: ':'Отметка по шкале 2026: ')+r.o,14,y+20,5));
  if(r.k==='ma')out.push(T('Геометрия: '+r.u,125,y+10,4.6));
  if(r.k==='ru')out.push(T('Грамотность: '+r.u,125,y+10,4.6));
  const status=r.profile.length>1?'Профили по 2026: '+r.profile.filter(p=>p.ok).length+' из 3':(r.orient?'Ориентир для профиля: ':'Порог профиля 2026: ')+(r.profile[0].ok?'достигнут':'не достигнут');
  out.push(T(status,14,y+30),L(14,y+36,196,y+36));
 });
 out.push(T('Средняя расчётная отметка: '+String(m.average).replace('.',','),14,246,5.5,{zhirno:true}),T('Решение о зачислении принимает школа.',14,257),T('Шкалу на 2027 год уточняйте в своём регионе.',14,265));
 return out;
}
