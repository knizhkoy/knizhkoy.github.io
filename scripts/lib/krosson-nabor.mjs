import {listy} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {text} from './listy.mjs';
import {puzzle} from '../../site/js/engine/krosson.js';
import {SLOVA} from '../../site/js/engine/krosson-slova.js';
import {SETKI} from '../../site/js/engine/krosson-setki.js';
import {listParts} from '../../site/js/engine/krosson-list.js';
const one=(n,answer,vision=false)=>()=>listParts(puzzle(n,SLOVA,SETKI),answer,vision);
export const NUMBER_VISION=3;
export const PARTS=[one(1,false)(),one(1,true)(),one(2,false)(),one(2,true)(),one(31,false)(),one(31,true)(),one(32,false)(),one(32,true)(),one(71,false)(),one(71,true)(),one(NUMBER_VISION,false,true)(),one(NUMBER_VISION,true,true)()];
export const LISTY=[
{id:'legkie',n:'Два лёгких кроссворда 11 на 11 с ответами',alt:'Кроссворды №1 и №2 и ответы',t:'Лёгкие, 4 листа',listy:listy(one(1,false),one(1,true),one(2,false),one(2,true))},
{id:'obychnye',n:'Два обычных кроссворда 13 на 13 с ответами',alt:'Кроссворды №31 и №32 и ответы',t:'Обычные, 4 листа',listy:listy(one(31,false),one(31,true),one(32,false),one(32,true))},
{id:'bolshoy',n:'Большой кроссворд 15 на 15 с ответом',alt:'Кроссворд №71 и заполненная сетка',t:'Большой, 2 листа',listy:listy(one(71,false),one(71,true))},
{id:'krupnyy',n:'Кроссворд крупным шрифтом с ответом',alt:'Крупные клетки кроссворда №3 и заполненная сетка',t:'Крупный шрифт, 2 листа',listy:listy(one(NUMBER_VISION,false,true),one(NUMBER_VISION,true,true))}];
export const NABORY={krosson:nabor('krossvordy-onlayn',LISTY,[0,1,2,'#b30062'],['Кроссворды','разные уровни',text('11 × 11',60,40,11)])};
