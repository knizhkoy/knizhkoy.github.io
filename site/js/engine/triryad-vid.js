import {NAMES,COLORS,kind,power} from './triryad.js';
export const SHAPES=[
 'M50 6A44 44 0 1 1 49.99 6Z','M12 12H88V88H12Z','M50 5L96 88H4Z',
 'M50 3L64 33L97 38L73 61L79 95L50 79L21 95L27 61L3 38L36 33Z',
 'M50 3C36 27 13 48 13 68C13 88 29 97 50 97C71 97 87 88 87 68C87 48 64 27 50 3Z',
 'M50 3L96 50L50 97L4 50Z'
];
export function shape(v){const c=kind(v),p=power(v);let mark='';
 if(p===1)mark='<path d="M16 44H84M16 56H84" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M16 44H84M16 56H84" stroke="#263238" stroke-width="2"/>';
 if(p===2)mark='<path d="M44 16V84M56 16V84" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M44 16V84M56 16V84" stroke="#263238" stroke-width="2"/>';
 if(p===3)mark='<circle cx="50" cy="50" r="21" stroke="#fff" stroke-width="9" fill="#222"/><circle cx="50" cy="50" r="15" fill="#fff"/><circle cx="50" cy="50" r="7" fill="#222"/>';
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+SHAPES[c]+'" fill="'+COLORS[c]+'" stroke="#202430" stroke-width="3" stroke-linejoin="round"/>'+mark+'</svg>';
}
export function label(v){return NAMES[kind(v)]+(['',' – убирает строку',' – убирает столбец',' – убирает один цвет'][power(v)]);}
export function grid(board,n,{selected=-1,hint=[],remove=[],fall=[],prefix='tr3-cell',focus=0}={}){
 return board.map((v,i)=>'<button type="button" id="'+prefix+'-'+i+'" class="triryad-cell'+(i===selected?' triryad-chosen':'')+(hint.includes(i)?' triryad-hint':'')+(remove.includes(i)?' triryad-remove':'')+(fall.includes(i)?' triryad-fall':'')+'" data-cell="'+i+'" aria-label="Ряд '+(Math.floor(i/n)+1)+', столбец '+(i%n+1)+', '+label(v)+'" aria-pressed="'+(i===selected)+'" tabindex="'+(i===focus?'0':'-1')+'">'+shape(v)+'</button>').join('');
}
export function dimensions(screen,n){const width=Math.min(560,screen-16),gap=3;return {width,gap,cell:(width-gap*(n-1))/n};}
