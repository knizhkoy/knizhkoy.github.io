import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {PAGES,nabor,cards} from './lib/skazki-listy.mjs';
const cmd=process.argv[2],folder=process.argv[3];
if(cmd&&!['listy','vid','karty'].includes(cmd))throw Error('Команды: listy, vid, karty');
if(folder&&!PAGES.includes(folder))throw Error('Неизвестная папка: '+folder);
for(const id of PAGES){
 if(folder&&id!==folder)continue;
 const n=await nabor(id);
 if(!n){console.log(id+': рисунки ещё не готовы, пропуск');continue;}
 const dir='site/shablony/'+id+'/';mkdirSync(dir,{recursive:true});
 if(!cmd||cmd==='listy'||cmd==='vid'){
  const {run,writePdf,writeScene}=await import('./lib/pechat.mjs');
  const jobs=[];
  if(!cmd||cmd==='listy')for(const q of n.LISTY)jobs.push(page=>writePdf(page,dir+q.id+'.pdf',q.n,q.listy()));
  if(!cmd||cmd==='vid'){
   for(const q of n.LISTY){
    const s=q.parts()[0],w=s.w>s.h?679:480,h=s.w>s.h?480:679;
    jobs.push(page=>writeScene(page,dir+q.id+'.webp',q.listy()[0].replace(/width="[\d.]+mm" height="[\d.]+mm"/,'width="'+w+'" height="'+h+'"'),w,h));
   }
   jobs.push(page=>writeScene(page,dir+id+'.webp',n.svgGlavnaya(),1200,800),page=>writeScene(page,dir+'karta-'+id+'.webp',n.svgKarty(),480,480));
  }
  await run(jobs);
 }
 const file=dir+'index.html';
 if(existsSync(file)){
  const t=readFileSync(file,'utf8'),re=/<!-- kletki:listy -->[\s\S]*?<!-- \/kletki:listy -->/;
  if(!re.test(t))throw Error('Нет раздела листов: '+id);
  writeFileSync(file,t.replace(re,()=>cards(id,n)));
 }
 console.log(id,'наборов',n.LISTY.length);
}
