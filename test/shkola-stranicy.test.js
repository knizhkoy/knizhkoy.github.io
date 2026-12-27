import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { imena } from '../site/js/engine/sluchay.js';

// Минимальная модель полей, кнопок и формы тренажёра. Аналитика отключена.
class Pole {
  constructor(value = '') {
    this.value = value;
    this.dataset = {};
    this.listeners = {};
    this.parts = {};
    this.children = [];
  }
  set innerHTML(s) {
    this.html = s;
    this.children = [...s.matchAll(/<(?:input|button) [^>]*>/g)].map(([t]) => {
      const el = new Pole(t.match(/value="([^"]*)"/)?.[1] || '');
      el.dataset.n = t.match(/data-n="(\d+)"/)?.[1];
      return el;
    });
  }
  get innerHTML() { return this.html; }
  setAttribute() {}
  focus() {}
  setSelectionRange() {}
  querySelector(s) { return this.parts[s] ??= new Pole(); }
  querySelectorAll() { return this.children; }
  addEventListener(name, f) { this.listeners[name] = f; }
  fire(name, dataset = {}, textContent = '') {
    this.listeners[name]({ preventDefault() {}, target: { closest: () => ({ dataset, textContent }) } });
  }
  input(v) { this.value = v; this.fire('input'); }
  answer(s) {
    this.querySelector('input').value = s;
    this.querySelector('form').fire('submit');
    return this.querySelector('.sk-itog').className === 'sk-itog da';
  }
}

let id = 0;
async function stranica(t, name, values, random = []) {
  const hook = registerHooks({resolve(s, ctx, next) {
    if (s.endsWith('/stats.js')) return {shortCircuit:true, url:'data:text/javascript,export const goal=()=>{}'};
    return next(s, ctx);
  }});
  const polya = {};
  const get = (k) => polya[k] ??= new Pole(values[k]);
  const at = Array.prototype.at;
  t.after(() => { hook.deregister(); delete globalThis.document; delete globalThis.location; });
  globalThis.document = {getElementById:get};
  globalThis.location = {hash:''};
  if (name === 'ploshchad') get(name).dataset.figura = 'treugolnik';
  t.mock.method(Math, 'random', () => random.shift() ?? 0);
  try {
    Array.prototype.at = undefined;
    await import('../site/js/'+name+'-stranica.js?test='+ ++id);
  } finally { Array.prototype.at = at; }
  assert.equal(get(name === 'okruzhnost' ? 'krug' : name).dataset.gotovo,'1');
  return get;
}

test('1. Три точки на одной прямой при первом запуске тренажёра', async (t) => {
  const get = await stranica(t,'ploshchad',{'pl-chto':'ah','po-chto':'h','pd-chto':'par'},[.99,0,0,0,0,0,.99,.99,0]);
  const z = get('pl-zadacha');
  assert.match(z.querySelector('.sk-vopros').innerHTML, /A\(−4; −3\).*B\(2; 1\).*C\(5; 4\)/);
  assert.ok(z.answer('3'));
});

test('24, 84. Пропущенный коэффициент и явный ноль', async (t) => {
  const get = await stranica(t,'diskriminant',{'dk-a':'1','dk-b':'-5','dk-c':'6'});
  assert.match(get('dk-otvet').innerHTML,/x₁ = 2; x₂ = 3/);
  for (const k of ['dk-a','dk-b','dk-c']) {
    get(k).input('');
    assert.doesNotMatch(get('dk-otvet').innerHTML,/dk-itog/);
    get(k).input('0');
  }
  assert.match(get('dk-otvet').innerHTML,/Подходит любое число/);
});

test('29–32, 84. Итог среднего появляется только для всего ряда', async (t) => {
  const get = await stranica(t,'srednee',{'sr-vvod':'1;− 2','sr-cel':'3'});
  const o = get('sr-otvet');
  assert.match(o.innerHTML,/id="sr-srednee">−0,5</);
  for (const s of ['1/0 4','5 −','2 мусор 3']) {
    get('sr-vvod').input(s);
    assert.doesNotMatch(o.innerHTML,/sr-srednee/);
    assert.equal(get('sr-eshche').innerHTML,'');
  }
  for (const [s, m] of [['1 / 3','≈ 0,3333'],['0,00001','0,00001'],['0 '.repeat(200)+'201','1']]) {
    get('sr-vvod').input(s);
    assert.ok(o.innerHTML.includes('id="sr-srednee">'+m+'</b>'));
  }
});

test('37–40, 84. Обмен сохраняет число или оставляет все поля без изменений', async (t) => {
  const get = await stranica(t,'sistemy',{'ss-iz':'10','ss-v':'2','ss-chislo':'0,0001',
    'sd-osn':'2','sd-znak':'+','sd-a':'11','sd-b':'1','ss-uroven':'1'});
  assert.match(get('sd-otvet').innerHTML,/100/);
  assert.match(get('sch-otvet').innerHTML,/первые 12/);
  const polya = ['ss-iz','ss-v','ss-chislo'].map(get);
  for (const a of [['10','2','0,1'],['10','2','0,0001'],['16','2','F'.repeat(13)],['2','10','9'],['10','2','-5']]) {
    polya.forEach((p,i) => { p.value = a[i]; });
    get('ss-pomenyat').fire('click');
    assert.deepEqual(polya.map((p) => p.value), a[2] === '-5' ? ['2','10','−101'] : a);
  }
  get('ss-v').input('2');
  get('ss-chislo').input('1');
  for (const [osn,s] of [['4','две двоичные цифры'],['32','пять двоичных цифр']]) {
    get('ss-iz').input(osn);
    assert.ok(get('sch-otvet').innerHTML.includes(s));
  }
});

test('43, 46. Малые катеты, точный периметр и единицы в ответе', async (t) => {
  const a = '0,000000000001';
  const get = await stranica(t,'pifagor',{'pf-1':a,'pf-2':a,'pf-chto':'c'},[0,.99]);
  const o = get('pf-otvet');
  assert.match(o.innerHTML,/a · b : 2 ≈ 0,0{24}5\. Периметр ≈ 0,0{11}341/);
  get('pf-1').input('3'); get('pf-2').input('4');
  assert.match(o.innerHTML,/a · b : 2 = 6\. Периметр = 12/);
  const z = get('pf-zadacha');
  assert.equal(z.answer('5 кг'),false); assert.equal(z.answer('5 дм'),false);
  assert.equal(z.answer('5 см '),true);
});

test('47–49, 52. Знаки равенства и приближения на странице окружности', async (t) => {
  const get = await stranica(t,'okruzhnost',{'kr-chto':'r','kr-1':'5','kr-pi':'314','ks-1':'6','ks-2':'60','kk-1':'5','kk-2':'3'});
  const o = get('kr-otvet');
  assert.match(o.innerHTML,/Диаметр d =/);
  assert.match(o.innerHTML,/Длина окружности C ≈/);
  assert.match(get('ks-otvet').innerHTML,/Площадь сектора ≈/);
  assert.match(get('kk-otvet').innerHTML,/Площадь кольца ≈/);
  get('kr-pi').input('pi');
  assert.match(o.innerHTML,/C = 10π, S = 25π/);
  get('kr-chto').input('C'); get('kr-1').input('10');
  assert.match(o.innerHTML,/S = C² .*7,96/);
  get('kr-chto').input('S'); get('kr-1').input('0,000001');
  assert.doesNotMatch(o.innerHTML,/√0 |≈ 0<|NaN/);
});

test('56–58, 61–62, 65. Разложение, ручное решето и смена границ', async (t) => {
  const get = await stranica(t,'prostye',{'pr-1':'97','po-1':'1','po-2':'100'},[.99,0]);
  const z = get('pr-zadacha');
  assert.match(z.querySelector('.sk-vopros').innerHTML,/число 12 /);
  for (const s of ['2+2+3','-2 · -2 · 3','4 * 3','2 слова 2 3','2.2.3','2*2**3','9'.repeat(55)+' 2']) assert.equal(z.answer(s),false,s);
  for (const s of ['2 2 3','3 × 2 * 2','2·2·3']) assert.ok(z.answer(s),s);
  assert.match(get('pr-otvet').innerHTML,/9² ≤ 97 &lt; 10²/);
  const set = get('re-setka');
  set.fire('click',{n:'7'});
  assert.notEqual(set.children[6].className,'x');
  assert.match(get('re-dalshe').textContent,/начиная с 4/);
  get('re-dalshe').fire('click');
  assert.equal(set.children[0].className,'ed');
  assert.equal(set.children[1].className,'p');
  assert.equal(set.children[3].className,'x');
  t.mock.timers.enable({apis:['setTimeout']});
  get('po-1').input('999999980000'); get('po-2').input('1000000000000');
  t.mock.timers.tick(100);
  get('po-1').input('90'); get('po-2').input('100');
  t.mock.timers.tick(100);
  assert.match(get('po-otvet').textContent,/Ищем/);
  t.mock.timers.tick(100);
  assert.match(get('po-otvet').innerHTML,/1 простое число.*<span>97<\/span>/);
});

const im = {'sp-imena':'Аня\nАня\nМиша','sp-chto':'vybrat','sp-skolko':'1','sl-ot':'1','sl-do':'10','sl-skolko':'1'};
test('67–69. Лимит жеребьёвки, повторы и целая запись количества', async (t) => {
  const get = await stranica(t,'sluchay',im);
  assert.match(get('sp-vsego').textContent,/повторяются/);
  const p = get('sp-imena'); const vybrat = () => get('sp-knopka').fire('click');
  get('sp-ubrat').checked = true;
  const spisok = Array.from({length:1001},(_,i) => 'имя'+(i+1)).join('\n');
  assert.equal(imena(spisok).length,1001);
  p.input(spisok);
  for (const vid of ['vybrat','poryadok','komandy']) {
    get('sp-chto').value = vid; vybrat();
    assert.match(get('sp-otvet').innerHTML,/до 1000/);
    assert.equal(p.value,spisok);
  }
  p.input(im['sp-imena']);
  for (const vid of ['komandy','vybrat']) {
    get('sp-chto').value = vid;
    for (const s of ['1.9','0x2','1e0','0','4','-1','']) {
      get('sp-skolko').value = s; vybrat();
      assert.match(get('sp-otvet').innerHTML,/целое число/);
      assert.equal(p.value,im['sp-imena']);
    }
  }
  get('sp-skolko').value = '2'; vybrat(); assert.equal(imena(p.value).length,1);
});

test('85. Без источника случайности заполнены подсказки, список сохранён', async (t) => {
  const orig = Object.getOwnPropertyDescriptor(globalThis,'crypto');
  Object.defineProperty(globalThis,'crypto',{value:undefined, configurable:true});
  t.after(() => Object.defineProperty(globalThis,'crypto',orig));
  const get = await stranica(t,'sluchay',im);
  assert.match(get('sl-otvet').innerHTML,/недоступен/);
  for (const [b,o] of [['sp','sp'],['kb','kb'],['mn','mn'],['dn','mn']]) {
    get(b+'-knopka').fire('click'); assert.match(get(o+'-otvet').innerHTML,/недоступен/);
  }
  assert.equal(get('sp-imena').value,im['sp-imena']);
});

test('80–82, 84. Константы, вставка с заменой и повторная проверка столбца', async (t) => {
  const get = await stranica(t,'istinnost',{'ti-vvod':'A и B','tr-1':'1','tr-2':'0'});
  assert.match(get('tr-otvet').innerHTML,/Первое выражение равно 1, а второе 0/);
  const v = get('ti-vvod');
  v.input(' '.repeat(199)+'A');
  get('ti-knopki').fire('click',{},'B');
  assert.equal(v.value.length,200); assert.ok(v.value.endsWith('A'));
  v.selectionStart = 199; v.selectionEnd = 200;
  get('ti-knopki').fire('click',{},'B');
  assert.equal(v.value.length,200); assert.ok(v.value.endsWith('B'));
  const click = (n) => get('tz-pole').fire('click',{n:String(n)});
  [0,0,1,1,2,3,3].forEach(click);
  get('tz-proverit').fire('click');
  assert.equal(get('tz-itog').textContent,'Всё верно!');
  click(2);
  assert.equal(get('tz-itog').textContent,''); assert.equal(get('tz-itog').className,'sk-itog');
});
