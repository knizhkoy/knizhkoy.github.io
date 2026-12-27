import {getTest} from '../../site/js/engine/testy.js';
import {listyTesty} from '../../site/js/engine/testy-list.js';
import {kartJPEG} from './okr-listy.mjs';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {stol,karandash} from './stol.mjs';
export async function nabor(id){
 const d=getTest(id), resolve=await kartJPEG(id,d.questions.map(q=>q.img).filter(Boolean));
 // Оставляем под последней строкой место для подписи и нижнего поля.
 const page=s=>id==='testy-po-okruzhayushchemu-miru' ? sheet(P,s) :
  sheet(P,s+text('книжкой.рф',188,286,3.4,'s'),false);
 const LISTY=[];for(const grade of [1,2,3,4])for(const v of [1,2]){
  const title=grade+' класс: вариант '+v;
  LISTY.push({id:id+'-'+grade+'-'+v,r:'listy',n:d.subject+': '+title,t:title,alt:'10 смешанных заданий с местом для имени и отдельным ключом',listy:()=>listyTesty(id,grade,v,resolve).map(page)});
 }
 return {LISTY,svgGlavnaya:()=>stol(naStole(110,195,170,-8,LISTY[2].listy()[0])+naStole(420,199,170,8,LISTY[3].listy()[0])+naStole(270,178,225,0,LISTY[0].listy()[0])+karandash(27,336,-14,'#c2185b')),
 svgKarty:()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+vpisat(d.subject,60,36,9,95)+vpisat('Тесты 1–4 класс',60,54,7,95)+'<g fill="#fff" stroke="#333" stroke-width=".8"><rect x="25" y="68" width="10" height="10"/><rect x="25" y="83" width="10" height="10"/></g><path d="M26 72l4 4 8 -11" fill="none" stroke="#246c35" stroke-width="2"/><path d="M42 73h50m-50 15h50" stroke="#777" stroke-width="1"/></svg>'};
}
