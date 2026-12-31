// Мелочи, общие для страницы и листов сказок.
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const kart=(d,num,bw=false,print=false)=>d.prefix+(bw?'-k':'-')+num+(print?'.jpg':bw?'.png':'.webp');
export const proverit=(q,i)=>Number.isInteger(i)&&q.answer===i;
export const bukva=i=>'АБВ'[i];
export const voice=voices=>voices.find(v=>/^ru(?:[-_]|$)/i.test(v.lang)&&v.localService!==false);
