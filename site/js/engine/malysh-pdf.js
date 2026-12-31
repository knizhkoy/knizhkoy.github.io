import {PDFDocument,degrees,rgb} from 'pdf-lib';
import {createDocWithFont,MM} from './compose.js';
import {narisovat} from './semya-pdf.js';
import {cvetBukv} from './list.js';
import {W,H,MW,MH,RASKLADKA,pageParts,guideParts,photoRect,validate} from './malysh.js';
export async function malyshPdf(book,fonts,photos={}){
  const e=validate(book,photos);if(e)throw Error(e);
  const {doc,font,bold}=await createDocWithFont(...fonts);
  doc.setTitle(book.pages[0].h);
  const source=[];
  for(let i=0;i<8;i++){
    const page=doc.addPage([W*MM,H*MM]), parts=pageParts(book,i,{photo:!!photos[i]});
    narisovat(page,parts,{font,bold,vid:cvetBukv});
    if(photos[i]){
      const r=photoRect(parts),im=await doc.embedJpg(photos[i]);
      page.drawImage(im,{x:r.x*MM,y:(H-r.y-r.h)*MM,width:r.w*MM,height:r.h*MM});
    }
    source.push(page);
  }
  await doc.flush();const out=await PDFDocument.create();out.setTitle(book.pages[0].h);
  const ps=await out.embedPages(source);
  const p=out.addPage([MW*MM,MH*MM]);
  RASKLADKA.forEach((row,r)=>row.forEach((n,c)=>{
    const x=c*W*MM,y=(1-r)*H*MM;
    p.drawPage(ps[n-1],{x:x+(r===0?W*MM:0),y:y+(r===0?H*MM:0),width:W*MM,height:H*MM,rotate:degrees(r===0?180:0)});
  }));
  // Только линии сгиба и сплошной разрез, страницы не масштабируются.
  narisovat(p,guideParts(),{font,bold,vid:cvetBukv});
  return out.save();
}
