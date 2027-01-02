// Листы тяжёлых разделов лежат во втором репозитории (knizhkoy/pdf, на сайте /pdf/<раздел>/): в первом не хватает места.
// Запускать из папки сайта после сборки такого раздела: переносит PDF, правит ссылки на страницах и список pdf-otdelno.txt.
// Потом make-katalog.mjs. Второй репозиторий отправлять раньше сайта. Старые адреса ведёт на новые site/404.html (там тот же список разделов).
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

const PDF = '../knizhkoy-pdf/';
const RAZDELY = ['raskraski', 'naydi-otlichiya', 'valentinki', 'nakleyki', 'matematicheskie-raskraski',
  'cepi-pitaniya', 'podelki-na-8-marta', 'proekt-professii', 'semeynye-tradicii', 'prirodnye-zony', 'proekt-moya-semya', 'rebusy', 'proekt-krasnaya-kniga', 'professii-dlya-detey', 'razvitie-rechi',
  'maski', 'raskraski-po-nomeram', 'soedini-po-tochkam', 'skvishi-iz-bumagi', 'cvety-iz-bumagi', 'bukvy-dlya-vyrezaniya', 'zhivotnye-severa', 'risunok-professii', 'zimuyushchie-pticy', 'risunok-k-skazke', 'pereletnye-pticy',
  'slovarnye-slova', 'poslovicy', 'zagadki', 'krossvordy', 'artikulyacionnaya-gimnastika', 'podelki-na-23-fevralya', 'podelki-na-maslenitsu', 'otkrytka-8-marta', 'origami-iz-bumagi', 'korobochka-iz-bumagi', 'konvert-iz-bumagi',
  'proekt-tayna-imeni', 'zimnie-vidy-sporta', 'dinozavry-dlya-detey', 'zhivotnye-na-angliyskom', 'detskiy-sad', 'fizminutki', 'okna-pobedy', 'gerb-semi', 'derevya-kustarniki-travy', 'gruppy-zhivotnyh', 'samoletik-iz-bumagi', 'risunok-krasnaya-kniga', 'palchikovaya-gimnastika', 'pravila-bezopasnosti-dlya-detey', 'otkrytka-23-fevralya', 'dikie-i-domashnie-zhivotnye', 'dikorastushchie-i-kulturnye-rasteniya', 'shablon-serdca', 'dorisuj', 'gerb-klassa', 'risunok-blokada-leningrada', 'morskie-obitateli', 'pismo-soldatu', 'nasekomye', 'filvordy', 'kartoteka-progulok', 'shar-iz-bumagi', 'risunok-na-8-marta', 'transport-dlya-detey', 'komnatnye-rasteniya', 'risunok-na-maslenitsu', 'ovoshchi-i-frukty-dlya-detey', 'pticy-nazvaniya-dlya-detey', 'risunok-na-23-fevralya', 'korablik-iz-bumagi', 'zhivotnye-i-ih-detenyshi', 'zhivotnye-afriki-dlya-detey', 'den-kosmonavtiki',
  'beregis-avtomobilya-2-klass', 'bessoyuznoe-slozhnoe-predlozhenie', 'chto-takoe-dengi-3-klass', 'chtoby-put-byl-schastlivym-3-klass', 'cvety-nazvaniya-dlya-detey', 'dlya-chego-nuzhna-ekonomika-3-klass', 'dni-voinskoy-slavy-rossii', 'domashnie-opasnosti-2-klass',
  'dorozhnye-znaki-3-klass', 'dostoprimechatelnosti-rossii', 'drevnyaya-rus-4-klass', 'dvenadcat-mesyacev', 'dyhanie-i-krovoobrashchenie-3-klass', 'dyhatelnaya-sistema', 'ekaterina-velikaya-4-klass', 'ekologicheskaya-bezopasnost-3-klass',
  'ekonomika-rodnogo-kraya', 'emocii-dlya-detey', 'endokrinnaya-sistema', 'esli-hochesh-byt-zdorov-2-klass', 'formy-zemnoy-poverhnosti-2-klass', 'gidrosfera', 'gornye-porody', 'gorod-na-neve-2-klass',
  'goroda-geroi', 'goroda-rossii', 'griby-siedobnye-i-yadovitye', 'harakteristika-na-rebenka', 'imya-chislitelnoe', 'imya-sushchestvitelnoe', 'kakaya-byvaet-promyshlennost-3-klass', 'klimaticheskie-poyasa',
  'krovenosnaya-sistema', 'kto-nas-zashchishchaet', 'kulikovskaya-bitva-4-klass', 'lesnye-zhivotnye-dlya-detey', 'lomonosov-4-klass', 'materiki-i-okeany', 'mir-drevnosti-4-klass', 'moskovskiy-kreml-2-klass',
  'myshcy-cheloveka', 'na-vode-i-v-lesu-2-klass', 'nashe-pitanie', 'nashi-blizhayshie-sosedi-3-klass', 'nervnaya-sistema', 'noveyshee-vremya-4-klass', 'novoe-vremya-4-klass', 'odnorodnye-chleny-predlozheniya',
  'ogon-voda-i-gaz', 'opasnye-mesta-3-klass', 'opasnye-neznakomcy-2-klass', 'opora-tela-i-dvizhenie', 'opyty-dlya-detey', 'organizm-cheloveka-3-klass', 'organy-chuvstv', 'orientirovanie-na-mestnosti-2-klass',
  'otechestvennaya-voyna-1812-goda-4-klass', 'padezhi-russkogo-yazyka', 'pervocvety', 'petr-velikiy-4-klass', 'pishchevaritelnaya-sistema', 'pochemu-raduga-raznocvetnaya-1-klass', 'podvizhnye-igry', 'poleznye-iskopaemye-3-klass',
  'porody-sobak-dlya-detey', 'pozhar-2-klass', 'priroda-i-nasha-bezopasnost-3-klass', 'prirodnye-yavleniya-dlya-detey', 'pristavki-pre-i-pri', 'puteshestvie-po-materikam-2-klass', 'rastenievodstvo-3-klass', 'rezhim-dnya-dlya-detey',
  'rossiya-na-karte-2-klass', 'ryby-nazvaniya-dlya-detey', 'semeynyy-byudzhet-3-klass', 'shkola-kulinarov', 'simvoly-rossii', 'skelet-cheloveka', 'slozhnopodchinennoe-predlozhenie', 'slozhnosochinennoe-predlozhenie',
  'srednie-veka-4-klass', 'sredstva-vyrazitelnosti', 'stepeni-sravneniya-prilagatelnyh', 'stili-rechi', 'strana-gorodov-4-klass', 'strany-mira-proekt', 'stroenie-atmosfery', 'stroenie-cheloveka',
  'stroenie-cvetka', 'stroenie-glaza', 'stroenie-kletki', 'stroenie-kornya', 'stroenie-lista', 'stroenie-semeni', 'stroenie-serdca', 'stroenie-steblya',
  'stroenie-uha', 'svoystva-vody', 'tipy-himicheskih-reakciy', 'tkani-rasteniy', 'umey-preduprezhdat-bolezni-3-klass', 'velikaya-otechestvennaya-voyna-4-klass', 'velikie-polkovodcy-rossii', 'vidy-skazuemyh',
  'vodnye-bogatstva-2-klass', 'vvodnye-slova', 'vydelitelnaya-sistema', 'zapovedniki-rossii-4-klass', 'zdorovyy-obraz-zhizni-3-klass', 'zhivotnovodstvo-3-klass', 'zhizn-drevnih-slavyan-4-klass', 'zolotoe-kolco-rossii',
  'propisi', 'propisi-bukvy', 'kartochki-dlya-detey', 'zadaniya', 'vremena-goda', 'frazeologizmy', 'raskraski-bukvy', 'batter-skvish', 'narodnye-promysly', 'predlogi', 'sochineniya', 'eda-na-angliyskom', 'lishayniki', 'chitatelskiy-dnevnik', 'paporotniki', 'glagol', 'ramki-a4', 'konsultacii-dlya-roditeley', 'alfavit', 'angliyskiy-alfavit', 'solnechnaya-sistema', 'otkrytki-raskraski',
  'bakterii', 'biosfera', 'chervi', 'chlenistonogie', 'deeprichastie', 'drobi', 'fotosintez', 'golosemennye', 'graficheskiy-diktant', 'iglokozhie', 'ionnye-uravneniya', 'kishechnopolostnye', 'konus-iz-bumagi', 'litosfera', 'lyagushka-iz-bumagi', 'mesyacy-na-angliyskom', 'mhi', 'mlekopitayushchie', 'mollyuski', 'muzykalnye-instrumenty', 'narody-rossii', 'odezhda-na-angliyskom', 'papki-peredvizhki', 'paukoobraznye', 'pokrytosemennye', 'poleznye-iskopaemye', 'portfolio-uchenika', 'presmykayushchiesya', 'prichastie', 'professii-na-angliyskom', 'propisi-cifry', 'prosteyshie', 'pryamaya-rech', 'rakoobraznye', 'razvertka-korobki', 'risunki-po-kletochkam', 'skorogovorki', 'socvetiya', 'stroenie-griba', 'sudoku', 'tipy-teksta', 'vegetativnoe-razmnozhenie', 'vidy-predlozheniy', 'vidy-sporta', 'viktoriny', 'vodorosli', 'zemnovodnye', 'zvezda-iz-bumagi',
  'alkany', 'angliyskie-slova', 'antonimy', 'arifmeticheskaya-progressiya', 'arkticheskie-pustyni', 'bezudarnye-glasnye', 'bissektrisa', 'bumazhnaya-kukla', 'chasti-tela-na-angliyskom', 'chislo-propisyu',
  'chitatelskiy-dnevnik-1-klass', 'chitatelskiy-dnevnik-2-klass', 'chitatelskiy-dnevnik-3-klass', 'chitatelskiy-dnevnik-4-klass', 'cifry-dlya-vyrezaniya', 'cilindr-iz-bumagi', 'complex-object', 'cveta-na-angliyskom', 'diktanty-2-klass', 'diktanty-3-klass',
  'diktanty-4-klass', 'dorozhnye-znaki', 'elektronnaya-konfiguraciya', 'formuly-po-fizike', 'frazovye-glagoly', 'future-continuous', 'future-simple', 'gazovye-zakony', 'geometricheskaya-progressiya', 'gerundiy',
  'gidroliz-soley', 'grafik-funkcii', 'grecheskiy-alfavit', 'have-got', 'himicheskaya-svyaz', 'impuls-tela', 'imya-prilagatelnoe', 'infinitiv-v-angliyskom', 'izlozheniya', 'kak-narisovat-cheloveka',
  'kak-narisovat-kota', 'kak-narisovat-lico', 'kak-narisovat-lisu', 'kak-narisovat-medvedya', 'kak-narisovat-sobaku', 'kak-narisovat-volka', 'kak-narisovat-zajca', 'kak-narisovat-zhivotnyh', 'kineticheskaya-i-potencialnaya-energiya', 'kisloty',
  'kolichestvo-teploty', 'kolichestvo-veshchestva', 'kolyadki', 'konverter-edinic', 'kosvennaya-rech-v-angliyskom', 'krugovorot-vody', 'labirinty', 'lineynaya-funkciya', 'magnitnoe-pole', 'massovaya-dolya',
  'mediana-treugolnika', 'mehanicheskaya-rabota', 'mehanicheskie-kolebaniya', 'meyoz', 'modalnye-glagoly-v-angliyskom', 'molyarnaya-massa', 'much-many', 'nadpis-s-novym-godom', 'narechiya-v-angliyskom', 'naydi-lishnee',
  'naydi-otlichiya-onlayn', 'nepravilnye-glagoly', 'neravenstva', 'obyom-figur', 'oge-po-biologii', 'oge-po-fizike', 'oge-po-geografii', 'oge-po-obshchestvoznaniyu', 'oksidy', 'omonimy',
  'otricatelnye-chisla', 'ovr', 'parabola', 'parallelnye-pryamye', 'parallelogramm', 'passivnyy-zalog-v-angliyskom', 'past-continuous', 'past-perfect', 'past-simple', 'pervoobraznaya-i-integral',
  'plotnost-veshchestv', 'podobie-treugolnikov', 'pokazatelnye-uravneniya', 'poryadkovye-chislitelnye-v-angliyskom', 'poryadok-slov-v-angliyskom', 'povelitelnoe-naklonenie-v-angliyskom', 'predlogi-v-angliyskom', 'prelomlenie-sveta', 'present-perfect', 'present-perfect-continuous',
  'prichastie-v-angliyskom', 'prityazhatelnyy-padezh-v-angliyskom', 'priznaki-ravenstva-treugolnikov', 'proporciya', 'pryamougolnyy-treugolnik', 'raskraski-cifry', 'ravnobedrennyy-treugolnik', 'ravnouskorennoe-dvizhenie', 'razvertka-kuba', 'razvertka-parallelepipeda',
  'razvertki-figur', 'rimskie-cifry', 'romb', 'semeynoe-drevo', 'semya-na-angliyskom', 'shtrihovka', 'sila-arhimeda', 'sila-toka', 'sila-treniya', 'sila-tyazhesti',
  'sila-uprugosti', 'sistema-uravneniy', 'slogi', 'slozhnoe-predlozhenie', 'smezhnye-ugly', 'soedinenie-provodnikov', 'some-any', 'sostav-chisla', 'srednyaya-skorost', 'stepen-okisleniya',
  'stepeni-sravneniya-v-angliyskom', 'strany-i-stolicy', 'stroenie-atoma', 'stroenie-rasteniya', 'subtropiki', 'svoystva-stepeney', 'tablica-mendeleeva', 'tehnika-chteniya-1-klass', 'tehnika-chteniya-2-klass', 'tehnika-chteniya-3-klass',
  'tehnika-chteniya-4-klass', 'teorema-kosinusov', 'teoriya-veroyatnosti', 'testy-8-klass', 'testy-po-matematike', 'testy-po-okruzhayushchemu-miru', 'testy-po-russkomu-yazyku', 'tire-mezhdu-podlezhashchim-i-skazuemym', 'to-be-going-to', 'trafarety',
  'trapeciya', 'trigonometricheskie-uravneniya', 'tundra', 'ugly-treugolnika', 'used-to', 'uslovnye-predlozheniya-v-angliyskom', 'vektory', 'voprosy-v-angliyskom', 'vpisannyy-ugol', 'vpr-po-geografii-5-klass',
  'vpr-po-geografii-6-klass', 'vpr-po-geografii-8-klass', 'vpr-po-okruzhayushchemu-miru-4-klass', 'vpr-po-russkomu-yazyku-4-klass', 'vremena-v-angliyskom', 'vremya-na-angliyskom', 'vysota-treugolnika', 'yaponskie-krossvordy', 'zakon-kulona', 'zakon-oma',
  'zakony-nyutona', 'zona-lesov', 'zona-pustyn', 'zona-stepey',
  'blokadnaya-lastochka', 'doklad-o-zhivotnom', 'kak-narisovat-olenya', 'kartochki-po-russkomu-3-klass', 'kartochki-po-russkomu-4-klass', 'kontrolnye-raboty-2-klass', 'kontrolnye-raboty-3-klass', 'kontrolnye-raboty-4-klass', 'koordinatnaya-ploskost', 'kormushka-dlya-ptic',
  'korni-s-cheredovaniem', 'parnye-soglasnye', 'piramida-iz-bumagi', 'rabochie-listy-po-chteniyu-2-klass', 'rabochie-listy-po-chteniyu-3-klass', 'rabochie-listy-po-chteniyu-4-klass', 'razvertka-prizmy', 'risunok-moya-semya', 'risunok-na-den-rozhdeniya', 'shablon-kozy',
  'skazka-gusi-lebedi', 'skazka-kolobok', 'skazka-kurochka-ryaba', 'skazka-lisa-i-zhuravl', 'skazka-repka', 'skazka-teremok', 'skazka-tri-medvedya', 'skazka-volk-i-semero-kozlyat', 'skazka-zayushkina-izbushka', 'skazka-zimovye-zverey',
  'sochineniya-2-klass', 'sochineniya-3-klass', 'sochineniya-4-klass', 'soyuzy', 'teorema-vieta', 'testy-po-okruzhayushchemu-miru-2-klass', 'testy-po-okruzhayushchemu-miru-3-klass', 'testy-po-okruzhayushchemu-miru-4-klass', 'uravneniya', 'vpr-po-angliyskomu-yazyku',
  'vytynanki-vesna', 'zadachi-1-klass', 'zadachi-2-klass', 'zadachi-3-klass', 'zadachi-4-klass', 'zadachi-5-klass', 'zadachi-6-klass',
  'skazka-carevna-lyagushka', 'skazka-kasha-iz-topora', 'skazka-kot-i-lisa', 'skazka-lisa-i-volk', 'skazka-lisichka-so-skalochkoy', 'skazka-morozko', 'skazka-petushok-i-bobovoe-zernyshko', 'skazka-po-shchuchemu-veleniyu', 'skazka-u-straha-glaza-veliki', 'skazka-vershki-i-koreshki',
  'podgotovka-k-shkole',
  'kratkoe-soderzhanie', 'kratkoe-soderzhanie-bezhin-lug', 'kratkoe-soderzhanie-dubrovskiy', 'kratkoe-soderzhanie-evgeniy-onegin', 'kratkoe-soderzhanie-kapitanskaya-dochka', 'kratkoe-soderzhanie-kavkazskiy-plennik', 'kratkoe-soderzhanie-komu-na-rusi-zhit-horosho', 'kratkoe-soderzhanie-mcyri', 'kratkoe-soderzhanie-mednyy-vsadnik', 'kratkoe-soderzhanie-mumu',
  'kratkoe-soderzhanie-oblomov', 'kratkoe-soderzhanie-otcy-i-deti', 'kratkoe-soderzhanie-posle-bala', 'kratkoe-soderzhanie-prestuplenie-i-nakazanie', 'kratkoe-soderzhanie-revizor', 'kratkoe-soderzhanie-shinel', 'kratkoe-soderzhanie-taras-bulba', 'ege-po-istorii', 'oge-po-istorii', 'analiz-stihotvoreniya',
  'harakteristika-geroya', 'kontrolnye-raboty-9-klass', 'sochinenie-ege', 'itogovoe-sochinenie', 'kak-vyuchit-stih', 'proekt-po-matematike', 'kontrolnye-raboty-7-klass', 'kontrolnye-raboty-8-klass', 'kontrolnye-raboty-1-klass', 'samostoyatelnye-raboty-5-klass',
  'samostoyatelnye-raboty-6-klass', 'kartochki-po-matematike-2-klass', 'kartochki-po-matematike-3-klass', 'kartochki-po-matematike-4-klass', 'rabochie-listy-po-angliyskomu-2-klass', 'rabochie-listy-po-angliyskomu-3-klass', 'rabochie-listy-po-angliyskomu-4-klass', 'ege-po-fizike', 'skazki-na-noch', 'sochinenie-oge',
  'kratkoe-soderzhanie-alenkiy-cvetochek', 'kratkoe-soderzhanie-chernaya-kurica', 'kratkoe-soderzhanie-gorodok-v-tabakerke', 'kratkoe-soderzhanie-kashtanka', 'kratkoe-soderzhanie-serebryanoe-kopytce', 'kratkoe-soderzhanie-geroy-nashego-vremeni', 'kratkoe-soderzhanie-gore-ot-uma', 'kratkoe-soderzhanie-groza', 'kratkoe-soderzhanie-mertvye-dushi', 'kratkoe-soderzhanie-levsha',
  'kratkoe-soderzhanie-noch-pered-rozhdestvom', 'kratkoe-soderzhanie-stancionnyy-smotritel', 'kratkoe-soderzhanie-vishnevyy-sad', 'kratkoe-soderzhanie-yushka', 'logicheskie-zadachi', 'samostoyatelnye-raboty-7-klass', 'samostoyatelnye-raboty-8-klass', 'zadachi-po-fizike-7-klass', 'zadachi-po-fizike-8-klass', 'zadachi-po-geometrii',
  'zadachi-po-geometrii-7-klass', 'zadachi-po-geometrii-8-klass', 'zadachi-po-geometrii-9-klass', 'testy-po-fizike', 'testy-po-himii',
  'sochineniya-8-klass', 'sochineniya-9-klass', 'testy-9-klass', 'testy-po-literature', 'testy-po-istorii-5-klass', 'testy-po-istorii-6-klass', 'testy-po-istorii-7-klass', 'testy-po-istorii-8-klass', 'testy-po-istorii-9-klass', 'testy-po-biologii-5-klass',
  'testy-po-biologii-6-klass', 'testy-po-biologii-7-klass', 'trenazher-po-angliyskomu', 'trenazher-po-matematike', 'trenazher-po-russkomu-yazyku', 'soobshcheniya-7-klass', 'soobshcheniya-8-klass', 'klassnyy-chas', 'rasskaz-na-angliyskom',
  'testy-po-geografii-5-klass', 'testy-po-geografii-6-klass', 'testy-po-geografii-7-klass', 'testy-po-geografii-8-klass', 'testy-po-geografii-9-klass', 'testy-po-biologii-8-klass', 'testy-po-biologii-9-klass', 'testy-po-obshchestvoznaniyu-8-klass', 'testy-po-obshchestvoznaniyu-9-klass', 'kontrolnye-raboty-po-russkomu-7-klass',
  'kontrolnye-raboty-po-russkomu-8-klass', 'kontrolnye-raboty-po-russkomu-9-klass', 'diktanty-8-klass', 'diktanty-9-klass',
  'slovarnye-slova-5-klass', 'slovarnye-slova-6-klass', 'izlozheniya-5-klass', 'izlozheniya-6-klass', 'izlozheniya-7-klass', 'izlozheniya-8-klass', 'szhatoe-izlozhenie-oge',
  'sochinenie-po-kartine', 'scenariy-dnya-rozhdeniya', 'igry-na-den-rozhdeniya', 'biografii-pisateley', 'biografiya-pushkina', 'biografiya-lermontova',
  'zadaniya-na-leto', 'zadaniya-na-leto-posle-1-klassa', 'zadaniya-na-leto-posle-2-klassa', 'zadaniya-na-leto-posle-3-klassa', 'zadaniya-na-leto-posle-4-klassa',
  'zadaniya-po-russkomu-yazyku-1-klass', 'zadaniya-po-russkomu-yazyku-2-klass', 'zadaniya-po-russkomu-yazyku-3-klass', 'zadaniya-po-russkomu-yazyku-4-klass',
  'scenariy-23-fevralya', 'konkursy-na-23-fevralya', 'scenariy-8-marta', 'konkursy-na-8-marta', 'amurskiy-tigr', 'snezhnyy-bars', 'belyy-medved', 'zubr', 'manul', 'biografiya-tolstogo',
  'biografiya-chehova', 'biografiya-nekrasova', 'biografiya-esenina',
  'kak-narisovat-babochku', 'kak-narisovat-cvetok', 'kak-narisovat-ezhika', 'kak-narisovat-mashinu', 'kak-narisovat-rybku', 'kak-narisovat-sovu', 'podelki-na-den-kosmonavtiki',
  'chisla-po-summe-i-raznosti', 'golovy-i-nogi', 'kratnoe-sravnenie', 'privedenie-k-edinice', 'proporcionalnoe-delenie', 'raznostnoe-sravnenie', 'zadachi-na-razrezy', 'zadachi-na-sovmestnuyu-rabotu',
  'afanasiy-nikitin', 'antiteza-v-literature', 'asteroidy', 'atmosfernoe-davlenie', 'atmosfernye-osadki', 'bereza-povislaya', 'biografiya-ayvazovskogo', 'biografiya-baha', 'biografiya-barto', 'biografiya-bazhova',
  'biografiya-bethovena', 'biografiya-bianki', 'biografiya-bloka', 'biografiya-bryullova', 'biografiya-bunina', 'biografiya-chukovskogo', 'biografiya-dostoevskogo', 'biografiya-dragunskogo', 'biografiya-feta', 'biografiya-garshina',
  'biografiya-glinki', 'biografiya-gorkogo', 'biografiya-kramskogo', 'biografiya-kuindzhi', 'biografiya-kuprina', 'biografiya-kustodieva', 'biografiya-levitana', 'biografiya-marshaka', 'biografiya-mayakovskogo', 'biografiya-mocarta',
  'biografiya-musorgskogo', 'biografiya-nosova', 'biografiya-ostrovskogo', 'biografiya-paustovskogo', 'biografiya-polenova', 'biografiya-prishvina', 'biografiya-prokofeva', 'biografiya-rahmaninova', 'biografiya-repina', 'biografiya-rimskogo-korsakova',
  'biografiya-saltykova-shchedrina', 'biografiya-savrasova', 'biografiya-serova', 'biografiya-shishkina', 'biografiya-shopena', 'biografiya-shuberta', 'biografiya-surikova', 'biografiya-sviridova', 'biografiya-vasnecova', 'biografiya-vrubelya',
  'bogorodskaya-igrushka', 'cena-kolichestvo-stoimost', 'chaykovskiy-dlya-detey', 'chernoe-more', 'chislovoy-luch', 'chislovye-i-bukvennye-vyrazheniya', 'dalnevostochnyy-leopard', 'delenie-drobey', 'dialektizmy', 'dialog-i-monolog',
  'doli-3-klass', 'dopolnenie-v-predlozhenii', 'drevniy-egipet', 'drevniy-kitay', 'drevnyaya-greciya', 'drevnyaya-indiya', 'dub-chereshchatyy', 'dyhanie-rasteniy', 'dymkovskaya-igrushka', 'edinicy-vremeni',
  'el-obyknovennaya', 'epitet', 'fernan-magellan', 'filimonovskaya-igrushka', 'gagarin-dlya-detey', 'geograficheskaya-obolochka', 'geograficheskie-koordinaty', 'giperbola-v-literature', 'gora-elbrus', 'gorodeckaya-rospis',
  'grammaticheskie-zadaniya-2-klass', 'grammaticheskie-zadaniya-3-klass', 'grammaticheskie-zadaniya-4-klass', 'grammaticheskie-zadaniya-5-klass', 'gzhelskaya-rospis', 'harakteristika-gorodnichego', 'harakteristika-grineva', 'harakteristika-hlestakova', 'hohlomskaya-rospis', 'hristofor-kolumb',
  'izverzhenie-vulkana', 'kak-opredelit-azimut', 'kalan', 'kargopolskaya-igrushka', 'kaspiyskoe-more', 'komety', 'koordinatnaya-pryamaya', 'krasnaya-kniga-leningradskoy-oblasti', 'krasnaya-kniga-moskovskoy-oblasti', 'krasnaya-kniga-respubliki-bashkortostan',
  'krasnaya-kniga-respubliki-tatarstan', 'krasnaya-kniga-rostovskoy-oblasti', 'krasnaya-kniga-sverdlovskoy-oblasti', 'krasnyy-volk', 'krug-i-okruzhnost', 'krugovaya-diagramma', 'kutuzov-dlya-detey', 'ladozhskoe-ozero', 'ledniki', 'ledohod',
  'leksicheskoe-znachenie-slova', 'lotos-orehonosnyy', 'luna-sputnik-zemli', 'masshtab-karty', 'matematicheskaya-skazka', 'matematicheskiy-diktant-1-klass', 'matematicheskiy-diktant-2-klass', 'matematicheskiy-diktant-3-klass', 'matematicheskiy-diktant-4-klass', 'mendeleev-dlya-detey',
  'metafora', 'meteory-i-meteority', 'mezenskaya-rospis', 'mikrotema-teksta', 'mnogochleny-7-klass', 'mnogougolnik', 'mnogoznachnye-slova', 'moda-mediana-razmah', 'neologizmy', 'obstoyatelstvo-v-predlozhenii',
  'odnochleny-7-klass', 'okeanicheskie-techeniya', 'olicetvorenie', 'opisanie-vesny', 'opisanie-zimy', 'opredelenie', 'opylenie-rasteniy', 'osnovnoe-svoystvo-drobi', 'osnovnye-formy-relefa-zemli', 'ozero-baykal',
  'paralleli-i-meridiany', 'peremestitelnoe-svoystvo', 'perenos-slov', 'pion-tonkolistnyy', 'plan-mestnosti-5-klass', 'plan-teksta', 'planeta-mars', 'planeta-merkuriy', 'planeta-neptun', 'planeta-saturn',
  'planeta-uran', 'planeta-venera', 'planeta-yupiter', 'planeta-zemlya', 'pochemu-duet-veter', 'podelki-iz-bumagi-dlya-detey', 'podelki-iz-kartona', 'podelki-v-detskiy-sad', 'podzemnye-vody', 'pogoda-i-klimat',
  'polovode', 'poyasa-osveshchennosti', 'pravilnye-i-nepravilnye-drobi', 'prilivy-i-otlivy', 'prirodnoe-soobshchestvo-4-klass', 'privedenie-drobey-k-obshchemu-znamenatelyu', 'privedenie-podobnyh-slagaemyh', 'priznaki-vesny', 'priznaki-zimy', 'proekt-imena-prilagatelnye-v-zagadkah',
  'proekt-mir-knig-4-klass', 'proekt-rifma-2-klass', 'professionalizmy', 'prorastanie-semyan', 'pryamaya-i-obratnaya-proporcionalnost', 'pryamaya-luch-otrezok', 'pryamoe-i-perenosnoe-znachenie-slova', 'racionalnye-chisla', 'raskrytie-skobok', 'raspredelitelnoe-svoystvo-umnozheniya',
  'rasprostranenie-semyan', 'rasteniya-zimoy', 'razlozhenie-mnogochlena-na-mnozhiteli', 'reka-amur', 'reka-don', 'reka-enisey', 'reka-lena', 'reka-ob', 'reka-oka', 'reka-volga',
  'reki-rossii', 'rododendron-shlippenbaha', 'rozovyy-pelikan', 'saygak', 'scenariy-maslenicy', 'semyon-dezhnev', 'shema-predlozheniya-1-klass', 'slozhenie-drobey-s-raznymi-znamenatelyami', 'smeshannye-chisla', 'sochetatelnoe-svoystvo',
  'sochinenie-moya-mama', 'sochinenie-po-kartine-fevralskaya-lazur', 'sochinenie-po-kartine-kruzhevnica', 'sochinenie-po-kartine-pervyy-sneg', 'sochinenie-po-kartine-vratar', 'soglasovanie-upravlenie-primykanie', 'soglasovannye-i-nesoglasovannye-opredeleniya', 'sokrashchenie-drobey', 'solenost-morskoy-vody', 'solnce-zvezda',
  'solnechnoe-i-lunnoe-zatmenie', 'sosna-obyknovennaya', 'sravnenie-chisel', 'sravnenie-v-literature', 'srednyaya-liniya-trapecii', 'srednyaya-liniya-treugolnika', 'sredstva-svyazi-predlozheniy-v-tekste', 'sterh', 'stihi-na-23-fevralya-dlya-detey', 'stihi-na-8-marta-dlya-detey',
  'stihi-pro-zimu-dlya-detey', 'stihotvornye-razmery', 'stolbchataya-diagramma', 'suvorov-dlya-detey', 'svoystva-ravenstv', 'tablica-chastot', 'tema-i-glavnaya-mysl-teksta', 'tereshkova-dlya-detey', 'terminy-v-russkom-yazyke', 'tis-yagodnyy',
  'tverdye-i-myagkie-soglasnye', 'umnozhenie-drobey', 'ustarevshie-slova', 'vasko-da-gama', 'venerin-bashmachok', 'vesennie-mesyacy', 'vidy-oblakov', 'vitus-bering', 'vlazhnost-vozduha', 'vremya-po-chasam',
  'vtorostepennye-chleny-predlozheniya', 'vyhuhol', 'vyvetrivanie', 'zadachi-na-vremya-4-klass', 'zagadki-pro-zimu', 'zaimstvovannye-slova', 'zemletryaseniya', 'zhargonizmy', 'zhenshen', 'zhivotnye-zimoy',
  'zhizn-lesa-4-klass', 'zhizn-luga-4-klass', 'zhizn-presnogo-vodoema-4-klass', 'zhostovskaya-rospis', 'zimnie-igry-dlya-detey', 'zimnie-mesyacy', 'zimnie-podelki-v-shkolu', 'zvonkie-i-gluhie-soglasnye',
  'kak-narisovat-belku', 'kak-narisovat-bozhju-korovku', 'kak-narisovat-cherepahu', 'kak-narisovat-derevo', 'kak-narisovat-domik', 'kak-narisovat-grib', 'kak-narisovat-grushu', 'kak-narisovat-kaktus', 'kak-narisovat-keks', 'kak-narisovat-klubniku',
  'kak-narisovat-korablik', 'kak-narisovat-koronu', 'kak-narisovat-lunu', 'kak-narisovat-lyagushku', 'kak-narisovat-mishku', 'kak-narisovat-morozhenoe', 'kak-narisovat-oblako', 'kak-narisovat-parovozik', 'kak-narisovat-pchelku', 'kak-narisovat-pingvina',
  'kak-narisovat-radugu', 'kak-narisovat-romashku', 'kak-narisovat-rozu', 'kak-narisovat-samolet', 'kak-narisovat-serdechko', 'kak-narisovat-shchenka', 'kak-narisovat-sinicu', 'kak-narisovat-snegirya', 'kak-narisovat-snegovika', 'kak-narisovat-solnce',
  'kak-narisovat-tort', 'kak-narisovat-tulpan', 'kak-narisovat-ulitku', 'kak-narisovat-vishenku', 'kak-narisovat-vozdushnyj-shar', 'kak-narisovat-yabloko', 'kak-narisovat-zayca', 'kak-narisovat-zontik', 'kak-narisovat-zvezdu', 'raskraski-babochki',
  'raskraski-cvety', 'raskraski-domashnie-zhivotnye', 'raskraski-frukti', 'raskraski-lesnye-zveri', 'raskraski-morskie-zhivotnye', 'raskraski-pticy', 'raskraski-transport', 'raskraski-zimnie-scenki'];
const pdfy = (dir) => readdirSync(dir).filter((f) => f.endsWith('.pdf')).sort();

let faylov = 0;
for (const r of RAZDELY) {
  mkdirSync(PDF + r, { recursive: true });
  for (const f of pdfy(`site/shablony/${r}`)) { renameSync(`site/shablony/${r}/${f}`, `${PDF}${r}/${f}`); faylov++; }
}
// Новые листы прежних страниц приёмка кладёт в pdf/ этого хранилища: их разделов в RAZDELY нет, в список добавляем отсюда
const novye = existsSync('pdf') ? readdirSync('pdf').filter((r) => !RAZDELY.includes(r)).flatMap((r) => pdfy(`pdf/${r}`).map((f) => `${r}/${f}`)) : [];
const spisok = [...RAZDELY.toSorted().flatMap((r) => pdfy(PDF + r).map((f) => `${r}/${f}`)), ...novye];
writeFileSync('scripts/pdf-otdelno.txt', spisok.map((x) => `${x}\n`).join(''));

const est = new Set(spisok);
let ssylok = 0;
for (const f of readdirSync('site', { recursive: true }).filter((x) => x.endsWith('.html'))) {
  const page = `/${f.replaceAll('\\', '/')}`, bylo = readFileSync(`site${page}`, 'utf8');
  const stalo = bylo.replace(/(href|data-put)="([^"#?:]+)"/g, (vsyo, attr, u) => {
    const [, r, imya] = posix.resolve(posix.dirname(page), u).match(/^\/shablony\/([\w-]+)\/([\w-]+(?:\.pdf)?)$/) ?? [];
    if (!RAZDELY.includes(r) || !(attr === 'data-put' || est.has(`${r}/${imya}`))) return vsyo;
    ssylok++;
    return `${attr}="${posix.relative(posix.dirname(page), `/pdf/${r}/${imya}`)}"`;
  });
  if (stalo !== bylo) writeFileSync(`site${page}`, stalo);
}
console.log(`PDF перенесено ${faylov}, ссылок исправлено ${ssylok}, во втором репозитории листов ${spisok.length}`);