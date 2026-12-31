// Minecraft blocks for the drawing game. Line order = card order, and saved drawings are stored by position,
// so add new blocks at the end.
// Format per line: Name|kind|look|alias,alias
// kind: natural, stone, ore, wood, useful or nether (the Nether and the End). look is what CLIP reads besides the name:
// the colours and the pattern on the block, which is all that tells most of them apart. Aliases are what a child might
// type instead; each must fit one block only (so not "Log" or "Ore").
// After changing a name or a look, run tools/embed.mjs minecraftblocks: tests/brain.test.js fails until the embeddings match.
const RAW = `
Dirt|natural|a brown square with lighter and darker brown specks|
Grass Block|natural|a brown dirt block with bright green grass along the top|Grass
Sand|natural|a pale yellow sandy square|
Gravel|natural|a grey square full of small grey and brown pebbles|
Clay|natural|a smooth pale blue-grey square|
Snow Block|natural|a plain white snowy block|Snow
Ice|natural|a light blue see-through block with white cracks|
Mycelium|natural|a brown dirt block with purple-grey fuzz along the top|
Moss Block|natural|a plain dark green mossy square|Moss
Cactus|natural|a tall green cactus covered in small spikes|
Pumpkin|natural|an orange pumpkin block with ridges and a stalk|
Melon|natural|a watermelon block with dark and light green stripes going down|Watermelon
Hay Bale|natural|a yellow straw bale tied with red bands|Hay
Stone|stone|a plain smooth grey square|
Cobblestone|stone|a grey block of rounded stones packed together|Cobble
Granite|stone|a pinkish-brown speckled stone block|
Diorite|stone|a white stone block with grey speckles|
Andesite|stone|a grey stone block with light grey speckles|
Deepslate|stone|a very dark grey stone block with thin lines|
Obsidian|stone|a black block with dark purple streaks|
Bricks|stone|a red brick wall with pale lines between the bricks|Brick
Stone Bricks|stone|a grey wall of large square stone bricks|
Glass|stone|an empty see-through window pane with a white edge and white shine marks|
Terracotta|stone|a plain orange-brown clay square|
Wool|stone|a soft fluffy woolly block|
Block of Quartz|stone|a smooth clean white block|Quartz Block,Quartz
Coal Ore|ore|a grey stone block with black spots|
Iron Ore|ore|a grey stone block with beige and pink spots|
Copper Ore|ore|a grey stone block with orange and green spots|
Gold Ore|ore|a grey stone block with shiny yellow gold spots|
Redstone Ore|ore|a grey stone block with bright red spots|
Lapis Lazuli Ore|ore|a grey stone block with dark blue spots|Lapis Ore
Diamond Ore|ore|a grey stone block with light blue diamond spots|
Emerald Ore|ore|a grey stone block with bright green gem spots|
Block of Iron|ore|a light silver-white metal block with thin lines across|Iron Block
Block of Gold|ore|a shiny bright yellow gold block|Gold Block
Block of Diamond|ore|a shiny light blue diamond block|Diamond Block
Oak Log|wood|a brown tree trunk with bark lines and rings on the end|
Oak Planks|wood|light brown wooden planks, four boards one above another|Planks
Birch Log|wood|a white tree trunk with black marks|
Spruce Log|wood|a dark brown tree trunk|
Jungle Log|wood|a greenish-brown tree trunk with patches of moss|
Acacia Log|wood|a grey tree trunk with an orange inside|
Dark Oak Log|wood|a very dark, almost black-brown tree trunk|
Cherry Log|wood|a dark purple-brown tree trunk with a pink inside|
Crafting Table|useful|a wooden table with a three by three grid on top, and a saw and a hammer on the side|Workbench
Furnace|useful|a grey stone oven with a dark opening and an orange fire inside|
Chest|useful|a brown wooden treasure box with a lid and a small grey lock|
Bed|useful|a bed with a red blanket, a white pillow and wooden legs|
Torch|useful|a brown stick with a yellow flame on top|
Bookshelf|useful|wooden shelves full of coloured books|
Enchanting Table|useful|a black table with a red cloth, blue diamonds on the corners and an open book floating above|Enchantment Table
Anvil|useful|a dark grey iron anvil, wide at the top and narrow in the middle|
TNT|useful|a red block with a white band and the black letters TNT|Dynamite
Piston|useful|a grey stone block with a wooden plank top pushed up on a rod|
Hopper|useful|a dark grey metal funnel, wide at the top and narrow at the bottom|
Note Block|useful|a brown wooden block with a musical note on it|
Jukebox|useful|a brown wooden box with a music disc in a slot on top|
Beacon|useful|a glass cube with a glowing light blue star inside and a beam of light going up|
Redstone Block|useful|a bright red block|Block of Redstone
Netherrack|nether|a dark red bumpy rock|
Soul Sand|nether|a dark brown sandy block with sad ghostly faces in it|
Glowstone|nether|a glowing yellow and brown lumpy block|
Nether Bricks|nether|a wall of very dark red bricks|
Magma Block|nether|a dark red-brown block with glowing orange lava cracks|
Basalt|nether|a dark grey pillar with stripes going down|
Blackstone|nether|a rough black stone block|
Crying Obsidian|nether|a black block with glowing bright purple drips|
Ancient Debris|nether|a dark brown block with a swirl on top|
Shroomlight|nether|a glowing peach-orange fungus block|
End Stone|nether|a pale yellow stone block with small dents|
Purpur Block|nether|a pink-purple block of square tiles|Purpur
Oak Leaves|natural|a square of green tree leaves with small gaps|Leaves
Water|natural|a blue wavy square of water|
Lava|natural|a bright orange and yellow glowing square of hot liquid|
Bedrock|stone|a rough patchy block of black, grey and white|
Sponge|natural|a yellow sponge full of holes|
Bee Nest|natural|a yellow-orange striped beehive with a dark hole and dripping honey|Beehive
Slime Block|useful|a see-through green jelly block with a smaller green cube inside|
Honey Block|useful|a sticky amber orange jelly block dripping with honey|
Block of Amethyst|natural|a bright purple crystal block|Amethyst Block,Amethyst
Sea Lantern|useful|a pale blue-white glowing block with a pattern of crystals|
Red Mushroom Block|natural|a red block with white spots|Mushroom Block
Block of Netherite|ore|a very dark grey metal block with a square pattern|Netherite Block
Block of Copper|ore|an orange-brown metal block|Copper Block
Jack o'Lantern|useful|an orange pumpkin with a carved glowing face|Jack o Lantern,Carved Pumpkin
Cake|useful|a cake with white icing, red cherries on top and a brown side|
Oak Door|useful|a brown wooden door with four small windows at the top|Door,Wooden Door
Ladder|useful|a brown wooden ladder with rungs|
Lantern|useful|a small dark metal lantern on a chain with a yellow light inside|
Campfire|useful|crossed logs with orange and yellow flames and smoke|
Cauldron|useful|a dark grey iron pot on short legs, full of water|
Brewing Stand|useful|a thin yellow rod on a stone base with three glass bottles round it|
Monster Spawner|useful|a dark metal cage with flames inside|Spawner,Mob Spawner
Dispenser|useful|a grey stone block with a round open mouth like a surprised face|
Dragon Egg|nether|a black egg with purple specks|
Nether Portal|nether|a tall black doorway filled with swirling purple|Portal
End Portal Frame|nether|a pale yellow and green block with a green eye on top|End Portal
Rail|useful|a train track with brown wooden sleepers and grey metal rails|Rails,Track,Minecart Track
Lever|useful|a wooden stick on a grey stone base|Switch
`;

const BLOCKS = RAW.trim().split("\n").map((line, i) => {
  const [name, kind, look, aliases] = line.split("|");
  return { num: i + 1, name, kind, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-minecraftblocks", // localStorage key for the Inventory and what the brain learnt
  title: "Draw the Minecraft Blocks!",
  name: "Minecraft Blocks", // the launcher's tile
  icon: "⛏️",
  noun: "block",
  dex: "Inventory", // where the player's drawings go
  items: BLOCKS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the block looks like
  prompts: ["a child's drawing of {} from Minecraft, {look}.", "a drawing of {look}, called {}."],
  chips: b => [{ text: b.kind === "nether" ? "nether & end" : b.kind, color: `var(--${b.kind})` }],
  colors: b => [`var(--${b.kind})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
