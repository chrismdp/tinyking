# Busy-neighbour return times: acceptance 9

Verdict: hold acceptance. Six busy people were observed across two real seed-13 days. All four complete numeric estimates met the timing rule. Walking supplied no estimate. Sleep used a broader morning phrase, which differs from the brief’s hour format. The single mechanical playtest failed its late delivery/completion check after 301.031 seconds and 27 game hours. The standard storyboard also failed its startup readiness check.

1. The mechanical playtest failed “logs are delivered and a lean-to finishes”. Site placement passed. Its unchanged five-minute wait ended after 301.031 seconds and 27 game hours. This is the warned-about late check, and it was not retried. The assertion combines a four-log delivery observation with actual lean-to completion. The failed predicate alone does not establish which part failed.
2. The storyboard did not reach gameplay. `waitForCharacter` exceeded 300,000ms. Its screenshot shows the character editor and a rendered world. This is a readiness/driver failure with an unproved application cause. No page errors were recorded. It was not retried.
3. The sleep refusal used “Try again tomorrow morning.” There was an estimate, but the UI supplied no rounded hour. The actual 06:16 return fits the phrase. This is a format deviation from the brief, not a demonstrated early numeric promise.
4. The timed nearby hint did not identify a person: “A nearby neighbour will be free around 12pm.” Six neighbours were busy. The chosen smith really was first to become free, but the player cannot tell which stranger the hint means. The known-name variant remains unobserved.
5. A correct first-free estimate does not guarantee a visit at the rounded hour. The smith first became free at 11:41, but he was working again at noon. A real Chat ordered at another free boundary, 12:11, was refused during its approach as work resumed. This passes the brief's first-free timing rule but weakens day planning. The rounded hour can miss a short break.

Candidate: `b0106bcd2e2da7638cddb47475eafd308dc0a0f9`, branch `busy-accept-9`. The production artifact and `/COMMITHASH` both identify this candidate. Only acceptance evidence and this report changed. No `src/`, package, existing script, test or configuration file changed. No delegation, push, stash, other branch inspection or protected-port action occurred.

`npm ci` installed 1,056 packages into this worktree in 24 seconds. The dependency directory used about 336 MiB. `npm run build` passed, with three webpack bundle-size warnings. Because this checkout had no world files, `npm run build-world -- --seed 13` generated a real world in 119.648 seconds. This was ordinary history/world generation, without fixtures. The server used `python3 scripts/serve-frozen.py dist --port 8188` in a persistent owned process, PID 113843. [Environment and artifact hashes](accept-9/environment.json) record the URL, PID, source, browser and world hash.

The main focused play ran from day 1 at 09:00 to day 2 at 17:40. It used Start new game, Start game, discovered-ground Move here orders and actual Chat button clicks. Public observer actions paused the game for evidence. The existing normal simulation helper, and the same one-minute simulation steps, advanced actual outcomes. No fixture or direct state edit supplied an outcome. First-free means that the live person's current needs, task, attention and patience allowed Chat, measured after each normal one-minute step. The raw evidence retains the preceding busy minute. Return times were never used as proof of completion.

All six people still appeared as “an unknown person” in the player-facing sheet. Names below identify them from the observer, without claiming an introduction. [Raw samples, entity IDs, itinerary and limits](accept-9/live-evidence.json) accompany the screenshots. Times use the observer's minute clock; the HUD displays whole hours.

| Person, identified by observer | Chat attempted | Literal refusal | Stated time | Actual first free | Result | Screenshot |
| --- | --- | --- | --- | --- | --- | --- |
| Hugh Seesi (smith) | Day 1 11:35 | “They are working. Try again around 12pm.” | 12pm | Day 1 11:41 | 19 minutes late: pass | [Image](accept-9/02-day1-working.png) |
| Geoffrey Jobari | Day 1 11:35 | “They are walking.” | none | Day 1 11:52 | No invented time: pass | [Image](accept-9/03-day1-walking.png) |
| Humphrey Seesi | Day 1 21:10 | “They are sleeping. Try again tomorrow morning.” | tomorrow morning | Day 2 06:16 | Morning fits; hour format differs | [Image](accept-9/07-night-sleeping.png) |
| Mabel Frifoblo | Day 2 08:10 | “They are eating. Try again around 9am.” | 9am | Day 2 08:26 | 34 minutes late: pass | [Image](accept-9/08-day2-eating-mabel.png) |
| Joan Friforrin | Day 2 08:10 | “They are eating. Try again around 9am.” | 9am | Day 2 08:33 | 27 minutes late: pass | [Image](accept-9/09-day2-eating-joan.png) |
| Andrew Jobari | Day 2 08:10 | “They are eating. Try again around 9am.” | 9am | Day 2 08:24 | 36 minutes late: pass | [Image](accept-9/10-day2-eating-andrew.png) |

The four complete numeric estimates rounded up correctly. Their margins were 19, 34, 27 and 36 minutes. The walking refusal supplied no time when its remaining obligations had no estimate. The night refusal supplied the broader “tomorrow morning”, rather than an exact hour. The observed 06:16 return fits that phrase, but this case does not meet the strict hour format.

One extra evening meal sample is incomplete. At day 1 17:44, Humphrey's literal refusal was “They are eating. Try again around 7pm.” I observed him busy through 18:29, then advanced without availability samples until 20:40. His actual first-free time is unknown. I did not convert the prediction into an outcome or count this sample as a pass. The complete day-2 breakfast observations cover eating. [Evening meal screenshot](accept-9/06-day1-eating.png).

An extra Mabel attempt at day 1 14:00 gave no immediate refusal. Its real approach later ended with “This visit is taking too long. Move closer and try Chat again, or choose another neighbour.” It is excluded from the busy-person count. A REPL command also initially used an incorrect relative `require` path. Correcting that driver command did not reset or alter the game.

The first timed-hint observation read the DOM while the person sheet hid the guidance. It tracked only two of the six neighbours. I preserved that incomplete evidence, then made one narrow additional new-game play to fill the visible-hint and earliest-person gaps. This used the real served seed-13 world, not a restored fixture. It did not rerun the storyboard or mechanical playtest. [Visible timed hint](accept-9/hint-pass/visible-timed-hint.png), [all-neighbour samples](accept-9/hint-pass/evidence.json), and [literal output](accept-9/hint-pass.log) record the completed check.

At day 1 11:35, the visible hint said exactly “A nearby neighbour will be free around 12pm.” All six nearby candidates were unavailable and within the half-hour walking limit. The smith had the only timed estimate. He first became free at 11:41, four walkers at 11:52, and the remaining walker at 11:53. The hint chose the actual soonest person and supplied a safe rounded time. Its generic identity is the usability finding above.

At day 2 11:40, the visible hint instead said “They are walking.” Both eligible nearby candidates were walking without a finishing estimate. The other discovered person was free but outside the half-hour walking limit. The two walkers first became free at 12:06 and 14:25. The hint correctly omitted a time, but offered no way to plan that wait. [Visible no-estimate hint](accept-9/11-day2-all-busy-no-estimate.png).

The messages read as a system narrator reporting a person's state. “They are working. Try again around 12pm.” is clear, but it does not sound like the neighbour speaking. Players can plan rough meal and morning visits with it. The unidentified hint and short work breaks make a dependable daily route harder.

Suggested copy changes, without changing source in this task:

- Use “I'm eating. Come back around 9am.” if the refusal is intended as direct speech.
- Use “The neighbour at the forge will be free around noon.” for an unidentified but visibly located person. Use their name after an introduction.
- Keep sleep as narration: “They're asleep. Try tomorrow morning.” Keep uncertain walks free of invented return times.

These provisional feature ratings are informative 4/5, immersive 2/5, intuitive 3/5 and fun 3/5. The activity and hour make refusal useful. The status voice, anonymous hint and repeated failed approaches reduce the feeling of making social plans. These are focused feature judgments, not a review of the whole game.

The linked files contain complete literal command output, including failed attempts and candidate arrays.

| Command | Exit | Literal output / receipt |
| --- | --- | --- |
| `npm ci` | 0 | [npm-ci.log](accept-9/npm-ci.log) |
| `npm run build` | 0 | [build.log](accept-9/build.log) |
| `npm run build-world -- --seed 13` | 0 | [build-world.log](accept-9/build-world.log), [exit](accept-9/build-world.exit) |
| `CHROME=/usr/bin/google-chrome npm run storyboard -- http://localhost:8188/ shots/accept-9/storyboard` | 1 | [storyboard.log](accept-9/storyboard.log), [exit](accept-9/storyboard.exit), [failure image](accept-9/storyboard/failure.png), [report](accept-9/storyboard/story.json) |
| `CHROME=/usr/bin/google-chrome PLAYTEST_OUT=$PWD/shots/accept-9/playtest npm run playtest -- http://localhost:8188/` | 1 | [playtest.log](accept-9/playtest.log), [exit](accept-9/playtest.exit), [all checks](accept-9/playtest/playtest-report.json) |
| `node shots/accept-9/hint-pass.cjs` | 0 | [hint-pass.log](accept-9/hint-pass.log), [exit](accept-9/hint-pass.exit) |

The browser commands also set `TMPDIR=$PWD/.cache/tmp` to keep temporary browser data in this worktree. Chrome's default scripted path was absent, so all runs used the installed `/usr/bin/google-chrome`. The mechanical playtest ran once in a background tool session, without an external timeout. Its own checks and waits were unchanged.

Affected checks for this evidence-only diff were syntax checks for the five archived `.cjs` drivers, the staged whitespace check for report/driver/JSON files, and the source/configuration freeze check. The syntax, whitespace and freeze commands exited 0 with no output. The link/JSON audit also passed. Raw `.log` files retain their literal console whitespace. [Exact commands and literal empty-output receipts](accept-9/checks.json) are included. No Jest or Vitest suite ran. No application area changed, and this JavaScript repository defines no typecheck script. The requested production build and browser checks provide the runtime evidence.

The storyboard's exact failure was:

```text
page.waitForFunction: Timeout 300000ms exceeded.
    at waitForCharacter (/home/cp/code/tk-accept9/scripts/acceptance-selection.js:443:14)
    at async /home/cp/code/tk-accept9/scripts/storyboard.js:66:5 {
  log: [],
  name: 'TimeoutError'
}
```

The mechanical playtest ended with exit 1: 25 checks passed and one failed. It ran for 31 minutes 5 seconds, without an external timeout. The site-placement check passed before the late failure. Resize, the debug deep link, reaching the end and no console errors passed afterwards. No check was retried. The complete output and the 26 individual results remain in the files above.

The late failure and subsequent checks were exactly:

```text
FAIL logs are delivered and a lean-to finishes - {"seconds":301.031,"gameHours":27}
PASS the view follows a window resize - {"width":960,"height":640}
PASS the real debug deep link serves the SPA entry
PASS the targeted playtest ran to the end
PASS no console errors - []
```

The driver's [late construction image](accept-9/playtest/completed-shelter-desktop.png) shows a missed-night collapse notice and the player Sleeping on day 4 at 3pm. Its default filename does not prove shelter completion. The recorded evidence does not establish which part of the combined delivery/completion assertion failed.

All owned browser runs ended. After verifying the server's exact command and worktree, I sent SIGTERM only to PID 113843. The server exited 143, its process disappeared, and localhost port 8188 closed. Ports 8080, 8081 and 8082 were untouched. [Cleanup receipt](accept-9/cleanup.json).

The commit contains this report, 24 screenshots, raw observations, command outputs and the archived observation drivers. `src/` remains identical to `b0106bc`. The evidence commit SHA is returned with the delivery message.
