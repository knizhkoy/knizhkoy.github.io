import {calculate,str} from './matr.js';
const fmt=A=>A.map(r=>r.join('  ')).join('; ');
const q=(ask,answer,options,explanation)=>({ask,answer,options:[...new Set([answer,...options])],explanation});
const val=(op,A,B)=>str(calculate(op,A,B).value);
export const QUESTIONS=Array.from({length:12},(_,i)=>{
 const n=i+2,a=i%4+1,b=Math.floor(i/4)+1,c=(i+1)%5+1;
 const D=[[n,1],[2,n+1]],T=[[n,1,2],[0,n+1,3],[0,0,2]],R=[[1,n],[2,2*n]],F=[[n,2],[3,1]],G=[[1,3],[2,4]];
 const p=n+4;
 return [
 q(`A: ${a} × ${b}, B: ${b} × ${c}. Размер AB?`,`${a} × ${c}`,[`${b} × ${c}`,`${a} × ${b}`,`${a+1} × ${c}`,`${a} × ${c+1}`],'Число строк берём у A, число столбцов – у B.'),
 q(`A = [${fmt(F)}], B = [${fmt(G)}]. Чему равен элемент AB в первой строке, первом столбце?`,String(p),[String(p+1),String(p-1),String(n+2)],`${n} · 1 + 2 · 2 = ${p}.`),
 q(`Найдите определитель [${fmt(D)}].`,val('det',D),[String(n*(n+1)),String(n*(n+1)+2),String(n*(n+1)-1)],`det = ${n} · ${n+1} − 1 · 2.`),
 q(`Найдите определитель [${fmt(T)}].`,val('det',T),[String(n*(n+1)),String(n*(n+1)*2+1),String(n*(n+1)*2-1)],`Треугольная матрица: ${n} · ${n+1} · 2.`),
 q(`A = [${fmt([[1,1,2],[n+1,4,5]])}]. Чему равен элемент первой строки, второго столбца A после транспонирования?`,String(n+1),['1','2',String(n+2)],'Строка 1 столбец 2 получается из строки 2 столбца 1.'),
 q(`Есть ли обратная матрица для [${fmt(i%2?D:R)}]?`,i%2?'Да':'Нет',['Да','Нет'],i%2?'Определитель не равен нулю.':'Вторая строка пропорциональна первой, определитель ноль.'),
 q(`Найдите ранг [${fmt(i%2?D:R)}].`,i%2?'2':'1',['0','1','2'],i%2?'Определитель не равен нулю, ранг равен 2.':'Остаётся одна ненулевая строка.')
 ];
}).flat();
// Расставляем верный вариант в разных местах.
export function questionOptions(q,index){const v=[...q.options];const k=index % v.length;[v[0],v[k]]=[v[k],v[0]];return v;}
