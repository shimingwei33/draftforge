# DraftForge

An offline League of Legends scouting and draft workspace for coaches. The demo follows Team Nova, a fictional opponent, across 24 synthetic matches against Our Team. All calculations happen in the browser.

## Run

Open **index.html** directly in a modern browser. No installation, account, network, build step or CDN is required. In WebStorm, open this directory and use **Open in Browser** on index.html.

For a consistent browser storage origin, optionally serve this directory locally and open [the workspace](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

To run the tests, use Node.js 20 or newer from this directory.

```sh
node --test
```

The application needs no packages. The tests use Node's built-in test runner. Running `node draftforge.test.js` also prints the individual cases.

## Prepare a series

1. **Opponent Profiler** starts with demo data. Filter picks or bans by role, inspect the first-objective rings and compare win rates by game length. Use **Export JSON** for a working import template.
2. **Draft Board** starts with our team on blue. Choose Fearless or standard before the first ban. Swap sides before any game begins. Search by name or filter by role and tag, then select a champion for the highlighted step. Undo removes the last action. Reset draft clears this game. Record a winner after step 20. First to three wins ends the series.
3. **Macro Timeline** shows the planned spawns and setup tasks. Enter the actual dragon take time in minutes and seconds and choose the securing team. Each take schedules the next spawn five minutes later. Three dragons mean soul point, four mean soul. Undo restores the previous dragon checks. Phase notes carry between games. A new game clears takes and checkmarks.
4. **Series Plan** combines remaining draft targets, role depth, scouting, current picks, checkmarks and notes. Use **Export plan** for plain text or **Print / PDF** for a compact one-sheet layout. Disable browser print headers and footers if needed.

The draft, scores, notes, checks, dragon takes and imported dataset are stored under `draftforge.v1` in localStorage. Browser policies for local files vary. A **Session only** indicator means changes may disappear on reload. Export the plan and dataset before clearing browser storage. JSON export contains the scouting dataset only. Importing or restoring the demo starts a fresh series and clears the timeline. **New series** preserves the scouting dataset.

| Key | Action |
| --- | --- |
| 1 through 4 | Navigate to the four views in order |
| / | Focus draft search |
| U | Undo a draft action |
| ? | Show shortcut help |
| Escape | Close the active dialog |

Shortcuts are suppressed while typing. Use Tab and Enter or Space for controls.

## JSON schema

Open **Import JSON** and choose a UTF-8 file or paste an object. The limit is 2,000,000 bytes. This example is a complete valid import.

```json
{
  "team": "Our Team",
  "opponent": "Team Nova",
  "matches": [
    {
      "duration": 1889,
      "winner": "them",
      "picks": ["K'Sante", "Vi", "Azir", "Varus", "Alistar"],
      "bans": ["Renekton", "Wukong", "Syndra", "Ziggs", "Renata Glasc"],
      "ourPicks": ["Camille", "Maokai", "Orianna", "Kalista", "Braum"],
      "ourBans": ["Aatrox", "Nidalee", "LeBlanc", "Ashe", "Poppy"],
      "priority": ["Top", "Mid", "Bot"],
      "dragon": {"team": "them", "time": 423},
      "herald": {"team": "them", "time": 954},
      "baron": {"team": "us", "time": 1382}
    }
  ]
}
```

All fields shown are required.

| Field | Meaning and constraints |
| --- | --- |
| team, opponent | Nonblank names up to 32 characters each |
| matches | 1–1,000 matches, oldest first. The last five determine recent form |
| duration | Integer seconds from 1 to 10,800 |
| winner | `"us"` for team or `"them"` for opponent |
| picks, bans | Opponent selections. Their bans are bans against us |
| ourPicks, ourBans | Our selections |
| priority | Distinct lanes where the opponent held early push priority in the first ten minutes. Use any subset of Top, Mid and Bot, including an empty array |
| dragon, herald, baron | First take by either side, or JSON `null` if absent. Each take has a team code matching the winner vocabulary and an integer time from 1 through duration in seconds |

Each selection array has five names. All 20 must be distinct within one match. Use the exact spelling and capitalization in `data.js`, with straight apostrophes in K'Sante and Kai'Sa. Array order does not define roles. The catalogue assigns one primary role to each champion, including reserves. To print the accepted spellings locally, run this command.

```sh
node -e "const d=require('./data'); console.log(d.pool.concat(d.reserves).map(c=>c.name).join(', '))"
```

## Interpretation and assumptions

- Pick, ban, lane and overall win rates divide by all matches. Game length buckets use less than 25 minutes, 25 through under 35, and 35 or more. Each bucket has its own denominator. An em dash means no sample.
- First-objective rates exclude games without a first take. Average times include only first takes secured by the opponent. Target bans rank their most frequent remaining picks. Our priorities rank our remaining picks. Ties sort alphabetically.
- Draft order uses B for blue and R for red. The four phases are bans BRBRBR, picks BRRBBR, bans RBRB, picks RBBR. Fearless locks both teams' earlier picks. Previous bans remain eligible. The base pool contains 50 champions. At 2–2 in Fearless, 40 are locked, so Game 5 adds ten reserves to keep all 20 actions playable. This is a simulator convention. Role filters allow flex drafts.
- Each team metric counts picks with a matching tag. Damage balance is twice the smaller damage-type count divided by total picks. This approximates composition diversity. Power curves sum five early, neutral or scaling samples per champion, with a maximum of 20 points per champion per sample. Identity uses tag counts for split pressure, poke, engage and crowd control. These are transparent coaching heuristics, without patch-specific damage modeling.
- Depth estimates count core options before Game 4 and Game 5 bans. They subtract earlier actual picks, then assume two picks per role in unplayed games. A role with two or fewer core options by Game 5 merits a warning.
- The planner uses fixed practice timings. Dragon begins at 5:00, Voidgrubs at 6:00, Herald at 14:00 and Baron at 20:00. Setup starts 45 seconds before spawn with a recall reminder for 75 seconds before spawn. Adapt these assumptions to the competition patch.

## Screenshots

_Capture placeholders for the profiler, draft, timeline and print plan._ Append any query below to index.html. Preview mode ignores saved data and never writes to it. Reload to reset its deterministic example.

| View | Local URL |
| --- | --- |
| Scouting | [Profiler](index.html?shot=profiler) |
| Draft in progress | [Draft](index.html?shot=draft) |
| Setup and phase notes | [Timeline](index.html?shot=macro) |
| Completed example | [Plan](index.html?shot=plan) |

## Project map

- `index.html`, `style.css` and `app.js` provide the interface, persistence, import, export and print views.
- `art.js` draws the original SVG icons, crest, brand and seeded landscape.
- `data.js` supplies the catalogue and synthetic records. `core.js` contains testable rules, calculations and recommendations.
- `draftforge.test.js` covers draft order, lockouts, scoring, profiling, validation and timing.
- `.idea/` and `.junie/guidelines.md` support WebStorm and Junie. See [AI workflow](AI_SHOWCASE.md) and [submission draft](DEVPOST.md).

## License and disclaimer

MIT. See [LICENSE](LICENSE). DraftForge is an independent project. It is not affiliated with or endorsed by Riot Games, Cloud9 or JetBrains. League of Legends and champion names belong to their respective owners. Only text references are used. No official artwork, team marks or game assets are bundled.
