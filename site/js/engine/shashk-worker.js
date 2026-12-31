import {luchshiyHod} from './shashk.js';
self.onmessage=({data})=>{
 const {board,side,depth,giveaway,id}=data;
 try{self.postMessage({id,result:luchshiyHod(board,side,depth,giveaway,760)});}
 catch(e){self.postMessage({id,error:'Не удалось рассчитать ход.'});}
};
