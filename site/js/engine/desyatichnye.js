/**
 * desyatichnye.js – точный калькулятор десятичных дробей, ES-модуль.
 * Вход – строка с запятой/точкой, необязательным +/−/-, периодом в скобках;
 * также bigint или безопасное целое number. Десятичный number не принимаем,
 * чтобы не угадывать, какой десятичный текст имелся в виду.
 * Вход до 100 цифр вне периода; период до 4096 цифр. Округление: razryad 0 – единицы, 1 – десятые,
 * 2 – сотые, -1 – десятки и т. д., диапазон -100..100.
 * izObyknovennoy: '3/4', '2 1/3', '-2 1/3' или целое; знаменатель != 0.
 *
 * reshit(a,znak,b,opts?) (+ − · : <=>), sravnit(a,b),
 * okruglit(a,razryad), vObyknovennuyu(a), izObyknovennoy(a).
 * Возвращают {otvet,shagi,zapis,drob,stolbik,period,vidOtvet,
 * preduprezhdenie,stolbikPoyasnenie}. Числа в JSON – строки.
 * shagi [{chto,stroki:[string],poyasnenie}], zapis – итоговые строки.
 * drob {c,z} – точная сокращённая обыкновенная дробь (c со знаком ASCII,
 * z положительный), null для сравнения. period – повторяемая группа
 * либо null. vidOtvet: 'desyatichnaya'|'drob'|'sravnenie'.
 * При периоде длиннее 4096 вычисленных знаков вместо округления
 * возвращаем точную обыкновенную дробь и preduprezhdenie.
 * opts.znakov (0..100, по умолчанию 12) ограничивает ТОЛЬКО рисунок столбика;
 * otvet всегда точный. stolbik = null при отрицательных/периодических
 * операндах или длинной записи; пояснение в stolbikPoyasnenie.
 *
 * primeryDesyatichnye({vid,uroven,skolko,posev}) – учебные задачи.
 * vid: slozhenie,vychitanie,umnozhenie,delenie,sravnenie,okruglenie,
 * v-ob,iz-ob,na10,smeshannye; uroven 1..3; skolko 1..60; posev safe integer.
 * [{vid,a,b,znak,razryad,uslovie,otvet,reshenie}], null для лишних полей.
 * GOTOVYE_DESYATICHNYE: 20 стабильных наборов с названиями.
 */
import {stolbik as stolbikEngine} from './stolbik.js';
const LIMIT=100,PERIOD_LIMIT=4096;
const fail=t=>{throw Error(t);};
const abs=x=>x<0n?-x:x;
const ten=n=>10n**BigInt(n);
const s=x=>String(x).replace('-','−');
function gcd(a,b){a=abs(a);b=abs(b);while(b){const r=a%b;a=b;b=r;}return a;}
function Q(c,z=1n){if(!z)fail('На ноль делить нельзя.');if(z<0n){c=-c;z=-z;}const d=gcd(c,z);return {c:c/d,z:z/d};}
function textInput(a,limit=LIMIT){
 if(typeof a==='bigint'||typeof a==='number'&&Number.isSafeInteger(a))a=String(a);
 if(typeof a!=='string')fail('Введи число строкой, например 0,25.');
 if(a.length>limit*3+20)fail('Слишком длинная запись числа.');
 if((a.match(/\d/g)||[]).length>limit)fail('Слишком много цифр.');
 return a.trim().replace(/−/g,'-');
}
function parseDec(a){
 const t=textInput(a,LIMIT+PERIOD_LIMIT),m=t.match(/^([+-]?)(?:(\d+)(?:[.,](\d*)(?:\((\d+)\))?)?|[.,](\d*)(?:\((\d+)\))?)$/);
 if(!m||!m[2]&&!m[5]&&!m[6]||!m[2]&&m[3]!==undefined)fail('Введи десятичную дробь, например 12,5 или 0,1(6).');
 const sign=m[1]==='-'?-1n:1n,w=m[2]||'0',f=m[3]??m[5]??'',p=m[4]??m[6]??'';
 // Запись с запятой без единой цифры после неё не является готовым числом.
 if(/[.,]$/.test(t))fail('После запятой нужна цифра.');
 if(w.length+f.length>LIMIT||p.length>PERIOD_LIMIT)fail('Введи до 100 цифр вне периода и до 4096 цифр периода.');
 const n=BigInt(w+f),k=f.length;
 const q=p?Q(sign*(n*(ten(p.length)-1n)+BigInt(p)),ten(k)*(ten(p.length)-1n)):Q(sign*n,ten(k));
 const shown=(sign<0n?'−':'')+BigInt(w)+(f||p?','+f:'')+(p?'('+p+')':'');
 return {...q,shown,w,f,p,k,n:sign*n};
}
function parseFrac(a){
 const t=textInput(a);
 let m=t.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
 if(m){const w=BigInt(m[2]),c=BigInt(m[3]),z=BigInt(m[4]);if(!z)fail('Знаменатель не может быть равен нулю.');if(c>=z)fail('В смешанном числе дробная часть должна быть правильной.');const n=(m[1]==='-'?-1n:1n)*(w*z+c);return {...Q(n,z),rawC:n,rawZ:z,shown:(m[1]==='-'?'−':'')+w+' '+c+'/'+z,mixed:true};}
 m=t.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
 if(m){const c=BigInt(m[1]),z=BigInt(m[2]);if(!z)fail('Знаменатель не может быть равен нулю.');return {...Q(c,z),rawC:z<0n?-c:c,rawZ:abs(z),shown:s(c)+'/'+s(z),mixed:false};}
 if(/^[+-]?\d+$/.test(t)){const c=BigInt(t);return {...Q(c),rawC:c,rawZ:1n,shown:s(c),mixed:false};}
 fail('Введи обыкновенную дробь, например 3/4 или 2 1/3.');
}
function fmtScaled(n,k,trim=false){
 const sign=n<0n?'−':'',t=abs(n).toString().padStart(k+1,'0');
 if(!k)return sign+t;
 const w=t.slice(0,-k),f=trim?t.slice(-k).replace(/0+$/,''):t.slice(-k);
 return sign+w+(f?','+f:'');
}
function fracText(q){return s(q.c)+'/'+q.z;}
function periodDecimal(q){
 const sign=q.c<0n?'−':'',n=abs(q.c),w=n/q.z;
 let r=n%q.z;if(!r)return {otvet:sign+w,period:null,vidOtvet:'desyatichnaya',preduprezhdenie:''};
 const seen=new Map(),digits=[];
 while(r&&!seen.has(r)){
   if(digits.length>=PERIOD_LIMIT)return {otvet:fracText(q),period:null,vidOtvet:'drob',preduprezhdenie:'Десятичная запись требует более 4096 цифр. Вместо приближения показана точная обыкновенная дробь.'};
   seen.set(r,digits.length);r*=10n;digits.push(String(r/q.z));r%=q.z;
 }
 if(!r)return {otvet:sign+w+','+digits.join(''),period:null,vidOtvet:'desyatichnaya',preduprezhdenie:''};
 const start=seen.get(r),p=digits.slice(start).join('');
 return {otvet:sign+w+','+digits.slice(0,start).join('')+'('+p+')',period:p,vidOtvet:'desyatichnaya',preduprezhdenie:''};
}
const step=(chto,stroki,poyasnenie)=>({chto,stroki,poyasnenie});
const result=(r,q,shagi,zapis,grid=null,explain='')=>({...r,shagi,zapis,drob:q?{c:String(q.c),z:String(q.z)}:null,stolbik:grid,stolbikPoyasnenie:explain});
const formula=(a,op,b)=>a+' '+op+' '+(b.startsWith('−')?'('+b+')':b);
const finiteLabel=r=>r.preduprezhdenie|| (r.period?'Остаток повторился, поэтому цифры в скобках повторяются бесконечно. Запись точная.':'Остаток равен нулю. Получилась конечная десятичная дробь.');
function gridFor(a,b,op,opts,r){
 if(a.p||b.p)return [null,'Столбик для периодических операндов не строится; вычисление показано через точные дроби.'];
 if(a.c<0n||b.c<0n)return [null,'Для отрицательных операндов запись столбиком здесь не строится. Сначала используй правила знаков, затем вычисли модули.'];
 if(a.w.length+a.f.length+b.w.length+b.f.length>32)return [null,'Числа слишком длинные для удобного рисунка столбика. Точное решение приведено выше.'];
 const digits=opts.znakov??12;
 const g=stolbikEngine(a.shown.replace('−',''),op,b.shown.replace('−',''),{rezhim:'desyatichnaya',znakov:digits});
 const explain=op===':'&&g.ostatok!=='0'?'Столбик показывает только первые '+digits+' знаков после запятой, без округления. Это не точный ответ; точная запись показана отдельно.':'Столбик показывает вычисление по разрядам.';
 return [g,explain];
}
const signs={'+':'+','-':'−','−':'−','*':'·','·':'·','×':'·','/':':',':':':','÷':':'};
export function reshit(aValue,znak,bValue,opts={}){
 if(!opts||typeof opts!=='object'||Array.isArray(opts))fail('Неверные настройки вычисления.');
 if(opts.znakov!==undefined&&(!Number.isInteger(opts.znakov)||opts.znakov<0||opts.znakov>100))fail('Число знаков столбика должно быть от 0 до 100.');
 if(znak==='<=>'||znak==='sravnit'||znak==='compare')return sravnit(aValue,bValue);
 const op=typeof znak==='string'&&Object.prototype.hasOwnProperty.call(signs,znak)?signs[znak]:null;
 if(!op)fail('Выбери действие: +, −, ·, : или сравнение.');
 const a=parseDec(aValue),b=parseDec(bValue);if(op===':'&&!b.c)fail('На ноль делить нельзя.');
 const q=op==='+'?Q(a.c*b.z+b.c*a.z,a.z*b.z):op==='−'?Q(a.c*b.z-b.c*a.z,a.z*b.z):op==='·'?Q(a.c*b.c,a.z*b.z):Q(a.c*b.z,a.z*b.c);
 const r=periodDecimal(q),expr=formula(a.shown,op,b.shown),shagi=[],zapis=[];
 if(a.p||b.p){
   const left='('+fracText(a)+')',right='('+fracText(b)+')';
   shagi.push(step('Переведи в обыкновенные дроби',[a.shown+' = '+fracText(a),b.shown+' = '+fracText(b)],'Периодические записи нельзя заменять округлёнными числами.'));
   shagi.push(step('Вычисли точно',[left+' '+op+' '+right+' = '+fracText(q)],'Выполни действие с обыкновенными дробями и сократи результат.'));
   zapis.push(expr+' = '+left+' '+op+' '+right+' = '+fracText(q));
 }else if(op==='+'||op==='−'){
   const k=Math.max(a.k,b.k),A=a.n*ten(k-a.k),B=b.n*ten(k-b.k),raw=op==='+'?A+B:A-B;
   const aligned=formula(fmtScaled(A,k),op,fmtScaled(B,k));
   shagi.push(step('Уравняй число знаков',[a.shown+' = '+fmtScaled(A,k),b.shown+' = '+fmtScaled(B,k)],'Допиши нули справа после запятой. Одинаковые разряды расположи друг под другом.'));
   shagi.push(step('Вычисли по разрядам',[formula(s(A),op,s(B))+' = '+s(raw),aligned+' = '+fmtScaled(raw,k)],a.c<0n||b.c<0n?'Учитывай знаки чисел; целые коэффициенты соответствуют одному и тому же разряду.':'Начни с правого разряда. При необходимости перенеси или займи единицу старшего разряда.'));
   zapis.push(aligned+' = '+fmtScaled(raw,k));
 }else if(op==='·'){
   const k=a.k+b.k,raw=a.n*b.n;
   shagi.push(step('Умножь числа без запятых',[formula(s(a.n),op,s(b.n))+' = '+s(raw)],'Убери запятые у обоих множителей, сохрани знаки.'));
   shagi.push(step('Поставь запятую',[s(raw)+' → '+fmtScaled(raw,k)],'Всего после запятых '+k+' цифр. Отсчитай их справа; при необходимости допиши нули слева.'));
   zapis.push(expr+' = '+fmtScaled(raw,k));
 }else{
   const shift=b.k,aa=a.n*ten(Math.max(0,shift-a.k)),kk=Math.max(0,a.k-shift),bb=b.n;
   const scaledA=fmtScaled(aa,kk),scaledB=s(bb);
   shagi.push(step('Сделай делитель целым',[expr+' = '+formula(scaledA,':',scaledB)],shift?'Передвинь обе запятые вправо на '+shift+' разр. При необходимости допиши нули.':'Делитель уже целый; запятые передвигать не нужно.'));
   shagi.push(step('Раздели',[formula(scaledA,':',scaledB)+' = '+r.otvet],finiteLabel(r)));
   zapis.push(expr+' = '+formula(scaledA,':',scaledB)+' = '+r.otvet);
 }
 if(r.preduprezhdenie||a.p||b.p)shagi.push(step('Запиши результат',[r.otvet],finiteLabel(r)));
 else if(op!==':')shagi.push(step('Ответ',[r.otvet],'Нули в конце дробной части можно убрать.'));
 if(zapis[zapis.length-1]!==expr+' = '+r.otvet)zapis.push(expr+' = '+r.otvet);
 const [g,msg]=gridFor(a,b,op,opts,r);
 return result(r,q,shagi,zapis,g,msg);
}
export function sravnit(aValue,bValue){
 const a=parseDec(aValue),b=parseDec(bValue),L=a.c*b.z,R=b.c*a.z,otvet=L<R?'<':L>R?'>':'=';
 let shagi;
 if(!a.p&&!b.p){
   const k=Math.max(a.k,b.k),A=fmtScaled(a.n*ten(k-a.k),k),B=fmtScaled(b.n*ten(k-b.k),k);
   shagi=[step('Уравняй число знаков',[a.shown+' = '+A,b.shown+' = '+B],'Допиши нули справа. Они не меняют значение числа.'),step('Сравни',[A+' '+otvet+' '+B],a.c<0n&&b.c<0n?'Из отрицательных чисел больше то, у которого меньше модуль.':a.c<0n||b.c<0n?'Любое отрицательное число меньше неотрицательного.':'Сравни целые части, затем цифры после запятой слева направо.')];
 }else shagi=[step('Сравни точные дроби',[a.shown+' = '+fracText(a),b.shown+' = '+fracText(b),s(L)+' '+otvet+' '+s(R)],'Умножь числитель каждой дроби на знаменатель другой. Оба знаменателя положительные.')];
 return result({otvet,period:null,vidOtvet:'sravnenie',preduprezhdenie:''},null,shagi,[a.shown+' '+otvet+' '+b.shown]);
}
export function okruglit(aValue,razryad){
 if(!Number.isInteger(razryad)||Math.abs(razryad)>100)fail('Укажи целый разряд от −100 до 100.');
 const a=parseDec(aValue),n=abs(a.c)*(razryad>=0?ten(razryad):1n),d=a.z*(razryad<0?ten(-razryad):1n),base=n/d,rem=n%d,up=2n*rem>=d,rounded=(base+(up?1n:0n))*(a.c<0n?-1n:1n);
 const q=razryad>=0?Q(rounded,ten(razryad)):Q(rounded*ten(-razryad));
 const otvet=razryad>=0?fmtScaled(rounded,razryad):s(q.c);
 const next=(rem*10n)/d;
 const name=razryad===0?'единиц':razryad===1?'десятых':razryad===2?'сотых':razryad===3?'тысячных':razryad===-1?'десятков':razryad===-2?'сотен':razryad===-3?'тысяч':(razryad>0?razryad+' знаков после запятой':'разряда 10^'+(-razryad));
 const shagi=[step('Найди нужный разряд',['Округление до '+name+'.'],'Смотри на цифру непосредственно справа от выбранного разряда.'),step('Проверь следующую цифру',['Следующая цифра: '+next+'.'],(up?'Цифра от 5 до 9: увеличь выбранный разряд на единицу с переносом при необходимости.':'Цифра от 0 до 4: оставь выбранный разряд прежним.')+(a.c<0n?' Для отрицательного числа сначала округли модуль, затем верни минус.':'')),step('Запиши приближение',[a.shown+' ≈ '+otvet],razryad<0?'Замени младшие целые разряды нулями, дробную часть отбрось.':'Отбрось цифры правее выбранного разряда; нули показывают точность округления.')];
 return result({otvet,period:null,vidOtvet:'desyatichnaya',preduprezhdenie:''},q,shagi,[a.shown+' ≈ '+otvet]);
}
export function vObyknovennuyu(aValue){
 const a=parseDec(aValue),otvet=fracText(a),shagi=[];
 if(!a.p)shagi.push(step('Запиши дробь без запятой',[a.shown+' = '+s(a.n)+'/'+ten(a.k)],'В знаменателе единица и '+a.k+' нулей – столько, сколько цифр после запятой.'));
 else{
   const all=BigInt(a.w+a.f+a.p),pre=BigInt(a.w+a.f),sign=a.c<0n?-1n:1n,den=ten(a.k+a.p.length)-ten(a.k);
   shagi.push(step('Убери повторяющуюся часть',['10^'+(a.k+a.p.length)+' − 10^'+a.k+' = '+den,(sign<0n?'−':'')+'('+all+' − '+pre+')/'+den+' = '+s(sign*(all-pre))+'/'+den], 'Вычти число из цифр до периода из числа с одним полным периодом. В знаменателе разность двух степеней десяти.'+(a.c<0n?' Верни отрицательный знак.':'')));
 }
 shagi.push(step('Сократи дробь',[otvet],'Раздели числитель и знаменатель на их общий делитель до несократимой дроби.'));
 return result({otvet,period:null,vidOtvet:'drob',preduprezhdenie:''},a,shagi,[a.shown+' = '+otvet]);
}
export function izObyknovennoy(aValue){
 const a=parseFrac(aValue),r=periodDecimal(a),shagi=[];
 if(a.mixed)shagi.push(step('Выдели неправильную дробь',[a.shown+' = '+s(a.rawC)+'/'+a.rawZ],'Умножь целую часть на знаменатель, прибавь числитель. Если число отрицательное, поставь минус перед всей дробью.'));
 shagi.push(step('Сократи дробь',[s(a.rawC)+'/'+a.rawZ+' = '+fracText(a)],'Сократи числитель и знаменатель на общий делитель.'));
 let z=a.z;while(z%2n===0n)z/=2n;while(z%5n===0n)z/=5n;
 shagi.push(step('Проверь знаменатель',[fracText(a)],z===1n?'В сокращённом знаменателе нет простых делителей, кроме 2 и 5. Запись будет конечной.':'В сокращённом знаменателе есть простой делитель, отличный от 2 и 5. Получится бесконечная периодическая запись.'));
 shagi.push(step('Раздели числитель на знаменатель',[formula(s(a.c),':',s(a.z))+' = '+r.otvet],finiteLabel(r)));
 const [g,msg]=gridFor(parseDec(s(a.c)),parseDec(String(a.z)),':',{},r);
 return result(r,a,shagi,[a.shown+' = '+fracText(a)+' = '+r.otvet],g,msg);
}

const types=['slozhenie','vychitanie','umnozhenie','delenie','sravnenie','okruglenie','v-ob','iz-ob','na10'];
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const int=(r,a,b)=>a+Math.floor(r()*(b-a+1));
function decimalTask(r,level){
 const k=level===1?1:level===2?int(r,1,2):int(r,1,3);
 return fmtScaled(BigInt(int(r,1,level===1?99:level===2?999:9999)),k);
}
function genTask(vid,level,r){
 let a=decimalTask(r,level),b=null,znak=null,razryad=null,uslovie,reshenie;
 if(vid==='slozhenie'||vid==='vychitanie'||vid==='umnozhenie'||vid==='delenie'||vid==='sravnenie'||vid==='na10'){
   b=decimalTask(r,level);
   if((vid==='slozhenie'||vid==='vychitanie')&&level===2){const k=parseDec(a).k===1?2:1;b=fmtScaled(BigInt(int(r,1,999)),k);}
   if((vid==='vychitanie'||vid==='umnozhenie')&&level===3)a=fmtScaled(BigInt(int(r,1,9999)),3);
   znak={slozhenie:'+',vychitanie:'−',umnozhenie:'·',delenie:':',sravnenie:'<=>',na10:'·'}[vid];
   if(vid==='vychitanie'&&sravnit(a,b).otvet==='<') [a,b]=[b,a];
   if(vid==='umnozhenie'&&level===1)b=String(int(r,2,9));
   if(vid==='delenie'){
     if(level<3){
       // Produce a terminating quotient by multiplying intended decimal
       // quotient by nonzero divisor, so students need not round.
       b=level===1?String(int(r,2,9)):decimalTask(r,2);
       a=reshit(a,'·',b).otvet;
     }else{
       const divisors=['2','3','4','6','7','9','11','12','13','15','18','0,3','0,6','0,7','0,9','1,2','1,5','2,1','2,4','2,5','3,2'];
       b=divisors[int(r,0,divisors.length-1)]; // manageable periods on paper
     }
   }
   if(vid==='sravnenie'&&int(r,0,4)===0)b=a+'0'; // a always has comma
   if(vid==='na10'){
     b=['10','100','1000','0,1'][int(r,0,3)];
     znak=int(r,0,1)?'·':':';
   }
   reshenie=znak==='<=>'?sravnit(a,b):reshit(a,znak,b);
   uslovie=znak==='<=>'?a+'   ?   '+b:formula(a,znak,b)+' =';
 }else if(vid==='okruglenie'){
   const k=level===1?2:level===2?3:4;
   a=fmtScaled(BigInt(int(r,10,level===1?999:level===2?9999:999999)),k);
   razryad=level===1?int(r,0,1):level===2?int(r,0,2):int(r,-2,3);
   const name={[-2]:'сотен',[-1]:'десятков',0:'единиц',1:'десятых',2:'сотых',3:'тысячных'}[razryad];
   uslovie='Округли '+a+' до '+name+'.';reshenie=okruglit(a,razryad);
 }else if(vid==='v-ob'){
   reshenie=vObyknovennuyu(a);uslovie=a+' в обыкновенную дробь';
 }else{
   const choices=level===1?[2,4,5,8,10,20,25,50,100]:level===2?[2,4,5,8,10,20,25,40,50,100,3,6,9]:[3,6,7,9,11,12,13,15,18,24,32,125];
   const den=choices[int(r,0,choices.length-1)],num=int(r,1,den*(level===1?1:2)-1);
   a=num+'/'+den;reshenie=izObyknovennoy(a);uslovie=a+' в десятичную дробь';
 }
 return {vid,a,b,znak,razryad,uslovie,otvet:reshenie.otvet,reshenie};
}
export function primeryDesyatichnye(nabor={}){
 if(!nabor||typeof nabor!=='object'||Array.isArray(nabor))fail('Выбери настройки упражнений.');
 const {vid='smeshannye',uroven=1,skolko=12,posev=1}=nabor;
 if(!types.includes(vid)&&vid!=='smeshannye')fail('Выбери тему упражнения.');
 if(![1,2,3].includes(uroven))fail('Выбери уровень от 1 до 3.');
 if(!Number.isInteger(skolko)||skolko<1||skolko>60)fail('Выбери от 1 до 60 упражнений.');
 if(!Number.isSafeInteger(posev))fail('Номер набора должен быть целым числом.');
 const r=random(posev),out=[],seen=new Set();
 for(let tries=0;out.length<skolko&&tries<10000;tries++){
   const v=vid==='smeshannye'?types[out.length%types.length]:vid,q=genTask(v,uroven,r);
   if(!seen.has(q.uslovie)){seen.add(q.uslovie);out.push(q);}
 }
 if(out.length!==skolko)fail('Недостаточно разных заданий. Выбери меньшее количество.');
 return out;
}
const ready=[
 ['Сложение десятых','slozhenie',1],['Сложение с разным числом знаков','slozhenie',2],
 ['Вычитание десятых','vychitanie',1],['Вычитание с разным числом знаков','vychitanie',2],['Вычитание тысячных','vychitanie',3],
 ['Умножение на натуральное число','umnozhenie',1],['Умножение десятичных дробей','umnozhenie',2],['Умножение дробей с тысячными','umnozhenie',3],
 ['Деление на натуральное число','delenie',1],['Деление на десятичную дробь','delenie',2],['Конечные и периодические частные','delenie',3],
 ['Сравнение десятых','sravnenie',1],['Сравнение и дописывание нулей','sravnenie',2],
 ['Округление до единиц и десятых','okruglenie',1],['Округление до единиц, десятых и сотых','okruglenie',2],['Округление до разных разрядов','okruglenie',3],
 ['Умножение и деление на 10, 100, 1000 и 0,1','na10',2],
 ['Перевод в обыкновенную дробь','v-ob',2],['Перевод в десятичную дробь','iz-ob',3],['Повторение всех действий','smeshannye',2]
];
export const GOTOVYE_DESYATICHNYE=Object.freeze(ready.map(([nazvanie,vid,uroven],i)=>Object.freeze({id:'des-'+String(i+1).padStart(2,'0'),nazvanie,vid,uroven,skolko:12,posev:271828+7919*(i+1)})));
export const GOTOVYE=GOTOVYE_DESYATICHNYE;

