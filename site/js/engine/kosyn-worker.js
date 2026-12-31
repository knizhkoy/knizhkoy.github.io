import {solve} from './kosyn-solver.js';
self.onmessage=({data})=>{
 try{self.postMessage({id:data.id,result:solve(data.state,{limit:data.limit||16000,budget:data.budget||1300})});}
 catch(e){self.postMessage({id:data.id,error:'Не удалось рассчитать продолжение.'});}
};
