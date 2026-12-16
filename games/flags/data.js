// Flags for the drawing game: the 193 UN member countries, and England, Scotland and Wales. Line order = card
// order, and saved drawings are stored by position, so add new ones at the end.
// Format per line: Name|continent|look|alias,alias|fame
// look is what CLIP reads besides the name: the flag's colours and their layout, and its main symbol. Aliases are
// other names a child might type; each must fit one country only (so not "Korea" or "Congo"). fame: 1 for flags a
// UK primary-school child is likely to know, 2 for other well-known ones, 3 for the rest (the cards come in that order).
// After changing a name or a look, run tools/embed.mjs flags: tests/brain.test.js fails until the embeddings match.
const RAW = `
Argentina|South America|three horizontal stripes: light blue, white, light blue, with a yellow sun in the middle||1
Australia|Oceania|dark blue with the Union Jack at top left, a big white star below it, and five white stars right||1
Austria|Europe|three horizontal stripes: red, white, red||1
Belgium|Europe|three vertical stripes: black, yellow, red||1
Brazil|South America|green with a yellow diamond holding a blue circle with white stars||1
Canada|North America|red, white, red vertical stripes, with a red maple leaf in the middle||1
China|Asia|red with a big yellow star and four small yellow stars at the top left||1
Denmark|Europe|red with a white cross shifted to the left||1
Egypt|Africa|three horizontal stripes: red, white, black, with a golden eagle in the middle||1
England|Europe|white with a red cross||1
Finland|Europe|white with a blue cross shifted to the left||1
France|Europe|three vertical stripes: blue, white, red||1
Germany|Europe|three horizontal stripes: black, red, gold||1
Greece|Europe|nine blue and white stripes, with a white cross on a blue square at top left||1
India|Asia|three horizontal stripes: orange, white, green, with a blue wheel in the middle||1
Ireland|Europe|three vertical stripes: green, white, orange|Republic of Ireland,Eire|1
Italy|Europe|three vertical stripes: green, white, red||1
Jamaica|North America|yellow diagonal cross making green triangles above and below, and black triangles on each side||1
Japan|Asia|white with a red circle in the middle||1
Kenya|Africa|three horizontal stripes: black, red, green, with a red shield and two white spears in the middle||1
Mexico|North America|three vertical stripes: green, white, red, with an eagle on a cactus in the middle||1
Netherlands|Europe|three horizontal stripes: red, white, blue|Holland|1
New Zealand|Oceania|dark blue with the Union Jack in the top corner and four red stars on the right||1
Nigeria|Africa|three vertical stripes: green, white, green||1
Norway|Europe|red with a blue cross edged in white, shifted to the left||1
Pakistan|Asia|dark green with a white stripe on the left, and a white crescent moon and star||1
Poland|Europe|two horizontal halves: white above red||1
Portugal|Europe|green on the left and red on the right, with a yellow coat of arms where they meet||1
Russia|Europe|three horizontal stripes: white, blue, red||1
Scotland|Europe|blue with a white diagonal cross||1
South Africa|Africa|sideways green Y-shape between red above and blue below, with a black triangle and yellow edge||1
South Korea|Asia|white with a red and blue circle in the middle and four black bars in the corners||1
Spain|Europe|red, yellow, red horizontal stripes, with a small coat of arms on the left||1
Sweden|Europe|blue with a yellow cross shifted to the left||1
Switzerland|Europe|red square with a white cross in the middle||1
Turkey|Asia|red with a white crescent moon and star|Turkiye,Türkiye|1
Ukraine|Europe|two horizontal halves: blue above yellow||1
United Kingdom|Europe|blue with a red cross and diagonal red and white crosses|UK,Great Britain,Britain,Union Jack,Union Flag|1
United States|North America|red and white stripes, with a blue square at top left holding white stars|USA,US,America,United States of America,Stars and Stripes|1
Wales|Europe|white above green, with a red dragon in the middle||1
Afghanistan|Asia|three vertical stripes: black, red, green, with a white emblem in the middle||2
Algeria|Africa|two vertical halves: green, white, with a red crescent moon and star in the middle||2
Bahamas|North America|three horizontal stripes: aqua, yellow, aqua, with a black triangle on the left|The Bahamas|2
Bangladesh|Asia|dark green with a red circle in the middle||2
Barbados|North America|three vertical stripes: blue, yellow, blue, with a black trident in the middle||2
Bolivia|South America|three horizontal stripes: red, yellow, green||2
Bulgaria|Europe|three horizontal stripes: white, green, red||2
Chile|South America|white above red, with a blue square at top left holding a white star||2
Colombia|South America|three horizontal stripes: yellow (double wide), blue, red||2
Croatia|Europe|three horizontal stripes: red, white, blue, with a small red and white chequered coat of arms||2
Cyprus|Europe|white with an orange map of the island above two green olive branches||2
Czechia|Europe|white above red, with a blue triangle on the left|Czech Republic|2
Ecuador|South America|three horizontal stripes: yellow (double wide), blue, red, with a small coat of arms in the middle||2
Estonia|Europe|three horizontal stripes: blue, black, white||2
Ethiopia|Africa|three horizontal stripes: green, yellow, red, with a blue circle and yellow star in the middle||2
Fiji|Oceania|light blue with the Union Jack at top left and a shield on the right||2
Ghana|Africa|three horizontal stripes: red, yellow, green, with a black star in the middle||2
Haiti|North America|blue above red, with a white rectangle and a small coat of arms in the middle||2
Hungary|Europe|three horizontal stripes: red, white, green||2
Iceland|Europe|blue with a red cross edged in white, shifted to the left||2
Indonesia|Asia|two horizontal halves: red above white||2
Iran|Asia|three horizontal stripes: green, white, red, with a red emblem in the middle||2
Iraq|Asia|three horizontal stripes: red, white, black, with green Arabic writing in the middle||2
Israel|Asia|white with a blue stripe at the top and bottom, and a blue star in the middle||2
Ivory Coast|Africa|three vertical stripes: orange, white, green|Cote d'Ivoire,Côte d'Ivoire|2
Jordan|Asia|three horizontal stripes: black, white, green, with a red triangle on the left holding a white star||2
Latvia|Europe|dark red with a thin white stripe across the middle||2
Lebanon|Asia|red, white, red horizontal stripes, with a green cedar tree in the middle||2
Lithuania|Europe|three horizontal stripes: yellow, green, red||2
Luxembourg|Europe|three horizontal stripes: red, white, light blue||2
Malaysia|Asia|red and white stripes, with a blue square at top left holding a yellow crescent moon and star||2
Malta|Europe|white on the left and red on the right, with a small grey cross at top left||2
Monaco|Europe|two horizontal halves: red above white||2
Morocco|Africa|red with a green five-pointed star outline in the middle||2
Nepal|Asia|two red triangles stacked on top of each other, with a blue border and white moon and sun||2
North Korea|Asia|blue, red, blue stripes edged in white, with a white circle and red star on the left||2
Panama|North America|four squares: white with a blue star, red, blue, white with a red star||2
Peru|South America|three vertical stripes: red, white, red||2
Philippines|Asia|blue above red, with a white triangle on the left holding a yellow sun and three stars||2
Qatar|Asia|maroon with a white stripe on the left with a zigzag edge||2
Romania|Europe|three vertical stripes: blue, yellow, red||2
Saudi Arabia|Asia|green with white Arabic writing and a white sword||2
Senegal|Africa|three vertical stripes: green, yellow, red, with a green star in the middle||2
Serbia|Europe|three horizontal stripes: red, blue, white, with a coat of arms on the left||2
Singapore|Asia|red above white, with a white crescent moon and five stars at top left||2
Slovakia|Europe|three horizontal stripes: white, blue, red, with a coat of arms on the left||2
Slovenia|Europe|three horizontal stripes: white, blue, red, with a small shield with mountains at top left||2
Somalia|Africa|light blue with a white star in the middle||2
Sri Lanka|Asia|dark red with a yellow lion holding a sword, and green and orange stripes on the left||2
Syria|Asia|three horizontal stripes: green, white, black, with three red stars on the white||2
Tanzania|Africa|diagonal black stripe edged in yellow, between a green triangle above and a blue triangle below||2
Thailand|Asia|five horizontal stripes: red, white, wide blue, white, red||2
Trinidad and Tobago|North America|red with a black diagonal stripe edged in white||2
Tunisia|Africa|red with a white circle in the middle holding a red crescent moon and star||2
Uganda|Africa|six stripes: black, yellow, red, black, yellow, red, with a white circle holding a grey bird||2
United Arab Emirates|Asia|red stripe on the left, with green, white, black horizontal stripes|UAE,Emirates|2
Uruguay|South America|nine blue and white stripes, with a white square at top left holding a yellow sun||2
Venezuela|South America|three horizontal stripes: yellow, blue, red, with an arc of white stars in the middle||2
Vietnam|Asia|red with a big yellow star in the middle||2
Zimbabwe|Africa|seven stripes: green, yellow, red, black, red, yellow, green, with a white triangle holding a red star and bird||2
Albania|Europe|red with a black double-headed eagle in the middle||3
Andorra|Europe|three vertical stripes: blue, yellow, red, with a small coat of arms in the middle||3
Angola|Africa|two horizontal halves: red above black, with a yellow machete, cog and star in the middle||3
Antigua and Barbuda|North America|red with a V-shaped blue, white and black triangle holding a yellow rising sun||3
Armenia|Asia|three horizontal stripes: red, blue, orange||3
Azerbaijan|Asia|three horizontal stripes: blue, red, green, with a white crescent moon and star in the middle||3
Bahrain|Asia|white on the left and red on the right, with a zigzag edge between them||3
Belarus|Europe|red above green, with a red and white woven pattern down the left side||3
Belize|North America|blue with red stripes at top and bottom and a white circle with a coat of arms||3
Benin|Africa|green stripe on the left, with yellow above red on the right||3
Bhutan|Asia|yellow top left and orange bottom right split diagonally, with a white dragon in the middle||3
Bosnia and Herzegovina|Europe|blue with a yellow triangle and a diagonal line of white stars||3
Botswana|Africa|light blue with a black stripe edged in white across the middle||3
Brunei|Asia|yellow with white and black diagonal stripes and a red coat of arms in the middle||3
Burkina Faso|Africa|two horizontal halves: red above green, with a yellow star in the middle||3
Burundi|Africa|white diagonal cross making red and green triangles, with a white circle and three red stars in the middle||3
Cambodia|Asia|blue, red, blue horizontal stripes, with a white temple in the middle of the wide red stripe||3
Cameroon|Africa|three vertical stripes: green, red, yellow, with a yellow star in the middle||3
Cape Verde|Africa|blue with a white and red stripe low down and a ring of yellow stars on the left|Cabo Verde|3
Central African Republic|Africa|four horizontal stripes: blue, white, green, yellow, with a red vertical stripe and a yellow star at top left||3
Chad|Africa|three vertical stripes: blue, yellow, red||3
Comoros|Africa|four stripes: yellow, white, red, blue, with a green triangle on the left holding a white crescent and stars||3
Costa Rica|North America|five horizontal stripes: blue, white, wide red, white, blue||3
Cuba|North America|five horizontal blue and white stripes, with a red triangle on the left holding a white star||3
Democratic Republic of the Congo|Africa|sky blue with a diagonal red stripe edged in yellow and a yellow star at top left|DR Congo,Congo-Kinshasa,DRC|3
Djibouti|Africa|light blue above green, with a white triangle on the left holding a red star||3
Dominica|North America|green with a yellow, black and white cross, and a red circle with a purple parrot in the middle||3
Dominican Republic|North America|white cross dividing blue and red squares, with a small coat of arms in the middle||3
East Timor|Asia|red with a black triangle on the left, inside a yellow triangle, with a white star|Timor-Leste|3
El Salvador|North America|three horizontal stripes: blue, white, blue, with a small coat of arms in the middle||3
Equatorial Guinea|Africa|three horizontal stripes: green, white, red, with a blue triangle on the left and a small coat of arms||3
Eritrea|Africa|red triangle on the left holding a yellow wreath, with green above blue on the right||3
Eswatini|Africa|blue, yellow, red, yellow, blue stripes, with a black and white shield and spears in the middle|Swaziland|3
Gabon|Africa|three horizontal stripes: green, yellow, blue||3
Gambia|Africa|three horizontal stripes: red, blue, green, divided by thin white lines|The Gambia|3
Georgia|Asia|white with a big red cross and four small red crosses in the corners||3
Grenada|North America|red border with yellow stars, yellow and green triangles, and a red circle with a yellow star in the middle||3
Guatemala|North America|three vertical stripes: light blue, white, light blue, with a small coat of arms in the middle||3
Guinea|Africa|three vertical stripes: red, yellow, green||3
Guinea-Bissau|Africa|red stripe on the left with a black star, with yellow above green on the right||3
Guyana|South America|green with a yellow arrow-shaped triangle and a red triangle pointing right||3
Honduras|North America|three horizontal stripes: blue, white, blue, with five small blue stars in the middle||3
Kazakhstan|Asia|sky blue with a yellow sun and eagle in the middle and a pattern down the left||3
Kiribati|Oceania|red top with a yellow bird above a yellow sun, and blue and white wavy stripes below||3
Kuwait|Asia|three horizontal stripes: green, white, red, with a black trapezoid on the left||3
Kyrgyzstan|Asia|red with a yellow sun in the middle||3
Laos|Asia|red, blue, red horizontal stripes, with a white circle in the middle of the wide blue stripe||3
Lesotho|Africa|three horizontal stripes: blue, white, green, with a black hat in the middle||3
Liberia|Africa|eleven red and white stripes, with a blue square at top left holding a white star||3
Libya|Africa|red, black, green horizontal stripes, with a white crescent moon and star in the middle||3
Liechtenstein|Europe|blue above red, with a small yellow crown at top left||3
Madagascar|Africa|white stripe on the left, with red above green on the right||3
Malawi|Africa|three horizontal stripes: black, red, green, with a red rising sun on the black stripe||3
Maldives|Asia|red with a green rectangle holding a white crescent moon||3
Mali|Africa|three vertical stripes: green, yellow, red||3
Marshall Islands|Oceania|blue with an orange and white diagonal stripe rising to the right, and a white star at top left||3
Mauritania|Africa|green with a red stripe at the top and bottom, and a yellow crescent moon and star||3
Mauritius|Africa|four horizontal stripes: red, blue, yellow, green||3
Micronesia|Oceania|light blue with four white stars in a diamond shape|Federated States of Micronesia|3
Moldova|Europe|three vertical stripes: blue, yellow, red, with an eagle coat of arms in the middle||3
Mongolia|Asia|red, blue, red vertical stripes, with a yellow symbol on the left||3
Montenegro|Europe|red with a gold border and a gold double-headed eagle in the middle||3
Mozambique|Africa|green, black, yellow horizontal stripes, with a red triangle on the left holding a yellow star and a rifle||3
Myanmar|Asia|three horizontal stripes: yellow, green, red, with a big white star in the middle|Burma|3
Namibia|Africa|blue triangle with a yellow sun at top left, a diagonal red stripe, and a green triangle||3
Nauru|Oceania|dark blue with a thin yellow stripe across the middle and a white star below on the left||3
Nicaragua|North America|three horizontal stripes: blue, white, blue, with a small triangle emblem in the middle||3
Niger|Africa|three horizontal stripes: orange, white, green, with an orange circle in the middle||3
North Macedonia|Europe|red with a yellow sun spreading rays from the middle|Macedonia|3
Oman|Asia|white, red, green horizontal stripes, with a red stripe on the left and a small emblem at the top||3
Palau|Oceania|light blue with a yellow circle a little left of the middle||3
Papua New Guinea|Oceania|diagonal split: red top right with a yellow bird, black bottom left with white stars||3
Paraguay|South America|three horizontal stripes: red, white, blue, with a small emblem in the middle||3
Republic of the Congo|Africa|diagonal stripes: green at top left, yellow in the middle, red at bottom right|Congo-Brazzaville|3
Rwanda|Africa|sky blue, yellow, green horizontal stripes, with a yellow sun at top right||3
Saint Kitts and Nevis|North America|diagonal black stripe edged in yellow with two white stars, between a green and a red triangle|St Kitts and Nevis|3
Saint Lucia|North America|light blue with a white, black and yellow triangle in the middle|St Lucia|3
Saint Vincent and the Grenadines|North America|three vertical stripes: blue, yellow, green, with three green diamonds on the yellow|St Vincent|3
Samoa|Oceania|red with a blue square at top left holding five white stars||3
San Marino|Europe|white above light blue, with a small coat of arms in the middle||3
Sao Tome and Principe|Africa|green, yellow, green horizontal stripes, with a red triangle on the left and two black stars|São Tomé and Príncipe|3
Seychelles|Africa|five coloured rays spreading from the bottom left: blue, yellow, red, white, green||3
Sierra Leone|Africa|three horizontal stripes: green, white, blue||3
Solomon Islands|Oceania|blue top left with five white stars, green bottom right, split by a thin yellow diagonal||3
South Sudan|Africa|black, red, green stripes divided by white, with a blue triangle on the left holding a yellow star||3
Sudan|Africa|three horizontal stripes: red, white, black, with a green triangle on the left||3
Suriname|South America|green, white, red, white, green stripes, with a yellow star in the middle of the wide red||3
Tajikistan|Asia|three horizontal stripes: red, white, green, with a yellow crown and stars in the middle||3
Togo|Africa|five green and yellow stripes, with a red square at top left holding a white star||3
Tonga|Oceania|red with a white square at top left holding a red cross||3
Turkmenistan|Asia|green with a red stripe on the left with carpet patterns, and a white crescent moon and stars||3
Tuvalu|Oceania|light blue with the Union Jack at top left and nine yellow stars on the right||3
Uzbekistan|Asia|blue, white, green stripes divided by thin red lines, with a white crescent moon and stars at top left||3
Vanuatu|Oceania|red above green, with a black triangle on the left and a yellow sideways Y-shape||3
Yemen|Asia|three horizontal stripes: red, white, black||3
Zambia|Africa|green with an orange eagle at the top right and red, black, orange stripes at the bottom right||3
`;

const FLAGS = RAW.trim().split("\n").map((line, i) => {
  const [name, continent, look, aliases, fame] = line.split("|");
  return { num: i + 1, name, continent, look, aliases: aliases ? aliases.split(",") : undefined, fame: +fame };
});

// A continent's colour, from theme.css: --Europe, --North-America and so on.
const continentColour = c => `var(--${c.continent.replace(/ /g, "-")})`;

const GAME = {
  id: "draw-flags", // localStorage key for the Flag Book and what the brain learnt
  title: "Draw a Flag!",
  name: "Flags", // the launcher's tile
  icon: "🚩",
  noun: "flag",
  dex: "Flag Book", // where the player's drawings go
  items: FLAGS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the country, {look} what its flag looks like
  prompts: ["a child's drawing of the flag of {}, {look}.", "a drawing of a flag, {look}: the flag of {}.", "the flag of {}"],
  chips: c => [{ text: c.continent, color: continentColour(c) }],
  colors: c => [continentColour(c), "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
