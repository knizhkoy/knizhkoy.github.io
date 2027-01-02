import { gotovo } from "./engine/zadachka.js";
const data={"1-1": {"a": ["ёж ночует"], "punct": false}, "1-2": {"a": ["новый скворечник", "скворечник новый"], "punct": false}, "1-3": {"a": ["вопросительное", "вопросительное предложение"], "punct": false}, "1-4": {"a": ["Утром, стол"], "punct": false}, "1-5": {"a": ["нераспространённое", "нераспространенное"], "punct": false}, "2-1": {"a": ["вод"], "punct": false}, "2-2": {"a": ["при"], "punct": false}, "2-3": {"a": ["ик"], "punct": false}, "2-4": {"a": ["ый"], "punct": false}, "2-5": {"a": ["имя прилагательное, имя существительное, глагол", "прилагательное существительное глагол"], "punct": false}, "3-1": {"a": ["тетрадь"], "punct": false}, "3-2": {"a": ["1", "1-е", "первое", "1 склонение", "1-е склонение"], "punct": false}, "3-3": {"a": ["дательный", "дательный падеж", "д п", "д.п."], "punct": false}, "3-4": {"a": ["родительный", "родительный падеж", "р п", "р.п."], "punct": false}, "3-5": {"a": ["мужской, множественное", "мужской род множественное число", "м р мн ч", "м.р. мн.ч."], "punct": false}, "4-1": {"a": ["зимний"], "punct": false}, "4-2": {"a": ["яркая лента", "яркая"], "punct": false}, "4-3": {"a": ["родительный", "родительный падеж", "р п", "р.п."], "punct": false}, "4-4": {"a": ["сосновые шишки"], "punct": false}, "4-5": {"a": ["средний, единственное", "средний род единственное число", "с р ед ч", "с.р. ед.ч."], "punct": false}, "5-1": {"a": ["она"], "punct": false}, "5-2": {"a": ["1, множественное", "1 лицо множественное число", "1-е лицо множественное число", "1 мн ч", "1 л мн ч"], "punct": false}, "5-3": {"a": ["вы"], "punct": false}, "5-4": {"a": ["к нему"], "punct": false}, "5-5": {"a": ["Я, тебе"], "punct": false}, "6-1": {"a": ["держать"], "punct": false}, "6-2": {"a": ["будущее", "будущее время", "буд"], "punct": false}, "6-3": {"a": ["рос"], "punct": false}, "6-4": {"a": ["единственное, женский", "единственное число женский род", "ед ч ж р", "ед.ч. ж.р."], "punct": false}, "6-5": {"a": ["строили"], "punct": false}, "7-1": {"a": ["2, единственное", "2 лицо единственное число", "2-е лицо единственное число", "2 ед ч", "2 л ед ч"], "punct": false}, "7-2": {"a": ["рисуют"], "punct": false}, "7-3": {"a": ["2", "2-е", "второе", "2 спряжение", "2-е спряжение", "ii"], "punct": false}, "7-4": {"a": ["2", "2-е", "второе", "2 спряжение", "2-е спряжение", "ii"], "punct": false}, "7-5": {"a": ["гуляем"], "punct": false}, "8-1": {"a": ["открыл, нашёл", "открыл и нашёл"], "punct": false}, "8-2": {"a": ["Дождь стих; небо посветлело", "дождь стих и небо посветлело"], "punct": false}, "8-3": {"a": ["На столе лежали карандаши, кисти и ластики."], "punct": true}, "8-4": {"a": ["в"], "punct": false}, "8-5": {"a": ["сложное", "сложное предложение"], "punct": false}};

export function norm(s,punct=false){
  s=s.trim().toLocaleLowerCase('ru').replace(/ё/g,'е');
  if(punct) return s.replace(/[.!?]+$/,'').replace(/\s*,\s*/g,', ').replace(/\s+/g,' ').trim();
  return s.replace(/[^а-яa-z0-9]+/gi,' ').trim();
}
export function checks(value,item){return item.a.some(a=>norm(a,item.punct)===norm(value,item.punct));}
const root=document.getElementById('gramzad4');
if(root){
  root.querySelectorAll('[data-item]').forEach(item=>{
    const entry=data[item.dataset.item];
    const form=document.createElement('form');
    form.className='gramzad4-form';
    const label=document.createElement('label'); label.textContent='Ваш ответ';
    const input=document.createElement('input'); input.type='text'; input.autocomplete='off';input.spellcheck=false;input.maxLength=180;
    input.setAttribute('aria-label','Ответ на задание '+item.dataset.item);input.id='gramzad4-v-'+item.dataset.item;label.htmlFor=input.id;
    const btn=document.createElement('button');btn.className='btn';btn.id='gramzad4-b-'+item.dataset.item;btn.type='submit';btn.textContent='Проверить';
    const out=document.createElement('p');out.className='gramzad4-status';out.id='gramzad4-o-'+item.dataset.item;out.setAttribute('aria-live','polite');
    form.append(label,input,btn,out);
    item.querySelector('details').before(form);
    form.addEventListener('submit',e=>{e.preventDefault();if(!input.value.trim()){out.textContent='Введите ответ.';return;}
      if(checks(input.value,entry)){out.textContent='Верно!';}
      else{out.textContent='Не совпало. Проверьте форму ответа и откройте объяснение.';}
    });
  });
  gotovo('gramzad4');
}
