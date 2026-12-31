import {absp,svoi,SHORT,protiv} from './nardy.js';
export const TOCHKI=[[],[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
export const ORDER=[...Array.from({length:12},(_,i)=>i+13),...Array.from({length:12},(_,i)=>12-i)];
export const labelMove=m=>(m.from===25?'Бар':m.from)+' → '+(m.to===0?'выброс':m.to)+' ('+m.die+')';
export function kubik(n){
 return '<svg viewBox="0 0 40 40" role="img" aria-label="'+n+'"><rect x="1" y="1" width="38" height="38" rx="5" fill="#fff" stroke="#222" stroke-width="1.5"/>'+TOCHKI[n].map(i=>'<circle cx="'+(10+(i%3)*10)+'" cy="'+(10+Math.floor(i/3)*10)+'" r="3.4" fill="#222"/>').join('')+'</svg>';
}
export function boardHtml(type,positions,active,allowed=[],selected=null,interactive=true,focus=null){
 const starts=new Set(allowed.map(m=>m.from)),targets=new Set(allowed.filter(m=>m.from===selected).map(m=>m.to));
 return ORDER.map((p,i)=>{
  const own=svoi(type,active,p),w=positions[0][p],black=positions[1][protiv(type,p)],count=w||black;
  const color=w?'nardy-white':'nardy-black';
  const classes=['nardy-point',i<12?'nardy-top':'nardy-bottom',i%2?'nardy-pale':'nardy-dark',
    i%12===5?'nardy-middle':'',starts.has(own)?'nardy-allowed':'',selected===own?'nardy-selected':'',targets.has(own)?'nardy-target':''].filter(Boolean).join(' ');
  const pieces=Array.from({length:Math.min(count,5)},(_,j)=>'<span aria-hidden="true" class="nardy-piece '+color+'">'+(count>5&&j===4?'<b>'+count+'</b>':'')+'</span>').join('');
  const label='Пункт '+own+(count?', '+(w?'белых':'чёрных')+' шашек '+count:', пусто')+(targets.has(own)?', разрешённый ход':'');
  const body='<span class="nardy-triangle" aria-hidden="true"></span><small class="nardy-number">'+own+'</small><span class="nardy-stack">'+pieces+'</span>';
  return interactive?'<button type="button" class="'+classes+'" data-abs="'+p+'" aria-label="'+label+'" tabindex="'+(p===(focus??ORDER[0])?0:-1)+'" aria-pressed="'+(selected===own)+'">'+body+'</button>':'<span class="'+classes+'" aria-label="'+label+'">'+body+'</span>';
 }).join('');
}
export function boardSvg(type,positions){
 const w=26,h=65;
 const items=ORDER.map((p,i)=>{
  const col=i%12,x=3+col*w+(col>=6?10:0),top=i<12,y=top?15:160;
  const count=positions[0][p]||positions[1][protiv(type,p)],white=positions[0][p]>0;
  const fill=i%2?'#d5b88f':'#99633f',pieceFill=white?'#fff9ed':'#312b27',textFill=white?'#222':'#fff';
  let svg='<path d="M'+x+' '+y+'h'+w+'l-'+w/2+' '+(top?h:-h)+'Z" fill="'+fill+'"/>';
  svg+='<text x="'+(x+w/2)+'" y="'+(top?11:173)+'" font-size="9" text-anchor="middle">'+p+'</text>';
  for(let j=0;j<Math.min(count,5);j++){
   const yy=y+(top?1:-1)*(9+j*12);
   svg+='<circle cx="'+(x+w/2)+'" cy="'+yy+'" r="9" fill="'+pieceFill+'" stroke="#222"/>';
   if(count>5&&j===4)svg+='<text x="'+(x+w/2)+'" y="'+(yy+3)+'" fill="'+textFill+'" font-size="9" text-anchor="middle" font-weight="bold">'+count+'</text>';
  }
  return svg;
 }).join('');
 return '<svg viewBox="0 0 328 177" role="img" aria-label="'+(type===SHORT?'Начальная расстановка коротких нард':'Начальная расстановка длинных нард')+'"><rect width="328" height="177" fill="#fbf0db"/><rect x="159" width="10" height="177" fill="#67482e"/>'+items+'</svg>';
}
