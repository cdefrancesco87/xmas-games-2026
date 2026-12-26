# Natale Arcade / Xmas Arcade

Three free Christmas games in pixel art, playable in the browser on desktop and phone.
No runtime dependencies, no build step, no server, no accounts, no tracking.

**Play:** [Italian](https://cdefrancesco87.github.io/xmas-games-2026/) · [English](https://cdefrancesco87.github.io/xmas-games-2026/en/)

| Game | In short | How it ends | Direct link |
| --- | --- | --- | --- |
| **Night of the Krampus** (La Notte dei Krampus) | Wave shooter with five bosses | Beat King Krampus on wave 15 | `?game=krampus` |
| **Gift Chase** (Caccia ai Regali) | Three-lane sleigh run | Cross the finish line of stage 5 | `?game=runner` |
| **The Gift Factory** (La Fabbrica dei Regali) | Falling-block puzzle made of gift boxes | Complete 12 toys, 60 rows | `?game=factory` |

![Preview](images/preview.png)

- [Controls](#controls)
- [Run it locally](#run-it-locally)
- [Game design](#game-design)
- [Architecture](#architecture)
- [How to](#how-to)
- [Known limits](#known-limits)
- [Credits](#credits)

## Controls

| Key | Action |
| --- | --- |
| Arrows or WASD | Move, jump, duck, rotate |
| Space or Enter | Throw, drop, confirm |
| B | Bomb (Krampus) |
| P | Pause |
| M | Music on or off, remembered |
| H | Rules, from a game's home screen |
| C | Share the challenge, at the end of a game |
| L | Language, from the menu |
| Esc | Back to the menu |

On a phone every game has gestures (drag, swipe, tap) and on-screen buttons.

## Run it locally

Double-click `index.html`. That is all: no server, no install.

Automatic updates are active only on the public site. Sharing from a local copy still produces links to the public site.

## Game design

### Shared principles

- **Every game has an ending.** Endless games only ever end in defeat. Here each one closes on a Christmas goal:
  Christmas saved, all gifts recovered, all toys ready.
- **Hard, but reachable.** Difficulty was tuned with simulated players of different skill, not by feel alone
  (see [Balancing](#balancing)).
- **Rules before the first game.** Animated slides open the first time each game is played and can be skipped.
  They use the real graphics and rules, so they cannot drift away from the game.
- **No surprise restarts.** Between waves and stages the game shows a summary and waits for the player to confirm.
  Losing the window or locking the phone never lets a game run on its own.
- **Score comes from skill.** Points reward accuracy, streaks and risk, not waiting or repeating safe moves.

### Night of the Krampus

Santa's sleigh defends the village from below, throwing gifts at the advancing Krampus.

- **Rhythm:** two waves, then a boss, five times. 15 waves in total.
- **Lives:** 3 at the start, 5 at most. Shooting the reindeer or beating a boss gives one back.
- **Snow walls** wear out and are rebuilt only after a boss, so protecting them matters.
- **Difficulty:** each wave marches and fires faster. From wave 5 enemies aim where the sleigh is going, not where it is.

| Wave | Boss | Hits | Signature attack |
| --- | --- | --- | --- |
| 3 | Krampus Kid (Krampino) | 16 | Aimed fireballs, sometimes three at once |
| 6 | Basket Krampus (Krampus della Gerla) | 24 | Throws small Krampus from its basket |
| 9 | Chained Krampus (Krampus Catenaro) | 32 | Fans of fire and quick bursts |
| 12 | Yule Cat (Gatto di Yule) | 40 | Dashes across the screen and claws |
| 15 | King Krampus (Re Krampus) | 52 | Wide fans, fire rain and bursts |

| Bonus | Effect |
| --- | --- |
| Red gift | Throws are worth 3 hits for 10 seconds |
| Cookie | Bubble shield for 8 seconds |
| Bomb | Charged by 30 hits; clears an area and takes 12 hits off a boss |

| Scoring | Points |
| --- | --- |
| Krampus | 30 × multiplier |
| Fireball put out | 5 × multiplier |
| Reindeer | 150 × multiplier |
| Boss | 500 × multiplier, plus 100 per heart left |
| End of wave | 50 × wave number, plus 2 per remaining wall block |

The multiplier grows with consecutive hits: ×2 at 5, ×3 at 10, ×4 at 20, ×5 at 30, ×6 at 50.
A lost life resets it, and so does a throw that hits nothing or lands on a snow wall.

**Why:** all Krampus are worth the same, so the multiplier makes the difference and accuracy beats spraying.
The heart bonus rewards arriving healthy at a boss.

### Gift Chase

The sleigh runs on three lanes: change lane, jump low obstacles, duck under beams.

- **Five stages**, about five minutes: Village, Frozen Forest, Sunset Lake, Crystal Cave, Krampus Lair.
  Each is longer, faster and denser than the one before, and speeds up by 15% along the way.
- **Gift trails show the way.** They run on a free lane, under a beam, over an obstacle, or shift between lanes.
  Each trail starts at most one lane from where the last one ended, so every gift can be reached.
- **Three blocked lanes** appear only from stage 2, and one of them can always be jumped or ducked.
- **Readable jumps:** arrows mark the move to make, and gifts float above the obstacle instead of hiding it.
- **Bonuses** come every 14 seconds in shuffled rounds, so each type appears once before any repeats.

| Bonus | Effect |
| --- | --- |
| Cookie | Shield for 5 seconds |
| Red gift | Double points on gifts for 10 seconds |
| Magnet | Pulls gifts from every lane for 8 seconds |
| Heart | One more life, up to 5; becomes a cookie when lives are full |

| Scoring | Points |
| --- | --- |
| Gift / gold gift | 10 / 25 |
| Streak without missing a gift | 50 at 10, 150 at 25, 400 at 50, 1000 at 100 and every 50 after that |
| Stage completed | 200 |
| Finish line | 500, plus 200 per life left |

**Why:** the streak prizes make following the trail worthwhile, and the trail leads towards the riskier line.

### The Gift Factory

Pieces made of wrapped gifts fall into a crate. Every 5 rows complete a toy and raise the level.

- **Goal:** 12 levels, 12 toys, 60 rows.
- **Speed:** from 0.8 seconds per row at level 1 to 0.27 at level 12.
- **Fair pieces:** all seven shapes come out in shuffled rounds, so there are no long droughts.
- **The crate rises.** From level 3 a row of grey gifts enters from below every 14 pieces, then every 12, then every 10.
  The hole stays in the same column for five rows, so they can be cleared together.
  It never rises when 7 or more rows are occupied, and it waits if the last piece cleared a row.
- **The scene follows the game:** toys enter the machine on the right and leave as gifts on the left, at the pace of the
  level. The elves cheer when the player wins and cry when the crate is full.

| Rows cleared together | Points, multiplied by the level |
| --- | --- |
| 1 | 100 |
| 2 | 300 |
| 3 | 500 |
| 4 | 800 |

**Why:** dropping a piece gives no points, otherwise speed alone would pay. The rising crate adds pressure without
relying only on speed, which would shut out slower players.

### Balancing

Scripted players with different reaction times and error rates played many games in a browser.
The figures are approximate and describe the bots, not real people; they were used to compare settings.

| Game | Runs that reach the ending |
| --- | --- |
| Night of the Krampus | About 1 in 2 |
| Gift Chase | 45–78%, depending on the error rate |
| The Gift Factory | Beginner 0%, average about 48%, good about 90% |

### Look and sound

- **One style for everything:** dark outline, three tones, shadow on the right, low resolution with hard edges.
- **Villains look mean, not cute.** The Krampus are goat- and bull-like, and the small ones share accessories with the bosses.
- **Distinct gifts:** every piece of the factory has its own colour and wrapping pattern, not just its own colour.
- **Music follows the game:** it speeds up with the wave, the sleigh or the level, and each boss has its own tune.

### Challenges

At the end of a game the player can share a picture of the result with a link such as `?challenge=krampus-4310`.
Whoever opens it lands on that game, sees the score to beat, and is told at the end who won.

- **First person, no names:** the message says "I challenge you"; the sender is already clear from the chat.
- **Phone:** the system share sheet, with picture and text, so any installed app works.
- **Desktop, or when that is missing:** a panel with WhatsApp, Facebook, Telegram, email, copy and download.
- **Protected from slips:** the button appears about a second after the end, and a tap just beside it does not restart
  the game and lose the result.

## Architecture

### Decisions

| Decision | Reason | Cost |
| --- | --- | --- |
| Plain HTML, CSS and JavaScript, no framework or bundler | Nothing to install or keep up to date; what is in the repository is what runs | No type checking or minification |
| Classic scripts instead of modules | Modules do not load from `file://`; this way a double click is enough | Shared global scope: top-level names must be unique and script order matters |
| Canvas for the games, HTML for buttons and panels | Full control of the pixels, with native focus, labels and dialogs where they help | Text drawn on the canvas is not visible to screen readers |
| Graphics drawn by code | No image files to load, colours and sizes easy to change, one consistent style | Drawing code takes up a good part of the repository |
| Music stored as notes and synthesised | A few kilobytes, and the tempo can follow the game | Simple, chiptune-like sound |
| Static hosting on GitHub Pages | Free, and publishing is a `git push` | No online leaderboard |
| No analytics | No personal data collected, so no consent banner to show | No visit counts |

### Structure

```
index.html            Italian page: canvas, buttons, script list
en/index.html         English page: same scripts, its own title and description for search engines
css/style.css         layout
fonts/                Jersey 10 and Jacquard 24 (SIL Open Font License)
images/               icons and link preview
sitemap.xml           pages for search engines
js/core/              canvas and view, pixel-art tools, storage, texts in both languages, sound effects
js/music/             scores and synthesiser
js/art/               shared drawings: Santa, gifts, blocks, elves, Krampus, bosses, backgrounds
js/games/krampus/     state, enemies, bosses, bonuses, combo, interlude, update, render, tutorial
js/games/runner/      props, stages, road, rules, render, tutorial
js/games/factory/     toys, bench, machine, scene, rules, render, tutorial
js/ui/                screens, summary, menu, tutorial, sharing, automatic update, input
js/main.js            start-up, switching games, main loop
tests/                Playwright tests
tools/lint.mjs        formatting and common mistakes
.github/workflows/    checks and publishing
```

Rules and drawing live in separate files. Balancing values are named constants at the top of the file that uses them.

### Main loop and states

`js/main.js` runs one `requestAnimationFrame` loop. Each frame updates and draws whichever screen is active.
The time step is capped at 33 ms, so a slow frame slows the game down instead of making objects jump.

Gift Chase and The Gift Factory are objects with the same interface: `st`, `reset()`, `update(dt)`, `draw()`, `key(k)`.
Night of the Krampus came first and keeps its state in top-level variables; `main.js` handles the difference.

```
home → play ⇄ pause
        ├→ clear → play     summary between waves or stages
        ├→ over             lost
        └→ won              ending
```

### Screen

The playing field is always 320×400 units, centred, at 3 canvas pixels per unit. On wide screens the canvas shows more
scenery at the sides, never more playing field, so everyone plays the same game. `view` in `js/core/screen.js` tells what
is visible, and the CSS variable `--unit` lets HTML elements line up with the canvas.

### Pixel art

- `js/core/pixel-art.js` draws flat polygons, then `pixel()` shrinks them and snaps every pixel to the colours of the drawing.
- `js/art/hand-pixels.js` is for small figures placed pixel by pixel, such as elves, blocks and machines.
- Expensive drawings are made once, with `lazy()`, and reused.

### Input

Keyboard, buttons and gestures all become the same letters (`l r u d f b h`), so the games do not know which device is in
use. Shortcuts with Ctrl, Cmd or Alt are left to the browser, and buttons reached with Tab work with Enter and Space.

### Languages

All game texts are in `js/core/i18n.js`, with the same keys for Italian and English. The language is the one saved, then
the one of the page (`/en/`), then the browser's. Two pages exist because search engines index pages, not buttons.

### Addresses

| Address | Opens |
| --- | --- |
| `/` | Menu |
| `?game=runner` | That game's home screen |
| `?challenge=krampus-4310` | That game, with the score to beat |

The address follows the current screen and can be copied at any time. Parameters are in English in both languages.
`?sfida=` is still accepted because the first challenge links used it. Invalid values open the menu.

### Saved data

Best scores, language, music setting, rules already seen and the last version loaded stay in the browser's
`localStorage`. Nothing is sent anywhere. If storage is blocked, the games still work without saving.

### Automatic update

GitHub Pages lets browsers keep files for ten minutes, so players could stay on an old version.
`js/ui/update.js` compares the page's date with the one online: at start-up, on returning to the menu or to the tab, and
every minute. When a newer version exists it downloads the files again and reloads.

- It never reloads during a game, while the rules are open or while the challenge panel is open.
- It reloads only if every file was downloaded, so losing the connection does not lose the page.
- It tries each version once, so a stale cache cannot cause a reload loop.
- There is no version number to maintain: publishing changes the date of the files.

### Checks and publishing

```
npm ci
npx playwright install chromium
npm run lint      # formatting, unused or undefined names
npm run format    # fixes the formatting
npm test
```

These tools are only for development: the site never loads them.

- **The tests open the real pages in a browser**, on a desktop and a phone screen, and check the rules, the endings, the
  input, the challenges and the automatic update. A page error or a missing file fails any test.
- **No network or server needed:** the public address is answered with the files of the working copy. Random numbers are
  seeded, so the games are the same on every run.
- **Rules are stated twice on purpose,** in the code and in the tests, so a value cannot change by accident.

`.github/workflows/ci.yml` runs lint and tests on every push and pull request. On the default branch it then publishes only
the files of the site, and only if everything passed. This needs *Settings → Pages → Source* set to *GitHub Actions*.
With *Deploy from a branch*, GitHub publishes every push without waiting for the checks.

## How to

- **Publish:** push to the default branch, see [Checks and publishing](#checks-and-publishing).
- **Add a script:** add it to both `index.html` and `en/index.html`, in the right order.
- **Add a text:** add the same key to `it` and `en` in `js/core/i18n.js`.
- **Tune the difficulty:** `enemies.js` and `bosses.js` for Krampus, `stages.js` and `road.js` for Gift Chase,
  the constants at the top of `logic.js` for The Gift Factory. Update the tests that state the old values.
- **Style:** Prettier with the settings in `.prettierrc`. Comments are in Italian, names and commits in English.

## Known limits

- The tests run in Chromium only. Safari, Firefox and the real sharing apps need a manual check.
- Scores in challenge links are not verified: anyone can edit the number.
- Some apps keep only the picture or only the link when sharing, and the link preview is the same for every challenge.
- Best scores belong to one browser and are lost if its data is cleared.

## Credits

Created by [Claudio De Francesco](https://cdefrancesco87.github.io/).

**Fonts:** Jersey 10 and Jacquard 24, SIL Open Font License (texts in `fonts/`).

**Music:** traditional tunes or works by authors who died more than 70 years ago, transcribed as notes:
Jingle Bells (Pierpont), Deck the Halls, Good King Wenceslas, Joy to the World (Mason), O Tannenbaum,
God Rest Ye Merry Gentlemen, Carol of the Bells (Leontovych), Dies Irae, Greensleeves,
In the Hall of the Mountain King (Grieg).
