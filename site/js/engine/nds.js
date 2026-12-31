// Денежная арифметика: целые копейки, ставки и количества – точные дроби.
export const STAVKI = ['22','20','10','7','5','0'];
function decimal(v, digits, max, label) {
  const s=String(v).trim().replace(/[ \u00a0\u202f]/g,'').replace(',','.');
  if(!/^\d+(\.\d+)?$/.test(s)) throw Error('Введите '+label+' неотрицательным числом.');
  const [a,b='']=s.split('.');
  if(b.length>digits || a.length>max) throw Error('Проверьте разряды: '+label+' – до '+max+' цифр и '+digits+' знаков после запятой.');
  return [BigInt(a+b),10n**BigInt(b.length)];
}
export const kopeiki=v=>{const [a,b]=decimal(v,2,12,'сумму');return a*100n/b;};
export const stavka=v=>{const [a,b]=decimal(v,4,3,'ставку');return [a,b];};
const round=(a,b)=>(2n*a+b)/(2n*b);
export function summa(k){const s=k.toString().padStart(3,'0');return s.slice(0,-2).replace(/\B(?=(\d{3})+(?!\d))/g,' ') + ','+s.slice(-2);}
export function calc(v,r='22',mode='plus'){
  if(typeof v!=='bigint')v=kopeiki(v);
  if(v<0n)throw Error('Сумма не может быть отрицательной.');
  const [a,b]=stavka(r);const d=100n*b+(mode==='minus'?a:0n);
  if(!['plus','minus'].includes(mode))throw Error('Выберите действие.');
  const tax=round(v*a,d), net=mode==='plus'?v:v-tax, gross=net+tax;
  return {net,tax,gross,approx:v*a%d!==0n,rate:String(r).trim().replace('.',',')};
}
export function formula(r,v,mode){const rate=r.rate, den=mode==='plus'?'100':stavkaPlus(rate), eq=r.approx?'≈':'=';return summa(v)+' · '+rate+' : '+den+' '+eq+' '+summa(r.tax)+' руб.';}
function stavkaPlus(r){const [a,b]=stavka(r);let n=(100n*b+a).toString().padStart(b.toString().length,'0');const m=b.toString().length-1;return m?n.slice(0,-m)+','+n.slice(-m):n;}
const ONE=['','один','два','три','четыре','пять','шесть','семь','восемь','девять'], FEMALE=['','одна','две',...ONE.slice(3)],
 TEEN=['десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать'],
 TEN=['','','двадцать','тридцать','сорок','пятьдесят','шестьдесят','семьдесят','восемьдесят','девяносто'],
 HUND=['','сто','двести','триста','четыреста','пятьсот','шестьсот','семьсот','восемьсот','девятьсот'];
function end(n,forms){const a=n%100;return forms[a>=11&&a<=19?2:a%10===1?0:a%10>=2&&a%10<=4?1:2];}
function triple(n,f){return [HUND[Math.floor(n/100)],n%100>=10&&n%100<=19?TEEN[n%10]:TEN[Math.floor(n%100/10)],n%100>=10&&n%100<=19?'':(f?FEMALE:ONE)[n%10]].filter(Boolean).join(' ');}
const SCALE=[[],['тысяча','тысячи','тысяч'],['миллион','миллиона','миллионов'],['миллиард','миллиарда','миллиардов'],['триллион','триллиона','триллионов'],['квадриллион','квадриллиона','квадриллионов']];
export function propis(k){let n=k/100n,i=0,parts=[];const rub=n;while(n){const a=Number(n%1000n);if(a)parts.unshift(triple(a,i===1)+(i?' '+end(a,SCALE[i]):''));n/=1000n;i++;}
 const c=Number(k%100n);return (parts.join(' ')||'ноль')+' '+end(Number(rub%100n),['рубль','рубля','рублей'])+' '+(triple(c,true)||'ноль')+' '+end(c,['копейка','копейки','копеек']);}
export function tovar(row,mode='plus'){const price=kopeiki(row.price),[a,b]=decimal(row.qty,3,6,'количество');if(!a)throw Error('Количество должно быть больше нуля.');return {...calc(round(price*a,b),row.rate,mode),name:String(row.name||'Без названия').slice(0,60),price,qty:String(row.qty)};}
export function partiya(rows,mode='plus'){if(rows.length>15)throw Error('Не больше 15 строк.');const lines=rows.map((r,i)=>{try{return tovar(r,mode);}catch(e){throw Error('Строка '+(i+1)+': '+e.message);}});return {lines,...lines.reduce((s,r)=>({net:s.net+r.net,tax:s.tax+r.tax,gross:s.gross+r.gross}),{net:0n,tax:0n,gross:0n})};}
