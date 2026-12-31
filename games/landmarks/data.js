// Famous landmarks for the drawing game, built and natural. Line order = card order, and saved drawings are stored
// by position, so add new ones at the end.
// Format per line: Name|continent|country|look|alias,alias
// look is what CLIP reads besides the name: the shape and colours a child would draw. Places that a drawing cannot tell
// from any other (a lake, a rainforest, a sea) are left out. Aliases are what a child might type instead; each must
// fit one landmark only (so not "Tower" or "Pyramid").
// After changing a name or a look, run tools/embed.mjs landmarks: tests/brain.test.js fails until the embeddings match.
const RAW = `
Eiffel Tower|Europe|France|a tall pointed iron lattice tower with four curved legs|
Big Ben|Europe|United Kingdom|a tall square clock tower with a big round clock face and a pointed roof|Elizabeth Tower
Statue of Liberty|North America|United States|a green statue of a woman in a spiky crown holding up a torch|Lady Liberty
Great Wall of China|Asia|China|a long stone wall with square towers winding over green hills|Great Wall
Pyramids of Giza|Africa|Egypt|three big yellow stone triangles in the desert sand|Great Pyramid,Pyramids,Giza,Pyramid of Giza,Egyptian Pyramids
Taj Mahal|Asia|India|a white palace with a big round onion dome and four thin towers|
Colosseum|Europe|Italy|a round broken stone stadium with rows of arches|Coliseum,Roman Colosseum
Stonehenge|Europe|United Kingdom|a ring of huge grey standing stones with stones laid across the top, on grass|
Sydney Opera House|Oceania|Australia|a building by the water with pointed white roofs like sails or shells|Opera House,Sydney Opera
Leaning Tower of Pisa|Europe|Italy|a round white tower with many rows of arches, tilting to one side|Tower of Pisa,Leaning Tower,Pisa Tower
Christ the Redeemer|South America|Brazil|a white statue of a man in a robe with both arms stretched out wide, on top of a mountain|Cristo Redentor
Machu Picchu|South America|Peru|stone ruins on green steps in front of a steep pointed mountain|Macchu Picchu
Tower Bridge|Europe|United Kingdom|a bridge with two tall stone towers, blue cables and a road that lifts up over a river|
Buckingham Palace|Europe|United Kingdom|a wide grey palace with rows of windows, a balcony and guards in red coats and black furry hats|
Grand Canyon|North America|United States|a deep canyon of striped red and orange rock with a river at the bottom|
Niagara Falls|North America|Canada|a wide curved blue and white waterfall with mist and a boat|Niagara
Uluru|Oceania|Australia|one big flat-topped red rock in a flat orange desert|Ayers Rock
Mount Everest|Asia|Nepal|a huge pointed grey mountain covered in snow, with a flag at the top|Everest
Golden Gate Bridge|North America|United States|a long red-orange bridge hanging on cables from two tall towers over the sea|Golden Gate
Empire State Building|North America|United States|a tall grey skyscraper with many windows, getting narrower in steps to a spike on top|
Mount Rushmore|North America|United States|four men's faces carved side by side in a grey rock mountain|Rushmore
Burj Khalifa|Asia|United Arab Emirates|an extremely tall thin silver skyscraper that narrows to a needle|
Petra|Asia|Jordan|a pink temple front with columns carved into a rock cliff|
Angkor Wat|Asia|Cambodia|a grey stone temple with five pointed cone towers behind water, in the jungle|Angkor
Mount Fuji|Asia|Japan|a wide blue cone-shaped mountain with a white snowy top|Fuji,Fujisan
Forbidden City|Asia|China|a red Chinese palace with curved golden roofs|Imperial Palace
Terracotta Army|Asia|China|rows of brown clay soldiers standing in lines|Terracotta Warriors,Terracotta Soldiers
Mount Kilimanjaro|Africa|Tanzania|a wide flat mountain with a little snow on top, above grassland with elephants and trees|Kilimanjaro
White House|North America|United States|a white building with columns at the front, rows of windows and a flag on the roof|
Hagia Sophia|Asia|Turkey|a pinkish building with a big flat grey dome and four pointed towers|Ayasofya,Aya Sofya
Chichen Itza|North America|Mexico|a grey stepped stone pyramid with a staircase up the middle and a square room on top|Chichén Itzá
Giant's Causeway|Europe|United Kingdom|grey six-sided stone columns like steps going into the sea|Giants Causeway
Parthenon|Europe|Greece|a ruined white temple with a row of tall columns, on a hill|Acropolis
Sagrada Família|Europe|Spain|a brown church with many tall thin pointed spires|Sagrada Familia
Neuschwanstein Castle|Europe|Germany|a white fairy-tale castle with blue pointed turrets on a forest hill|Neuschwanstein
Windsor Castle|Europe|United Kingdom|a grey stone castle with a fat round tower and a flag|Windsor
Edinburgh Castle|Europe|United Kingdom|a grey stone castle on top of a high rocky cliff|
Tower of London|Europe|United Kingdom|a square pale stone castle with four corner turrets, and black ravens|
London Eye|Europe|United Kingdom|a giant white Ferris wheel with glass pods beside a river|
Arc de Triomphe|Europe|France|a big square pale stone gateway with one tall arch through the middle|
Louvre|Europe|France|a see-through glass pyramid in front of an old palace|Louvre Museum,The Louvre
Notre-Dame|Europe|France|a stone cathedral with two square towers and a round rose window|Notre Dame,Notre Dame Cathedral
Trevi Fountain|Europe|Italy|a fountain with white statues, horses and blue water in front of a palace wall|
Matterhorn|Europe|Switzerland|a steep crooked triangle mountain with snow|
Brandenburg Gate|Europe|Germany|a wide gate with six pairs of columns and a chariot with horses on top|
Atomium|Europe|Belgium|nine shiny silver balls joined together by tubes|
The Little Mermaid|Europe|Denmark|a green-brown statue of a mermaid sitting on a rock by the sea|Little Mermaid
Saint Basil's Cathedral|Europe|Russia|a colourful church with many striped onion domes in red, green, blue and yellow|St Basil's Cathedral,St Basils,Saint Basils
Hadrian's Wall|Europe|United Kingdom|a low broken grey stone wall across green hills and fields|Hadrians Wall
White Cliffs of Dover|Europe|United Kingdom|tall white cliffs with green grass on top, above the blue sea|Cliffs of Dover
Easter Island|South America|Chile|big grey stone heads with long noses, standing in a row on grass|Moai,Rapa Nui,Easter Island Heads
Space Needle|North America|United States|a thin white tower on three legs with a flying saucer at the top|
Gateway Arch|North America|United States|one tall thin silver arch like a rainbow|
Hollywood Sign|North America|United States|big white letters spelling HOLLYWOOD on a hill|Hollywood
CN Tower|North America|Canada|a very tall thin grey tower with a round pod near the top and a long needle|Canadian National Tower
Sydney Harbour Bridge|Oceania|Australia|a big grey steel arch bridge over blue water|Harbour Bridge,Coathanger
Petronas Towers|Asia|Malaysia|two matching silver skyscrapers joined by a bridge in the middle|Petronas Twin Towers,Twin Towers
Burj Al Arab|Asia|United Arab Emirates|a white and blue building shaped like a big sail, standing in the sea|
Merlion|Asia|Singapore|a white statue with a lion's head and a fish's body, water pouring from its mouth|
Ha Long Bay|Asia|Vietnam|tall green rocky islands in the sea with a wooden sailing boat|Halong Bay
Table Mountain|Africa|South Africa|a wide mountain with a completely flat top above a city and the sea|
Great Sphinx|Africa|Egypt|a yellow stone lion lying down with a man's head and a striped headdress, in the desert|Sphinx,Sphinx of Giza
Abu Simbel|Africa|Egypt|four giant seated stone pharaohs carved in a cliff beside a small door|
The Shard|Europe|United Kingdom|a very tall thin glass skyscraper like a pointed splinter|Shard
The Gherkin|Europe|United Kingdom|a rounded glass skyscraper shaped like an egg, with spiral stripes|Gherkin
St Paul's Cathedral|Europe|United Kingdom|a white church with one huge grey dome, a cross on top and two small towers|St Pauls,Saint Pauls,St Pauls Cathedral
Nelson's Column|Europe|United Kingdom|a very tall stone column with a small statue of a man on top and lions at the bottom|Nelsons Column,Trafalgar Square
Blackpool Tower|Europe|United Kingdom|a red iron lattice tower standing on a building at the seaside|
Angel of the North|Europe|United Kingdom|a rusty brown metal statue of a person with long straight aeroplane wings|
Kinderdijk Windmills|Europe|Netherlands|a row of old brown windmills with four sails beside a canal|Windmills,Dutch Windmills,Kinderdijk
Tokyo Tower|Asia|Japan|a red and white striped lattice tower|
Itsukushima Shrine|Asia|Japan|a big red wooden gate standing in the sea|Torii Gate,Floating Torii Gate,Itsukushima
Golden Temple|Asia|India|a shining gold temple with a small dome in the middle of a square pool|Harmandir Sahib
Temple of Heaven|Asia|China|a round Chinese temple with three blue roofs one above another|
Marina Bay Sands|Asia|Singapore|three tall towers with a long boat-shaped roof lying across the top|
Washington Monument|North America|United States|a plain tall white stone needle with a pointed tip|
Lincoln Memorial|North America|United States|a big white statue of a bearded man sitting in a chair between columns|
`;

const LANDMARKS = RAW.trim().split("\n").map((line, i) => {
  const [name, continent, country, look, aliases] = line.split("|");
  return { num: i + 1, name, continent, country, look, aliases: aliases ? aliases.split(",") : undefined };
});

const color = l => `var(--${l.continent.toLowerCase().replace(" ", "-")})`;

const GAME = {
  id: "draw-landmarks", // localStorage key for the Travel Album and what the brain learnt
  title: "Draw a Famous Landmark!",
  name: "Famous Landmarks", // the launcher's tile
  icon: "🗼",
  noun: "landmark",
  dex: "Travel Album", // where the player's drawings go
  items: LANDMARKS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what it looks like
  prompts: ["a child's drawing of {}.", "a drawing of {}, {look}.", "{}"],
  chips: l => [{ text: l.country, color: color(l) }],
  colors: l => [color(l), "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
