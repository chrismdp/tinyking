# TinyKing leads-13

Built family place links, a fair notice and named milestones. The frozen seed-13 game demonstrated every main acceptance criterion.

The branch starts at `f0713962f9e2a9105ab1f1c3f070faefc27cf6ff`. The implementation and this evidence are committed on `leads-13`. The final response supplies the commit SHA.

## Changes

Family disclosures now produce Journal links to a local home, workplace or village green, in that order. Only disclosed, unmet relatives receive leads. A departed relative does not expose a different village through an old disclosure. The local view marks the selected place with the relative’s name. Directions name the door or workplace through the existing family fact binding. No chat source or conversation data file changed.

A concrete family lead replaces the broad search paragraph and the generic neighbour search hint. Meeting a relative removes that relative from the remaining search. The Journal still lists the other relatives when no concrete lead remains.

New trust and completed shelter stages create dated, deduplicated records in the player’s knowledge. Notices name the person or shelter. The next dawn includes those records in the morning summary, including work after midnight. The latest Journal milestone offers a visit or rest action.

The Journal shows the next or ongoing seasonal gathering from arrival. It names the Seedwake Fair, its spring day 7 evening and the village green. Its place button uses the existing selection and camera controls. After the closing hour, date selection advances to the next season’s gathering.

The source changes are confined to family/guidance data, milestone data, the existing shelter completion hook, morning summary integration, Journal UI and local labels. Tasks, pathfinding and chat files are untouched. No existing tests changed. Three new test files cover lead choice and disclosure boundaries, search replacement, fair dates, trust detection, shelter completion, duplicate prevention and dawn boundaries. No copy or layout tests were added.

## Live evidence

I used `python3 scripts/serve-frozen.py dist --port 8193` and Chromium 1255 with SwiftShader. The URL was `http://127.0.0.1:8193/?seed=13`. The observed seed was 13 throughout. William Clebasi played from day 1 at 09:00 (`0.375`) to day 2 at 06:00 (`1.2500000000000369`).

The browser used rendered controls and public `ui.actions`. Detached, read-only snapshots helped select known reachable ground, an available neighbour, a legal shelter site and unclaimed timber. Observer pauses used the public pause action. No fixture, save injection, clock assignment, simulation ticks, speed acceleration, inventory change or relationship change was used. The game supplied its normal overnight rest.

| Criterion | Observed result | Screenshot |
| --- | --- | --- |
| Advertise the coming fair from arrival | The Journal showed Seedwake Fair, 6pm on spring day 7, until 11pm, at Village green. | [Arrival Journal](leads-13/01-arrival-journal.png) |
| Link the fair’s place | Show Village green selected `terrain5_3-3905` and moved the camera. William’s position and game time stayed unchanged. | [Green selected](leads-13/02-fair-green.png) |
| Name a specific family door | Simon answered the spoken question about Hugh with Hugh’s door at Family cottage. The disclosure retained a name-only identity for Hugh. | [Spoken directions](leads-13/04-specific-family-directions.png) |
| Replace broad search with a followable lead | The Journal showed Hugh’s door link and “Follow the family directions below.” The same lead remained the next morning. | [Family Journal](leads-13/06-followable-family-journal.png), [Next morning Journal](leads-13/13-next-morning-family-lead.png) |
| Focus and mark the disclosed home | Clicking Show Hugh Seesi’s door selected his cottage and moved the camera. A gold “Hugh Seesi · door” label marked it. | [Door marker](leads-13/07-disclosed-door-marker.png) |
| Acknowledge trust immediately | “Simon Seesi trusts you now” appeared after closing the conversation, before reopening the Journal. The record dates it at 12:53 on day 1. | [Trust notice](leads-13/05-trust-notice.png) |
| Acknowledge shelter completion immediately | Two ordinary tree-cutting orders delivered timber. Resuming the same frame completed a lean-to at about 21:09 on day 1. Its named notice appeared with the Journal closed. | [Delivered timber](leads-13/08-real-timber-delivered.png), [Shelter notice](leads-13/09-shelter-completion-notice.png) |
| Link a relevant next action | The Journal named both milestones and offered Rest in your lean-to. Clicking it issued a real Rest order. | [Milestones and Rest](leads-13/10-earned-milestones-and-next-action.png) |
| Carry the results into tomorrow | At dawn, the morning summary named Simon’s trust and the finished lean-to. It remained after dismissing the completion notice. The player rested in a bed and reached energy 100. | [Morning summary](leads-13/12-morning-summary-after-notice-dismissal.png) |

[The evidence file](leads-13/evidence.json) retains frame times, complete Journal text, the actual spoken transcript, issued orders, milestone records and camera receipts. The final state has a one-person bed, the new shelter as the player’s home, no construction component, no active jobs and no pending milestone notices. All 13 screenshots come from the same game. The first seven use 1440×900. The remaining six use 1280×800.

The source remained frozen during play. [Source checksums](leads-13/source.sha256) cover all 196 source files. [Artifact checksums](leads-13/artifact.sha256) cover all 13 files in the production artifact. Both checksum checks passed after the browser closed.

## Limits and retained failures

The live check covered a disclosed home and a lean-to. Workplace and green fallback selection, met/departed relatives, shelter upgrades and fair rollover were covered by data tests. I did not play until day 7 or test a new successful meeting with Hugh. I did not test a mobile viewport. This was the builder’s focused observation, not the independent full acceptance run.

The first visits to Simon and Humphrey ended with “They are walking.” [The refusal frame](leads-13/03-first-visit-refusals.png) retains that result. Simon later became free during normal simulation and the second visit opened a conversation. I did not change meeting or pathfinding code.

Two browser launches failed before a game started because the initial background server did not survive its shell. A persistent server then served the successful game. A paused REPL import used the wrong relative path and was corrected before any order. [Startup notes](leads-13/startup-errors.txt) retain these driver failures. World generation took 64.227 seconds. No page errors were observed. Console-error collection started after the shelter completed and recorded none during the final rest.

The browser closed through its API and exited 0. The frozen-server session returned exit 143. Its saved PID was absent at final cleanup, so the ownership check sent no signal. Port 8193 had no listener. [Cleanup receipt](leads-13/cleanup.txt) records this limit. Ports 8080, 8081 and 8082 were untouched.

No delegation, other model, branch comparison, push, stash, vault write or ledger write was used. Dependencies were missing, so `npm ci` installed 1,056 packages in 10 seconds. The private `node_modules` occupies 336 MiB. npm reported existing peer, engine and deprecation warnings and 18 moderate vulnerabilities. Dependency manifests did not change.

## Verification receipts

The AFFECTED gate selected 14 relevant Jest files and passed 104 tests. These cover the new data and the existing family, trust, shelter, household, season, clock, day and Journal consumers. I used explicit files because the shared simulation fixture gives import-based selection a much wider reach. No whole suite ran. This repository has no TypeScript area or typecheck command. No test configuration or shared harness changed, so the module-graph exception does not apply.

The initial narrow regression run failed because the new lead and milestone modules and fair selector did not exist. [The literal red output](leads-13/red.txt) is retained. The first implementation run passed 13 tests and failed one new shelter test because its setup omitted `ecs.sleepable`. I added the missing setup fields and kept every assertion. [That intermediate output](leads-13/green.txt) is retained.

The affected command printed its saved Jest output with `cat`. Its wrapper exited 0 and all 104 tests passed. The Jest child exit code was not separately captured. The literal output below and the original `affected-initial.txt` retain that passing result. ESLint and build receipts capture their child exit codes directly.

I queued a repeat of the same affected selection to collect the missing child exit code. The shared lock remained occupied. I cancelled only my waiting `flock` process before it acquired the lock or started Jest. No test process was interrupted, and the earlier passing checks still apply to the unchanged source. [The queue cancellation](leads-13/queued-repeat-cancelled.txt) records the ownership and waiting checks. [The cancelled wrapper receipt](leads-13/affected-cancelled.receipt.json) records signal status -15 for `flock`. This is a receipt limit, not a failed Jest run.

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/family_leads.test.js test/journal_milestones.test.js test/journal_fair.test.js test/mother_family.test.js test/people_goals.test.js test/shelter_placement.test.js test/player_household.test.js test/seasons.test.js test/season_polish.test.js test/simulation.test.js test/fixed_simulation.test.js test/player_day.test.js test/ask_journal_view.test.js test/chat_guidance.test.js
```

Literal output:

```text

Test Suites: 14 passed, 14 total
Tests:       104 passed, 104 total
Snapshots:   0 total
Time:        6.355 s
Ran all test suites matching test/family_leads.test.js|test/journal_milestones.test.js|test/journal_fair.test.js|test/mother_family.test.js|test/people_goals.test.js|test/shelter_placement.test.js|test/player_household.test.js|test/seasons.test.js|test/season_polish.test.js|test/simulation.test.js|test/fixed_simulation.test.js|test/player_day.test.js|test/ask_journal_view.test.js|test/chat_guidance.test.js.
```

```sh
npx eslint src/game/family_leads.js src/game/journal_milestones.js src/game/guidance.js src/game/mother_family.js src/game/seasons.js src/game/simulation.js src/game/construction.js src/components/journal_places.js src/components/status_strip.js src/components/user_interface.js src/components/opening_guidance.js src/render/world_view.js
```

Exit 0. Literal output (empty):

```text
```

```sh
npx eslint test/family_leads.test.js test/journal_milestones.test.js test/journal_fair.test.js
```

Exit 0. Literal output (empty):

```text
```

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build
```

Exit 0. Literal output:

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.63 MiB
    asset app.9cce18d6ca68b930da19.js 2.69 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.63 MiB (7.66 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.9cce18d6ca68b930da19.js 2.69 MiB 3 auxiliary assets
  orphan modules 467 KiB [orphan] 139 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.31 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.48 MiB
      modules by path ./src/game/*.js 989 KiB 103 modules
      modules by path ./src/components/*.js 88.9 KiB 8 modules
      ./src/index.js + 65 modules 312 KiB [built] [code generated]
      ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss 130 KiB [built] [code generated]
  json modules 1.83 MiB
    ./src/data/event_types.json 16.4 KiB [built] [code generated]
    ./src/data/crops.json 80 bytes [built] [code generated]
    ./src/data/secret_activities.json 1.01 KiB [built] [code generated]
    ./src/data/conversation_lines.json 1.81 MiB [built] [code generated]

  WARNING in asset size limit: The following asset(s) exceed the recommended size limit (244 KiB).
  This can impact web performance.
  Assets:
    app.9cce18d6ca68b930da19.js (2.69 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 65 modules (312 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (130 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.63 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.9cce18d6ca68b930da19.js

  WARNING in webpack performance recommendations:
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 26618 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 714 ms
```

The report blocks omit trailing whitespace. [The build receipt](leads-13/build.receipt.json) preserves the exact output, including those spaces.

Webpack emitted three bundle-size warnings. The production build ran once on the finished runtime source. ESLint reported no errors or warnings.

```sh
sha256sum --check shots/leads-13/source.sha256
sha256sum --check shots/leads-13/artifact.sha256
git diff --check
```

Both checksum commands exited 0. Their full literal outputs are in [source-check.txt](leads-13/source-check.txt) and [artifact-check.txt](leads-13/artifact-check.txt). The whitespace command exited 0 and printed nothing. Evidence validation and the final staged whitespace receipt follow below.

```sh
python3 shots/leads-13/validate-evidence.py
git diff --cached --check
```

Evidence validation exited 0. Literal output:

```text
Validated 13 frames from one real seed-13 actor through day 2 dawn.
Validated 13 PNG files at 1440x900 or 1280x800.
Validated 24 local report links.
```

The final staged whitespace check exited 0 and printed nothing.
