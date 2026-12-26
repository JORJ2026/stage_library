# Acceptable Losses Beta: how it was remade

Produced by Jack Orville Rose Jr

Version 0.9. The first Acceptable Losses is untouched in `JORJ1989F05/games/acceptable-losses/`.

## What was kept exactly

The game code for data, terrain, simulation, enemy AI, events, campaign, other worlds, selection and saving is the original text, line for line. The only differences in those parts are colours for Mars. Checked by script against the original, and by running both games side by side on the same dice: 35 of 37 battles matched exactly over a minute, and the other two (missions 3 and 7) also differ between two runs of the original.

| What | Original | Beta |
| --- | --- | --- |
| Maps | 24 | 24 |
| Missions | 10 | 10 |
| Worlds beyond Earth | 6 | 6 |
| Bodies / engines / weapons | 8 / 10 / 19 | 8 / 10 / 19 |
| Buildings | 34 | 34 |
| Research | 64 | 64 |

## Maps

Light and fog are the original settings with a lower exposure (0.80). The sun colours the mist, clouds throw moving shadows, and every lamp leaves a pool on the ground.

| # | Map | Look | Sun | Fog starts, ends | Landmark (out of reach) | Rank |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Gravel Flats (`flats`) | desert | #ffd9a6 at 4.3 | 150, 430 | Water tower | strong |
| 2 | The Bog Standard (`bog`) | swamp | #f2ffc8 at 3.2 | 80, 330 | Drowned pumping house | good |
| 3 | Passive-Aggressive Canyon (`canyon`) | red | #ffc890 at 4.4 | 150, 430 | Crashed airliner | good |
| 4 | Cold Call Pass (`frost`) | snow | #ffe9d0 at 3.7 | 120, 400 | Listening-station domes | strong |
| 5 | Greater Nowhere (`city`) | city | #f4eee2 at 2.9 | 110, 380 | Ruined block on the map edge | strong |
| 6 | The Big Dent (`crater`) | dusk | #ffb07c at 4.1 | 130, 400 | The thing that landed, half buried | good |
| 7 | Slag Works (`slag`) | lava | #ffc4a4 at 2.9 | 90, 330 | Blast tower over the EAT HERE canteen | strong |
| 8 | Archipelago Of Regret (`isles`) | coast | #fff0d0 at 4.6 | 150, 430 | Striped lighthouse | strong |
| 9 | Night Shift (`night`) | night | #a8c4ff at 1.9 | 90, 320 | Fairground wheel | good |
| 10 | Synergy Plaza (`plaza`) | plaza | #ffc0d8 at 2.7 | 110, 360 | Head office tower, lights on | weak, redone: polished marble slabs with dark inlay, broken where the war has been |
| 11 | Sea Of Mediocrity (`moon1`) | moon | #fff8ee at 5.2 | 900, 1200 | Billboard on legs | weak, redone: craters at three sizes, dark seas and bright rays |
| 12 | Tranquillity, Briefly (`moon2`) | moon | #fff8ee at 5.2 | 900, 1200 | Old lander and flag | strong |
| 13 | The Far Side (`moon3`) | moon | #fff8ee at 5.2 | 900, 1200 | Probe hung over a pit | good |
| 14 | Utopia, Allegedly (`mars1`) | mars | #ffe2c4 at 4.3 | 140, 420 | Half-built resort dome | weak, redone: wind-rippled sand in place of loud orange clay |
| 15 | The Big Ditch (`mars2`) | mars | #ffe2c4 at 4.3 | 140, 420 | Unfinished bridge pier | strong |
| 16 | Polar Opposites (`mars3`) | marsice | #ffeadc at 4 | 130, 400 | Launch frame | good |
| 17 | Thin Ice (`europa1`) | europa | #fff4e4 at 4 | 500, 900 | Icebound ship | good |
| 18 | The Red Lines (`europa2`) | europa | #fff4e4 at 4 | 500, 900 | Ribs of something large | good |
| 19 | Tiger Stripes (`enceladus1`) | enceladus | #fffaf4 at 4.1 | 500, 900 | Giant bottle | good |
| 20 | Fresh Powder (`enceladus2`) | enceladus | #fffaf4 at 4.1 | 500, 900 | Ski-lift | good |
| 21 | Lake Petrol (`titan1`) | titan | #ffb765 at 2.9 | 42, 190 | Sunken stack | good |
| 22 | The Orange Murk (`titan2`) | titan | #ffb765 at 2.9 | 42, 190 | Oil platform | good |
| 23 | Poles Apart (`ganymede1`) | ganymede | #fff2de at 4.6 | 500, 900 | Twin magnets | good |
| 24 | Attraction (`ganymede2`) | ganymede | #fff2de at 4.6 | 500, 900 | Tall marker | good |

## Missions

| Mission | Map | Goal | Extra medals |
| --- | --- | --- | --- |
| Orientation Day | `flats` | Build a base. DOLORES will hold your hand, with tongs. Destroy Gary's headquarters and factory. | Lose fewer than 8 things ; within 15 minutes |
| Hostile Onboarding | `bog` | Keep headquarters standing for 9 minutes. | Lose no building except walls; Destroy 45 attackers |
| Delivery Not Included | `canyon` | Get at least 3 of the 5 crate trucks to the far side. | Deliver all 5 ; within 6 minutes |
| Cold Calling | `frost` | Hold signal masts until the transfer reaches 100%. More masts, faster transfer. | Hold all three at once ; within 18 minutes |
| Office Politics | `city` | Drive a unit to all 5 filing cabinets. | Also flatten Linda's headquarters ; within 20 minutes |
| The Big Dent | `crater` | Destroy the enemy uplink before the countdown ends. | Destroy every enemy factory too ; within 15 minutes |
| A Heated Discussion | `slag` | Destroy all 4 refineries with the squad you are given. | Finish with 8 or more vehicles ; within 8 minutes |
| Team-Building Exercise | `isles` | Destroy every enemy headquarters and factory. | Have 9 derricks running at the end ; within 20 minutes |
| Night Shift | `night` | Survive the night. Destroy The Quarterly Review. | Keep your headquarters above half health; Lose fewer than 40 things |
| Exit Interview | `plaza` | Destroy every enemy headquarters and factory. Then stop Gary leaving. | Lose fewer than 60 things ; within 25 minutes |

## Look

- Ground, cliffs, concrete, painted steel and rust are photographed surfaces, toned to each map's own palette.
- Four scanned boulders replace the round ones. They stand exactly where the old ones stood.
- Water has depth, a foam edge and a shoreline. Oil has a moving sheen. Smoke is lit by its fire.
- Moon and Ganymede craters, and Plaza's slabs, are drawn on the ground: nothing to bump into.
- Everything new that stands up is on ground that no vehicle can reach.

## Menus

Style: a painted-steel console with manila paperwork, in the manner of 1990s PC strategy games. It suits a war run by a committee, and it works with mouse, touch and controller.

Graphics question before anything large downloads: Quick (4 MB, measured), Medium, High and 4K Ultra (17 MB), and Auto. Only Auto changes level by itself. "Don't ask again" can be undone in the pause menu.

## Settings

- **Graphics (24)**: Graphics level, Picture detail, Frame rate limit, Lower detail when slow, Show the frame rate, Shadow detail, Smooth edges, Ground at an angle, Grass, Small stones, Smoke and sparks, Weather, Cloud shadows, Wind in the grass, Brightness, Dark places, Contrast, Colour strength, Warmth, Glow, Sharpen edges, Dark corners, Film grain, Picture shape.
- **Sound (24)**: Everything, Mute everything, Effects, music and voices, Background sound, Effects, Music, DOLORES speaks, Menu sounds, Bass, Low middle, Middle, Treble, Sparkle, Tube warmth, Reverb, Echo, Listening on, Stereo width, Balance, Mono, Night mode, Loud sound guard, Mute when I leave the tab, Play when an iPhone is on silent.
- **Controls (8)**: Stick dead zone, Stick speed, Flip right stick up and down, Swap A with B, and X with Y, Rumble, Bottom menu folded, Ask about graphics at start, Shared pause button.
- **Comfort (6)**: High visibility, Colour vision, Message size, Flashes, Screen shake, Less motion.

Each one was changed, read back, kept through a reload and put back by script. Saves use names starting `alb.`, so they never touch the first game's (`al.`). A save code moves everything to another device.

## Controller

A selects, B goes back, X orders, Y attack-moves, LB whole army, RB next idle truck, sticks move, turn and zoom, D-pad opens Build, Units, Research and the dock, View opens the design bureau, Menu pauses. The graphics question works with a controller too.

## Sound

- Kept: every effect, every spoken line, the lift music and the full soundtrack (about 80 tracks: calm, battle and last stand for each map, plus characters and menus).
- New: a quiet background bed for each of the 17 climates, with occasional creaks, plops, gulls, crickets and groans, and its own volume.
- The soundtrack still streams from `JORJ1989F05` (branch `game-data`), as in the first game. It is too large to copy into this folder.

## How it is built

The tools that make this folder from the first game are in `source/acceptable-losses-beta/` at the top of this repository.

## Faults in the first game

- Escape never reached the game, because the shared menu took it. The manual says it cancels. In the Beta it does. This is the one deliberate change to a control.
- The level called Potato is called Quick here, to match the question at the start.
