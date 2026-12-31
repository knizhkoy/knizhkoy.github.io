// Движок ОГЭ 2027: конечный проверенный банк, восемь готовых вариантов, проверка и план.
import {META,NOMERA,SHKALA} from './ogemat-slova.js';
import {PART2_BANK} from './ogemat-part2.js';
import {NUMERIC_BANK} from './ogemat-bank.js';
import {GEOMETRY_BANK} from './ogemat-geometry.js';
import {STORIES} from './ogemat-syuzhety.js';
export {META,NOMERA,PART2_BANK,SHKALA,STORIES};
export const SYUZHETY=STORIES.slice(0,8);
export const BANK={...NUMERIC_BANK,...GEOMETRY_BANK};
export const countFor=n=>n<=5?STORIES.length:n<=19?BANK[n]?.length||0:PART2_BANK[n]?.length||0;
export function sozdatGenerator(nomerPartii){let s=(Math.abs(Math.floor(Number(nomerPartii)||1))*1664525+1013904223)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function fmt(x){return String(x).replace(/-/g,'−').replace('.',',');}
export const fmtOkrugl=(x,dec=2)=>fmt(Math.round(Number(x)*10**dec)/10**dec);
export function normOtvet(s){return String(s??'').trim().toLowerCase().replace(/ё/g,'е').replace(/[−–‑]/g,'-').replace(/\s+/g,'').replace(/,/g,'.');}
function canon(s){if(!/^[+-]?\d+(\.\d+)?$/.test(s))return null;const [a,b='']=s.replace(/^[+-]/,'').split('.'),x=a.replace(/^0+(?=\d)/,''),y=b.replace(/0+$/,'');return (s.startsWith('-')&&(x!=='0'||y)?'-':'')+x+(y?'.'+y:'');}
export function proveritOtvet(vvod,ozhidaemyy,sequence=false){const a=normOtvet(vvod),b=normOtvet(ozhidaemyy);if(!a)return false;if(a===b)return true;if(sequence)return false;const ca=canon(a),cb=canon(b);return ca!==null&&cb!==null&&ca===cb;}
export const drobHtml=(c,z)=>'<span class="ogemt-dr"><span class="ogemt-dr-c">'+c+'</span><span class="ogemt-dr-z">'+z+'</span></span>';
export function generirovatZadanie(num,idx=0){
 const info=NOMERA[num-1],count=countFor(num);if(!info||!count)throw Error('Неверный номер задания.');
 const k=Math.abs(Math.trunc(Number(idx)||0))%count;
 let z=num<=5?{...STORIES[k].questions[num-1],story:STORIES[k],svg:STORIES[k].svg}:num<=19?BANK[num][k]:PART2_BANK[num][k];
 if(num===13&&z.vybor)z={...z,vybor:z.vybor.map((_,i)=>'рисунок '+(i+1))}; // неравенства рядом с вариантами выдавали бы ответ
 return {num,part:num<=19?1:2,maxBall:info.ball,isGeom:info.geom,topic:info.tema,id:z.id||num+'-'+k,bankIndex:k,...z,otvetPokaz:z.otvetPokaz||z.otvet};
}
export function sobratVariant(nomerPartii=1){
 const rng=sozdatGenerator(nomerPartii),fixed=nomerPartii>=101&&nomerPartii<=108?nomerPartii-101:null;
 const idx=fixed===null?Math.floor(rng()*STORIES.length):fixed,syuzhet=STORIES[idx];
 const zadaniya=Array.from({length:25},(_,i)=>{const n=i+1,k=n<=5?idx:fixed===null?Math.floor(rng()*countFor(n)):(fixed+n*3)%countFor(n);
 return generirovatZadanie(n,k);});
 return {nomerPartii,syuzhet,zadaniya,maxBall:zadaniya.reduce((s,z)=>s+z.maxBall,0)};
}
export const GOTOVYE_VARIANTY=Array.from({length:8},(_,i)=>sobratVariant(101+i));
// Оценка варианта: otvety1_19 = { 1: '...', ... }, balli20_25 = { 20: 0|1|2, ... }
export function ocenitVariant(variant, otvety1_19 = {}, balli20_25 = {}) {
  let chast1 = 0;
  let chast2 = 0;
  let geom = 0;
  const detali = [];
  for (const z of variant.zadaniya) {
    let b = 0;
    let verno = false;
    if (z.part === 1) {
      verno = proveritOtvet(otvety1_19[z.num] ?? '', z.otvet, [11,19].includes(z.num));
      b = verno ? 1 : 0;
      chast1 += b;
    } else {
      b = Math.max(0, Math.min(2, Math.trunc(Number(balli20_25[z.num] ?? 0) || 0)));
      verno = b === 2;
      chast2 += b;
    }
    if (z.isGeom) geom += b;
    detali.push({ num: z.num, ball: b, maxBall: z.maxBall, verno, isGeom: z.isGeom });
  }
  const vsego = chast1 + chast2;
  let otmetka = 2;
  let prichina = '';
  if (geom < META.geomMinBall && vsego >= 8) {
    otmetka = 2;
    prichina = `По общему числу баллов (${vsego}) хватало на более высокую отметку, но за геометрию набрано ${geom} из минимум ${META.geomMinBall}.`;
  } else if (vsego >= 22) otmetka = 5;
  else if (vsego >= 15) otmetka = 4;
  else if (vsego >= 8) otmetka = 3;
  else otmetka = 2;
  return { chast1, chast2, vsego, geom, otmetka, prichina, detali };
}

// Помощник 3: персональный план подготовки.
export function sostavitPlan(celOtmetka = 4, gotovye = [], nedel = 8) {
  const gotSet = new Set(gotovye.map(Number));
  const celi = { 3: 8, 4: 15, 5: 22 };
  const nuzhnoBallov = celi[celOtmetka] ?? 15;
  const estBallov = NOMERA.filter((x) => gotSet.has(x.n)).reduce((s, x) => s + x.ball, 0);
  const estGeom = NOMERA.filter((x) => gotSet.has(x.n) && x.geom).reduce((s, x) => s + x.ball, 0);
  const ostalos = NOMERA.filter((x) => !gotSet.has(x.n)).sort((a, b) => a.prioritet - b.prioritet);

  // Сначала добираем геометрию до порога 2 балла, если ещё не набрана.
  const vybrany = [];
  let sum = estBallov;
  let geomSum = estGeom;
  if (geomSum < 2) {
    for (const x of ostalos) {
      if (x.geom && geomSum < 2) {
        vybrany.push(x);
        sum += x.ball;
        geomSum += x.ball;
      }
    }
  }
  const vybranySet = new Set(vybrany.map((x) => x.n));
  for (const x of ostalos) {
    if (vybranySet.has(x.n)) continue;
    if (sum >= nuzhnoBallov) break;
    vybrany.push(x);
    sum += x.ball;
    if (x.geom) geomSum += x.ball;
  }

  const kolNedel = Math.max(1, Math.min(20, Math.trunc(Number(nedel) || 8)));
  const kalendar = Array.from({ length: kolNedel }, (_, i) => ({ nedelya: i + 1, temy: [] }));
  vybrany.forEach((x, i) => {
    kalendar[Math.min(kolNedel-1, Math.floor(i * kolNedel / Math.max(1, vybrany.length)))].temy.push(x);
  });

  return {
    celOtmetka,
    nuzhnoBallov,
    estBallov,
    estGeom,
    dobavitBallov: vybrany.reduce((s, x) => s + x.ball, 0),
    itogoBallov: sum,
    itogoGeom: geomSum,
    pervyeNomera: vybrany,
    kalendar,
  };
}
