// Настройки и текст портфолио. Личные данные остаются в памяти страницы.
export const RAMKI = [
 {id:'shkola',n:'Школа',box:[26,42,181,241]},
 {id:'cvety',n:'Цветы',box:[36,49,175,218]},
 {id:'dino',n:'Динозавры',box:[36,52,174,224]},
 {id:'kosmos',n:'Космос',box:[24,38,185,235]},
 {id:'les',n:'Лес',box:[45,56,160,243]},
 {id:'more',n:'Море',box:[34,52,177,231]},
 {id:'chb',n:'Без рамки',box:[12,12,198,282]}
];
export const FON = {x:0,y:8.5,w:210,h:280};
export const POLYA = ['imya','familiya','klass','shkola','gorod','uchitel'];
export const LISTY = ['Портфолио','Это я','Моя семья','Мои друзья','Мои увлечения','Мой распорядок','Мои успехи по месяцам','Мои достижения','Мои рисунки и поделки','Мои книги','Чему я научусь','Отзывы и пожелания'];
export function nastroyki(o={}) {
 const ramka=RAMKI.find(r=>r.id===o.ramka)||RAMKI[0];
 const vid=o.vid==='doshkolnik'?'doshkolnik':'uchenik';
 const data={};
 for (const k of POLYA) data[k]=[...String(o[k]??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim()].slice(0,40).join('');
 return {ramka,vid,data};
}
export function podpisy(vid){return ['Имя','Фамилия',vid==='doshkolnik'?'Группа':'Класс',vid==='doshkolnik'?'Детский сад':'Школа','Город',vid==='doshkolnik'?'Воспитатель':'Учитель'];}
export const kartinka=id=>id==='chb'?null:'portf-'+id+'.jpg';
