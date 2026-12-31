// Школьный словарь частиц; значение зависит от контекста.
import {CHASTICY,PRIMERY} from './chast-slova.js';
export const RAZRYADY=['Формообразующая','Отрицательная','Вопросительная','Восклицательная','Усилительная','Указательная','Уточняющая','Ограничительная','Сомнение','Смягчение побуждения','Передача чужих слов','Утвердительная','Сравнительная'];
const norm=s=>String(s??'').trim().toLowerCase().replace(/[–—−]/g,'-').replace(/\s+/g,' ').replace(/ё/g,'е');
export const SLOVAR=CHASTICY.map(([slovo,razryad,smysl,napisanie,primer,drugoe=''])=>({slovo,razryad,smysl,napisanie,primer,drugoe}));
const slovMap=new Map(SLOVAR.map(r=>[norm(r.slovo),r]));
export function nayti(v){
 const k=norm(v);if(!k)return {ok:false,soobshchenie:'Введите частицу или выберите её из списка.'};
 const r=slovMap.get(k)||slovMap.get('-'+k);
 if(!r)return {ok:false,soobshchenie:'Такой частицы нет в списке. Проверьте написание и часть речи в словаре.'};
 return {ok:true,...r};
}
export function neNi({otricanie=true,usilenie=false,ustupka=false}={}){
 if([otricanie,usilenie,ustupka].some(v=>typeof v!=='boolean'))return {ok:false,otvet:'Выберите ответ на каждый вопрос.'};
 const n=[otricanie,usilenie,ustupka].filter(Boolean).length;
 if(n!==1)return {ok:true,otvet:'Уточните смысл',pravilo:'Отметьте только один смысл именно пропуска: прямое отрицание, усиление отрицания или обобщение.',primer:'Не пришёл. Ни разу не пришёл. Куда ни посмотришь, всюду снег.'};
 if(otricanie)return {ok:true,otvet:'НЕ',pravilo:'НЕ выражает отрицание.',primer:'Коля не забыл тетрадь.'};
 if(usilenie)return {ok:true,otvet:'НИ',pravilo:'НИ усиливает отрицание. Оно может быть и пропущенным.',primer:'Лена не пропустила ни одного урока.'};
 return {ok:true,otvet:'НИ',pravilo:'НИ в обобщающем придаточном усиливает утверждение. НИ повторяется и в отрицательном перечислении.',primer:'Куда ни посмотришь, всюду снег.'};
}
const opts={
 find:[],
 razryad:RAZRYADY,
 ne:['не','ни'],
 soyuz:['Частица','Союз'],
 defis:['Слитно','Раздельно','Через дефис'],
 prist:['Частица','Приставка','Постфикс']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const vopr={find:'Найдите частицу.',razryad:'Определите разряд выделенной частицы.',ne:'Вставьте НЕ или НИ.',soyuz:'Выделенное слово – частица или союз?',defis:'Как пишется выделенное сочетание?',prist:'Что выделено?'};
export const UPR=PRIMERY.map(([tip,pole,otvet,pravilo,varianty],i)=>{
 const list=varianty??(tip==='razryad'?[otvet,...opts.razryad.filter(v=>v!==otvet).slice(i%9,i%9+3)]:opts[tip]);
 const v=list.map(t=>({t:esc(t),verno:t===otvet,h:pravilo}));
 return {id:i,tip,pole,otvet,pravilo,vopros:vopr[tip],v};
});
export function voprosy(k=15,random=Math.random){
 const a=UPR.slice();for(let j=a.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[a[i],a[j]]=[a[j],a[i]];}
 return a.slice(0,k).map(q=>{const v=q.v.slice();for(let j=v.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[v[i],v[j]]=[v[j],v[i]];}return {...q,v};});
}
export function shag({q,k}){return k?null:{pole:esc(q.pole).replace(/\[([^\]]+)\]/g,'<b>$1</b>'),vopros:q.vopros,v:q.v};}
