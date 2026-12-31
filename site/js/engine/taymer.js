export function duration(m,s) {
  if (![m,s].every(x => /^\d{1,3}$/.test(x.trim())) || +s>59)
    throw Error('Введите целые минуты от 0 до 999 и секунды от 0 до 59.');
  const ms=(+m*60 + +s)*1000;
  if (!ms) throw Error('Укажите хотя бы одну секунду.');
  return ms;
}

export function clock(ms, watch=false) {
  const pad=x=>String(x).padStart(2,'0');
  const n=watch?Math.floor(ms/1000):Math.ceil(ms/1000);
  return (n>=3600?pad(Math.floor(n/3600))+':':'')+
    pad(Math.floor(n/60)%60)+':'+pad(n%60)+(watch?','+pad(Math.floor(ms/10)%100):'');
}

// Пустой план означает секундомер. Каждый этап хранит длительность в мс.
export class Timer {
  constructor(plan=[]) {
    this.plan=plan;
    this.reset();
  }
  reset() {
    this.index=this.elapsed=this.lastLap=0;
    this.total=this.plan[0]||0;
    this.startAt=null;
    this.done=false;
    this.laps=[];
  }
  get running(){return this.startAt!==null}
  get watch(){return !this.plan.length}
  start(now) {
    if(this.running) return;
    if(this.done) this.reset();
    this.startAt=now;
  }
  tick(now) {
    let change=false;
    if(this.running) {
      this.elapsed+=Math.max(0,now-this.startAt);
      this.startAt=Math.max(this.startAt,now);
      while(!this.watch && this.elapsed>=this.total) {
        change=true;
        if(this.index+1===this.plan.length) {
          this.done=true;
          this.elapsed=this.total;
          this.startAt=null;
          break;
        }
        this.elapsed-=this.total;
        this.total=this.plan[++this.index];
      }
    }
    return change;
  }
  pause(now){this.tick(now);this.startAt=null}
  add(){
    if(this.watch || this.done) return;
    this.total+=60000;
  }
  lap(now){
    if(!this.watch || !this.running) return;
    this.tick(now);
    this.laps.push([this.elapsed-this.lastLap,this.elapsed]);
    this.lastLap=this.elapsed;
  }
  get value(){return this.watch?this.elapsed:this.total-this.elapsed}
  get display(){return clock(this.value,this.watch)}
}

export const modes={
  focus:['Работа','Перерыв',1500000,300000],
  read:['Чтение','Перерыв',900000,300000],
  gym:['Движение','Отдых',30000,10000]
};
export function intervals(key,count){
  const [, ,work,rest]=modes[key];
  return Array.from({length:count*2},(_,i)=>i%2?rest:work);
}
