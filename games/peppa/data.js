// Peppa Pig characters (UK names) for the drawing game. Line order = card order, and saved drawings are stored by
// position, so add new characters at the end.
// Format per line: Name|animal|role|look|alias,alias
// role: child, parent, grandparent, grown-up or other (pets and toys). look is what CLIP reads besides the name:
// the animal and its colours and clothes, which are what tell a family apart in a drawing. Aliases are what a child
// might type instead; each must fit one character only (so not "Mummy" or "Grandpa").
// After changing a name or a look, run tools/embed.mjs peppa: tests/brain.test.js fails until the embeddings match.
const RAW = `
Peppa Pig|pig|child|a little pink pig in a red dress|Peppa
George Pig|pig|child|a little pink pig in a blue top holding a green toy dinosaur|George
Mummy Pig|pig|parent|a grown-up pink pig in an orange dress|
Daddy Pig|pig|parent|a big round pink pig with glasses and a beard in a green shirt|
Granny Pig|pig|grandparent|an old pink pig in a magenta dress|Granny
Grandpa Pig|pig|grandparent|an old pink pig in a dark blue shirt|Grandpa
Evie Pig|pig|child|a tiny baby pink pig|Evie
Chloé Pig|pig|child|a pink pig girl in a yellow dress|Chloé,Chloe Pig
Alexander Pig|pig|child|a tiny baby pink pig in a nappy|Alexander,Baby Alexander
Uncle Pig|pig|grown-up|a grown-up pink pig in a dark blue shirt|
Auntie Pig|pig|grown-up|a grown-up pink pig in a pink spotty dress|Aunty Pig
Auntie Dottie Pig|pig|grown-up|a grown-up pink pig in a light blue spotty dress with big glasses|Dottie,Aunty Dottie
Suzy Sheep|sheep|child|a fluffy white sheep in a pink dress|Suzy
Mummy Sheep|sheep|parent|a grown-up fluffy white sheep in a bright pink dress|
Charlotte Sheep|sheep|child|a fluffy white sheep girl in a yellow dress|Charlotte
Granny Sheep|sheep|grandparent|an old fluffy white sheep in a pink flowery dress|
Rebecca Rabbit|rabbit|child|a brown rabbit with long ears in a light blue dress|Rebecca
Richard Rabbit|rabbit|child|a little brown rabbit with long ears in a dark blue top|Richard
Mummy Rabbit|rabbit|parent|a grown-up brown rabbit with long ears in a yellow dress|
Miss Rabbit|rabbit|grown-up|a busy brown rabbit with long ears in a yellow dress and a work hat|Mrs Rabbit
Mr. Rabbit|rabbit|parent|a grown-up brown rabbit with long ears in a shirt|Mister Rabbit,Daddy Rabbit
Grampy Rabbit|rabbit|grandparent|an old brown rabbit with long ears, grey whiskers and a flat cap|Grampy,Grandpa Rabbit
Danny Dog|dog|child|a brown puppy dog with floppy ears in a purple top|Danny
Mummy Dog|dog|parent|a grown-up brown dog with floppy ears in a dress|
Captain Dog|dog|parent|a brown dog with floppy ears in a sea captain's hat and jacket|Daddy Dog
Grandad Dog|dog|grandparent|an old brown dog with floppy ears and grey whiskers|Granddad Dog,Grandpa Dog
Pedro Pony|pony|child|a brown pony with glasses in a yellow top|Pedro
Mummy Pony|pony|parent|a grown-up brown pony in a yellow dress|
Doctor Pony|pony|parent|a grown-up brown pony with glasses in a green shirt|Dr Pony,Daddy Pony
Zoe Zebra|zebra|child|a black and white striped zebra in a purple dress|Zoe,Zoë Zebra
Zuzu Zebra|zebra|child|a baby striped zebra in a lilac dress|Zuzu
Zaza Zebra|zebra|child|a baby striped zebra in a lilac dress, Zuzu's twin|Zaza
Mummy Zebra|zebra|parent|a grown-up striped zebra in a green dress|
Mr. Zebra|zebra|parent|a striped zebra postman with a cap and a bag of letters|Mister Zebra,Daddy Zebra
Emily Elephant|elephant|child|a grey elephant with a trunk and big ears in a yellow dress|Emily
Edmond Elephant|elephant|child|a little grey elephant with a trunk in a green top|Edmond
Mummy Elephant|elephant|parent|a grown-up grey elephant with a trunk in a light purple dress|
Doctor Elephant|elephant|grown-up|a grey elephant dentist with a trunk, a white coat and a red bow tie|Dr Elephant,Daddy Elephant
Candy Cat|cat|child|an orange cat with whiskers and pointy ears in a turquoise dress|Candy
Mummy Cat|cat|parent|a grown-up orange cat with whiskers in a red dress|Mrs Cat
Daddy Cat|cat|parent|a grown-up orange cat with whiskers in a dark blue shirt|Mr Cat,Mister Cat
Freddy Fox|fox|child|an orange fox with a bushy tail in a dark red top|Freddy
Mrs. Fox|fox|parent|a grown-up orange fox with a bushy tail in a pale yellow dress|Mummy Fox
Mr. Fox|fox|parent|a grown-up orange fox with a bushy tail in a shopkeeper's apron|Mister Fox,Daddy Fox
Wendy Wolf|wolf|child|a grey wolf with pointy ears in a lilac dress|Wendy
Wyatt Wolf|wolf|child|a little grey wolf with pointy ears in an orange top|Wyatt
Mr. Wolf|wolf|parent|a big grey wolf with pointy ears|Mister Wolf,Daddy Wolf
Gerald Giraffe|giraffe|child|a yellow giraffe with brown spots and a very long neck|Gerald
Mr. Giraffe|giraffe|grown-up|a tall spotted giraffe zookeeper|Mister Giraffe
Molly Mole|mole|child|a dark grey mole with blue glasses in a purple dress|Molly
Mandy Mouse|mouse|child|a beige mouse with round ears and a long tail in a pink dress|Mandy
Mummy Mouse|mouse|parent|a grown-up beige mouse with round ears in a purple top|
Daddy Mouse|mouse|parent|a grown-up beige mouse with round ears in a dark blue shirt|
Belinda Bear|bear|child|a brown bear with pink glasses in a red and black striped dress|Belinda
Birgit Bear|bear|child|a brown bear in a purple dress and a yellow hat with a daisy|Birgit
Penny Polar Bear|polar bear|child|a white polar bear girl in a dress|Penny
Doctor Brown Bear|bear|grown-up|a brown bear doctor with a stethoscope and a white coat|Dr Brown Bear,Doctor Bear
Kylie Kangaroo|kangaroo|child|a brown kangaroo with a long tail and big feet|Kylie
Joey Kangaroo|kangaroo|child|a little brown kangaroo with a long tail in a light blue top|Joey
Mummy Kangaroo|kangaroo|parent|a big brown kangaroo with a pouch|
Daddy Kangaroo|kangaroo|parent|a big brown kangaroo with a long tail|
Delphine Donkey|donkey|child|a grey donkey with long ears in a purple dress|Delphine
Didier Donkey|donkey|child|a little grey donkey with long ears in an orange top|Didier
Monsieur Donkey|donkey|parent|a grey donkey with long ears and a moustache in a blue shirt|Mister Donkey,Daddy Donkey
Mummy Donkey|donkey|parent|a grown-up grey donkey with long ears in a yellow dress|Madame Donkey
Peggi Panda|panda|child|a black and white panda in a red dress|Peggi,Peggy Panda
Pandora Panda|panda|child|a black and white panda in a yellow dress|Pandora
Gabriella Goat|goat|child|a white goat with little horns in a turquoise dress|Gabriella
Simon Squirrel|squirrel|child|an orange squirrel with a bushy tail in a dark blue top|Simon
Rohan Rhino|rhino|child|a grey rhino with a horn on its nose in a light green top|Rohan
Rajiv Rhino|rhino|child|a bigger grey rhino with a horn on its nose in a blue top|Rajiv
Madame Gazelle|gazelle|grown-up|a tan gazelle teacher with curved horns and long legs|Gazelle,Madame Gigi Gazelle
Mr. Bull|bull|grown-up|a big brown bull with horns, a hard hat and a yellow vest|Mister Bull
Doctor Hamster|hamster|grown-up|a small hamster vet in a light green dress|Dr Hamster
Mr. Potato|potato|grown-up|a brown potato with arms, legs and a smiling face|Mister Potato
Mademoiselle Potato|potato|grown-up|a brown potato with arms, legs and a smiling face in a fancy dress|Miss Potato
Super Potato|potato|other|a potato superhero with a cape and a mask|Superpotato
Mr. Badger|badger|grown-up|a black and white striped badger gardener with a green hat|Mister Badger
Teddy|teddy bear|other|a small brown toy teddy bear|Peppa's Teddy
Mr. Dinosaur|dinosaur|other|a green toy dinosaur with spikes on its back|Mister Dinosaur,Dinosaur
Polly Parrot|parrot|other|a colourful parrot with a curved beak|Polly
Goldie|fish|other|a small orange goldfish in a fish bowl|Goldie the Fish
Tiddles|tortoise|other|a green tortoise with a round shell|Tiddles the Tortoise
Mr. Skinnylegs|spider|other|a black spider with eight long skinny legs|Mister Skinnylegs,Skinnylegs
`;

const CHARACTERS = RAW.trim().split("\n").map((line, i) => {
  const [name, animal, role, look, aliases] = line.split("|");
  return { num: i + 1, name, animal, role, look, aliases: aliases ? aliases.split(",") : undefined };
});

// An animal's colour, from theme.css: --pig, --polar-bear and so on.
const colour = c => `var(--${c.animal.replace(/ /g, "-")})`;

const GAME = {
  id: "draw-peppa", // localStorage key for the Scrapbook and what the brain learnt
  title: "Draw Peppa Pig!",
  name: "Peppa Pig", // the launcher's tile
  icon: "🐷",
  noun: "character",
  dex: "Scrapbook", // where the player's drawings go
  items: CHARACTERS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the character looks like
  prompts: ["a child's drawing of {}, {look}.", "a drawing of {look}, called {}.", "{} from Peppa Pig"],
  chips: c => [{ text: c.animal, color: colour(c) }, { text: c.role, color: "var(--accent)" }],
  colors: c => [colour(c), "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
