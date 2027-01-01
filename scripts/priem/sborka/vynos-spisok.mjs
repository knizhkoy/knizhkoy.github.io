// Добавить разделы в список выноса и в 404.html (один раз)
import fs from 'node:fs';
const K=process.env.KN;const nov=fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,'').trim().split(/\s+/);
let t=fs.readFileSync(K+'scripts/vynesti-pdf.mjs','utf8');const i=t.indexOf('const RAZDELY = [');const j=t.indexOf('];',i);const est=new Set([...t.slice(i,j).matchAll(/'([\w-]+)'/g)].map((m)=>m[1]));
const add=nov.filter((x)=>!est.has(x)&&fs.existsSync(K+'site/shablony/'+x));let str='';for(let k=0;k<add.length;k+=10)str+=',\n  '+add.slice(k,k+10).map((x)=>`'${x}'`).join(', ');
const golova=t.slice(0,j).replace(/,?\s*$/,'');fs.writeFileSync(K+'scripts/vynesti-pdf.mjs',golova+str+t.slice(j));
let h=fs.readFileSync(K+'site/404.html','utf8');const m=h.match(/\/\^\\\/shablony\\\/\(\(\?:([^)]*)\)/);const v=new Set(m[1].split('|'));for(const x of add)v.add(x);h=h.replace(m[1],[...v].join('|'));fs.writeFileSync(K+'site/404.html',h);
console.log('добавлено',add.length,'было',est.size,'в 404',v.size);
