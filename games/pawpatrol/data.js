// Paw Patrol characters for the drawing game, with Rubble & Crew. Line order = card order, and saved drawings are
// stored by position, so add new characters at the end.
// Format per line: Name|group|job|look|alias,alias
// group: pups, crew (Rubble's family), people, animals or villains. look is what CLIP reads besides the name: the pups
// are told apart by their breed and the colour of their hat and vest, and the names (Chase, Rocky, Coral) say neither.
// Aliases are what a child might type instead; each must fit one character only (so not "Turbot" or "Humdinger").
// After changing a name or a look, run tools/embed.mjs pawpatrol: tests/brain.test.js fails until the embeddings match.
const RAW = `
Chase|pups|police pup|a brown german shepherd puppy in a blue police hat and a blue vest|
Marshall|pups|fire pup|a dalmatian puppy, white with black spots, in a red firefighter helmet and a red vest|
Skye|pups|flying pup|a little light brown cockapoo puppy in a pink pilot helmet and a pink vest|Sky
Rubble|pups|building pup|a brown and cream bulldog puppy in a yellow hard hat and a yellow vest|
Rocky|pups|recycling pup|a grey puppy with white paws in a green cap and a green vest|
Zuma|pups|water pup|a chocolate brown labrador puppy in an orange helmet and an orange vest|
Everest|pups|snow pup|a pale purple and white husky puppy in a snow hat|
Tracker|pups|jungle pup|a brown and white puppy with big ears in an olive green hat and vest|
Rex|pups|dinosaur pup|a black, brown and cream puppy with a wheelchair for his back legs and a green vest|
Liberty|pups|city pup|a long-haired brown dachshund puppy in a coral pink vest|
Ryder|people|leader|a boy with spiky brown hair in a red, white and blue vest|
Tuck|pups|mighty twin|a tiny golden retriever puppy superhero in a blue mask|
Ella|pups|mighty twin|a giant golden retriever puppy superhero in a blue mask|
Al|pups|truck pup|a brown and white basset hound with long floppy ears in a red and grey cap|
Coral|pups|mer-pup|a light brown mermaid puppy with a fish tail and a purple suit|
Roxi|pups|monster truck pup|a fluffy white samoyed puppy in a purple helmet and a purple suit|Roxy
Robo-Dog|pups|robot|a white robot dog with blue ears and an orange collar|
Nano|pups|junior patroller|a tiny fluffy light orange pomeranian puppy in a blue cap and a blue scarf|
Mini|pups|junior patroller|a tiny fluffy light orange pomeranian puppy in a yellow cap and a yellow scarf|
Tot|pups|junior patroller|a tiny fluffy light orange pomeranian puppy in a red cap and a red scarf|
Mix|crew|building pup|a pale pink spotted bulldog puppy in a dark purple-blue hard hat and vest|
Charger|crew|building pup|a dark grey french bulldog puppy in a red hard hat and a red vest|
Wheeler|crew|building pup|a white puppy with light brown patches in a blue hard hat and a blue vest|
Motor|crew|building pup|a little grey bulldog puppy in a teal hard hat and a teal vest|
Auntie Crane|crew|building pup|a grown-up beige and white bulldog in a white hard hat and an orange vest|Aunty Crane
Grandpa Gravel|crew|cook|an old brown and white bulldog in an apron and a turquoise vest|
Mayor Goodway|people|mayor|a woman with wavy dark brown hair in a smart jacket and skirt, with gold earrings|Goodway
Cap'n Turbot|people|sea captain|a man with a red knitted hat, square glasses and yellow rubber overalls|Captain Turbot
Francois Turbot|people|artist|a man with a beret, a moustache, round pink glasses and a red and white striped shirt|Francois
Mr. Porter|people|café owner|a bald man with a moustache in a light blue shirt and a green apron|Mister Porter
Alex Porter|people|Mr. Porter's grandson|a little boy with spiky light brown hair and an orange t-shirt|Alex
Farmer Yumi|people|farmer|a woman farmer with long brown plaits, a cowboy hat and blue overalls|Yumi
Farmer Al|people|farmer|a man farmer with a beard, a red and white cap and overalls|
Katie|people|pet groomer|a girl with long blonde hair, a red hairband and a pink striped dress|
Jake|people|snowboarder|a man on a snowboard in a green helmet and a green jacket|
Carlos|people|jungle explorer|a boy with dark brown hair and a beige explorer hat|
Ace Sorensen|people|stunt pilot|a woman pilot with orange pigtails, a blue flying cap and red trousers|Ace
Daring Danny X|people|stunt kid|a boy with messy orange hair and a yellow shirt with a big letter X on it|Danny,Danny X
Princess of Barkingburg|people|princess|a princess, a girl with a crown and a long dress|Princess,The Princess
Cali|animals|Katie's cat|a pale grey and white cat in a purple collar with a gold bell|
Chickaletta|animals|chicken|a white chicken with an orange beak|
Wally|animals|walrus|a brown walrus with a moustache and two long white tusks|Wally the Walrus
Wild|animals|Cat Pack|an orange tabby cat superhero in an orange suit|Wild Cat
Rory|animals|Cat Pack|a white cat superhero in a white and light blue suit|
Shade|animals|Cat Pack|a black cat superhero with a white chest in a purple suit|
Leo|animals|Cat Pack|a tabby cat superhero in a yellow suit, like a lion|
Mr. Ducky Doo|animals|duck|a mallard duck|Mister Ducky Doo,Ducky Doo
Mayor Humdinger|villains|mayor|a man with a big curly moustache, a purple top hat and a purple jacket|
Harold Humdinger|villains|Mayor Humdinger's nephew|a boy in purple armour and a purple helmet|Harold
Cat Chase|villains|Kitten Catastrophe Crew|a kitten in a blue police hat and a blue vest|
Cat Marshall|villains|Kitten Catastrophe Crew|a white kitten with black spots in a red firefighter helmet|
Cat Skye|villains|Kitten Catastrophe Crew|a kitten in a pink pilot helmet and a pink vest|
Cat Rubble|villains|Kitten Catastrophe Crew|a kitten in a yellow hard hat and a yellow vest|
Cat Rocky|villains|Kitten Catastrophe Crew|a grey and white kitten in a green cap and a green vest|
Cat Zuma|villains|Kitten Catastrophe Crew|a chocolate brown kitten in an orange helmet and an orange vest|
Sweetie|villains|royal pup|a small curly white terrier puppy with a pink tiara|
Busby|villains|Sweetie's robot toy|a green robot frog in silver armour|Buzby
Sid Swashbuckle|villains|pirate captain|a pirate boy with red hair and a black pirate hat|Sid
Arrby|villains|pirate pup|a brown dachshund pirate in a red and white striped cap|
Ladybird|villains|thief|a tall thin woman with orange hair in a dark blue hood shaped like a bird's head|
Copycat|villains|copying cat|an orange cat in a purple and silver suit|The Copycat
Cheetah|villains|racing driver|a woman racing driver with blonde pigtails and a purple helmet with cat ears|The Cheetah
Hubcap|villains|Ruff-Ruff Pack|a grey boston terrier dog in a black helmet with spikes and a brown leather jacket|
Dwayne|villains|Ruff-Ruff Pack|a tall light brown great dane dog in a biker jacket and a grey helmet with goggles|
Gasket|villains|Ruff-Ruff Pack|a grey and white malamute dog in a black helmet with spikes and a brown leather jacket|
Duke of Flappington|villains|duke|a boy with slicked-back hair in a dark red jacket with gold buttons and a fur collar|Duke
Jean-Claude|villains|the Duke's eagle|a golden brown eagle with bushy eyebrows and a necklace|Jean Claude
Claw|villains|knight|a doberman dog, a knight|
Sparks|villains|Claw's dragon|a red dragon with wings|
Moby|villains|mer-pup|a brown and white curly mermaid dog with a blue streak and a fish tail|
McSquidly|villains|Moby's sidekick|a yellow squid with orange spots and pink eyes|
Boomer|villains|monster truck driver|a big brown bullmastiff dog in a dark green helmet with flames on it|
Frank|villains|Boomer's sidekick|a small brown and white ferret|
Speed Meister|villains|bad builder|a thin man with messy black hair and a moustache, in a dark blue hard hat and overalls|
Mr. McTurtle|villains|Speed Meister's pet|a green turtle with a brown shell, a blue scarf and a cap|Mister McTurtle,McTurtle
`;

const CHARACTERS = RAW.trim().split("\n").map((line, i) => {
  const [name, group, job, look, aliases] = line.split("|");
  return { num: i + 1, name, group, job, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-pawpatrol", // localStorage key for the Pup Pack and what the brain learnt
  title: "Draw the Paw Patrol!",
  name: "Paw Patrol", // the launcher's tile
  icon: "🐾",
  noun: "character",
  dex: "Pup Pack", // where the player's drawings go
  items: CHARACTERS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the character looks like
  prompts: ["a child's drawing of {}, {look}.", "a drawing of {look}, called {}."],
  chips: c => [{ text: c.job, color: `var(--${c.group})` }],
  colors: c => [`var(--${c.group})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
