// Bluey characters for the drawing game. Line order = card order, and saved drawings are stored by position,
// so add new characters at the end.
// Format per line: Name|group|breed|look|alias,alias
// group: family, neighbours, school, kindy, grown-ups or others. look is what CLIP reads besides the name: almost
// everyone is a dog, so the breed, colours and age are what tell them apart in a drawing. Aliases are what a child
// might type instead; each must fit one character only (so not "Mum", "Dad" or "Grandpa").
// After changing a name or a look, run tools/embed.mjs bluey: tests/brain.test.js fails until the embeddings match.
const RAW = `
Bluey|family|blue heeler|a blue heeler puppy, blue with dark blue patches and a tan face|Bluey Heeler
Bingo|family|red heeler|a little red heeler puppy, orange with cream patches|Bingo Heeler
Bandit|family|blue heeler|a big grown-up blue heeler dog, blue with dark blue patches|Bandit Heeler
Chilli|family|red heeler|a grown-up red heeler dog, orange with cream patches|Chilli Heeler
Muffin|family|white heeler|a white heeler puppy, white and light grey with grey ears|Muffin Heeler
Socks|family|blue heeler|a tiny blue heeler puppy on all fours|Socks Heeler
Stripe|family|blue heeler|a grown-up blue heeler dog, Bandit's brother|Uncle Stripe,Stripe Heeler
Trixie|family|white heeler|a grown-up white heeler dog, white and light grey|Aunt Trixie,Trixie Heeler
Uncle Rad|family|heeler|a tall thin grown-up heeler dog, blue and red-brown|Radley,Radley Heeler
Frisky|family|cocker spaniel|a grown-up cocker spaniel with long floppy ears|Aunt Frisky
Nana|family|blue heeler|an old blue heeler dog, a grandma|Chris Heeler
Grandpa Bob|family|white heeler|an old white heeler dog, a grandpa|Bob,Bob Heeler,Bobba
Grandad|family|red heeler|an old red heeler dog, a grandad|Mort,Mort Cattle,Grandad Mort
Brandy|family|red heeler|a grown-up red heeler dog, orange with cream patches, Chilli's sister|Brandy Cattle,Aunt Brandy
Lucky|neighbours|labrador|a yellow labrador puppy with floppy ears|
Pat|neighbours|labrador|a big grown-up yellow labrador dog|Lucky's Dad
Chucky|neighbours|labrador|a little yellow labrador puppy|
Janelle|neighbours|labrador|a grown-up yellow labrador dog|Lucky's Mum
Judo|neighbours|chow chow|a fluffy white chow chow puppy|
Wendy|neighbours|chow chow|a grown-up fluffy white chow chow dog|Judo's Mum
Doreen|neighbours|mountain dog|an old fluffy white mountain dog|
Chloe|school|dalmatian|a dalmatian puppy, white with black spots|
Rusty|school|kelpie|a red kelpie puppy with pointy ears|
Mackenzie|school|border collie|a border collie puppy|
Honey|school|beagle|a beagle puppy with long floppy ears|
Coco|school|poodle|a fluffy pink poodle puppy|
Snickers|school|dachshund|a dachshund puppy, a long brown sausage dog with short legs|
Indy|school|afghan hound|an afghan hound puppy with long silky cream hair|Indie
Jack|school|jack russell|a jack russell terrier puppy|Jack Russell
Winton|school|bulldog|an english bulldog puppy with a squashed face|
The Terriers|school|schnauzer|three little grey schnauzer puppies with bushy eyebrows|Terriers
Pretzel|school|chihuahua|a little chihuahua puppy with big pointy ears|
Lulu|school|jack russell|a little chubby jack russell terrier puppy|Lulu Russell
Dusty|school|kelpie|a little kelpie puppy|
Digger|school|kelpie|a teenage kelpie dog|
Winnie|school|labrador|a chocolate brown labrador puppy|
Jean-Luc|school|labrador|a black labrador puppy|Jean Luc
Captain|school|foxhound|a foxhound puppy with long floppy ears|Captain Hound
Mia|school|setter|an english setter puppy with long silky ears|Mia Setter
Tiny|school|great dane|a very tall teenage great dane|Tiny C.
Pom Pom|school|pomeranian|a tiny round fluffy pomeranian puppy|Pompom
Dougie|school|cavapoo|a fluffy curly cavapoo puppy|
Harley|school|akita|a big fluffy akita puppy with a curled tail|
Sadie|school|husky|a grey and white husky puppy with pointy ears|
Gruber|school|german shepherd|a german shepherd puppy with big pointy ears|
Hercules|school|st bernard|a big st bernard puppy|
Lila|kindy|maltese|a little fluffy white maltese puppy|
Missy|kindy|australian terrier|a little australian terrier puppy|
Buddy|kindy|pug|a little pug puppy with a squashed face|
Juniper|kindy|shiba inu|a little shiba inu puppy with a curly tail|
Bentley|kindy|cavalier|a cavalier king charles spaniel puppy, a boy|
Zara|kindy|cavalier|a cavalier king charles spaniel puppy, a girl|
Calypso|grown-ups|australian shepherd|a grown-up blue merle australian shepherd dog, a teacher|Miss Calypso
Mrs Retriever|grown-ups|golden retriever|a grown-up golden retriever dog, a teacher|Mrs. Retriever
Frank|grown-ups|dalmatian|a grown-up dalmatian dog, white with black spots|Chloe's Dad
Marcus|grown-ups|beagle|a grown-up beagle dog|Honey's Dad
Bella|grown-ups|poodle|a grown-up fluffy pink poodle|Coco's Mum
Cornelius|grown-ups|bulldog|a grown-up english bulldog|Winton's Dad
Fido|grown-ups|labrador|a grown-up chocolate brown labrador dog|Winnie's Dad
Maynard|grown-ups|wolfhound|a tall shaggy grey irish wolfhound|
Busker|grown-ups|irish terrier|a wiry ginger irish terrier playing music|
Postie|grown-ups|catahoula|a speckled grey dog postman with a cap and a bag of letters|Postman
Alfie|grown-ups|dingo|a sandy yellow dingo with pointy ears|
Chippy|grown-ups|afghan hound|a grown-up afghan hound with long hair|
Cherry|grown-ups|saluki|a grown-up saluki dog with long feathery ears|
Sparky|grown-ups|pit bull|a stocky pit bull dog with a wide head|
Bucky Dunstan|grown-ups|fox terrier|a little fox terrier, white with brown and black patches|Bucky
Unicorse|others|unicorn puppet|a unicorn hand puppet with a turquoise mane and a gold horn|
Chattermax|others|toy|a purple and green toy robot bird with a big beak|
Bob Bilby|others|bilby toy|a purple toy bilby with big ears and a pink nose|Bilby
Floppy|others|toy bunny|a soft toy bunny with floppy ears|
Rita|others|granny|a little red heeler puppy dressed up as a granny with glasses|Granny Rita
Janet|others|granny|a blue heeler puppy dressed up as a granny with glasses|Granny Janet
Jeremy|others|garden gnome|a garden gnome with a red pointy hat and a white beard|Gnome
Bin Chicken|others|ibis|a white ibis bird with a black head and a long curved black beak|Ibis
Major Tom|others|horse|a brown icelandic horse with a shaggy mane|
`;

const CHARACTERS = RAW.trim().split("\n").map((line, i) => {
  const [name, group, breed, look, aliases] = line.split("|");
  return { num: i + 1, name, group, breed, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-bluey", // localStorage key for the Sticker Book and what the brain learnt
  title: "Draw Bluey!",
  name: "Bluey", // the launcher's tile
  icon: "🐶",
  noun: "character",
  dex: "Sticker Book", // where the player's drawings go
  items: CHARACTERS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the character looks like.
  // No "{} from Bluey": most names are everyday words (Honey, Coco, Lucky) that pull CLIP away from the dog.
  prompts: ["a child's drawing of {}, {look}.", "a drawing of {look}, called {}."],
  chips: c => [{ text: c.breed, color: `var(--${c.group})` }, { text: c.group, color: `var(--${c.group})` }],
  colors: c => [`var(--${c.group})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
