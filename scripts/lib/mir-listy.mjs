import {zagruzit,PAGES} from '../../site/js/engine/mir-dannye.js';
import {listyMir,svgMirParts,names} from '../../site/js/engine/mir-list.js';
import {kartJPEG} from './okr-listy.mjs';
import {readFileSync} from 'node:fs';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {stol,karandash} from './stol.mjs';
import {urokListy} from './urok-listy.mjs';
export const TYPES={
 'stroenie-cheloveka':['table','bw','cards','scheme','skeleton','cut','quiz'],
 'griby-siedobnye-i-yadovitye':['table','bw','cards','scheme','quiz','match'],
 'dinozavry-dlya-detey':['table','bw','cards','compare','match','quiz'],
 'opyty-dlya-detey':['list','cards','observe','projects','quiz'],
 'podvizhnye-igry':['list','cards','quiz','parent'],
 'kartoteka-progulok':['list','cards','month','quiz','observe'],
 'pravila-bezopasnosti-dlya-detey':['poster','bw','phones','emergency','quiz','parent'],
 'harakteristika-na-rebenka':['table','bw','cards','form','observe','parent'],
 'organy-chuvstv':['table','cards','quiz'],
 'organizm-cheloveka-3-klass':['table','cards','quiz','match'],
 'nashe-pitanie':['table','cards','quiz'],
 'opora-tela-i-dvizhenie':['table','cards','quiz','match'],
 'ogon-voda-i-gaz':['table','cards','quiz','match'],
 'shkola-kulinarov':['cards','table','quiz'],
 'kto-nas-zashchishchaet':['table','bw','cards','match','quiz'],
 'mir-drevnosti-4-klass':['table','cards','quiz','match'],
 'srednie-veka-4-klass':['table','cards','quiz','match'],
 'esli-hochesh-byt-zdorov-2-klass':['table','cards','quiz','match'],
 'beregis-avtomobilya-2-klass':['table','cards','quiz','match'],
 'dorozhnye-znaki-3-klass':['table','cards','quiz','match'],
 'domashnie-opasnosti-2-klass':['table','cards','quiz','match'],
 'rezhim-dnya-dlya-detey':['table','bw','cards','match','quiz'],
 'pozhar-2-klass':['table','cards','quiz','match'],
 'poleznye-iskopaemye-3-klass':['table','cards','quiz','match'],
 'chtoby-put-byl-schastlivym-3-klass':['table','cards','quiz','match'],
 'opasnye-mesta-3-klass':['table','cards','quiz','match'],
 'ekologicheskaya-bezopasnost-3-klass':['table','cards','quiz','match'],
 'priroda-i-nasha-bezopasnost-3-klass':['table','cards','quiz','match'],
 'na-vode-i-v-lesu-2-klass':['table','cards','quiz','match'],
 'drevnyaya-rus-4-klass':['table','cards','quiz','match'],
 'opasnye-neznakomcy-2-klass':['table','cards','quiz','match'],
 'rastenievodstvo-3-klass':['table','cards','quiz','match'],
 'zhivotnovodstvo-3-klass':['table','cards','quiz','match'],
 'kakaya-byvaet-promyshlennost-3-klass':['table','cards','quiz','match'],
 'chto-takoe-dengi-3-klass':['table','cards','quiz','match'],
 'semeynyy-byudzhet-3-klass':['table','cards','quiz','match'],
 'novoe-vremya-4-klass':['table','cards','quiz','match'],
 'dyhanie-i-krovoobrashchenie-3-klass':['table','cards','quiz','match'],
 'umey-preduprezhdat-bolezni-3-klass':['table','cards','quiz','match'],
 'zdorovyy-obraz-zhizni-3-klass':['table','cards','quiz','match'],
 'dikie-i-domashnie-zhivotnye':['table','bw','cards','match','quiz'],
 'gruppy-zhivotnyh':['table','bw','cards','match','quiz'],
 'strana-gorodov-4-klass':['table','cards','quiz','match'],
 'nasekomye':['table','bw','cards','match','quiz'],
 'dikorastushchie-i-kulturnye-rasteniya':['table','bw','cards','match','quiz'],
 'pervocvety':['table','bw','cards','match','quiz'],
 'dvenadcat-mesyacev':['table','bw','cards','match','quiz'],
 'den-kosmonavtiki':['table','bw','cards','match','quiz'],
 'kulikovskaya-bitva-4-klass':['table','cards','quiz','match'],
 'dlya-chego-nuzhna-ekonomika-3-klass':['table','cards','quiz','match'],
 'noveyshee-vremya-4-klass':['table','cards','quiz','match'],
 'petr-velikiy-4-klass':['table','cards','quiz','match'],
 'lomonosov-4-klass':['table','cards','quiz','match'],
 'formy-zemnoy-poverhnosti-2-klass':['table','cards','quiz','match'],
 'vodnye-bogatstva-2-klass':['table','cards','quiz','match'],
 'orientirovanie-na-mestnosti-2-klass':['table','cards','quiz','match'],
 'moskovskiy-kreml-2-klass':['table','cards','quiz','match'],
 'emocii-dlya-detey':['table','bw','cards','match','quiz'],
 'nashi-blizhayshie-sosedi-3-klass':['table','cards','quiz','match'],
 'gorod-na-neve-2-klass':['table','cards','quiz','match'],
 'zhizn-drevnih-slavyan-4-klass':['table','cards','quiz','match'],
 'otechestvennaya-voyna-1812-goda-4-klass':['table','cards','quiz','match'],
 'ekaterina-velikaya-4-klass':['table','cards','quiz','match'],
 'rossiya-na-karte-2-klass':['table','cards','quiz','match'],
 'velikaya-otechestvennaya-voyna-4-klass':['table','cards','quiz','match'],
 'puteshestvie-po-materikam-2-klass':['table','cards','quiz','match'],
 'goroda-geroi':['table','cards','quiz','match'],
 'ekonomika-rodnogo-kraya':['table','bw','cards','match','quiz'],
 'goroda-rossii':['table','bw','cards','match','quiz'],
 'strany-mira-proekt':['table','bw','cards','match','quiz'],
 'materiki-i-okeany':['table','bw','cards','match','quiz'],
 'komnatnye-rasteniya':['table','bw','cards','match','quiz'],
 'simvoly-rossii':['table','bw','cards','match','quiz'],
 'zolotoe-kolco-rossii':['table','bw','cards','match','quiz'],
 'svoystva-vody':['table','bw','cards','observe','match','quiz'],
 'morskie-obitateli':['table','bw','cards','match','quiz'],
 'derevya-kustarniki-travy':['table','bw','cards','match','quiz'],
 'transport-dlya-detey':['table','bw','cards','match','quiz'],
 'pochemu-raduga-raznocvetnaya-1-klass':['table','cards','quiz','match'],
 'narody-rossii':['table','cards','quiz','match'],
 'vidy-sporta':['table','cards','quiz','match'],
 'muzykalnye-instrumenty':['table','cards','quiz','match'],
 'porody-sobak-dlya-detey':['table','cards','quiz','match'],
 'ovoshchi-i-frukty-dlya-detey':['table','cards','quiz','match'],
 'velikie-polkovodcy-rossii':['table','cards','quiz','match'],
 'cvety-nazvaniya-dlya-detey':['table','cards','quiz','match'],
 'prirodnye-yavleniya-dlya-detey':['table','cards','quiz','match'],
 'zhivotnye-afriki-dlya-detey':['table','cards','quiz','match'],
 'zapovedniki-rossii-4-klass':['table','cards','quiz','match']
};
// Раскраски на весь лист: [файл в scripts/risunki/mir, название, что на рисунке].
export const RASKRASKI={
 'dinozavry-dlya-detey':[['dino1','Трицератопс','трицератопс с детёнышем среди пальм и елей'],['dino2','Брахиозавр','брахиозавр достаёт листья с высокого дерева'],['dino3','Стегозавр','стегозавр с пластинами на спине и малыш'],['dino4','Тираннозавр','тираннозавр у вулкана'],['dino5','Плезиозавр','морской ящер, рыбы и аммониты'],['dino6','Птеранодон','летающий ящер над морем и гнездо на скале']],
 'pravila-bezopasnosti-dlya-detey':[['pdd1','Переходим дорогу','взрослый ведёт детей за руки по пешеходному переходу'],['pdd3','Зелёный сигнал светофора','медведица, медвежонок и зайчонок на переходе'],['pdd2','На велосипеде в шлеме','девочка едет по дорожке парка'],['pdd6','На автобусной остановке','звери ждут, пока автобус остановится'],['pdd5','Играем на площадке','мяч, качели и песочница за забором, подальше от дороги']],
};
const raskraska=(f,podpis)=>'<image href="data:image/png;base64,'+readFileSync('scripts/risunki/mir/'+f+'.png').toString('base64')+'" x="5" y="10" width="200" height="266.7"/>'+text(podpis,10,289.6,4.4,'l b');
const descriptions={list:'названия, возраст, время и материалы',table:'справка и примеры',bw:'чёрно-белая справка',cards:'карточки с подробным описанием',scheme:'схема, задания, ответы',skeleton:'кости и схема с ответами',cut:'вырежьте и разложите детали',compare:'длины на общей шкале',match:'названия и рисунки, ответы',quiz:'12 заданий с ответами',task:'строки для записей',observe:'дневник наблюдений',projects:'план исследования',month:'возрастные группы по месяцам',poster:'шесть правил на каждом плакате',phones:'пять номеров экстренных служб',emergency:'три действия по каждой ситуации',parent:'место для обсуждения',form:'бланк для заполнения'};
export async function nabor(id){const d=await zagruzit(id);let sc={};if(['stroenie-cheloveka','griby-siedobnye-i-yadovitye'].includes(id))sc=await import('../../site/js/engine/mir-temy/'+id+'-schemes.js');
 const all=[...d.items.flatMap(w=>[w.img,...(w.ruleImages||[])]),...(d.gallery||[]).map(w=>w.img),...(d.illustrations||[]).map(w=>w.img),...(id==='stroenie-cheloveka'?['telo-shema.webp']:[])].filter(Boolean),resolve=await kartJPEG(id,all),wrap=p=>sheet(P,svgMirParts(p,resolve)),types=TYPES[id];
 const LISTY=types.map(t=>({id:id+'-'+t,r:'listy',n:PAGES[id]+': '+(id==='opyty-dlya-detey'&&t==='observe'?'Мой опыт':id==='harakteristika-na-rebenka'&&t==='parent'?'Проверьте характеристику':names[t]),t:id==='opyty-dlya-detey'&&t==='observe'?'Мой опыт':id==='harakteristika-na-rebenka'&&t==='parent'?'Проверьте характеристику':names[t],alt:id==='harakteristika-na-rebenka'&&t==='parent'?'десять пунктов перед сдачей':descriptions[t],listy:()=>listyMir(d,t,sc).map(wrap)}));
 for(const [f,n,alt] of RASKRASKI[id]||[])LISTY.push({id:id+'-raskraska-'+f,r:'raskraski',n:'Раскраска: '+n.toLowerCase(),alt,t:n,listy:()=>[sheet(P,raskraska(f,n))]});
 LISTY.unshift(...urokListy(id,PAGES[id]));
 const first=d.items.find(w=>w.img)||(d.gallery||[]).find(w=>w.img);return {LISTY,svgGlavnaya:()=>stol(naStole(110,195,170,-8,LISTY[1].listy()[0])+naStole(420,199,170,8,LISTY[2].listy()[0])+naStole(270,178,225,0,LISTY[0].listy()[0])+karandash(27,336,-14,'#c2185b')),svgKarty:()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+(first?'<image href="'+resolve(first.img)+'" x="25" y="13" width="70" height="70"/>':'')+vpisat(PAGES[id],60,100,8.6,96)+'</svg>'};
}
