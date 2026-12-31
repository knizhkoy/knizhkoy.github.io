import {RULES,LIMIT} from './epos-dannye.js';
export const money=s=>{const v=String(s).trim().replace(/[\s\u00a0]/g,'').replace(',','.');if(!/^\d{1,13}(?:\.\d{1,2})?$/.test(v))throw Error('Введите неотрицательную сумму в рублях, не более двух знаков после запятой.');const [a,b='']=v.split('.');return BigInt(a)*100n+BigInt(b.padEnd(2,'0'));};
export const rub=n=>{const a=n/100n,b=n%100n;return String(a).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(b?','+String(b).padStart(2,'0'):'');};
const int=(x,min,max)=>{if(!/^\d+$/.test(String(x))||Number(x)<min||Number(x)>max)throw Error('Проверьте количество людей или месяцев.');return Number(x);};
export const period=(year,month)=>{year=int(year,2026,2027);month=int(month,1,12);const k=year*12+month-1;const label=x=>['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][x%12]+' '+Math.floor(x/12);return {start:label(k-13),end:label(k-2),indices:Array.from({length:12},(_,i)=>k-13+i)};};
export const propertyQuestions=[
 'Нет ли нескольких квартир с общей учитываемой площадью больше 24 м² на человека?',
 'Нет ли нескольких домов с общей учитываемой площадью больше 40 м² на человека?',
 'Не превышает ли учитываемая земля 0,25 га для городских или 1 га для сельских жителей?',
 'Нет ли более одного учитываемого автомобиля (двух, если семья имеет соответствующую льготу)?',
 'Нет ли машины не старше 5 лет мощностью свыше 250 л. с., если в семье менее четырёх детей?',
 'Нет ли превышения нормы другого имущества (дачи, нежилого помещения, гаражей, мототранспорта, техники, водного транспорта)?',
 'Не превышает ли учитываемый доход от процентов по вкладам региональный прожиточный минимум на человека?'
];
export function property(answers){if(!Array.isArray(answers)||answers.length!==propertyQuestions.length||answers.some(x=>!['yes','no','unknown'].includes(x)))throw Error('Ответьте на вопросы об имуществе.');return {fail:answers.map((x,i)=>x==='no'?i:-1).filter(i=>i>=0),unknown:answers.includes('unknown')};}
export function calc(o){
 const year=int(o.year,2026,2027),month=int(o.month,1,12),adults=int(o.adults,1,20),kids=int(o.kids,0,30),students=int(o.students,0,30),recipients=o.kind==='pregnant'?1:int(o.recipients,1,kids);
 if(!['child','pregnant'].includes(o.kind))throw Error('Выберите получателя.');
 const members=BigInt(adults+kids+students),den=12n*members,pm=money(o.pm),base=money(o.kind==='pregnant'?o.workPm:o.childPm);
 if(pm<=0n||base<=0n)throw Error('Укажите действующие прожиточные минимумы.');
 const total=o.incomes.reduce((s,v)=>s+money(v),0n);
 const limit=pm*den, reasons=[],unknown=[];
 if(o.personal.length!==adults+students)throw Error('Добавьте сведения по каждому взрослому и студенту.');
 const minYear=BigInt(RULES[year].mrot*RULES[year].multiple)*100n;
 const req=o.personal.map((a,i)=>{const income=money(a.income),exc=int(a.months,0,12);const minimum=exc>=LIMIT.excused?0n:(minYear*BigInt(12-exc)+11n)/12n;if(income<minimum)reasons.push('У члена семьи № '+(i+1)+' недостаточно личного дохода.');return minimum;});
 const ps=property(o.property);if(ps.fail.length)reasons.push('Есть превышение имущественной нормы.');if(ps.unknown)unknown.push('Нужно проверить имущество.');
 if(o.citizenship!=='yes') (o.citizenship==='no'?reasons:unknown).push('Проверьте гражданство и проживание.');
 if(o.kind==='pregnant'&&o.pregnancy!=='yes')(o.pregnancy==='no'?reasons:unknown).push('Не подтверждены сроки постановки на учёт и обращения.');
 if(year===2027&&month>=4&&o.residence!=='yes')(o.residence==='no'?reasons:unknown).push('С 1 апреля 2027 года проверьте условие проживания в статусе гражданина.');
 if(o.special==='yes')unknown.push('Особые правила назначения требуют проверки в СФР.');
 const extraOK=o.kind==='child'&&o.multiple==='yes'&&kids+students>=3&&total*100n<=limit*110n;
 if(total>limit&&!extraOK)reasons.push('Доход семьи выше прожиточного минимума.');
 if(total>limit&&extraOK&&o.extra!=='yes')unknown.push('Право на исключение для многодетных надо подтвердить.');
 const pay=p=>(base*BigInt(p)+50n)/100n;
 const tier=total>limit?50:total+pay(50)*12n*BigInt(recipients)>limit?50:total+pay(75)*12n*BigInt(recipients)>limit?75:100;
 const level=reasons.length?0:tier;
 return {period:period(year,month),members,total,average:(total+den/2n)/den,averageExact:total%den===0n,pm,base,minYear,req,tier:level,possibleTier:tier,per:level?pay(level):0n,monthly:level?pay(level)*BigInt(recipients):0n,reasons,unknown,eligible:!reasons.length&&!unknown.length};
}
export const EXAMPLE={year:2026,month:1,kind:'child',adults:2,kids:2,students:0,recipients:2,pm:'18560',workPm:'20230',childPm:'18003',incomes:['600000','0','0','0','0','0','0'],personal:[{income:'300000',months:0},{income:'300000',months:0}],property:Array(7).fill('yes'),citizenship:'yes',pregnancy:'yes',residence:'yes',special:'no',multiple:'no',extra:'no'};
