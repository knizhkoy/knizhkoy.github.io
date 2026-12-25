// К каждой английской букве: свой tongue twister с переводом и слова, спрятанные на картинке. Фразы написаны для этой страницы.
const S = `A|An ant ate an apple.|Муравей съел яблоко.|ant/ænt/муравей apple/ˈæpəl/яблоко aeroplane/ˈeərəpleɪn/самолёт album/ˈælbəm/альбом
B|A bear buys blue boots.|Медведь покупает синие ботинки.|bear/beə/медведь ball/bɔːl/мяч bed/bed/кровать book/bʊk/книга boots/buːts/ботинки butterfly/ˈbʌtəflaɪ/бабочка bus/bʌs/автобус
C|A cat carries a cake.|Кот несёт торт.|cat/kæt/кот cap/kæp/кепка cup/kʌp/чашка cake/keɪk/торт candle/ˈkændəl/свеча car/kɑː/машина cow/kaʊ/корова
D|A dog and a duck dance.|Собака и утка танцуют.|dog/dɒɡ/собака drum/drʌm/барабан duck/dʌk/утка doll/dɒl/кукла dinosaur/ˈdaɪnəsɔː/динозавр door/dɔː/дверь
E|Every elephant sees an egg.|Каждый слон видит яйцо.|elephant/ˈelɪfənt/слон eggs/eɡz/яйца envelope/ˈenvələʊp/конверт eagle/ˈiːɡəl/орёл
F|Five frogs find fresh flowers.|Пять лягушек находят свежие цветы.|fox/fɒks/лиса fish/fɪʃ/рыба fishing_rod/ˈfɪʃɪŋ_rɒd/удочка frog/frɒɡ/лягушка flowers/ˈflaʊəz/цветы flag/flæɡ/флаг
G|A goat guards green grapes.|Коза охраняет зелёный виноград.|goat/ɡəʊt/коза guitar/ɡɪˈtɑː/гитара garden/ˈɡɑːdən/сад grapes/ɡreɪps/виноград glass/ɡlɑːs/стакан goose/ɡuːs/гусь gate/ɡeɪt/калитка
H|A happy hen hugs a hedgehog.|Весёлая курица обнимает ежа.|horse/hɔːs/лошадь hat/hæt/шляпа house/haʊs/дом hen/hen/курица hedgehog/ˈhedʒhɒɡ/ёж helicopter/ˈhelɪkɒptə/вертолёт heart/hɑːt/сердце
I|An iguana is in an igloo.|Игуана в снежном домике-иглу.|iguana/ɪˈɡwɑːnə/игуана ice_cream/ˌaɪs_ˈkriːm/мороженое island/ˈaɪlənd/остров igloo/ˈɪɡluː/иглу iron/ˈaɪən/утюг insect/ˈɪnsekt/насекомое
J|Jack juggles jugs of juice.|Джек жонглирует кувшинами с соком.|jug/dʒʌɡ/кувшин juice/dʒuːs/сок jam/dʒæm/варенье jelly/ˈdʒeli/желе jacket/ˈdʒækɪt/куртка jellyfish/ˈdʒelifɪʃ/медуза jigsaw/ˈdʒɪɡsɔː/пазл
K|A kitten kicks a kite.|Котёнок пинает воздушного змея.|kangaroo/ˌkæŋɡəˈruː/кенгуру kite/kaɪt/воздушный_змей key/kiː/ключ kitten/ˈkɪtən/котёнок kettle/ˈketəl/чайник
L|A little lion likes lemons.|Маленький лев любит лимоны.|lion/ˈlaɪən/лев lamp/læmp/лампа lemons/ˈlemənz/лимоны ladder/ˈlædə/лестница ladybird/ˈleɪdibɜːd/божья_коровка leaf/liːf/лист
M|A monkey moves a mushroom.|Обезьянка двигает гриб.|monkey/ˈmʌŋki/обезьяна moon/muːn/луна mouse/maʊs/мышь milk/mɪlk/молоко mushroom/ˈmʌʃruːm/гриб mountains/ˈmaʊntɪnz/горы
N|Nina needs nine needles.|Нине нужны девять иголок.|nest/nest/гнездо night/naɪt/ночь needle/ˈniːdəl/игла necklace/ˈnekləs/бусы
O|An odd octopus eats olives.|Чудной осьминог ест оливки.|octopus/ˈɒktəpəs/осьминог ocean/ˈəʊʃən/океан orange/ˈɒrɪndʒ/апельсин onion/ˈʌnjən/лук olive/ˈɒlɪv/оливка owl/aʊl/сова
P|A penguin picks purple pencils.|Пингвин выбирает фиолетовые карандаши.|pig/pɪɡ/свинья pizza/ˈpiːtsə/пицца parrot/ˈpærət/попугай penguin/ˈpeŋɡwɪn/пингвин pumpkin/ˈpʌmpkɪn/тыква pear/peə/груша pencils/ˈpensəlz/карандаши
Q|A quiet queen has a quilt.|У тихой королевы есть одеяло.|queen/kwiːn/королева quilt/kwɪlt/одеяло quail/kweɪl/перепёлка quill/kwɪl/перо_для_письма
R|A rabbit races a rocket.|Кролик бежит наперегонки с ракетой.|rabbit/ˈræbɪt/кролик robot/ˈrəʊbɒt/робот rocket/ˈrɒkɪt/ракета rainbow/ˈreɪnbəʊ/радуга river/ˈrɪvə/река roses/ˈrəʊzɪz/розы
S|Six snails see seven snakes.|Шесть улиток видят семь змей.|snake/sneɪk/змея sock/sɒk/носок sheep/ʃiːp/овца snail/sneɪl/улитка strawberry/ˈstrɔːbəri/клубника ship/ʃɪp/корабль sun/sʌn/солнце
T|Two tigers take ten tomatoes.|Два тигра берут десять помидоров.|tiger/ˈtaɪɡə/тигр train/treɪn/поезд tortoise/ˈtɔːtəs/черепаха tree/triː/дерево table/ˈteɪbəl/стол teapot/ˈtiːpɒt/чайник_для_заварки tomatoes/təˈmɑːtəʊz/помидоры
U|A unicorn uses a unicycle.|Единорог катается на одноколёсном велосипеде.|unicorn/ˈjuːnɪkɔːn/единорог umbrella/ʌmˈbrelə/зонт ukulele/ˌjuːkəˈleɪli/укулеле unicycle/ˈjuːnɪsaɪkəl/моноцикл
V|Vicky visits a volcano.|Вики посещает вулкан.|violin/ˌvaɪəˈlɪn/скрипка van/væn/фургон vegetables/ˈvedʒtəbəlz/овощи vase/vɑːz/ваза volcano/vɒlˈkeɪnəʊ/вулкан
W|A wolf watches a whale.|Волк смотрит на кита.|wolf/wʊlf/волк watermelon/ˈwɔːtəmelən/арбуз whale/weɪl/кит windmill/ˈwɪndmɪl/мельница watch/wɒtʃ/часы water/ˈwɔːtə/вода
X|A fox has six boxes.|У лисы шесть коробок.|xylophone/ˈzaɪləfəʊn/ксилофон box/bɒks/коробка fox/fɒks/лиса taxi/ˈtæksi/такси
Y|Your yak likes your yo-yo.|Твоему яку нравится твой йо-йо.|yak/jæk/як yarn/jɑːn/пряжа yo-yo/ˈjəʊjəʊ/йо-йо yogurt/ˈjɒɡət/йогурт yacht/jɒt/яхта
Z|Zoe sees zebras at the zoo.|Зоуи видит зебр в зоопарке.|zebra/ˈzebrə/зебра zip/zɪp/молния zoo/zuː/зоопарк`;
export const SCENY = Object.fromEntries(S.split('\n').map((r) => { const [b, skor, perevod, slova] = r.split('|'); return [b, { skor, perevod, slova: slova.split(' ').map((s) => { const [en, tr, ru] = s.split('/').map((x) => x.replace(/_/g, ' ')); return { en, tr, ru }; }) }]; }));
