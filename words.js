/* Word packs. Each entry is "word|clue". Add a line to add a word.
   The first words of Animals, Fruits and Countries come from the original animals.txt, fruits.txt and countries.txt. */
const PACKS = [
{ id:'animals', name:'Animals', color:'#d4551c', words:`
jackal|Wild dog cousin that howls at dusk
dog|Barks, fetches, forgives everything
cat|Lands on its feet, ignores its name
snake|All neck, no legs
elephant|Uses its nose as a hand
giraffe|Eats from the top of the tree
penguin|A bird in a dinner jacket
dolphin|Sleeps with half its brain awake
kangaroo|Carries its baby in a pocket
octopus|Three hearts and eight arms
cheetah|Fastest thing on four legs
flamingo|Turns pink from its dinner
hedgehog|Rolls into a ball of needles
chameleon|Its eyes look two ways at once
crocodile|Smiles underwater, best avoided
squirrel|Buries nuts and forgets where
platypus|Beak of a duck, tail of a beaver
raccoon|Masked bandit of the bins
peacock|Opens a fan with a hundred eyes
scorpion|Glows under ultraviolet light
walrus|Two long tusks and a moustache
panther|A big cat dressed in black
tortoise|Won a famous race slowly
buffalo|Heavy horns, muddy baths
otter|Holds hands while it naps
lynx|Tufted ears and snowshoe paws
falcon|Dives faster than a racing car
gazelle|Leaps to show it is not tired
iguana|A lizard that enjoys sunbathing
jellyfish|No brain, no bones, some sting`},
{ id:'fruits', name:'Fruits', color:'#b86e00', words:`
mango|King of fruits, and our hero
apple|One a day, or one on Newton
orange|Its name is also its colour
banana|Comes in its own wrapper
papaya|Orange inside, full of black seeds
cherry|Always sits on top of the cake
guava|Pink inside, smells like summer
pineapple|Wears a crown and armour
watermelon|Mostly water, and somewhat melon
strawberry|Keeps its seeds on the outside
pomegranate|A box of red jewels
apricot|A small, fuzzy, golden cousin of the peach
coconut|Milk behind a very hard shell
blueberry|Tiny, round and stains your shirt
grape|Grows in bunches, dries into raisins
lychee|Bumpy red skin, white and sweet inside
kiwi|Shares its name with a bird
peach|Fuzzy skin, big stone
plum|Dried, it becomes a prune
lemon|Makes your whole face fold up
avocado|A fruit that ended up on toast
raspberry|Also a rude noise
dragonfruit|Pink flames outside, speckled inside
fig|One of the oldest crops on Earth
dates|Sweet fruit of the desert palm
jackfruit|Largest fruit that grows on a tree
tangerine|Easy to peel, easy to share
cranberry|Bouncy, sour and red
persimmon|Orange autumn fruit, looks like a tomato
mulberry|Its leaves feed silkworms`},
{ id:'countries', name:'Countries', color:'#0b8378', words:`
pakistan|Home of K2 and the Indus
bahrain|Island kingdom in the Gulf
oman|Capital city is Muscat
qatar|Hosted the 2022 World Cup
england|Three lions on the shirt
japan|Bullet trains and Mount Fuji
brazil|Has won the most men's football World Cups
egypt|Pyramids beside the Nile
canada|Maple leaf on the flag
australia|A country and a continent
iceland|Volcanoes under glaciers
turkey|One city, two continents
morocco|Has a blue city, Chefchaouen
kenya|Great herds cross its Maasai Mara
norway|Deep fjords and northern lights
mexico|Gave the world chocolate and tacos
indonesia|Over seventeen thousand islands
argentina|Birthplace of tango
finland|Three million saunas
portugal|Westernmost edge of mainland Europe
switzerland|Alps, watches, square flag
malaysia|Twin towers in Kuala Lumpur
madagascar|Where wild lemurs live
nepal|Its flag is not a rectangle
jordan|Petra is carved from its rock
vietnam|Shaped like a long letter S
greece|The Olympics started here
new zealand|More sheep than people
sri lanka|A teardrop island famous for tea
kazakhstan|Largest landlocked country`},
{ id:'space', name:'Space', color:'#5b6cff', words:`
galaxy|Billions of stars in one swirl
comet|A dirty snowball with a tail
saturn|Best rings in the solar system
jupiter|Its red spot is a storm
nebula|A cloud where stars are born
eclipse|When one world hides another
asteroid|Rock that never became a planet
telescope|Brings faraway light closer
satellite|Goes round and round something bigger
astronaut|Floats for a living
gravity|The reason things come down
orbit|Falling forever and missing
supernova|A star's very loud goodbye
black hole|Gulp is one of these
rocket|Goes up on fire, on purpose
meteor|What people call a shooting star
mercury|Closest planet to the Sun
neptune|Windiest planet, very blue
constellation|Join the dots, but with stars
moonwalk|One small step, or a dance move
crater|The dent after a big impact
launchpad|Where the countdown ends
milky way|Our own galaxy
pulsar|A dead star that blinks like a lighthouse
quasar|Among the brightest objects known
spacesuit|A wearable spaceship
starlight|Old news by the time it reaches you
solar wind|Particles streaming off the Sun
titan|Saturn's largest moon
equinox|Day and night are equal`},
{ id:'food', name:'Food', color:'#d42a49', words:`
biryani|Layered rice that ends arguments
pizza|Round, in a square box, cut in triangles
noodles|Slurping is allowed
pancake|Flipped in a pan
samosa|A crisp triangle with a filling
burger|Named after Hamburg
sushi|Vinegared rice, often with fish
chocolate|Starts as a bitter bean
omelette|You have to break some eggs
sandwich|Named after an earl
lasagna|Pasta in floors, like a building
popcorn|Corn that explodes at the cinema
dumpling|A small parcel of dough
croissant|A buttery crescent
pickle|A cucumber with a past
waffle|A pancake with a grid
kebab|Dinner on a skewer
honey|Never really goes off
cinnamon|A spice that is tree bark
cheesecake|A dessert without much cake
falafel|Fried chickpea balls
hummus|Chickpeas, smoothed out
pretzel|Bread tied in a knot
yogurt|Milk plus helpful bacteria
spaghetti|Little strings, in Italian
mustard|Yellow, hot, made of seeds
curry|A word for hundreds of dishes
paratha|Flaky flatbread for breakfast
ketchup|Was once sold as medicine
jelly|Wobbles when you walk`},
{ id:'jobs', name:'Jobs', color:'#8a5a3c', words:`
engineer|Makes it work, then makes it better
doctor|Tells you to say aah
pilot|Best window at the office
teacher|Has eyes in the back of the head
plumber|Follows the drip
firefighter|Runs towards the smoke
architect|Draws houses before they exist
carpenter|Measures twice, cuts once
librarian|Knows where every story lives
journalist|Asks who, what, when, where and why
detective|Follows the clues
electrician|Lets there be light
photographer|Paints with light
farmer|Up before the rooster
dentist|Would like you to floss
scientist|Turns questions into experiments
programmer|Turns tea into code
astronomer|Works nights, looks up
beekeeper|Wears a veil to work
magician|Pulls a rabbit from a hat
goalkeeper|Allowed to use both hands
translator|Lives between two languages
surgeon|Very steady hands
tailor|Will hem your trousers
gardener|Talks to plants, gets results
locksmith|Opens doors for a living
veterinarian|Patients cannot say where it hurts
blacksmith|Hammer, anvil, sparks
zookeeper|Feeds lions on schedule
judge|Has the last word and a gavel`},
{ id:'sports', name:'Sports', color:'#2f8f46', words:`
cricket|Googlies, maidens and silly mid off
football|Twenty two people, one ball
tennis|Love means nothing here
hockey|Sticks, on grass or ice
swimming|Follow the line on the bottom
badminton|Played with a shuttlecock
volleyball|Three touches, then over the net
gymnastics|Flips, rings and a perfect landing
archery|Aim for the gold
wrestling|Pin the shoulders
cycling|Yellow jersey for the leader
squash|A game and a vegetable
snooker|Aim for one hundred and forty seven
marathon|A little over forty two kilometres
surfing|You need the right wave
karate|Empty hand, in Japanese
polo|Mallets on horseback
bowling|Three holes in the ball
climbing|Do not look down
fencing|Swords and white suits
kabaddi|Raid, tag and hold your breath
rowing|You win facing backwards
skateboard|Four wheels, many scraped knees
trampoline|What goes down comes up
javelin|A spear thrown for distance
triathlon|Swim, cycle, run, collapse
golf|Lowest score wins
rugby|Pass it backwards to go forwards
chess|A sport you play sitting down
judo|Throws on a mat, belts by colour`},
{ id:'nature', name:'Nature', color:'#527f16', words:`
volcano|A mountain with a temper
rainbow|Sun and rain at the same time
glacier|A river that moves very slowly
waterfall|A river that took the quick way
thunder|The sound lightning makes
desert|Less rain than anywhere
island|Water on every side
forest|You may not see it for the trees
avalanche|Snow in a hurry
earthquake|Measured by a seismograph
mountain|Climbed because it is there
tornado|A spinning funnel of wind
coral reef|A city built by tiny animals
mushroom|Neither plant nor animal
sunflower|Turns its face to the light
cactus|Stores water, wears spikes
monsoon|The season when it all comes down
canyon|Carved by a patient river
bamboo|Can grow almost a metre a day
lagoon|Calm water behind a reef
lightning|Hotter than the Sun's surface
snowflake|Always six sided
quicksand|Do not struggle
aurora|Curtains of light near the poles
geyser|Hot water on a timer
fossil|A very old impression
oxygen|You are using it now
tsunami|Harbour wave, in Japanese
blizzard|Snow plus wind plus no visibility
jungle|Dense, green and loud`},
{ id:'inventions', name:'Inventions', color:'#3c7dd9', words:`
computer|Once filled a whole room
wheel|Nobody has managed to improve the shape
telephone|Bell made the first famous call
compass|Always points north
airplane|Two brothers flew it first
battery|Always flat when you need it
microscope|Makes the tiny enormous
umbrella|Forgotten on every bus
bicycle|The most efficient way to move yourself
printer|Jams when you are late
calculator|Does the sums at school, secretly
robot|From a Czech word for forced work
internet|You are probably on it now
camera|Started as a dark box
elevator|Has only ups and downs
keyboard|The top row spells QWERTY
transistor|Billions fit on a chip
parachute|Must work the first time
zipper|Teeth that hold your jacket shut
refrigerator|The light really does go off
algorithm|A recipe a machine can follow
laser|Light in perfect step
thermometer|Takes your temperature
windmill|Don Quixote fought these
lighthouse|Warns ships with a beam
hourglass|Time, measured in sand
submarine|A ship that sinks on purpose
paper|Invented in China, folded everywhere
velcro|Inspired by burrs on a dog
clock|Has hands but cannot clap`},
{ id:'music', name:'Music', color:'#c23b8f', words:`
guitar|Six strings, usually
piano|Eighty eight keys
drums|The neighbours' least favourite
violin|Four strings and a bow
trumpet|Three valves and strong lips
rhythm|A word with no a, e, i, o or u
orchestra|Everyone follows one small stick
melody|The part you hum later
harmonica|An instrument that fits in a pocket
saxophone|Brass body, but a woodwind
concert|Loud, crowded, worth it
karaoke|Empty orchestra, in Japanese
sitar|Long neck, humming strings
tabla|A pair of hand drums
flute|Blow across it, not into it
singer|The one with the microphone
opera|Ends in tragedy, at full volume
jazz|Made up as it goes along
symphony|Beethoven wrote nine
chorus|The part everyone knows
accordion|Squeeze to play
headphones|Keep the music to yourself
cello|A violin you sit behind
bagpipes|Scotland's loudest export
composer|Writes the notes
lullaby|A song that should end in snoring
metronome|Tick, tock, keep in time
tambourine|Shake it or slap it
xylophone|The reason X is in alphabet books
encore|One more song, shouted in French`}
].map(p => ({...p, words: p.words.trim().split('\n').map(l => { const [w,c] = l.split('|'); return {w, c}; })}));

/* Difficulty: rare letters make a word harder, more different letters make it easier. */
const FREQ = 'etaoinshrdlcumwfgypbvkjxqz';
function wordDifficulty(w){
  const u = [...new Set(w.replace(/ /g,''))];
  return u.reduce((s,c) => s + FREQ.indexOf(c), 0) / u.length - u.length * .75;
}
const ALL_WORDS = PACKS.flatMap(p => p.words.map(x => ({...x, pack:p.id, d:wordDifficulty(x.w)}))).sort((a,b) => a.d - b.d);
