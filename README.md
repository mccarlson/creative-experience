# The Spare Hour

One Sunday in a small river town called Quillet, told in 1,500 sentences: one for every minute of the day.

It's the Sunday the clocks go back, so the day has twenty-five hours. Open `index.html` and you get the sentence for the time it is where you are. No build step or server is needed.

- Arrows (or the arrow keys) step a minute at a time. Drag the strip to go further.
- Tap a name to follow one person through their day. Tap a building to see what happens there next.
- During the day people find that something has been done for them. Ask who did it.

## How it's made

| File | What it is |
| --- | --- |
| `minutes/*.txt` | The writing. One file per hour, sixty lines each. `1b.txt` is the hour that happens twice. |
| `town.js` | The people, the places, and who did what for whom. |
| `build.js` | Checks the town for contradictions and writes `day.js`. Run `node build.js` after changing a line. |
| `scene.js` | Draws the town for any minute: light, tide, moon, weather, ferry, who's awake. |
| `sound.js` | The river, the clock and the tune. Off until asked for. |
| `app.js`, `index.html`, `style.css` | The page. |

`build.js` refuses to build if an hour hasn't got sixty minutes, a sentence is repeated, somebody crosses the river when the ferry isn't running, somebody finds a thing before it's been done, or the sixteen kindnesses don't form a single closed loop.
