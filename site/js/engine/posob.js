import {DATA,SOURCES,REFUSALS} from './posob-data.js';
export {DATA,SOURCES,REFUSALS};
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
export const money=n=>new Intl.NumberFormat('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n).replace(/[\u202f ]/g,'\u00a0')+' руб.';
// ed – за что или за какой срок: « в месяц», « на каждого ребёнка».
export const indexed=(n,ed='')=>'До 31 января – '+money(n)+ed+(DATA.index===null?', с 1 февраля сумму повысят, процент ещё не утверждён':', с 1 февраля – '+money(round(n*DATA.index))+ed);
export const indexedLow=(n,ed='')=>indexed(n,ed).replace('До','до');
// Несколько сумм в одной строке: [[за что, сумма], …].
export const several=a=>DATA.index===null?a.map(([t,n])=>t+' – '+money(n)).join('; ')+' С 1 февраля суммы повысят, процент ещё не утверждён':a.map(([t,n])=>t+' – до 31 января '+money(n)+', с 1 февраля '+money(round(n*DATA.index))).join('; ');
// Единое пособие в рублях по прожиточному минимуму региона.
export const shares=pm=>DATA.unifiedShares.map(s=>round(pm*s/100));
// Нужный заработок за 12 месяцев, если уважительная причина длилась n месяцев.
export const needIncome=(n=0)=>{if(!Number.isInteger(n)||n<0||n>12)throw Error('Проверьте число месяцев.');return n>=10?0:round(DATA.mrot*DATA.unifiedMinimum/12*(12-n));};
export const limits=()=>{const min=round(DATA.mrot*24/DATA.daysBase),max=round((DATA.base2025+DATA.base2026)/DATA.daysBase);return {min,max,maternity:DATA.maternityDays.map(days=>({days,min:round(min*days),max:round(max*days)})),careMin:round(DATA.mrot*DATA.careShare),careMax:round(max*DATA.monthDays*DATA.careShare)}};
export function date(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Укажите дату целиком.');const [y,m,d]=s.split('-').map(Number);const a=new Date(Date.UTC(y,m-1,d));if(y<1900||y>2100||a.getUTCFullYear()!==y||a.getUTCMonth()!==m-1||a.getUTCDate()!==d)throw Error('Проверьте дату.');return a;}
const iso=d=>d.toISOString().slice(0,10);
export function addMonths(s,n){const d=date(s);if(!Number.isInteger(n))throw Error('Проверьте число месяцев.');const a=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1));const last=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+1,0)).getUTCDate();a.setUTCDate(Math.min(last,d.getUTCDate()));return iso(a);}
export function addDays(s,n){const d=date(s);d.setUTCDate(d.getUTCDate()+n);return iso(d);}
export const showDate=s=>s.split('-').reverse().join('.');
export function ageMonths(b,asof){date(b);date(asof);if(b>asof)throw Error('Дата рождения позже даты подбора.');const [y,m]=asof.split('-').map(Number),[by,bm]=b.split('-').map(Number);let n=(y-by)*12+m-bm;if(addMonths(b,n)>asof)n--;return n;}
export function number(s,{optional=false,integer=false,max=1e12}={}){if(s===null||s===undefined||String(s).trim()===''){if(optional)return null;throw Error('Заполните числовое поле.');}const t=String(s).trim().replace(/(?:руб\.?|₽)$/i,'').replace(/\s/g,'').replace(',','.');if(!/^\d+(?:\.\d{1,2})?$/.test(t))throw Error('Введите сумму цифрами, например 648000 или 648 000,50.');const n=Number(t);if(!Number.isFinite(n)||n>max||(integer&&!Number.isInteger(n)))throw Error('Проверьте величину числа.');return n;}
export const eligibleAge=(c,months)=>c.age<months;
const work=s=>['work','gph','ipinsured','studentwork'].includes(s);
const employee=s=>['work','studentwork'].includes(s);
const students=s=>['student','studentwork'].includes(s);
const statuses=['work','gph','ipinsured','ip','self','student','studentwork','liquidated','none','unknown'];
const sf='СФР', app='Госуслуги, СФР или МФЦ', tax='Работодатель или ФНС', doc='Паспорт, сведения о рождении, реквизиты счёта; дополнительные документы по запросу.';
export function cards(){
 const l=limits(),m=l.maternity[0];
 const card=(id,title,sum,who,where,deadline,docs,auto,info,source)=>({id,title,sum,who,where,deadline,docs,auto,info,source:SOURCES[source],sourceKey:source});
 return [
 card('birth','Пособие при рождении',indexed(DATA.birth,' на каждого ребёнка'),sf,'Работающему – СФР через данные ЗАГС и работодателя; неработающему – '+app,'Не позднее 6 месяцев со дня рождения.',doc,'При наличии сведений работающему – без заявления; если оба не работают, нужно заявление.','Одному из родителей, независимо от дохода, если пособие ещё не выплачено на этого ребёнка. Районный коэффициент может увеличить сумму.','birth'),
 card('adoption','Пособие при передаче ребёнка в семью',indexed(DATA.adoption)+'. В особых случаях усыновления: '+indexedLow(DATA.adoptionSpecial),sf,app,'6 месяцев с вступления решения суда в силу, решения об опеке или договора о приёмной семье.','Решение суда или документ об опеке/приёмной семье, реквизиты.','Заявление нужно.','Повышенная сумма при усыновлении ребёнка с инвалидностью, старше 7 лет или братьев и сестёр.','adoption'),
 card('maternity','Пособие по беременности и родам','За 140 дней в 2027 году от '+money(m.min)+' до '+money(m.max),sf,'Работодатель; при ГПХ или добровольном страховании – СФР.','Не позднее 6 месяцев после окончания отпуска.','Электронный больничный, заявление на отпуск; при усыновлении – решение суда.','Отпуск оформляется по заявлению; сведения передаёт работодатель.','100% среднего заработка. Диапазон для полной занятости, обычного стажа, без районного коэффициента. При стаже менее 6 месяцев действует месячный предел МРОТ.','maternity'),
 card('student','Декретные студентке или после ликвидации','100% регионального ПМ трудоспособного за месяц. Ориентир за весь отпуск = ПМ : 30 · число дней',sf,app,'6 месяцев после окончания отпуска.','Справка о периоде нетрудоспособности, очной учёбе либо сведения об увольнении и признании безработной.','Заявление нужно.','Очная форма обучения (платная или бюджетная); также увольнение из-за ликвидации при признании безработной в течение 12 месяцев.','student'),
 card('careWork','По уходу до полутора лет: застрахованным','40% среднего заработка; максимум при начале отпуска в 2027 году '+money(l.careMax)+' в месяц',sf,'Работодатель; при ГПХ или добровольном страховании – СФР.','Оформите отпуск сразу; общий срок обращения – 6 месяцев после исполнения 1,5 года.','Заявление на отпуск и пособие, сведения о ребёнке.','Заявление нужно.','Минимум для расчёта из МРОТ при полной занятости '+money(l.careMin)+'; действует также индексируемый общий минимум. После оформления отпуска можно выйти на работу: пособие сохранится.','care'),
 card('careNon','По уходу до полутора лет: неработающим',indexed(DATA.careFixed,' в месяц')+'. Для отдельных уволенных – расчёт из заработка',sf,app,'6 месяцев со дня достижения 1,5 года.',doc,'Заявление нужно.','Проверяют нуждаемость; для очных студентов и отдельных уволенных есть исключения. Нельзя одновременно получать пособие по безработице. Неработающие выбирают уход или единое пособие на того же ребёнка.','careNon'),
 card('unified','Единое пособие на детей','50%, 75% или 100% регионального ПМ на ребёнка',sf,app,'До 17-летия; в первые 6 месяцев с рождения можно обратиться за выплатой с месяца рождения.','Заявление, сведения о семье и доходах; документы, которых нет в реестрах.','Заявление и продление нужны, кроме специальных беззаявительных случаев.','Доход на человека не выше ПМ на душу населения в регионе. Проверяют имущество, гражданство, проживание и заработок взрослых за 12 месяцев. С 1 апреля 2027 года смотрят и поступления на счета семьи.','unified'),
 card('pregnant','Единое пособие беременной','50%, 75% или 100% регионального ПМ трудоспособного населения',sf,app,'Заявление – после 12 недель; встать на учёт нужно в первые 12 недель. Платят с месяца постановки на учёт, но не раньше 6 недель беременности.','Сведения о постановке на учёт и посещениях врача, документы по запросу.','Заявление нужно.','Проверяют нуждаемость, доходы, имущество и соблюдение сроков наблюдения.','pregnant'),
 card('capital','Материнский капитал',several([['На первого с 2020 года или второго 2007–2019 годов',DATA.capitalFirst],['на второго с 2020 года, если раньше права не было',DATA.capitalFull],['доплата за второго, если на первого уже получали',DATA.capitalExtra]]),sf,app,'Срок получения сертификата не ограничен.','При необходимости свидетельства о рождении, решение об усыновлении, подтверждение гражданства.','При рождении обычно сертификат оформляют без заявления.','Родитель и ребёнок должны быть гражданами России; есть исключения. Это целевые средства, а не наличные.','capital'),
 card('capitalMonthly','Выплата из маткапитала до трёх лет','Региональный ПМ на ребёнка в месяц',sf,app,'До трёхлетия; обращение в первые 6 месяцев позволяет получить выплату с месяца рождения.','Сертификат, сведения о доходах и реквизиты, по запросу документы.','Заявление нужно.','Доход на человека не выше двух региональных ПМ на душу населения; нужен остаток средств. Имущество не проверяют. Можно на каждого ребёнка до 3 лет.','capitalMonthly'),
 card('family','Ежегодная семейная выплата','Разница между расчётным НДФЛ и налогом со ставкой 6%',sf,app,'С 1 июня по 30 сентября 2027 года за 2026 год.','Сведения о детях, учёбе, доходах; документы по запросу.','Каждый родитель обращается отдельно.','Двое и более детей до 18 лет (до 23 при очном обучении), НДФЛ за 2026 год, доход не выше 1,5 регионального ПМ 2026 года, нет долга по алиментам, имущество в норме.','family'),
 card('deduction','Стандартный вычет на детей',DATA.deduction.map(x=>new Intl.NumberFormat('ru-RU').format(x)).join(', ')+' руб. в месяц на первого, второго, третьего и следующих соответственно',tax,'Работодатель; после года – ФНС.','В течение года; за прошлые годы в пределах срока возврата налога.','Сведения о детях, при необходимости справка об очном обучении, инвалидности, документы о праве на двойной вычет.','Работодатель применяет при наличии необходимых сведений.','Уменьшает налоговую базу, не сама выплата. До месяца превышения доходом с начала года '+money(DATA.deductionLimit)+'. Дополнительный вычет при инвалидности '+money(DATA.deductionDisabled)+' на ребёнка до 18 лет или очника до 24 лет с инвалидностью I или II группы.','deduction'),
 card('disability','Выплата ухаживающему за ребёнком с инвалидностью',indexed(DATA.disabilityCare,' в месяц'),sf,app,'После возникновения права; обращаться без задержки.','Сведения об инвалидности, уходе и занятости; согласие при необходимости.','Заявление нужно.','За ребёнком до 18 лет или инвалидом с детства I группы. Родитель может работать неполное время; другое трудоспособное лицо не работает, подтверждает уход не менее 14 часов в неделю. Не получает пенсию или пособие по безработице.','disability'),
 card('conscriptPregnancy','Пособие беременной жене призывника',indexed(DATA.conscriptPregnancy),sf,app,'Не позднее 6 месяцев после окончания службы по призыву.','Справка о сроке службы, сведения о браке и беременности.','Заявление нужно.','При сроке беременности не менее 180 дней и службе мужа по призыву; также отдельные случаи обучения на первом курсе военной образовательной организации.','conscriptPregnancy'),
 card('conscriptChild','Пособие на ребёнка призывника',indexed(DATA.conscriptChild,' в месяц'),sf,app,'Не позднее 6 месяцев после окончания службы по призыву.','Справка о сроке службы, сведения о ребёнке.','Заявление нужно.','До 3 лет, но не дольше периода службы отца по призыву.','conscriptChild'),
 card('childPension','Социальная пенсия ребёнку с инвалидностью','До 31 марта 2027 года – '+money(DATA.disabilityPension)+' в месяц, с 1 апреля сумму повысят, процент ещё не утверждён',sf,app,'После установления инвалидности.','Сведения МСЭ, при необходимости реквизиты и документы представителя.','Назначается без заявления при наличии сведений.','Районный коэффициент и социальная доплата могут изменить итог.','disabilityPension'),
 card('childEdv','ЕДВ ребёнку с инвалидностью',indexed(DATA.disabilityEDV,' в месяц')+'. В сумму входит стоимость НСУ',sf,app,'После установления инвалидности; форму НСУ можно изменить до 1 октября на следующий год.','Сведения МСЭ, при необходимости документы представителя.','Назначается без заявления при наличии сведений.','Сумма деньгами зависит от выбранной формы получения набора социальных услуг.','disabilityEDV'),
 card('survivor','Пенсия по потере кормильца','Зависит от вида пенсии и пенсионных прав умершего',sf,app,'Проверьте назначение после смерти кормильца; для обращения за страховой пенсией срок 12 месяцев влияет на выплату за прошлый период.','Сведения о смерти, родстве, учёбе, документы по запросу.','Детям младше 18 лет обычно без заявления.','Учащимся очно может выплачиваться до 23 лет. Если у умершего нет страхового стажа, проверьте социальную пенсию.','survivor'),
 card('capitalRest','Выплата небольшого остатка маткапитала','Остаток не более '+money(DATA.capitalRestLimit),sf,app,'После возникновения остатка.','Сведения о сертификате, реквизиты.','СФР уведомляет; нужно заявление.','Можно получить остаток, а не дополнительную выплату.','capitalRest')
 ];
}
export function family(input={}){
 const asof=input.asof??'2027-01-01';date(asof);if(asof<'2027-01-01'||asof>'2027-12-31')throw Error('Выберите дату в 2027 году.');
 const a=number(input.parents,{integer:true,max:2});if(a<1)throw Error('Выберите число родителей.');
 const raw=input.children;if(!Array.isArray(raw)||raw.length>15)throw Error('Укажите детей (до 15).');
 const ch=raw.map(c=>({...c,age:ageMonths(c.birth,asof)})).sort((x,y)=>x.birth.localeCompare(y.birth));
 const mom=input.mom||'unknown',other=a===2?(input.other||'unknown'):'none';if(!statuses.includes(mom)||!statuses.includes(other))throw Error('Выберите занятость.');
 const pregnant=input.pregnant===true;if(pregnant&&input.maternal===false)throw Error('Если ждёте ребёнка, укажите мать первым родителем.');const weeks=pregnant?number(input.weeks,{integer:true,max:42}):0;if(pregnant&&weeks<1)throw Error('Укажите срок беременности от 1 до 42 недель.');
 const cap=input.cap||'unknown';if(!['unknown','none','first','firstspent','full','spent'].includes(cap))throw Error('Уточните маткапитал.');
 const annual=number(input.annual,{optional:true}), manualMembers=number(input.members,{optional:true,integer:true,max:50}), pmPrevious=number(input.pmPrevious,{optional:true,max:1000000});
 if(manualMembers===0||pmPrevious===0)throw Error('Число членов семьи и прожиточный минимум должны быть больше нуля.');
 const members=manualMembers??a+ch.length, avg=annual===null?null:annual/(12*members);
 const familyComparison=avg!==null&&pmPrevious!==null?{threshold:round(pmPrevious*DATA.familyThreshold),within:avg<=pmPrevious*DATA.familyThreshold}:null;
 const under=n=>ch.filter(c=>eligibleAge(c,n)), newborn=ch.filter(c=>asof<=addMonths(c.birth,6)), infants=under(18), young=under(36), un=under(204);
 const taxKids=ch.filter(c=>c.age<216||(c.age<276&&c.student)), deductionKids=ch.filter(c=>Number(c.birth.slice(0,4))+18>=2027||(Number(c.birth.slice(0,4))+24>=2027&&c.student));
 const list=[], catalog=Object.fromEntries(cards().map(c=>[c.id,c]));
 function put(id,note){list.push({...catalog[id],note});}
 if(pregnant){put('pregnant',weeks<12?'Пока рано подавать заявление. Встаньте на учёт до 12 недель.':'Проверьте, что встали на учёт до 12 недель.');
 if(work(mom))put('maternity',weeks<30?'Срок отпуска уточните по больничному; при многоплодной беременности он начинается раньше.':'Проверьте оформление отпуска и страхование.');
 if(students(mom)||mom==='liquidated')put('student','Уточните документы и начало отпуска.');
 if(mom==='ip'||mom==='self'||mom==='gph'||mom==='unknown')put('maternity','Только если есть право по обязательному страхованию материнства; одних налогов или статуса ИП недостаточно.');
 }
 if(newborn.length||pregnant){const count=newborn.length;put('birth',(count?'Детей в пределах шестимесячного срока: '+count+'. ':'После рождения проверьте эту выплату. ')+(employee(mom)||employee(other)?'Проверьте назначение без заявления.':'Если нет застрахованного работающего родителя, подайте заявление.'));}
 if(input.adoptDate){date(input.adoptDate);if(input.adoptDate>asof)throw Error('Дата передачи ребёнка позже даты подбора.');if(asof<=addMonths(input.adoptDate,6))put('adoption','Дата передачи в семью: '+showDate(input.adoptDate)+'. Срок для заявления '+showDate(addMonths(input.adoptDate,6))+'.');}
 if(!pregnant&&input.maternal!==false&&infants.length&&(work(mom)||mom==='unknown'))put('maternity','Если отпуск был оформлен или есть право при усыновлении до трёх месяцев, проверьте срок после окончания отпуска.');
 if(!pregnant&&input.maternal!==false&&infants.length&&(students(mom)||mom==='liquidated'))put('student','Если декретный отпуск уже был, проверьте шестимесячный срок после его окончания.');
 const pendingCare=ch.filter(c=>c.age>=18&&asof<=addMonths(addMonths(c.birth,18),6));
 if(infants.length||pregnant||pendingCare.length){
 const note=(infants.length?'Детей младше 1,5 года: '+infants.length+'. ':pregnant?'После рождения ребёнка. ':'')+(pendingCare.length?'Для ребёнка старше 1,5 года ещё может идти срок обращения за прошлый период; проверьте, было ли право. ':'');
 if(work(mom)||work(other))put('careWork',note+'Получатель должен быть застрахован и оформить уход. Для нескольких детей суммы складываются в пределах закона.');
 if(!work(mom)||!work(other)&&a===2)put('careNon',note+'Если уход оформляет неработающий родитель, проверьте условия и выбор между выплатами.');
 }
 if(un.length)put('unified','Детей младше 17 лет: '+un.length+'. Проверка права – в отдельном калькуляторе.');
 const second=ch[1],firstCapital=cap==='first'||cap==='firstspent',possible=ch.some((c,i)=>i===0?c.birth>='2020-01-01':c.birth>='2007-01-01')||pregnant||input.adoptDate;
 if(possible&&cap!=='full'&&cap!=='spent'){
 const extra=firstCapital&&(pregnant||second||input.adoptDate);
 if(!firstCapital||extra)put('capital',extra?'Проверьте право на доплату за второго; она не начисляется за каждого следующего.':'Проверьте год рождения или усыновления, гражданство и момент возникновения права; размер зависит от очередности.');
 }
 if((young.length||pregnant)&&cap!=='spent'&&(cap!=='firstspent'||pregnant||second||input.adoptDate))put('capitalMonthly','Детей младше 3 лет: '+young.length+'. Проверьте сертификат, остаток средств и доходы.');
 if(['first','full'].includes(cap)||(cap==='unknown'&&possible))put('capitalRest','Если на сертификате осталась небольшая сумма, запросите выписку.');
 if(taxKids.length>=2)put('family','Детей подходящего возраста: '+taxKids.length+'. Уточните НДФЛ за 2026 год отдельно по каждому родителю, даже если он сейчас не работает.'+(familyComparison&&!familyComparison.within?' По введённым данным условие дохода не выполняется. Проверьте состав семьи и суммы.':''));
 if(deductionKids.length)put('deduction','Если есть доход, облагаемый НДФЛ по основной налоговой базе, проверьте вычет у работодателя. Очерёдность считают с учётом старших детей.');
 if(ch.some(c=>c.age<216&&c.disabled)||input.disabledAdult){put('disability','Уточните занятость того, кто фактически ухаживает.');if(ch.some(c=>c.age<216&&c.disabled)){put('childPension','Проверьте назначение по сведениям МСЭ.');put('childEdv','Уточните форму набора социальных услуг.');}}
 if(input.conscript){if(pregnant)put('conscriptPregnancy',weeks<26?'Проверьте срок 180 дней, когда он наступит.':'Уточните точный срок в днях и период службы.');if(young.length||pregnant)put('conscriptChild','Проверьте период службы и возраст ребёнка.');}
 if(input.survivor&&taxKids.length)put('survivor','Проверьте статус ребёнка и документы о смерти кормильца.');
 return {list,avg,members,familyComparison,ages:ch.map(c=>c.age),multi:taxKids.length>=3,waitIndex:asof>='2027-02-01'&&DATA.index===null,warning:'Это ориентировочный список, а не решение о назначении. Право и сумму определяет СФР (по вычету – работодатель или ФНС) по документам.'};
}
export function calendar({birth,kind='actual',asof='2027-01-01',end=''}){
 date(birth);date(asof);if(kind==='actual'&&birth>asof)throw Error('Для будущей даты выберите ожидаемые роды.');
 if(end){date(end);if(end<birth)throw Error('Дата окончания декретного отпуска раньше рождения.');}
 const six=addMonths(birth,6),half=addMonths(birth,18),three=addMonths(birth,36),seventeen=addMonths(birth,204),afterCare=addMonths(half,6);
 const rows=[
 [kind==='expected'?addDays(birth,-196):birth,kind==='expected'?'Ориентир 12 недель: подать на единое пособие беременной, если вовремя встали на учёт.':'Рождение: проверить сведения ЗАГС и сертификат.'],
 ...(kind==='expected'?[[addDays(birth,-70),'Ориентир 30 недель: оформить отпуск по беременности и родам по больничному.'],[birth,'Предполагаемые роды. После рождения уточните все даты.']]:[]),
 [birth,'Проверить пособие при рождении, оформить уход и единое пособие, проверить выплату из маткапитала.'],
 [six,'Шесть месяцев со дня рождения: срок пособия при рождении и получения единого пособия с рождения. Для выплаты из маткапитала не откладывайте обращение позже этой даты.'],
 [addMonths(birth,12),'Проверьте дату окончания годового назначения единого пособия и выплаты из маткапитала; продление зависит от даты назначения.'],
 [half,'Ребёнку 1,5 года: возрастной предел пособия по уходу.'],
 [afterCare,'Общий крайний срок обращения за пособием по уходу, если право было оформлено.'],
 [three,'Ребёнку 3 года: возрастной предел ежемесячной выплаты из маткапитала.'],
 [seventeen,'Ребёнку 17 лет: возрастной предел единого пособия.'],
 [DATA.familyStart,'Начало приёма заявлений на семейную выплату за 2026 год, если детей двое или больше.'],
 [DATA.familyEnd,'Последний день подачи заявления на семейную выплату за 2026 год, если детей двое или больше.']
 ];if(end)rows.push([addMonths(end,6),'Крайний общий срок заявления на декретные.']);
 return rows.sort((a,b)=>a[0].localeCompare(b[0])).map(([when,what])=>({when,what,past:when<asof,today:when===asof}));
}
export function refusal(id){const r=REFUSALS.find(x=>x[0]===id);if(!r)throw Error('Выберите причину из уведомления.');return {title:r[1],meaning:r[2],next:r[3],source:SOURCES[r[4]]};}
export const CHECKS=[
 ['У неработающих родителей родились близнецы. На сколько детей можно оформить пособие при рождении?',['На обоих','Только на первого','Только на второго'],0,'Пособие назначают на каждого родившегося ребёнка.'],
 ['Родитель оформил отпуск по уходу и досрочно вышел на работу. Что происходит с назначенным пособием до 1,5 года?',['Прекращается сразу','Сохраняется до возрастного предела','Превращается в маткапитал'],1,'После оформления отпуска право сохраняется при выходе на работу до достижения ребёнком полутора лет.'],
 ['Когда подают заявление на ежегодную семейную выплату за 2026 год?',['С января по март 2027 года','В любой день 2026 года','С июня по сентябрь 2027 года'],2,'Заявления принимаются с 1 июня по 30 сентября включительно следующего года.'],
 ['Есть сертификат на маткапитал. Из какого источника идёт ежемесячная выплата до трёх лет?',['Из средств сертификата','Из налогового вычета','Из зарплаты родителя'],0,'Каждая выплата уменьшает остаток материнского капитала.'],
 ['Какой прожиточный минимум нужен для проверки ежегодной семейной выплаты за 2026 год?',['На ребёнка в 2027 году','На душу населения в регионе за 2026 год','На трудоспособного взрослого в 2027 году'],1,'Применяется региональный прожиточный минимум на душу населения предыдущего года.'],
 ['Ребёнок родился в январе. Когда лучше проверить право на пособие при рождении?',['После третьего дня рождения','После 17-летия','Сразу после рождения'],2,'Срок обращения составляет шесть месяцев со дня рождения.']
];
