"""Makes the test drawings for tools/accuracy.mjs, browser.mjs and centre.mjs on the Mac Studio's image model.

    cd tools && uv run --no-project --with mcp python testset.py [game ...]      (default: pokemon)

Writes tools/testset/<game>/<Name>_<k>.png: 24 items of each game in 4 child-like styles (k = 0..3). The images are
not committed (the Pokémon ones show Nintendo's characters), and the image model does not repeat itself exactly, so
the measured numbers move by a few drawings from one set to the next. Bluey, Peppa Pig, Paw Patrol, Gabby's
Dollhouse, Sprunki, the Mr. Men and the two Minecraft games have none: they would copy the characters.
"""
import asyncio
import shutil
import sys
from pathlib import Path

from mcp import Client

STYLES = [
    "a simple wobbly crayon drawing by a six-year-old child",
    "a rough felt-tip marker doodle by a young child",
    "a very crude messy scribble drawn with a finger on a tablet by a four-year-old",
    "a crude lopsided drawing in a kids drawing app, flat colours and thick round brush lines, by a five-year-old",
]
POKEMON = {
    "Pikachu": "yellow electric mouse with red cheeks, black-tipped long ears and a lightning-bolt tail",
    "Charmander": "orange lizard standing upright with a flame burning on the tip of its tail",
    "Squirtle": "small blue turtle standing upright with a brown shell and a curly tail",
    "Bulbasaur": "blue-green four-legged toad-like creature with a big green plant bulb on its back",
    "Jigglypuff": "round pink balloon-like creature with big blue eyes and a curl of hair on its forehead",
    "Meowth": "cream-coloured cat standing upright with a gold coin on its forehead",
    "Psyduck": "yellow duck holding its head with both hands, looking confused",
    "Snorlax": "huge fat sleeping dark teal bear-like creature with a cream belly",
    "Gengar": "round purple ghost with spikes on its back, red eyes and a wide grin",
    "Eevee": "small brown fox-like creature with a fluffy cream collar and big ears",
    "Magikarp": "orange-red fish with big whiskers and a yellow fin on top",
    "Gyarados": "huge blue sea serpent dragon with a fierce open mouth",
    "Charizard": "orange dragon with big wings and a flame on its tail",
    "Mew": "small pink cat-like creature floating with a long thin tail",
    "Mewtwo": "tall pale purple humanoid cat-like creature with a thick purple tail",
    "Vulpix": "red-brown fox with six curly tails",
    "Clefairy": "pink round fairy-like creature with pointed ears and a curl on its head",
    "Onix": "huge grey snake made of a chain of boulders",
    "Diglett": "small brown mole poking out of the ground with a big pink nose",
    "Slowpoke": "pink dopey four-legged creature with a long tail and a blank face",
    "Lapras": "blue sea creature with a long neck and a grey spiky shell",
    "Ditto": "purple blob with a simple dot-eyed smiling face",
    "Dragonite": "friendly chubby orange dragon with tiny wings and two antennae",
    "Voltorb": "ball that is red on top and white on the bottom with angry eyes",
}


# The other games: the item's name in the game, and what the image model is asked to draw (in words of its own,
# not the game's looks, so that a test does not simply read back what CLIP was told).
FRUITVEG = {k: f"{'an' if k[0] in 'AEIOU' else 'a'} {k.lower()}" for k in [
    "Apple", "Banana", "Orange", "Strawberry", "Lemon", "Pear", "Watermelon", "Pineapple", "Peach", "Coconut",
    "Avocado", "Tomato", "Carrot", "Potato", "Broccoli", "Cucumber", "Mushroom", "Onion", "Pumpkin", "Aubergine"]}
FRUITVEG.update({"Grapes": "a bunch of grapes", "Cherries": "two cherries on a stalk", "Peas": "a pea pod with peas",
                 "Sweetcorn": "a corn on the cob"})
ANIMALS = {k: f"a {k.lower()}" for k in [
    "Lion", "Tiger", "Elephant", "Giraffe", "Zebra", "Monkey", "Kangaroo", "Panda", "Penguin", "Owl", "Flamingo",
    "Snake", "Crocodile", "Turtle", "Frog", "Shark", "Octopus", "Crab", "Butterfly", "Ladybird", "Snail", "Cow",
    "Pig", "Rabbit"]}
MYTHICAL = {
    "Dragon": "a dragon", "Unicorn": "a unicorn", "Mermaid": "a mermaid", "Phoenix": "a phoenix, a bird made of fire",
    "Griffin": "a griffin, half lion and half eagle", "Pegasus": "Pegasus, the flying horse",
    "Centaur": "a centaur, half man and half horse", "Minotaur": "the Minotaur, a man with a bull's head",
    "Kraken": "the Kraken, a giant sea monster with tentacles", "Yeti": "a yeti in the snowy mountains",
    "Loch Ness Monster": "the Loch Ness Monster in a lake", "Fairy": "a fairy", "Troll": "a troll",
    "Cyclops": "a cyclops", "Hydra": "the Hydra, a monster with many snake heads", "Sphinx": "the Sphinx",
    "Werewolf": "a werewolf", "Ghost": "a ghost", "Cerberus": "Cerberus, the dog with three heads",
    "Medusa": "Medusa with snakes for hair", "Chinese Dragon": "a Chinese dragon", "Genie": "a genie coming out of a lamp",
    "Goblin": "a goblin", "Vampire": "a vampire",
}
FLAGS = {  # the image model gets many flags wrong from the name alone, so each says what to draw
    "United Kingdom": "the Union Jack: a red cross and red and white diagonal crosses on blue",
    "England": "the flag of England: a red cross on white", "Scotland": "the flag of Scotland: a white X-shaped cross on blue",
    "Wales": "the flag of Wales: a red dragon on a white top half and a green bottom half",
    "Ireland": "the flag of Ireland: green, white and orange upright stripes",
    "France": "the flag of France: blue, white and red upright stripes",
    "Italy": "the flag of Italy: green, white and red upright stripes",
    "Germany": "the flag of Germany: black, red and gold stripes across",
    "Spain": "the flag of Spain: red, yellow and red stripes across, the yellow one wide",
    "Netherlands": "the flag of the Netherlands: red, white and blue stripes across",
    "Sweden": "the flag of Sweden: a yellow cross on blue",
    "Greece": "the flag of Greece: blue and white stripes across, with a white cross on blue in the top corner",
    "Switzerland": "the flag of Switzerland: a white cross on red",
    "United States": "the flag of the United States: red and white stripes, with white stars on blue in the top corner",
    "Canada": "the flag of Canada: a red maple leaf on white between two red bands",
    "Mexico": "the flag of Mexico: green, white and red upright stripes with an eagle in the middle",
    "Brazil": "the flag of Brazil: a yellow diamond on green with a blue globe in it",
    "Jamaica": "the flag of Jamaica: a yellow X-shaped cross between green and black triangles",
    "Japan": "the flag of Japan: a red circle on white", "China": "the flag of China: yellow stars on red",
    "India": "the flag of India: orange, white and green stripes across with a blue wheel in the middle",
    "Australia": "the flag of Australia: the Union Jack in the top corner and white stars on dark blue",
    "South Africa": "the flag of South Africa: a sideways green Y with red, blue, black and yellow",
    "Turkey": "the flag of Turkey: a white crescent moon and star on red",
}
LANDMARKS = {
    "Eiffel Tower": "the Eiffel Tower in Paris", "Big Ben": "Big Ben, the clock tower in London",
    "Statue of Liberty": "the Statue of Liberty", "Great Wall of China": "the Great Wall of China",
    "Pyramids of Giza": "the pyramids in Egypt", "Taj Mahal": "the Taj Mahal", "Colosseum": "the Colosseum in Rome",
    "Stonehenge": "Stonehenge", "Sydney Opera House": "the Sydney Opera House",
    "Leaning Tower of Pisa": "the Leaning Tower of Pisa", "Tower Bridge": "Tower Bridge in London",
    "Golden Gate Bridge": "the Golden Gate Bridge", "Mount Rushmore": "Mount Rushmore", "Uluru": "Uluru, the big red rock in Australia",
    "Mount Fuji": "Mount Fuji", "London Eye": "the London Eye big wheel", "Niagara Falls": "Niagara Falls",
    "Arc de Triomphe": "the Arc de Triomphe in Paris", "Saint Basil's Cathedral": "Saint Basil's Cathedral in Moscow",
    "Easter Island": "the Easter Island stone heads", "Parthenon": "the Parthenon in Athens",
    "Empire State Building": "the Empire State Building", "White House": "the White House in Washington",
    "Edinburgh Castle": "Edinburgh Castle on its rock",
}
INSTRUMENTS = {  # from the name alone the image model drew harmonicas as recorders and trombones as saxophones
    "Piano": "a grand piano with black and white keys", "Guitar": "a guitar", "Violin": "a violin", "Cello": "a cello",
    "Drum": "a toy drum with a pair of drumsticks", "Banjo": "a banjo", "Harp": "a harp", "Accordion": "an accordion",
    "Electric Guitar": "an electric guitar", "Saxophone": "a saxophone", "Trumpet": "a trumpet", "Maracas": "a pair of maracas",
    "Triangle": "a musical triangle with its beater",
    "Recorder": "a school recorder, the plain plastic whistle-like pipe with finger holes that children learn on",
    "Flute": "a silver concert flute lying sideways, a slim straight metal pipe with round keys",
    "Clarinet": "a clarinet, a straight black pipe with silver keys, not curved at all",
    "Trombone": "a trombone, a long thin brass loop of tube with a slide and a wide round bell, no buttons",
    "French Horn": "a French horn, a circle of coiled brass tube with a very wide round bell",
    "Tuba": "a tuba, a huge fat brass horn with its wide mouth at the top",
    "Tambourine": "a tambourine, a flat hoop with little metal discs set in the rim, no sticks",
    "Cymbals": "two crash cymbals, a pair of flat golden brass discs with hand straps, no drums",
    "Xylophone": "a toy xylophone, coloured bars side by side getting shorter, with two mallets",
    "Harmonica": "a harmonica, a small flat metal box with a line of square air holes along one edge",
    "Bagpipes": "Scottish bagpipes, a puffed-up tartan cloth bag with three long pipes standing up from it",
}
# game: (its items, how to ask for one)
GAMES = {
    "pokemon": (POKEMON, "{style} of {name}, the Pokémon: a {look}."),
    "fruitveg": (FRUITVEG, "{style} of {look}."),
    "animals": (ANIMALS, "{style} of {look}."),
    "mythical": (MYTHICAL, "{style} of {look}."),
    "flags": (FLAGS, "{style} of {look}, a flag on its own filling the paper."),
    "landmarks": (LANDMARKS, "{style} of {look}."),
    "instruments": (INSTRUMENTS, "{style} of {look}, a musical instrument on its own."),
}


async def main(games: list[str]) -> None:
    async with Client("http://127.0.0.1:8791/mcp") as client:
        for game in games:
            looks, ask = GAMES[game]
            out = Path(__file__).parent / "testset" / game
            out.mkdir(parents=True, exist_ok=True)
            for name, look in looks.items():
                for k, style in enumerate(STYLES):
                    prompt = (ask.format(style=style, name=name, look=look) +
                              " Plain white paper background, thick uneven lines, simple flat colours, no text.")
                    result = await client.call_tool("generate_image", {"prompt": prompt, "quality": "draft", "width": 512, "height": 512})
                    path = (result.structured_content or {}).get("path")
                    if not path:
                        raise SystemExit(f"{game} {name} {k}: {result.content}")
                    shutil.copy(path, out / f"{name}_{k}.png")
                    print(game, name, k, flush=True)


asyncio.run(main(sys.argv[1:] or ["pokemon"]))
