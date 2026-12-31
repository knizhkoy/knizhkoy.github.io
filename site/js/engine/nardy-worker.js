import {bot} from './nardy.js';
self.onmessage=({data})=>{
 try{self.postMessage({id:data.id,result:bot(data.game,data.level,740)});}
 catch(e){self.postMessage({id:data.id,error:'Не удалось выбрать ход.'});}
};
