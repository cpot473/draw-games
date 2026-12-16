// Animals for the drawing game. Line order = card order, and saved drawings are stored by position,
// so add new ones at the end.
// Format per line: Name|group|look|alias,alias
// group: mammal, bird, reptile, amphibian, fish or invertebrate. look is what CLIP reads besides the name: body shape, colours and the tell-tale feature, which tell it from
// its look-alikes. Aliases are what a child might type instead; each must fit one item only.
// After changing a name or a look, run tools/embed.mjs animals: tests/brain.test.js fails until the embeddings match.
const RAW = `
Lion|mammal|golden big cat with a thick shaggy mane and tufted tail|
Tiger|mammal|orange big cat with bold black stripes and white belly|
Cheetah|mammal|slim spotted yellow cat, small head, long legs, black tear lines on face|
Leopard|mammal|stocky yellow cat covered in dark rosette spots, no face lines|
Elephant|mammal|huge grey animal with a long trunk, big floppy ears and tusks|
Giraffe|mammal|very tall yellow animal with brown patches, very long neck, little horns|
Zebra|mammal|horse shape covered in black and white stripes, short upright mane|
Hippopotamus|mammal|huge round grey-brown body, wide mouth, tiny ears, short stubby legs|Hippo
Rhinoceros|mammal|heavy grey armoured body with a big horn on its snout|Rhino
Gorilla|mammal|huge black hairy ape with broad chest, long arms, no tail|
Chimpanzee|mammal|brown-black ape with big round ears, pale face, long arms, no tail|Chimp
Orangutan|mammal|shaggy orange-red ape with very long arms and a round face|Orang-utan
Monkey|mammal|small brown animal with long curly tail, long arms, round face|
Kangaroo|mammal|brown hopping animal with big back legs, long tail, pouch, tall ears|
Koala|mammal|grey fluffy tree-hugger with big round fuzzy ears and large black nose|Koala bear
Panda|mammal|round white body with black ears, eye patches, legs and shoulders|Giant panda
Polar Bear|mammal|huge white furry animal with small round ears and black nose|
Brown Bear|mammal|big shaggy brown furry animal, round ears, hump on shoulders|Grizzly bear,Grizzly
Wolf|mammal|grey dog-like animal with pointed ears, long snout and bushy tail|
Fox|mammal|small orange-red animal with pointed ears, white chest, big bushy tail|Red fox
Rabbit|mammal|small fluffy animal with two long upright ears and a round white tail|Bunny
Squirrel|mammal|small grey-brown animal with a huge bushy curled tail and little paws|
Hedgehog|mammal|small round animal covered in spiky spines with a pointy face|
Badger|mammal|stocky grey animal with a black and white striped face|
Deer|mammal|slender brown animal with spotted coat or branching antlers and long legs|
Mouse|mammal|tiny grey animal with round ears, pointed nose, long thin tail|
Bat|mammal|small dark flying animal with leathery wings and pointed ears|
Horse|mammal|tall brown animal with long face, flowing mane and tail, four hooves|
Cow|mammal|big white animal with black patches, horns, pink udder and hooves|
Pig|mammal|round pink animal with flat snout, floppy ears and curly tail|Hog
Sheep|mammal|fluffy white woolly body with a dark face and thin legs|Lamb
Goat|mammal|small hairy animal with curved horns, pointed beard and rectangular eyes|
Dog|mammal|friendly furry pet with floppy ears, wet nose and wagging tail|Puppy
Cat|mammal|small furry pet with pointed ears, whiskers and a long tail|Kitten,Kitty
Camel|mammal|tan animal with one or two humps and a long neck|
Dolphin|mammal|smooth grey sea animal with a beak-like snout and curved fin|
Blue Whale|mammal|gigantic blue-grey sea animal with a long smooth body and a tail fluke|
Orca|mammal|black and white sea animal with tall straight fin, white eye patches|Killer whale
Seal|mammal|smooth spotted grey sea animal with flippers, whiskers, no tusks, no ear flaps|
Walrus|mammal|huge brown wrinkled sea animal with two long tusks and bushy whiskers|
Otter|mammal|long slim brown water animal with whiskers, small ears, thick tail|
Sloth|mammal|shaggy grey-brown animal hanging upside down from a branch with long claws|
Platypus|mammal|brown furry body with a flat duck-like bill and webbed feet|
Meerkat|mammal|small sandy animal standing upright on hind legs with dark eye patches|
Mole|mammal|small dark velvety animal with pink pointed nose and big digging paws|
Raccoon|mammal|grey animal with a black bandit mask and a ringed bushy tail|Racoon
Skunk|mammal|black animal with a white stripe down its back and bushy tail|
Hamster|mammal|small round chubby golden-brown pet with puffy cheeks and tiny ears|
Llama|mammal|woolly long-necked animal with banana-shaped ears and a small head|
Lemur|mammal|grey furry animal, huge eyes, long black and white ringed tail|
Armadillo|mammal|small animal with a hard banded armoured shell and a pointed snout|
Beaver|mammal|brown furry animal with big front teeth and a flat paddle-shaped tail|
Moose|mammal|huge dark brown animal with broad flat antlers and a long droopy nose|
Hyena|mammal|spotted dog-like animal with a sloping back, round ears and a wide grin|
Eagle|bird|large brown bird with white head, hooked yellow beak and wide wings|
Owl|bird|round brown bird with huge round eyes, flat face and feathery ear tufts|
Penguin|bird|black and white upright bird with flippers, orange beak and webbed feet|
Ostrich|bird|huge flightless bird with bare long neck, small head and long thin legs|
Flamingo|bird|tall pink bird standing on one thin leg with a long curved neck|
Parrot|bird|bright colourful bird with a curved beak and a long tail|
Peacock|bird|blue bird with a huge fan of feathers covered in eye spots|
Swan|bird|large white bird with a long curved neck, orange beak and webbed feet|
Duck|bird|small bird with a flat yellow bill, webbed feet and waddling walk|
Robin|bird|tiny brown bird with a bright round red-orange breast|
Hummingbird|bird|tiny bright bird with a long thin beak hovering next to a flower|
Woodpecker|bird|black and white bird with a red head clinging to a tree trunk|
Pigeon|bird|plump grey bird with a green-purple neck and small head|
Crow|bird|all-black bird with a strong thick beak and glossy feathers|
Toucan|bird|black bird with a huge bright orange and yellow beak|
Kiwi|bird|small round brown fuzzy bird, long thin beak, no wings or tail|
Puffin|bird|small black and white bird with a bright orange and blue striped beak|
Chicken|bird|plump feathered farm bird with a red comb on its head and wattle|Hen
Seagull|bird|white and grey sea bird with long wings, yellow beak, webbed feet|Gull
Vulture|bird|large dark bird with a bald head, hooked beak and ruff of feathers|
Emu|bird|tall shaggy brown flightless bird with a long neck and long strong legs|
Crocodile|reptile|long green-grey scaly body with a narrow pointed snout and teeth showing|Croc
Alligator|reptile|long dark scaly body with a wide rounded U-shaped snout|Gator
Cobra|reptile|long snake rearing up with a wide flared hood behind its head|
Tortoise|reptile|big high domed shell, thick stumpy elephant-like legs, small head|
Turtle|reptile|flat smooth shell, flippers or webbed feet, usually in water|Sea turtle
Chameleon|reptile|green lizard with a curled tail, bulging eyes and long sticky tongue|
Gecko|reptile|small lizard with big eyes and wide sticky toes|
Iguana|reptile|large green lizard with a row of spikes down its back|
Komodo Dragon|reptile|huge heavy grey-brown lizard with a forked tongue and thick tail|Komodo
Frog|amphibian|smooth green body with long back legs, bulging eyes and webbed feet|
Toad|amphibian|squat brown body with bumpy warty skin and short legs|
Newt|amphibian|small slim lizard-like water animal with a flat tail and orange belly|
Salamander|amphibian|black lizard-like animal with bright yellow spots and a slimy skin|
Axolotl|amphibian|pink water animal with feathery gills sticking out and a smiling face|
Shark|fish|grey fish with a tall triangle back fin and sharp teeth|
Goldfish|fish|small orange fish with a flowing tail fin and round bowl-like shape|
Clownfish|fish|small orange fish with three white stripes outlined in black|
Salmon|fish|silver-pink streamlined fish with a forked tail and small spots|
Seahorse|fish|tiny upright fish with a horse-like head and a curled tail|
Pufferfish|fish|round spiky ballooned fish with big eyes and small fins|Blowfish
Stingray|fish|flat diamond-shaped sea animal with a long thin tail and wing-like fins|
Swordfish|fish|large fish with a long flat pointed sword on its nose|
Eel|fish|very long thin snake-like fish with a small fin along its body|
Tuna|fish|big torpedo-shaped silver-blue fish with a crescent tail|
Bee|invertebrate|small round yellow and black striped insect with wings and a stinger|Honeybee,Bumblebee
Butterfly|invertebrate|insect with two pairs of large colourful patterned wings and thin antennae|
Ant|invertebrate|tiny black insect with three body parts, six legs and bent antennae|
Ladybird|invertebrate|small round red beetle with black spots and a black head|Ladybug
Spider|invertebrate|round body with eight long legs, often hanging from a web|
Snail|invertebrate|slimy soft body with a spiral shell and two eye stalks|
Worm|invertebrate|long thin soft pink-brown tube with no legs, wriggling in soil|Earthworm
Octopus|invertebrate|round head with eight long curly arms covered in suckers|
Squid|invertebrate|long pointed body with a triangle fin, big eyes and ten tentacles|
Jellyfish|invertebrate|see-through dome-shaped bell with long wavy trailing tentacles|
Crab|invertebrate|wide round red shell, two big pincers, eight legs, sideways walk|
Starfish|invertebrate|orange five-pointed star shape living on the seabed|Sea star
Dragonfly|invertebrate|long thin body with two pairs of big clear wings, bulging eyes|
Grasshopper|invertebrate|green insect with huge bent back legs for jumping and long antennae|
Scorpion|invertebrate|eight legs, two front pincers and a long curved tail with a stinger|
Lobster|invertebrate|long red body with two big claws, long antennae and a segmented tail|
Snake|reptile|long thin legless scaly body curving in an S shape|Serpent
Donkey|mammal|small grey-brown horse-like animal with very long ears and a tufted tail|
Caterpillar|invertebrate|long green segmented worm-like body with many tiny legs on a leaf|
Beetle|invertebrate|oval shiny hard-shelled insect with six legs and short antennae|
Turkey|bird|big brown farm bird with a fanned tail, red wattle and bald head|
Fly|invertebrate|tiny dark insect with two clear wings and big round red eyes|Housefly
Wasp|invertebrate|slim yellow and black striped insect with a narrow waist and stinger|
Lizard|reptile|small scaly four-legged animal with a long thin tail and a flat head|
Goose|bird|big white or grey bird with a long thick neck and orange beak|
Pelican|bird|large white bird with a huge pouch hanging under its long beak|
`;

const ANIMALS = RAW.trim().split("\n").map((line, i) => {
  const [name, group, look, aliases] = line.split("|");
  return { num: i + 1, name, group, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-animals", // localStorage key for the Zoo and what the brain learnt
  title: "Draw an Animal!",
  name: "Animals", // the launcher's tile
  icon: "🦁",
  noun: "animal",
  dex: "Zoo", // where the player's drawings go
  items: ANIMALS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what it looks like
  prompts: ["a child's drawing of {}.", "a drawing of {}, {look}.", "{}"],
  chips: c => [{ text: c.group, color: `var(--${c.group})` }],
  colors: c => [`var(--${c.group})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
