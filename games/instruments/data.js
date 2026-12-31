// Musical instruments for the drawing game. Line order = card order, and saved drawings are stored by position,
// so add new ones at the end.
// Format per line: Name|family|look|alias,alias
// family: strings, woodwind, brass, percussion, keyboards or electronic. look is what CLIP reads besides the name: the
// shape, colours and tell-tale details, which tell it from its look-alikes. Aliases are what a child might type
// instead; each must fit one instrument only.
// After changing a name or a look, run tools/embed.mjs instruments: tests/brain.test.js fails until the embeddings match.
const RAW = `
Piano|keyboards|a big black piano with a row of black and white keys|Grand Piano,Upright Piano
Guitar|strings|a brown wooden guitar with a round hole, a long neck and six strings|Acoustic Guitar
Violin|strings|a small curvy brown wooden violin with a bow and a chin rest|Fiddle
Drum|percussion|a round drum or a drum kit with two drumsticks|Drums,Drum Kit,Drum Set
Recorder|woodwind|a plain plastic school recorder, a short straight tube with a row of round finger holes|Descant Recorder
Trumpet|brass|a shiny gold trumpet with three valves on top and a flared bell|
Flute|woodwind|a long thin straight silver flute with round keys, held sideways|
Clarinet|woodwind|a long straight black tube with silver keys and a small bell at the bottom|
Saxophone|woodwind|a curved gold J-shaped horn with lots of keys|Sax
Trombone|brass|a long thin gold horn with a U-shaped slide and a flared bell|
Cello|strings|a big curvy brown cello standing on the floor on a spike, with a bow|Violoncello
Harp|strings|a tall golden harp, a curved triangle frame with many straight strings|
Tambourine|percussion|a round hoop with pairs of small metal jingles round the edge|
Xylophone|percussion|a row of rainbow coloured bars from long to short, with two beaters|
Triangle|percussion|a thin silver metal triangle, open at one corner, with a metal beater|
Maracas|percussion|two round colourful shakers on sticks|Maraca
Cymbals|percussion|two round flat gold metal plates with straps|Cymbal
French Horn|brass|a gold horn coiled round and round in a circle with a wide bell|Horn
Tuba|brass|a huge fat gold tuba with coiled tubes and a very wide round bell pointing up|
Oboe|woodwind|a thin straight black tube with silver keys and a tiny straw-like reed at the top|
Bassoon|woodwind|a very long dark red-brown wooden tube with a thin bent metal pipe at the side|
Double Bass|strings|a huge curvy brown wooden instrument with sloping shoulders, taller than a person|Upright Bass,Contrabass
Viola|strings|a curvy brown wooden viola, a little bigger than a violin, with a bow|
Banjo|strings|a banjo guitar with a perfectly round white body, a long thin neck and five strings|
Ukulele|strings|a tiny guitar with four strings|Uke
Harmonica|woodwind|a small silver rectangle with a row of square holes|Mouth Organ
Accordion|keyboards|a red squeeze box with folded bellows in the middle and piano keys on one side|Squeezebox
Organ|keyboards|a church organ with rows of tall metal pipes above the keys|Pipe Organ
Electric Guitar|strings|a bright red guitar with a pointy horned body, no hole, knobs and a cable|
Bass Guitar|strings|an electric guitar with a very long neck and four thick strings|
Bagpipes|woodwind|a tartan bag with several long pipes sticking out of it|Bagpipe,Pipes
Sitar|strings|a very long wide neck with many pegs and a round gourd body|
Didgeridoo|brass|a long hollow wooden log painted with dots and stripes|Didjeridu
Steel Pan|percussion|a shiny silver metal bowl with round dents, on a stand|Steel Drum,Steelpan,Steel Drums
Tabla|percussion|a pair of small Indian drums with a black spot in the middle of each skin|Tabla Drums
Balalaika|strings|a wooden triangle body with a thin neck and three strings|
Bongos|percussion|two small wooden drums joined side by side|Bongo,Bongo Drums
Castanets|percussion|a pair of small round wooden shells tied with string|Castanet
Glockenspiel|percussion|a row of small silver metal bars in a case, with beaters|Glock
Timpani|percussion|big round copper bowls with white skins on top|Kettle Drum,Kettledrums,Timpano
Snare Drum|percussion|a short wide silver drum with wires underneath, on a stand|Snare
Gong|percussion|a big round gold metal disc hanging in a frame|
Cornet|brass|a short stubby gold trumpet|
Bugle|brass|a small plain gold horn with no valves and a cord|
Piccolo|woodwind|a very short thin silver flute|
Mandolin|strings|a small teardrop-shaped wooden body with a short neck and eight strings|
Harpsichord|keyboards|a long narrow old wooden box painted with flowers, with two rows of keys|
Pan Pipes|woodwind|a row of wooden tubes tied together, from long to short|Panpipes,Pan Flute
Ocarina|woodwind|a small blue egg-shaped whistle with finger holes|
Tin Whistle|woodwind|a very short plain tin pipe with six holes and a green plastic top|Penny Whistle,Whistle
Djembe|percussion|a tall wooden African drum shaped like a goblet, with ropes down the sides|
Erhu|strings|a long thin upright stick with two strings, a tiny box at the bottom and a bow|
Koto|strings|a very long flat wooden board with many strings and small white bridges|
Taiko|percussion|a huge round Japanese barrel drum on a wooden stand|Taiko Drum
Mbira|percussion|a small wooden board with a row of thin metal strips|Thumb Piano,Kalimba
Alphorn|brass|an extremely long straight wooden horn that curves up at the end, on the ground|Alpenhorn
Synthesizer|electronic|a flat black electric keyboard with buttons, knobs and sliders|Synthesiser,Synth,Keyboard,Electric Piano
Theremin|electronic|a wooden box with a straight metal aerial and a metal loop|
Drum Machine|electronic|a flat box with rows of square coloured buttons and knobs|
Vibraphone|percussion|a table of long silver metal bars with tubes hanging underneath|Vibes
Marimba|percussion|a big table of long brown wooden bars with tubes hanging underneath|
Bodhran|percussion|a flat round drum of stretched goatskin, tapped with a small double-ended stick|
Zither|strings|a flat wooden box covered in many strings|
Dulcimer|strings|a flat box with slanted sides and many strings, played with two small hammers|Hammered Dulcimer
Oud|strings|a big pear-shaped wooden body with a short neck bent back at the top|Lute
Kora|strings|a big half-round gourd with a long pole and many strings|
Euphonium|brass|a brass band horn hugged upright in the arms, with three valves|
Sousaphone|brass|a giant white and gold horn that wraps round a person, with a huge bell above the head|
Handbells|percussion|small gold bells with handles|Hand Bells,Handbell,Bell,Bells
`;

const INSTRUMENTS = RAW.trim().split("\n").map((line, i) => {
  const [name, family, look, aliases] = line.split("|");
  return { num: i + 1, name, family, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-instruments", // localStorage key for the Orchestra and what the brain learnt
  title: "Draw an Instrument!",
  name: "Instruments", // the launcher's tile
  icon: "🎸",
  noun: "instrument",
  dex: "Orchestra", // where the player's drawings go
  items: INSTRUMENTS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what it looks like
  prompts: ["a child's drawing of {}.", "a drawing of {}, {look}.", "{}"],
  chips: c => [{ text: c.family, color: `var(--${c.family})` }],
  colors: c => [`var(--${c.family})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
