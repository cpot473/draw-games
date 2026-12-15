"""Makes the test drawings for tools/accuracy.mjs, browser.mjs and centre.mjs on the Mac Studio's image model.

    cd tools && uv run --no-project --with mcp python testset.py

Writes tools/testset/pokemon/<Name>_<k>.png: 24 Pokémon in 4 child-like styles (k = 0..3). The images are
not committed (they show Nintendo's characters), and the image model does not repeat itself exactly, so the
measured numbers move by a few drawings from one set to the next.
"""
import asyncio
import shutil
from pathlib import Path

from mcp import Client

OUT = Path(__file__).parent / "testset" / "pokemon"
STYLES = [
    "a simple wobbly crayon drawing by a six-year-old child",
    "a rough felt-tip marker doodle by a young child",
    "a very crude messy scribble drawn with a finger on a tablet by a four-year-old",
    "a crude lopsided drawing in a kids drawing app, flat colours and thick round brush lines, by a five-year-old",
]
LOOKS = {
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


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    async with Client("http://127.0.0.1:8791/mcp") as client:
        for name, look in LOOKS.items():
            for k, style in enumerate(STYLES):
                prompt = (f"{style} of {name}, the Pokémon: a {look}. "
                          "Plain white paper background, thick uneven lines, simple flat colours, no text.")
                result = await client.call_tool("generate_image", {"prompt": prompt, "quality": "draft", "width": 512, "height": 512})
                path = (result.structured_content or {}).get("path")
                if not path:
                    raise SystemExit(f"{name} {k}: {result.content}")
                shutil.copy(path, OUT / f"{name}_{k}.png")
                print(name, k, flush=True)


asyncio.run(main())
