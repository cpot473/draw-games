// Fruit and vegetables for the drawing game. Line order = card order, and saved drawings are stored by position,
// so add new ones at the end.
// Format per line: Name|kind|look|alias,alias
// kind: fruit or vegetable, as a UK child would say it (tomatoes, peppers and pumpkins are vegetables). look is what CLIP reads besides the name: colours, shape and the tell-tale details, which tell it from
// its look-alikes. Aliases are what a child might type instead; each must fit one item only.
// After changing a name or a look, run tools/embed.mjs fruitveg: tests/brain.test.js fails until the embeddings match.
const RAW = `
Apple|fruit|round red or green fruit with a short brown stalk and one leaf|Apples
Banana|fruit|long curved yellow fruit with a brown tip, sometimes half peeled|Plantain,Bananas
Orange|fruit|round orange ball with dimpled skin and a green leaf on top|Tangerine,Clementine,Mandarin,Satsuma
Strawberry|fruit|red heart shape with tiny yellow seeds and a green leafy top|Strawberries
Grapes|fruit|bunch of small round purple or green balls hanging from a stem|Grape
Lemon|fruit|yellow oval with a small pointed nub at each end|Lemons
Lime|fruit|small round green citrus, often cut showing green segments|Limes
Pear|fruit|green or yellow, narrow top and wide round bottom, with a stalk|Pears
Peach|fruit|round pinkish-orange fruit with a crease down one side and a leaf|Nectarine,Peaches
Cherries|fruit|two small shiny red balls joined by long thin green stalks|Cherry
Watermelon|fruit|red slice with black seeds and a green rind|Water Melon
Pineapple|fruit|oval golden body with a diamond pattern and spiky green leaves on top|Pineapples
Blueberries|fruit|cluster of small round blue-purple balls, each with a star on top|Blueberry
Raspberries|fruit|small red bumpy berries made of tiny beads, with a green top|Raspberry
Blackberries|fruit|small dark purple-black bumpy berries on a stem with green leaves|Blackberry,Bramble
Plum|fruit|small round dark purple fruit with a dusty skin and a short stalk|Plums
Mango|fruit|oval kidney-shaped fruit with red, orange and yellow skin|Mangoes
Kiwi|fruit|brown fuzzy egg, or cut showing green flesh with black seeds in a ring|Kiwi Fruit,Kiwifruit
Coconut|fruit|brown hairy round shell, or cut open showing white flesh and a hollow|Coconuts
Avocado|fruit|dark green pear shape, cut showing pale green flesh and a big brown stone|Avo
Melon|fruit|round pale green or orange fruit, cut showing orange flesh and seeds|Cantaloupe,Honeydew Melon,Galia Melon,Honeydew
Pomegranate|fruit|round red fruit with a crown on top, cut showing ruby seeds|
Grapefruit|fruit|big round pale yellow or pink fruit, cut showing pink segments|Pomelo
Fig|fruit|purple teardrop with a short stalk, cut showing red seedy flesh|Figs
Papaya|fruit|long orange-yellow pear shape, cut showing orange flesh and black seeds|Pawpaw
Passion Fruit|fruit|small round purple fruit, cut showing yellow pulp and seeds|Granadilla
Dragon Fruit|fruit|bright pink oval with green-tipped scales, cut showing white flesh and black specks|Pitaya
Starfruit|fruit|yellow-green ridged oval, slices look like five-pointed stars|Star Fruit,Carambola
Olive|fruit|small green or black oval with a tiny stalk|Olives
Durian|fruit|large green-brown spiky ball with thorny skin|
Lychee|fruit|small round pinkish-red bumpy shell, peeled showing white jelly flesh|Litchi
Apricot|fruit|small pale orange round velvety fruit with a faint crease|Apricots
Date|fruit|small brown wrinkled oval with a pit inside|Dates
Tomato|vegetable|round shiny red with a green star-shaped top|Tomatoes
Carrot|vegetable|long orange cone with green feathery leaves on top|Carrots
Potato|vegetable|lumpy beige-brown oval with a few dark eyes|Potatoes,Spud
Onion|vegetable|round bulb with papery brown skin, a pointed top and roots|Onions,Red Onion,Shallot
Broccoli|vegetable|green tree-like head of tiny buds on a thick pale stalk|
Sweetcorn|vegetable|yellow cob covered in rows of kernels, with green husk leaves|Corn,Corn on the cob,Maize
Peas|vegetable|open green pod showing a row of small round green balls|Pea,Pea Pod
Cucumber|vegetable|long smooth dark green cylinder, cut showing pale green slices|Gherkin,Cucumbers
Mushroom|vegetable|white or brown rounded cap on a short thick stem|Mushrooms
Pumpkin|vegetable|big round orange with ridges and a short green stalk|Pumpkins
Aubergine|vegetable|glossy deep purple pear shape with a green leafy cap|Eggplant
Pepper|vegetable|shiny blocky red bell shape with bumps and a green stalk|Red Pepper,Bell Pepper,Capsicum
Chilli|vegetable|thin curved red pod tapering to a point, with a green stalk|Chili,Chilli Pepper,Chili Pepper
Courgette|vegetable|long dark green cylinder with pale stripes and a stub stalk|Zucchini,Marrow
Cabbage|vegetable|big round green ball of tightly layered leaves|Cabbages
Lettuce|vegetable|ruffled light green leafy head|Salad
Cauliflower|vegetable|white lumpy head surrounded by green leaves|
Celery|vegetable|bunch of long pale green ribbed stalks with leafy tops|
Garlic|vegetable|white papery bulb with small curved cloves and a pointed top|Garlic Clove
Leek|vegetable|long white stem fading into flat green leaves|Leeks
Spinach|vegetable|smooth dark green oval leaves on thin stems|
Radish|vegetable|small round bright red root with a white tip and green leaves|Radishes
Beetroot|vegetable|round dark purple-red root with a thin tail and red-veined leaves|Beet
Sweet Potato|vegetable|long fat reddish-orange tuber tapering at both ends|Sweet Potatoes,Yam
Asparagus|vegetable|bunch of thin green spears with pointed scaly tips|
Spring Onion|vegetable|long thin green stalks with white bulb ends and roots|Scallion,Green Onion,Spring Onions
Green Beans|vegetable|long thin green pods, slightly curved|Green Bean,French Beans,Runner Beans
Brussels Sprouts|vegetable|tiny tight green balls of layered leaves|Brussels Sprout,Sprouts,Sprout
Butternut Squash|vegetable|pale orange bottle shape with a thin neck and round bulb base|Squash
Turnip|vegetable|round white root with a purple top and green leaves|Turnips
Rhubarb|vegetable|bunch of thick pink-red stalks with big green leaves|
Artichoke|vegetable|green rounded bud of overlapping pointed scales on a stem|Globe Artichoke
Okra|vegetable|short green ridged pods tapering to a point|Ladies Fingers
Kale|vegetable|dark green curly frilly leaves on a thick stem|
Fennel|vegetable|pale green bulb with ribbed stalks and feathery fronds|
`;

const ITEMS = RAW.trim().split("\n").map((line, i) => {
  const [name, kind, look, aliases] = line.split("|");
  return { num: i + 1, name, kind, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-fruitveg", // localStorage key for the Basket and what the brain learnt
  title: "Draw Fruit and Veg!",
  name: "Fruit and Veg", // the launcher's tile
  icon: "🍎",
  noun: "fruit or vegetable",
  dex: "Basket", // where the player's drawings go
  items: ITEMS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what it looks like
  prompts: ["a child's drawing of {}.", "a drawing of {}, {look}.", "{}"],
  chips: c => [{ text: c.kind, color: `var(--${c.kind})` }],
  colors: c => [`var(--${c.kind})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
