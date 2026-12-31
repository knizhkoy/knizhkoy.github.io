import { chislo, drob, plus, minus, umn, delit } from './schet.js';
const z=()=>drob(0n), o=()=>drob(1n), zero=x=>x[0]===0n;
export const str=x=>x===null?'·':String(x[0]).replace('-', '−')+(x[1]===1n?'':'/'+x[1]);
export function dec(x,k=4){
 const [a,b]=x;
 if(b===1n)return '';
 const sign=a<0n?'−':'',n=a<0n?-a:a,scale=10n**BigInt(k),q=(n*scale+b/2n)/b;
 const s=q.toString().padStart(k+1,'0'), d=s.slice(-k).replace(/0+$/,'');
 return (n*scale%b===0n?'= ':'≈ ')+(q?sign:'')+s.slice(0,-k)+(d?','+d:'');
}
export function parse(raw){
 if(!Array.isArray(raw)||raw.length<1||raw.length>5||!Array.isArray(raw[0])||raw[0].length<1||raw[0].length>5||raw.some(row=>!Array.isArray(row)||row.length!==raw[0].length))throw Error('Размер матрицы должен быть от 1 до 5 строк и столбцов.');
 return raw.map((r,i)=>r.map((v,j)=>{const x=Array.isArray(v)&&typeof v[0]==='bigint'&&typeof v[1]==='bigint'&&v[1]!==0n?drob(...v):chislo(v);if(!x)throw Error(`Строка ${i+1}, столбец ${j+1}: введите целое число, десятичную или обыкновенную дробь.`);return x;}));
}
export function paste(raw){
 const rows=String(raw).replace(/(?:\r?\n)+$/,'').replace(/^(?:\r?\n)+/,'').split(/\r?\n/).map(r=>r.includes('\t')?r.split('\t'):r.includes(';')?r.split(';'):r.trim().split(/\s+/));
 parse(rows);return rows;
}
const clone=A=>A.map(r=>r.slice()), size=A=>[A.length,A[0].length], sq=A=>A.length===A[0].length;
const I=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?o():z()));
const addStep=(steps,text,matrix)=>steps.push({text,matrix:clone(matrix)});
function mul(A,B,steps=[],details=false){
 if(A[0].length!==B.length)throw Error('Число столбцов A должно равняться числу строк B.');
 const C=Array.from({length:A.length},()=>Array(B[0].length).fill(null));
 for(let i=0;i<A.length;i++)for(let j=0;j<B[0].length;j++){
  const terms=A[i].map((a,k)=>umn(a,B[k][j]));C[i][j]=terms.reduce(plus,z());
  if(details)addStep(steps,`Элемент (${i+1}, ${j+1}): ${A[i].map((a,k)=>`${sk(a)} · ${sk(B[k][j])}`).join(' + ')} = ${str(C[i][j])}.`,C);
 }
 return C;
}
// Скобки нужны только отрицательным числам и дробям.
function sk(x){const t=str(x);return /^[−-]|\//.test(t)?`(${t})`:t;}
function det(A,steps=[]){
 if(!sq(A))throw Error('Определитель есть только у квадратной матрицы.');
 const n=A.length;
 if(n===1){addStep(steps,'Определитель равен единственному элементу.',A);return A[0][0];}
 if(n<=3){
  const pos=n===2?[[0,1]]:[[0,1,2],[1,2,0],[2,0,1]];
  const neg=n===2?[[1,0]]:[[2,1,0],[0,2,1],[1,0,2]];
  const f=p=>p.reduce((t,j,i)=>umn(t,A[i][j]),o());
  const d=minus(pos.map(f).reduce(plus,z()),neg.map(f).reduce(plus,z()));
  const expr=p=>p.map((j,i)=>sk(A[i][j])).join(' · ');
  addStep(steps,`${n===2?'Разность произведений диагоналей':'Правило треугольников'}: ${pos.map(expr).join(' + ')} − ${n===2?neg.map(expr).join(' + '):`(${neg.map(expr).join(' + ')})`} = ${str(d)}.`,A);return d;
 }
 const M=clone(A);let d=o();
 for(let c=0;c<n;c++){
  const p=M.findIndex((r,i)=>i>=c&&!zero(r[c]));
  if(p<0){addStep(steps,'В столбце нет ненулевого ведущего элемента. Определитель равен нулю.',M);return z();}
  if(p!==c){[M[c],M[p]]=[M[p],M[c]];d=umn(d,drob(-1n));addStep(steps,`Меняем строки ${c+1} и ${p+1}. Знак определителя меняется.`,M);}
  d=umn(d,M[c][c]);
  for(let r=c+1;r<n;r++)if(!zero(M[r][c])){
   const f=delit(M[r][c],M[c][c]); M[r]=M[r].map((x,j)=>minus(x,umn(f,M[c][j])));
   addStep(steps,`Из строки ${r+1} вычитаем строку ${c+1}, умноженную на ${str(f)}.`,M);
  }
 }
 addStep(steps,`Перемножаем элементы диагонали с учётом смен знака: ${str(d)}.`,M);return d;
}
// Метод Гаусса–Жордана. Первые cols столбцов содержат коэффициенты.
function rref(A,cols,steps=[]){
 const M=clone(A), piv=[];let k=0;
 addStep(steps,'Исходная матрица.',M);
 for(let c=0;c<cols&&k<M.length;c++){
  const p=M.findIndex((r,i)=>i>=k&&!zero(r[c]));if(p<0)continue;
  if(p!==k){[M[p],M[k]]=[M[k],M[p]];addStep(steps,`Меняем строки ${k+1} и ${p+1}.`,M);}
  const f=M[k][c];if(f[0]!==f[1]){M[k]=M[k].map(x=>delit(x,f));addStep(steps,`Делим строку ${k+1} на ${str(f)}.`,M);}
  for(let r=0;r<M.length;r++)if(r!==k&&!zero(M[r][c])){
   const t=M[r][c];M[r]=M[r].map((x,j)=>minus(x,umn(t,M[k][j])));
   addStep(steps,`Из строки ${r+1} вычитаем строку ${k+1}, умноженную на ${str(t)}.`,M);
  }
  piv.push(c);k++;
 }
 return {M,piv};
}
function inverse(A,steps=[]){
 if(!sq(A))throw Error('Обратная матрица есть только у квадратной матрицы.');
 const n=A.length,{M,piv}=rref(A.map((r,i)=>[...r,...I(n)[i]]),n,steps);
 if(piv.length!==n)throw Error('Определитель равен 0. Обратной матрицы нет.');
 const B=M.map(r=>r.slice(n));addStep(steps,'Слева получилась единичная матрица, справа – обратная.',B);return B;
}
export function calculate(op,rawA,rawB=[],parameter='2'){
 const steps=[];try{
 const A=parse(rawA),[m,n]=size(A); let B, matrix, value, note='';
 if(['add','sub','mul','gauss','cramer','solveinv'].includes(op))B=parse(rawB);
 switch(op){
 case 'add':case 'sub':
  if(B.length!==m||B[0].length!==n)throw Error('Матрицы должны иметь одинаковый размер.');
  matrix=A.map((r,i)=>r.map((a,j)=>(op==='add'?plus:minus)(a,B[i][j])));
  addStep(steps,op==='add'?'Складываем элементы на одинаковых местах.':'Вычитаем элементы на одинаковых местах.',matrix);break;
 case 'scale':{const q=chislo(parameter);if(!q)throw Error('Введите число для умножения.');matrix=A.map(r=>r.map(x=>umn(x,q)));addStep(steps,`Умножаем каждый элемент на ${str(q)}.`,matrix);break;}
 case 'mul':matrix=mul(A,B,steps,true);break;
 case 'transpose':matrix=Array.from({length:n},(_,j)=>A.map(r=>r[j]));addStep(steps,'Заменяем строки столбцами.',matrix);break;
 case 'det':value=det(A,steps);break;
 case 'inverse':matrix=inverse(A,steps);break;
 case 'rank':{const {M,piv}=rref(A,n,steps);value=drob(BigInt(piv.length));addStep(steps,`Число ненулевых строк после преобразований: ${piv.length}.`,M);break;}
 case 'power':{const q=chislo(parameter);if(!q||q[1]!==1n||q[0]<0n||q[0]>6n)throw Error('Степень должна быть целым числом от 0 до 6.');if(!sq(A))throw Error('В степень возводят квадратную матрицу.');matrix=I(n);for(let i=0;i<Number(q[0]);i++){matrix=mul(matrix,A);addStep(steps,`Получаем A в степени ${i+1}.`,matrix);}if(q[0]===0n)addStep(steps,'Нулевая степень – единичная матрица.',matrix);break;}
 case 'gauss':case 'cramer':case 'solveinv':{
  if(B.length!==m||B[0].length!==1)throw Error('Вектор правых частей должен иметь столько же строк, сколько A, и один столбец.');
  if(op==='gauss'){
   const {M,piv}=rref(A.map((r,i)=>[...r,B[i][0]]),n,steps);
   if(M.some(r=>r.slice(0,n).every(zero)&&!zero(r[n])))note='Решений нет: получилось равенство 0 ненулевому числу.';
   else if(piv.length<n){
    const free=Array.from({length:n},(_,i)=>i).filter(j=>!piv.includes(j));
    note='Бесконечно много решений. Свободные переменные: '+free.map(j=>'x'+(j+1)).join(', ')+'. '+piv.map((j,i)=>'x'+(j+1)+' = '+str(M[i][n])+free.filter(k=>!zero(M[i][k])).map(k=>' + ('+str(umn(M[i][k],drob(-1n)))+') · x'+(k+1)).join('')).join('; ');
   }else{matrix=piv.map((_,i)=>[M[i][n]]);note='Единственное решение.';}
   addStep(steps,note,M);
  }else{
   if(!sq(A))throw Error('Этот способ требует квадратную матрицу. Для прямоугольной выберите метод Гаусса.');
   if(op==='cramer'){const D=det(A,steps);if(zero(D))throw Error('Определитель A равен 0. Метод Крамера не даёт единственного решения. Выберите метод Гаусса.');
    matrix=Array.from({length:n},(_,j)=>{const Q=A.map((r,i)=>r.map((v,k)=>k===j?B[i][0]:v));addStep(steps,`Заменяем столбец ${j+1} правыми частями.`,Q);const d=det(Q,steps),x=delit(d,D);addStep(steps,`x${j+1} = ${str(d)} : ${str(D)} = ${str(x)}.`,Q);return [x];});
   }else{const Q=inverse(A,steps);matrix=mul(Q,B,steps,true);}
   note='Единственное решение.';
  }break;}
 default:throw Error('Выберите действие.');
 }
 return {matrix,value,steps,note};
 }catch(e){return {error:e.message,steps};}
}
export const OPS=[['add','Сложить A + B'],['sub','Вычесть A − B'],['scale','Умножить на число'],['mul','Умножить A · B'],['transpose','Транспонировать'],['det','Определитель'],['inverse','Обратная матрица'],['rank','Ранг'],['power','Степень'],['gauss','Система: Гаусс'],['cramer','Система: Крамер'],['solveinv','Система: обратная матрица']];
