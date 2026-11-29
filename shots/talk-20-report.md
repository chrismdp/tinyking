Implemented the four requested changes on `talk-20`. Final gameplay source is frozen at `f77017cce1ef74784a5122f3c02d992ab313584d`, from base `5b8178cd985dda87386f5d28b42e929cf50010f4`. The first frozen pass used `693527a6df73dba4020618e2d2b83952f05d1663`. The evidence commit follows the final source commit.

The conversation now excludes news events that name both current speakers. Spoken objections use only negative matches from the question being answered. An incidental portrait still follows the existing scoring rules, but it does not add an unrelated spoken objection.

Festival openings select the fatigue cells before speaking. They reserve enough space in the existing row for one eligible family introduction or courting exchange. Locked cells stay locked after the opening. Guest shortcuts rank the current guests at the advertised green. Recorded attendance replaces the Attend button.

The Rest button names the trip home and sleep. Its explanation gives the six-hour minimum for daytime sleep and morning as the end of night sleep. On a festival day, the same control names tonight's event and its hours. The Journal's home milestone uses the same control.

Season accounts put the latest completed home at each site and one accepted gift among personal milestones. Personal possessions rank ahead of ordinary gifts. These entries appear before aggregate work. Older completed house events also supply an entry when no journal milestone exists.

The implementation does not change courting eligibility, readiness, progress, proposal rules or marriage rules. The opening selector reads existing eligible cards.

| Acceptance criterion | Logic evidence | Live evidence |
| --- | --- | --- |
| Exclude news shared by both speakers | Shared quarrel, reconciliation and marriage candidates are excluded, while another participant remains eligible | [Shared events excluded](talk-20/020-own-news-excludes-both-shared-events.png), [other-person news retained](talk-20/032-family-welcome-and-other-person-news.png) |
| Bind objections to the answered topic | An incidental portrait still scores but adds no objection. A negative asked-about topic keeps its objection | [Land reply and portrait penalty](talk-20/006-country-answer-settled.png) |
| Fit a useful tired opening | Real introductions and courting cards fit across all four festival seasons | [Courting card fits](talk-20/028-tired-fair-courting-card-fits.png), [family card fits](talk-20/030-tired-fair-family-introduction-fits.png), [family welcome](talk-20/032-family-welcome-and-other-person-news.png) |
| Refresh current green shortcuts | Departed candidates disappear and current ranks apply immediately | [Reedbrook guests](talk-20/025-reedbrook-attended-current-guests.png), [Reedford guests before arrival](talk-20/026-guest-shortcuts-switch-to-reedford-green.png) |
| Replace Attend after attendance counts | Existing attendance tests still pass | [Before arrival](talk-20/024-fair-opens-before-attendance.png), [after arrival](talk-20/027-reedford-attended-current-guests.png) |
| Explain Rest beside tonight's event | Existing festival-date tests still pass. No copy tests were added | [Afternoon decision](talk-20/023-afternoon-rest-before-tonights-fair.png), [both Journal and activity controls](talk-20/022-fair-day-rest-warning.png) |
| Include home and accepted gift before aggregate work | Busy recap selection and possession-gift priority pass | [Season recap](talk-20/033-season-recap-home-and-accepted-gift.png) |

| Check | Exit | Literal output |
| --- | --- | --- |
| Private dependency install, `npm ci` | 0 | [npm-ci.log](talk-20/npm-ci.log) |
| Initial narrow regressions | 1 | [regression-before.log](talk-20/regression-before.log) |
| Narrow regressions after implementation | 0 | [regression-after.log](talk-20/regression-after.log) |
| First affected Jest group | 1 | [affected-jest-first.log](talk-20/affected-jest-first.log) |
| Remaining affected files and corrected festival test | 0 | [affected-jest-final.log](talk-20/affected-jest-final.log) |
| Scoped ESLint | 0 | [eslint-final.log](talk-20/eslint-final.log), empty output |
| Seed-13 world generation | 0 | [build-world.log](talk-20/build-world.log) |
| First production build | 0 | [build.log](talk-20/build.log) |
| Cancelled lock wait before final build started | 143 | Literal tool output: `Terminated`. No child build existed. |
| Final production build after Rest correction | 0 | [build-final.log](talk-20/build-final.log) |
| Scoped lint after Rest correction | 0 | [eslint-rest.log](talk-20/eslint-rest.log), empty output |

[verification-commands.txt](talk-20/verification-commands.txt) contains the exact commands. The final result is 24 distinct affected Jest files and 363 passing tests. The first affected group passed 13 files. Its four failures came from a new test that tried to open a chat with all patience spent. That test exceeded the brief's fatigue case. I removed the spent-patience setup and retained the locked-fatigue assertions. The corrected file passed with the remaining affected files. The earlier failing output remains intact.

The initial regression run also exposed a test setup error: its possession gift lacked an empty `ecs.good` component table. I supplied that table. The initial behaviour failures remain recorded in the same log. The changed existing festival test now requires current ranks and guests, because retaining departed guests is the bug being fixed. No copy or layout tests were added. No whole suite ran. This JavaScript project defines no typecheck command or TypeScript area. The production Babel/Webpack build checked the changed modules. The build reported three bundle-size warnings.

Dependencies were missing. `npm ci` installed 1,056 packages in this worktree in 16 seconds, using about 336 MiB. Its warnings and audit summary are preserved. Seed-13 world generation took 93.853 seconds and wrote 4,552,476 compressed bytes. The first build and world generation used `/tmp/27agents-gate-2.lock`. Jest, the browser, and its final build child used `/tmp/27agents-gate.lock`. The browser stayed blank during that child build.

The frozen server command was `python3 scripts/serve-frozen.py dist --port 8206`, PID 238019. [artifact.sha256](talk-20/artifact.sha256) identifies every compiled file. [world.sha256](talk-20/world.sha256) identifies the generated world. The first production bundle embeds the base commit because it was built before the first source commit. The final artifact manifest records the replacement build.

Live evidence is recorded in [session.jsonl](talk-20/session.jsonl) and [frames.json](talk-20/frames.json). The browser uses a real seed-13 New Game. The browser drives public `ui.actions` and visible controls. The state is read-only. No fixtures, manual simulation ticks, clock edits, position edits, inventory edits or relationship edits are used. The small command driver is [play.cjs](talk-20/play.cjs).

| Live observation | Evidence |
| --- | --- |
| Rest consequence at arrival, day 1 at 09:00 | [001-arrival-rest-preview.png](talk-20/001-arrival-rest-preview.png) |
| Completed lean-to, day 1 at 15:45, after four real logs and construction | [003-completed-home.png](talk-20/003-completed-home.png) |
| Land reply with an incidental negative portrait match, day 1 at 19:21 | [006-country-answer-settled.png](talk-20/006-country-answer-settled.png) |

The land exchange reproduced the relevant match from the old report. Cecily's reply popped Season for +1 and her own portrait for −1. She answered, “Warm country, this, most of the year.” The reply contained no objection and no `displeasure` field. The settled screenshot shows the answer and both score changes. Frame 005 caught the playback before her answer appeared, so it is not the visual proof.

A family question and a company exchange then produced a real quarrel with Cecily, event `terrain5_3-event-1194`, at day 0.80625. This supplies an actual shared event for a later news check. The company exchange still objects to family and attention. Its own question contains those icons. Changes to that courting experience belong to the parallel worker's scope.

I stopped the first frozen browser pass after the first night at day 1.25. Source inspection showed that early daytime sleep can end after six hours. The first Rest label always promised morning. I replaced it with “Rest · go home and sleep” and explained both daytime and night sleep. This corrects the remaining misleading case without changing sleep rules. I navigated the browser to `about:blank` before changing source. The next browser pass uses a second frozen build and native Continue in the same browser context. This required a second production build. [build-final.log](talk-20/build-final.log) preserves its literal output. [eslint-rest.log](talk-20/eslint-rest.log) preserves the additional scoped lint output. The conversation, fair and recap source stayed unchanged, so their passing affected checks remain valid. [artifact-first.sha256](talk-20/artifact-first.sha256) identifies the first build.

The second build initially waited more than six minutes for slot 2. I cancelled only the verified waiting process in this worktree, PID 240906. It had no child build. The tool returned exit 143 and the literal output `Terminated`. I then ran `npm run build` as a child of the existing browser driver under its held `/tmp/27agents-gate.lock`. The browser page stayed at `about:blank` for the entire build. This used the existing slot rather than a third heavy process. The exact child command and its exit receipt are in `session.jsonl`.

Native Continue restored exactly day 1.2500000000000369 after the rebuild. It lost no game time, inventory, home completion or quarrel. [011-final-build-native-continue.png](talk-20/011-final-build-native-continue.png) shows the final Rest explanation. The final bundle embeds source commit `f77017cce1ef74784a5122f3c02d992ab313584d`.

Cecily accepted the carried wood on day 1.7784722222223417, day 2 at about 18:41. [012-carried-gift-handoff.png](talk-20/012-carried-gift-handoff.png) shows “They accepted your gift.” Event `terrain5_3-event-1219` records the same wood item, `terrain5_3-4311`, transferred to her. Both participants' recorded handoff positions are `(2807, 1269.5932419479868)`. This is an outdoor handoff. The first late attempt failed because she slept. That failed attempt did not create a gift event.

A later observer wait timed out after 120 seconds at day 1.6805555555556597. Its predicate wrongly excluded walking, which the gift rules allow. The timeout is a driver failure, not evidence that the game offered no gift window. I then issued the normal gift action from the carried log. The run uses a 960×640 viewport while time passes and 1440×1000 for screenshots. It still uses normal simulation and native sleep. Software rendering is not a desktop performance benchmark.

A second carried log was accepted on day 3 before noon. [014-second-gift-outcome.png](talk-20/014-second-gift-outcome.png) records that handoff. Goodwill reached about −0.3, so I returned home for the night before attempting another conversation. One selector was ambiguous because both carried wood and owned wood on the ground were available. I selected the visible “Wood In your hands 1 available” option. The failed selector issued no order.

The day-4 conversation exercised shared-news filtering twice. Frame 017's filename anticipated a reconciliation, but that first answer had only the shared quarrel on record. Cecily volunteered an unrelated departure, `w5_3-event-534`, about another villager. That story remained available.

Cheerful company and the next ordinary company exchange then produced reconciliation event `terrain5_3-event-1306`. Both shared events name William and Cecily, and both participants know them. I asked “How have you been, truly?” Her `own_news` reply used `fallback_quiet`, with no account of either shared event. [020-own-news-excludes-both-shared-events.png](talk-20/020-own-news-excludes-both-shared-events.png) shows that answer. Neither shared event gained a spoken-source record. The relevant objection to her own affairs remains on this personal question. The land-answer screenshot shows that it does not attach to an unrelated topic.

The ordinary rest sequence also confirmed the wording correction. Rest at day 4.2500000000003455 ended at day 4.500694444444669, around noon on the same day. Earlier, Rest at day 3.4097222222225967 included the trip home and ended at day 3.746527777778205. A second Rest continued to dawn at day 4.25. A blanket promise of morning would be false for those daytime rests. The final control describes both cases. Each rest uses the visible button. The observer renews its wait only after actual clock progress, using the existing normal-speed simulation and native night sleep.

The afternoon warning appeared at day 6.650694444444251, about 15:37 on fair day. [023-afternoon-rest-before-tonights-fair.png](talk-20/023-afternoon-rest-before-tonights-fair.png) shows the full sleep explanation and tonight's 6pm–11pm fair together. I waited normally rather than pressing Rest.

The fair opened at day 6.751388888888647. [024-fair-opens-before-attendance.png](talk-20/024-fair-opens-before-attendance.png) shows Attend before any attendance record exists. I clicked it and walked to Reedbrook's green. [025-reedbrook-attended-current-guests.png](talk-20/025-reedbrook-attended-current-guests.png) shows “Attended · Reedbrook” once the game counted arrival at day 6.791666666666666.

I then used Move here to walk towards Reedford's green. At day 6.82291666666639, the notice switched from Reedbrook's guests to Margaret and Cecily at Reedford. [026-guest-shortcuts-switch-to-reedford-green.png](talk-20/026-guest-shortcuts-switch-to-reedford-green.png) shows the changed list and Attend for that still-unvisited gathering. The Reedford attendance key was absent at that moment. These are current green links, not a retained list from the first green.

Reedford attendance counted at day 6.875, about 21:00. [027-reedford-attended-current-guests.png](talk-20/027-reedford-attended-current-guests.png) shows “Attended · Reedford” with its current guests. Both attendance keys remained recorded. The game counted arrival through the ordinary Move here journey.

Cecily's opening at day 6.880555555555251 reproduced the severe-fatigue case. Her tiredness was 0.725, above the 0.7 threshold. [028-tired-fair-courting-card-fits.png](talk-20/028-tired-fair-courting-card-fits.png) shows three locked Tired cells, Season and Work, and two free cells in the existing seven-slot row. The two-icon courting card was enabled. I chose it and received its ordinary reply in [029-tired-fair-courting-exchange-completed.png](talk-20/029-tired-fair-courting-exchange-completed.png). No fatigue cells were removed after opening.

Margaret's opening at day 6.887499999999692 also had tiredness 0.725. [030-tired-fair-family-introduction-fits.png](talk-20/030-tired-fair-family-introduction-fits.png) shows three locked Tired cells and the enabled one-icon “I am Dionisia Seesi's child” card. This exercises the family introduction separately from courting.

I chose Margaret's family introduction. She recognised William as her nephew, and `maternalFamily.met` gained `w5_3-social-69`. The reunion time is day 6.887499999999692. Her welcome reads, “Then you are my nephew! Your mother is my own kin. Welcome, child; you have found family here.” She then volunteered her real quarrel with Andrew, event `terrain5_3-event-1357`. William is not a participant in that event, so it remains eligible news. This is a live positive control for retaining other people's news. The row filled after that additional story, and she ended the conversation normally. Frame 031 captures that final stage, while the next transcript screenshot preserves the welcome.


The run ended at the natural first season page, day 7.25, the eighth day's dawn. [033-season-recap-home-and-accepted-gift.png](talk-20/033-season-recap-home-and-accepted-gift.png) leads with the completed lean-to and accepted gift event `terrain5_3-event-1251`. It also records Margaret's reunion, her story, and fair attendance. The six-row account groups four other news entries under “more”.

Frames 001–010 use the first artifact. Frames 011–033 use the final artifact. The unchanged conversation code's earlier land observation remains valid. [artifact-check.log](talk-20/artifact-check.log) confirms that every final compiled file stayed unchanged through play. [evidence-check.json](talk-20/evidence-check.json) confirms all 33 PNG files, one seed of 13, and dates from 0.375 to 7.25. The three driver errors are retained. No browser `pageerror` occurred. Browser console errors were not collected separately. The server recorded a missing favicon.

The live run covered the spring fair only. The other three festival seasons are covered by logic tests. The live recap contained no aggregate harvest entry, so its priority under harvest crowding is proved by the regression rather than this screenshot. Possession-gift priority and a full house upgrade were not played. The run completed a lean-to and two ordinary accepted wood gifts. It did not test migration of an older save without home milestones. The brief's other availability and Tell findings remain outside this change.

The browser used URL seed 13 to generate its real New Game. The separately generated seed-13 world was available on the frozen server, but the URL-seed route did not use that prefab. Continue resumed the game's own save after the copy correction. No fixture or edited save was loaded. All calendar progress used normal simulation, native sleep, public actions and read-only observations. This is a focused builder play, not the separate full acceptance/storyboard pass.

Existing test changes are limited to added regressions in `test/chat_reply_findings.test.js` and the current-guests contract in `test/week_fixes_3.test.js`. New logic files are `test/festival_opening.test.js` and `test/season_personal.test.js`. Courting readiness, visit counters, relationship progress and proposal conditions were not changed.

The browser closed cleanly with exit 0 after the final screenshot. The owned frozen server was verified by its PID, command and working directory, then stopped. [shutdown.txt](talk-20/shutdown.txt) records that check. The final source stayed at `f77017cce1ef74784a5122f3c02d992ab313584d`. No push was performed.
