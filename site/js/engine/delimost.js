// Чистый ES-модуль. Целые числа до 30 цифр; знак не влияет на делимость.
const defs=[
[2,'Последняя цифра чётная.','10 кратно 2, поэтому все разряды, кроме единиц, кратны 2.'],
[3,'Сумма цифр делится на 3.','10 даёт остаток 1 при делении на 3, как и любая степень 10.'],
[4,'Число из последних двух цифр делится на 4.','100 кратно 4.'],
[5,'Последняя цифра – 0 или 5.','10 кратно 5.'],
[6,'Число делится и на 2, и на 3.','2 и 3 взаимно просты, их произведение равно 6.'],
[7,'От числа без последней цифры отнимайте удвоенную последнюю цифру. Повторяйте.','Если n = 10a + b, то n − 10(a − 2b) = 21b. Число 10 взаимно просто с 7.'],
[8,'Число из последних трёх цифр делится на 8.','1000 кратно 8.'],
[9,'Сумма цифр делится на 9.','10 даёт остаток 1 при делении на 9, как и любая степень 10.'],
[10,'Последняя цифра – 0.','Все десятки кратны 10.'],
[11,'Разность сумм цифр на нечётных и чётных местах делится на 11.','10 даёт остаток −1 по модулю 11, поэтому знаки разрядов чередуются.'],
[12,'Число делится и на 3, и на 4.','3 и 4 взаимно просты, их произведение равно 12.'],
[13,'К числу без последней цифры прибавляйте последнюю цифру, умноженную на 4. Повторяйте.','Если n = 10a + b, то 10(a + 4b) − n = 39b. Число 10 взаимно просто с 13.'],
[15,'Число делится и на 3, и на 5.','3 и 5 взаимно просты, их произведение равно 15.'],
[25,'Последние две цифры – 00, 25, 50 или 75.','100 кратно 25.'],
[50,'Последние две цифры – 00 или 50.','100 кратно 50.'],
[100,'Последние две цифры – 00.','100 кратно 100.'],
[125,'Число из последних трёх цифр делится на 125.','1000 кратно 125.'],
[1000,'Последние три цифры – 000.','1000 кратно 1000.']
];
export const PRIZNAKI=Object.freeze(defs.map(([delitel,pravilo,dokazatelstvo])=>Object.freeze({delitel,pravilo,dokazatelstvo})));
const map=new Map(PRIZNAKI.map(r=>[r.delitel,r]));
export function normalizovat(input){
 if(typeof input==='number'&&!Number.isSafeInteger(input))throw Error('Введите целое число строкой.');
 if(typeof input!=='string'&&typeof input!=='number'&&typeof input!=='bigint')throw Error('Введите целое число.');
 const s=String(input).trim().replace('−','-');
 if(!/^[+-]?\d{1,30}$/.test(s))throw Error('Введите целое число до 30 цифр без пробелов внутри.');
 return BigInt(s).toString();
}
function prove(abs,d){
 const s=String(abs), digits=[...s].map(Number), shagi=[];
 const ostatok=abs%BigInt(d);
 if(d===3||d===9){
 const sum=digits.reduce((a,b)=>a+b,0);
 shagi.push(digits.join(' + ')+' = '+sum, sum+' : '+d+' даёт остаток '+sum%d+'.');
 }else if(d===11){
 const a=digits.filter((_,i)=>i%2===0).reduce((x,y)=>x+y,0), b=digits.filter((_,i)=>i%2===1).reduce((x,y)=>x+y,0);
 shagi.push('Сумма цифр на нечётных местах: '+a+'.','Сумма цифр на чётных местах: '+b+'.',a+' − '+b+' = '+(a-b)+'. Разность '+((a-b)%11===0?'кратна':'не кратна')+' 11.');
 }else if(d===7||d===13){
 let v=abs;
 // До двух цифр достаточно: дальше повторение могло бы не уменьшать число.
 while(v>=100n){
 const a=v/10n,b=v%10n,k=d===7?2n:4n, u=d===7?a-k*b:a+k*b;
 shagi.push(v+': '+a+(d===7?' − ':' + ')+k+' · '+b+' = '+u+'.');
 v=u<0n?-u:u;
 }
 shagi.push(v+' : '+d+' даёт остаток '+v%BigInt(d)+'. Это остаток преобразованного числа, не исходного.');
 }else if([6,12,15].includes(d)){
 const pair=d===6?[2,3]:d===12?[3,4]:[3,5];
 for(const x of pair)shagi.push('Проверка на '+x+':',...prove(abs,x).shagi,abs%BigInt(x)===0n?'Делится.':'Не делится.');
 }else{
 const k=[2,5,10].includes(d)?1:[4,25,50,100].includes(d)?2:3;
 const tail=s.slice(-k).padStart(k,'0'), u=Number(tail);
 shagi.push((k===1?'Последняя цифра':k===2?'Последние две цифры':'Последние три цифры')+': '+tail+'.',u+' : '+d+' даёт остаток '+u%d+'.');
 }
 return {...map.get(d),da:ostatok===0n,ostatok:String(ostatok),shagi};
}
export function proveritChislo(input){
 const chislo=normalizovat(input), n=BigInt(chislo), a=n<0n?-n:n;
 return {chislo,poyasnenie:n<0n?'Знак минус не влияет на делимость.':n===0n?'Нуль делится на любое ненулевое целое число.':'',rezultaty:PRIZNAKI.map(r=>prove(a,r.delitel))};
}
export function priznak(input,delitel){
 const d=Number(delitel);
 if(!map.has(d))throw Error('Выберите делитель из таблицы.');
 const n=BigInt(normalizovat(input));
 return prove(n<0n?-n:n,d);
}
export function podobratCifry(mask,delitel){
 if(typeof mask!=='string'||!/^\d*\*\d*$/.test(mask)||mask.length>30)throw Error('Введите до 30 знаков с одной звёздочкой.');
 const d=Number(delitel);
 if(!map.has(d))throw Error('Выберите делитель из таблицы.');
 if(mask.length>1&&mask[0]==='0')throw Error('Число не должно начинаться с нуля.');
 const cifry=[],shagi=[];
 for(let i=0;i<=9;i++){
 if(i===0&&mask.length>1&&mask[0]==='*')continue;
 const chislo=mask.replace('*',String(i)),r=priznak(chislo,d);
 if(r.da)cifry.push(i);
 shagi.push({cifra:i,chislo,da:r.da,ostatok:r.ostatok});
 }
 return {mask,delitel:d,cifry,shagi,otvet:cifry.length?cifry.join(', '):'Нет подходящих цифр'};
}
// Генератор воспроизводим по целому posev. Все задания проверяются точным остатком.
function rng(seed){let n=Number(seed)>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function zadaniyaDelimost(tip='smeshannye',kolichestvo=12,posev=1,deliteli=PRIZNAKI.map(x=>x.delitel)){
 if(!['da-net','zvezdochka','smeshannye'].includes(tip))throw Error('Выберите вид задания.');
 if(!Number.isInteger(kolichestvo)||kolichestvo<1||kolichestvo>60)throw Error('Выберите от 1 до 60 заданий.');
 if(!Array.isArray(deliteli)||!deliteli.length||deliteli.some(x=>!map.has(Number(x))))throw Error('Выберите признаки делимости.');
 const r=rng(posev), n=(a,b)=>a+Math.floor(r()*(b-a+1)), seen=new Set(), out=[];
 for(let i=0;i<kolichestvo;i++){
 let q;
 for(let attempt=0;attempt<500;attempt++){
 const t=tip==='smeshannye'?(i%2?'zvezdochka':'da-net'):tip;
 const d=Number(deliteli[n(0,deliteli.length-1)]);
 const a=n(12,9999), yes=i%4<2;
 if(t==='da-net'){
 const v=String(a*d+(yes?0:n(1,d-1))), p=priznak(v,d);
 q={tip:t,chislo:v,delitel:d,vopros:'Делится ли '+v+' на '+d+'?',otvet:p.da?'Да':'Нет',varianty:['Да','Нет'],poyasnenie:p.shagi.join(' ')};
 }else{
 const v=String(a*d), pos=n(0,v.length-1),mask=v.slice(0,pos)+'*'+v.slice(pos+1), p=podobratCifry(mask,d);
 q={tip:t,mask,delitel:d,vopros:'Все цифры вместо *: '+mask+' кратно '+d+'.',otvet:p.otvet,cifry:p.cifry,varianty:[p.otvet],poyasnenie:'Подставьте цифры: '+p.cifry.map(c=>mask.replace('*',String(c))).join(', ')+'.'};
 const max=mask[0]==='*'&&mask.length>1?1:0;
 for(let j=0;j<30&&q.varianty.length<3;j++){const set=new Set(p.cifry), c=n(max,9);if(set.has(c))set.delete(c);else set.add(c);const answer=[...set].sort((a,b)=>a-b).join(', ')||'Нет подходящих цифр';if(!q.varianty.includes(answer))q.varianty.push(answer);}
 for(let c=max;c<=9&&q.varianty.length<3;c++){const answer=String(c);if(!q.varianty.includes(answer))q.varianty.push(answer);}
 }
 if(!seen.has(q.vopros)){seen.add(q.vopros);break;}q=null;
 }
 if(!q)throw Error('Не удалось составить набор без повторов.');
 out.push(q);
 }
 return out;
}

