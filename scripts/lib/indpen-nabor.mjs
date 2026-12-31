import {nabor} from './shkola-listy.mjs';
import {T,levo,liniya,pole,listy,abzac,OTV} from './chasti-lista.mjs';
import {DATA,current,fmt,pct,rub,table,MONTHS} from '../../site/js/engine/indpen.js';
const {feb,apr}=DATA.insurance;
const title=(a,b)=>[T(a,105,18,7,{zhirno:true}),T(b,105,27,4.5)];
function grid(out,rows,widths,y,h,head,fontsize=5.4){
 const x=12,h0=12,total=widths.reduce((a,b)=>a+b,0);
 out.push(pole(x,y,total,h0,'#fff0bc',0));let xx=x;
 head.forEach((s,j)=>{out.push(T(s,xx+widths[j]/2,y+7.9,4.8,{zhirno:true}));xx+=widths[j];});
 rows.forEach((r,i)=>{
  const yy=y+h0+i*h; if(i%2)out.push(pole(x,yy,total,h,'#f6f5ee',0));let xx=x;
  r.forEach((v,j)=>{if(v!=='')out.push(T(v,xx+widths[j]/2,yy+h/2+fontsize*.32,fontsize));xx+=widths[j];});
 });
 const bottom=y+h0+rows.length*h;
 xx=x;for(const d of [...widths,0]){out.push(liniya(xx,y,xx,bottom,.25));xx+=d;}
 out.push(liniya(x,y,x+total,y,.3));for(let i=0;i<=rows.length;i++)out.push(liniya(x,y+h0+h*i,x+total,y+h0+h*i,.25));
 return bottom;
}
function bigTable(){
 const out=title('Индексация пенсий в 2027 году','Плановый расчёт, суммы в рублях.');
 const rows=table().map(([a,b,c])=>[rub(a/100),fmt(b),fmt(c)]);
 grid(out,rows,[62,62,62],34,12.7,['До февраля','Февраль, ≈','Апрель, ≈'],5.8);
 out.push(...abzac('Обычная страховая пенсия без надбавок. Фиксированная выплата до февраля: '+fmt(current.fixed)+' руб. Суммы после повышения приблизительные.',12,268,158,4.3).chasti);
 return out;
}
function cards(out,entries,top,height,gap=5){
 entries.forEach(([h,t],i)=>{
  const y=top+i*(height+gap);
  out.push(pole(12,y,186,height,'#fff7de',0.35),levo(h,18,y+11,7,{zhirno:true,c:OTV}));
  const a=abzac(t,18,y+23,162,6.4,{shag:8.6});out.push(...a.chasti);
  if(a.niz>y+height+2)throw Error('Рамка: '+h+' низ '+a.niz+' > '+(y+height));
 });
}
function dates(){
 const out=title('Когда повысят пенсию','План и правила на '+DATA.checked+'.');
 cards(out,[
 ['1 февраля: страховые пенсии','План: плюс '+pct(feb.bps)+' % к обеим частям страховой пенсии.'],
 ['1 апреля: страховые пенсии','План: плюс '+pct(apr.bps)+' % к части за баллы. Фиксированная выплата не повышается второй раз.'],
 ['1 апреля: социальные пенсии','План: плюс '+pct(DATA.social.bps)+' %. Окончательная ставка будет утверждена отдельно.'],
 ['1 октября: военные пенсии','План: плюс '+pct(DATA.military.future.bps)+' % к довольствию, из которого рассчитывают пенсию.']
 ],35,53,5);
 out.push(...abzac('Заявление на индексацию не нужно. Уточняйте даты выплат в своём отделении Социального фонда.',12,270,158,4.3).chasti);
 return out;
}
function fraud(){
 const out=title('Осторожно, мошенники!','Для индексации пенсии не надо подтверждать данные по телефону.');
 cards(out,[
 ['Законная индексация','Пенсию повышают автоматически. Не подавайте заявление по ссылке из чужого сообщения.'],
 ['Никому не сообщайте коды','Сотрудники фонда не требуют коды из сообщений, пароль от Госуслуг или реквизиты карты.'],
 ['Завершите разговор','Если звонящий торопит вас или обещает прибавку за деньги, положите трубку. Не переходите по ссылкам.'],
 ['Позвоните самостоятельно','Используйте телефон фонда с официального сайта. Если сообщили данные карты, немедленно позвоните в банк.']
 ],32,55,5);
 out.push(...abzac('Проверьте сведения на сайте фонда или в клиентской службе.',12,275,158,4.3).chasti);
 return out;
}
function monthly(){
 const out=title('Моя пенсия по месяцам','2027 год. Записывайте фактические суммы в рублях.');
 grid(out,MONTHS.map(m=>[m,'','','']),[49,49,45,43],36,18.2,['Месяц','Поступило','Прибавка','Дата'],5.6);
 out.push(levo('Примечание:',12,275,4.6),liniya(45,276,198,276,.25,'#888'));
 return out;
}
export const NABORY={indpen:nabor('indeksaciya-pensiy-2027',[
 {id:'tablica',n:'Индексация пенсий 2027: таблица сумм',alt:'Суммы до повышения, в феврале и апреле',t:'Таблица «было – станет»',listy:listy(bigTable)},
 {id:'daty',n:'Памятка о датах индексации 2027',alt:'Четыре даты плановых повышений пенсий',t:'Даты индексации',listy:listy(dates)},
 {id:'moshenniki',n:'Памятка для пенсионеров: осторожно, мошенники',alt:'Правила безопасного общения и защиты кодов',t:'Осторожно, мошенники!',listy:listy(fraud)},
 {id:'uchet',n:'Учёт пенсии за 2027 год по месяцам',alt:'Таблица поступлений и дат за двенадцать месяцев',t:'Учёт пенсии по месяцам',listy:listy(monthly)}
],[0,1,2,'#246652'],['Индексация пенсий','2027 год','<rect x="18" y="28" width="84" height="43" rx="3" fill="#fff0bc"/><text x="60" y="48" font-size="15" text-anchor="middle">+'+pct(feb.bps)+' %</text><text x="60" y="63" font-size="8" text-anchor="middle">план на февраль</text>'])};
