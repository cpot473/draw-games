// Minecraft mobs for the drawing game (Java Edition, up to 26.4). Line order = card order, and saved drawings are
// stored by position, so add new mobs at the end.
// Format per line: Name|type|look|alias,alias
// type: passive, neutral (only fights back), hostile or boss. look is what CLIP reads besides the name: the colours and
// the tell-tale features, which tell a mob from its look-alikes (the zombies, the skeletons, the piglins). Aliases are
// what a child might type instead; each must fit one mob only.
// After changing a name or a look, run tools/embed.mjs minecraftmobs: tests/brain.test.js fails until the embeddings match.
const RAW = `
Pig|passive|a pink pig with a flat square snout and short legs|
Cow|passive|a brown and white cow with small grey horns|
Sheep|passive|a white woolly sheep with a pale pink face|
Chicken|passive|a white chicken with a yellow beak, a red wattle and yellow legs|
Horse|passive|a brown horse with a dark mane and tail|
Donkey|passive|a grey-brown donkey with long upright ears|
Mule|passive|a dark brown mule with long ears and a chest on its side|
Rabbit|passive|a small brown rabbit with long ears|Bunny
Cat|passive|an orange tabby pet cat with a collar|
Ocelot|passive|a yellow wild cat with brown spots and green eyes|
Parrot|passive|a bright red parrot with blue and yellow wings|
Fox|passive|an orange fox with a white chest and a white-tipped tail|
Mooshroom|passive|a red and white cow with red mushrooms growing on its back|
Villager|passive|a bald man with a very big nose, one long eyebrow, folded arms and a brown robe|
Bat|passive|a small dark brown bat with big ears and spread wings|
Squid|passive|a dark blue squid with eight tentacles|
Glow Squid|passive|a glowing bright turquoise squid with eight tentacles|
Cod|passive|a plain brown and beige fish|
Salmon|passive|a red fish with a green-grey head|
Tropical Fish|passive|a small orange and white striped fish|Clownfish
Turtle|passive|a green sea turtle with a green shell and flippers|Sea Turtle
Axolotl|passive|a pink axolotl with frilly gills on its head and a long tail|
Frog|passive|an orange frog with big eyes on top of its head|
Camel|passive|a tall sandy yellow camel with one hump and long legs|
Sniffer|passive|a huge red shaggy beast with a mossy green back, a big yellow snout and six legs|
Allay|passive|a small light blue fairy with wings|
Strider|passive|a red square head on two long legs, with a sad mouth and a few stringy hairs|
Snow Golem|passive|a snowman with a carved pumpkin for a head and stick arms|Snowman
Armadillo|passive|a pinkish-brown armadillo with a banded round shell|
Panda|passive|a black and white panda eating bamboo|
Wolf|neutral|a light grey wolf with a bushy tail and a red collar|Dog
Llama|neutral|a cream woolly llama with a long neck and a carpet on its back|Trader Llama
Bee|neutral|a yellow and black striped bee with small wings|
Polar Bear|neutral|a big white polar bear|
Dolphin|neutral|a grey-blue dolphin with a fin on its back|
Pufferfish|neutral|a round yellow fish covered in spikes|
Goat|neutral|a white goat with two grey horns and a beard|
Iron Golem|neutral|a huge light grey iron man with very long arms, red eyes, a big nose and green vines|
Enderman|neutral|a very tall thin black figure with long arms and legs and glowing purple eyes|Ender Man
Piglin|neutral|a pink pig-man with tusks, floppy ears and brown clothes, holding a golden sword|
Zombified Piglin|neutral|a pink pig-man with green rotten patches and bones showing, holding a golden sword|Zombie Piglin,Zombie Pigman,Pigman
Zombie|hostile|a green-skinned man in a light blue shirt and dark blue trousers with his arms stretched out|
Skeleton|hostile|a light grey bony skeleton holding a bow and arrow|
Creeper|hostile|a green monster with a black frowning face, no arms and four short feet|
Spider|hostile|a black spider with eight legs and red eyes|
Cave Spider|hostile|a small dark blue-green spider with eight legs and red eyes|
Witch|hostile|a woman with a big warty nose, a tall black pointed hat and a purple robe, holding a potion|
Slime|hostile|a see-through green jelly cube with two eyes and a mouth|
Phantom|hostile|a dark blue flying manta ray with wide wings and glowing green eyes|
Drowned|hostile|a turquoise zombie in torn clothes with glowing blue eyes, holding a trident|
Husk|hostile|a sandy brown zombie in ragged brown clothes|
Stray|hostile|a grey-blue skeleton in a ragged grey cloak, holding a bow|
Pillager|hostile|a grey-faced man with a big nose and an angry eyebrow, holding a crossbow|
Vindicator|hostile|a grey-faced man with a big nose and a dark coat, holding up an iron axe|
Evoker|hostile|a grey-faced man with a big nose in a long black and gold robe, both arms raised|
Vex|hostile|a small pale blue-grey ghost with little wings and a sword|
Ravager|hostile|a giant dark grey bull-like beast with horns, a big nose and a saddle|
Silverfish|hostile|a tiny grey woodlouse-like bug with spiky segments and a thin tail|
Endermite|hostile|a tiny purple worm-like bug with a short segmented tail|
Guardian|hostile|a blue-green fish with orange spikes all over and one big eye|
Elder Guardian|hostile|a huge pale grey fish with purple spikes all over and one big eye|
Blaze|hostile|a floating yellow head with golden rods spinning round it, smoke and fire|
Ghast|hostile|a big white floating cube with sad closed eyes and many tentacles hanging down|
Magma Cube|hostile|a dark red and black cube with glowing orange eyes and orange lava stripes|
Wither Skeleton|hostile|a tall black skeleton holding a stone sword|
Hoglin|hostile|a big pinkish-brown boar with tusks and a bristly mane|
Zoglin|hostile|a big pink and green rotten boar with tusks and bones showing|
Piglin Brute|hostile|a pig-man with tusks in black and gold clothes, holding a golden axe|
Shulker|hostile|a purple box opening up with a small yellow head peeping out|
Warden|hostile|a huge dark teal monster with two wide horns, no eyes and a glowing chest|
Breeze|hostile|a light blue and purple swirling whirlwind with a face|
Bogged|hostile|a mossy green skeleton with red and brown mushrooms on its head, holding a bow|
Zombie Villager|hostile|a green-faced bald man with a very big nose and a torn brown robe, arms stretched out|
Ender Dragon|boss|a huge black dragon with grey wings, spikes along its back and purple eyes|
Wither|boss|a black floating monster with three skull heads side by side and no legs|
Tadpole|passive|a tiny brown tadpole with a round body and a tail|
Wandering Trader|passive|a man with a very big nose in a blue robe and blue hood with yellow trim|
Skeleton Horse|passive|a white bony skeleton of a horse|
Zombie Horse|passive|a green rotten horse|
Creaking|hostile|a tall thin grey-brown monster made of tree wood with branches and glowing orange eyes|
Happy Ghast|passive|a smiling white floating cube with tentacles, wearing goggles and a coloured harness|
Copper Golem|passive|a small orange-brown copper robot with a rod and a ball on top of its head|
Nautilus|neutral|a sea creature in a spiral shell with white, orange and pink stripes, with tentacles|
Zombie Nautilus|neutral|a green rotten sea creature in a spiral shell covered in coral, with tentacles|
Parched|hostile|a sandy beige skeleton in ragged beige cloth, holding a bow|
Camel Husk|passive|a dusty dark brown zombie camel with one hump and ragged fur|
Sulfur Cube|passive|a pale yellow jelly cube with a puzzled face|
Frostbite|hostile|an icy pale blue zombie with frost on its shoulders, throwing an ice ball|
`;

const MOBS = RAW.trim().split("\n").map((line, i) => {
  const [name, type, look, aliases] = line.split("|");
  return { num: i + 1, name, type, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-minecraftmobs", // localStorage key for the Mob Book and what the brain learnt
  title: "Draw the Minecraft Mobs!",
  name: "Minecraft Mobs", // the launcher's tile
  icon: "🧟",
  noun: "mob",
  dex: "Mob Book", // where the player's drawings go
  items: MOBS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the mob looks like
  prompts: ["a child's drawing of {} from Minecraft, {look}.", "a drawing of {look}, called {}."],
  chips: m => [{ text: m.type, color: `var(--${m.type})` }],
  colors: m => [`var(--${m.type})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
