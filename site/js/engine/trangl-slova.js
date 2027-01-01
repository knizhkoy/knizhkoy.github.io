// Словарь для заданий по грамматике. Британская орфография.
// Только обычные школьные формы, без редких вариантов множественного числа.
const nounGroup = (group, level, words) => words.trim().split('\n').map(line => {
  const [sing, plural, article] = line.split('|');
  return {sing, plural, article: article || (/^[aeiou]/.test(sing) ? 'an' : 'a'), group, level};
});
export const NOUNS = [
  ...nounGroup('food','A1',`
apple|apples
banana|bananas
orange|oranges
egg|eggs
pear|pears
grape|grapes
lemon|lemons
onion|onions
carrot|carrots
potato|potatoes
tomato|tomatoes
sandwich|sandwiches
biscuit|biscuits
cake|cakes
strawberry|strawberries
sausage|sausages
burger|burgers
cucumber|cucumbers`),
  ...nounGroup('food','A2',`
peach|peaches
cherry|cherries
plum|plums
pancake|pancakes
pie|pies
melon|melons
nut|nuts
bean|beans
olive|olives
loaf|loaves
meal|meals
drink|drinks`),
  ...nounGroup('animal','A1',`
cat|cats
dog|dogs
rabbit|rabbits
mouse|mice
bird|birds
duck|ducks
horse|horses
cow|cows
pig|pigs
sheep|sheep
lion|lions
tiger|tigers
elephant|elephants
bear|bears
monkey|monkeys
giraffe|giraffes
zebra|zebras
frog|frogs`),
  ...nounGroup('animal','A2',`
fox|foxes
wolf|wolves
goose|geese
goat|goats
hen|hens
snake|snakes
crocodile|crocodiles
butterfly|butterflies
bee|bees
spider|spiders
ant|ants
owl|owls
eagle|eagles
parrot|parrots
penguin|penguins
dolphin|dolphins
whale|whales
shark|sharks
squirrel|squirrels
hamster|hamsters
animal|animals`),
  ...nounGroup('animal','B1',`
ox|oxen
hedgehog|hedgehogs
leopard|leopards`),
  ...nounGroup('person','A1',`
boy|boys
girl|girls
child|children
man|men
woman|women
teacher|teachers
doctor|doctors
nurse|nurses
driver|drivers
student|students
friend|friends
uncle|uncles
aunt|aunts
farmer|farmers
cook|cooks`),
  ...nounGroup('person','A2',`
pilot|pilots
painter|painters
writer|writers
musician|musicians
actor|actors
actress|actresses
engineer|engineers
pupil|pupils
neighbour|neighbours
cousin|cousins
waiter|waiters
waitress|waitresses
artist|artists
athlete|athletes
dentist|dentists`),
  ...nounGroup('person','B1',`
photographer|photographers
firefighter|firefighters
police officer|police officers
architect|architects
scientist|scientists
mechanic|mechanics
guide|guides`),
  ...nounGroup('object','A1',`
book|books
notebook|notebooks
pen|pens
pencil|pencils
ruler|rulers
bag|bags
umbrella|umbrellas
chair|chairs
table|tables
bed|beds
desk|desks
lamp|lamps
cup|cups
plate|plates
spoon|spoons
fork|forks
knife|knives
clock|clocks
box|boxes
car|cars
bus|buses
bike|bikes
train|trains
computer|computers
camera|cameras
phone|phones
key|keys
coat|coats
shoe|shoes
sock|socks
hat|hats
dress|dresses
shirt|shirts`),
  ...nounGroup('object','A2',`
shelf|shelves
brush|brushes
ladder|ladders
suitcase|suitcases
bottle|bottles
basket|baskets
mirror|mirrors
blanket|blankets
pillow|pillows
uniform|uniforms|a
jacket|jackets
glove|gloves
wallet|wallets
stamp|stamps
map|maps
toothbrush|toothbrushes`),
  ...nounGroup('object','B1',`
envelope|envelopes
saucepan|saucepans
kettle|kettles
drawer|drawers
screw|screws
hammer|hammers
tool|tools
engine|engines
coin|coins`),
  ...nounGroup('place','A1',`
school|schools
hospital|hospitals
museum|museums
hotel|hotels
restaurant|restaurants
park|parks
cinema|cinemas
station|stations
shop|shops
bank|banks
airport|airports
supermarket|supermarkets
zoo|zoos
village|villages
town|towns
city|cities
beach|beaches
garden|gardens
farm|farms
kitchen|kitchens
bedroom|bedrooms
room|rooms
road|roads
classroom|classrooms
building|buildings`),
  ...nounGroup('place','A2',`
university|universities|a
library|libraries
theatre|theatres
factory|factories
office|offices
bridge|bridges
church|churches
castle|castles
market|markets
square|squares
island|islands
forest|forests
river|rivers
mountain|mountains
lake|lakes`),
  ...nounGroup('place','B1',`
harbour|harbours
clinic|clinics
gallery|galleries
tunnel|tunnels
workshop|workshops`),
  ...nounGroup('other','A1',`
hour|hours|an
day|days
week|weeks
year|years
month|months
minute|minutes
story|stories
song|songs
word|words
question|questions
answer|answers
game|games
lesson|lessons
ticket|tickets
trip|trips
holiday|holidays
party|parties
idea|ideas
picture|pictures
letter|letters
foot|feet
tooth|teeth`),
  ...nounGroup('other','A2',`
poem|poems
journey|journeys
match|matches
mistake|mistakes
prize|prizes
rule|rules
problem|problems
dream|dreams
leaf|leaves
voice|voices
signal|signals
film|films
night|nights
morning|mornings
afternoon|afternoons
flower|flowers
star|stars`),
  ...nounGroup('other','B1',`
achievement|achievements
experiment|experiments
decision|decisions
suggestion|suggestions
advantage|advantages
disadvantage|disadvantages
event|events
performance|performances
appointment|appointments
invention|inventions`)
];

export const MASS = [
  'water','rice','bread','milk','sugar','salt','butter','flour',
  'advice','homework','information','furniture','equipment','luggage',
  'money','traffic','rubbish','music','weather','air','sand','snow','rain',
  'gold','wool','meat','news','knowledge','energy'
];

const adjectives = (level, rows) => rows.trim().split('\n').map(line => {
  const [base, comp, superl, nouns] = line.split('|');
  return {base, comp, super:superl, nouns:nouns.split(','), level};
});
export const ADJECTIVES = [
  ...adjectives('A1',`
tall|taller|tallest|boy,girl,giraffe
short|shorter|shortest|pencil,story,lesson
long|longer|longest|train,river,journey
fast|faster|fastest|car,train,horse
slow|slower|slowest|bus,bike,horse
young|younger|youngest|child,dog,teacher
big|bigger|biggest|elephant,box,city
small|smaller|smallest|mouse,cup,village
high|higher|highest|mountain,shelf,bridge
low|lower|lowest|shelf,bridge,table
wide|wider|widest|river,bridge,table
hot|hotter|hottest|pie,pancake,sausage
cold|colder|coldest|day,room,drink
warm|warmer|warmest|coat,blanket,jacket
cool|cooler|coolest|room,day,night
wet|wetter|wettest|coat,shoe,beach
clean|cleaner|cleanest|plate,kitchen,shirt
dirty|dirtier|dirtiest|shoe,shirt,kitchen
heavy|heavier|heaviest|bag,box,suitcase
light|lighter|lightest|bag,box,suitcase
dark|darker|darkest|bedroom,kitchen,forest
bright|brighter|brightest|lamp,star,bedroom
loud|louder|loudest|voice,song,bus
hard|harder|hardest|bed,problem,question
soft|softer|softest|pillow,blanket,bed
strong|stronger|strongest|man,horse,bear
weak|weaker|weakest|signal,child,animal
cheap|cheaper|cheapest|ticket,phone,coat
rich|richer|richest|farmer,man,woman
poor|poorer|poorest|farmer,man,woman
sweet|sweeter|sweetest|apple,pear,cake
fresh|fresher|freshest|loaf,sandwich,apple
good|better|best|book,game,film
bad|worse|worst|mistake,film,meal
happy|happier|happiest|child,boy,girl
funny|funnier|funniest|story,game,film
busy|busier|busiest|shop,airport,teacher
easy|easier|easiest|lesson,question,game
`),
  ...adjectives('A2',`
thick|thicker|thickest|book,coat,blanket
thin|thinner|thinnest|book,pencil,blanket
deep|deeper|deepest|river,lake,tunnel
safe|safer|safest|car,bridge,road
noisy|noisier|noisiest|bus,shop,classroom
lazy|lazier|laziest|cat,dog,boy
pretty|prettier|prettiest|flower,garden,dress
cloudy|cloudier|cloudiest|day,morning,afternoon
sunny|sunnier|sunniest|day,morning,afternoon
ugly|uglier|ugliest|building,coat,hat
brave|braver|bravest|man,pilot,firefighter
close|closer|closest|station,shop,hospital
ripe|riper|ripest|pear,banana,peach
beautiful|more beautiful|most beautiful|garden,flower,picture
expensive|more expensive|most expensive|coat,phone,ticket
difficult|more difficult|most difficult|lesson,question,problem
interesting|more interesting|most interesting|book,story,museum
dangerous|more dangerous|most dangerous|animal,road,journey
popular|more popular|most popular|game,song,film
comfortable|more comfortable|most comfortable|chair,bed,hotel
colourful|more colourful|most colourful|picture,dress,flower
important|more important|most important|question,decision,rule
useful|more useful|most useful|map,book,tool
helpful|more helpful|most helpful|teacher,friend,guide
exciting|more exciting|most exciting|game,match,journey
boring|more boring|most boring|story,lesson,film
famous|more famous|most famous|actor,artist,writer
crowded|more crowded|most crowded|bus,shop,station
delicious|more delicious|most delicious|cake,pie,pancake
modern|more modern|most modern|school,hotel,museum
`),
  ...adjectives('B1',`
careful|more careful|most careful|driver,artist,student
powerful|more powerful|most powerful|computer,car,engine
peaceful|more peaceful|most peaceful|village,garden,island
convenient|more convenient|most convenient|hotel,station,shop
unusual|more unusual|most unusual|story,picture,building
creative|more creative|most creative|artist,writer,painter
generous|more generous|most generous|neighbour,friend,uncle
patient|more patient|most patient|teacher,doctor,nurse
reliable|more reliable|most reliable|car,computer,phone
valuable|more valuable|most valuable|picture,coin,stamp
`)
];

// Обстоятельства времени, подходящие для типичных контекстов учебных заданий.
// use у Present Perfect: state – длительное состояние, action – действие/результат.
const cues = (tense, words) => words.map(text => ({text,tense}));
export const TIME = [
  ...cues('present',['every day','every morning','every Monday','on weekdays','at weekends','once a week','twice a month','every Friday afternoon','three times a week','every evening']),
  ...cues('continuous',['right now','at the moment','at this very moment','right this minute','as we speak','this very minute']),
  ...cues('past',['yesterday','last night','last Monday','last week','three days ago','two months ago','in 2018','last summer','a year ago','the day before yesterday']),
  ...cues('future',['tomorrow','tomorrow morning','next week','next month','next summer','in two days','the day after tomorrow','in a fortnight']),
  {text:'recently',tense:'perfect',use:'action'},
  {text:'this week',tense:'perfect',use:'action'},
  {text:'so far',tense:'perfect',use:'action'},
  {text:'up to now',tense:'perfect',use:'action'},
  {text:'since Monday',tense:'perfect',use:'state'},
  {text:'since last summer',tense:'perfect',use:'state'},
  {text:'since 2020',tense:'perfect',use:'state'},
  {text:'for three years now',tense:'perfect',use:'state'},
  {text:'since the start of term',tense:'perfect',use:'state'},
  {text:'in the past seven days',tense:'perfect',use:'action'},
  {text:'over the past month',tense:'perfect',use:'action'},
  {text:'already',tense:'perfect',use:'action',polarity:'affirmative'},
  {text:'yet',tense:'perfect',use:'action',polarity:'nonaffirmative'}
];
