// Все меняющиеся ставки, размеры и календарь здесь. Суммы в копейках; bps – сотые доли процента.
export const DATA={
 checked:'31.12.2026',year:2027,
 insurance:{feb:{date:'01.02.2027',bps:680,status:'план',act:null,point:null,fixed:null},apr:{date:'01.04.2027',bps:330,status:'план',act:null,point:null}},
 social:{date:'01.04.2027',bps:680,status:'план',act:null},
 military:{from2026:9359,fromOctober2026:9734,from2027:9734,act:'30.11.2026 № 357-ФЗ, ст. 47',future:{date:'01.10.2027',bps:400,status:'план',act:null}},
 budget:'30.11.2026 № 360-ФЗ, ст. 7, ч. 14',
 history:[
  {date:'01.01.2020',bps:660,point:9300,fixed:568625},
  {date:'01.01.2021',bps:630,point:9886,fixed:604448},
  {date:'01.01.2022',bps:860,point:10736,fixed:656431},
  {date:'01.06.2022',bps:1000,point:11810,fixed:722074},
  {date:'01.01.2023',bps:480,point:12377,fixed:756733},
  {date:'01.01.2024',bps:750,point:13305,fixed:813488},
  {date:'01.01.2025',bps:950,point:14569,fixed:890770},
  {date:'01.01.2026',bps:760,point:15676,fixed:958469}
 ],
 care2026:141386,
 increases:{age:10000,dependents:3,rural:2500,north:5000,nearNorth:3000},
 calendar:{year:2027,holidayRanges:[[1,1,10],[2,21,23],[3,6,8],[5,1,3],[5,8,10],[6,12,14],[11,4,7],[12,31,31]],workSaturday:[2,20],previousYearLastWorking:'30.12.2026',
  act:'17.09.2026 № 1187'}
};
export const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
