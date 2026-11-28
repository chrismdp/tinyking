# TinyKing build 17: keep the home goal visible

Built on branch `build-17` from `d719c20`, inside `/home/cp/code/tk-build-17`.

The Journal and activity strip now retain a “Your lean-to” card throughout material gathering and other orders. It shows logs delivered against the requirement, minutes of work remaining, and Resume building when the build is interrupted or waiting. An active build shows its phase. Completing the shelter removes the unfinished card.

## Changes

- Added `constructionGoal` in `src/game/construction.js`. It reads the player's unfinished site independently of the current order. It uses the stage's material and work requirements, including upgrades.
- Added one shared card in `src/components/status_strip.js` for the Journal and strip. Resume uses the existing public `choose_job` action and the existing site. The Journal reserves room above the expanded strip through scoped styles in `src/style.scss`.
- Added seven business-logic tests in `test/construction_goal.test.js`. They cover no site, finished construction, missing logs during another order, all logs delivered, active and interrupted work, waiting recovery, ownership, upgrades, and actual timber/movement/build order replacement. Existing tests are unchanged. No tests cover copy or layout.

No chat, task, manager or pathfinding files changed. No new persistent state or save format was needed.

## Live acceptance evidence

I played one real seed-13 game served from the frozen production build at `http://127.0.0.1:8203/?seed=13`. The actor was William Clebasi, `terrain5_3-person-4145`. Construction stayed at site `terrain5_3-4152` throughout. The session ran from Day 1, 09:00 (`0.375`) to 16:29 (`0.6868055555555544`).

All orders used public `ui.actions`. Resume controls and the Journal toggle were clicked. Read-only snapshots and existing placement, path and timber permission helpers assisted selection on discovered ground. There were no fixtures, inventory/position/result edits, manual simulation ticks, game reloads, calendar extensions or speed acceleration. Observer pauses used the public action. History generation took 89.631 seconds after choosing a new game.

| Criterion | Observed result | Screenshot |
| --- | --- | --- |
| No unfinished site | Both cards were absent before placement. | [Before construction](build-17/01-before-site.png) |
| Missing materials | Both cards showed `0/4 logs delivered`, `120m work left`, Needs logs and Resume building. | [Site requirements](build-17/02-site-needs-logs.png) |
| Another order runs | Choosing the three-log tree replaced the build order with Chop wood. Both home cards remained. | [Timber order](build-17/03-timber-order-keeps-home.png) |
| Timber reaches camp | The timber order finished. Both cards still offered Resume building. | [After first timber delivery](build-17/04-timber-delivered-resume.png) |
| Strip gives a next action | Clicking Resume in the strip delivered three logs to the same site. While the build waited for one more, both cards showed `3/4`, `120m work left` and Resume building. | [One log short](build-17/05-partial-logs-next-action.png) |
| Phone strip remains usable | At 390×664, the strip kept its counters and Resume control visible below the Journal. | [Phone](build-17/06-partial-logs-phone.png) |
| Further gathering keeps progress | Another timber delivery left `3/4` at the site and offered Resume. | [Second timber delivery](build-17/07-more-timber-delivered-resume.png) |
| All materials delivered | Clicking the Journal's Resume control reached `4/4 logs delivered`, `120m work left`, Ready to build. | [Materials ready](build-17/08-all-logs-or-waiting.png) |
| Work progresses | The active build showed Building, `4/4` and `119m work left`, without a redundant Resume button. | [Work underway](build-17/09-work-in-progress.png) |
| Movement keeps work | Move here replaced the build order. The same site's material and work totals stayed unchanged; both cards showed Building paused and Resume building. | [Work retained](build-17/10-work-paused-keeps-progress.png) |
| Construction finishes | Clicking Resume again completed the same lean-to. Construction and both unfinished cards disappeared. The Journal showed the completed home and bed milestone. | [Finished home](build-17/11-finished-home.png) |

The [read-only frame evidence](build-17/evidence.json), [play driver](build-17/play.cjs), [browser setup](build-17/browser.cjs) and [literal live output](build-17/feature-play.txt) preserve the actions and observations. No uncaught browser page errors were recorded.

## Verification receipts

The [command receipts](build-17/command-receipts.json) retain literal output and exit codes, including interrupted runs and the supplementary driver failure. Output below and `build.txt` remove trailing spaces only. Exact output remains in the JSON receipts.

### Test-first red

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest test/construction_goal.test.js --runInBand
```

Exit 1, before implementation. All seven tests failed because `constructionGoal` did not exist.

```text
FAIL test/construction_goal.test.js (5.585 s)
  ● has no construction goal before placing a site or after finishing it

    TypeError: (0 , _construction.constructionGoal) is not a function

      15 |   const s = homeSite();
      16 |   delete s.ecs.construction;
    > 17 |   expect(constructionGoal(s)).toBeNull();
         |                          ^
      18 |   s.ecs.shelter = { site: { stage: "lean-to" } };
      19 |   expect(constructionGoal(s)).toBeNull();
      20 | });

      at Object.<anonymous> (test/construction_goal.test.js:17:26)

  ● keeps missing logs and all remaining work visible while another order runs

    TypeError: (0 , _construction.constructionGoal) is not a function

      23 |   const s = homeSite(3);
      24 |   s.ecs.manager.player.jobs = [{ job: { key: "cut_tree_down" }, targetId: "tree", assignedId: "player" }];
    > 25 |   expect(constructionGoal(s)).toEqual({
         |                          ^
      26 |     siteId: "site", title: "Your lean-to", phase: "needs_logs",
      27 |     logsDelivered: 3, logsNeeded: 4, minutesRemaining: 120,
      28 |     action: { key: "build_shelter", targetId: "site", label: "Resume building" }

      at Object.<anonymous> (test/construction_goal.test.js:25:26)

  ● offers building when all logs are delivered

    TypeError: (0 , _construction.constructionGoal) is not a function

      31 |
      32 | it("offers building when all logs are delivered", () => {
    > 33 |   expect(constructionGoal(homeSite(4))).toMatchObject({
         |                          ^
      34 |     phase: "ready", logsDelivered: 4, logsNeeded: 4, minutesRemaining: 120,
      35 |     action: { key: "build_shelter", targetId: "site" }
      36 |   });

      at Object.<anonymous> (test/construction_goal.test.js:33:26)

  ● retains work progress and resumes a paused build without offering to restart active work

    TypeError: (0 , _construction.constructionGoal) is not a function

      39 | it("retains work progress and resumes a paused build without offering to restart active work", () => {
      40 |   const s = homeSite(4, 0.5);
    > 41 |   expect(constructionGoal(s)).toMatchObject({ phase: "building", minutesRemaining: 90, action: { key: "build_shelter" } });
         |                          ^
      42 |   s.ecs.manager.player.jobs = [{ job: { key: "build_shelter" }, targetId: "site", assignedId: "player" }];
      43 |   expect(constructionGoal(s).action).toBeNull();
      44 | });

      at Object.<anonymous> (test/construction_goal.test.js:41:26)

  ● offers recovery for a waiting build, including after its timber arrives

    TypeError: (0 , _construction.constructionGoal) is not a function

      47 |   const s = homeSite(3);
      48 |   s.ecs.manager.player.jobs = [{ job: { key: "build_shelter" }, targetId: "site", waiting: "Waiting for logs" }];
    > 49 |   expect(constructionGoal(s).action).toMatchObject({ key: "build_shelter", targetId: "site" });
         |                          ^
      50 |   s.ecs.construction.site.delivered = 4;
      51 |   expect(constructionGoal(s)).toMatchObject({ phase: "ready", action: { key: "build_shelter" } });
      52 | });

      at Object.<anonymous> (test/construction_goal.test.js:49:26)

  ● tracks only the player's site and uses the requirements of an upgrade

    TypeError: (0 , _construction.constructionGoal) is not a function

      55 |   const s = homeSite(8, 2);
      56 |   s.ecs.construction.site.stage = "hut";
    > 57 |   expect(constructionGoal(s)).toMatchObject({ title: "Your hut", logsNeeded: 10, minutesRemaining: 180 });
         |                          ^
      58 |   s.ecs.controllable.site.controllerId = "neighbour";
      59 |   s.ecs.controllable.neighbour = { controllerId: "neighbour" };
      60 |   expect(constructionGoal(s)).toBeNull();

      at Object.<anonymous> (test/construction_goal.test.js:57:26)

  ● keeps the same site through timber and movement orders, then resumes its accumulated work

    TypeError: (0 , _construction.constructionGoal) is not a function

      68 |   enqueueTask(s, { key: "cut_tree_down" }, tiles[2]);
      69 |   expect(s.ecs.manager[player].jobs.map(j => j.job.key)).toEqual(["cut_tree_down"]);
    > 70 |   expect(constructionGoal(s)).toMatchObject({ siteId: site, logsDelivered: 3 });
         |                          ^
      71 |   enqueueTask(s, { key: "move_to_here" }, tiles[3]);
      72 |   const action = constructionGoal(s).action;
      73 |   enqueueTask(s, { key: action.key }, action.targetId);

      at Object.<anonymous> (test/construction_goal.test.js:70:26)

Test Suites: 1 failed, 1 total
Tests:       7 failed, 7 total
Snapshots:   0 total
Time:        5.881 s
Ran all test suites matching test/construction_goal.test.js.
```

### Test-first green

The same command after implementation exited 0.

```text
Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
Snapshots:   0 total
Time:        0.928 s, estimated 6 s
Ran all test suites matching test/construction_goal.test.js.
```

### Affected gate

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest test/construction_goal.test.js test/shelter_placement.test.js test/manager.test.js test/friend_help.test.js test/journal_milestones.test.js test/arrival_tasks.test.js --runInBand
```

Exit 0. These six files cover the new goal model, shelter placement, order replacement and construction progress, friend construction help, and completion milestones.

```text

Test Suites: 6 passed, 6 total
Tests:       70 passed, 70 total
Snapshots:   0 total
Time:        5.047 s
Ran all test suites matching test/construction_goal.test.js|test/shelter_placement.test.js|test/manager.test.js|test/friend_help.test.js|test/journal_milestones.test.js|test/arrival_tasks.test.js.
```

An initial red run waited on `/tmp/27agents-gate.lock`. I stopped that waiting process, PID 181056, before Jest started, then ran red under the second lock. Its tool receipt was exit 143 with no output.

The diagnostic `npx jest --changedSince=d719c20 --listTests --runInBand`, under the second lock, exited 0 and selected 167 files through the shared game import graph. The [literal selection](build-17/affected-tests.txt) is retained. I started that changed-since run, then stopped its own Jest process, PID 184388, to use the narrow affected gate above. The interrupted run exited 143 and printed:

```text
Terminated
```

No whole-suite gate completed. No configuration, shared harness, fixtures or generated types changed. This repository uses JavaScript and has no TypeScript check script or applicable TypeScript area.

### ESLint

```sh
npx eslint --global it --global expect --global jest src/game/construction.js src/components/status_strip.js test/construction_goal.test.js
```

Exit 0, no output. The [empty lint receipt](build-17/eslint.txt) is retained. The explicit Jest globals let the repository's existing ESLint configuration lint the new test.

### Production build

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build
```

One production build, exit 0. Webpack reported three bundle-size warnings.

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.63 MiB
    asset app.1b77108d0ccfabcc7aa1.js 2.69 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.63 MiB (7.67 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.1b77108d0ccfabcc7aa1.js 2.69 MiB 3 auxiliary assets
  orphan modules 469 KiB [orphan] 139 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.31 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.49 MiB
      modules by path ./src/game/*.js 990 KiB 103 modules
      modules by path ./src/components/*.js 88.9 KiB 8 modules
      ./src/index.js + 65 modules 313 KiB [built] [code generated]
      ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss 131 KiB [built] [code generated]
  json modules 1.83 MiB
    ./src/data/event_types.json 16.4 KiB [built] [code generated]
    ./src/data/crops.json 80 bytes [built] [code generated]
    ./src/data/secret_activities.json 1.01 KiB [built] [code generated]
    ./src/data/conversation_lines.json 1.81 MiB [built] [code generated]

  WARNING in asset size limit: The following asset(s) exceed the recommended size limit (244 KiB).
  This can impact web performance.
  Assets:
    app.1b77108d0ccfabcc7aa1.js (2.69 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 65 modules (313 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (131 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.63 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.1b77108d0ccfabcc7aa1.js

  WARNING in webpack performance recommendations:
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 29923 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1084 ms
```

### Frozen source and artifact

Source stayed unchanged from the production build through browser shutdown. Both checks exited 0:

```sh
sha256sum --check shots/build-17/source.sha256
sha256sum --check shots/build-17/artifact.sha256
```

```text
src/game/construction.js: OK
src/components/status_strip.js: OK
src/style.scss: OK
```
```text
dist/COMMITHASH: OK
dist/LASTCOMMITDATETIME: OK
dist/VERSION: OK
dist/app.1b77108d0ccfabcc7aa1.js: OK
dist/app.1b77108d0ccfabcc7aa1.js.map: OK
dist/index.html: OK
dist/runtime.42ef496b93112205a055.js: OK
dist/runtime.42ef496b93112205a055.js.map: OK
dist/save-worker.js: OK
dist/save-worker.js.map: OK
dist/vendors.735462fcf6f21438b365.js: OK
dist/vendors.735462fcf6f21438b365.js.LICENSE.txt: OK
dist/vendors.735462fcf6f21438b365.js.map: OK
```

`node shots/build-17/play.cjs` exited 0. Its final literal output was:

```text
PASS persistent home goal, physical timber deliveries, both Resume actions, retained work and finished lean-to
```

Evidence validation exited 0:

```text
Validated 11 real seed-13 frames, partial and full material delivery, unchanged work across movement, finished lean-to and removed cards.
Validated 11 PNG headers at 1440x900 or 390x664.
No uncaught browser page errors recorded.
```

`git diff --check` exited 0 with no output before staging. An initial staged check found only two trailing spaces in the webpack transcript. I removed those spaces from `build.txt` and retained the exact output in the JSON receipt. Final staged whitespace and local-link results are recorded in the command receipts.

## Limits and driver errors

A supplementary attempt to scroll the Journal card on the phone raced the main driver's Resume action. The build became active, so the Resume button was absent and the supplementary locator timed out after 30 seconds, exit 1. It captured no extra screenshot. The failed observer left the game paused at `0.5979166666666659`; I restored the desktop viewport and used public `set_speed("normal")` to resume. This observer pause is excluded from pacing observations. I did not retry the optional capture. The [driver error](build-17/phone-driver-error.txt) is retained.

The original phone screenshot proves the strip's counters and action. The Journal's card is below its initial phone fold; scrolling to that card was not proved live. Desktop screenshots prove both cards and their Resume actions. Hut and house upgrades, ownership filtering, and action selection across the listed states were tested in logic, not played through live. This was a focused builder play session; I did not repeat the independent full storyboard or mechanical acceptance suite.

## Setup and cleanup

`node_modules` was absent. `npm ci` exited 0, installed 1,056 packages in 25 seconds, and used 336 MiB in this worktree. npm reported peer, engine and deprecation warnings and 18 moderate vulnerabilities. Dependency files did not change. The [full install output](build-17/npm-ci.txt) is retained.

The browser held `/tmp/27agents-gate-2.lock`. I served `dist` with `python3 scripts/serve-frozen.py dist --port 8203`, PID 186204. The browser controller was PID 186506, with Chromium's own debug listener on 8204. After checking both commands and `/proc/<pid>/cwd`, I sent SIGTERM only to those two owned processes. The controller closed Chromium through its API and exited 0. The frozen server exited 143 as expected from SIGTERM. Both ports then had no listener:

```text
State Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
```

Ports 8080, 8081 and 8082 were untouched. No delegation, other model, push, stash, vault write, ledger write, or other-branch review was used. The final delivery response supplies the commit SHA.
