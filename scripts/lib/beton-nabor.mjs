import { T,levo,liniya,pole,zagolovok,abzac,listy,OTV,tablica } from './chasti-lista.mjs';
import { nabor,dva } from './shkola-listy.mjs';
import { KLASSY,F,sostav,ZADACHI,obem,ZNAK } from '../../site/js/engine/beton.js';
const foot=(s)=>levo(s,12,275,4.4,{c:'#444'});
const head=(t,pod)=>[T(t,105,18,6.8),T(pod,105,28,4.4,{c:'#444'})];
function materials(){
 const out=head('Список материалов','Запишите данные перед закупкой.');
 out.push(levo('Объект:',12,42,4.8),liniya(36,44,198,44),levo('Дата:',12,55,4.8),liniya(31,57,198,57));
 const tab=tablica(12,65,[54,44,44,44],15,[['Материал','Количество','Цена, руб.','Сумма, руб.'],['Готовый бетон','','',''],['Цемент','','',''],['Песок','','',''],['Щебень','','',''],['Вода','','',''],['Арматура','','',''],['Проволока','','',''],['Доски','','',''],['Доставка','','',''],['Прочее','','',''],['Итого','','','']],{size:4.6,shs:4.4,shapka:11,levyy:[0]});
 out.push(...tab.chasti,levo('Общий объём с запасом:',12,250,4.8),liniya(76,252,198,252),foot('Уточните состав, количество и доставку перед заказом.'));
 return out;
}
function cement(){
 const out=head('Расход цемента на куб бетона','Ориентир для закупки, килограммы на 1 м³.');
 const tab=tablica(12,39,[46,43,48,49],22,[['Класс','Марка','Цемент М400','Цемент М500'],...KLASSY.map(k=>['В'+k[0].replace('.',','),k[1],'≈ '+F(sostav(1,k[0],'400').mass.cement,1),'≈ '+F(sostav(1,k[0],'500').mass.cement,1)])],{size:5,shs:4.4,shapka:12,levyy:[]});
 out.push(...tab.chasti);
 let y=216;
 for(const s of ['По СНиП 82-02-95, таблица 21. Для М500 расход умножен на 0,88.','Масса мешка: 25, 40 или 50 кг. Число мешков округляют вверх.','Состав смеси подбирает лаборатория по требованиям проекта.']){
  const a=abzac(s,12,y,163,4.8,{shag:7});out.push(...a.chasti);y=a.niz+3;
 }
 out.push(foot('Объём вашего заказа: _________________________ куб. м'));
 return out;
}
function journal(){
 const out=head('Журнал заливки бетона','Записывайте данные каждой поставки.');
 out.push(levo('Объект:',12,42,4.8),liniya(36,44,198,44));
 const tab=tablica(12,55,[34,33,35,34,50],21,[['Дата','Время','Объём, м³','Класс','Документ'],...Array.from({length:8},()=>['','','','',''])],{size:4.6,shs:4.4,shapka:12,levyy:[]});
 out.push(...tab.chasti,levo('Температура воздуха:',12,249,4.8),liniya(69,251,198,251),levo('Примечания:',12,263,4.8),liniya(48,265,198,265),foot('Храните документы на поставленные партии.'));
 return out;
}
const take=[0,2,3,4,5,6,11,14].map(i=>ZADACHI[i]);
function zadachi(answers){
 const out=head(answers?'Объём бетона: ответы':'Задачи на объём бетона',answers?'Сверьте ход вычислений и результат.':'Найди объём в кубических метрах.');let y=39;
 for(let i=0;i<take.length;i++){
   const q=take[i];const a=abzac((i+1)+'. '+q.q.replace('Найдите','Найди'),12,y,162,4.4,{shag:5.9});out.push(...a.chasti);
   const base=a.niz;
   if(answers){const r=abzac(q.formula.replace(/n/g,'число ступеней')+' '+ZNAK(q.V,5)+' '+F(q.V,5)+' м³.',18,base+1,155,4.4,{c:OTV,zhirno:true,shag:5.9});out.push(...r.chasti);if(r.niz>y+28)throw Error('Ответ не поместился');}
   else{out.push(liniya(18,base+4,198,base+4,.2,'#888'),liniya(18,base+10,198,base+10,.2,'#888'));if(base+10>y+28)throw Error('Нет места для ответа');}
   y+=29.5;
 }
 out.push(foot(answers?'Проверь, что в каждом ответе указаны кубические метры.':'Перед ответом проверь размеры и единицы.'));
 return out;
}
const l=[
 {id:'materialy',n:'Список материалов для бетона',alt:'Пустая таблица закупки стройматериалов и итоговая сумма',t:'Список материалов',listy:listy(materials)},
 {id:'rashod',n:'Таблица расхода цемента',alt:'Расход цемента М400 и М500 для семи классов бетона',t:'Расход на куб',listy:listy(cement)},
 {id:'zhurnal',n:'Журнал заливки бетона',alt:'Поля даты времени объёма класса и документа поставки',t:'Журнал заливки',listy:listy(journal)},
 {id:'zadachi',n:'Задачи на объём бетона с ответами',alt:'Восемь геометрических задач и отдельный лист решений',t:'Задачи на объём',listy:dva(zadachi)}
];
export const NABORY={beton:nabor('kalkulyator-betona',l,[0,1,2,'#c2a486'],['Бетон','расход материалов','<g fill="#ffe5a6" stroke="#333"><path d="M22 35H84L98 24H36Z M22 35V72H84V35 M84 72L98 61V24"/><rect x="42" y="46" width="26" height="16" fill="#fff"/></g>'])};
