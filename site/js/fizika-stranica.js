// «Формулы по физике»: выбрать формулу, выразить нужную величину, посчитать по шагам; задачи для проверки.
import { FORMULY, html, mozhno, obrazec, prosto, reshit, verno, zadacha } from './engine/fizika.js';
import { esc } from './engine/schet.js';

if (typeof document !== 'undefined' && document.getElementById('fizika')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js');
  const el = (id) => document.getElementById(`fz-${id}`);
  const page = document.getElementById('fizika'); let F; let znach;
  const chto = () => el('chto').value;
  function schitat() {
    const dano = {}; el('polya').querySelectorAll('input').forEach((i) => { dano[i.dataset.b] = i.value; znach[i.dataset.b] = i.value; });
    let o; try { const r = reshit(F, chto(), dano); o = `<p class="sk-itogo"><b>${esc(r.otvet)}</b></p><ol class="sk-shagi">${r.shagi.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`; } catch (e) { o = `<p>${esc(e.message)}</p>`; }
    el('out').innerHTML = `<p>${html(F, chto())}</p>${o}`;
  }
  function polya() {
    el('polya').innerHTML = Object.entries(F.bukvy).filter(([b, o]) => b !== chto() && o.po !== '=').map(([b, o]) => `<label>${prosto(b)} – ${o.im}${o.ed ? `, ${o.ed}` : ''} <input type="text" data-b="${b}" value="${esc(znach[b])}" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label>`).join('');
    schitat();
  }
  function vybrat(id) {
    F = FORMULY.find((q) => q.id === id) ?? FORMULY[0]; znach = obrazec(F); el('formula').value = F.id;
    el('chto').innerHTML = mozhno(F).map((b) => `<option value="${b}">${prosto(b)} – ${F.bukvy[b].im}</option>`).join(''); polya();
  }
  el('formula').addEventListener('change', () => { schitaem('fizika'); vybrat(el('formula').value); });
  el('chto').addEventListener('change', () => { schitaem('fizika'); polya(); });
  el('polya').addEventListener('input', () => { schitaem('fizika'); schitat(); });
  page.querySelectorAll('button[data-f]').forEach((b) => b.addEventListener('click', () => { schitaem('fizika'); vybrat(b.dataset.f); document.getElementById('kalkulyator').scrollIntoView(); }));
  const novaya = zadachka(el('quiz'), 'fizika', () => {
    const q = zadacha(Math.random, Number(el('klass').value));
    return { vopros: `<p><b>${esc(q.F.n)}.</b> Дано: ${esc(q.tekst)}. Что найти: ${esc(q.chto)}${q.ed ? ` в ${esc(q.ed)}` : ''}.</p>`, verno: (t) => verno(t, q.y, q.ed), otvet: esc(q.otvet), razbor: `<ol class="sk-shagi">${q.shagi.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` };
  }, 'число, можно с единицей; g = 10 Н/кг');
  el('klass').addEventListener('change', () => novaya());
  vybrat('skorost'); gotovo('fizika');
}
