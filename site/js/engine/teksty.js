export const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export const slova=s=>String(s).match(/[А-Яа-яЁёA-Za-z0-9]+(?:-[А-Яа-яЁёA-Za-z0-9]+)*/g)?.length||0;

export function sObyomom(data) {
  for (const w of data.items) {
    if (w.text) w.count = slova(w.text);
    if (w.example) w.exampleCount = slova(w.example);
    if (w.small) w.smallCount = slova(w.small);
    if (w.long) w.longCount = slova(w.long);
  }
  return data;
}

export function obyom(n) {
  const last = n % 10;
  const teens = n % 100 >= 11 && n % 100 <= 14;
  return n + ' ' + (teens ? 'слов' : last === 1 ? 'слово' : last >= 2 && last <= 4 ? 'слова' : 'слов');
}
export const filtr=(d,{klass='',season=''}={})=>d.items.filter(x=>(!klass||!x.klass||x.klass===Number(klass))&&(!season||x.season===season));
export const paragraphs=s=>String(s).split(/\n\n+/).map(x=>'<p>'+esc(x)+'</p>').join('');
export function card(d,w){const title='<h3>'+esc(w.name)+'</h3>',plan=w.plan?'<h4>План</h4><ol>'+w.plan.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'';
 if(d.id==='izlozheniya')return title+'<p class="hint">'+w.klass+' класс · '+obyom(w.count)+' · '+esc(w.kind)+'</p><p><b>Задание:</b> '+esc(w.assignment)+'</p>'+paragraphs(w.text)+plan+'<p><b>Опорные слова:</b> '+esc(w.words)+'</p><p><b>Трудные слова:</b> '+esc(w.hard)+'</p>'+(w.example?'<details class="bukva"><summary>Образец после самостоятельной работы · '+obyom(w.exampleCount)+'</summary>'+paragraphs(w.example)+'</details>':'');
 if(d.id==='kontrolnoe-spisyvanie')return title+'<p class="hint">'+w.klass+' класс · '+obyom(w.count)+' · '+esc(w.season)+'</p>'+paragraphs(w.text)+'<h4>Задания</h4><ol>'+w.tasks.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><details class="bukva"><summary>Ответы</summary><ol>'+w.answers.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></details>';
 return title+plan+'<p><b>Слова-помощники:</b> '+esc(w.words)+'</p><h4>Вопросы</h4><ul>'+w.questions.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><details class="bukva"><summary>Пример для 2 класса · '+obyom(w.smallCount)+'</summary>'+paragraphs(w.small)+'</details><details class="bukva"><summary>Пример для 3–4 класса · '+obyom(w.longCount)+'</summary>'+paragraphs(w.long)+'</details><p><b>Напиши по-своему:</b> '+esc(w.tip)+'</p>';
}
