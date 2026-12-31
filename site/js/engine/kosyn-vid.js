import {mast,rang,RANGI,MASTI,imya,top,card} from './kosyn.js';
// Собственные векторные знаки мастей, без картинок и чужих значков.
export const ZNAKI=[
 'M50 91C42 79 7 57 7 31C7 5 39 1 50 26C61 1 93 5 93 31C93 57 58 79 50 91Z',
 'M50 3L93 50L50 97L7 50Z',
 'M50 78C37 94 9 84 10 61C10 43 30 37 39 47C17 21 36 5 50 5C64 5 83 21 61 47C70 37 90 43 90 61C91 84 63 94 50 78ZM43 70L36 96H64L57 70Z',
 'M50 5C58 20 94 47 94 66C94 88 66 93 54 75L63 96H37L46 75C34 93 6 88 6 66C6 47 42 20 50 5Z'
];
export const suitSvg=(su,cls='')=>'<svg class="'+cls+'" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="'+ZNAKI[su]+'"/></svg>';
const backSvg='<svg viewBox="0 0 80 112" aria-hidden="true" class="kosyn-back-design"><rect x="5" y="5" width="70" height="102" rx="5" fill="#2c6597" stroke="#d3e5fa" stroke-width="2"/><path d="M40 16L68 56L40 96L12 56Z M40 29L59 56L40 83L21 56Z M10 20L22 8 M58 104L70 92 M70 20L58 8 M22 104L10 92" stroke="#d3e5fa" stroke-width="2" fill="none"/></svg>';
export function face(c){
 const su=mast(c);return '<span class="kosyn-corner"><b>'+RANGI[rang(c)]+'</b>'+suitSvg(su)+'</span>'+suitSvg(su,'kosyn-center-suit');
}
export const back=()=>backSvg;
export function sourceKey(s){return !s?'':s.t==='w'?'w':s.t==='f'?'f:'+s.su:'c:'+s.c+':'+s.i;}
export function targetKey(t){return !t?'':t.t==='f'?'f:'+t.su:'c:'+t.c;}
export function parseSource(k){if(k==='w')return {t:'w'};const [t,a,b]=String(k||'').split(':');return t==='c'?{t,c:Number(a),i:Number(b)}:t==='f'?{t,su:Number(a)}:null;}
export function parseTarget(k){const [t,a]=String(k||'').split(':');return t==='c'?{t,c:Number(a)}:t==='f'?{t,su:Number(a)}:null;}
export function metrics(width,viewportHeight,large=false){
 const w=Math.max(30,Math.min(103,(width-24)/7)),h=w*(large?1.55:1.43);
 return {w,h,hidden:Math.max(7,Math.min(18,w*.18)),face:Math.max(18,Math.min(34,w*.38)),minFace:large?Math.max(20,Math.min(30,w*.31)):Math.max(18,Math.min(26,w*.28)),target:Math.max(205,Math.min(520,viewportHeight*.56))};
}
export function columnMetrics(length,hidden,m){
 const open=Math.max(0,length-hidden);
 const step=open>1?Math.max(m.minFace,Math.min(m.face,(m.target-m.h-hidden*m.hidden)/(open-1))):m.face;
 const offsets=Array.from({length},(_,i)=>Math.round(i<=hidden?i*m.hidden:hidden*m.hidden+(i-hidden)*step));
 return {offsets,height:Math.ceil((offsets.length?offsets[offsets.length-1]:0)+m.h)};
}
export function boardMarkup(s,m,selected,hintInfo){
 const sel=sourceKey(selected),hsrc=sourceKey(hintInfo?.source),ht=targetKey(hintInfo?.target);
 const cc=(key,target,source)=>'kosyn-card'+(target===ht?' kosyn-hint-target':'')+(source&&source===sel?' kosyn-selected':'')+(source&&source===hsrc?' kosyn-hint-source':'');
 const stock='<button type="button" id="ko-stock" class="kosyn-card kosyn-stock'+(hintInfo?.draw?' kosyn-hint-source':'')+'" data-focus="stock" aria-label="'+(s.stock.length?'Сдать карты. В колоде '+s.stock.length:s.waste.length?'Перевернуть сброс':'Колода пуста')+'">'+(s.stock.length?back()+'<span class="kosyn-count">'+s.stock.length+'</span>':'<span class="kosyn-empty-label">'+(s.waste.length?'↻':'–')+'</span>')+'</button>';
 const shown=s.waste.slice(-s.draw);
 const waste='<div class="kosyn-waste" aria-label="Сброс">'+(shown.length?shown.map((c,i)=>{
  const active=i===shown.length-1,body=face(c),style='--kosyn-waste-x:'+Math.round(i*m.w*.48)+'px';
  const cl=cc('',null,active?'w':'')+' kosyn-waste-card kosyn-suit-'+mast(c);
  return active?'<button type="button" class="'+cl+'" style="'+style+'" data-source="w" data-focus="card-'+c+'" aria-label="'+imya(c)+', верхняя карта сброса">'+body+'</button>':'<span class="'+cl+'" style="'+style+'" aria-hidden="true">'+body+'</span>';
 }).join(''):'<span class="kosyn-card kosyn-empty kosyn-waste-card" style="--kosyn-waste-x:0px" aria-label="Сброс пуст"></span>')+'</div>';
 const homes=s.found.map((n,su)=>{
  const target='f:'+su,source=n?target:'',c=n?card(su,n):null;
  return '<button type="button" class="'+cc('','f:'+su,source)+' kosyn-home kosyn-suit-'+su+(n?'':' kosyn-empty')+'" data-target="'+target+'" '+(n?'data-source="'+source+'" data-focus="card-'+c+'"':'data-focus="home-'+su+'"')+' aria-label="Дом '+MASTI[su]+': '+(n?n+' карт, '+imya(c):'пуст')+'">'+(n?face(c):suitSvg(su,'kosyn-placeholder-suit'))+'</button>';
 }).join('');
 const cols=s.cols.map((a,c)=>{
  const h=s.hidden[c],geo=columnMetrics(a.length,h,m),target='c:'+c;
  const cards=a.map((v,i)=>{
   const style='--kosyn-y:'+geo.offsets[i]+'px';
   if(i<h)return '<span class="kosyn-card kosyn-table-card kosyn-covered" style="'+style+'" aria-label="Закрытая карта">'+back()+'</span>';
   const source='c:'+c+':'+i,selectedGroup=selected?.t==='c'&&selected.c===c&&i>=selected.i;
   const cl=cc('',target,source)+' kosyn-table-card kosyn-suit-'+mast(v)+(selectedGroup?' kosyn-selected-group':'');
   return '<button type="button" class="'+cl+'" style="'+style+'" data-source="'+source+'" data-target="'+target+'" data-focus="card-'+v+'" aria-label="'+imya(v)+', столбец '+(c+1)+(i<a.length-1?', с колонной карт':'')+'">'+face(v)+'</button>';
  }).join('');
  return '<div class="kosyn-column" data-target="'+target+'" style="--kosyn-col-h:'+geo.height+'px" aria-label="Столбец '+(c+1)+', закрытых карт '+h+'">'+(a.length?cards:'<button type="button" class="'+cc('',target,'')+' kosyn-table-card kosyn-empty" style="--kosyn-y:0px" data-target="'+target+'" data-focus="empty-'+c+'" aria-label="Пустой столбец '+(c+1)+'"><span class="kosyn-empty-label">К</span></button>')+'</div>';
 }).join('');
 return '<div class="kosyn-top">'+stock+waste+homes+'</div><div class="kosyn-table">'+cols+'</div>';
}
