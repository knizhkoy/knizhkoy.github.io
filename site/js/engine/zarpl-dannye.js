// Проверено 31.12.2026. Суммы в рублях, ставки в сотых долях процента.
export const UPDATED='31.12.2026';
export const TAX=[[2400000,1300],[5000000,1500],[20000000,1800],[50000000,2000],[null,2200]];
export const REGION_TAX=[[5000000,1300],[null,1500]];
export const CHILD={ first:1400,second:2800,next:6000,disabled:12000,limit:450000 };
export const YEARS={
  2026:{mrot:27093,contributionLimit:2979000,off:['01-09','02-23','03-09','05-01','05-11','06-12','11-04','12-31'],work:[],short:['04-30','05-08','06-11','11-03']},
  2027:{mrot:28935,contributionLimit:3311000,off:['02-22','02-23','03-08','05-03','05-10','06-14','11-04','11-05','12-31'],work:['02-20'],short:['02-20','04-30','06-11','11-03']}
};
export const CONTRIBUTION=[3000,1510];
export const WORK={first:150,other:200,holidayWithin:100,holidayBeyond:200,night:20,annualOvertime:120,change:'2026-09-01',delayDenom:150,halfMonth:15,payDeadline:15,nightStart:22,nightEnd:6};
export const KEY_RATE=[
 ['2026-01-01',1600],['2026-02-16',1550],['2026-03-23',1500],['2026-04-27',1450],['2026-06-22',1425],['2026-07-27',1400]
];
export const RATE_END='2026-12-31';
export const SOURCES={
 tax:'https://www.nalog.gov.ru/rn64/news/activities_fts/16639359/',
 tax2027:'https://www.nalog.gov.ru/rn25/news/activities_fts/16685039/',
 children:'https://www.nalog.gov.ru/rn77/taxation/taxes/ndfl/nalog_vichet/standart_nv/',
 mrot2026:'https://www.nalog.gov.ru/rn45/news/activities_fts/16595617/',
 mrot2027:'https://www.nalog.gov.ru/html/sites/www.rn24.nalog.ru/nvkk/04-2026.pdf#page=3',
 calendar2026:'https://publication.pravo.gov.ru/document/0001202509240023',
 calendar2027:'https://publication.pravo.gov.ru/document/0001202609180037',
 rates:'https://www.cbr.ru/hd_base/keyrate/',
 rates2026:'https://www.cbr.ru/Collection/Collection/File/64578/Bbs2611r.pdf#page=87'
};
