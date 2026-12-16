# Ideas

Games and features not built yet. A game is a folder in `games/` (README.md, "To add a franchise").

## Games

- **Paw Patrol.** The pups, Ryder and the people of Adventure Bay; guess-games has 63 to start from (`games/pawpatrol/data.js`).
  The pups differ mostly by colour and uniform (Chase blue police, Marshall red fire, Skye pink, Rubble yellow builder…),
  so each needs a look, as Bluey has.
- **Minecraft mobs.** guess-games has 77 (`games/minecraftmobs/data.js`). Mobs are blocky and boldly coloured (a green
  Creeper, a black Enderman), which may suit CLIP well; a look should say "blocky" and the colours.
- From issue #1: Pokémon Gen 2, Marvel, Mr. Men.
- **Dinosaurs**: T. rex, Triceratops, Stegosaurus, Diplodocus, Pterodactyl… about 40.
- **Vehicles**: car, bus, fire engine, tractor, digger, rocket, submarine, hot-air balloon… about 50.
- **Weather and sky**: sun, cloud, rainbow, snowflake, lightning, moon, stars. Small and easy, for the youngest.
- **Shapes**: circle, square, triangle, star, heart, diamond, crescent. Also for the youngest.
- **Food and treats**: pizza, cake, ice cream, burger, sandwich, cupcake…
- **Landmarks**: Eiffel Tower, Big Ben, the pyramids, Statue of Liberty, Tower Bridge, Leaning Tower of Pisa…
- **Musical instruments** and **sport** (ball games and their kit).

Like Bluey and Peppa Pig, Paw Patrol, Minecraft, Marvel and Mr. Men get names and looks only: no artwork, and no
generated test drawings, since those would copy the characters. The other ideas are generic and can have test
drawings (`tools/testset.py`).

## Features

- **Measure real drawings.** A parent-only button that saves the drawings and their names, for `tools/accuracy.mjs`. It is
  the only way to measure Bluey, Peppa Pig and the other franchises, and to answer issue #1's question of whether a
  bigger model is worth it. Then tune their `memory`: they use the cautious default because nothing measures them.
- **Challenge mode** (issue #1): the game names something, the child draws it, a ⭐ if it is guessed first time.
- **Guessing while drawing** (issue #1).
- **Show the top three at once**, as buttons, instead of asking one at a time.
- **Ideas the child knows**: 💡 Idea picks from the better-known items first (Flags already has a `fame`).
- **An "everything" game** that guesses across every list.
- **Colour help for flags and fruit**: CLIP sees colours better than layout; a score from the drawing's main colours
  might separate France from Russia, or an orange from a peach. Measure it first.
