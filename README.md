# The Spare Hour

A small town called Quillet, told a minute at a time, and two of the people in it, told a year at a time.

**The day.** One Sunday, the day the clocks go back: 1,500 minutes, each with its own sentence. In the hour that happens twice, sixteen people each do something for somebody else and don't own up to it.

**The years.** Walter Pym, postman, and Mabel Achterberg, who had cows. One passage for every year from 1935 to 2026, with the town drawn as it was, and then one minute of Monday.

**The rooms.** Mabel's kitchen and Walter's room, lit by whatever time it is. Everything in them came from one of the years.

**Number six.** The reader gets a house on Tanner's Row. It starts out nearly empty; whoever they get to know calls round with something. The house has lines of its own through the day, and in the spare hour there's one good turn to be done.

**The tin.** Ruth's hundred and ninety letters to Mabel, 1972 to 1988, and what Mabel's pen left behind in the pad.

**The far bank.** What was behind you the whole time.

**The people.** Tap a name for how they got here, and what I put in them of mine.

**The post.** Write to anybody. When the page is open in Claude, they answer, knowing their own life and the day they've had so far. Some of them repeat what they're told, a day or so later, and it says which. Letters stay in the reader's browser. Anywhere else the rest of it works and the letterbox says there's no post.

## How it's put together

Plain HTML, CSS and JavaScript, no dependencies. Open `index.html`, or serve the folder.

| | |
|---|---|
| `minutes/*.txt` | the day, an hour to a file (`1b.txt` is the spare one) |
| `lives/years-*.txt` | the years: `year | month | time of day | place | who's there | what it was like` |
| `lives/people.txt` | sixteen lives, what I put in each, and how each one writes |
| `lives/rooms.txt` | the things in the two rooms, and the year each came from |
| `lives/mat.txt` | letters that turn up without being asked for |
| `lives/ruth-*.txt` | the letters: date, time of day, weather; lines starting `>` are what Mabel wrote |
| `lives/six.txt`, `lives/did.txt` | the minutes at number six, and the reader's good turn |
| `build.js` | checks that it all holds together, and writes `day.js`, `lives.js` and `more.js` |
| `scene.js`, `room.js` | the drawings |
| `post.js` | the letters |
| `sound.js`, `app.js` | the sound, and everything else |

After changing any of the text, run `node build.js`. It complains if a minute or a year is missing, if somebody couldn't have got from one place to the next in time, or if the loop doesn't close.
