# Hangmango

A 3D hangman game for the browser. Plain HTML, CSS and JavaScript, with no libraries and nothing to install.

## Run it

1. Unzip the folder. Keep all the files together.
2. Double-click `index.html`. It opens in your default browser.

Use a current version of Chrome, Edge, Firefox or Safari with WebGL2.

If you would rather use a local server, run this inside the folder and open http://localhost:8000

    python3 -m http.server 8000

On Windows the command may be `python` or `py` instead of `python3`.

## Put it online with GitHub Pages

1. Create a public repository and upload everything in this folder. `index.html` must be at the top level.
2. Open Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`, and save.
3. After a minute or two the game is at `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`

## Files

| File | What it does |
|---|---|
| `index.html` | Page skeleton that loads the other files |
| `style.css` | Layout, colours, buttons and screens |
| `words.js` | Word packs, clues and the difficulty formula |
| `scene.js` | WebGL2 renderer, 3D models and animation |
| `audio.js` | Music and sound effects, generated with Web Audio |
| `game.js` | Rules, levels, events, rewards, saving and menus |
| `original/` | The C++ version this game started from |

## From the C++ version

| C++ | JavaScript, in `game.js` unless noted |
|---|---|
| `getWord()` and the .txt files | `begin()` picks a word from `words.js` |
| Guess loop in `singlePlayer()` | `guess()` |
| `draw(lives)` | `Stage.setStrands()` in `scene.js` |
| `twoPlayer()` | Duel mode |
| `leaderboard.txt` | `save()`, which uses the browser's localStorage |

## Add words

Add a line to a pack in `words.js`, in the form `word|clue`. Use lowercase letters and spaces only.

## Notes

- Progress is saved in the browser you play in. Clearing site data erases it.
- The two fonts load from Google Fonts. Offline, the game uses a system font.
- The shared "Everyone" scoreboard appears only on the hosted Claude page. All other features work anywhere.
