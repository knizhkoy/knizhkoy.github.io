export const CHECKED='31.12.2026';
const reg=(num,regno,pub,scan,text)=>({num,regno,issued:'17.11.2026',registered:'16.12.2026',published:'17.12.2026',url:'https://publication.pravo.gov.ru/document/'+pub,scan,text,checked:CHECKED,status:'утверждено'});
const pdf=(host,path,name)=>host+path+encodeURIComponent(name);
export const SOURCES={
 oge:reg('787/2014','89671','0001202612170021',pdf('https://www.ege32.ru','/upload/iblock/23e/f0pvginit4wr61z8g3nf12jxk3flylqc/','Приказ № 787_2014 Расписание ОГЭ 2027.pdf'),'https://www.garant.ru/products/ipo/prime/doc/415394757/'),
 ege:reg('786/2013','89672','0001202612170019',pdf('https://ege32.ru','/upload/iblock/fec/rld2mz3k46bkl020p57mrpv3007wd09v/','Приказ № 786_2013 Расписание ЕГЭ 2027.pdf'),'https://www.garant.ru/products/ipo/prime/doc/415394717/'),
 gve:reg('788/2015','89673','0001202612170023',pdf('https://ege32.ru','/upload/iblock/358/c582yzvtcyf13o2mykzsmixrjiru9jc1/','Приказ № 788_2015 Расписание ГВЭ 2027.pdf'),'https://www.garant.ru/products/ipo/prime/doc/415394761/'),
 gia9:{num:'232/551',amend:'313/971 от 07.05.2026',url:'https://www.consultant.ru/document/cons_doc_LAW_447000/',result:'https://www.consultant.ru/document/cons_doc_LAW_447000/1c04871e3b9c8d2c93ed60d8c04fb859416d79e3/',checked:CHECKED},
 gia11:{num:'233/552',amend:'243/802 от 12.04.2024',url:'https://www.consultant.ru/document/cons_doc_LAW_447215/',result:'https://www.consultant.ru/document/cons_doc_LAW_447215/1cdd7df0a6b021958b6aba71904efda4bff74ede/',checked:CHECKED},
 interview:{url:'https://fipi.ru/itogovoye-sobesedovaniye/',doc:'https://doc.fipi.ru/itogovoye-sobesedovaniye/rekomendaczii-po-organizaczii-i-provedeniyu-itogovogo-sobesedovaniya-2027.pdf',checked:CHECKED,part:'п. 2; Порядок ГИА-9, п. 17, 24'},
 essay:{url:'https://doc.fipi.ru/itogovoe-sochinenie/mr_organizacia_it_sochineniya_2026-27.pdf',checked:CHECKED,part:'письмо 04-278 от 03.11.2026; приложение 5'},
};
export const STAGES={early:'Досрочный период',earlyReserve:'Резерв досрочного периода',main:'Основной период',reserve:'Резерв основного периода',retake:'Пересдача ЕГЭ по желанию',september:'Дополнительный период',septReserve:'Резерв дополнительного периода'};
export const TITLES={oge:'ОГЭ',ege:'ЕГЭ',gve9:'ГВЭ-9',gve11:'ГВЭ-11'};
export const NAMES={ru:'Русский язык',math:'Математика',base:'Математика (база)',prof:'Математика (профиль)',history:'История',lit:'Литература',chem:'Химия',social:'Обществознание',phys:'Физика',bio:'Биология',geo:'География',info:'Информатика',lang:'Иностранные языки',written:'Иностранные языки (письменно)',oral:'Иностранные языки (устно)'};
const optional=['history','lit','chem','social','phys','bio','geo','info','lang'];
const all9=['ru','math',...optional];
const ege1=['written','info','lit','ru','phys','chem'],ege2=['bio','geo','base','prof','oral','history','social'];
const fmt=(k,stage,part,rows)=>rows.map(([d,day,codes,label])=>({kind:k,stage,part,date:'2027-'+d,day,codes,label:label||codes.map(c=>NAMES[c]).join(', '),source:(SOURCES[k]||SOURCES.gve).scan,checked:CHECKED}));
const o=(stage,part,rows)=>fmt('oge',stage,part,rows),e=(stage,part,rows)=>fmt('ege',stage,part,rows),g=(stage,part,rows)=>fmt('gve9',stage,part,rows),h=(stage,part,rows)=>fmt('gve11',stage,part,rows);
const any=['все предметы, кроме русского языка и математики'];
const opt=(d,w)=>[d,w,optional,any[0]],all=(d,w)=>[d,w,all9,'все предметы'];
const early9=[['04-20','Вт',['math']],['04-23','Пт',['ru']],opt('04-26','Пн'),opt('04-29','Чт')];
const earlyR9=[['05-04','Вт',['math']],['05-07','Пт',['ru']],opt('05-11','Вт'),opt('05-12','Ср'),all('05-14','Пт')];
const reserve9=[['06-28','Пн',['math']],['07-01','Чт',['ru']],opt('07-02','Пт'),all('07-05','Пн')];
const sept9=[['09-02','Чт',['math']],['09-06','Пн',['ru']],opt('09-09','Чт'),opt('09-13','Пн')];
const septR9=[['09-20','Пн',['ru']],['09-21','Вт',['math']],opt('09-22','Ср'),opt('09-23','Чт'),all('09-24','Пт')];
const main9=[['06-02','Ср',['math']],['06-05','Сб',['lang','info']],opt('06-08','Вт'),['06-11','Пт',['ru']],opt('06-16','Ср'),opt('06-21','Пн')];
export const SCHEDULE=[
 ...o('early','1.3',early9),...o('earlyReserve','1.2',earlyR9),...o('main','1.1',main9),...o('reserve','1.2',reserve9),...o('september','1.4',sept9),...o('septReserve','1.2',septR9),
 ...e('early','1.3',[['03-19','Пт',['geo','lit']],['03-23','Вт',['ru']],['03-26','Пт',['base','prof']],['03-30','Вт',['bio','written','phys']],['04-02','Пт',['oral']],['04-06','Вт',['info','social']],['04-09','Пт',['history','chem']]]),
 ...e('earlyReserve','1.2',[['04-12','Пн',['ru']],['04-15','Чт',['base','prof']],['04-16','Пт',['bio','written','lit','social','phys']],['04-19','Пн',['geo','oral','info','history','chem']]]),
 ...e('main','1.1',[['06-01','Вт',['history','lit','chem']],['06-04','Пт',['ru']],['06-07','Пн',['base','prof']],['06-10','Чт',['social','phys']],['06-15','Вт',['bio','geo','written']],['06-18','Пт',['oral','info']],['06-19','Сб',['oral','info']]]),
 ...e('reserve','1.2',[['06-21','Пн',ege1],['06-23','Ср',ege2],['06-25','Пт',ege1],['06-26','Сб',ege2]]),
 ...e('retake','1.6',[['07-08','Чт',ege1],['07-09','Пт',ege2]]),
 ...e('september','1.5',[['09-03','Пт',['ru']],['09-07','Вт',['base']]]),...e('septReserve','1.2',[['09-24','Пт',['base','ru']]]),
 ...g('early','1.3',early9),...g('earlyReserve','1.2',earlyR9),...g('main','1.1',main9.filter(r=>!['06-05','06-21'].includes(r[0]))),...g('reserve','1.2',reserve9),...g('september','1.4',sept9),...g('septReserve','1.2',septR9),
 ...h('early','2.3',[['03-23','Вт',['ru']],['03-26','Пт',['math']]]),...h('earlyReserve','2.2',[['04-12','Пн',['ru']],['04-15','Чт',['math']]]),...h('main','2.1',[['06-04','Пт',['ru']],['06-07','Пн',['math']]]),...h('reserve','2.2',[['06-21','Пн',['ru']],['06-23','Ср',['math']]]),...h('september','2.4',[['09-03','Пт',['ru']],['09-07','Вт',['math']]]),...h('septReserve','2.2',[['09-24','Пт',['math','ru']]])
];
const calc='Непрограммируемый калькулятор';const ruler='Линейка без справочных сведений';const dict='Орфографический словарь';const comp='Компьютер без доступа к интернету (в пункте экзамена)';const audio='Аудиозапись, компьютер без интернета и гарнитура (в пункте экзамена)';const chemrefs='Таблица Менделеева, растворимость, ряд напряжений металлов';
const row=(kind,code,mins,take='',given='',comment='')=>({kind,code,mins,take,given,comment,source:(SOURCES[kind]||SOURCES.gve).scan,part:kind.startsWith('gve')?'3.2–3.7':'2.2–2.3',checked:CHECKED});
const a=(...x)=>row('oge',...x),b=(...x)=>row('ege',...x),c=(...x)=>row('gve9',...x),d=(...x)=>row('gve11',...x);
export const DURATIONS=[
 a('ru',235,'',dict),a('math',235,ruler,'Основные формулы курса'),a('lit',235,'',dict+'; полные тексты произведений и сборники стихов'),
 a('history',180),a('social',180),a('phys',180,ruler+', '+calc.toLowerCase(),'Лабораторное оборудование'),a('chem',180,ruler+', '+calc.toLowerCase(),chemrefs+'; реактивы и оборудование'),
 a('bio',150,ruler+', '+calc.toLowerCase()),a('geo',150,ruler+', '+calc.toLowerCase(),'Атласы 7–9 классов'),a('info',150,'',comp),a('lang',[120,15],'',audio,'Письменно 120 мин, устно 15 мин. Дату каждой части уточните в школе.'),
 b('ru',210),b('base',180,ruler),b('prof',235,ruler),b('lit',235,'',dict),b('history',210),b('social',210),b('phys',235,ruler+', '+calc.toLowerCase()),b('chem',210,calc,chemrefs+' с заданиями'),b('bio',235,calc),b('geo',180,calc,'Карты России и мира, статистика с заданиями'),b('info',235,'',comp),b('written',190,'',audio,'Китайский язык – 180 мин.'),b('oral',17,'',audio,'Китайский язык – 14 мин.'),
 c('math',235,ruler,'Основные формулы курса'),c('ru',235,'',dict+' и толковый словарь'),c('lit',180,'','Полные тексты, сборники стихов, толковые словари'),c('bio',180,ruler),c('social',180),c('info',150,'',comp),c('history',150),c('phys',150,ruler+', '+calc.toLowerCase()),c('chem',150,calc,chemrefs),c('geo',120,ruler+', '+calc.toLowerCase(),'Атласы 7–9 классов'),c('lang',90),
 d('math',235,ruler,'Основные формулы курса'),d('ru',235,'',dict+' и толковый словарь')
];
export const ADMISSIONS=[
 {name:'Итоговое сочинение (изложение)',dates:['2026-12-02','2027-02-03','2027-04-14'],source:SOURCES.essay.url,checked:CHECKED,part:'приложение 5: первая среда декабря и февраля, вторая среда апреля'},
 {name:'Итоговое собеседование',dates:['2027-02-10','2027-03-10','2027-04-19'],source:SOURCES.interview.url,checked:CHECKED,part:'вторая среда февраля, вторая рабочая среда марта, третий понедельник апреля'},
 {name:'Заявление на ЕГЭ',dates:['2027-02-01'],source:SOURCES.gia11.url,checked:CHECKED,part:'п. 12–16'},
 {name:'Заявление на ОГЭ',dates:['2027-03-01'],source:SOURCES.gia9.url,checked:CHECKED,part:'п. 12–14'}
];
export const FACTS=[
 {id:'start',text:'Начало экзаменов – 10:00 по местному времени. Время на инструктаж и заполнение регистрационных полей не входит в продолжительность работы.',source:SOURCES.gia11.url,part:'п. 54; приказы о расписании п. 2.1',checked:CHECKED},
 {id:'basic',text:'Для получения аттестата в 11 классе надо сдать русский язык и математику одного уровня. В 9 классе по общему правилу сдают русский язык, математику и два предмета по выбору. Для отдельных участников действуют особые правила.',source:SOURCES.gia9.url,second:SOURCES.gia11.url,part:'ГИА-9 п. 8–10; ГИА-11 п. 8–9',checked:CHECKED},
 {id:'reserve',text:'При совпадении дат, подтверждённой болезни или другой уважительной причине вопрос о резервной дате решает государственная экзаменационная комиссия (ГЭК).',source:SOURCES.gia9.url,second:SOURCES.gia11.url,part:'ГИА-9 п. 42, 47; ГИА-11 п. 49, 55',checked:CHECKED},
 {id:'repeat',text:'Выпускники текущего года могут один раз в июле повторно сдать один предмет ЕГЭ. Результат первой попытки аннулируется, даже если он выше. Заявление подают в ГЭК не раньше чем за шесть и не позже чем за два рабочих дня до пересдачи.',source:SOURCES.gia11.result,part:'п. 97.1–97.3',checked:CHECKED},
 {id:'appeal',text:'Апелляцию о баллах можно подать в течение двух рабочих дней после официального объявления результата. Апелляцию о нарушении порядка подают в день экзамена до выхода из пункта проведения.',source:SOURCES.gia9.url,second:SOURCES.gia11.url,part:'раздел IX обоих порядков',checked:CHECKED},
 {id:'deadline',text:'Заявления на ЕГЭ принимают до 1 февраля, на ОГЭ – до 1 марта включительно. Позже – по подтверждённой уважительной причине и по решению ГЭК; заявление не позднее двух недель до нужного экзамена.',source:SOURCES.gia9.url,second:SOURCES.gia11.url,part:'ГИА-9 п. 12; ГИА-11 п. 12–16',checked:CHECKED},
 {id:'results',text:'Общероссийский график объявления результатов 2027 года на дату проверки не удалось подтвердить. Узнайте официальный день объявления в школе или региональном центре. Результаты ЕГЭ также проверяют через Госуслуги.',source:SOURCES.gia11.url,second:'https://checkege.rustest.ru/',part:'раздел VII; дата обращения',checked:CHECKED},
 {id:'station',text:'Возьмите удостоверение личности и чёрную гелевую или капиллярную ручку. Телефон, часы с функцией связи, личные наушники и шпаргалки нельзя иметь при себе на экзамене. Перечень допустимых предметных средств указан в приказах; уточните, что выдаёт пункт экзамена.',source:SOURCES.gia9.url,second:SOURCES.gia11.url,part:'раздел V обоих порядков; расписания п. 2.3',checked:CHECKED}
];
export const TOPICS={ru:['орфография и пунктуация','работа с текстом','письменный ответ'],math:['вычисления и уравнения','геометрия','текстовые задачи'],base:['вычисления','прикладные задачи','геометрия'],prof:['алгебра и функции','геометрия','вероятность и уравнения'],history:['хронология','события и причины','источники'],lit:['произведения','герои и темы','развёрнутый ответ'],chem:['формулы','уравнения реакций','расчётные задачи'],social:['термины','примеры','развёрнутый ответ'],phys:['законы и формулы','графики','расчётные задачи'],bio:['строение организмов','наследственность','работа со схемами'],geo:['карты','природа и население','задания с данными'],info:['алгоритмы','системы счисления','задачи на компьютере'],lang:['лексика','грамматика','устная и письменная речь'],written:['аудирование','чтение и грамматика','письмо'],oral:['произношение','монолог','устный ответ']};
export const GVE_ORAL=[
 ['gve9','math',90],['gve9','ru',60],['gve9','lit',60],['gve9','geo',50],['gve9','info',45],['gve9','social',40],['gve9','bio',40],['gve9','phys',40],['gve9','lang',30],['gve9','history',30],['gve9','chem',30],['gve11','math',90],['gve11','ru',60]
].map(([kind,code,mins])=>({kind,code,mins,source:SOURCES.gve.scan,part:'3.3–3.4',checked:CHECKED}));

export const GVE_ORAL_GEAR=[
 ['gve9','geo',calc+'; атласы 7–9 классов'],['gve9','lang','Двуязычный словарь'],['gve9','info',comp],['gve9','history','Атласы по истории России 6–9 классов'],['gve9','math',ruler+'; основные формулы курса'],['gve9','phys',calc+'; основные формулы по физике'],['gve9','chem',calc+'; '+chemrefs],['gve11','math',ruler+'; основные формулы курса']
].map(([kind,code,gear])=>({kind,code,gear,source:SOURCES.gve.scan,part:'3.6–3.7',checked:CHECKED}));
export const PAST_EGE=SCHEDULE.filter(r=>r.kind==='ege'&&r.stage==='reserve').map(r=>({...r,part:'1.4',codes:r.codes.filter(c=>c!=='base'),label:r.codes.filter(c=>c!=='base').map(c=>NAMES[c]).join(', ')}));
