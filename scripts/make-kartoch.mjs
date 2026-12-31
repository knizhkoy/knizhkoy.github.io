// Из корня сайта после sborka/stranica-kartoch.mjs. Без аргумента выполняет все три шага.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {LISTY,papka,karty,cover} from './lib/kartoch-listy.mjs';
import {jpeg} from '../site/js/engine/kartoch-list.js';

const dir=`site/shablony/${papka}/`, images='site/shablony/angliyskie-slova/kart/';
const cmd=process.argv[2];
if(cmd&&!['listy','vid','karty'].includes(cmd)) throw Error('Нужен шаг listy, vid или karty');
mkdirSync(dir,{recursive:true});
if(cmd!=='karty'){
  const files=LISTY.flatMap(q=>q.cards.map(c=>c.img));
  const missing=files.filter(file=>!existsSync(images+file));
  if(missing.length) throw Error(`Не хватает картинок: ${missing.length}. Первая: ${missing[0]}`);
  const {chromium}=await import('@playwright/test');
  const browser=await chromium.launch({channel:process.env.KANAL||undefined});
  try{
    const p=await browser.newPage();
    const cache=new Map();
    const url=file=>cache.get(file);
    const font=readFileSync('site/fonts/PTSans-Bold.ttf').toString('base64');
    const style=`<style>@font-face{font-family:PT;font-weight:700;src:url(data:font/ttf;base64,${font})}
      @page{size:A4;margin:0}body{margin:0}svg{display:block;font-family:PT}
      .sheet+.sheet{break-before:page}</style>`;
    async function render(html){
      await p.setContent(style+html,{waitUntil:'load'});
      await p.evaluate(async()=>{
        await document.fonts.ready;
        if(!document.fonts.check('bold 16px PT')) throw Error('Не загрузился шрифт');
        for(const a of document.querySelectorAll('image')){
          if(!a.getAttribute('href').startsWith('data:image/jpeg;')) throw Error('Нет JPEG');
        }
      });
    }
    async function shot(name,html,w,h){
      await p.setViewportSize({width:w,height:h});
      await render(html);
      const png=await p.screenshot();
      const data=await p.evaluate(async src=>{
        const im=new Image();im.src=src;await im.decode();
        const canvas=document.createElement('canvas');
        canvas.width=im.width;canvas.height=im.height;
        canvas.getContext('2d').drawImage(im,0,0);
        return canvas.toDataURL('image/webp',.88).split(',')[1];
      },'data:image/png;base64,'+png.toString('base64'));
      writeFileSync(dir+name+'.webp',Buffer.from(data,'base64'));
    }
    for(const q of LISTY){
      for(const c of q.cards){
        const src='data:image/webp;base64,'+readFileSync(images+c.img).toString('base64');
        cache.set(c.img,await p.evaluate(jpeg,src));
      }
      const pages=q.listy(url);
      if(cmd!=='vid'){
        await render(pages.join(''));
        await p.pdf({path:dir+q.id+'.pdf',preferCSSPageSize:true,printBackground:true});
      }
      if(cmd!=='listy') await shot(q.id,pages[0].replace('210mm','480').replace('297mm','679'),480,679);
    }
    if(cmd!=='listy'){
      await shot(papka,cover(url,false),1200,800);
      await shot('karta-'+papka,cover(url,true),480,480);
    }
  }finally{await browser.close();}
}
if(!cmd||cmd==='karty'){
  const file=dir+'index.html';
  const block=/<!-- kletki:raspechatat -->[\s\S]*?<!-- \/kletki:raspechatat -->/;
  const html=readFileSync(file,'utf8');
  if(!block.test(html)) throw Error('Не найден раздел готовых листов');
  writeFileSync(file,html.replace(block,`<!-- kletki:raspechatat -->\n  ${karty()}\n  <!-- /kletki:raspechatat -->`));
  console.log('Готовых наборов',LISTY.length);
}
