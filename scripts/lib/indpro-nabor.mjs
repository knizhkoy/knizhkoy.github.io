import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {workSheet,introSheet,pollSheet,reviewSheet,speechSheet,checkSheet} from '../../site/js/engine/indpro-list.js';
export const NABORY={indpro:nabor('individualnyy-proekt',[
{id:'plan',n:'План индивидуального проекта',alt:'Пустой план с темой, сроками и этапами работы',t:'План работы',listy:listy(workSheet)},
{id:'vvedenie',n:'Введение индивидуального проекта',alt:'Бланк с восемью полями для самостоятельного введения',t:'Введение с пропусками',listy:listy(introSheet)},
{id:'anketa',n:'Анкета для опроса в проекте',alt:'Шесть пустых вопросов и поля вариантов ответа',t:'Бланк анкеты',listy:listy(pollSheet)},
{id:'otzyv',n:'Отзыв руководителя проекта',alt:'Бланк для оценки процесса, результата и рекомендаций',t:'Бланк отзыва',listy:listy(reviewSheet)},
{id:'zashchita',n:'Речь для защиты проекта',alt:'Шесть этапов устной речи на пять минут',t:'План защиты',listy:listy(speechSheet)},
{id:'proverka',n:'Проверка оформления проекта',alt:'Двадцать четыре пункта с пустыми клетками',t:'Список проверки',listy:listy(checkSheet)}
],[0,1,2,'#5b8a72'],['Проект','План и защита','<rect x="18" y="25" width="84" height="52" rx="4" fill="#e4f0e9"/><path d="M27 38h8v8h-8zM27 52h8v8h-8zM41 42h50M41 56h50" stroke="#48775f" fill="none" stroke-width="2"/><text x="60" y="70" text-anchor="middle" font-size="9">Мой проект</text>'])};
