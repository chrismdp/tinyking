The courtship entry now shows distinct courting days, elapsed time, both directional feelings, unmet marriage rules and a next action. It appears in the Journal and the person's panel after courting starts. Its Chat button queues an ordinary visit on Family. The six-day and five-elapsed-day thresholds remain unchanged.

A spouse or commitment elsewhere closes the route without removing its entry. The entry names a partner only if the player knows the name. The next real conversation acknowledges the closure once and can disclose the partner's name. Normal conversation remains available.

A new family link or personal account about the speaker's home, family or history can use the day's courtship allowance. It grows the player's bond at the existing time-together rate. Courting and disclosure share `lastDay` and `visits`. Repeated facts, refusals, third-party stories and public harvests do not earn progress. The hint names “ask about her people” (or his/their).

Housing uses a read-only preview of the existing couple-home and cottage-construction rules. No thresholds or wedding rules changed. The change does not touch news wording, the fair opening row, the Rest card or the season recap.

The base is `5b8178cd985dda87386f5d28b42e929cf50010f4`, branch `courting-20`. Dependencies were missing. `npm ci` installed 1,056 packages inside this worktree in 14 seconds (336 MiB). The [literal dependency output](courting-20/npm-ci.log) includes the existing peer, engine and audit messages. No writable dependency symlinks were created.

| Command | Exit | Literal output |
| --- | --- | --- |
| `npm ci` | 0 | [npm-ci.log](courting-20/npm-ci.log) |
| `flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/courtship_progress.test.js` (initial regression) | 1 | [regression-red.log](courting-20/regression-red.log) |
| Affected Jest command, below | 0 | [affected-jest.log](courting-20/affected-jest.log) |
| Additional affected Jest command, below | 0 | [affected-jest-additional.log](courting-20/affected-jest-additional.log) |
| `npx eslint src/game/player_courtship.js src/game/courtship_readiness.js src/game/family.js src/game/chat_courtship.js src/game/chat.js src/game/social.js src/game/settlement.js src/components/courtship_entry.js src/components/person_panel.js src/components/status_strip.js` | 0 | [eslint.log](courting-20/eslint.log), empty output |
| `npx eslint --no-warn-ignored --global jest --global expect --global it --global test --global beforeEach --global afterEach test/courtship_progress.test.js test/settlement_growth.test.js` | 0 | [eslint-tests.log](courting-20/eslint-tests.log), empty output |
| `flock -w 7200 /tmp/27agents-gate-2.lock npm run build` | 0 | [build.log](courting-20/build.log) |
| `flock -w 7200 /tmp/27agents-gate-2.lock npm run build-world -- --seed 13` | 0 | [build-world.log](courting-20/build-world.log) |

The first affected command was:

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/courtship_progress.test.js test/player_courtship_season.test.js test/chat_courtship.test.js test/player_wedding.test.js test/courtship_contact.test.js test/practical_marriage.test.js test/arranged_marriage.test.js test/social.test.js test/nearby_courtship.test.js test/household_birth_capacity.test.js test/settlement_growth.test.js test/settlement_history.test.js test/chat.test.js test/chat_acceptance.test.js test/chat_tell.test.js test/chat_rungs.test.js test/chat_travel.test.js test/chat_interventions.test.js test/chat_patience.test.js test/chat_visits.test.js test/save_game.test.js
```

Literal result:

```text
Test Suites: 19 passed, 19 total
Tests:       255 passed, 255 total
Snapshots:   0 total
Time:        32.487 s
```

That command included two mistaken file names, `chat_rungs.test.js` and `chat_patience.test.js`. Jest treated the names as patterns and ran the 19 files that exist. The additional command explicitly includes `conversation_rungs.test.js` and other affected conversation files. It also reruns the cottage preview test after strengthening it to require a successful construction preview and a real construction. No whole suite ran. This JavaScript repository has no TypeScript configuration or typecheck script. ESLint and the production compilation checked the touched game and React areas.

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest --runInBand --runTestsByPath test/courtship_progress.test.js test/settlement_growth.test.js test/chat_answers.test.js test/chat_own_question.test.js test/chat_replies.test.js test/chat_reply_findings.test.js test/chat_row_rules.test.js test/chat_tiredness.test.js test/conversation_rungs.test.js test/chat_favour_inventory.test.js test/chat_guidance.test.js
```

The additional gate first waited on `/tmp/27agents-gate.lock`. I verified its process cwd and that it had no child, then stopped that queued waiter with SIGTERM (exit 143). No tests ran in that attempt. Its literal receipt is [queued-gate-attempt.log](courting-20/queued-gate-attempt.log). The replacement ran on the second slot after this browser closed. No unlocked test run occurred.

The initial regression failed because the summary module did not exist. Development runs then exposed a missing sex in the test setup, an incorrect identity-helper import, a question that was not among offered choices, and synthetic disclosures without the required player binding. These were corrected without changing existing assertions. The [first development result](courting-20/development-jest.log), [second result](courting-20/development-jest-2.log), and [passing result](courting-20/development-jest-3.log) preserve those failures and corrections. The only changed existing test file, `test/settlement_growth.test.js`, adds a preview test; existing assertions remain unchanged. The new tests assert logic, not copy or layout.

The one production build took 33.347 seconds for the app and 0.665 seconds for the save worker. It returned three bundle-size warnings. The seed-13 prefab took 95.309 seconds and wrote 4,552,476 compressed bytes for `2026-W48`. The [artifact manifest](courting-20/artifact.sha256) and [source manifest](courting-20/source.sha256) identify the frozen candidate. The frozen server command was `python3 scripts/serve-frozen.py dist --port 8205`.

Live play evidence follows. The final commit SHA is in the delivery response.

The first live courtship is Isabel Bobarin in Reedford (`w5_3-social-55`). I used read-only age, spouse and distance checks to locate an unmarried local adult. I did not inspect hidden tastes to choose her. Travel used ordinary Move here orders on discovered walkable tiles. Gardening, walking and work initially refused or interrupted Chat. Once the player stood within speaking distance, the next free moment opened the normal paused conversation.

On Day 1 at about 16:03 (`days = 0.66875`), I selected the offered courting card. The stored courtship became `{started: 0.668749999999999, visits: 1, lastDay: 0}`. The [first answer](courting-20/03-first-courting-answer.png), [person entry](courting-20/04-day1-person-entry.png) and [Journal entry](courting-20/05-day1-journal-entry.png) show the earned result. I viewed the screenshots. Both panels show the same count and both feelings, and the entry fits within the scrollable panel.

The entry's literal live text was:

```text
Courting · Isabel Bobarin
1 of 6 courting days completed.
0 of 5 days have passed since you began courting.
Isabel Bobarin is still getting to know you. You are still getting to know Isabel Bobarin.
Isabel Bobarin needs to feel close to you. You need to feel close to Isabel Bobarin. You need more courting days. More time must pass since you began courting.
Next: Tomorrow, ask about her people. Today already counts; further personal answers add no courting progress today.
Chat with Isabel Bobarin
```

The browser uses the frozen build at `http://127.0.0.1:8205/?seed=13`. Its observer reports `travel.seed = 13`. The [play console](courting-20/play-console.cjs), [literal command/result log](courting-20/live.log) and [frame metadata](courting-20/frames.json) preserve the actual actions. All game changes use visible controls or public `ui.actions`. No fixtures, manual simulation ticks, clock edits, relationship edits, teleporting, inventory edits or hidden proposal/marriage functions are used. The ticker runs normally. Rest advances nights through the game's own sleep system. I temporarily resized the browser to 900×650 while travelling or waiting and restored 1440×1000 for screenshots.

On Day 2 at about 08:34 (`days = 1.35694`), the actual Journal Chat button opened the ordinary paused panel with `focus: "family"`. The second courting exchange recorded `visits: 2, lastDay: 1`. The [second answer](courting-20/06-day2-courting-answer.png), [person entry](courting-20/07-day2-person-entry.png) and [Journal entry](courting-20/08-day2-journal-entry.png) show the result. Isabel was Social at 11.314 goodwill; William was Public at 7.314. The entry expressed these as enjoying company and still getting to know her. Less than one full day elapsed since the afternoon start, so the elapsed counter correctly remained zero of five.

Two driver waits expired while passing Day 2 through native Rest and ordinary waiting. They asked for more daytime than their 60-second wall-clock limit allowed on this software-rendered browser. Each timeout paused the game; the next action resumed the same normal simulation. These are driver timing errors, not completed outcomes or application errors. Both literal timeouts remain in `live.log`. The daytime rest actually finished with full energy before evening; at 18:07 I chose Rest again for the night.

On Day 3 at 09:12 (`days = 2.3833333333335474`), I asked “Have you family here in Reedford?” before selecting any courting card that day. Isabel answered “I'm Elias's sister.” This was a real new sibling link: `w5_3-social-55:w5_3-social-58:sibling`. The [earned disclosure](courting-20/09-day3-earned-family-disclosure.png) records the answer. The before/after observer result in `live.log` is:

```text
Before: days 2.3833333333335474; William Public, goodwill 6.242857142857149; courtship visits 2, lastDay 1; kinLinks {}.
After:  days 2.3833333333335474; William Social, goodwill 10.242857142857149; courtship visits 3, lastDay 2; Elias recorded as Isabel's brother.
NPC family answer: courtshipProgress true.
```

The clock stayed exactly unchanged during this paused exchange. William gained four goodwill from learning the new personal fact. Isabel also gained two from her ordinary Family icon match. I then selected an offered courting line in the same chat. The [daily-limit result](courting-20/10-day3-daily-courting-limit.png) returned `grew: false`. Both goodwill values and the three-day count stayed unchanged. Literal observer checks returned `playerUnchanged: true, countUnchanged: true`.

The [third person entry](courting-20/11-day3-person-entry.png) and [third Journal entry](courting-20/12-day3-journal-entry.png) show “3 of 6 courting days completed” and “1 of 5 days have passed.” Both directional feelings now say that each enjoys the other's company but does not yet feel close. I viewed the final screenshot. The entry still names the unmet closeness, day-count and elapsed-time requirements and tells the player to ask about her people tomorrow.

| Acceptance criterion | Evidence |
| --- | --- |
| Derive days, elapsed time and both directional bonds from state | `test/courtship_progress.test.js`; live entries on three distinct days |
| Show spouse, housing and consent blockers without changing thresholds | Readiness logic tests; construction preview test; existing marriage/courtship affected tests |
| Keep the closed route after marriage or commitment, including through a save | Logic tests for spouse and commitment, retained list entry, one closure line at the next meeting and a learned partner identity |
| Credit a new personal disclosure to the player's bond within the daily limit | Logic tests for family and personal history, repeated facts and both ordering cases; Day 3 real sibling disclosure and same-day courting follow-up |
| Show the entry in the Journal and person panel through at least three courting days | Screenshots 04/05, 07/08 and 11/12; `frames.json`; literal command/result log |

No application page errors occurred in this play. The two documented driver timeouts are retained. The frozen browser ran under `/tmp/27agents-gate-2.lock` and closed cleanly with exit 0. The server was PID 238972; I checked its cwd and command before sending SIGTERM. No other server was stopped. Both the source and artifact manifests were checked after play: [source verification](courting-20/source-verification.log), [artifact verification](courting-20/artifact-verification.log). Source stayed frozen throughout the browser run. The build's embedded Git metadata names the base commit; the source and artifact manifests identify the edited candidate that was played.

Limits: this three-day builder play did not reach a proposal, wedding, live route closure or a housing/consent refusal. Those branches have logic coverage; the live play proves the counter, both feelings, the next action, the Journal's Chat route, real disclosure credit and the shared daily limit. There was no seed hunt, forced marriage, fixture or extra calendar run to manufacture closure evidence. No whole suite, storyboard or separate independent acceptance pass was run.

The commit SHA is returned with the deliverable. This report and its evidence are included in that commit. Nothing was pushed, delegated, or written to the vault or delegation/bench ledgers.

The final additional affected gate returned:

```text
Test Suites: 11 passed, 11 total
Tests:       175 passed, 175 total
Snapshots:   0 total
Time:        21.929 s
```

The complete literal output is in [affected-jest-additional.log](courting-20/affected-jest-additional.log). Both affected commands exited 0. All lint commands exited 0 with no output. The source, docs and test whitespace check passed. No source changed after the production build.

The all-files staged whitespace check reported two trailing spaces in the literal webpack output (`build.log`, lines 32 and 45). I preserved that output unchanged and ran `git diff --cached --check -- src docs test shots/courting-20-report.md`, which passed. This finding concerns the recorded console output.
