# Busy neighbours: return times

Implemented on `busy-return-9`, based on `65cf72ddd387ea93e0c49b8a6803c7f1ff8c2b55`. The final game describes the current activity and estimates the end of the current order when its remaining time is known. The nearby hint keeps its availability and short-route filters. When all nearby candidates are busy, it selects the earliest measurable return, including recovering chat patience.

`chatReadyAt` is a pure function in `src/game/chat_availability.js`. It reads measured work, meal and walking timers, construction effort, sleep fatigue and `patience().readyIn`. It combines patience recovery with the current obligation. Unknown orders, unmeasured needs, other conversations and further unmeasured tasks produce no estimate. Clock text uses the same formatter as the HUD. Sleep uses “tomorrow morning” or “this morning” when appropriate. Unknown people retain their anonymous labels.

The change touches four runtime files and two test files. All existing assertions remain unchanged. The only changes to the existing guidance test file are its import and two new selection tests. No copy or layout assertions were added.

## Acceptance evidence

Played `http://127.0.0.1:8185/?seed=13` in Chromium against `python3 scripts/serve-frozen.py dist --port 8185`. The actual world seed was 13. The player walked from camp to the visible households, then attempted Chat through each real person panel. Selection and speed used public UI actions; Chat used the actual button. Time advanced through the ordinary ticker at normal speed. No clock, needs, relationships, tasks or outcomes were assigned.

The game was saved through its own persistence service and continued after rebuilding. No seed changes or fabricated fixtures were used. The delivery browser loaded `app.8e025f26e3b689cf4cf2.js`. All four runtime sources match that artifact's source map. [Hashes](busy-return-9/frozen-sha256.txt) and the [source comparison](busy-return-9/frozen-source-match.txt) identify the frozen source. Runtime source stayed fixed throughout the delivery observations.

All times below are day 1 of spring. These names come from the read-only observer for identifying the people in this report. The player had not met them, so their literal refusals correctly say “They”. The HUD displays whole hours; the observer records game minutes.

| Person and activity | Attempt | Literal refusal | Stated time | First actual free time | Result |
| --- | --- | --- | --- | --- | --- |
| Hugh Seesi, smith working | 11:42am | They are working. Try again around 12pm. | Around 12pm; measured estimate 12:11pm | 12:11pm | Matched the measured estimate exactly to the recorded game minute. |
| Adam Thuson, walking with further tasks queued | 11:42am | They are walking. | None | 1:43pm | Correctly omitted an unknown return time. |
| Margaret Seesi, walking with further tasks queued | 11:42am | They are walking. | None | 1:43pm | Correctly omitted an unknown return time. |
| Hugh Seesi, next observed work order | 1:43pm | They are working. Try again around 1pm. | Around 1pm; measured estimate 1:45pm | 1:45pm | Matched again; the refusal disappeared when he became free. |

The frame observer recorded actual task transitions, needs and captured attention. All three people had no player chat cooldown. Their first free frames had no task, hunger, tiredness or captured attention. The ordinary availability function also returned no refusal for both walkers at the first stop. It returned no refusal for Hugh in the final repeat check, and the person panel contained zero refusal elements.

- [Hugh's noon refusal](busy-return-9/10-delivery-hugh-working.png), [repeat refusal](busy-return-9/16-hugh-return-check.png) and [free panel at 1:45pm](busy-return-9/17-hugh-free.png).
- [Adam's refusal](busy-return-9/11-delivery-adam-walking.png) and [free panel](busy-return-9/14-adam-free.png).
- [Margaret's refusal](busy-return-9/12-delivery-margaret-walking.png) and [free panel](busy-return-9/15-margaret-free.png).

The [final observation record](busy-return-9/observations-final.json) contains the exact timestamps and frame trace. No browser `pageerror` events were recorded.

## Tests and limits

The 13 estimate tests cover known remaining work, fatigue and hunger speed, unknown order length, resting chat slots, fractional patience cooldown, sleeping at night, prolonged exhaustion, meals, walking and construction. They also cover purity, unknown follow-on work and captured attention. The selection tests cover the earliest reachable return, patience recovery, hostile people, unknown durations and the existing short-walk filter.

The final affected run passed 84 tests in six files. A final estimate-fixture run passed all 13 tests after adding the recovery record's participant IDs. Earlier wider affected checks also passed, including 121 tests across eight files. No whole suite ran. This JavaScript repository has no typecheck command or TypeScript configuration; affected ESLint and the production compiler supplied the available static checks.

ESLint passed with one existing warning: unused `p` in `test/chat_guidance.test.js:61`. The production app compiled with three bundle-size warnings; its save worker compiled successfully. Dependencies were missing, so `npm ci` installed a private `node_modules` directory, measured at 336 MiB. Install duration was not captured. No paid services or additional models were used.

Sleep, physical rest, meals, patience recovery and the all-busy hint were not separately observed in this live seed-13 session. Their estimate and selection rules have unit coverage. Work can begin again after a brief free interval: an estimate describes the current obligation and does not reserve a conversation. The HUD's whole-hour wording is deliberately approximate.

## Retained failures and corrections

The first tests failed before implementation because the estimate module and selector did not exist. A new sleep fixture initially expected dawn despite enough fatigue to require later waking; the fixture was corrected. An existing tiredness assertion then caught an informational hint carrying an actionable `targetId`. The implementation now uses `personId` for that hint, preserving the existing assertion and Chat filter. A separate red test exposed waking estimates during the next night; the final function advances those estimates to morning.

The first live timing check polled snapshots too slowly. It missed brief free intervals between work batches and wrongly suggested the worker stayed continuously busy. A temporary experiment estimated the end of working hours instead. Frame recording rejected that assumption: Hugh became free at 11:41am while that experiment predicted 5pm. The final code restores the requested current-order estimate. [Initial observations](busy-return-9/observations-initial.json) and the [rejected shift experiment](busy-return-9/observations-shift-rejected.json) retain both results. The final two measured work estimates matched their actual free frames.

Four production builds were run because implementation corrections and the rejected timing experiment changed runtime source. Only the final artifact was used for delivery evidence. The final runtime artifact matches the earlier build before the shift experiment. Earlier failures and build receipts remain below; none are represented as passing delivery evidence.

The owned frozen server was PID 107370; its command and working directory were recorded while it ran. It had already exited with status 143 when explicit PID cleanup began. No signal was sent to a missing or replacement process. Chromium and its Node session were closed, and port 8185 no longer accepts connections. Ports 8080, 8081 and 8082 were not touched. No other branches were read, no delegation or stash was used, and no push was made. [Cleanup receipt](busy-return-9/cleanup.txt).

## Literal gate receipts

Every command below used the affected files explicitly. Jest used the first shared lock; builds used the second. Output is copied verbatim from each saved receipt. Expected red failures and rejected intermediate candidates are labelled separately from delivery checks.

### Expected initial red

Exit code: 1.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js test/chat_guidance.test.js 2>&1 | tee shots/busy-return-9/red.txt
```

```text
FAIL test/chat_guidance.test.js
  ● chooses the soonest reachable busy neighbour, including recovering patience

    TypeError: (0 , _guidance.soonestChatNeighbour) is not a function

      84 |   s.ecs.planner[sibling].task=["carry_home"]; // Unknown duration cannot win.
      85 |   s.chat={pairs:{[p+":"+other]:{resting:4,credit:.9}}}; // 0.6 hours to recover.
    > 86 |   expect(soonestChatNeighbour(s,p,[n,other,sibling])).toMatchObject({personId:other,readyAt:expect.closeTo(10.6/24)});
         |                              ^
      87 |   expect(openingGuidance(s)).toMatchObject({key:"neighbours_busy",targetId:other});
      88 |   s.ecs.relationships[other].known[p]={ring:"public",goodwill:-3,base:0};
      89 |   expect(soonestChatNeighbour(s,p,[n,other,sibling]).personId).toBe(n);

      at Object.<anonymous> (test/chat_guidance.test.js:86:30)

  ● keeps the short reachable-walk filter for a future chat hint

    TypeError: (0 , _guidance.soonestChatNeighbour) is not a function

      94 |   s.ecs.planner[n].task=["eat","grain"];s.ecs.planner[n].world.mealRemaining=.5/24;
      95 |   for(const tile of tiles)s.ecs.walkable[tile].speed=.1;
    > 96 |   expect(soonestChatNeighbour(s,p,[n])).toBeNull();
         |                              ^
      97 | });
      98 |

      at Object.<anonymous> (test/chat_guidance.test.js:96:30)

FAIL test/chat_availability.test.js
  ● Test suite failed to run

    Configuration error:

    Could not locate module game/chat_availability mapped as:
    /home/cp/code/tk-busy9/src/game/$1.

    Please check your configuration for these entries:
    {
      "moduleNameMapper": {
        "/game\/(.*)/": "/home/cp/code/tk-busy9/src/game/$1"
      },
      "resolver": undefined
    }

      1 | /* global it, expect */
      2 | import { peopleWorld } from "./support/people";
    > 3 | import { chatReadyAt } from "game/chat_availability";
        | ^
      4 | import { patience, recoverSlots } from "game/chat_patience";
      5 |
      6 | it("estimates known remaining work in game hours without changing the state", () => {

      at createNoMappedModuleFoundError (node_modules/jest-resolve/build/index.js:1322:17)
      at Object.<anonymous> (test/chat_availability.test.js:3:1)

Test Suites: 2 failed, 2 total
Tests:       2 failed, 11 passed, 13 total
Snapshots:   0 total
Time:        3.816 s
Ran all test suites matching test/chat_availability.test.js|test/chat_guidance.test.js.
```

### Intermediate failure: new sleep fixture required correction

Exit code: 1.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js test/chat_guidance.test.js 2>&1 | tee shots/busy-return-9/green.txt
```

```text
FAIL test/chat_availability.test.js
  ● estimates a sleeping neighbour's next morning from 2 o'clock

    expect(received).toBeCloseTo(expected)

    Expected: 0.25
    Received: 0.35

    Expected precision:    2
    Expected difference: < 0.005
    Received difference:   0.09999999999999998

      40 |   s.ecs.planner[n].world.feeling.tired = true;
      41 |   s.ecs.personable[n].tiredness = .9;
    > 42 |   expect(chatReadyAt(s,p,n)).toBeCloseTo((hour>=21?1:0)+6/24);
         |                              ^
      43 | });
      44 |
      45 | it("combines a task with the actual patience cooldown, including fractional recovery", () => {

      at test/chat_availability.test.js:42:30

Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 20 passed, 21 total
Snapshots:   0 total
Time:        1.623 s, estimated 4 s
Ran all test suites matching test/chat_availability.test.js|test/chat_guidance.test.js.
```

### Intermediate failure: preserve informational hint behavior

Exit code: 1.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js test/chat_guidance.test.js test/chat_visits.test.js test/chat_tiredness.test.js test/manager.test.js test/replay_findings.test.js test/replay2_findings.test.js test/chat_acceptance.test.js test/people_orders.test.js 2>&1 | tee shots/busy-return-9/affected-jest.txt
```

```text
FAIL test/chat_tiredness.test.js
  ● uses occupied cells consistently for starting, hints and free-cell predicates: 0

    expect(received).toBeUndefined()

    Received: "8"

      107 |   closeChat(s);chatRecord(s,p,n).resting=resting+1;
      108 |   expect(chatUnavailable(s,p,n)).toBeTruthy();
    > 109 |   expect(openingGuidance(s).targetId).toBeUndefined();
          |                                       ^
      110 |   expect(openChat(s,p,n)).toBe(false);
      111 | });
      112 |

      at test/chat_tiredness.test.js:109:39

  ● uses occupied cells consistently for starting, hints and free-cell predicates: 0.5

    expect(received).toBeUndefined()

    Received: "8"

      107 |   closeChat(s);chatRecord(s,p,n).resting=resting+1;
      108 |   expect(chatUnavailable(s,p,n)).toBeTruthy();
    > 109 |   expect(openingGuidance(s).targetId).toBeUndefined();
          |                                       ^
      110 |   expect(openChat(s,p,n)).toBe(false);
      111 | });
      112 |

      at test/chat_tiredness.test.js:109:39

  ● uses occupied cells consistently for starting, hints and free-cell predicates: 0.8

    expect(received).toBeUndefined()

    Received: "8"

      107 |   closeChat(s);chatRecord(s,p,n).resting=resting+1;
      108 |   expect(chatUnavailable(s,p,n)).toBeTruthy();
    > 109 |   expect(openingGuidance(s).targetId).toBeUndefined();
          |                                       ^
      110 |   expect(openChat(s,p,n)).toBe(false);
      111 | });
      112 |

      at test/chat_tiredness.test.js:109:39


Test Suites: 1 failed, 8 passed, 9 total
Tests:       3 failed, 115 passed, 118 total
Snapshots:   0 total
Time:        25.169 s
Ran all test suites matching test/chat_availability.test.js|test/chat_guidance.test.js|test/chat_visits.test.js|test/chat_tiredness.test.js|test/manager.test.js|test/replay_findings.test.js|test/replay2_findings.test.js|test/chat_acceptance.test.js|test/people_orders.test.js.
```

### Initial lint

Exit code: 0.

```sh
set -o pipefail && npx eslint src/game/chat_availability.js src/game/manager.js src/game/guidance.js src/game/time.js test/chat_availability.test.js test/chat_guidance.test.js 2>&1 | tee shots/busy-return-9/eslint.txt
```

```text

/home/cp/code/tk-busy9/test/chat_guidance.test.js
  61:25  warning  'p' is assigned a value but never used  no-unused-vars

✖ 1 problem (0 errors, 1 warning)

```

### Intermediate build before hint correction

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate-2.lock npm run build 2>&1 | tee shots/busy-return-9/build.txt
```

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.fa0ebf7a43591a9f12f4.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.64 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.fa0ebf7a43591a9f12f4.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.3 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 968 KiB 100 modules
      modules by path ./src/components/*.js 85.3 KiB 7 modules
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
    app.fa0ebf7a43591a9f12f4.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.fa0ebf7a43591a9f12f4.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 39877 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1566 ms
```

### Wider affected checks; eight matched files, opening.test.js pattern matched no file

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js test/chat_guidance.test.js test/chat_tiredness.test.js test/chat.test.js test/chat_row_rules.test.js test/chat_travel.test.js test/campfire_visits.test.js test/player_day.test.js test/opening.test.js 2>&1 | tee shots/busy-return-9/affected-jest-rerun.txt
```

```text

Test Suites: 8 passed, 8 total
Tests:       121 passed, 121 total
Snapshots:   0 total
Time:        10.18 s
Ran all test suites matching test/chat_availability.test.js|test/chat_guidance.test.js|test/chat_tiredness.test.js|test/chat.test.js|test/chat_row_rules.test.js|test/chat_travel.test.js|test/campfire_visits.test.js|test/player_day.test.js|test/opening.test.js.
```

### Expected red: exhaustion crosses the next night

Exit code: 1.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js 2>&1 | tee shots/busy-return-9/red-night-boundary.txt
```

```text
FAIL test/chat_availability.test.js
  ● does not predict waking during the next night after prolonged exhaustion

    expect(received).toBeCloseTo(expected)

    Expected: 1.25
    Received: 0.9166666666666666

    Expected precision:    2
    Expected difference: < 0.005
    Received difference:   0.33333333333333337

      75 |   s.days=6/24;s.ecs.planner[n].task=["sleep"];
      76 |   s.ecs.personable[n].tiredness=2.1;
    > 77 |   expect(chatReadyAt(s,p,n)).toBeCloseTo(1+6/24);
         |                              ^
      78 | });
      79 |
      80 | it("uses the measured meal timer and rejects a missing timer", () => {

      at Object.<anonymous> (test/chat_availability.test.js:77:30)

Test Suites: 1 failed, 1 total
Tests:       1 failed, 11 passed, 12 total
Snapshots:   0 total
Time:        1.337 s
Ran all test suites matching test/chat_availability.test.js.
```

### Affected checks after night correction

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js test/chat_guidance.test.js test/chat_tiredness.test.js test/intro.test.js test/first_run.test.js 2>&1 | tee shots/busy-return-9/affected-jest-final.txt
```

```text

Test Suites: 5 passed, 5 total
Tests:       48 passed, 48 total
Snapshots:   0 total
Time:        3.955 s, estimated 5 s
Ran all test suites matching test/chat_availability.test.js|test/chat_guidance.test.js|test/chat_tiredness.test.js|test/intro.test.js|test/first_run.test.js.
```

### Lint after night correction

Exit code: 0.

```sh
set -o pipefail && npx eslint src/game/chat_availability.js src/game/manager.js src/game/guidance.js src/game/time.js test/chat_availability.test.js test/chat_guidance.test.js 2>&1 | tee shots/busy-return-9/eslint-final.txt
```

```text

/home/cp/code/tk-busy9/test/chat_guidance.test.js
  61:25  warning  'p' is assigned a value but never used  no-unused-vars

✖ 1 problem (0 errors, 1 warning)

```

### Build after night correction; runtime identical to delivery artifact

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate-2.lock npm run build 2>&1 | tee shots/busy-return-9/build-final.txt
```

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.8e025f26e3b689cf4cf2.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.64 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.8e025f26e3b689cf4cf2.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.3 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 968 KiB 100 modules
      modules by path ./src/components/*.js 85.3 KiB 7 modules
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
    app.8e025f26e3b689cf4cf2.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.8e025f26e3b689cf4cf2.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 33131 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1577 ms
```

### Rejected shift-end assumption: this expected value is not a delivery requirement

Exit code: 1.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js 2>&1 | tee shots/busy-return-9/red-trade-hours.txt
```

```text
FAIL test/chat_availability.test.js
  ● estimates the end of working hours when a tradesperson repeats short work batches

    expect(received).toBeCloseTo(expected)

    Expected: 0.7083333333333334
    Received: 0.42708333333333337

    Expected precision:    2
    Expected difference: < 0.005
    Received difference:   0.28125

      83 |   s.ecs.planner[n].world.profession={trade:"smith",workplaceId:"forge"};
      84 |   s.ecs.planner[n].world.workRemaining=.25/24;
    > 85 |   expect(chatReadyAt(s,p,n)).toBeCloseTo(17/24);
         |                              ^
      86 | });
      87 |
      88 | it("uses the measured meal timer and rejects a missing timer", () => {

      at Object.<anonymous> (test/chat_availability.test.js:85:30)

Test Suites: 1 failed, 1 total
Tests:       1 failed, 12 passed, 13 total
Snapshots:   0 total
Time:        0.889 s, estimated 1 s
Ran all test suites matching test/chat_availability.test.js.
```

### Intermediate shift experiment checks; browser later rejected the assumption

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js test/chat_guidance.test.js test/chat_tiredness.test.js test/chat_visits.test.js test/manager.test.js test/campfire_visits.test.js 2>&1 | tee shots/busy-return-9/affected-jest-trade-fix.txt
```

```text

Test Suites: 6 passed, 6 total
Tests:       84 passed, 84 total
Snapshots:   0 total
Time:        4.374 s
Ran all test suites matching test/chat_availability.test.js|test/chat_guidance.test.js|test/chat_tiredness.test.js|test/chat_visits.test.js|test/manager.test.js|test/campfire_visits.test.js.
```

### Intermediate shift experiment lint

Exit code: 0.

```sh
set -o pipefail && npx eslint src/game/chat_availability.js src/game/manager.js src/game/guidance.js src/game/time.js test/chat_availability.test.js test/chat_guidance.test.js 2>&1 | tee shots/busy-return-9/eslint-candidate.txt
```

```text

/home/cp/code/tk-busy9/test/chat_guidance.test.js
  61:25  warning  'p' is assigned a value but never used  no-unused-vars

✖ 1 problem (0 errors, 1 warning)

```

### Intermediate shift experiment build, rejected

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate-2.lock npm run build 2>&1 | tee shots/busy-return-9/build-candidate.txt
```

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.8375a6d0cff58280de88.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.64 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.8375a6d0cff58280de88.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.3 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 968 KiB 100 modules
      modules by path ./src/components/*.js 85.3 KiB 7 modules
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
    app.8375a6d0cff58280de88.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.8375a6d0cff58280de88.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 22720 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 938 ms
```

### Delivery affected checks

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js test/chat_guidance.test.js test/chat_tiredness.test.js test/chat_visits.test.js test/manager.test.js test/campfire_visits.test.js 2>&1 | tee shots/busy-return-9/affected-jest-delivery.txt
```

```text

Test Suites: 6 passed, 6 total
Tests:       84 passed, 84 total
Snapshots:   0 total
Time:        5.328 s
Ran all test suites matching test/chat_availability.test.js|test/chat_guidance.test.js|test/chat_tiredness.test.js|test/chat_visits.test.js|test/manager.test.js|test/campfire_visits.test.js.
```

### Delivery lint

Exit code: 0.

```sh
set -o pipefail && npx eslint src/game/chat_availability.js src/game/manager.js src/game/guidance.js src/game/time.js test/chat_availability.test.js test/chat_guidance.test.js 2>&1 | tee shots/busy-return-9/eslint-delivery.txt
```

```text

/home/cp/code/tk-busy9/test/chat_guidance.test.js
  61:25  warning  'p' is assigned a value but never used  no-unused-vars

✖ 1 problem (0 errors, 1 warning)

```

### Delivery production build

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate-2.lock npm run build 2>&1 | tee shots/busy-return-9/build-delivery.txt
```

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.8e025f26e3b689cf4cf2.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.64 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.8e025f26e3b689cf4cf2.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.3 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 968 KiB 100 modules
      modules by path ./src/components/*.js 85.3 KiB 7 modules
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
    app.8e025f26e3b689cf4cf2.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.8e025f26e3b689cf4cf2.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 29609 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 903 ms
```

### Final participant-ID fixture check

Exit code: 0.

```sh
set -o pipefail && flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_availability.test.js 2>&1 | tee shots/busy-return-9/estimate-fixture-final.txt
```

```text
Test Suites: 1 passed, 1 total
Tests:       13 passed, 13 total
Snapshots:   0 total
Time:        0.984 s, estimated 1 s
Ran all test suites matching test/chat_availability.test.js.
```

### Final fixture lint

Exit code: 0.

```sh
set -o pipefail && npx eslint test/chat_availability.test.js 2>&1 | tee shots/busy-return-9/estimate-fixture-eslint.txt
```

```text
```

Source-map comparison, all runtime files:

```text
src/game/guidance.js matches frozen artifact
src/game/manager.js matches frozen artifact
src/game/chat_availability.js matches frozen artifact
src/game/time.js matches frozen artifact
```

Cleanup receipt:

```text
Owned server PID: 107370
Previously verified cwd: /home/cp/code/tk-busy9
Previously verified command: python3 scripts/serve-frozen.py dist --port 8185
Cleanup first found /proc/107370/cwd absent; no signal was sent.
Server tool session 97608 returned exit code 143. Cause of earlier termination was not determined.
PID absent; port 8185 connect_ex result: 111 (not listening).
Chromium closed; Node observer session 25389 exited with code 0.
```
