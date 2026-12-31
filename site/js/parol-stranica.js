import { passwords, phrases, assess } from './engine/parol.js';

const $ = id => document.getElementById(id);
const root = $('parol');
const mode = () => $('pr-mode').value;
const options = () => ({
  length:Number($('pr-length').value), count:Number($('pr-count').value),
  sets:[...root.querySelectorAll('[data-set]:checked')].map(el=>el.dataset.set),
  noSimilar:$('pr-similar').checked, words:Number($('pr-words').value),
  separator:$('pr-separator').value, latin:$('pr-latin').checked
});
const text=(tag, value, className) => {
  const el=document.createElement(tag);
  el.textContent=value; if(className) el.className=className; return el;
};
function generate() {
  const phrase=mode()==='phrase', settings=options();
  $('pr-chars').hidden=phrase; $('pr-phrase').hidden=!phrase;
  $('pr-length-label').textContent=String(settings.length);
  const out=$('pr-result'); out.replaceChildren(); $('pr-summary').textContent=''; $('pr-copy-status').textContent='';
  let result;
  try { result=phrase?phrases(settings):passwords(settings); }
  catch { out.append(text('p','Безопасная генерация недоступна. Откройте страницу в современном браузере.')); return; }
  if(result.error){out.append(text('p',result.error));return;}
  $('pr-summary').textContent=phrase?`Готово: ${settings.words} слов в каждой фразе`:`Готово: ${settings.length} знаков в каждом пароле`;
  result.values.forEach((value,i)=>{
    const row=document.createElement('div'); row.className='parol-row';
    const input=document.createElement('input'); input.type='text'; input.readOnly=true; input.value=value; input.autocomplete='off'; input.spellcheck=false; input.setAttribute('autocapitalize','off'); input.setAttribute('aria-label',`Результат ${i+1}`); input.className='parol-secret ym-hide-content ym-disable-keys';
    const button=text('button','Скопировать','btn'); button.type='button';
    button.addEventListener('click',async()=>{
      const status=$('pr-copy-status');
      try { if(!navigator.clipboard) throw new Error(); await navigator.clipboard.writeText(value); status.textContent='Скопировано. Помните: пароль остаётся в буфере обмена.'; }
      catch { input.focus(); input.select(); status.textContent='Выделили строку. Скопируйте её средствами устройства.'; }
    });
    row.append(input,button); out.append(row);
  });
  const digits=result.variants.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const exact=text('p',`Вариантов: ${digits}`,'parol-wrap');
  const bits=result.bits.toFixed(1).replace('.',',');
  out.append(exact,text('p',`Стойкость случайного выбора ≈ ${bits} бит. Подобрать перебором: ${result.level}.`),text('p','Оценка приблизительная: скорость зависит от защиты сайта.','hint'));
}
function estimate(){
  const r=assess($('pr-sample').value);
  const out=$('pr-estimate'); out.replaceChildren();
  if(r.error){out.append(text('p',r.error));return;}
  out.append(text('p',`${r.level}. Длина: ${r.length}, наборов знаков: ${r.sets}.`));
  r.advice.forEach(s=>out.append(text('p',s)));
  out.append(text('p','По внешнему виду нельзя узнать, был ли пароль раскрыт.','hint'));
}
root.addEventListener('input',e=>{
  if(e.target.id==='pr-sample') estimate();
  else if(e.target.matches('select, input:not([readonly])')) generate();
});
$('pr-new').addEventListener('click',generate);
$('pr-clear').addEventListener('click',()=>{
  $('pr-result').replaceChildren(); $('pr-summary').textContent='Результаты скрыты.'; $('pr-copy-status').textContent='Буфер обмена при этом не очищается.'; $('pr-sample').value=''; estimate();
});
// Без импорта счётчика: страница не отправляет ни пароли, ни образцы.
window.addEventListener('pagehide',()=>{ $('pr-sample').value=''; $('pr-result').replaceChildren(); });
function gotovo(id) { $(id).dataset.gotovo='1'; }
generate(); estimate(); gotovo('parol');
