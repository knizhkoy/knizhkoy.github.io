/**
 * stolbik.js. Чистый ES-модуль, Safari 15 / Node 20, без DOM.
 * stolbik(a, znak, b, nastroyki={}) принимает строки с неотрицательными
 * натуральными числами или конечными десятичными дробями (запятая либо точка).
 * znak: +, -, −, *, ·, ×, /, :, ÷.
 * nastroyki.rezhim: "ostatok" (целая часть и остаток) либо "desyatichnaya"
 * (десятичное частное, без округления); по умолчанию целым операндам
 * соответствует "ostatok", дробным — "desyatichnaya".
 * nastroyki.znakov: максимум знаков после запятой в десятичном частном,
 * целое 0..100, по умолчанию 10. При ненулевом остатке частное усечено.
 * otvet — точная строка результата или усечённого частного, с запятой.
 * ostatok — null вне деления, "0" для точного деления, иначе точный
 * остаток в первоначальных единицах: a = b * otvet + ostatok.
 * kletki: x,y — целочисленные координаты верхнего левого угла клетки [x,x+1)×[y,y+1).
 * linii: x1,y1,x2,y2 — целочисленные координаты границ клеток.
 * ID элементов: для kletki это индекс 0..N-1; для linii — N + её индекс.
 * shagi[i].poyavlyaetsya — список ID новых элементов, каждый ID появляется ровно раз.
 * Пустой список на объяснительном шаге означает, что новых элементов нет.
 * Цифры никогда не меняются: перенос/заём отмечается отдельной клеткой,
 * при нескольких заёмах в разных строках над исходным уменьшаемым.
 * При десятичном умножении/делении целочисленное преобразование поясняется,
 * запятая в окончательном ответе располагается согласно числу дробных знаков.
 */
const LIM=100;
const E=s=>{throw new Error(s);};
const ten=n=>10n**BigInt(n);
function parse(s,name){
  if(typeof s!=="string")E(name+": введи число строкой, чтобы сохранить точность.");
  s=s.trim();
  if(!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(s))E(name+": нужно неотрицательное число, например 12 или 3,5.");
  s=s.replace(".",",");
  if(s.startsWith(","))s="0"+s;
  const [w,f=""]=s.split(",");
  if(w.length+f.length>LIM)E(name+": слишком много цифр (не более "+LIM+").");
  const n=BigInt(w+f), scale=f.length;
  return {n,scale,shown:(BigInt(w).toString())+(scale?","+f:"")};
}
function decimal(n,scale,trim=true){
  const sign=n<0n?"−":"", u=n<0n?-n:n;
  const s=String(u).padStart(scale+1,"0");
  if(!scale)return sign+s;
  const w=s.slice(0,-scale),f=trim?s.slice(-scale).replace(/0+$/,""):s.slice(-scale);
  return sign+w+(f?","+f:"");
}
const scaleTo=(v,s)=>v.n*ten(s-v.scale);
function grid(){
  const kletki=[],linii=[],events=[],seen=new Set();
  let now=null;
  function start(poyasnenie){now={poyasnenie,refs:[]};events.push(now);}
  function cell(x,y,t,vid){
    if(!now)E("Внутренняя ошибка последовательности.");
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0)E("Внутренняя ошибка координат.");
    if(seen.has(x+","+y))E("Внутренняя ошибка: наложение клеток.");
    if(["cifra","perenos","zaem","otvet"].includes(vid)&&!/^\d$/.test(t))E("Внутренняя ошибка: в клетке должно быть по одной цифре.");
    seen.add(x+","+y);
    now.refs.push(["c",kletki.length]);kletki.push({x,y,t,vid});
  }
  const line=(x1,y1,x2,y2)=>{if(!now)E("Внутренняя ошибка последовательности.");now.refs.push(["l",linii.length]);linii.push({x1,y1,x2,y2});};
  function output(otvet,ostatok){
    return {kletki,linii,shagi:events.map(e=>({poyasnenie:e.poyasnenie,poyavlyaetsya:e.refs.map(([k,i])=>k==="c"?i:kletki.length+i)})),otvet,ostatok};
  }
  function append(s){now.poyasnenie+=" "+s;}
  return {start,cell,line,output,append};
}
function rightRow(g,s,right,y,kind="cifra"){
  for(let i=0;i<s.length;i++){
    const t=s[i];g.cell(right-s.length+1+i,y,t,t===","?"zapyataya":kind);
  }
}
function sourceRow(g,a,op,b){
  g.start("Исходное выражение: "+a.shown+" "+op+" "+b.shown+". Сначала преобразуем числа для письменного вычисления.");
  rightRow(g,a.shown,a.shown.length,0);g.cell(a.shown.length+2,0,op,"znak");
  rightRow(g,b.shown,a.shown.length+3+b.shown.length,0);
  return 3;
}
function razryad(e){
  const pos=["единиц","десятков","сотен","тысяч","десятков тысяч","сотен тысяч","миллионов","десятков миллионов","сотен миллионов","миллиардов"];
  const neg=["десятых","сотых","тысячных","десятитысячных","стотысячных","миллионных"];
  return e>=0?(pos[e]||"с весом 10^"+e):(neg[-e-1]||"с весом 10^"+e);
}
function addsub(a,b,op){
  const g=grid(), scale=Math.max(a.scale,b.scale);
  let A=scaleTo(a,scale),B=scaleTo(b,scale), swapped=false;
  const originalA=A,originalB=B;
  if(op==="−"&&A<B){[A,B]=[B,A];swapped=true;}
  const n=op==="+"?A+B:A-B;
  const av=String(A).padStart(scale+1,"0"),bv=String(B).padStart(scale+1,"0"),
        rv=String(n).padStart(scale+1,"0");
  const width=Math.max(av.length,bv.length,rv.length),right=width+(scale?1:0);
  // Колонка дробной запятой не считается разрядом цифры.
  const x=i=>right-i-(scale&&i>=scale?1:0);
  const commaX=right-scale;
  const operandDigits=s=>Array.from(s).reverse().map(Number);
  const aa=operandDigits(av),bb=operandDigits(bv);
  const ansDigits=operandDigits(rv), plan=[];
  let carry=0,nBorrows=0;
  if(op==="+"){
    for(let i=0;i<width;i++){
      const p=aa[i]||0,q=bb[i]||0, sum=p+q+carry;
      plan.push({p,q,inCarry:carry,outCarry:Math.floor(sum/10),d:sum%10});
      carry=Math.floor(sum/10);
    }
  }else{
    const work=Array.from({length:width},(_,i)=>aa[i]||0);
    for(let i=0;i<width;i++){
      const p=work[i],q=bb[i]||0;
      let borrow=null;
      if(p<q){
        let j=i+1;while(j<width&&work[j]===0)j++;
        if(j>=width)E("Внутренняя ошибка заёма.");
        const donor=work[j];work[j]--;
        for(let k=i+1;k<j;k++)work[k]=9;
        work[i]+=10;
        borrow={j,donor,donorAfter:work[j],row:nBorrows++};
      }
      plan.push({p,q,adjusted:work[i],d:work[i]-q,borrow});
    }
  }
  const ann=op==="+"?1:nBorrows, y=ann;
  const shownA=swapped?b.shown:a.shown,shownB=swapped?a.shown:b.shown;
  g.start((swapped?"Первое число меньше второго. Вычти меньшее из большего, затем поставь минус перед ответом. ":"")+
    "Запиши "+shownA+" и "+shownB+" одно под другим. "+(scale?"Выровняй запятые; допиши справа недостающие нули.":"Выровняй единицы под единицами.")+(op==="+"?" Начни сложение справа.":" Начни вычитание справа."));
  function putOperand(s,row){
    Array.from(s).reverse().forEach((c,i)=>g.cell(x(i),row,c,"cifra"));
    if(scale)g.cell(commaX,row,",","zapyataya");
  }
  putOperand(av,y);putOperand(bv,y+1);
  g.cell(0,y+1,op,"znak");g.line(0,y+2,right+1,y+2);
  for(let i=0;i<plan.length;i++){
    const aStep=plan[i], rName=razryad(i-scale);
    if(aStep.d!==(ansDigits[i]||0))E("Внутренняя ошибка вычисления разряда.");
    let p="Разряд "+rName+". ";
    if(op==="+"){
      p+=aStep.p+" + "+aStep.q+(aStep.inCarry?" + "+aStep.inCarry:"")+" = "+(aStep.d+10*aStep.outCarry)+". ";
      if(i<ansDigits.length)p+="Запиши "+aStep.d+".";
      else p+="Ведущий ноль можно не записывать.";
      if(aStep.outCarry)p+=" Перенеси 1 в следующий разряд слева.";
      g.start(p);
      if(aStep.outCarry)g.cell(x(i+1),0,"1","perenos");
    }else{
      if(aStep.borrow){
        const {j,donor,donorAfter,row}=aStep.borrow;
        p+=aStep.p+" меньше "+aStep.q+". Займи 1 из разряда "+razryad(j-scale)+": "+donor+" станет "+donorAfter+". ";
        if(j>i+1)p+="Промежуточные нули станут девятками. ";
        p+="К текущей цифре прибавь 10 (отметка 1 сверху обозначает десяток в этом разряде). ";
        p+=aStep.adjusted+" − "+aStep.q+" = "+aStep.d+". ";
        g.start(p+(i<ansDigits.length?"Запиши "+aStep.d+".":"Ведущий ноль можно не записывать."));
        g.cell(x(j),row,String(donorAfter),"zaem");
        for(let k=i+1;k<j;k++)g.cell(x(k),row,"9","zaem");
        g.cell(x(i),row,"1","zaem");
      }else{
        p+=aStep.adjusted+" − "+aStep.q+" = "+aStep.d+". ";
        g.start(p+(i<ansDigits.length?"Запиши "+aStep.d+".":"Ведущий ноль можно не записывать."));
      }
    }
    if(i<ansDigits.length)g.cell(x(i),y+2,String(aStep.d),"otvet");
  }
  const result=decimal(op==="+"?originalA+originalB:originalA-originalB,scale);
  if(scale||swapped){
    g.start((scale?"Поставь запятую в ответе под запятыми исходных чисел. ":"")+(swapped?"Поставь минус перед ответом. ":"")+"Ответ: "+result+"."+(scale&&decimal(op==="+"?originalA+originalB:originalA-originalB,scale,false)!==result?" Нули в конце дробной части можно убрать.":""));
    if(scale)g.cell(commaX,y+2,",","zapyataya");
    if(swapped)g.cell(0,y+2,"−","znak");
  }else g.append(" Ответ: "+result+".");
  return g.output(result,null);
}
function multiplication(a,b){
  const g=grid();
  const av=String(a.n),bv=String(b.n),prod=a.n*b.n,scale=a.scale+b.scale;
  const full=String(prod), decimalFull=decimal(prod,scale,false);
  const width=Math.max(av.length+bv.length,full.length,decimalFull.length)+1;
  const right=width;
  // Отдельная строка переносов для каждого неполного произведения.
  const prefix=scale?sourceRow(g,a,"·",b):0;
  const y=prefix+bv.length, topRow=y;
  g.start("Запиши числа "+a.shown+" и "+b.shown+" столбиком, выровняй последние цифры. "+
    (scale?"Временно убери запятые: умножаем "+av+" на "+bv+". В ответе отделим справа "+scale+" дробных знаков. ":"")+
    "Начни с крайней правой цифры второго множителя.");
  rightRow(g,av,right,topRow);rightRow(g,bv,right,topRow+1);
  g.cell(0,topRow+1,"×","znak");g.line(0,topRow+2,right+1,topRow+2);
  const ad=Array.from(av).reverse().map(Number),bd=Array.from(bv).reverse().map(Number);
  let sum=0n;
  for(let j=0;j<bd.length;j++){
    const digit=bd[j], row=topRow+2+j;
    const part=a.n*BigInt(digit);sum+=part*ten(j);
    const kind=bd.length===1&&!scale?"otvet":"cifra";
    if(!digit||!a.n){
      g.start("Умножь "+av+" на "+digit+" в разряде "+razryad(j)+": получаем 0. Запиши нулевое неполное произведение со сдвигом на "+j+" клеток влево.");
      g.cell(right-j,row,"0",kind);continue;
    }
    let carry=0;
    for(let i=0;i<ad.length;i++){
      const v=ad[i]*digit+carry,d=v%10,next=Math.floor(v/10);
      g.start((i===0?"Неполное произведение для разряда "+razryad(j)+". Сдвиг на "+j+" клеток влево. ":"")+
        ad[i]+" · "+digit+(carry?" + "+carry:"")+" = "+v+". Запиши "+d+"."+
        (next?(i+1<ad.length?" Перенеси "+next+" в соседний разряд слева.":" Запиши оставшийся перенос "+next+" слева."):""));
      g.cell(right-j-i,row,String(d),kind);
      if(next){
        if(i+1<ad.length)g.cell(right-i-1,prefix+j,String(next),"perenos");
        else g.cell(right-j-i-1,row,String(next),kind);
      }
      carry=next;
    }
  }
  if(sum!==prod)E("Внутренняя ошибка неполных произведений.");
  let productRow=topRow+1+bd.length;
  if(bd.length>1){
    productRow++;
    g.start("Сложи неполные произведения с учётом их сдвига по разрядам. Получаем "+full+".");
    g.cell(0,productRow-1,"+","znak");g.line(0,productRow,right+1,productRow);
    rightRow(g,full,right,productRow,scale?"cifra":"otvet");
  }
  const answer=decimal(prod,scale);
  if(scale){
    g.start("В двух множителях вместе "+scale+" знаков после запятой. Отдели в произведении "+scale+" знаков справа, если нужно, допиши слева нули. Ответ: "+answer+"."+(decimalFull!==answer?" Нули в конце дробной части можно убрать.":""));
    // Новый ряд представляет отдельную десятичную запись готового целого произведения.
    rightRow(g,decimalFull,right,productRow+1,"otvet");
  }else g.append(" Ответ: "+answer+".");
  return g.output(answer,null);
}
function division(a,b,settings){
  if(!b.n)E("На ноль делить нельзя.");
  const mode=settings.rezhim===undefined?(a.scale||b.scale?"desyatichnaya":"ostatok"):settings.rezhim;
  if(mode!=="ostatok"&&mode!=="desyatichnaya")E("Режим деления: «ostatok» или «desyatichnaya».");
  const max=settings.znakov===undefined?10:settings.znakov;
  if(!Number.isInteger(max)||max<0||max>100)E("Количество знаков после запятой должно быть целым от 0 до 100.");
  const scale=Math.max(a.scale,b.scale),A=scaleTo(a,scale),B=scaleTo(b,scale);
  const av=String(A),bv=String(B), orig=Array.from(av);
  const plan=[];
  // Первое неполное делимое — кратчайший достаточный начальный отрезок.
  let value=0n,i=0;
  do{value=value*10n+BigInt(orig[i++]);}while(value<B&&i<orig.length);
  let q=value/B,rest=value%B;
  plan.push({end:i-1,value,q,rest,first:true,down:null,dec:false});
  while(i<orig.length){
    const down=orig[i];value=rest*10n+BigInt(down);q=value/B;rest=value%B;
    plan.push({end:i,value,q,rest,down,dec:false});i++;
  }
  let decimals=0;
  if(mode==="desyatichnaya"){
    while(rest&&decimals<max){
      value=rest*10n;q=value/B;rest=value%B;
      plan.push({end:i,value,q,rest,down:"0",dec:true,firstDec:decimals===0});i++;decimals++;
    }
  }
  const qText=plan.map(s=>String(s.q)).join("");
  const answerInt=BigInt(qText),baseRemainder=rest;
  const answer=decimal(answerInt,decimals,false),ostatok=decimal(baseRemainder,scale+decimals);
  // Проверяем точное тождество даже при усечённом десятичном частном.
  if(A*ten(decimals)!==B*answerInt+rest)E("Внутренняя ошибка деления.");
  const g=grid(),len=orig.length;
  const prefix=scale?sourceRow(g,a,":",b):0;
  const digitX=k=>1+k+(decimals&&k>=len?1:0);
  const commaX=1+len,corner=digitX(plan[plan.length-1].end)+2, qr=corner+1;
  const qLen=plan.length+(decimals?1:0);
  g.start((scale?"Умножь делимое и делитель на 10^"+scale+", чтобы убрать запятые: "+A+" : "+B+". ":"")+
    "Запиши делимое слева, делитель справа под уголком. Частное будем писать справа под чертой."+
    (mode==="ostatok"?" Найди целое частное и остаток.":" Продолжи деление после запятой при необходимости."));
  orig.forEach((c,k)=>g.cell(digitX(k),prefix,c,"cifra"));
  Array.from(bv).forEach((c,k)=>g.cell(qr+k,prefix,c,"cifra"));
  g.line(corner,prefix,corner,prefix+2);g.line(corner,prefix+1,qr+Math.max(qLen,bv.length),prefix+1);
  let qPos=qr;
  for(let k=0;k<plan.length;k++){
    const st=plan[k],end=st.end, p=st.q*B, row=prefix+1+2*k;
    const qd=String(st.q), partial=String(st.value), pr=String(p), rr=String(st.rest);
    if(qd.length!==1)E("Внутренняя ошибка цифры частного.");
    let msg;
    if(st.first)msg=st.value<B?"Делимое меньше делителя. Целая часть частного равна нулю. ":"Первое неполное делимое: "+partial+". ";
    else if(st.firstDec)msg="В целой части частного больше цифр нет, но есть остаток. Поставь запятую в частном и допиши ноль к делимому. Колонка запятой не является разрядом цифры. ";
    else if(st.dec)msg="К остатку припиши ещё один ноль. ";
    else msg="Снеси следующую цифру "+st.down+". ";
    if(!st.first)msg+="Неполное делимое: "+partial+". ";
    msg+=partial+" : "+B+": цифра частного "+qd+". ";
    if(st.q===0n)msg+="Ноль в частном записывать обязательно, иначе изменятся разряды. ";
    msg+=qd+" · "+B+" = "+pr+". Вычти: "+partial+" − "+pr+" = "+rr+".";
    g.start(msg);
    if(st.firstDec){g.cell(commaX,prefix,",","zapyataya");g.cell(qPos++,prefix+1,",","zapyataya");}
    if(st.dec)g.cell(digitX(end),prefix,"0","cifra");
    if(!st.first)g.cell(digitX(end),row-1,st.down,"cifra");
    g.cell(qPos++,prefix+1,qd,"otvet");
    const put=(s,yy,kind)=>{
      Array.from(s).forEach((c,j)=>g.cell(digitX(end-s.length+1+j),yy,c,kind));
    };
    put(pr,row,"cifra");g.cell(digitX(end-pr.length+1)-1,row,"−","znak");
    const lineFrom=digitX(end-Math.max(pr.length,partial.length)+1)-1;
    g.line(lineFrom,row+1,digitX(end)+1,row+1);
    put(rr,row+1,k===plan.length-1?"otvet":"cifra");
  }
  if(ostatok==="0")g.append(" Деление выполнено без остатка. Ответ: "+answer+". Остаток: 0.");
  else {
    if(scale+decimals)g.append(" Чтобы выразить остаток в исходных единицах, раздели последнее число "+rest+" на 10^"+(scale+decimals)+".");
    if(mode==="ostatok")g.append(" Ответ: "+answer+" (целое частное), остаток "+ostatok+" в исходных единицах.");
    else g.append(" Достигнут предел числа дробных знаков. Ответ "+answer+" — усечённое частное без округления; точный остаток в исходных единицах "+ostatok+".");
  }
  return g.output(answer,ostatok);
}
export function stolbik(a,znak,b,nastroyki={}){
  if(nastroyki===null||typeof nastroyki!=="object"||Array.isArray(nastroyki))E("Настройки должны быть объектом.");
  if(typeof znak!=="string")E("Выбери действие +, −, · или :.");
  znak=znak.trim();
  if(znak==="-"||znak==="–")znak="−";
  if(znak==="*"||znak==="×")znak="·";
  if(znak==="/"||znak==="÷")znak=":";
  if(!["+","−","·",":"].includes(znak))E("Выбери действие +, −, · или :.");
  const A=parse(a,"Первое число"),B=parse(b,"Второе число");
  return znak==="+"||znak==="−"?addsub(A,B,znak):znak==="·"?multiplication(A,B):division(A,B,nastroyki);
}

