import {ALPHABET,points} from './dvoih.js';
const cl=v=>v===0?'dvoih-p0':v===1?'dvoih-p1':'';
export function dots(s,locked=false){
 const n=s.n,off=n*(n+1),arr=[];for(let y=0;y<=2*n;y++)for(let x=0;x<=2*n;x++){
  if(!(x%2)&&!(y%2)){arr.push('<span class="dvoih-dot" aria-hidden="true"></span>');continue;}
  if(x%2&&y%2){const i=((y-1)/2)*n+(x-1)/2,v=s.cells[i];arr.push('<span class="dvoih-cell '+cl(v)+'" aria-label="'+(v<0?'Свободная клетка':'Клетка игрока '+(v+1))+'">'+(v<0?'':v+1)+'</span>');continue;}
  const h=x%2===1,i=h?(y/2)*n+(x-1)/2:off+((y-1)/2)*(n+1)+x/2,v=s.edges[i];arr.push('<button type="button" id="d2-edge-'+i+'" data-edge="'+i+'" class="dvoih-edge '+(h?'dvoih-horizontal':'dvoih-vertical')+' '+cl(v)+'" aria-label="'+(h?'Горизонтальная':'Вертикальная')+' сторона, ряд '+(Math.floor(y/2)+1)+', столбец '+(Math.floor(x/2)+1)+'"'+(locked||v>=0?' disabled':'')+'></button>');
 }
 return arr.join('');
}
export function four(s,locked=false){return Array.from({length:7},(_,x)=>'<button type="button" class="dvoih-column" data-column="'+x+'" aria-label="Столбец '+(x+1)+'"'+(locked||s.board[x]>=0?' disabled':'')+'>'+Array.from({length:6},(_,y)=>{const v=s.board[y*7+x];return '<span class="dvoih-disc '+cl(v)+(y*7+x===s.last?' dvoih-last':'')+'">'+(v===0?'1':v===1?'2':'')+'</span>';}).join('')+'</button>').join('');}
export function nim(s,i,locked=false){return s.heaps.map((n,k)=>'<button type="button" class="dvoih-heap'+(i===k?' dvoih-selected':'')+'" data-heap="'+k+'" aria-pressed="'+(i===k)+'" aria-label="Кучка '+(k+1)+', камешков '+n+'"'+(locked||!n?' disabled':'')+'><span>Кучка '+(k+1)+': '+n+'</span><span class="dvoih-stones">'+Array.from({length:n},()=>'<span class="dvoih-stone"></span>').join('')+'</span></button>').join('');}
export function house(miss){const shapes=['<path d="M8 89H112" stroke-width="5"/>','<rect x="28" y="40" width="64" height="48" fill="#ffe2ad"/>','<path d="M19 42L60 7L101 42Z" fill="#c56f53"/>','<rect x="48" y="61" width="24" height="27" fill="#cf9869"/>','<rect x="33" y="48" width="12" height="13" fill="#d4f0ff"/><path d="M39 48V61M33 54H45"/>','<rect x="75" y="48" width="12" height="13" fill="#d4f0ff"/><path d="M81 48V61M75 54H87"/>'];return '<svg class="dvoih-house" viewBox="0 0 120 100" role="img" aria-label="Частей домика: '+miss+' из 6"><g stroke="#354252" stroke-width="2.4" stroke-linejoin="round">'+shapes.slice(0,miss).join('')+'</g></svg>';}
export function word(s){return '<div class="dvoih-word-mask" aria-label="Угадайте слово">'+[...s.word].map(c=>'<span>'+(s.guess.includes(c)||s.winner!==null?c:'·')+'</span>').join('')+'</div>'+house(s.miss)+'<div class="dvoih-letters">'+ALPHABET.map(c=>'<button type="button" data-letter="'+c+'" class="dvoih-letter"'+(s.guess.includes(c)||s.winner!==null?' disabled':'')+'>'+c+'</button>').join('')+'</div>';}
export function dimensions(w,n){const outer=w-16,inner=outer-12;return {outer,inner,dots:inner/n,four:(inner-18)/7,letters:(inner-20)/6};}
