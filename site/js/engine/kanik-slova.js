// Проверено 31.12.2026. Даты ISO только в данных, людям показываем ДД.ММ.ГГГГ.
export const DATA={
 checked:'31.12.2026',
 year:{from:'2026-09-01',to:'2027-08-31'},
 quarter:{start:'2026-09-01',end:'2027-05-26',breaks:[
  ['Осенние','2026-10-26','2026-11-03'],
  ['Зимние','2026-12-31','2027-01-10'],
  ['Для 1 класса','2027-02-15','2027-02-21','first'],
  ['Весенние','2027-03-27','2027-04-04']
 ],source:'Письмо Минпросвещения от 07.07.2026 № ОК-1948/03',url:'https://edu.gov.ru/press/11820/minprosvescheniya-rossii-napravilo-v-regiony-rekomendacii-po-grafiku-kanikul-v-2026-27-uchebnomu-godu/',second:'https://epp.genproc.gov.ru/ru/proc_57/activity/legal-education/explain/e8600670/'},
 trimester:{start:'2026-09-01',end:'2027-05-26',breaks:[
  ['Осенние I','2026-10-05','2026-10-11'],
  ['Осенние II','2026-11-16','2026-11-22'],
  ['Зимние','2026-12-30','2027-01-10'],
  ['Февральские','2027-02-22','2027-02-28'],
  ['Весенние','2027-04-05','2027-04-11']
 ],source:'Календарный график Бужаниновской СОШ (Московская область), один из вариантов',url:'https://buzhaninovo.schoolmsk.ru/sveden/common',second:'https://1school-lobnya.ru/obrazovatelnaya-deyatelnost/raspisanie-zanyatii'},
 ceremony:{lastBell:'2027-05-26',graduation:['2027-06-26','2027-06-27'],url:'https://edu.gov.ru/press/12437/minprosvescheniya-rossii-opredelilo-edinye-dni-provedeniya-poslednih-zvonkov-i-vypusknyh-v-2027-godu/'},
 upcoming:{year:'2027/2028',start:null,end:null,breaks:null,source:null},
 spb:{url:'https://sh313.frunz.gov.spb.ru/item/792893',second:'https://school597.rprim.gov.spb.ru/kanikuly'},
 federalHolidays:['01-01','01-02','01-03','01-04','01-05','01-06','01-07','01-08','02-23','03-08','05-01','05-09','06-12','11-04'],
 extra5:['2026-12-31','2027-02-22','2027-05-03','2027-05-10','2027-06-14','2027-11-05','2027-12-31'],
 extra6:['2026-12-31','2027-05-10','2027-12-31'],
 working5:['2027-02-20'],
 calendarSource:'Постановления Правительства от 24.09.2025 № 1466 и от 17.09.2026 № 1187'
};
export const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
export const WEEK=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
