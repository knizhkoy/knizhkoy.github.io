function makeRand(seed) {
 let state=seed>>>0;
 return (lo,hi)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return lo+Math.floor(state/4294967296*(hi-lo+1));};
}

const gen1718 = (() => {
function gen1718(gen,rand) {
  const vid=gen.vid||gen.kind;
  if(vid==='nums17'){
    const rows=[];
    for(let i=0;i<gen.rows;i++) rows.push(String(rand(gen.min,gen.max)));
    return rows.join('\n');
  }
  if(vid==='robotfield18'){
    const rows=[];
    for(let r=1;r<=gen.rows;r++){
      const row=[];
      for(let c=1;c<=gen.cols;c++) row.push(rand(gen.min,gen.max));
      rows.push(row.join(';'));
    }
    return rows.join('\n');
  }
  if(vid==='robotwalls18'){
    const rows=['r1;c1;r2;c2'];
    for(let r=1;r<=gen.rows;r++) for(let c=1;c<=gen.cols;c++){
      if(c<gen.cols && rand(1,100)<=gen.percent) rows.push([r,c,r,c+1].join(';'));
      if(r<gen.rows && rand(1,100)<=gen.percent) rows.push([r,c,r+1,c].join(';'));
    }
    return rows.join('\n');
  }
  return undefined;
}

return gen1718;
})();

const gen2223 = (() => {
function gen2223(gen,rand) {
  if(gen.vid!=='processy22') return undefined;
  const rows=gen.rows;
  if(!Number.isInteger(rows)||rows<12||rows>20) throw new Error('Некорректное число процессов');
  const result=['ID;Время;Зависимости'];
  for(let i=1;i<=rows;i++){
    const time=rand(gen.minDur,gen.maxDur);
    const dep=[];
    if(i>gen.roots){
      const k=rand(1,Math.min(gen.maxDep,i-1));
      while(dep.length<k) {
        const j=rand(1,i-1);
        if(!dep.includes(j)) dep.push(j);
      }
    }
    dep.sort((a,b)=>a-b);
    result.push([i,time,dep.length?dep.join(','):'0'].join(';'));
  }
  return result.join('\n')+'\n';
}

return gen2223;
})();

const gen2425 = (() => {
function gen2425(gen,rand) {
  if(gen.vid!=='text24')return undefined;
  if(!Number.isInteger(gen.length)||gen.length<1||gen.length>1000000||typeof gen.alphabet!=='string'||!gen.alphabet.length)throw new Error('Некорректные параметры текстового файла');
  const a=new Array(gen.length);
  for(let i=0;i<a.length;i++)a[i]=gen.alphabet[rand(0,gen.alphabet.length-1)];
  return a.join('');
}

return gen2425;
})();

const gen2627 = (() => {
// Данные заданий 26–27. rand(lo,hi) – целые числа, обе границы включены.
function gen2627(gen,rand){
  const {vid,n}=gen;
  const lines=[];
  const row=(...a)=>lines.push(a.join(' '));
  switch(vid){
    case '26-events':
      row(n);
      for(let i=0;i<n;i++){
        let s=rand(0,gen.end-gen.maxDur),e=s+rand(gen.minDur,gen.maxDur);
        row(s,e);
      }
      break;
    case '26-storage':
      row(n,gen.capacity);
      for(let i=0;i<n;i++)row(rand(gen.min,gen.max));
      break;
    case '26-lockers':
      row(n,gen.lockers);
      for(let i=0;i<n;i++){
        const s=rand(0,gen.day-gen.maxDur);
        row(s,s+rand(gen.minDur,gen.maxDur));
      }
      break;
    case '26-discount':
      row(n);
      for(let i=0;i<n;i++)row(rand(gen.min,gen.max));
      break;
    case '26-boxes':
      row(n,gen.gap);
      for(let i=0;i<n;i++)row(rand(gen.min,gen.max));
      break;
    case '26-purchase':
      row(n,gen.budget);
      for(let i=0;i<n;i++)row(rand(0,1)===0?'A':'B',rand(gen.min,gen.max));
      break;
    case '26-service':
      row(n,gen.limit);
      for(let i=0;i<n;i++)row(rand(0,gen.day),rand(gen.minDur,gen.maxDur));
      break;
    case '26-deadlines':
      row(n);
      for(let i=0;i<n;i++)row(rand(gen.minDur,gen.maxDur),rand(gen.minDeadline,gen.maxDeadline));
      break;
    case '27-cloud': {
      // Целочисленные координаты в единицах 10⁻⁴; после перемешивания
      // принадлежность к кластеру определяется только геометрией.
      const points=[];
      const push=(x,y)=>points.push([x,y]);
      for(const spec of gen.clusters){
        const {x,y,rx,ry,num,shape}=spec;
        if(shape==='chain'){
          const count=spec.anchors;
          for(let k=0;k<count;k++)push(x+Math.floor(rx*k/(count-1)),y);
          for(let k=count;k<num;k++)push(x+rand(0,rx),y+rand(-ry,ry));
        }else if(shape==='annulus'){
          const r0=spec.inner;
          for(let k=0;k<num;k++){
            let u,v,s;
            do {u=rand(-rx,rx);v=rand(-rx,rx);s=u*u+v*v;} while(s<r0*r0||s>rx*rx);
            push(x+u,y+v);
          }
        }else if(shape==='diagonal'){
          for(let k=0;k<num;k++){
            const u=rand(-rx,rx),v=rand(-ry,ry);
            push(x+u,y-u+v);
          }
        }else{
          for(let k=0;k<num;k++)push(x+rand(-rx,rx),y+rand(-ry,ry));
        }
      }
      for(const p of gen.outliers||[])push(...p);
      for(let i=points.length-1;i>0;i--){
        const j=rand(0,i);
        [points[i],points[j]]=[points[j],points[i]];
      }
      const fmt=z=>(z<0?'-':'')+Math.floor(Math.abs(z)/10000)+'.'+String(Math.abs(z)%10000).padStart(4,'0');
      for(const [x,y] of points)row(fmt(x),fmt(y));
      break;
    }
    default:return undefined;
  }
  return lines.join('\n')+'\n';
}

return gen2627;
})();

export function sdelatFayl(gen) {
 if(!gen||typeof gen!=='object')throw new TypeError('gen');
 if(!Number.isInteger(gen.seed))throw new TypeError('seed');
 const rand=makeRand(gen.seed);
 for(const create of [gen1718,gen2223,gen2425,gen2627]){
  const result=create(gen,rand);
  if(result!==undefined){if(typeof result!=='string')throw new TypeError('Файл должен быть строкой');return result;}
 }
 throw new RangeError('Неизвестный вид файла: '+gen.vid);
}
