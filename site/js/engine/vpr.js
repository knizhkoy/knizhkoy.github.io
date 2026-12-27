export const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export const mark=(n,scale)=>{if(!Number.isInteger(n)||n<0||n>scale[3])throw Error('Проверьте число баллов.');return 2+scale.findIndex(x=>n<=x)};
export const total=(scores,tasks)=>tasks.reduce((s,t,i)=>s+Math.max(0,Math.min(t.points,Number(scores[i])||0)),0);
export function check(t,value){
 const s=String(value).trim().replace(/[.!]$/,'').trim();
 if(t.autoSet){
  if(!/^[0-9,;\s]+$/.test(s))return 0;
  const selected=new Set(s.match(/\d/g)||[]), wanted=new Set(t.answer.match(/\d/g));
  let errors=0;
  for(const x of selected)if(!wanted.has(x))errors++;
  for(const x of wanted)if(!selected.has(x))errors++;
  return Math.max(0,t.points-errors);
 }
 if(t.sequence){
  // Разделённые позиции могут содержать пропуск или несколько отметок.
  const answers=Array.isArray(value)?value.map(x=>String(x).trim()):/[,;]/.test(s)?s.split(/[,;]/).map(x=>x.trim()):
    /\s/.test(s)?s.split(/\s+/):[...s];
  const key=t.answer.split(' ');
  if(answers.length>key.length)return 0;
  return key.reduce((points,x,i)=>points+Number(x===answers[i]),0);
 }
 const norm=x=>String(x).trim().toLowerCase().replace(/[.!]$/,'')
  .replace(/^в\s+(?=\d+:)/,'').replace(/\s*:\s*/g,':').replace(/(\d)\s+(?=\d)/g,'$1');
 return norm(s)===norm(t.answer)?t.points:0;
}
export const svg=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Рисунок к заданию">'+body+'</svg>';
function grid(t,key){
 const {w,h,vertices:a,dots:points=[]}=t.layout,shape=t.id==="5";
 const p=([x,y])=>[(x+1)*20,(h-y+1)*20], path=a=>a.map(p).map(x=>x.join(',')).join(' ');let g='';
 for(let x=0;x<=w;x++)g+='<path d="M'+(x+1)*20+' 20v'+h*20+'" stroke="#b3b3b3"/>';
 for(let y=0;y<=h;y++)g+='<path d="M20 '+(y+1)*20+'h'+w*20+'" stroke="#b3b3b3"/>';
 if(shape)g+='<polygon points="'+path(a)+'" fill="#91b9da" fill-opacity=".45" stroke="#222" stroke-width="2"/>';else {g+='<path d="M'+(w/2+1)*20+' 20v'+h*20+'" stroke="#222" stroke-width="3"/>';for(const reflected of (key?[false,true]:[false])){const f=([x,y])=>reflected?[w-x,y]:[x,y];g+='<polyline points="'+path(a.map(f))+'" fill="none" stroke="'+(reflected?'#c2185b':'#222')+'" stroke-width="2"/>';for(const c of points.map(f).map(p))g+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="4" fill="'+(reflected?'#c2185b':'#222')+'"/>';}}
 return svg((w+2)*20,(h+2)*20,g);
}
const words=(x,y,s)=>'<text x="'+x+'" y="'+y+'" font-size="13" text-anchor="middle" fill="#222">'+s+'</text>';
// Схема спереди. Левую сторону человека зритель видит справа.
function body(example){
 const knee=example==='knee';
 const label=knee?words(44,208,'колено'):words(39,94,'локоть');
 const arrow=knee?'M81 204H146m-7 -4 7 4 -7 4':'M72 90H106m-7 -4 7 4 -7 4';
 return svg(360,270,`
 <g stroke="#353535" stroke-width="1.8" stroke-linejoin="round" fill="#fff9ef">
  <path d="M169 42V50Q137 52 128 65L102 91 78 132Q76 140 84 142L94 140 116 103 141 82
  Q147 103 141 131L137 155 143 205 142 244 132 253Q128 260 135 261H162L166 207 180 160
  194 207 198 261H225Q232 260 228 253L218 244 217 205 223 155 219 131
  Q213 103 219 82L244 103 266 140 276 142Q284 140 282 132L258 91 232 65Q223 52 191 50V42Z"/>
  <ellipse cx="180" cy="26" rx="21" ry="22"/>
  <path d="M171 24h3m12 0h3M175 35q5 3 10 0" fill="none"/>
  <path d="M177 58Q154 56 150 90Q150 100 171 95Q177 88 177 58Z
   M183 58Q206 56 210 90Q210 99 196 95L183 77Z" fill="#f2cdd1"/>
  <path d="M183 75Q194 66 195 82Q195 89 189 97Q167 88 174 76Q178 71 183 75Z" fill="#cf646a"/>
  <path d="M150 101Q166 95 185 101Q180 112 152 115Z" fill="#ba8864"/>
  <path d="M190 98V104Q211 97 207 113Q204 124 188 117L184 121L180 118Q183 112 193 111L186 104V98Z" fill="#f3d490"/>
  <path d="M166 124Q153 114 153 134Q155 148 166 139Q160 132 166 124Z
    M194 124Q207 114 207 134Q205 148 194 139Q200 132 194 124Z" fill="#a87a83"/>
  <path d="M103 91l12 9M257 91l-12 9M144 204h20M196 204h20" stroke-dasharray="3 2"/>
  <path d="${arrow}" fill="none"/>
 </g>`+label);
}
function map(s){
 if(s==='zones')return svg(300,144,
  '<g stroke="#555"><rect x="92" y="5" width="116" height="44" fill="#d8eaf1"/><rect x="92" y="49" width="116" height="34" fill="#edf0da"/><rect x="92" y="83" width="116" height="56" fill="#dceccf"/></g>'+
  words(150,32,'1')+words(150,71,'2')+words(150,116,'3')+words(49,32,'Север')+words(49,116,'Юг'));
 return svg(360,194,'<g fill="#e0eaca" stroke="#53635c" stroke-width="1.5"><path d="M12 35L45 10 82 15 111 37 91 61 70 68 63 88 49 73 32 55Z"/><path d="M68 80L102 93 114 120 89 155 74 129Z"/><path d="M150 36L188 18 228 22 258 12 327 35 346 59 309 76 282 68 265 100 246 76 215 64 179 70Z"/><path d="M151 76L191 73 214 102 184 143 166 123Z"/><path d="M281 111L326 102 348 128 327 147 288 142Z"/><path d="M5 169Q160 155 355 168L355 190H5Z"/></g>'+words(58,42,'1')+words(90,114,'2')+words(245,48,'3')+words(179,103,'4')+words(315,129,'5')+words(180,182,'6'));}
function signs(s){const first=s==='hotel';let a=first?'<circle cx="48" cy="46" r="29" fill="#c22"/><path d="M27 46h42" stroke="white" stroke-width="9"/>':'<rect x="21" y="12" width="55" height="70" rx="3" fill="#176ab0"/><rect x="29" y="20" width="39" height="46" fill="white"/><path d="M40 27v32M35 27v11q5 6 10 0V27M55 59V28Q50 31 50 44H55" stroke="#222" stroke-width="3" fill="none"/>';let b='<circle cx="145" cy="46" r="29" stroke="#c22" stroke-width="6" fill="white"/><circle cx="145" cy="29" r="5" fill="#222"/><path d="M145 35l-4 15 -10 12m10-12 9 5 5 9m-24-18 14-11 5 8 9 1" stroke="#222" stroke-width="3" fill="none"/>';let c=first?'<rect x="216" y="12" width="55" height="70" rx="3" fill="#176ab0"/><rect x="224" y="20" width="39" height="46" fill="white"/><path d="M229 31v29m0-10h29v10M242 48v-9h12q4 0 4 4v5Z" stroke="#222" stroke-width="3" fill="none"/><circle cx="236" cy="43" r="4"/>':'<circle cx="244" cy="46" r="29" stroke="#c22" stroke-width="6" fill="white"/><g stroke="#222" stroke-width="2.5" fill="none"><circle cx="231" cy="55" r="9"/><circle cx="257" cy="55" r="9"/><path d="M231 55L239 41L244 55ZM239 41H252L244 55M257 55L250 35H257M239 41L237 36M232 36H241"/></g>';if(first)b='<circle cx="145" cy="46" r="29" stroke="#c22" stroke-width="6" fill="white"/><path d="M120 38l15 4 9-6 16 5 -2 4 -11-2 -5 7 -7-1 -15-4Z M149 50l7-2 3 6 -7 3Z M139 59l6 1 -1 6 -6-1Z" fill="#222"/><path d="M124 67l42-42" stroke="#c22" stroke-width="5"/>';return svg(292,105,a+b+c+words(48,99,'А')+words(145,99,'Б')+words(244,99,'В'));}
export function drawing(t,key=false){
 const s=t.layout;
 if(!s)return '';
 if(t.id==='5'||t.id==='10')return grid(t,key);
 if(t.id==='4')return body(s);
 if(t.id==='2.1')return map(s);
 if(t.id==='6.1')return signs(s);
 if(t.id==='8.1'){return svg(280,100,s==='bus'?'<rect x="20" y="18" width="232" height="62" rx="8" fill="#d2e7ef" stroke="#222" stroke-width="2"/>'+[35,80,125,170].map(x=>'<rect x="'+x+'" y="27" width="35" height="23" fill="white" stroke="#222"/>').join('')+'<rect x="221" y="27" width="21" height="48" fill="white" stroke="#222"/><circle cx="60" cy="80" r="13" fill="#333"/><circle cx="205" cy="80" r="13" fill="#333"/>':'<path d="M45 87V25H220V87" fill="#d7aa8e" stroke="#222" stroke-width="2"/>'+[35,48,61,74].map(y=>'<path d="M45 '+y+'H220" stroke="#765"/>').join('')+'<path d="M80 87V52h35v35M140 87V40h35v23h-35" fill="#fff" stroke="#222"/><path d="M24 8v82M250 8v82M24 15h226M24 52h226" stroke="#555" stroke-width="3"/>');}return '';}
export const tableRows=t=>(t.table||'').split(';').map(r=>r.split('|').map(s=>s.trim())).filter(r=>r.length>1);

export const pointsLabel=n=>n+' '+(n===1?'балл':n<5?'балла':'баллов');
export const paragraph=s=>'<p class="vpr-reading">'+esc(s)+'</p>';
// В английском (1) обозначает пункт, а 1) – один из трёх ответов.
export function choices(t){
 const lines=t.prompt.split('\n');
 const rows=lines.splice(-5).map(line=>line.split(/ +(?=[123]\) )/));
 return {intro:lines.join('\n'),rows};
}
export function tableCells(t){
 const rows=tableRows(t);
 const count=Math.max(0,...rows.map(row=>row.length));
 return rows.map((row,j)=>row.map((value,i)=>({
  value,span:i?(count-1)/(row.length-1):1,header:!i||!j||(count===13&&j===1)
 })));
}
export function questionHTML(t){
 if(t.sequence){
  const {intro,rows}=choices(t);
  return paragraph(intro)+'<div class="vpr-choices">'+rows.map(([item,...options])=>
   '<div><b>'+esc(item)+'</b>'+options.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'
  ).join('')+'</div>';
 }
 const rows=tableCells(t);
 const table=rows.length?'<div class="vpr-table" tabindex="0"><table>'+rows.map(row=>
  '<tr>'+row.map(({value,span,header})=>{
   const tag=header?'th':'td';
   return '<'+tag+' colspan="'+span+'">'+esc(value)+'</'+tag+'>';
  }).join('')+'</tr>').join('')+'</table></div>':'';
 return paragraph(t.prompt)+drawing(t)+table+(t.legend?paragraph(t.legend):'');
}
export function adultHTML(t){
 if(!t.adult)return '';
 const title=t.sequence?'Для взрослого – прочитайте текст дважды с паузой':'Для взрослого – текст диктанта';
 return '<details><summary>'+title+'</summary>'+paragraph(t.adult)+'</details>';
}
export function solutionHTML(t){
 return (t.adult?paragraph(t.adult):'')+paragraph(t.answer)+
   (t.layout&&t.id==='10'?drawing(t,true):'')+paragraph(t.criteria);
}
export function contextHTML(v,t,answers){
 if(v.reading){
  if(+t.id>=7&&+t.id<=14)return '<details open><summary>Текст к заданиям 7–14</summary>'+paragraph(v.reading)+'</details>';
  if(t.id==='2'||t.id==='3')return '<details open><summary>Ваша запись диктанта</summary>'+
   paragraph(answers[0]||'Если вы писали на бумаге, используйте свою запись.')+'</details>';
 }
 if(!t.id.includes('.')||t.id.endsWith('.1'))return '';
 const id=t.id.split('.')[0]+'.1', index=v.tasks.findIndex(x=>x.id===id);
 if(index<0)return '';
 return '<details open><summary>Задание '+id+'</summary>'+questionHTML(v.tasks[index])+
   (answers[index]?paragraph('Ваш ответ – '+answers[index]):'')+'</details>';
}
