import {zagruzit} from '../../site/js/engine/teksty-dannye.js';
import {sets} from '../../site/js/engine/teksty-list.js';
import {kartJPEG} from './okr-listy.mjs';
import {sheet,P} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {stol,karandash} from './stol.mjs';
export async function nabor(id){const d=await zagruzit(id),res=await kartJPEG(id,d.items.map(w=>w.img).filter(Boolean));const LISTY=sets(d,res).map(q=>({...q,listy:()=>q.listy().map(p=>sheet(P,p))}));const first=d.items.find(w=>w.img);return {LISTY,svgGlavnaya:()=>stol(naStole(110,195,170,-8,LISTY[1].listy()[0])+naStole(420,199,170,8,LISTY[2].listy()[0])+naStole(270,178,225,0,LISTY[0].listy()[0])+karandash(27,336,-14,'#c2185b')),svgKarty:()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+(first?'<image href="'+res(first.img)+'" x="25" y="13" width="70" height="70"/>':'<path d="M20 25H100M20 40H100M20 55H100M20 70H100" stroke="#888" stroke-width="1"/>')+vpisat(d.h1,60,100,7.6,96)+'</svg>'};}
