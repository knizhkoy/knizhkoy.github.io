import math from './vpr-temy/matematike.js';
import rus from './vpr-temy/russkomu-yazyku.js';
import okr from './vpr-temy/okruzhayushchemu-miru.js';
import eng from './vpr-temy/angliyskomu-yazyku.js';
export const PAGES = Object.fromEntries([math,rus,okr,eng].map(x=>[x.id,x]));
export const OVERVIEW='vpr-4-klass';
export const SOURCES=[
 ['ФИОКО – Всероссийские проверочные работы','https://fioco.ru/vpr'],
 ['График ВПР 2027 (региональный центр оценки качества образования)','https://www.ivege.ru/content/work/nationwide_verification_work/grafprov'],
 ['Письмо Рособрнадзора о проведении ВПР','https://base.garant.ru/414918408/'],
 ['Математика: открытая копия описания и образца','https://www.vpr-ege.ru/vpr/4-klass/matematika/3642-demoversiya-vpr-po-matematike-dlya-4-klassa'],
 ['Русский язык: описание 2027','https://www.vpr-ege.ru/z7/vpr2027-4kl-ru-opisanie.pdf'],
 ['Окружающий мир: открытая копия образца и описания','https://www.vpr-ege.ru/vpr/4-klass/okruzhayushchij-mir/3646-demoversiya-vpr-po-okruzhayushchemu-miru-dlya-4-klassa'],
 ['Английский язык: описание 2027','https://www.vpr-ege.ru/z7/vpr2027-4kl-ay-opisanie.pdf'],
 ['Английский язык: образец 2027','https://www.vpr-ege.ru/z7/vpr2027-4kl-ay-demo.pdf']
];
export const PLAN=[
 'Повторите устный счёт и знакомые орфограммы. Разберите с ребёнком одну таблицу. Пока не включайте таймер.',
 'Предложите ребёнку решить вариант по математике. Вместе разберите две самые трудные задачи.',
 'Продиктуйте текст и разберите с ребёнком одно предложение. В другой день перейдите ко второй части работы по русскому языку.',
 'Повторите темы по третьему предмету. Например, по окружающему миру разберите схему и опыт, по английскому языку потренируйтесь слушать рассказы.',
 'Дайте ребёнку новый вариант и засеките время. Сверьте ответы с ключом и повторите трудные темы.',
 'Оставьте время для отдыха. Коротко повторите знакомые задания и уточните расписание в школе.'
];
