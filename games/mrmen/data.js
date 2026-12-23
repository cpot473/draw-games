// The Mr. Men and Little Miss characters (UK names) for the drawing game: the numbered books, Mr. Men 1 to 51, then
// Little Miss 1 to 40. Line order = card order, and saved drawings are stored by position, so add new characters at
// the end.
// Format per line: Name|colour|look|alias,alias
// look is what CLIP reads besides the name, as in the books (the TV shows changed some): the shape and colour, then
// the hat, hair or bow, which are what tell them apart in a drawing. Aliases are what a child might type besides
// the name without its "Mr." or "Little Miss", which every character gets.
// After changing a name or a look, run tools/embed.mjs mrmen: tests/brain.test.js fails until the embeddings match.
const RAW = `
Mr. Tickle|orange|round and orange, with very long wavy arms and a small blue hat|
Mr. Greedy|pink|big, fat and pink, shaped like a figure eight|
Mr. Happy|yellow|round and yellow, with a great big smile|
Mr. Nosey|green|green and pear-shaped, with a very long nose|Nosy
Mr. Sneeze|blue|blue and star-shaped, with a red nose|
Mr. Bump|blue|round and blue, wrapped in white bandages|
Mr. Snow|white|a white snowman with a black bowler hat and a red and white scarf|
Mr. Messy|pink|a messy pink scribble with a smile|
Mr. Topsy-Turvy|orange|orange, with an upside-down yellow bowler hat|
Mr. Silly|brown|round and light brown, with an orange top hat and yellow shoes|
Mr. Uppity|brown|brown, with a black top hat and a monocle|Snooty
Mr. Small|red|tiny, round and red, with a blue bowler hat|
Mr. Daydream|blue|a blue cloud with a smiling face|
Mr. Forgetful|blue|a dark blue oval with a small red hat|
Mr. Jelly|pink|pink and wobbly, scared and shaking|
Mr. Noisy|red|round and red, with a big open mouth and big heavy shoes|
Mr. Lazy|pink|pink and sleepy, with a dark blue bowler hat|
Mr. Funny|green|round and light green, with a yellow hat with a daisy on it, and yellow gloves|
Mr. Mean|blue|a blue oval with a yellow nose and a frown|
Mr. Chatterbox|pink|a pink half circle with a green bowler hat|
Mr. Fussy|green|a green oval with a moustache and neat combed black hair|
Mr. Bounce|yellow|small, round and yellow like a ball, with a pink hat|
Mr. Muddle|green|a green oval with a red hat and feet pointing the wrong way|
Mr. Dizzy|brown|light brown, shaped like a figure eight, with a blue bowler hat|
Mr. Impossible|purple|a purple oval with a blue top hat|
Mr. Strong|red|a red square with a green hat|
Mr. Grumpy|blue|a blue rectangle with a green top hat and a cross face|
Mr. Clumsy|green|a green oval with messy hair, a yellow nose and red shoes|
Mr. Quiet|brown|small, round and light brown, with a few hairs|
Mr. Rush|purple|a purple triangle with a yellow hat|
Mr. Tall|blue|round and blue, with extremely long legs|
Mr. Worry|blue|round and dark blue, with a red nose and a worried frown|
Mr. Nonsense|yellow|round and yellow, with a green bowler hat, a red nose and blue gloves|
Mr. Wrong|red|round and red, with a flowerpot on his head and odd shoes|
Mr. Skinny|yellow|very thin and yellow, with a red top hat and a green nose|
Mr. Mischief|yellow|a yellow oval with a pink hat, a blue nose and a cheeky grin|
Mr. Clever|orange|round and orange, with glasses, ears and a green top hat|
Mr. Busy|blue|blue, with a brown top hat with a white band|
Mr. Slow|green|round and olive green, with a white moustache and a green bowler hat|
Mr. Brave|yellow|a yellow oval with round glasses and a red and blue striped baseball cap|
Mr. Grumble|purple|a purple oval with a light blue cowboy hat|
Mr. Perfect|blue|round and blue, with neat black hair and a red nose|
Mr. Cheerful|orange|round and orange, with a yellow bowler hat and a yellow nose|
Mr. Cool|blue|a blue triangle with a dark blue top hat with a white band|
Mr. Rude|red|a red triangle with a black hat and a dark red nose|
Mr. Good|white|white, with a green bowler hat|
Mr. Nobody|clear|round and see-through, only an outline with no colour|
Mr. Marvellous|blue|a blue oval with green hair and orange shoes|Marvelous
Mr. Adventure|yellow|yellow, with a blue cap, red shoes and a green backpack|
Mr. Calm|blue|light blue, with blue hair, glasses and sandals|
Mr. Fib|green|round and dark green, with a blue top hat, a red nose and ears|
Little Miss Bossy|blue|round and blue, with a red hat with a flower on it|
Little Miss Naughty|purple|a purple oval with a green bow|
Little Miss Neat|green|a green oval with glasses, black hair and a blue bowler hat|
Little Miss Sunshine|yellow|round and yellow, with a big smile, and yellow pigtails with red bows|
Little Miss Tiny|pink|tiny, round and pink, with a blue bow|
Little Miss Trouble|brown|round and light brown, with red pigtails, blue bows and freckles|
Little Miss Helpful|pink|a bright pink oval with light brown hair in little buns and a yellow nose|
Little Miss Shy|blue|a blue oval with black hair and blushing pink cheeks|
Little Miss Splendid|yellow|round and yellow-green, with curly yellow hair, a grand red hat and red high heels|
Little Miss Late|yellow|round and yellow-green, with curly orange hair and freckles|
Little Miss Scatterbrain|red|round and red, with a green hat, blue gloves and purple shoes|
Little Miss Greedy|orange|orange, with a blue bowler hat with a daisy on it, and blue boots|
Little Miss Magic|brown|round and golden brown, with brown hair, a green and white striped bow and red shoes|
Little Miss Giggles|blue|round and blue, laughing, with red hair, a yellow nose and freckles|
Little Miss Twins|yellow|two little round yellow girls the same, each with a blue bow and a red nose|
Little Miss Chatterbox|pink|a pink half circle with yellow hair in little buns|
Little Miss Dotty|brown|a brown oval with curly yellow hair and an orange bowler hat|
Little Miss Lucky|pink|round and pink, with a blue checked bonnet and a blue nose|
Little Miss Star|blue|round and blue, with curly orange hair and a red nose|
Little Miss Fickle|orange|a red-orange oval with black pigtails and a pink bowler hat|
Little Miss Contrary|orange|round and orange, with glasses, straight yellow hair and a blue bow|
Little Miss Busy|yellow|yellow, with red glasses and brown pigtails|
Little Miss Quick|pink|a pink oval with brown hair and an untied blue ribbon|
Little Miss Wise|pink|a pink oval with red hair tied up in a light blue ribbon|
Little Miss Tidy|yellow|round and yellow, with brown pigtails, blue bows and a striped handbag|
Little Miss Curious|orange|an orange oval with a yellow ponytail and a blue bow|
Little Miss Fun|orange|round and orange, with a few hairs sticking up, a blue bow and freckles|
Little Miss Somersault|blue|round and blue, with long legs, a yellow ponytail and a pink bow|
Little Miss Brainy|blue|a blue oval with straight yellow hair, a red bow and a triangle nose|
Little Miss Stubborn|purple|round and purple, with purple hair and a blue nose|
Little Miss Scary|red|round and red, with spiky red hair and a yellow nose|
Little Miss Bad|pink|round and pink, with black pigtails, a blue nose and freckles|
Little Miss Whoops|blue|round and blue, with black hair and white bandages|
Little Miss Princess|pink|round and pink, with yellow hair and a gold crown|
Little Miss Hug|pink|a pink heart with pink hair, a red bow and daisies|
Little Miss Fabulous|orange|round and orange, with big fancy yellow hair and a red handbag|
Little Miss Sparkle|yellow|a sparkly yellow star with a blue bow and pink shoes|
Little Miss Inventor|yellow|round and yellow, with glasses, and curly green hair with tools and pencils in it|
Little Miss Brave|green|blue-green, with purple hair and a red hairband|
Little Miss Surprise|purple|round and purple, with curly pink hair full of bows and flowers, and rainbow socks|
`;

const CHARACTERS = RAW.trim().split("\n").map((line, i) => {
  const [name, colour, look, more] = line.split("|");
  const kind = name.startsWith("Mr.") ? "Mr. Man" : "Little Miss";
  const last = [name.replace(/^(Mr\.|Little Miss) /, ""), ...(more ? more.split(",") : [])];
  // "Tickle", "Mister Tickle"; "Bossy", "Miss Bossy". "Busy" is two characters: typing it offers both.
  const aliases = last.flatMap(n => [n, `${kind === "Mr. Man" ? "Mister" : "Miss"} ${n}`]);
  return { num: i + 1, name, kind, colour, look, aliases };
});

const GAME = {
  id: "draw-mrmen", // localStorage key for the Bookshelf and what the brain learnt
  title: "Draw the Little Miss & Mr. Men!",
  name: "Little Miss & Mr. Men", // the launcher's tile
  icon: "🎩",
  noun: "character",
  dex: "Bookshelf", // where the player's drawings go
  items: CHARACTERS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the character looks like
  prompts: ["a child's drawing of a cartoon character, {look}, called {}.", "a drawing of a cartoon character, {look}, called {}.", "{} from the Mr. Men and Little Miss books, {look}"],
  chips: c => [{ text: c.kind, color: "var(--accent)" }, { text: c.colour, color: `var(--${c.colour})` }],
  colors: c => [`var(--${c.colour})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
