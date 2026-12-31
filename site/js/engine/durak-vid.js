import {RANK,SUITS,rank,suit,name,legal} from './durak.js';
import {ZNAKI} from './kosyn-vid.js';
export const symbol=(s,cls='')=>'<svg class="'+cls+'" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="'+ZNAKI[s]+'"/></svg>';
export function face(c){return '<span class="durak-corner"><b>'+RANK[rank(c)]+'</b>'+symbol(suit(c))+'</span>'+symbol(suit(c),'durak-center');}
export const color=c=>suit(c)<2?'durak-red':'durak-black';
export function openCard(c,active=false,chosen=false,btn=false,hint=false){return '<'+(btn?'button type="button" data-card="'+c+'" aria-label="'+name(c)+'" aria-pressed="'+chosen+'"':'span')+' class="durak-card '+color(c)+(active?' durak-active':'')+(chosen?' durak-chosen':'')+(hint?' durak-hint':'')+'">'+face(c)+'</'+(btn?'button':'span')+'>';}
export function table(s){return s.table.map(q=>'<div class="durak-pair">'+openCard(q.a)+(q.b!==null?openCard(q.b):'')+'</div>').join('')||'<p class="durak-empty">Стол пуст</p>';}
export function hand(s,selected=-1,hint=-1){const valid=s.actor===0?legal(s).filter(m=>m.c!==undefined).map(m=>m.c):[];return s.hands[0].map(c=>openCard(c,valid.includes(c),c===selected,true,c===hint)).join('')||'<p>Карт нет.</p>';}
export function dimensions(screen){const outer=screen-16,inner=outer-16,gap=4;return {outer,inner,gap,card:(inner-5*gap)/6};}
