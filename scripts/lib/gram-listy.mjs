import {readFileSync} from 'node:fs';
import {listyGram,svgGramParts} from '../../site/js/engine/gram-list.js';
import {zagruzit,PAGES} from '../../site/js/engine/gram-dannye.js';
import {P,L,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {stol,karandash} from './stol.mjs';
import {lezha} from './mendeleev-listy.mjs';
import {DOP} from './gram-dop.mjs';
const font=readFileSync('site/fonts/LiberationSerif-Regular.ttf').toString('base64');
const style='<style>@font-face{font-family:GramIPA;font-weight:400;src:url(data:font/ttf;base64,'+font+') format("truetype")}</style>';
const wrap=p=>sheet(p.width>210?L:P,style+svgGramParts(p));
const OPIS={memo:'таблица с примерами на одном листе',bw:'та же таблица без цвета, для чёрно-белого принтера',gap:'12 предложений и ответы',gap2:'ещё 12 предложений и ответы',transform:'10 предложений и ответы',error:'10 предложений с ошибками и ответы',compare:'задания с выбором и ответы',hint:'подбери слово по смыслу, с ответами',cards:'правило и пример на каждой карточке'};
const lezhit=id=>['vremena-v-angliyskom','mestoimeniya-v-angliyskom'].includes(id);
export async function nabor(id){
 const d=await zagruzit(id);
 const extra=['mestoimeniya-v-angliyskom','artikli-v-angliyskom','mnozhestvennoe-chislo-v-angliyskom'].includes(id);
 const sets=[['memo','памятка цветная'],['bw','памятка чёрно-белая'],['gap','раскрой скобки, часть 1'],['gap2','раскрой скобки, часть 2'],['transform','преобразуй предложение'],['error','найди ошибку'],['compare',extra?'выбери верную форму':'сравни формы и времена'],...(extra?[['cards','карточки для вырезания']]:[['hint','слова-подсказки']])];
 const LISTY=sets.map(([tip,t])=>({id:id+'-'+tip,r:'listy',n:PAGES[id]+': '+t,alt:OPIS[tip],t:t[0].toUpperCase()+t.slice(1),listy:()=>listyGram(d,tip).map(wrap)}));
 for(const q of DOP[id]??[])LISTY.push({id:id+'-'+q.tip,r:'listy',n:PAGES[id]+': '+q.t,alt:q.alt,t:q.t[0].toUpperCase()+q.t.slice(1),listy:q.f});
 return {LISTY,svgGlavnaya:()=>stol(naStole(110,195,170,-8,LISTY[2].listy()[0])+naStole(420,199,170,8,LISTY[4].listy()[0])+(lezhit(id)?lezha(268,176,350,-2,LISTY[0].listy()[0]):naStole(270,178,225,0,LISTY[0].listy()[0]))+karandash(27,336,-14,'#c2185b')),svgKarty:()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+vpisat(PAGES[id],60,29,10,94)+vpisat(d.ruleRows[0].example,60,53,8,92)+vpisat(d.ruleRows[1].example,60,76,8,92)+vpisat('Правила и задания',60,99,8,94)+'</svg>'};
}
