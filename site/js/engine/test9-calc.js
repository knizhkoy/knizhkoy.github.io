// Evaluate the stored substitution with ordinary arithmetic precedence.
export function calculate(expr){
 if(!Array.isArray(expr)||expr.length%2!==1||!expr.length)throw Error('Неверное выражение.');
 let sum=0,current=expr[0],sign=1;if(!Number.isFinite(current))throw Error('Неверное число.');
 for(let i=1;i<expr.length;i+=2){const op=expr[i],v=expr[i+1];if(!Number.isFinite(v))throw Error('Неверное число.');
 if(op==='*')current*=v;else if(op==='/')current/=v;else if(op==='+'||op==='-'){sum+=sign*current;current=v;sign=op==='+'?1:-1;}else throw Error('Неверная операция.');}
 const n=sum+sign*current;if(!Number.isFinite(n))throw Error('Нет конечного результата.');return n;
}
export function atoms(formula){
 const ts=formula.match(/[A-Z][a-z]?|\d+|[()]/g);if(!ts||ts.join('')!==formula)throw Error('Неверная формула.');
 let i=0;
 function sub(nested){let a={};while(i<ts.length&&ts[i]!==')'){let b={};if(ts[i]==='('){i++;b=sub(true);}else if(/^[A-Z]/.test(ts[i]))b[ts[i++]]=1;else throw Error('Неверная формула.');
 let k=1;if(/^\d+$/.test(ts[i]||''))k=Number(ts[i++]);for(const [e,v] of Object.entries(b))a[e]=(a[e]||0)+v*k;}
 if(nested){if(ts[i++]!==')')throw Error('Незакрытая скобка.');}return a;}
 const a=sub(false);if(i!==ts.length)throw Error('Неверная формула.');return a;
}
export function balanceEquation(left,right){
 const all=[...left,...right].map(atoms),symbols=[...new Set(all.flatMap(a=>Object.keys(a)))],cols=all.length;
 const matrix=symbols.map(e=>all.map((a,i)=>(a[e]||0)*(i<left.length?1:-1)));
 // Enumerate positive integer vectors in increasing sum: first balance is minimal.
 for(let total=cols;total<=50;total++){
  const v=[];let found=null;function tryCoeffs(k,remain){if(k===cols-1){v[k]=remain;if(remain>0&&matrix.every(row=>row.reduce((s,x,i)=>s+x*v[i],0)===0))found=[...v];return;}
   for(let z=1;z<=remain-(cols-k-1)&&!found;z++){v[k]=z;tryCoeffs(k+1,remain-z);}}
  tryCoeffs(0,total);if(found)return found;
 }throw Error('Не удалось уравнять реакцию.');
}
const fmt=x=>String(Math.round(x*1e8)/1e8).replace('-','−').replace('.',',').replace(/\b([1-9]\d{0,2})(\d{3})(?!\d)/g,'$1\u00a0$2');
export function verifyQuestion(q){
 if(!q.data)return q;
 const d=q.data,fromExpr=calculate(d.expr);let value=fromExpr;
 if(d.eq){const c=balanceEquation(d.eq.l,d.eq.r);if(c.join()!==d.eq.c.join())throw Error('Коэффициенты не совпали: '+q.id);value=d.eq.k===undefined?c.reduce((s,x)=>s+x,0):c[d.eq.k];}
 if(Math.abs(value-d.value)>1e-8||Math.abs(value-fromExpr)>1e-8)throw Error('Ошибка в расчёте: '+q.id);
 const answer=fmt(value)+(d.unit?(d.unit[0]==='π'?'':'\u00a0')+d.unit:'');if(q.options[q.correct]!==answer)throw Error('Ответ не совпал: '+q.id);
 return {...q,options:q.options.map((v,i)=>i===q.correct?answer:v)};
}
