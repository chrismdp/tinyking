# TinyKing late shelter check diagnosis

The late shelter check is flaky and already fails on `bf775ce`. The unchanged `706da62` build failed once and passed 26/26 once. The baseline failed the same shelter check once; its second attempt stopped earlier at a gift refusal. The tired filler commits are not necessary to reproduce the shelter failure. CPU load was not isolated. This commit changes only this report.

## Runs

Evidence directory: `/tmp/tk-diagnose-7-706da62`. Each subdirectory contains `receipt.json`, `playtest.log`, `playtest-report.json`, server output and screenshots.

### 706da62, run 1

Exit status: 1. Passed 25 of 26 emitted checks. Started `2026-11-28T13:54:37Z`; finished `2026-11-28T14:16:28Z`.

Every FAIL line, verbatim:

```text
FAIL logs are delivered and a lean-to finishes - {"seconds":300.566,"gameHours":28}
```

### bf775ce, run 1

Exit status: 1. Passed 25 of 26 emitted checks. Started `2026-11-28T14:16:28Z`; finished `2026-11-28T14:36:53Z`.

Every FAIL line, verbatim:

```text
FAIL logs are delivered and a lean-to finishes - {"seconds":300.781,"gameHours":28}
```

### 706da62, run 2

Exit status: 0. Passed 26 of 26 emitted checks. Started `2026-11-28T14:36:53Z`; finished `2026-11-28T14:49:11Z`.

FAIL lines: none. The shelter result was:

```text
PASS logs are delivered and a lean-to finishes - {"seconds":42.822,"gameHours":4}
```

### bf775ce, run 2

Exit status: 1. Passed 16 of 17 emitted checks. Started `2026-11-28T14:49:11Z`; finished `2026-11-28T15:02:14Z`.

Every FAIL line, verbatim:

```text
FAIL the playtest ran to the end - "page.waitForFunction: Timeout 180000ms exceeded."
```

This attempt did not reach the six-hour observation or the late shelter check. Its saved failure snapshot showed a failed `give_gift` order for `w5_3-social-96`, with `giftItem` still held by the player. The recipient had `feeling.hungry: true`. The UI said they needed a meal. The driver waited for the gift receipt until its existing 180-second limit expired.

## Cause

The driver starts the late gathering phase without establishing that the player has rested. Its `discoverTimber` helper returns at `scripts/acceptance-selection.js:364` when known permitted standing trees yield enough logs. Its rest check occurs later, at line 374. The failed first pair took the early return with 238 logs of standing timber and tiredness 1.6893648637201097, above that rest check's .9 threshold.

The first pair recorded identical energy, 36.87274656523436, before the late chopping. Their introduction also occurred on the same game day, with identical player and NPC positions. Both passed the early shelter, conversation, actual gift delivery, six-hour observation, field and stockpile checks.

The passing candidate repetition delivered its gift near midnight, on day 1.0138888888888888. The failed pair delivered theirs near midday, on day 1.4916666666667413. The following six-hour observation therefore covered different parts of the day. The passing run's final shelter frame explicitly reports overnight rough sleep and 75 recovered energy. Its later timber survey recorded 75.26666666666536 energy and .4866056970534371 tiredness. The shelter then finished in 42.822 seconds, and the HUD showed 27 energy remaining. This supports incidental overnight rest as the difference between the successful and failed preparations.

The later shelter loop at `scripts/playtest.js:769` only ends unsolicited chats and waits. It orders no care. Existing rules in `src/game/energy.js` stop physical work at zero energy, treat an unfinished non-rest order as staying awake, and force rest after a missed night. The two failing shelter screenshots show the missed-night message and the player sleeping with 43 energy at 4pm on Day 4. The wait therefore includes recovery as well as delivery and construction.

The driver, its selection helpers, energy rules, construction rules and simulation clock are identical between these two commits. No `src/` or driver edits were made during the comparison. The brief conditioned the regression fix on the candidate failing while the baseline passed. The baseline also failed, so the conditional regression fix did not apply. No fixed build or new game-logic test was created. The four required comparison runs use the original code.

The saved observations compare as follows. Values in this table are rounded.

| Run | Gift receipt day | Later timber survey day | Energy | Tiredness |
| --- | ---: | ---: | ---: | ---: |
| 706da62-1 | 1.491667 | 1.745833 | 36.872747 | 1.689365 |
| bf775ce-1 | 1.491667 | 1.746528 | 36.872747 | 1.689365 |
| 706da62-2 | 1.013889 | 1.269444 | 75.266667 | 0.486606 |
| bf775ce-2 | Not observed | Not reached | Not reached | Not reached |

The exact first blocked task and the site's delivery/work totals at the deadline were not saved by the existing driver. The rest-preparation defect and the missed-night outcome are supported by saved observations and code. These runs do not isolate CPU load from wall-clock timing or the shared scenario's care requirements.

## Controls and verification

Candidate source and artifact: `706da626f9ebb2920f2e10579d302fdf2dba69a8`. Baseline source and artifact: `bf775cefc16437d1174f0673442c7598be9cd5e5`. The runner checked the served `COMMITHASH` before each attempt. Game source, driver source and build output stayed frozen throughout their browser runs.

Both production builds exited 0. Each run serves its corresponding frozen `dist` with `python3 scripts/serve-frozen.py dist --port 8184`, then executes the original full driver without an overall timeout:

```sh
CHROME=/home/cp/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome PLAYTEST_OUT=/tmp/tk-diagnose-7-706da62/706da62-1 npm run playtest -- http://localhost:8184/
```

The command above is the first attempt. The other output directories are `bf775ce-1`, `706da62-2` and `bf775ce-2`, with the corresponding checkout as the working directory. Runs alternate candidate, baseline, candidate, baseline. Servers and browsers run serially. Server PIDs and exits, commit identities, full logs, JSON reports and screenshots live in each run's evidence directory. Only the runner's saved server PIDs are terminated.

The candidate had its own existing `node_modules` (336 MiB). The baseline was built in the requested `diag-base` worktree with a private `npm ci` install (1,056 packages, 14 seconds). Its world files were a separate read-only copy. Both world copies had SHA-256 `43fc68e5e53f128804a556be8788f1d66f9a7593dedb5aa650e104311b718338` for `worlds/v1/2026-W48.json.gz`. All observed games used served seed 13.

The affected Jest gate passed under `/tmp/27agents-gate.lock`: 161 suites, 1,643 tests, one snapshot. The JavaScript source files changed between the tested commits passed ESLint. No separate typecheck command is configured in this JavaScript repository. The full Jest suite was not run. The cleanup receipt is `/tmp/tk-diagnose-7-706da62/cleanup.json`.

The affected Jest gate overlapped the first candidate run for 117 seconds. The baseline build also overlapped that run's start. Later runs have no build or test commands started by this worker. This shared host was not a controlled CPU-load experiment.

The comparison runner exited 0 after saving the four individual playtest exit statuses. Owned server PIDs 24576, 27949, 32118 and 33903 all exited after PID-specific termination. The diagnostic worktree `/home/cp/code/tk-diag-base` and branch `diag-base` were removed. Only port 8184 was used. No push or delegation occurred. The orchestration script is preserved as `/tmp/tk-diagnose-7-706da62/runner.py`.

## Literal gate output

### Candidate production build

Command: `flock -w 7200 /tmp/27agents-gate-2.lock npm run build`. Exit status: 0.

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.a99967d5464405c00839.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.63 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.a99967d5464405c00839.js 2.68 MiB 3 auxiliary assets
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
    app.a99967d5464405c00839.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (128 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.a99967d5464405c00839.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 18732 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 766 ms
```

### Baseline production build (cwd: /home/cp/code/tk-diag-base)

Command: `flock -w 7200 /tmp/27agents-gate-2.lock npm run build`. Exit status: 0.

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.ca2dafd26173af46bb81.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.67f5ab9c200a0caba974.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.63 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.67f5ab9c200a0caba974.js 962 KiB app.ca2dafd26173af46bb81.js 2.68 MiB 3 auxiliary assets
  orphan modules 481 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.29 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 962 KiB 99 modules
      modules by path ./src/components/*.js 84.7 KiB 7 modules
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
    app.ca2dafd26173af46bb81.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (128 KiB)
    vendors.67f5ab9c200a0caba974.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.67f5ab9c200a0caba974.js
        app.ca2dafd26173af46bb81.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 29589 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1985 ms
```

### Affected Jest gate

Command: `flock -w 7200 /tmp/27agents-gate.lock npx jest --changedSince=bf775ce`. Exit status: 0.

```text
{"childExtras":false,"before":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]},"after":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]}}
{"childExtras":true,"before":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]},"after":{"interest":3,"eligible":2,"knownChecks":21,"choices":[["visit","alice","fay"],["visit","ben","beth"],["play","child-a","child-b"],["play","child-c","child-d"]]}}

Test Suites: 161 passed, 161 total
Tests:       1643 passed, 1643 total
Snapshots:   1 passed, 1 total
Time:        117.104 s
Ran all test suites related to changed files.
```

### Affected ESLint gate

Command: `npx eslint src/game/chat_patience.js src/game/chat.js src/game/campfire_visits.js src/components/chat_panel.js src/components/chat_presentation.js`. Exit status: 0.

The command produced no stdout or stderr.

The final default `git diff --cached --check` returned 2 for four trailing spaces inside the verbatim webpack output above. Those spaces are retained to preserve the requested literal gate output. The diagnostic output is `/tmp/tk-diagnose-7-706da62/report-whitespace.log`; this is report formatting, with no runtime source change.

With those literal trailing spaces allowed, `git -c core.whitespace=-blank-at-eol diff --cached --check` exited 0 with no output.
