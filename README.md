# J@ck's Projects: the finished library

Every game and app, in three views:

- **Arcade**: a 3D hall with a machine for every game and a desk for every app. Walk up and play. The site opens here.
- **Steam**: banners, screenshots and a list down the side.
- **Shelf**: every one as a box on a shelf.

Each game and app has five tags, such as RPG, RTS, Rally Racing, Wrestling, 3D, 2D or Pixel Art. Click a tag to see everything else that has it. In the arcade, a glowing marker floats over each matching machine.

## Turn the site on

1. Open **Settings**, then **Pages** in this repository.
2. Under **Branch**, choose **main** and **/ (root)**, then **Save**.
3. After a few minutes it is at https://jorj1989f.github.io/JORJ1989F10/

## Where the games are

The games are in nine repos, [JORJ1989F01](https://github.com/JORJ1989F/JORJ1989F01) to [JORJ1989F09](https://github.com/JORJ1989F/JORJ1989F09), because together they are about 7 GB and each repo should stay under 1 GB. This site opens them from there, so all nine need their Pages switched on too. `games.json` says which repo each game is in. Lodgepole has its own, [JORJ1989F11](https://github.com/JORJ1989F/JORJ1989F11).

This site works by itself. It has its own copy of the library, the instruction books and the DOS prompt (`dos/`). When [JORJ1989F](https://github.com/JORJ1989F/JORJ1989F), the front door, is up as well, its list is read first, so games added there show up here by themselves. Saves, favorites and play time are shared between them.

`python3 make.py ../JORJ1989F` refreshes the library, the DOS prompt and the list from a copy of that repository.

## Downloads and the old sites

- `downloads/` is a page with the Windows programs, phone projects and books. The files are on the `downloads` branches of JORJ1989F14 and JORJ1989F15.
- The old site jackrose2029/bk is kept whole on the `old-bk` branch of JORJ1989F16. Its leftover data, and the old pages of JackRoseJr/start, are on the `old-bk-data` branch of JORJ1989F17.

## Speed

Every game in JORJ1989F01 to JORJ1989F09, and JORJ1989F11 to JORJ1989F13, was patched to load faster. What was done to each one, with times before and after, is in the `SPEED.md` file of its repo.

- `library/warm.js` starts a game's downloads when you point at its Play button.
- `speed/repatch.mjs` puts the patches back after a game has been built again: `node speed/repatch.mjs ../JORJ1989F07/games/first-loaf`

## Characters that stand out

`games/shared/pop.js` in each games repo gives whatever moves more light, more color and a thin dark edge, and sets the scenery back a little. A new game gets it with `<script src="../shared/pop.js"></script>` as the first script in its page. The top of the file lists the settings.

## Originals and remasters

A game whose line in `library/games.json` has `"remadeAs": "the-new-id"` is put away in every view, because its remastered version is there. "Show originals" brings them back.

Produced by Jack Orville Rose Jr
