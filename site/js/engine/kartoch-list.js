import { themes, path } from './kartoch.js';
import { shirina } from './shirina.js';

export function selected(ids, excluded = new Set()) {
  return themes.filter(t => ids.includes(t.id)).flatMap(t => t.cards).filter(c => !excluded.has(c.img));
}
export function caption(c, mode) {
  return mode === 'none' ? '' : mode === 'sl' ? c.sl : mode === 'normal' ? c.word : c.word.toUpperCase();
}

const colors = ['#2a5db0', '#1d7a37', '#b30062'];
function label(text, width, target) {
  if (!text) return {lines: [], size: 0};
  const choices = [[text]];
  for (let i = 0; i < text.length; i++)
    if (text[i] === ' ') choices.push([text.slice(0,i), text.slice(i+1)]);
  let best = {size: 0};
  for (const lines of choices) {
    const size = Math.min(target, (width-6) / Math.max(...lines.map(l => shirina(l,1,true))));
    if (size > best.size * 1.15) best = {size, lines};
  }
  return best;
}

export function sheets(cards, {count=6, mode='upper', frame='color', title='Карточки для детей'}={}) {
  const cols = {1:1,2:1,4:2,6:2,9:3}[count];
  if (!cols) throw Error('Неверный размер');
  const rows = count / cols, w = 189 / cols, h = 259 / rows;
  const pages = [];
  for (let start=0; start<cards.length; start+=Number(count)) {
    const texts = [
      {x:105, y:17, size:8, text:title},
      {x:105, y:24, size:4.6, text:'Вырежьте карточки по рамкам.'}
    ];
    if (frame==='none') texts[1].text = 'Разрежьте лист по меткам на полях.';
    if (+count===1) texts[1].text = 'Рассмотрите картинку вместе с ребёнком.';
    const cells = cards.slice(start,start+Number(count)).map((card,i)=>{
      const x=10.5+i%cols*w, y=27.5+Math.floor(i/cols)*h;
      const {lines,size} = label(caption(card,mode),w,Math.min(14,w/12,h/11));
      const room=h-6-lines.length*size*1.25, side=Math.min(room,w-6);
      const image={x:x+(w-side)/2,y:y+3+(room-side)/2,side,img:card.img};
      const labels=lines.map((text,j)=>({text,size,x:x+w/2,y:y+h-3-size*(0.3+1.25*(lines.length-j-1))}));
      return {x,y,w,h,image,labels,color:frame==='none'?null:frame==='black'?'#000000':colors[(start+i)%3]};
    });
    const marks=[];
    if (frame==='none') {
      for(let i=1;i<cols;i++) for(const y of [26,285]) marks.push([10.5+i*w,y,.25,1.8]);
      for(let i=1;i<rows;i++) for(const x of [10,198]) marks.push([x,27.5+i*h,2,.25]);
    }
    const blanks=[];
    if(frame!=='none' && cells.length<count) {
      texts[1].text='Вырежьте карточки. В пустых рамках нарисуйте свои картинки.';
      for(let i=cells.length;i<count;i++) blanks.push({
        x:10.5+i%cols*w,y:27.5+Math.floor(i/cols)*h,w,h,
        color:frame==='black'?'#000000':colors[(start+i)%3]
      });
    }
    pages.push({texts,cells,marks,blanks});
  }
  return pages;
}

export function svg(page, url = img => path+img) {
  const line = l => `<text x="${l.x}" y="${l.y}" font-size="${l.size}" font-weight="700" text-anchor="middle">${l.text}</text>`;
  return `<svg class="sheet" xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297" role="img" aria-label="${page.texts[0].text}">
    ${page.texts.map(line).join('')}
    ${page.marks.map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}
    ${[...page.cells,...page.blanks].map(({x,y,w,h,color,image:a,labels})=>
      (color?`<rect x="${x+.35}" y="${y+.35}" width="${w-.7}" height="${h-.7}" fill="none" stroke="${color}" stroke-width=".5"/>`:'')+
      (a ? `<image href="${url(a.img)}" x="${a.x}" y="${a.y}" width="${a.side}" height="${a.side}"/>`+
      labels.map(line).join('') : '')).join('')}
  </svg>`;
}

// В обоих способах печати используем JPEG на белом фоне.
export async function jpeg(src) {
  const im=new Image();
  im.src=src;
  await im.decode();
  const canvas=document.createElement('canvas');
  canvas.width=im.naturalWidth;
  canvas.height=im.naturalHeight;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(im,0,0);
  return canvas.toDataURL('image/jpeg',0.93);
}

export async function pdf(pages, load = img=>jpeg(path+img)) {
  const [{createDocWithFont},{shrift},{rgb}]=await Promise.all([
    import('./compose.js'),import('./holst.js'),import('pdf-lib')
  ]);
  const {doc,font}=await createDocWithFont(await shrift('Bold'));
  const mm=72/25.4;
  doc.setTitle(pages[0].texts[0].text);
  for(const {cells,texts,marks,blanks} of pages) {
    const p=doc.addPage([210*mm,297*mm]);
    const box=(x,y,w,h)=>({x:x*mm,y:(297-y-h)*mm,width:w*mm,height:h*mm});
    const line=({text,size,x,y})=>p.drawText(text,{font,size:size*mm,
      x:x*mm-font.widthOfTextAtSize(text,size*mm)/2,y:(297-y)*mm});
    texts.forEach(line);
    for(const m of marks) p.drawRectangle({...box(...m),color:rgb(0,0,0)});
    for(const {image:a,x,y,w,h,color,labels} of [...cells,...blanks]) {
      if(color) p.drawRectangle({...box(x+.35,y+.35,w-.7,h-.7),borderWidth:.5*mm,
        borderColor:rgb(...color.slice(1).match(/../g).map(n=>parseInt(n,16)/255))});
      if(!a) continue;
      const image=await doc.embedJpg(await load(a.img));
      p.drawImage(image,box(a.x,a.y,a.side,a.side));
      labels.forEach(line);
    }
  }
  return doc.save();
}
