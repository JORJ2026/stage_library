# Plush Valley Beta 0.9

Produced by Jack Orville Rose Jr. Built from Plush Valley 4K (JORJ1989F07). The original (JORJ1989F04) and the 4K version are unchanged.

## Places

1 title, 2 farm, 3 Stitchwick village, 4 Wooly Wilds, 5 farmhouse, 6 greenhouse, 7 town hall, 8 bakery, 9 general store, 10 smithy, 11 workshop, 12 noodle shop, 13 library, 14 ranch, 15 coop, 16 barn, 17 to 26 Thimble Cave floors 1 to 10. **26 places**, plus 12 festival games (13 arenas with ice fishing) and 5 story chapters.

## Look

A real felt, thread and wood toy valley on a bright morning. Clear greens, warm stone, tiled roofs that keep their color, soft air in the distance. The tilted view of the original stays; Low and From above are choices.

The main cause of the grey, frosted picture in the 4K version was the shared `pop.js`: it darkened scenery 24%, took out 30% of its color and drew actor edges on trees and roofs. The Beta tunes it in its own page (`data-pop`) and marks scenery and actors by hand. The shared file is unchanged.

## Light plan (`gfx/look.js`)

| Place | Light |
| --- | --- |
| Farm | sun from the left, clear fill, green light thrown up from the grass, light haze, drifting clouds |
| Village | sun from the other side, warm stone bounce, bunting, lit bulbs at night |
| Wooly Wilds | low side sun, cool green shade, thick air with shafts of light |
| Title and festivals | softer versions of the farm and village plans |
| Seasons | each tints the light coming up from the ground: petals, straw, copper leaves, snow |
| 13 rooms | an entry each for window, lamp and fill |
| Cave | five depths, each with its own color |

## What stands out

The Sleeping Giant on Pillow Peak, a patchwork balloon, a giant ball of yarn in the wilds, patchwork fields past the hedge, village bunting and bulbs.

## Menus

Sewn cloth cards over the live valley, because the whole world is made of cloth. The graphics chooser is five cross-stitch samples of the same turnip, each stitched finer.

## Controls

| Action | Keys | Controller |
| --- | --- | --- |
| Walk | WASD or arrows | left stick or D-pad |
| Use a tool | Space or Z | A |
| Talk, pick up | E or Enter | A |
| Back, pause | Esc | B, Menu |
| Camera / closer | B / V | |
| Mute | M | |

Every action can be changed in Settings, Controls, which also has a live test page. Touch has its own stick and buttons, and tap to walk.

## Saves

`plushvalleybeta_v1` in the browser. The first start copies farms from the 4K version, or else the original. Those saves are only read. Settings, Saves has an export file and a save code.

## Settings

Where four values are shown they are for Quick / Medium / High / 4K Ultra.

### Picture (29)

| Setting | Choices | Starts at | Proof |
| --- | --- | --- | --- |
| Resolution | Match my screen, 1280 x 720, 1920 x 1080, 2560 x 1440, 3840 x 2160 | Match my screen | kept after reload; renderer value or screen read back and changed |
| Automatic resolution | Off, On | On | kept after reload; the renderer value was not read back |
| Frame rate limit | None, 30, 60, 120 | None | kept after reload; the renderer value was not read back |
| Show frame rate | Off, On | Off | kept after reload; renderer value or screen read back and changed |
| Smooth edges | Off, 2x, 4x, 8x | Off / 2x / 4x / 4x | kept after reload; renderer value or screen read back and changed |
| Surface detail | By level, Light, Full | By level | kept after reload; the renderer value was not read back |
| Sharp ground at a distance | Off, 2x, 4x, 8x, 16x | 2x / 4x / 8x / 16x | kept after reload; renderer value or screen read back and changed |
| Fur thickness | Short nap, Soft, Plush, Extra plush | Short nap / Soft / Plush / Extra plush | kept after reload; the renderer value was not read back |
| View distance | 60% to 140%, step 20 | 80% / 100% / 100% / 140% | kept after reload; renderer value or screen read back and changed |
| Grass | 0% to 150%, step 25 | 75% / 100% / 100% / 125% | kept after reload; renderer value or screen read back and changed |
| Flowers and fallen leaves | 0% to 150%, step 25 | 75% / 100% / 100% / 125% | kept after reload; renderer value or screen read back and changed |
| Shadows | Off, Low, Medium, High | Low / Medium / High / High | kept after reload; renderer value or screen read back and changed |
| Soft shadows | Off, On | Off / Off / On / On | kept after reload; the renderer value was not read back |
| Corner shading | 0% to 150%, step 25 | 0% / 100% / 100% / 100% | kept after reload; renderer value or screen read back and changed |
| Water reflections | Sky only, Near things, Banks and trees, Everything | Sky only / Near things / Banks and trees / Everything | kept after reload; renderer value or screen read back and changed |
| Bloom | 0% to 200%, step 25 | 100% | kept after reload; renderer value or screen read back and changed |
| Sun rays and mist | 0% to 150%, step 25 | 0% / 100% / 100% / 100% | kept after reload; renderer value or screen read back and changed |
| Lamp glow | 0% to 150%, step 25 | 0% / 100% / 100% / 100% | kept after reload; renderer value or screen read back and changed |
| Cloud shadows | 0% to 150%, step 25 | 100% | kept after reload; renderer value or screen read back and changed |
| Sparkles and dust | 25% to 150%, step 25 | 50% / 100% / 100% / 125% | kept after reload; the renderer value was not read back |
| Rain, snow and petals | 25% to 150%, step 25 | 50% / 100% / 100% / 125% | kept after reload; renderer value or screen read back and changed |
| Distance blur | 0% to 150%, step 25 | 75% | kept after reload; renderer value or screen read back and changed |
| Brightness | 70% to 140%, step 5 | 100% | kept after reload; renderer value or screen read back and changed |
| Contrast | 80% to 125%, step 5 | 100% | kept after reload; renderer value or screen read back and changed |
| Color strength | 0% to 150%, step 10 | 100% | kept after reload; renderer value or screen read back and changed |
| Sharpness | 0% to 200%, step 25 | 100% | kept after reload; renderer value or screen read back and changed |
| Film grain | 0% to 200%, step 25 | 50% | kept after reload; renderer value or screen read back and changed |
| Darker corners | 0% to 200%, step 25 | 100% | kept after reload; renderer value or screen read back and changed |
| Camera | Tilted, Low, From above | Tilted | kept after reload; renderer value or screen read back and changed |

### Sound (24)

| Setting | Choices | Starts at | Proof |
| --- | --- | --- | --- |
| Everything | 0% to 100%, step 5 | 90% | kept after reload; sound desk value read back and changed |
| Music | 0% to 100%, step 5 | 60% | kept after reload; sound desk value read back and changed |
| Effects | 0% to 100%, step 5 | 80% | kept after reload; sound desk value read back and changed |
| Background | 0% to 100%, step 5 | 60% | kept after reload; sound desk value read back and changed |
| Voices | 0% to 100%, step 5 | 70% | kept after reload; sound desk value read back and changed |
| Menu sounds | 0% to 100%, step 5 | 70% | kept after reload; sound desk value read back and changed |
| Footsteps | 0% to 100%, step 5 | 80% | kept after reload; sound desk value read back and changed |
| Warnings | 20% to 100%, step 5 | 100% | kept after reload; sound desk value read back and changed |
| Mute everything | Off, On | Off | kept after reload; sound desk value read back and changed |
| Quiet when I look away | Off, On | On | kept after reload; not measured |
| Music changes with the day | Off, On | On | kept after reload; sound desk value read back and changed |
| Music in menus | Stops, Softer, Same | Softer | kept after reload; sound desk value read back and changed |
| Music dips for big moments | Off, On | On | kept after reload; sound desk value read back and changed |
| Speakers | Stereo, Mono | Stereo | kept after reload; sound desk value read back and changed |
| Left and right balance | -100 to 100, step 10 | 0 | kept after reload; sound desk value read back and changed |
| Stereo width | 0% to 100%, step 10 | 80% | kept after reload; sound desk value read back and changed |
| Night mode | Off, On | Off | kept after reload; sound desk value read back and changed |
| Bass | -12 to 12, step 2 | 0 | kept after reload; sound desk value read back and changed |
| Treble | -12 to 12, step 2 | 0 | kept after reload; sound desk value read back and changed |
| Echo underground | Off, On | On | kept after reload; sound desk value read back and changed |
| Crier subtitles | Off, On | On | kept after reload; not measured |
| Sound captions | Off, On | Off | kept after reload; not measured |
| Picture for important sounds | Off, On | Off | kept after reload; not measured |
| Low Fluff alarm | Off, On | On | kept after reload; not measured |

### Controls (14)

| Setting | Choices | Starts at | Proof |
| --- | --- | --- | --- |
| Button pictures | Find out by itself, A B X Y, Shapes, B A Y X | Find out by itself | kept after reload |
| Stick dead zone | 5% to 45%, step 5 | 20% | kept after reload |
| Stick response | Quick, Even, Gentle | Even | kept after reload |
| Walk with | Left stick, Right stick | Left stick | kept after reload |
| Up and down | Normal, Swapped | Normal | kept after reload |
| Rumble | 0% to 100%, step 25 | 75% | kept after reload |
| Button size | 70% to 150%, step 10 | 100% | kept after reload |
| Button strength | 30% to 100%, step 10 | 80% | kept after reload |
| Sides | Stick on the left, Stick on the right | Stick on the left | kept after reload |
| Button height | 0% to 40%, step 5 | 0% | kept after reload |
| Tap to walk | Off, On | Off | kept after reload |
| Phone taps | Off, On | On | kept after reload |
| Keep using a tool while held | Off, On | On | kept after reload |
| Run | While held, Press once | While held | kept after reload |

### Comfort (11)

| Setting | Choices | Starts at | Proof |
| --- | --- | --- | --- |
| Ask for graphics at each start | Off, On | On | kept after reload |
| Text size | 80% to 140%, step 10 | 100% | kept after reload |
| Size of clock, purse and hotbar | 70% to 130%, step 10 | 100% | kept after reload |
| Hide the edges of the screen | Off, On | Off | kept after reload |
| Color vision | Usual, Red-green (deutan), Red-green (protan), Blue-yellow (tritan) | Usual | kept after reload |
| Letters on colors | Off, On | Off | kept after reload |
| High visibility | Off, On | Off | kept after reload |
| Screen shake | 0% to 100%, step 25 | 100% | kept after reload |
| Flashes | 0% to 100%, step 25 | 60% | kept after reload |
| Less movement | Off, On | Off | kept after reload |
| Less silliness | Off, On | Off | kept after reload |
