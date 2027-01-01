import { gotovo } from './engine/zadachka.js';
const bank=[
 {
  "id": "1",
  "qs": [
   {
    "word": "лиса",
    "answers": [
     "ли-са"
    ],
    "options": []
   },
   {
    "word": "зима",
    "answers": [
     "зи-ма"
    ],
    "options": []
   },
   {
    "word": "трава",
    "answers": [
     "тра-ва"
    ],
    "options": []
   },
   {
    "word": "книга",
    "answers": [
     "кни-га"
    ],
    "options": []
   },
   {
    "word": "петух",
    "answers": [
     "пе-тух"
    ],
    "options": []
   },
   {
    "word": "море",
    "answers": [
     "мо-ре"
    ],
    "options": []
   },
   {
    "word": "рыба",
    "answers": [
     "ры-ба"
    ],
    "options": []
   },
   {
    "word": "шуба",
    "answers": [
     "шу-ба"
    ],
    "options": []
   },
   {
    "word": "газета",
    "answers": [
     "га-зета",
     "газе-та"
    ],
    "options": []
   },
   {
    "word": "берёза",
    "answers": [
     "бе-рёза",
     "берё-за"
    ],
    "options": []
   }
  ]
 },
 {
  "id": "2",
  "qs": [
   {
    "word": "кот",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "стол",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "аист",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "осень",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "яма",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "тень",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "утюг",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "улица",
    "answers": [
     "ули-ца"
    ],
    "options": []
   },
   {
    "word": "орёл",
    "answers": [
     "нельзя"
    ],
    "options": []
   },
   {
    "word": "юла",
    "answers": [
     "нельзя"
    ],
    "options": []
   }
  ]
 },
 {
  "id": "3",
  "qs": [
   {
    "word": "гайка",
    "answers": [
     "гай-ка"
    ],
    "options": []
   },
   {
    "word": "двойка",
    "answers": [
     "двой-ка"
    ],
    "options": []
   },
   {
    "word": "пойма",
    "answers": [
     "пой-ма"
    ],
    "options": []
   },
   {
    "word": "чайник",
    "answers": [
     "чай-ник"
    ],
    "options": []
   },
   {
    "word": "лейка",
    "answers": [
     "лей-ка"
    ],
    "options": []
   },
   {
    "word": "мойка",
    "answers": [
     "мой-ка"
    ],
    "options": []
   },
   {
    "word": "рейка",
    "answers": [
     "рей-ка"
    ],
    "options": []
   },
   {
    "word": "сойка",
    "answers": [
     "сой-ка"
    ],
    "options": []
   },
   {
    "word": "сарай",
    "answers": [
     "са-рай"
    ],
    "options": []
   },
   {
    "word": "линейка",
    "answers": [
     "ли-нейка",
     "линей-ка"
    ],
    "options": []
   }
  ]
 },
 {
  "id": "4",
  "qs": [
   {
    "word": "пальто",
    "answers": [
     "паль-то"
    ],
    "options": [
     "паль-то",
     "пал-ьто",
     "пальт-о"
    ]
   },
   {
    "word": "коньки",
    "answers": [
     "конь-ки"
    ],
    "options": [
     "кон-ьки",
     "конь-ки",
     "коньк-и"
    ]
   },
   {
    "word": "письмо",
    "answers": [
     "пись-мо"
    ],
    "options": [
     "пис-ьмо",
     "письм-о",
     "пись-мо"
    ]
   },
   {
    "word": "горький",
    "answers": [
     "горь-кий"
    ],
    "options": [
     "горь-кий",
     "гор-ький",
     "горьк-ий"
    ]
   },
   {
    "word": "деньги",
    "answers": [
     "день-ги"
    ],
    "options": [
     "ден-ьги",
     "день-ги",
     "деньг-и"
    ]
   },
   {
    "word": "платье",
    "answers": [
     "пла-тье"
    ],
    "options": [
     "плат-ье",
     "плать-е",
     "пла-тье"
    ]
   },
   {
    "word": "семья",
    "answers": [
     "се-мья"
    ],
    "options": [
     "се-мья",
     "сем-ья",
     "семь-я"
    ]
   },
   {
    "word": "вьюга",
    "answers": [
     "вью-га"
    ],
    "options": [
     "вь-юга",
     "вью-га",
     "вьюг-а"
    ]
   },
   {
    "word": "объём",
    "answers": [
     "объ-ём"
    ],
    "options": [
     "об-ъём",
     "о-бъём",
     "объ-ём"
    ]
   },
   {
    "word": "объезд",
    "answers": [
     "объ-езд"
    ],
    "options": [
     "объ-езд",
     "об-ъезд",
     "объе-зд"
    ]
   }
  ]
 },
 {
  "id": "5",
  "qs": [
   {
    "word": "ванна",
    "answers": [
     "ван-на"
    ],
    "options": []
   },
   {
    "word": "касса",
    "answers": [
     "кас-са"
    ],
    "options": []
   },
   {
    "word": "масса",
    "answers": [
     "мас-са"
    ],
    "options": []
   },
   {
    "word": "тонна",
    "answers": [
     "тон-на"
    ],
    "options": []
   },
   {
    "word": "группа",
    "answers": [
     "груп-па"
    ],
    "options": []
   },
   {
    "word": "сумма",
    "answers": [
     "сум-ма"
    ],
    "options": []
   },
   {
    "word": "пицца",
    "answers": [
     "пиц-ца"
    ],
    "options": []
   },
   {
    "word": "шоссе",
    "answers": [
     "шос-се"
    ],
    "options": []
   },
   {
    "word": "суббота",
    "answers": [
     "суб-бота",
     "суббо-та"
    ],
    "options": []
   },
   {
    "word": "аллея",
    "answers": [
     "ал-лея"
    ],
    "options": []
   }
  ]
 },
 {
  "id": "6",
  "qs": [
   {
    "word": "сестра",
    "answers": [
     "се-стра",
     "сес-тра",
     "сест-ра"
    ],
    "options": []
   },
   {
    "word": "игра",
    "answers": [
     "иг-ра"
    ],
    "options": []
   },
   {
    "word": "космос",
    "answers": [
     "ко-смос",
     "кос-мос"
    ],
    "options": []
   },
   {
    "word": "утка",
    "answers": [
     "ут-ка"
    ],
    "options": []
   },
   {
    "word": "весна",
    "answers": [
     "ве-сна",
     "вес-на"
    ],
    "options": []
   },
   {
    "word": "кресло",
    "answers": [
     "кре-сло",
     "крес-ло"
    ],
    "options": []
   },
   {
    "word": "линия",
    "answers": [
     "ли-ния"
    ],
    "options": []
   },
   {
    "word": "погода",
    "answers": [
     "по-года",
     "пого-да"
    ],
    "options": []
   },
   {
    "word": "собака",
    "answers": [
     "со-бака",
     "соба-ка"
    ],
    "options": []
   },
   {
    "word": "огурец",
    "answers": [
     "огу-рец"
    ],
    "options": []
   }
  ]
 }
];
function norm(s){return s.toLowerCase().trim().replace(/[‐‑‒–\u2014−]/g,'-').replace(/\s*-\s*/g,'-');}
function answers(s){return [...new Set(s.split(/[,;\n]+/).map(norm).filter(Boolean))];}
const root=document.getElementById('perenos');
if(root){
 const box=document.getElementById('perenos-filter');
 const select=document.createElement('select');select.id='perenos-choice';
 const label=document.createElement('label');label.htmlFor=select.id;label.textContent='Выберите упражнение';
 const articles=[...root.querySelectorAll('[data-set]')];
 const all=document.createElement('option');all.value='all';all.textContent='Все упражнения';select.append(all);
 for(const a of articles){const o=document.createElement('option');o.value=a.dataset.set;o.textContent=a.querySelector('h3').textContent;select.append(o);}
 for(const a of articles){
  const m=bank.find(b=>b.id===a.dataset.set), fields=[];
  const entries=[...a.querySelectorAll('.perenos-entry')];
  for(let j=0;j<entries.length;j++){
   const q=m.qs[j],row=entries[j],control=document.createElement(q.options.length?'select':'input');
   control.setAttribute('aria-label','Ответ: '+q.word);control.autocomplete='off';
   if(q.options.length){const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Выберите перенос';control.append(placeholder);for(const value of q.options){const o=document.createElement('option');o.value=value;o.textContent=value;control.append(o);}}
   else{control.type='text';control.maxLength=120;control.spellcheck=false;control.placeholder='Ваш ответ';}
   const msg=document.createElement('p');msg.className='perenos-msg';msg.setAttribute('aria-live','polite');
   row.append(control,msg);fields.push({control,msg,q});
  }
  const panel=a.querySelector('.perenos-check'),button=document.createElement('button'),reset=document.createElement('button'),status=document.createElement('p');
  button.type=reset.type='button';button.className='btn';reset.className='btn';button.textContent='Проверить ответы';reset.textContent='Начать заново';status.setAttribute('role','status');
  panel.append(button,reset,status);
  button.addEventListener('click',()=>{let n=0;
   for(const {control,msg,q} of fields){
    const got=answers(control.value),want=q.answers.map(norm);
    const ok=got.length===want.length && want.every(x=>got.includes(x));
    if(ok)n++;
    msg.textContent=ok?'Верно':got.length===0?'Нет ответа':'Проверьте ответ'+(want.length>1?': вариантов '+want.length:'.');
   }
   status.textContent='Верно '+n+' из '+fields.length;
  });
  reset.addEventListener('click',()=>{for(const {control,msg} of fields){control.value='';msg.textContent='';}status.textContent='';a.querySelector('details').open=false;});
 }
 box.append(label,select);
 select.addEventListener('change',()=>{for(const a of articles)a.hidden=select.value!=='all'&&a.dataset.set!==select.value;});
 gotovo('perenos');
}
