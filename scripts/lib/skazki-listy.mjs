import {readFileSync,existsSync} from 'node:fs';
import {SKAZKI,skazka,LISTY as types,esc,kart} from '../../site/js/engine/skazki.js';
import {listySkazki,svgSkazki} from '../../site/js/engine/skazki-list.js';
export const PAGES=['skazki',...SKAZKI.map(d=>d.folder)];
export function hasPictures(d){
 return !d||Array.from({length:9},(_,i)=>i+1).every(n=>existsSync('site/shablony/'+d.folder+'/kart/'+kart(d,n))&&[kart(d,n,false,true),kart(d,n,true,true)].every(f=>existsSync('scripts/skazki-kart/'+f)));
}
export async function nabor(folder){
 const d=skazka(folder);
 if(folder!=='skazki'&&!d)throw Error('Неизвестная папка '+folder);
 if(!hasPictures(d))return null;
 const cache=new Map();
 function resolve(file){
  if(!cache.has(file))cache.set(file,'data:image/jpeg;base64,'+readFileSync('scripts/skazki-kart/'+file).toString('base64'));
  return cache.get(file);
 }
 const LISTY=(d?types:[types[2]]).map(([t,n,alt])=>({
  id:folder+'-'+t,r:'listy',n:(d?d.name+': ':'')+n,t:n,alt,
  parts:()=>listySkazki(d,t),
  listy:()=>listySkazki(d,t).map(s=>svgSkazki(s,resolve))
 }));
 const preview=(width,height)=>{
  if(d)return '<svg width="'+width+'" height="'+height+'" viewBox="0 0 400 400"><rect width="400" height="400" fill="#fff"/><image href="'+resolve(kart(d,d.pageImages[0],false,true))+'" x="20" y="20" width="360" height="360"/></svg>';
  return LISTY[0].listy()[0].replace(/width="210mm" height="297mm"/,'width="'+width+'" height="'+height+'"');
 };
 return {LISTY,svgGlavnaya:()=>preview(1200,800),svgKarty:()=>preview(480,480)};
}
export function cards(folder,n){
 const root='site/shablony/'+folder+'/';
 return '<!-- kletki:listy -->\n<ul class="pics tituly">\n'+n.LISTY.map(q=>{
  const f=q.id+'.webp',preview=existsSync(root+f),s=q.parts()[0];
  const landscape=s.w>s.h,w=landscape?679:480,h=landscape?480:679;
  return '<li id="'+q.id+'"><a href="'+q.id+'.pdf" download="'+esc(q.n.replace(/\s*[:/\\?*<>|"]\s*/g,' – '))+'.pdf">'+(preview?'<img src="'+f+'" width="'+w+'" height="'+h+'" alt="'+esc(q.n.replace(/:\s*/,' – ')+': '+q.alt)+'" loading="lazy">':'')+'<span>'+esc(q.t)+'</span></a></li>';
 }).join('\n')+'\n</ul>\n<!-- /kletki:listy -->';
}
