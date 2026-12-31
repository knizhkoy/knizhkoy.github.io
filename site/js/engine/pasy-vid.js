import {rank,suit,RANKS,cardName,top,calcRank} from './pasy.js';
// Авторские векторные контуры мастей из приложенного образца kosyn-vid.js.
export const ZNAKI=[
'M50 91C42 79 7 57 7 31C7 5 39 1 50 26C61 1 93 5 93 31C93 57 58 79 50 91Z',
'M50 3L93 50L50 97L7 50Z',
'M50 78C37 94 9 84 10 61C10 43 30 37 39 47C17 21 36 5 50 5C64 5 83 21 61 47C70 37 90 43 90 61C91 84 63 94 50 78ZM43 70L36 96H64L57 70Z',
'M50 5C58 20 94 47 94 66C94 88 66 93 54 75L63 96H37L46 75C34 93 6 88 6 66C6 47 42 20 50 5Z'];
export const suitSvg=(su,cls='')=>'<svg class="pasy-suit '+cls+'" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="'+ZNAKI[su]+'"/></svg>';
const back=()=>'<svg viewBox="0 0 80 112" aria-hidden="true" class="pasy-back-design"><rect x="5" y="5" width="70" height="102" rx="5" fill="#2c6597" stroke="#d3e5fa" stroke-width="2"/><path d="M40 16L68 56L40 96L12 56Z M40 29L59 56L40 83L21 56Z" stroke="#d3e5fa" stroke-width="2" fill="none"/></svg>';
const face=c=>'<span class="pasy-corner"><b>'+RANKS[rank(c)]+'</b>'+suitSvg(suit(c))+'</span>'+suitSvg(suit(c),'pasy-center');
const attr=(s,d)=>(s?' data-source="'+s+'"':'')+(d?' data-target="'+d+'"':'');
function tile(c,src,dst,cls='',style='',label='',content=null){
 const body=content??(c===null?'<span class="pasy-slot-label">'+label+'</span>':face(c));
 return '<button type="button" class="pasy-card '+cls+(c===null?' pasy-empty':' pasy-suit-'+suit(c))+'" style="'+style+'"'+attr(src,dst)+' aria-label="'+(c===null?label||'Свободное место':cardName(c))+'">'+body+'</button>';
}
export function markedMove(s,a){if(!a)return null;if(s.type==='clock')return {source:'hand',target:'z:'+a[0]};if(s.type==='accordion')return {source:'a:'+a[0],target:'a:'+a[1]};if(a.length===1)return {source:'d'};return {source:a[0]+':'+a[1]+':'+a[2],target:a[3]+':'+a[4]};}
export function boardMarkup(s,selected=null,marked=null){
 const state=(src,dst)=>((src&&selected===src)?' pasy-picked':'')+((src&&marked?.source===src)?' pasy-hint':'')+((dst&&marked?.target===dst)?' pasy-target':'');
 if(s.type==='clock'){
  const dial=Array.from({length:13},(_,i)=>{const a=(i+1)*Math.PI/6,x=i===12?3:3+2.45*Math.sin(a),y=i===12?2.6:2.6-2.35*Math.cos(a),c=top(s.placed[i]),label=i===12?'К':RANKS[i+1];
   const body=(c===null?(s.piles[i].length?back():'<span class="pasy-slot-label">'+label+'</span>'):face(c))+'<span class="pasy-count">'+s.piles[i].length+'</span>';
   return '<div class="pasy-clock-place" style="--pasy-x:'+x+';--pasy-y:'+y+'">'+tile(c,'','z:'+i,state('','z:'+i),'',label,body)+'<span class="pasy-clock-hour">'+label+'</span></div>';}).join('');
  return '<div class="pasy-clock-hand">'+tile(s.hand,s.hand===null?'':'hand','',state('hand',''),'','Карта')+'<span>Открытая карта</span></div><div class="pasy-clock">'+dial+'</div>';
 }
 if(s.type==='accordion')return '<div class="pasy-accordion">'+s.piles.map((a,i)=>tile(top(a),'a:'+i,'a:'+i,state('a:'+i,'a:'+i),'','',face(top(a))+'<span class="pasy-count">'+a.length+'</span>')).join('')+'</div>';
 let h='';
 if(s.type==='calc'){
  h='<div class="pasy-top pasy-calc-home">'+s.home.map((a,i)=>tile(top(a),'','h:'+i,'pasy-home'+state('','h:'+i),'','',face(top(a))+'<span class="pasy-count">'+(a.length===13?'К':RANKS[calcRank(i,a.length)])+'</span>')).join('')+'</div>';
  h+='<div class="pasy-stock-row">'+tile(s.stock[0]??null,s.stock.length?'d:0:0':'','',state('d:0:0',''),'','Запас')+'<span>Запас: '+s.stock.length+'</span><span>Четыре стопки</span></div>';
 }else{
  if(s.home.length)h='<div class="pasy-top" style="--pasy-home:'+s.home.length+'">'+s.home.map((a,i)=>tile(top(a),'','h:'+i,'pasy-home'+state('','h:'+i),'','Дом',a.length?null:suitSvg(i%4,'pasy-center'))).join('')+'</div>';
  if(s.type==='thieves'||s.type==='scorpion'){h+='<div class="pasy-stock-row">'+tile(null,s.stock.length?'d':'','',state('d',''),'','Запас',s.stock.length?back()+'<span class="pasy-count">'+s.stock.length+'</span>':null)+(s.type==='thieves'?tile(top(s.waste),s.waste.length?'w:0:0':'','',state('w:0:0',''),'','Сброс'): '<span>Три запасные карты</span>')+'</div>';}
 }
 const cols=s.cols.map((a,c)=>'<div class="pasy-column" data-target="c:'+c+'" style="--pasy-count:'+Math.max(0,a.length-1)+'">'+(a.length?a.map((v,i)=>{const hidden=i<(s.down?.[c]||0),src=hidden||(['calc','thieves'].includes(s.type)&&i!==a.length-1)?'':'c:'+c+':'+i,cls='pasy-stack-card'+state(src,'c:'+c)+(hidden?' pasy-covered':'');
 return hidden?'<span class="pasy-card '+cls+'" style="--pasy-i:'+i+'" aria-label="Закрытая карта">'+back()+'</span>':tile(v,src,'c:'+c,cls,'--pasy-i:'+i);}).join(''):tile(null,'','c:'+c,'pasy-stack-card'+state('','c:'+c),'--pasy-i:0','Пусто'))+'</div>').join('');
 return h+'<div class="pasy-grid" style="--pasy-cols:'+s.cols.length+'">'+cols+'</div>';
}
export function layout(type){
 if(type==='clock'){return Array.from({length:13},(_,i)=>{const a=(i+1)*Math.PI/6;return [i===12?3:3+2.4*Math.sin(a),i===12?2.6:2.6-2.4*Math.cos(a)];});}
 if(type==='accordion')return Array.from({length:52},(_,i)=>[i%10,Math.floor(i/10)]);
 if(type==='calc')return [...Array.from({length:4},(_,i)=>[i,0]),...Array.from({length:4},(_,i)=>[i,1.65]),[4,0]];
 const n=type==='thieves'?10:7,out=[];for(let i=0;i<n;i++)for(let j=0;j<(type==='thieves'?4:type==='scorpion'?7:i?i+5:1);j++)out.push([i,.6+j*.23]);if(type!=='scorpion')for(let i=0;i<(type==='thieves'?10:4);i++)out.push([i,-.75]);else out.push([0,-.75]);return out;
}
