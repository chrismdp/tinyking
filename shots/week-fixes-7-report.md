# Week fixes 7: visible tiredness cells

Branch: `week-fixes-7`. Base: `bf775cefc16437d1174f0673442c7598be9cd5e5`.
Implementation: `d8627042f76e9ae3fff4fa560f1cb27fc1282509`.
Regression commit: `97b61e1`.

## Changes

The player's tiredness no longer reduces the row, lowers its starting minimum or ends a chat. Removed the `tired` closing reason and both panel notices. Energy remains the player's visible daily budget.

The other person's tiredness seeds locked `kind: "tired"` icons before the opening line. Each icon has a yawn glyph, the label Tired, and a hover/click explanation. These icons use actual row cells. They cannot match, score or pop. Pending answers preserve them alongside grievances. Saves carry them in the active chat's existing row and playback snapshots.

The relationship sets the usual row size. Above 1.2 tiredness, fillers leave half the usual size usable, rounded down. Above 1.8, they leave two usable cells. Threshold comparisons remain strict. If regard falls during a chat, the visible maximum retains the existing fillers and at least two cells beyond them. Fillers disappear at closing and do not also become spent patience. Spoken icons and grievances keep their existing recovery cost.

| Usual row | At or below 1.2 | Above 1.2 through 1.8 | Above 1.8 |
| --- | --- | --- | --- |
| 6 | 0 fillers, 6 usable | 3 fillers, 3 usable | 4 fillers, 2 usable |
| 9 | 0 fillers, 9 usable | 5 fillers, 4 usable | 7 fillers, 2 usable |
| 12 | 0 fillers, 12 usable | 6 fillers, 6 usable | 10 fillers, 2 usable |

Updated `docs/conversations.md` and `docs/social.md` to describe the occupied cells, starting minimum, persistence and player energy rule.

## Every patience caller

Audited every `patience()` call with `rg -n 'patience\(' src`.

- `chat.js`: preview and row-full checks count `row.length + resting` against the visible maximum. Opening seeds fillers before selection. Opening gates use `free` and `minimum`. Closing excludes Tired fillers from recovery cost. Removed the maximum-of-two closing rule.
- `chat_facts.js`: `free_cells_at_least` already subtracts the actual row and resting cells once. No extra filler subtraction is needed.
- `guidance.js`: both heard-needs and nearby-person gates already compare `free` with `minimum`.
- `manager.js`: `chatUnavailable` already compares `free` with `minimum`. Its early `feeling.tired` refusal is unchanged.
- `campfire_visits.js`: replaced the hard-coded three-cell entry gate with `free >= minimum`.
- `chat_panel.js`: the board counts actual cells and resting slots. Removed the old tiredness notice and closing copy.
- `person_panel.js`, `village_customs.js`, `favour_requests.js`: their free-slot displays and entry gates use the updated values without another budget.

## New player-facing strings, complete list

1. `Tired`
2. `Tired: they are tired and do not want a long chat. This cell cannot match and stays until the chat ends.`

The same explanation serves hover and click. There are no new authored conversation lines. The internal icon kind is `tired`.

## Test evidence

Tests came first. The first narrow run failed with 12 failing tests and 51 passing tests across three files. It reproduced the player cap, absent NPC fillers and inconsistent entry gates. Existing tests changed only to replace the old player-cap expectations and add the evening-caller regression.

During implementation, two new fixture issues needed correction: an Intimate bond needed a disposition that permits it, and repeated answers could not continue after a legitimate row-full close. The final save regression instead matches several ordinary pairs before saving, then makes one required answer overflow. It keeps all locked cells and tests the closing recovery cost. A further failing regression demonstrated that falling regard could remove the two-cell usable floor. The implementation now retains that floor.

The final narrow command was:

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_tiredness.test.js test/chat.test.js test/campfire_visits.test.js
```

```text
Test Suites: 3 passed, 3 total
Tests:       64 passed, 64 total
Snapshots:   0 total
Time:        2.765 s, estimated 3 s
Ran all test suites matching test/chat_tiredness.test.js|test/chat.test.js|test/campfire_visits.test.js.
```

`test/chat_tiredness.test.js` covers strict thresholds across six-, nine- and twelve-cell rows, rested rows without fillers, opening snapshots before player choice, earlier row-full closure, nonmatching previews and playback, saves with grievances, required-answer overflow, required openings with spent patience, falling regard, entry hints and free-cell predicates, and the unchanged early rest refusal. `test/chat.test.js` covers the full row and continued conversation across both player thresholds. No tests assert layout or wording.

ESLint passed with no output for all changed JavaScript source and test files. `git diff --check` passed. This JavaScript repository has no separate typecheck command. The production build compiled both application and save-worker code.

## Affected gate: literal output

Command (exit 0):

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --changedSince=bf775ce > shots/week-fixes-7-affected.log 2>&1
```

```text
{"childExtras":false,"before":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]},"after":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]}}
{"childExtras":true,"before":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]},"after":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]}}

Test Suites: 161 passed, 161 total
Tests:       1643 passed, 1643 total
Snapshots:   1 passed, 1 total
Time:        165.019 s
Ran all test suites related to changed files.
```

The affected import graph selected 161 suites. No whole-suite command was run. No module-graph exception was needed.

## Production build: literal output

Command (exit 0):

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build > shots/week-fixes-7-build.log 2>&1
```

```text
> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.0bd35427290ef5b5cb94.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.63 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.0bd35427290ef5b5cb94.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.29 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 962 KiB 99 modules
      modules by path ./src/components/*.js 84.8 KiB 7 modules
      ./src/index.js + 66 modules 326 KiB [built] [code generated]
      ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss 128 KiB [built] [code generated]
  json modules 1.83 MiB
    ./src/data/event_types.json 16.4 KiB [built] [code generated]
    ./src/data/crops.json 80 bytes [built] [code generated]
    ./src/data/secret_activities.json 1.01 KiB [built] [code generated]
    ./src/data/conversation_lines.json 1.81 MiB [built] [code generated]

  WARNING in asset size limit: The following asset(s) exceed the recommended size limit (244 KiB).
  This can impact web performance.
  Assets:
    app.0bd35427290ef5b5cb94.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (128 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.0bd35427290ef5b5cb94.js

  WARNING in webpack performance recommendations:
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 56257 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 2419 ms
```

## Setup and real play

`npm ci` ran first inside this worktree. It installed 1,056 packages in 10 seconds and reported Babel peer/engine warnings and 18 moderate vulnerabilities. No dependency changes or links to another checkout were made.

`npm run build-world -- --seed 13` built the ready-made world in 91.745 seconds. Then `npx webpack serve --config webpack.dev.js --port 8176` served it. Chromium used `/home/cp/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome` with `--use-gl=angle --use-angle=swiftshader`. The browser opened `http://localhost:8176/` without a seed parameter. Read-only observations confirmed `travel.seed === 13` and `world.climate.seed === 13`.

All actions used visible buttons and mouse clicks. Reads of `window.tinyking` selected and recorded observations. No game state was assigned and no simulation function was called. The full play test and storyboard were not run. Source stayed frozen during play after the implementation checks.

The rested opening with Geoffrey Jobari used a six-cell row, two spoken icons, four free cells and no Tired cells. Player tiredness was 0.5226981970534423, and Geoffrey's was 0.16666666666666666. [Rested chat](week-fixes-7-rested-chat.png).

The player then ordered a shelter through the visible Build shelter button. The unfinished frame waited for its four logs. This ordinary pending order kept the player awake through the night. Player energy stayed around 74 while tiredness rose naturally.

At 4pm on day 2 (`days = 1.6812500000001043`), the player chatted with Aldith Thuson. Player tiredness was 1.647698197053443, above the old 1.2 threshold. Energy was 73.58941323189988, displayed as 74. Aldith's tiredness was 0.5166666666666667 and her bond was Public, goodwill 0. The row kept all six cells, with two occupied and four free. The old rule would have reduced this row to three cells. [Tired player opening](week-fixes-7-tired-player-opening.png).

The player said “A day for a short chat, I think.” Aldith replied “Very well.” The chat remained open with four choices, six row cells, two occupied cells and four free cells. `endReason` was absent. The paused game day stayed unchanged. [Tired player after a reply](week-fixes-7-tired-player-continues.png).

No available NPC reached the filler threshold during this play. The highest NPC tiredness in the recorded checks was 0.9112390423045116 on the first evening. At the final chat, all 42 other local people were below 1.2. Their maximum tiredness was 0.5166666666666667. The row contained six rendered cells and zero Tired cells, and the chat remained open. The browser recorded no page errors. I did not create a tired NPC or alter a needs flag to obtain an image. There is no live filler screenshot. The threshold/opening regression at `test/chat_tiredness.test.js:25`, persistence/nonmatching regression at line 51, and earlier row-full regression at line 38 supply that evidence instead.

The first selector for the recenter button used its visible text rather than its accessible name. I interrupted that pending selector and clicked the actual Recenter on you button. Two mistyped REPL expressions failed before execution. These driver errors changed no game state and did not replace any evidence.

## Limits and findings

The live filler observation remains unproved. The feature's label and glyph compiled successfully, and the regression tests cover its behavior. The requested fallback applies because no available person naturally reached the thresholds. The build emitted three bundle-size/performance warnings. Dependency installation reported the warnings and vulnerabilities recorded above. Nothing was pushed, and ports 8080, 8081 and 8082 were untouched. Only the owned browser and the server process verified in this worktree were stopped.

Things found that should not exist:

- NPC rest begins above 0.9 tiredness (`src/game/simulation.js:99`), below the filler threshold of 1.2. The unchanged refusal therefore makes filler chats difficult to encounter in ordinary play. This limits visual evidence, despite the passing behavior tests.
- Player collapse still depends on invisible tiredness above 1.8 (`src/game/energy.js:72`), independently of the energy strip. This is another hidden tiredness rule outside the conversation scope, so I left it unchanged.
