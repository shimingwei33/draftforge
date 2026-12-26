# DraftForge

**Sky's The Limit 2026 · Category 2 · League of Legends macro scouting and draft management**

DraftForge turns a scrim history into a draft, a timed objective plan and a printable coaching sheet. It runs offline in a browser.

## Inspiration

What changes in our first five minutes if we ban their most frequent mid pick? A coach can find a scouting percentage in a spreadsheet, but the answer also depends on the five champions available today. In a Fearless series, yesterday's answer can be obsolete by Game 4. We wanted to keep those decisions together.

## What it does

Open a fictional 24-game series of scrims against Team Nova or import your own dataset. Compare early lane priority with first-objective control. Filter picks and bans by role and choose targets. Run a best-of-five draft with shared Fearless lockouts and inspect each composition's engage, frontline, damage mix and power curve.

The timeline converts that composition into vision, lane and recall tasks. Each dragon take updates the next spawn and the race for soul. Coaches can add notes for three game phases and print or export a combined plan.

## How it was built

DraftForge uses plain HTML, CSS and JavaScript. Shared JavaScript functions compute the profile, enforce the draft sequence and score compositions. SVG renders the charts, interface icons and an original alpine landscape. Local storage retains the team's session. No game API, remote fonts or hosted services are required to run the app.

Codex authored the implementation and tests. The repository includes WebStorm metadata and Junie guidance. See AI_SHOWCASE.md for the tool versions, scope and pending activation details.

## Methodology

1. **Normalize the match perspective.** Every record describes the same two teams. Validate duration, the four five-name arrays, distinct champions, first takes and priority lanes. The synthetic demo uses a fixed seed so every capture can be reproduced.
2. **Choose denominators explicitly.** Picks, bans and early priority use all matches. Each first-objective rate uses games in which either side secured that objective. Average timing uses only the opponent's first takes. In the demo, Nova secured first dragon in 17 of 24 matches and first Baron in 8 of 20 matches with a Baron take.
3. **Translate scouting into actions.** Rank available opponents' picks by frequency for target bans. Remove current selections and shared Fearless locks. When opponents take at least half of first dragons, suggest a 4:30 vision contest. Pair the suggestion with a plan for the current composition.
4. **Score from visible tags.** Count tools for engage, disengage, crowd control and frontline. Estimate damage diversity from the smaller share of AP or AD champions. Sum five early-to-late strength samples per pick. Classify teamfighting, split pressure, siege or skirmishing from the resulting tag counts. These signals help a coach discuss tradeoffs. They do not predict a match result.
5. **Forecast depth.** Count actual prior picks by role and budget two selections per role in future games. Flag any role with at most two core choices by Game 5. Show remaining core options before bans and identify the Game 5 reserves separately.
6. **Verify the workflow.** Test the pure functions under Node and exercise browser interactions through a 3–2 series, including 100 draft selections, saved notes, import validation, downloads, and print layout.

## Challenges

A small catalogue creates a mathematical constraint in a deciding game. Forty locked champions leave ten core choices, while the draft still needs twenty distinct names. Adding two reserves per role only in a fifth Fearless game keeps the first four drafts compact and the final draft playable.

Another challenge was compressing a live workspace onto paper. The print stylesheet removes controls, changes the color palette and preserves both the checklist state and coaching notes.

## Accomplishments

A coach can follow one finding from its sample size to a draft choice, a river setup and the sheet handed to players. The same page works with a local dataset and no internet connection. The test suite covers the draft state machine and the math behind the suggestions.

## What's next

We would add patch-specific timer profiles, team-defined champion pools, multiple roles per champion and confidence intervals for small samples. The most important next test is a coaching session using anonymized real scrims.

## Demo video script · 2:30

| Time | Screen and narration |
| --- | --- |
| 0:00–0:15 | Open the profiler. “We're preparing for Team Nova. All 24 matches here are synthetic. A coach can import a private scrim file, and the whole workflow runs locally.” |
| 0:15–0:35 | Filter Mid, then switch to Bans and open the objective explanation. “Azir appears in fourteen games. Nova takes first dragon seventeen times. Only twenty games have a Baron take, so those twenty form the denominator for that ring.” |
| 0:35–0:55 | Open the draft preview and search Varus. “The board follows the tournament sequence. Nova has the next pick. I'll select Varus and look for frontline on our side.” |
| 0:55–1:15 | Pick Sejuani and Orianna, then Nautilus for Nova. Scroll to both curves. “Our lineup now has tools for a grouped fight. These counts come directly from champion tags. The curve shows when we'd like to fight.” |
| 1:15–1:35 | Record our win and show the next pool with unavailable names visible. “Both teams lose access to the ten picks. Previous bans can return. The score changes and we can swap sides for Game 2.” |
| 1:35–1:55 | Open the macro preview, enter 6:12 and record our dragon. “The next dragon moves to 11:12. The plan calls for a reset before spawn, vision coverage and a mid and bot push. Three takes would put us on soul point.” |
| 1:55–2:15 | Edit the mid-game note and open Series Plan. “The sheet carries that note forward. We can check remaining ban targets and see which roles may be down to two core options by Game 5.” |
| 2:15–2:30 | Show print preview. “One sheet holds the scouting evidence, final picks and objective calls. That's DraftForge, from a scrim file to a plan the team can take into the match.” |

## Submission checklist

- [ ] Activate the JetBrains trial with the registration codes and document actual JetBrains development work before submission.
- [ ] Publish the repository with LICENSE, .idea and .junie tracked. Insert public repository URL here.
- [ ] Deploy the static files and insert the working demo URL here.
- [ ] Record the script, upload the English video to YouTube and insert its URL here.
- [ ] Add screenshots from the four deterministic preview links in README.md.

DraftForge is independent and is not affiliated with or endorsed by Riot Games, Cloud9 or JetBrains. Champion names are used as plain text. All product graphics are original.
