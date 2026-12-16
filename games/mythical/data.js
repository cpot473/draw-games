// Mythical creatures from traditional myths, legends and folklore (none from a modern book, film or game) for the drawing game. Line order = card order, and saved drawings are stored by position,
// so add new ones at the end.
// Format per line: Name|origin|look|alias,alias
// origin: where the legend comes from. look is what CLIP reads besides the name: body shape, colours and the tell-tale features, which tell it from
// its look-alikes. Aliases are what a child might type instead; each must fit one item only.
// After changing a name or a look, run tools/embed.mjs mythical: tests/brain.test.js fails until the embeddings match.
const RAW = `
Dragon|European|green or red scaly lizard with two bat wings, four legs, fire from mouth|
Unicorn|European|white horse with one long spiral horn on its forehead, flowing mane and tail|
Mermaid|European|woman with long hair, a fish tail instead of legs, sitting on a rock|Merman,Siren
Fairy|European|tiny girl with butterfly wings, a magic wand and a sparkly dress|Pixie,Sprite
Ghost|worldwide|white floating sheet shape with two round black eyes, no legs, wavy bottom edge|Spirit,Phantom
Werewolf|European|furry wolf-headed man standing upright with claws, fangs and a full moon behind|
Vampire|European|pale man with slicked hair, long pointed teeth, black cape with tall collar|
Phoenix|Greek|fiery red and gold bird with long tail feathers, wings spread, flames all around|Firebird
Pegasus|Greek|white horse with big feathered bird wings on its back and no horn|Winged Horse
Griffin|Greek|lion body with eagle head, sharp beak, feathered wings and eagle front claws|Gryphon,Griffon
Centaur|Greek|man from the waist up joined to a horse body with four legs|
Minotaur|Greek|muscular man with a bull head and horns, standing on two legs|
Cyclops|Greek|big muscular giant with just one huge eye in the middle of his forehead|
Medusa|Greek|woman with a head of wriggling green snakes instead of hair|Gorgon
Hydra|Greek|big water serpent body with many long snake necks and heads|
Cerberus|Greek|big dog with three heads side by side, sharp teeth and a snake tail|
Sphinx|Egyptian|lion lying down with a human head wearing a striped headdress, no wings|
Kraken|Norse|giant octopus with long tentacles wrapped around a sailing ship at sea|Sea Monster
Yeti|Himalayan|big white shaggy fur ape-man with a pale face, standing in snow and ice|Abominable Snowman
Bigfoot|North American|tall dark brown hairy ape-man walking upright in a forest, with huge footprints|Sasquatch
Loch Ness Monster|Scottish|long curved neck and small head rising from a lake, humps on the back|Nessie,Sea Serpent
Troll|Norse|grey-green lumpy creature with huge nose, shaggy hair, holding a club by a bridge|
Goblin|European|small green creature with pointy ears, big nose, sharp teeth and a ragged tunic|
Giant|European|enormous man towering over trees and houses, with a big club and bushy beard|
Genie|Arabian|blue smoky man with turban and folded arms, rising from a lamp, no legs|Djinn
Chinese Dragon|Chinese|long red and gold snake-like body with whiskers, antlers, claws, no wings, among clouds|Lung
Wyvern|European|winged lizard with only two back legs, wings as front legs, barbed tail|
Chimera|Greek|lion body with a goat head on its back and a snake tail|
Manticore|Persian|lion body with a human face, rows of teeth and a scorpion tail|
Harpy|Greek|woman's head and chest on a bird body with feathered wings and claw feet|
Satyr|Greek|man with goat legs and hooves, small curled horns, playing pan pipes|Faun,Pan
Kitsune|Japanese|orange fox with nine fluffy tails, each with a white tip|Nine-Tailed Fox
Qilin|Chinese|scaly deer-like animal with dragon face, antlers, ox tail, hooves, flames on legs|Kirin
Kappa|Japanese|green child-sized creature with turtle shell, beak, webbed hands, water dish on head|
Tengu|Japanese|red-faced man with a very long nose, feathered wings, and a small black hat|
Tanuki|Japanese|round raccoon-like animal with big belly, straw hat and a leaf on its head|Raccoon Dog
Bunyip|Australian|dark furry swamp creature with a dog-like head, tusks, flippers and a horse tail|
Golem|Jewish|clumsy grey clay man with blocky limbs, cracks and a word on his forehead|
Leprechaun|Irish|small man with red beard, green coat and hat, pot of gold by rainbow|
Kelpie|Scottish|dark horse with dripping wet seaweed mane standing in a river or loch|Water Horse
Selkie|Scottish|seal with a round gentle face that sheds its skin to become a woman|Seal Woman
Gnome|European|tiny old man with a long white beard and a tall pointed red hat|
Elf|Norse|slender person with pointed ears, green clothes, a bow and no wings|
Gargoyle|European|grey stone creature with horns, bat wings, grimacing face, perched on a church roof|
Roc|Arabian|giant bird so big it carries an elephant in its claws|
Jackalope|North American|rabbit with deer antlers on its head|
`;

const CREATURES = RAW.trim().split("\n").map((line, i) => {
  const [name, origin, look, aliases] = line.split("|");
  return { num: i + 1, name, origin, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-mythical", // localStorage key for the Creature Book and what the brain learnt
  title: "Draw a Mythical Creature!",
  name: "Mythical Creatures", // the launcher's tile
  icon: "🐉",
  noun: "creature",
  dex: "Creature Book", // where the player's drawings go
  items: CREATURES,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what it looks like
  prompts: ["a child's drawing of {}, {look}.", "a drawing of {look}, called {}.", "{}"],
  chips: c => [{ text: c.origin, color: "var(--accent)" }],
  colors: () => ["var(--accent)", "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
