import {geometry,cutLines,W,H} from './pazl.js';
const MM=72/25.4;
export async function puzzlePdf(jpg,count,seed){
 if(![12,24,48].includes(count))throw Error('Для печати выберите 12, 24 или 48 деталей.');
 const {PDFDocument,rgb}=await import('pdf-lib'),doc=await PDFDocument.create();
 doc.setTitle('Пазл');
 const image=await doc.embedJpg(jpg),width=270*MM,height=180*MM,x=(297*MM-width)/2,y=(210*MM-height)/2,scale=width/W,g=geometry(count,seed);
 for(const cut of [true,false]){
  const p=doc.addPage([297*MM,210*MM]);p.drawImage(image,{x,y,width,height});
  if(cut){
   p.drawRectangle({x,y,width,height,borderColor:rgb(0,0,0),borderWidth:.9});
   for(const line of cutLines(g))p.drawSvgPath(line,{x,y:y+height,scale,borderColor:rgb(.03,.07,.1),borderWidth:1.1,opacity:1});
  }
 }
 return doc.save();
}
