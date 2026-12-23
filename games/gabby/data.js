// Gabby's Dollhouse characters for the drawing game: the show, its Doozie Dogs and the film. Line order = card order,
// and saved drawings are stored by position, so add new characters at the end.
// Format per line: Name|group|kind|look|alias,alias
// group: people, cats, dogs or friends. look is what CLIP reads besides the name: most are a cat mixed with something
// else, so that, the colours and what they wear are what tell them apart in a drawing. Aliases are what a child might
// type instead; each must fit one character only (so not "DJ" or "Box").
// After changing a name or a look, run tools/embed.mjs gabby: tests/brain.test.js fails until the embeddings match.
const RAW = `
Gabby|people|girl|a girl with long wavy brown hair, a cat ears headband and a pink cardigan|Gabby Girl
Pandy Paws|cats|panda cat|a panda cat, white with black patches and a grey muzzle|Pandy
Cakey Cat|cats|cupcake cat|a little white cupcake cat with rainbow sprinkles on its head and a pink and purple cupcake wrapper|Cakey
MerCat|cats|mermaid cat|a turquoise mermaid cat with a fish tail|
Kitty Fairy|cats|fairy cat|a pink fairy cat with wings, a flower crown and a green flower dress|
DJ Catnip|cats|DJ cat|a lavender purple cat in a reddish-pink hoodie, with a long stretchy tail|Catnip
Carlita|cats|car cat|a purple racing car with wheels, teal stripes and cat ears|
CatRat|cats|rat cat|a blue rat cat with dark blue markings|
Pillow Cat|cats|pillow cat|a patchwork pillow shaped like a cat, in many colours, with a long pink tail|Pillow
Baby Box|cats|box cat|a little cardboard box cat with light pink hair and a light blue paper cup for clothes|
Mama Box|cats|box cat|a cardboard box cat with magenta hair in a bun and a yellow dress with pink hearts|Mummy Box
Marty the Party Cat|cats|party cat|an orange and pink cat with a party hat, and shoes with wheels|Marty,Party Cat
Benny Box|cats|box cat|a baby cardboard cat with short cyan hair, a cyan top and a nappy|Benny
The Box Brothers|cats|box cat|little cardboard box cats with square eyes|Box Brothers
Bakey|cats|cupcake cat|a little cupcake cat with pink icing|
Flakey|cats|cupcake cat|a little cupcake cat with blue icing|
Marshapan|cats|cupcake cat|a little cupcake cat with green icing|Marzipan
Paddycake|cats|cupcake cat|a little cupcake cat with yellow icing|Pattycake
Sunny Cat|cats|mermaid cat|a light orange mermaid cat with a pink and purple tail and a sun on her head|
DJ Comet|cats|alien cat|a light green alien cat in a white spacesuit with a clear visor|Comet
Luli-Loo|cats|fairy cat|a little light blue fairy cat with rainbow ears and legs|Lulu Loo
Fluffy Flufferton|cats|pop star|a very fluffy snow-white cat with rosy cheeks|Fluffy
Kico the Kittycorn|cats|unicorn cat|a brown unicorn cat with a rainbow horn and a purple mane and tail|Kico,Kittycorn
Figgy|cats|elf cat|a fluffy pink cat dressed as a Christmas elf|
Santa Kitty|cats|Santa cat|an orange cat dressed as Santa Claus|Santa
Candy Cane|cats|reindeer cat|a red reindeer cat with antlers|
Kitty Narwhal|friends|narwhal|a mint green narwhal with a white tummy and a rainbow tusk|Narwhal
Kitty Squiddy|friends|squid cat|a blue and purple squid cat with tentacles|Squiddy
The Kittyfish|friends|fish cat|a little fish with a cat's face and ears|Kittyfish,Kitty Fish
Grandma CatRat|cats|rat cat|an old grandma rat cat covered in polka dots|
Hamster Kitties|friends|hamster cat|tiny round hamster cats|Hamster Kitty
Kitty Gnomes|friends|gnome cat|little garden gnome cats|Kitty Gnome
Dust Bunnies|friends|bunny|small fluffy round bunnies made of dust|Dust Bunny,The Dust Bunnies
Bitty Fairy|friends|fairy fly|a little black fairy fly with wings and colourful spots|
Spongey-Saurus|friends|dinosaur|a green dinosaur|Spongy Saurus
Pete|friends|polar bear|a white polar bear|Pete the Polar Bear
The Cat-A-Vator|friends|lift|a lift that looks like a cat, an elevator with doors|Catavator
Hungry Dragon|friends|dragon|a dragon made of paper cups|
Cookie Bobby|cats|sweets cat|a big cat made of cookies, candy and sweets|
Doozie|people|girl|a girl with dark brown hair in two curly pigtails, an orange t-shirt and blue dungarees|
Puggie Paws|dogs|puggle|a brown puggle puppy in a cream suit with colourful spots|Puggie
CreamPup|dogs|ice cream dog|an ice cream puppy with curly blue hair, in a purple ice cream cone|
Seaquin|dogs|mermaid dog|a pale orange mermaid dog with long pink hair and a pink seahorse tail|
DreamPup|dogs|unicorn dog|a pastel pink unicorn puppy with rainbow cloud-shaped glasses|
PixiePup|dogs|pixie dog|a fairy puppy with wings|
BoxPup|dogs|box dog|a puppy made of a cardboard box|
GamePup|dogs|controller dog|a video game controller with buttons and dog ears|
Crouton|dogs|toast dog|a puppy shaped like a slice of toast, with butter for a nose|Crouton Bredington
Swaggy|dogs|music dog|a tan dog with purple ears and a blue woolly hat|Swaggy Waggy
Floyd|cats|real cat|a real tabby cat with stripes|
Grandma Gigi|people|grandma|a smiling old lady, a grandma|Gigi
Vera|people|cat lady|a lady with lavender purple hair and dark red clothes, with nails like cat claws|
Chumsley|cats|toy cat|an old orange toy cat with a white tummy and a light blue bow tie|
`;

const CHARACTERS = RAW.trim().split("\n").map((line, i) => {
  const [name, group, kind, look, aliases] = line.split("|");
  return { num: i + 1, name, group, kind, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-gabby", // localStorage key for the Dollhouse and what the brain learnt
  title: "Draw Gabby's Dollhouse!",
  name: "Gabby's Dollhouse", // the launcher's tile
  icon: "🐱",
  noun: "character",
  dex: "Dollhouse", // where the player's drawings go
  items: CHARACTERS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the character looks like
  prompts: ["a child's drawing of {}, {look}.", "a drawing of {look}, called {}."],
  chips: c => [{ text: c.kind, color: `var(--${c.group})` }],
  colors: c => [`var(--${c.group})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
