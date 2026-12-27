# Ski Chase

A skiing game for the browser. Ski to the bottom of the mountain before the yeti catches you. There are two modes:

- **Yeti chase:** dodge the trees, rocks, snowmen and novice skiers on the way down.
- **Slalom:** the same chase, with red and blue gates to ski through.

Every run is a new mountain, on one of three pistes:

| Piste | Length | Speed | Ice | Novices |
| --- | --- | --- | --- | --- |
| Blue | 900 m | Gentle | None | Lots |
| Red | 1,300 m | Faster | A little, at the edges | Some |
| Black | 1,700 m | Fastest | Much more, anywhere | Very few |

Trees and rocks also get closer together, and slalom gates get narrower.

It is a 40th birthday present for Matt, so it opens gift-wrapped. **Wrap the present up again** on the menu brings the wrapping back.

## Play

Open `index.html` in a browser. There is nothing to install or build.

On a hosted site, the game is stored on your device the first time you open it, so it works offline after that. Use **Add to Home Screen** (or **Install**) to keep it as an app.

| Control | Keyboard | Touch |
| --- | --- | --- |
| Turn | Left / Right, or A / D | Hold the left or right side of the screen |
| Tuck for speed | Down, S or Space | Hold Tuck, or hold both sides |
| Brake | Up or W | Turn hard across the hill |
| Pause | P or Esc | Pause button |

## Tips

- Trees, rocks and novices knock you over. A snowman only slows you down.
- The yeti can't resist a snowman. Lead him past one and he stops to eat it.
- Ramps throw you clear of the rocks behind them, but not over trees.
- You can't turn or brake on ice, so line yourself up before you reach it.
- Turning costs speed, and tucking makes it harder to turn.
- A missed gate adds 3 seconds and lets the yeti gain 5 metres. A clean gate gives you a short burst of speed.

On an iPhone the game's sound plays even in silent mode, and pauses other music during a run. Tap **Sound on** during a run to turn it off.

Best times are kept in your browser.

## Code

- `js/sim.js`: the mountain, skier and yeti rules, with no page access
- `js/scene.js`: all the drawing
- `js/game.js`: menu, controls, sound and the game loop
- `js/gift.js` and `css/gift.css`: the birthday wrapping and card
- `js/install.js` and `sw.js`: the install bar and offline play
- `fonts/`: Titan One and Barlow, under the SIL Open Font License

**After changing any game file, run `node tools/version.js`.** It stamps `sw.js` so stored copies update. A test fails if you forget.

Run the tests with `node --test tests/*.test.js`.
