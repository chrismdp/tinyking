Accepted visits now follow checked routes to talking distance. Source commit: `f909effe255027dcdfab4fe0a3d636f65504453f`, branch `meet-11`, base `f071396`.

Chat checks a physical route before accepting the order or interrupting another task. Failed routes produce an immediate person-panel message. Outdoor visits choose a reachable point inside the existing 70-unit speech range. Indoor visits also check the resident's exit. An NPC can remain on a disconnected hex when adjacent reachable ground is close enough for speech.

The route check shares land access, tile-edge crossing, and fence calculations with walking. The approach keeps its destination stable while the target stays put. It re-plans when the target or geometry changes. Route failure is checked each simulation frame. A valid long visit no longer expires after half an hour. The nearby-neighbour hint retains its half-hour distance filter.

Move closer uses an approach-only Chat order through public `talk_to` metadata. It gets attention on arrival, releases it when the order completes, and leaves the player in speech range. Chat can also stop a walker already within speech range. Distant walkers retain their availability refusal. An impossible Move closer gives its reason immediately instead of choosing an arbitrary nearby tile.

The approach brings the player outside before meeting an outdoor neighbour, including when they already stand within speech range. This prevents an accepted visit finishing inside and failing at Chat's interior check.

I read `CLAUDE.md`, `docs/verification.md`, the fun-play-10 report, and its evidence file. I used the engineering and simple-English skills. I did not delegate, inspect another branch, push, stash, or write to the vault or bench ledger.

The four historical failures contain “This visit is taking too long.” Only the unconditional half-hour cutoff produced that sentence. Recovery then called the route blocked without proving a blockage.

| Historical attempt | Recorded outcome | Confirmed cause |
| --- | --- | --- |
| Day 3, 16:25, frame 31, `w5_3-social-95` | Half-hour timeout | The accepted visit expired while incomplete. The evidence does not establish a blocked route. |
| Day 3, 19:24, frame 32, same target | Timeout after Move closer | Recovery chose nearby ground without checking speech range. The next visit still hit the cutoff. |
| Day 6, 16:01, frame 79, Isabel `w5_3-social-102` | Half-hour timeout | A free meeting window still hit the unconditional travel deadline. |
| Day 6, 18:51, frame 80, Isabel | Timeout after Move closer | Recovery again failed to establish a place from which Chat could start. |

The old evidence includes player positions and UI text, but no target positions or route snapshots for those attempts. Their exact terrain, fences, and movement cannot be recovered. I do not label any historical attempt a proved disconnected route. A regression reproduced the same cutoff on a valid slow walk. Other regressions reproduced disconnected ground, blocked transit, an off-map target, and movement during an approach.

The new tests cover fourteen cases. They check reachable and unreachable targets, immediate messages, blocked hexes and fences, indoor exits, neighbouring speech positions, movement, long walks, Move closer, and a player starting indoors. One case specifically reproduces the walking refusal found live after Move closer.

Four existing test files changed. `chat_visits.test.js` now keeps a reachable free visit active beyond half an hour. Its walking-target cancellation moved to the new replanning coverage. Meal, rest, patience, and attention cancellation assertions remain. `week_fixes_2.test.js` retains its after-dark and low-energy recovery checks and now expects approach-only Chat metadata. `week_fixes_3.test.js` and `chat_guidance.test.js` place refused walkers 100 units away. Their refusal assertions remain; the new regression covers a walker inside speech range. I also corrected missing Jest globals, unused bindings, and one indentation issue in these changed tests.

The original red run failed eight of nine tests: [literal output](meet-11/red.txt). A second red run proved that a disconnected target can still have reachable speech positions: [edge-red.txt](meet-11/edge-red.txt). The valid-home regression then failed before its fix: [interior-red.txt](meet-11/interior-red.txt). An initial home fixture used the wrong household and was corrected before that red run. Its original receipt remains in [interior-initial-fixture.txt](meet-11/interior-initial-fixture.txt).

Live play found an additional defect on `c5665e1`. Move closer ended 54.27 units from `w6_3-social-116`, who was still walking. Chat immediately refused with “They are walking. Try again around 1pm.” The [screenshot](meet-11/moving-recovery-failure/05-chat-after-move-ordered.png) and [state and actions](meet-11/moving-recovery-failure/live-evidence.json) retain the failure. A corrected regression reproduced that refusal before the fix: [walking-recovery-red.txt](meet-11/walking-recovery-red.txt). The first attempted moving fixture did not establish the intended walking state; its failure remains in [walking-recovery-initial-fixture.txt](meet-11/walking-recovery-initial-fixture.txt).

The dependency install stayed in this worktree. `npm ci` exited 0, installed 1,056 packages in 10 seconds, and used 336 MiB. npm reported existing peer, engine, and deprecation warnings, plus 18 moderate vulnerabilities. Dependency manifests did not change. This JavaScript repository has no applicable TypeScript area or typecheck command.

The broad affected gate selected 25 explicit files and passed 346 tests. The interior fix then passed 98 affected tests. The final walking fix passed 163 affected tests across eleven files. No whole suite ran. A queued first-slot gate was cancelled before Jest started. Its verified owned lock-waiter PID was `139747`; its shell returned 143 and printed `Terminated`. The gate then ran under the second shared lock.

Three production builds ran, exceeding the requested single build because two proved correctness findings changed runtime afterwards. The first, `f7b2c6d`, finished while I prepared the valid-home regression. That fix required `c5665e1`. Its live walking-recovery failure then required final build `f909eff`. All three builds passed with the same three bundle-size warnings. The earlier literal outputs remain in [build-initial.txt](meet-11/build-initial.txt) and [build-before-walking-fix.txt](meet-11/build-before-walking-fix.txt). No acceptance browser remained open while source or build files changed.

The initial ESLint command duplicated globals already declared in files. A later expanded lint command found missing Jest globals in another changed test. Both failures remain in [eslint-first.txt](meet-11/eslint-first.txt) and [eslint-added-test-files.txt](meet-11/eslint-added-test-files.txt). The final ESLint command passed with no output.

The focused browser checks used `python3 scripts/serve-frozen.py dist --port 8191` and real seed-13 games. Chromium 1255 used SwiftShader at 1280×900. All orders used public `ui.actions`, including observer pauses. The [final controller](meet-11/play.cjs) used detached read-only snapshots to select people and walking ground. The driver never set positions, the clock, needs, relationships, inventory, or results. It used normal speed and remained on Day 1 in every session.

The first browser attempt could not connect because its background server ended with the shell. No game started. Its [output](meet-11/play-startup-failure.txt), [error evidence](meet-11/live-startup-failure.json), and [frame](meet-11/startup-error.png) remain. The initial controller returned 0 despite recording this startup error; subsequent controllers return 1 on driver errors. I restarted the server in a persistent session.

The first actual session caught a neighbour starting work. It returned an availability message at 09:12, and the short controller ended before another neighbour became free. Its [actions and state](meet-11/first-play/live-evidence.json) and [output](meet-11/first-play/play.txt) remain. I then made the controller wait through the normal schedule and walk into the village.

On `c5665e1`, an accepted visit to Simon Seesi ran from 09:52 to 11:11, or 79 game minutes. Simon changed from `wait_for` to `walk_to`. The observer recorded 57 position samples. Chat opened at about 47.48 units. The [meeting screenshot](meet-11/moving-recovery-failure/03-chat-1-outcome.png) and [raw evidence](meet-11/moving-recovery-failure/live-evidence.json) prove that a long moving-target approach reached a meeting. The final fix leaves this ordinary long-approach route calculation unchanged.

The final `f909eff` recheck reached the earlier meeting area with public Move here orders. It then repeated Move closer with the same failed target, `w6_3-social-116`, now introduced as Luke Thuson. The order ran from 11:05 to 11:34 and ended 68.08 units away. The following Chat opened at 11:34, at the same recorded game-clock value. Luke moved during the approach. The [completed approach](meet-11/04-move-closer-outcome.png), [open Chat](meet-11/05-chat-after-move-outcome.png), [raw actions and observations](meet-11/live-evidence.json), and [literal output](meet-11/play.txt) retain the result.

The live Move closer used `talk_to(target,"chat",{approachOnly:true})`, the same action as the recovery button. A natural blocked route did not expose that button in these live windows. The final run logged no page errors and closed Chromium through its API. The two relevant cold world generations took 84.650 and 94.327 seconds. These assisted checks are not a blind player study or a pacing benchmark.

| Acceptance criterion | Automated evidence | Live evidence |
| --- | --- | --- |
| Reject a missing route before accepting Chat | Disconnected, crop-blocked, off-map, fence-blocked, and blocked resident-exit cases | No awake unreachable resident arose in the selected windows. |
| Reach a valid meeting | Stationary and slow-route simulation tests | Simon's Chat opened after a 79-minute moving-target visit. |
| Re-plan after movement | A target changes position and starts walking during approach | Simon moved through 57 samples; Luke also moved during recovery. |
| End Move closer in speech range | Completed approach followed by an actual Chat in simulation | Luke's approach ended at 68.08 units; Chat opened immediately. |
| Report failure when known | Route rejection at the same clock value; new blockage detected in the same frame | The live work refusal was prompt. The blocked-route panel itself remains unobserved live. |

The exact Day 3 and Day 6 historical routes remain unproved because their target positions were not recorded. The immediate blocked-route panel, resident-exit failure, and rendered recovery-button availability have regression coverage but no natural live observation here. I did not fabricate those states. All source and artifact hashes matched after the final browser closed.

I stopped only verified owned frozen-server PIDs `147920` and `155670` with SIGTERM. Port 8191 had no listener afterwards. The initial short-lived server exited with its launch shell. Ports 8080, 8081, and 8082 were untouched. The [final stop receipt](meet-11/server-stop.json) records the command, PID, worktree, and signal.

The following commands exited 0. These rendered receipts omit trailing whitespace only. The [command-receipts JSON](meet-11/command-receipts.json) retains the original bytes of their text output.

Earlier affected route checks:

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest --runInBand --runTestsByPath test/chat_routes.test.js test/chat_visits.test.js test/chat_guidance.test.js test/chat_availability.test.js test/chat_acceptance.test.js test/chat.test.js test/people_orders.test.js test/people_interactions.test.js test/week_fixes_2.test.js test/week_fixes_3.test.js test/week_fixes_4.test.js test/manager.test.js test/tasks.test.js test/pathfinding.test.js test/roads_tracks.test.js test/settlement_access.test.js test/work_visit_wear.test.js test/household_routines.test.js test/social_gifts.test.js test/food_routes.test.js test/forage_designation.test.js test/field_designation.test.js test/playtest_selection.test.js test/arrival_tasks.test.js test/fireside.test.js
```

```text

Test Suites: 25 passed, 25 total
Tests:       346 passed, 346 total
Snapshots:   0 total
Time:        25.798 s
Ran all test suites within paths "test/chat_routes.test.js", "test/chat_visits.test.js", "test/chat_guidance.test.js", "test/chat_availability.test.js", "test/chat_acceptance.test.js", "test/chat.test.js", "test/people_orders.test.js", "test/people_interactions.test.js", "test/week_fixes_2.test.js", "test/week_fixes_3.test.js", "test/week_fixes_4.test.js", "test/manager.test.js", "test/tasks.test.js", "test/pathfinding.test.js", "test/roads_tracks.test.js", "test/settlement_access.test.js", "test/work_visit_wear.test.js", "test/household_routines.test.js", "test/social_gifts.test.js", "test/food_routes.test.js", "test/forage_designation.test.js", "test/field_designation.test.js", "test/playtest_selection.test.js", "test/arrival_tasks.test.js", "test/fireside.test.js".
```

Final affected Chat and recovery checks:

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest --runInBand --runTestsByPath test/chat_routes.test.js test/chat_visits.test.js test/chat_guidance.test.js test/chat_availability.test.js test/chat_acceptance.test.js test/people_orders.test.js test/people_interactions.test.js test/week_fixes_2.test.js test/week_fixes_3.test.js test/week_fixes_4.test.js test/manager.test.js
```

```text

Test Suites: 11 passed, 11 total
Tests:       163 passed, 163 total
Snapshots:   0 total
Time:        35.759 s
Ran all test suites within paths "test/chat_routes.test.js", "test/chat_visits.test.js", "test/chat_guidance.test.js", "test/chat_availability.test.js", "test/chat_acceptance.test.js", "test/people_orders.test.js", "test/people_interactions.test.js", "test/week_fixes_2.test.js", "test/week_fixes_3.test.js", "test/week_fixes_4.test.js", "test/manager.test.js".
```

The final ESLint command produced no standard output or standard error:

```sh
npx eslint src/game/pathfinding.js src/game/conversation.js src/game/manager.js src/game/tasks.js src/game/player.js src/game/guidance.js src/components/opening_guidance.js test/chat_routes.test.js test/chat_visits.test.js test/week_fixes_2.test.js test/week_fixes_3.test.js test/chat_guidance.test.js
```

Final production build:

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build
```

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.0eb4578e4d7966ecdf1f.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.65 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.0eb4578e4d7966ecdf1f.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.3 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.48 MiB
      modules by path ./src/game/*.js 972 KiB 100 modules
      modules by path ./src/components/*.js 85.4 KiB 7 modules
      ./src/index.js + 66 modules 326 KiB [built] [code generated]
      ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss 129 KiB [built] [code generated]
  json modules 1.83 MiB
    ./src/data/event_types.json 16.4 KiB [built] [code generated]
    ./src/data/crops.json 80 bytes [built] [code generated]
    ./src/data/secret_activities.json 1.01 KiB [built] [code generated]
    ./src/data/conversation_lines.json 1.81 MiB [built] [code generated]

  WARNING in asset size limit: The following asset(s) exceed the recommended size limit (244 KiB).
  This can impact web performance.
  Assets:
    app.0eb4578e4d7966ecdf1f.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.0eb4578e4d7966ecdf1f.js

  WARNING in webpack performance recommendations:
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 42666 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 2527 ms
```

The final frozen-file checks exited 0. The source comparison printed nothing:

```sh
sha256sum --check shots/meet-11/artifact.sha256
sha256sum --check shots/meet-11/source.sha256
git diff --quiet f909eff -- src
```

```text
dist/COMMITHASH: OK
dist/LASTCOMMITDATETIME: OK
dist/VERSION: OK
dist/app.0eb4578e4d7966ecdf1f.js: OK
dist/app.0eb4578e4d7966ecdf1f.js.map: OK
dist/index.html: OK
dist/runtime.42ef496b93112205a055.js: OK
dist/runtime.42ef496b93112205a055.js.map: OK
dist/save-worker.js: OK
dist/save-worker.js.map: OK
dist/vendors.735462fcf6f21438b365.js: OK
dist/vendors.735462fcf6f21438b365.js.LICENSE.txt: OK
dist/vendors.735462fcf6f21438b365.js.map: OK
src/game/pathfinding.js: OK
src/game/conversation.js: OK
src/game/manager.js: OK
src/game/tasks.js: OK
src/game/player.js: OK
src/game/guidance.js: OK
src/components/opening_guidance.js: OK
```

Evidence checks passed: local report links, 23 PNG headers, evidence JSON, and the twelve-file source scope. An initial whitespace check found extra final blank lines in three evidence files. I removed them; their verbatim command output remains in the receipts JSON. The final staged whitespace check passed.

The [evidence validation output](meet-11/validation.txt) records the final documentation checks. The final `git diff --cached --check` exited 0 with no output. The report and evidence are committed separately from the frozen source commit named above.
