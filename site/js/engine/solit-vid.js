import {rank,suit,RANKS,cardName,top,exposed,freeRun} from './solit.js';
// Контуры из приложенного авторского образца косынки.
export const ZNAKI=[
 'M50 91C42 79 7 57 7 31C7 5 39 1 50 26C61 1 93 5 93 31C93 57 58 79 50 91Z',
 'M50 3L93 50L50 97L7 50Z',
 'M50 78C37 94 9 84 10 61C10 43 30 37 39 47C17 21 36 5 50 5C64 5 83 21 61 47C70 37 90 43 90 61C91 84 63 94 50 78ZM43 70L36 96H64L57 70Z',
 'M50 5C58 20 94 47 94 66C94 88 66 93 54 75L63 96H37L46 75C34 93 6 88 6 66C6 47 42 20 50 5Z'
];
export const suitSvg=(su,cls='')=>'<svg class="solit-suit '+cls+'" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="'+ZNAKI[su]+'"/></svg>';
export const face=c=>'<span class="solit-corner"><b>'+RANKS[rank(c)]+'</b>'+suitSvg(suit(c))+'</span>'+suitSvg(suit(c),'solit-center');
export const back=()=>'<svg viewBox="0 0 80 112" aria-hidden="true" class="solit-back-design"><rect x="5" y="5" width="70" height="102" rx="5" fill="#2c6597" stroke="#d3e5fa" stroke-width="2"/><path d="M40 16L68 56L40 96L12 56Z M40 29L59 56L40 83L21 56Z" stroke="#d3e5fa" stroke-width="2" fill="none"/></svg>';
const attr=(src,dst)=>(src?' data-source="'+src+'"':'')+(dst?' data-target="'+dst+'"':'');
function tile(c,src,dst,classes='',style='',label=''){
 const body=c===null?'<span class="solit-slot-label">'+label+'</span>':face(c),cl='solit-card '+classes+(c===null?' solit-empty':' solit-suit-'+suit(c));
 return '<button type="button" class="'+cl+'" style="'+style+'"'+attr(src,dst)+' aria-label="'+(c===null?label:cardName(c))+'">'+body+'</button>';
}
export function positions(type){
 if(type==='pyramid'){let out=[];for(let r=0;r<7;r++)for(let c=0;c<=r;c++)out.push([(6-r)/2+c,r]);return out;}
 return [[1.5,0],[4.5,0],[7.5,0],[1,1],[2,1],[4,1],[5,1],[7,1],[8,1],...Array.from({length:9},(_,i)=>[i+.5,2]),...Array.from({length:10},(_,i)=>[i,3])];
}
export function boardMarkup(s,selected,hint){
 const picked=(src)=>src&&selected===src?' solit-picked':'',hs=src=>src&&hint?.source===src?' solit-hint':'',ht=dst=>dst&&hint?.target===dst?' solit-target':'';
 if(s.type==='free'){
  const cells=s.cells.map((c,i)=>tile(c,c===null?'':'x:'+i+':0','x:'+i,'solit-top-card'+picked('x:'+i+':0')+hs('x:'+i+':0')+ht('x:'+i),'','Ячейка')).join('');
  const homes=s.home.map((n,i)=>tile(n?n-1+i*13:null,'','h:'+i,'solit-top-card solit-home'+ht('h:'+i),'','Дом')).join('');
  const cols=s.cols.map((a,c)=>'<div class="solit-column" data-target="c:'+c+'" style="--solit-count:'+Math.max(0,a.length-1)+'">'+(a.length?a.map((v,i)=>tile(v,freeRun(s,c,i)?'c:'+c+':'+i:'','c:'+c,'solit-stack-card'+picked('c:'+c+':'+i)+hs('c:'+c+':'+i)+ht('c:'+c),'--solit-i:'+i,'')).join(''):tile(null,'','c:'+c,'solit-stack-card'+ht('c:'+c),'--solit-i:0','Пусто'))+'</div>').join('');
  return '<div class="solit-top-grid">'+cells+homes+'</div><div class="solit-grid solit-eight">'+cols+'</div>';
 }
 const stock='<button type="button" class="solit-card solit-stock'+hs('d')+'" data-source="d" aria-label="Запас: '+s.stock.length+'">'+(s.stock.length?back():'<span class="solit-slot-label">'+(s.type==='pyramid'&&s.pass<3&&s.waste.length?'Снова':'Пусто')+'</span>')+'<span class="solit-count">'+s.stock.length+'</span></button>';
 const w=top(s.waste),wsrc=s.type==='pyramid'&&w!==null?'p:28':'';
 const waste=tile(w,wsrc,'w','solit-top-card'+picked(wsrc)+hs(wsrc)+ht('w'),'','Сброс');
 if(s.type==='golf'){
  const cols=s.cols.map((a,c)=>'<div class="solit-column" data-target="g:'+c+'" style="--solit-count:'+Math.max(0,a.length-1)+'">'+(a.length?a.map((v,i)=>tile(v,i===a.length-1?'g:'+c:'','g:'+c,'solit-stack-card'+(i===a.length-1?hs('g:'+c):''),'--solit-i:'+i)).join(''):tile(null,'','g:'+c,'solit-stack-card','--solit-i:0','Пусто'))+'</div>').join('');
  return '<div class="solit-stock-row">'+stock+waste+'</div><div class="solit-grid solit-seven">'+cols+'</div>';
 }
 const pyramid=s.type==='pyramid',ps=positions(s.type),cards=s.table.map((c,i)=>{
  if(c===null)return '';const [x,y]=ps[i],open=exposed(s,i),src=(pyramid?'p:':'t:')+i,style='--solit-x:'+x+';--solit-y:'+y;
  if(!pyramid&&!open)return '<span class="solit-card solit-triangle-card solit-back" style="'+style+'" aria-label="Закрытая карта">'+back()+'</span>';
  if(!open)return '<span class="solit-card solit-triangle-card solit-obscured solit-suit-'+suit(c)+'" style="'+style+'" aria-label="Закрытая карта">'+face(c)+'</span>';
  return tile(c,src,src,'solit-triangle-card'+picked(src)+hs(src)+ht(src),style);
 }).join('');
 return '<div class="solit-stock-row">'+stock+waste+(pyramid?'<span class="solit-pass">Проход '+s.pass+' / 3</span>':'')+'</div><div class="solit-triangle '+(pyramid?'solit-pyramid':'solit-peaks')+'">'+cards+'</div>';
}
export function hintMarkup(s,a){if(!a)return null;if(a[0]==='d')return {source:'d'};if(s.type==='free')return {source:a[0]+':'+a[1]+':'+a[2],target:a[3]+':'+a[4]};if(s.type==='pyramid')return {source:'p:'+a[0],target:a.length===2?(a[1]===28?'w':'p:'+a[1]):null};if(s.type==='golf')return {source:'g:'+a[0],target:'w'};return {source:'t:'+a[0],target:'w'};}
