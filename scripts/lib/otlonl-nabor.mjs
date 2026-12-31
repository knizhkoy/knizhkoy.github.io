import { nabor } from './shkola-listy.mjs';
import { listy } from './chasti-lista.mjs';
import { create, sheetParts, svgBody } from '../../site/js/engine/otlonl.js';
const sets=[
 ['dom','Кухня и комната','5 отличий, предметы дома','две домашние сцены с ответами','kuhnya','komnata',5,1301,1302],
 ['priroda','Огород и лес','7 отличий, на природе','две зелёные сцены с ответами','ogorod','les',7,1401,1402],
 ['poezdka','Вокзал и море','7 отличий, путешествие','две дорожные сцены с ответами','vokzal','more',7,1501,1502],
 ['progulka','Двор и зоопарк','10 отличий, на прогулке','двор и животные с ответами','dvor','zoopark',10,1601,1602],
 ['priklyucheniya','Космос и замок','10 отличий, приключения','две сказочные сцены с ответами','kosmos','zamok',10,1701,1702]
].map(([id,n,t,alt,a,b,l,num1,num2])=>{const g=create(a,l,num1),h=create(b,l,num2);return {id,n:`Найди отличия: ${n.toLowerCase()}`,t,alt,listy:listy(()=>sheetParts(g),()=>sheetParts(h),()=>sheetParts(g,true),()=>sheetParts(h,true))}});
const g=create('kuhnya',5,1301);
export const NABORY={otlonl:nabor('naydi-otlichiya-onlayn',sets,[0,1,4,'#e87970'],['Найди отличия','14 сюжетов, 3 уровня',`<g transform="translate(15 22) scale(.073)">${svgBody(g)}</g><g transform="translate(60 22) scale(.073)">${svgBody(g,1)}</g><circle cx="81" cy="46" r="8" fill="none" stroke="#b30062" stroke-width="2.2"/>`])};
