import {KLASSY,PREDMETY,temy,sobrat,smeshannyy,layoutList} from '../../site/js/engine/rablist.js';
import {listy} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
const mat={
 1:['chislo5','chislo6','slozhenie'],
 2:['slozhenie','umnozhenie','chetvert3'],
 3:['umnozhenie','ploshchad','doli'],
 4:['chisla','zadachi','dvizhenie']
};
// восемь заданий, а если на одну страницу не помещаются – меньше
function nayti(g,subject,id,seed){for(const n of [8,7,6,5]){const q=sobrat(g,subject,id,1,n,seed);if(q.ok&&layoutList(q).length===1)return q;}return {ok:false,error:'лист не собрался: '+g+' '+subject+' '+id};}
function works(g){
 const sheets=[];
 const sel={mat:mat[g],rus:temy(g,'rus').slice(0,4).map(t=>t.id),mir:temy(g,'mir').slice(0,4).map(t=>t.id)};
 for(const [subject,items] of Object.entries(sel)){
   for(const [i,id] of items.entries()){
     const q=nayti(g,subject,id,1000*g+sheets.length*23+17);
     if(!q.ok)throw Error(q.error);
     sheets.push(q);
   }
 }
 sheets.push(smeshannyy(g,1000*g+777));return sheets;
}
const icon=g=>'<path d="M27 18H93V96H27Z" fill="#fff" stroke="#385f85" stroke-width="2"/><path d="M37 38H82M37 52H82M37 66H82M37 80H68" stroke="#385f85" stroke-width="2"/><circle cx="88" cy="91" r="16" fill="#d3e9f2" stroke="#385f85" stroke-width="2"/><path d="M81 91l5 5 10 -12" stroke="#257242" stroke-width="3" fill="none"/>';
const card=(g,q)=>{
 const pages=layoutList(q),keys=layoutList(q,true);if(pages.length!==1||keys.length!==1)throw Error('Статический лист должен занимать один А4: '+q.title);
 return {id:q.subject+'-'+q.theme,n:'Рабочий лист '+g+' класс: '+q.title,alt:'лист '+g+' класс, '+q.title+', '+q.cards.length+' заданий и ответы',t:q.title,listy:listy(()=>pages[0],()=>keys[0])};
};
export const NABORY=Object.fromEntries(KLASSY.map(g=>['rablist'+g,nabor('rabochie-listy-'+g+'-klass',works(g).map(q=>card(g,q)),[0,3,7,'#436f99'],['Рабочие листы',g+' класс',icon(g)])]));
