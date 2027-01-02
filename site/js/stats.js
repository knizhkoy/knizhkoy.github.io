// Статистика: Яндекс Метрика работает сразу; строка внизу страницы только сообщает об этом («Понятно»).
// Отключить статистику на своём устройстве можно на странице «Конфиденциальность» — тогда счётчик
// не загружается вовсе. Файлы и их имена в Метрику не попадают никогда.
// Выбор хранится в браузере (localStorage): 'no' — статистика отключена, 'ok'/'yes' — плашку уже видели.

export const COUNTER = 114996342;
const KEY = 'knizhkoy-cookie';

function choice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function remember(value) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* приватный режим — спросим в следующий раз */
  }
}

// Вебвизор показывает, где человек запутался, но не то, что он принёс: имена файлов, страницы, фото
// и вписанные слова он не записывает — таков смысл этих двух классов у Метрики. Новое место с личным — сюда.
export const LICHNOE =
  '#file-info, #error, #images, #preview, #fold, #open-last, #memo, #check-text, #tpl-title, #tpl-author, ' +
  '#name-form, #name-view, #gramota, #pismo, #nadpis, #foto, #foto-view, #drevo, #titul, #ramki, #gost, #proekt, #proekt-view, #semya, #semya-view, #gerb, #gerb-view, #foto-ramka, #valentinka, #v-scena, #korobka, #igra, #generator, #generator-view, #sostavitel, #sostavitel-view, #raschet, #nebo-data, #nebo-krugi, #kopiya, #slova-form, #shifr-form, #spell-form, #spell-view, #igra-alf, #slovar, #slovar-form, #diktant, #chtenie, .sostav, #sostav-form, #fonetika-form, #proverka-form, #dnevnik, #cr-poisk, #cr-karta, #mr-form, #mr-itog, #rp-form, #chasti-form, #lx-poisk, #lx-karta, #sb-forma, #sb-karta, #mt-form, #mt-itog, #rimskie, #chislitelnye, #proizv, #proizv-raschet, #proizv-list, #vostochnyy, .mt-verh, #mt-massa, #strany, #angl, #gram, #okr, #mir, #harakter, #ocenki, #srednee, #sistemy, #diskriminant, #pifagor, #istinnost, #ploshchad, #krug, #prostye, #sluchay, #belka, #pingvin, #raskraskicvety, #raskraskifrukti, #raskraskimorskie, #raskraskipticy, #raskrbabochki, #raskrdomzhiv, #raskrleszveri, #raskrtransport, #raskrzimscen, #risunokcherep, #risunokdereva, #risunokdomika, #risunokgriba, #risunokgrushi, #risunokkaktus, #risunokkeks, #risunokklubniki, #risunokkorablika, #risunokkorony, #risunokkorov, #risunokluny, #risunoklyag, #risunokmishki, #risunokmorozh, #risunokoblaka, #risunokparov, #risunokpchely, #risunokradugi, #risunokromashki, #risunokrozy, #risunoksamoletya, #risunokserdechka, #risunokshara, #risunokshchen, #risunoksinicy, #risunoksnegovika, #risunoksolnca, #risunoktorta, #risunoktulpana, #risunokulitki, #risunokvishni, #risunokyabloka, #risunokzayca, #risunokzontika, #risunokzvezdy, #snegir, #amur, #antiteza, #asteroidy, #atmosdavlenie, #atmososadki, #ayvazovskiy, #azimut, #bah, #barto, #bashmachok, #baykal, #bazhov, #berezapovislaya, #bering, #bethoven, #bianki, #blok, #bogorod, #bryullov, #bumagadeti, #bunin, #caspiy, #cena3, #chaykovskiy, #chernoe, #chislobukv, #chislovoyluch, #chukovskiy, #deleniedrobey, #dezhnev, #dialektizmy, #dialogimonolog, #doli3, #don, #dopolnenie, #dostoevsky, #dragunskiy, #dubcheresh, #dyhanierasteniy, #dymkovskaya, #edinicyvremeni, #egipet, #elbrus, #elobykn, #enisey, #epitet, #fet, #fevrlazur, #filimonovskaya, #gagarin, #garshin, #geogobolochka, #geokoordinaty, #giperbola, #glinka, #gorkiy, #gorodeckaya, #gorodnichiy, #gradusnayaset, #gramzad2, #gramzad3, #gramzad4, #gramzad5, #greciya, #grinev, #gzhel, #hlestakov, #hohloma, #indiya, #izverzhenie, #kalan, #kargopolskaya, #kartondeti, #kitay, #kklenobl, #kkmosobl, #kkrostov, #kksverdl, #kolumb, #komety, #koordinatpryam, #kramskoy, #krasnayabash, #krasnayatatar, #krasnyyvolk, #krugdiagramma, #krugokruzh, #kruzhevnica, #kuindzhi, #kuprin, #kustodiev, #kutuzov, #ladoga, #ledniki, #ledohod, #leksznach, #lena, #leopard, #les4, #levitan, #lotos, #lug4, #luna, #magellan, #mars, #marshak, #maslenica, #masshtab, #matdikt1, #matdikt2, #matdikt3, #matdikt4, #matskazka, #mayakovsky, #mendeleevbio, #merkuriy, #metafora, #meteory, #mezenskaya, #mikrotema, #mirknig, #mnogochleny, #mnogougolnik, #mnogoznachnye, #mocart, #modamediana, #moyamama, #musorgsky, #neologizmy, #neptun, #nikitin, #nosov, #obshchiyznam, #obstoyatelstvo, #odnochleny, #oka, #okeantech, #olicetvorenie, #opisanievesny, #opisaniezimy, #opredelenie, #opylenie, #ostrovsky, #paustovskiy, #pelikan, #peremest, #perenos, #pervyysneg, #pion, #planetazemlya, #planmestnosti, #planteksta, #pochemuveter, #podelkisad, #podobnye, #podzemvody, #pogodaklimat, #polenov, #polovode, #poyasaosvesh, #prilagzagadki, #prilivy, #prishvin, #priznakivesny, #priznakizimy, #professionalizmy, #prokofiev, #proporcvd, #prorastsemyan, #pryamayaluch, #pryamoeznach, #racionalnye, #rahmaninov, #raspredel, #rastenzimoy, #ravensvo, #razlozhenie, #razmery, #rekaob, #reki, #relef, #repin, #rifma, #rimsky, #rododendron, #saltykov, #saturn, #savrasov, #saygak, #semenaraznos, #serov, #shemapredl1, #shishkin, #shopen, #shubert, #skobki, #slozheniedrobey, #smeshannyechisla, #sochetat, #sokrdrobey, #solenostvody, #solncezvezda, #soob4, #sosnaobykn, #sravnenie, #sravneniechisel, #srednyayatreug, #srednyaytrap, #sterh, #stihi23, #stihi8, #stihizima, #stolbdiagramma, #surikov, #suvorov, #sviridov, #svoystvodrobi, #svyazslov, #svyazteksta, #tablicachastot, #temaimysl, #tereshkova, #terminyrya, #tis, #tverdmyag, #umnozheniedrobey, #uran, #ustarevshie, #vaskodagama, #vasnecov, #venera, #vesennmesyacy, #vidydrobey, #vidyoblakov, #vidyopredeleniy, #vlazhnost, #vodoem4, #volga, #vratar, #vremya4, #vremyapochasam, #vrubel, #vtorostep, #vyhuhol, #vyvetrivanie, #yupiter, #zagadkizima, #zaimstvslova, #zatmeniya, #zemletryasenie, #zhargonizmy, #zhenshen, #zhivotzimoy, #zhostovskaya, #zimnieigry, #zimniemesyacy, #zimniepodelki, #zvonkgluh, #sravzad, #syuzhet, #baboch, #cvetok, #ezhik, #kosmod, #mashina, #rybka, #sova, #scfevr, #scmart, #zverkk, #biogp2, #ruszad, #zadleto, #sochkar, #scdrozh, #biogp, #slv56, #izl56, #izl78, #szhizl, #geok57, #geok89, #biok89, #obsk89, #konrus79, #dikt89, #soch89, #test9, #testlit, #istk56, #biok57, #trangl, #tranmat, #soob78, #klchas, #rasang, #istk79, #tranrus, #logz, #smk78, #zadfiz78, #zadgeo79, #testfiz, #testhim, #ogeist, #krat, #egeist, #stih, #hargr, #konr9, #sochege, #posob, #itogsoch, #vyust, #promat, #karmat, #konr1, #engrl, #egefiz, #snoch, #smk56, #konr78, #podsh, #sochoge, #rlst57, #konr56, #soch57, #dikt57, #samkl, #egeobs, #soob56, #prim56, #slvkl, #ogeang, #dikt1, #rabcht, #okrkl, #karrus, #konrab, #sochkl, #zad56, #zadk1, #skazki, #chtkl, #ogerus, #egebio, #egehim, #egegeo, #egeang, #vprinf7, #vprhim8, #vprlit, #primkl, #vprang58, #soobkl, #egerus, #rablist, #zadkl, #prnach, #vpru5, #vpru6, #vprist8, #vpru8, #vpru7, #itsob, #ogehim, #vprbio7, #vprbio6, #vprbio5, #vprgeo7, #semslo, #podzas, #vprbio8, #vprist7, #vprgeo5, #tvorpro, #vprist5, #vprkl, #vprgeo6, #zapov, #bogat, #vprgeo8, #vprist6, #ogemat, #egeprof, #ogefiz, #vprfiz7, #egeinf, #vprfiz8, #ogebio, #ogeobs, #ogegeo, #ogebal, #vpr27, #vprma8, #egebaz, #vprma7, #rasoge, #vprinf8, #ogeinf, #indpro, #vprma5, #vprma6, #voenpen, #proeng, #izm27, #srokot, #kanik, #patent, #pr1kl, #erud, #otlonl, #moshk, #ptizim, #maloro, #raznop, #temypr, #rasslo, #kkros, #matkap, #tem59, #zashpro, #malysh, #pmin, #penal, #usn, #mrot, #zvonki, #indpen, #nalogi, #kkmira, #gtext, #kproc, #skf, #pasy, #test6, #test7, #test8, #testist, #detig, #zarpl, #risov, #testan, #alim, #beton, #testbio, #dekret, #testgeo, #testobsh, #plitka, #testinf, #sekun, #dvoih, #saper, #topl, #balege, #vznos, #plosch, #igonl, #pazl, #shar, #pyat, #piano, #rostves, #osago, #transp, #nalvkl, #test5, #durak, #solit, #kdrob, #epos, #kalor, #berem, #gospo, #dosr, #krosson, #skanv, #triryad, #ipot, #uvol, #konv, #pens, #zmey, #kosyn, #pauk, #madzh, #slova, #ugad, #pechat, #dvatysh, #peni, #otpusk, #boln, #ndfl, #nardy, #imt, #krest, #futbol, #loto, #matr, #morboy, #translit, #shtrih, #domino, #vremya, #let, #lozhka, #koleso, #kalk, #kredit, #shahm, #shashk, #oboi, #voley, #basket, #vklad, #tsya, #nds, #morze, #qr, #parol, #obos, #chast, #stazh, #obrash, #zodiak, #grech, #formpl, #razm, #sech, #portfolio, #neglag, #virus, #dney, #vitam, #zemlya, #chetyr, #linza, #nakl, #kalprir, #trform, #okrug, #pochva, #plody, #matrebus, #udareniya, #teorsin, #davl, #vpokr, #modul, #slozhenie, #vidtr, #gorizont, #pryam4, #myagkiy, #dlvolny, #glavchl, #pristavki, #simvoly, #ostatok, #kartochki, #taymer, #razryady, #treugly, #gidroliz, #tok, #tire, #lin, #ugly, #mol, #gazy, #soed, #kb, #kulon, #kisl, #koord, #atom, #cher, #ion, #alk, #prl, #vst, #mdn, #pn, #mp, #ps, #sv, #up, #pb, #us, #sl, #mr, #im, #md, #ty, #en, #tp, #hs, #ar, #nw, #sz, #kl, #nt, #pl, #pu, #ot, #vt, #om, #obyom, #vpisannyy, #trenie, #bissektrisa, #trapeciya, #oksidy, #ravnobed, #romb, #pryamoug, #elektrony, #trig-ur, #ovr, #kosinusy, #veroyatnost, #vektory, #podobie, #parallelogramm, #grafik, #okislenie, #sistema, #neravenstvo, #progressiya, #stepeni, #treugolniki, #valentnost, #massa-stranica, #fizika, #trig, #vremgl, #poryadok, #logarifmy, #proizvodnaya, #koren, #deeproborot, #slovosoch, #prilag, #nnn, #odnosostav, #mestoim, #narechie, #sozvezdiya, #paronimy, #prichoborot, #odnokor, #vpr, #teksty, #podpis-otkrytki, #znaki, #stolbik, #pr-interaktiv, #desyatichnye, #perimetr, #edinicy, #nod-nok, #delimost, #kvadraty, #fsu-page, #dvizhenie, #sklonenie, #spryazhenie, #glagoly, #rastvorimost, #leksika-form, .gramota-view, .nadpis-view';

let loaded = false;
function loadMetrika() {
  if (loaded || location.protocol === 'file:') return;
  loaded = true;
  document.querySelectorAll(LICHNOE).forEach((el) => el.classList.add('ym-hide-content', 'ym-disable-keys'));
  window.ym =
    window.ym ||
    function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
  window.ym.l = Date.now();
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://mc.yandex.ru/metrika/tag.js?id=${COUNTER}`;
  document.head.append(s);
  window.ym(COUNTER, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true,
  });
}

/** Отметить цель в Метрике (если посетитель согласился). Имена файлов сюда не передаём. */
export function goal(name, params) {
  if (loaded && window.ym) window.ym(COUNTER, 'reachGoal', name, params);
}

function privacyHref() {
  const logo = document.querySelector('.logo');
  return new URL('konfidencialnost/', logo ? logo.href : location.href).href;
}

function showBanner() {
  if (document.querySelector('.cookie')) return;
  const box = document.createElement('div');
  box.className = 'cookie';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Cookie и статистика');
  box.innerHTML =
    `<p>Сайт использует cookie и Яндекс Метрику для статистики. Ваши файлы никуда не отправляются. <a href="${privacyHref()}">Подробнее</a></p>` +
    '<div class="cookie-btns"><button type="button" class="btn primary" data-c="ok">Понятно</button></div>';
  const close = () => box.remove();
  box.addEventListener('click', (e) => {
    if (!e.target.closest('[data-c]')) return;
    // Статистику могли отключить в другой вкладке, пока здесь висела плашка, — «Понятно» её не включает.
    if (choice() !== 'no') remember('ok');
    close();
  });
  // Отключили или закрыли плашку в другой вкладке — убираем и здесь.
  addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) close();
  });
  document.querySelector('.foot').before(box); // в потоке страницы: поверх кнопок не ложится
}

/** Для страницы «Конфиденциальность»: подпись ссылки «отключить / включить статистику». */
function syncToggle() {
  const off = choice() === 'no';
  for (const a of document.querySelectorAll('[data-cookie-toggle]')) {
    a.textContent = off ? 'Включить статистику обратно' : 'Отключить статистику на этом устройстве';
  }
  for (const s of document.querySelectorAll('[data-cookie-state]')) {
    s.textContent = off ? 'Сейчас статистика на этом устройстве отключена.' : 'Сейчас статистика включена.';
  }
}

function whenReady(fn) {
  if (document.body) fn();
  else document.addEventListener('DOMContentLoaded', fn);
}

if (choice() !== 'no') loadMetrika();
if (!choice()) whenReady(showBanner);
whenReady(syncToggle);

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-cookie-toggle]')) {
    e.preventDefault();
    remember(choice() === 'no' ? 'ok' : 'no');
    location.reload(); // счётчик загружается или перестаёт загружаться с новой страницы
  }
});
