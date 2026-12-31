// Страница «ОГЭ по математике 2027»: три помощника (вариант онлайн, тренажёр по номеру, план подготовки с PDF).
import {
  GOTOVYE_VARIANTY,
  META,
  NOMERA,
  fmt,
  countFor,
  drobHtml,
  generirovatZadanie,
  ocenitVariant,
  proveritOtvet,
  sobratVariant,
  sostavitPlan,
} from './engine/ogemat.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { planSheets } from './engine/ogemat-pdf-list.js';

const $ = (id) => document.getElementById(id);
const root = $('ogemat');
const math = t => esc(String(t)).replace(/(^|[^\wа-яёА-ЯЁ/])(\d{1,4}|[a-zA-Z])\/(\d{1,4}|[a-zA-Z])(?![\wа-яёА-ЯЁ/])/g,(_,p,a,b)=>p+drobHtml(a,b)).replace(/\n/g,'<br>');
const graphic=z=>z.num===11&&z.svg?'<div class="ogemt-triple">'+[0,1,2].map(i=>z.svg.replace('viewBox="0 0 540 176"','viewBox="'+(180*i)+' 0 180 176"').replace('Три графика А, Б и В в одинаковых координатных сетках','График '+['А','Б','В'][i])).join('')+'</div>':z.svg;
const storyView=z=>'<div class="ogemt-story"><h3>'+esc(z.nazv)+'</h3><p>'+math(z.opis)+'</p><div class="ogemt-ris">'+z.svg+'</div></div>';

if (root) {
  let tekVariant = GOTOVYE_VARIANTY[0];
  let taymerId = null;
  let sekundOstalos = META.vremyaMin * 60;
  let provereno = false;
  let lastTick=Date.now(),elapsed=0;

  // --------- Таймер ---------
  function obnovitTaymer() {
    const el = $('om-taymer-tekst');
    const on = $('om-taymer-vkl')?.checked;
    if (!el) return;
    if (!on) {
      el.textContent = 'Таймер выключен';
      return;
    }
    const ch = Math.floor(sekundOstalos / 3600);
    const m = Math.floor((sekundOstalos % 3600) / 60);
    const s = sekundOstalos % 60;
    const pad = (n) => String(n).padStart(2, '0');
    el.textContent = `Осталось: ${ch}:${pad(m)}:${pad(s)}`;
  }

  function zapustitTaymer() {
    if (taymerId) clearInterval(taymerId);
    taymerId = setInterval(() => {
      const now=Date.now();if(!$('om-taymer-vkl')?.checked){lastTick=now;return;}elapsed+=Math.max(0,now-lastTick);lastTick=now;sekundOstalos=Math.max(0,META.vremyaMin*60-Math.floor(elapsed/1000));
      obnovitTaymer();
    }, 1000);
    obnovitTaymer();
  }

  // --------- Помощник 1: Вариант онлайн ---------
  function risovatVariant() {
    provereno = false;
    const box = $('om-variant-pole');
    const itog = $('om-variant-itog');
    if (!box) return;
    if (itog) itog.innerHTML = '';
    const html = tekVariant.zadaniya.map((z) => {
      const zag = `<div class="ogemt-zad-head"><b>№ ${z.num}</b> <span class="ogemt-tema">${esc(z.topic)}${z.isGeom ? ' · геометрия' : ''}</span> <span class="ogemt-ball">${z.maxBall} ${z.maxBall === 1 ? 'балл' : 'балла'}</span></div>`;
      const svg = z.svg && z.num > 5 ? `<div class="ogemt-ris">${graphic(z)}</div>` : '';
      const vop = `<p class="ogemt-vop">${math(z.vopros)}</p>`;
      let vvod = '';
      if (z.part === 1) {
        if (z.vybor) {
          vvod = `<div class="ogemt-vybor">${z.vybor.map((t, i) => `<label class="ogemt-gal"><input type="radio" name="om-q-${z.num}" value="${i + 1}"><span>${i + 1}) ${math(t)}</span></label>`).join('')}</div>`;
        } else {
          vvod = `<label class="ogemt-pole-otv">Ответ <input type="text" id="om-q-${z.num}" class="ogemt-input" autocomplete="off" spellcheck="false" maxlength="30"></label>`;
        }
      } else {
        vvod = `<div class="ogemt-part2-oc">`
          + `<label class="ogemt-pole-otv">Самооценка за решение <select id="om-b-${z.num}" class="ogemt-select">`
          + `<option value="0">0 баллов</option><option value="1">1 балл</option><option value="2">2 балла</option></select></label>`
          + `<details class="ogemt-det"><summary>Решение и критерии (смотреть после попытки)</summary>`
          + `<p><b>Ответ:</b> ${math(z.otvet)}</p>`
          + `<ol class="sk-shagi">${z.shagi.map((s) => `<li>${math(s)}</li>`).join('')}</ol>`
          + `<p class="hint">${esc(z.kriterii)}</p>${z.reshSvg?'<div class="ogemt-ris">'+z.reshSvg+'</div>':''}</details></div>`;
      }
      const hint=z.part===1?`<details class="ogemt-det"><summary>Подсказка</summary><p>${math(z.pravilo)}</p></details>`:'';
      const razb = `<div class="ogemt-razb" id="om-r-${z.num}" hidden></div>`;
      return `<article class="ogemt-zad" id="om-card-${z.num}">${zag}${svg}${vop}${vvod}${hint}${razb}</article>`;
    }).join('');
    box.innerHTML = storyView(tekVariant.syuzhet)+html;
    sekundOstalos = META.vremyaMin * 60;elapsed=0;lastTick=Date.now();
    obnovitTaymer();
  }

  function sobratOtvety() {
    const otvety1 = {};
    const balli2 = {};
    for (const z of tekVariant.zadaniya) {
      if (z.part === 1) {
        if (z.vybor) {
          const checked = root.querySelector(`input[name="om-q-${z.num}"]:checked`);
          otvety1[z.num] = checked ? checked.value : '';
        } else {
          otvety1[z.num] = $(`om-q-${z.num}`)?.value ?? '';
        }
      } else {
        balli2[z.num] = Number($(`om-b-${z.num}`)?.value ?? 0) || 0;
      }
    }
    return { otvety1, balli2 };
  }

  function proveritVariantUI() {
    schitaem('ogemat');
    provereno = true;
    const { otvety1, balli2 } = sobratOtvety();
    const res = ocenitVariant(tekVariant, otvety1, balli2);
    const itog = $('om-variant-itog');
    if (itog) {
      itog.innerHTML = `<div class="sk-itogo">Отметка (по шкале 2026 г.): <b>${res.otmetka}</b> <span>Всего: ${res.vsego} из ${META.maxBall}</span></div>`
        + `<p>Часть 1: <b>${res.chast1}</b> из 19. Часть 2 (самооценка): <b>${res.chast2}</b> из 12. Геометрия: <b>${res.geom}</b> (минимум ${META.geomMinBall}).</p>`
        + (res.prichina ? `<p class="ogemt-warn">${esc(res.prichina)}</p>` : '')
        + `<p class="hint">Шкала приведена по 2026 году, на 2027 год ещё не утверждено.</p>`;
    }
    for (const z of tekVariant.zadaniya) {
      const box = $(`om-r-${z.num}`);
      const card = $(`om-card-${z.num}`);
      if (!box || !card) continue;
      const d = res.detali.find((x) => x.num === z.num);
      card.classList.toggle('ogemt-ok', d.verno);
      card.classList.toggle('ogemt-err', z.part === 1 && !d.verno);
      if (z.part === 1) {
        box.hidden = false;
        box.innerHTML = `<p><b>${d.verno ? 'Верно (+1 балл).' : 'Ошибка (0 баллов).'}</b> Правильный ответ: <b>${math(z.otvetPokaz)}</b></p>`
          + `<p class="hint">Правило: ${math(z.pravilo)}</p>`
          + `<ol class="sk-shagi">${z.shagi.map((s) => `<li>${math(s)}</li>`).join('')}</ol>`;
      }
    }
  }

  $('om-var-select')?.addEventListener('change', (e) => {
    schitaem('ogemat');
    if(e.target.value==='new')return;
    const idx = Number(e.target.value) || 0;
    tekVariant = GOTOVYE_VARIANTY[idx] ?? GOTOVYE_VARIANTY[0];
    risovatVariant();
  });

  $('om-var-novyy')?.addEventListener('click', () => {
    schitaem('ogemat');
    const nomer = 200 + Math.floor(Math.random() * 900000);
    tekVariant = sobratVariant(nomer);
    $('om-var-select').value='new';
    risovatVariant();
  });

  $('om-var-proverit')?.addEventListener('click', proveritVariantUI);
  $('om-variant-pole')?.addEventListener('change',()=>{if(provereno)proveritVariantUI();});
  $('om-taymer-vkl')?.addEventListener('change',()=>{lastTick=Date.now();obnovitTaymer();});

  // --------- Помощник 2: Тренировка одного номера ---------
  let trNum = 6;
  let trIdx = 0;
  let trVerno = 0;
  let trVsego = 0;
  let trSchitano = false;
  let trZad = null;

  function pokazatTren() {
    trZad = generirovatZadanie(trNum, trIdx);
    trSchitano = false;
    const pole = $('om-tr-pole');
    const itog = $('om-tr-itog');
    const razb = $('om-tr-razb');
    const schet = $('om-tr-schet');
    if (schet) schet.textContent = trVsego ? `Решено верно: ${trVerno} из ${trVsego}` : 'Решите и запишите ответ';
    if (itog) { itog.textContent = ''; itog.className = 'sk-itog'; }
    if (razb) { razb.hidden = true; razb.innerHTML = ''; }
    if (!pole) return;
    let vvod = '';
    if (trZad.vybor) {
      vvod = `<div class="ogemt-vybor">${trZad.vybor.map((t, i) => `<label class="ogemt-gal"><input type="radio" name="om-tr-r" value="${i + 1}"><span>${i + 1}) ${math(t)}</span></label>`).join('')}</div>`;
    } else {
      vvod = `<label class="ogemt-pole-otv">Ваш ответ <input type="text" id="om-tr-input" class="ogemt-input" autocomplete="off" spellcheck="false" maxlength="30"></label>`;
    }
    pole.innerHTML = (trZad.story ? storyView(trZad.story) : trZad.svg ? `<div class="ogemt-ris">${graphic(trZad)}</div>` : '')
      + `<p class="ogemt-vop"><b>№ ${trZad.num}.</b> ${math(trZad.vopros)}</p>`
      + vvod + '<details class="ogemt-det"><summary>Подсказка</summary><p>'+math(trZad.pravilo)+'</p></details>';
  }

  function proveritTren() {
    schitaem('ogemat');
    if (!trZad) return;
    let vvod = '';
    if (trZad.vybor) {
      const checked = root.querySelector('input[name="om-tr-r"]:checked');
      vvod = checked ? checked.value : '';
    } else {
      vvod = $('om-tr-input')?.value ?? '';
    }
    if (!vvod.trim()) {
      $('om-tr-itog').textContent = 'Введите ответ или выберите вариант.';
      return;
    }
    const ok = proveritOtvet(vvod, trZad.otvet, [11,19].includes(trNum));
    if (!trSchitano) {
      trSchitano = true;
      trVsego += 1;
      if (ok) trVerno += 1;
    }
    const itog = $('om-tr-itog');
    itog.textContent = ok ? 'Верно!' : 'Пока нет. Проверьте вычисления или откройте разбор.';
    itog.className = `sk-itog ${ok ? 'da' : 'net'}`;
    $('om-tr-schet').textContent = `Решено верно: ${trVerno} из ${trVsego}`;
    if (ok) pokazatRazbTren();
  }

  function pokazatRazbTren() {
    if (!trZad) return;
    if (!trSchitano) {
      trSchitano = true;
      trVsego += 1;
      $('om-tr-schet').textContent = `Решено верно: ${trVerno} из ${trVsego}`;
    }
    const razb = $('om-tr-razb');
    razb.hidden = false;
    razb.innerHTML = `<p><b>Ответ:</b> ${math(trZad.otvetPokaz)}</p>`
      + `<p class="hint">Какое правило вспомнить: ${math(trZad.pravilo)}</p>`
      + `<ol class="sk-shagi">${trZad.shagi.map((s) => `<li>${math(s)}</li>`).join('')}</ol>`;
  }

  $('om-tr-nomer')?.addEventListener('change', (e) => {
    schitaem('ogemat');
    trNum = Number(e.target.value) || 6;
    trIdx = 0; trVerno=0; trVsego=0;
    pokazatTren();
  });
  $('om-tr-proverit')?.addEventListener('click', proveritTren);
  $('om-tr-pokazat')?.addEventListener('click', pokazatRazbTren);
  $('om-tr-dalshe')?.addEventListener('click', () => {
    schitaem('ogemat');
    trIdx = (trIdx + 1) % countFor(trNum);
    pokazatTren();
  });

  // --------- Помощник 3: Мой план подготовки и PDF ---------
  let tekPlan = null;

  function obnovitPlan() {
    const cel = Number($('om-plan-cel')?.value ?? 4);
    const nedel = Number($('om-plan-nedel')?.value ?? 8);
    const got = [...root.querySelectorAll('.ogemt-gotov:checked')].map((el) => Number(el.value));
    tekPlan = sostavitPlan(cel, got, nedel);
    const out = $('om-plan-otvet');
    if (!out) return;
    const pervye = tekPlan.pervyeNomera.map((x) => `№ ${x.n} (${x.short}, +${x.ball}${x.geom ? ', геом.' : ''})`).join(', ');
    const rows = tekPlan.kalendar.map((w) => `<tr><td>Нед. ${w.nedelya}</td><td>${w.temy.length ? w.temy.map((t) => `№ ${t.n} ${esc(t.short)}`).join(', ') : 'Повторение и пробник'}</td></tr>`).join('');
    out.innerHTML = `<div class="sk-itogo">Цель «${tekPlan.celOtmetka}»: <b>от ${tekPlan.nuzhnoBallov} баллов</b></div>`
      + `<p>Сейчас отмечено: <b>${tekPlan.estBallov}</b> (геометрия: ${tekPlan.estGeom}). `
      + `Рекомендуемые темы добавят <b>+${tekPlan.dobavitBallov}</b> (итого <b>${tekPlan.itogoBallov}</b>, геометрия: ${tekPlan.itogoGeom}).</p>`
      + (pervye ? `<p><b>С чего начать:</b> ${pervye}.</p>` : '<p>Нужные баллы уже набраны отмеченными номерами.</p>')
      + `<div class="sk-shirokaya"><table class="sheets ogemt-tab"><thead><tr><th>Неделя</th><th>Номера</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  $('om-plan-cel')?.addEventListener('change', () => { schitaem('ogemat'); obnovitPlan(); });
  $('om-plan-nedel')?.addEventListener('change', () => { schitaem('ogemat'); obnovitPlan(); });
  root.querySelectorAll('.ogemt-gotov').forEach((el) => {
    el.addEventListener('change', () => { schitaem('ogemat'); obnovitPlan(); });
  });

  $('om-plan-pdf')?.addEventListener('click', async () => {
    schitaem('ogemat');
    if (!tekPlan) obnovitPlan();
    const btn = $('om-plan-pdf');
    btn.disabled = true;
    try {
      const [r1, r2] = await Promise.all([
        fetch(new URL('../fonts/PTSans-Regular.ttf',import.meta.url)).then(r=>{if(!r.ok)throw Error('Шрифт не найден');return r.arrayBuffer();}),
        fetch(new URL('../fonts/PTSans-Bold.ttf',import.meta.url)).then(r=>{if(!r.ok)throw Error('Шрифт не найден');return r.arrayBuffer();}),
      ]);
      const {listyPdf}=await import('./engine/list-pdf.js');
      const {savePdf}=await import('./save-pdf.js');
      const bytes=await listyPdf(planSheets(tekPlan),[new Uint8Array(r1),new Uint8Array(r2)],'План подготовки к ОГЭ по математике');
      savePdf(bytes,'plan-oge-matematika.pdf',btn);
      $('om-plan-status').textContent='PDF готов.';
    } catch(e) { $('om-plan-status').textContent='Не удалось собрать PDF. Попробуйте ещё раз.';
    } finally {
      btn.disabled = false;
    }
  });

  // Первый показ сразу при открытии (проверки и живой ответ видны мгновенно).
  risovatVariant();
  pokazatTren();
  obnovitPlan();
  zapustitTaymer();
  gotovo('ogemat');
}
