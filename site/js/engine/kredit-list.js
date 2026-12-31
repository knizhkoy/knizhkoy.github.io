import {fmt} from './kredit.js';
const T=(t,x,y,size,o={})=>({t,x,y,size,...o}),L=y=>({d:'M14 '+y+'L196 '+y,m:[0,0,1],stroke:'#888',lw:.25});
export function grafikListy(r){const pages=[],step=9;for(let k=0;k<r.rows.length;k+=step){
 const p=[T('График платежей по кредиту',105,20,7.4),T('Лист '+(Math.floor(k/step)+1)+' из '+Math.ceil(r.rows.length/step)+' · суммы в рублях',105,29,4.4)];
 r.rows.slice(k,k+step).forEach((x,i)=>{const y=42+i*24;p.push(T('№ '+x.m+' · '+x.date.split('-').reverse().join('.'),14,y,4.5,{sleva:true,zhirno:true}),T('Всего: '+fmt(x.pay),110,y,4.5,{sleva:true,zhirno:true}),T('Обычный: '+fmt(x.regular),14,y+6,4.3,{sleva:true}),T('Досрочно: '+fmt(x.extra),110,y+6,4.3,{sleva:true}),T('Долг: '+fmt(x.principal),14,y+12,4.3,{sleva:true}),T('Проценты: '+fmt(x.interest),110,y+12,4.3,{sleva:true}),T('Остаток: '+fmt(x.balance),14,y+18,4.3,{sleva:true}),L(y+20));});
 p.push(T('Всего выплат: '+fmt(r.total),14,266,4.8,{sleva:true,c:'#b30062'}),T('Переплата: '+fmt(r.interest),14,276,4.8,{sleva:true,c:'#b30062'}));pages.push(p);
 }return pages;}
