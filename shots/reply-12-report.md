# Replies that answer the spoken line

Built on `reply-12` from `f071396`. Changes stay inside this worktree. No delegation, push, stash, vault write or ledger write occurred.

The reply selector now uses the player's spoken family, subject and icons. Background and family statements receive specific acknowledgements. Weather and work replies answer the particular statement. Negative matching reactions appear in the same NPC answer and replace cheerful social wording. A missing answer receives a neutral acknowledgement with no icons.

The original Mabel evidence records `direct_answer.arrival_origin`: the player explains the journey and the search for Mother's family. That row previously requested `open`, which selected unrelated visit news. The separate “I am X's child” line already requested maternal recognition. Its fitting welcome remains covered by the family tests.

## Changes and acceptance evidence

| Criterion | Change | Evidence |
| --- | --- | --- |
| Answer the spoken family | Route arrival and family statements to their own reply families. Keep the question's subject, relative, request and icons. Remove unrelated news selection after broad purposes or an introduction. | `test/chat_replies.test.js` checks all 32 player families and all their authored rows at the emitted-line boundary. Existing consequence tests cover actual favours, customs, family recognition and courtship. |
| Answer the particular subject | Restrict weather and season replies to the spoken situation. Split work replies by the actual work statement. Restrict a specific help offer to that kind of need and progress replies to the spoken request. | Regression cases cover weather versus spring and early season, ten work statements, relative bindings and a harvest offer with an unrelated food request. |
| Agree with the regard reaction | Carry negative pops from both speakers into one answer. Replace social pleasantries with the objection. Choose neutral factual wording before weighting warm variants. Keep ordinary icon scoring and discovery. | Negative weather tests cover player pops, NPC pops and mixed positive/negative pops. Mood tests cover all three moods. The next exchange clears the previous displeasure. |
| Use a neutral fallback | Add two short authored acknowledgements. Remove Village icons from the generic acknowledgement. | Spent wording and unknown purposes produce an acknowledgement without an unrelated match or invented fact. |
| Preserve existing outcomes | Keep disclosures, favour effects and family warmth. | The affected gate covers 23 test files and 401 passing tests after the fixture correction below. |

The authored catalogue grows from 1,517 to 1,519 rows. No old row is removed. Work reply situations change from the shared `home` situation to the work they answer. Seeded wording remains in use. One existing test changes: `week_fixes_2` now calls the reply selector and expects the objection inside that answer. It still asserts the regard loss and its spoken reason, and rejects a detached `taste_reaction` line.

## Frozen live play

Played one continuous real seed-13 game at `http://127.0.0.1:8192/?seed=13`, served by `python3 scripts/serve-frozen.py dist --port 8192`. The actor was William Clebasi. The observed `travel.seed` was 13. The game ran from Day 1 at 09:00 to 14:00, with native conversation pauses. No fixture, clock edit, manual simulation tick, speed acceleration, relationship edit or inventory edit occurred.

| Observation | Result | Screenshot |
| --- | --- | --- |
| Negative weather, Day 1 13:18 | “Rain. Well, it would.” received “I would rather not talk about season just now.” The Season match cost one regard. The reply remained in the rain situation. | [Mabel's weather answer](reply-12/05-mabel-weather-answer.png) |
| Negative joke, Day 1 13:18 | The hen joke received “I do not feel like joking.” The Joking match cost one regard. The answer did not repeat the previous Season objection. | [Mabel's joke answer](reply-12/06-mabel-joke-after-weather.png) |
| Family introduction, Day 1 13:58 | “I am Dionisia Seesi's child” received Humphrey's nephew welcome. His regard rose from 16 to 36. No matching loss accompanied the welcome. | [Family welcome](reply-12/10-humphrey-family-welcome.png), [spoken introduction](reply-12/11-humphrey-spoken-introduction.png) |
| Work statement, Day 1 13:58 | “I've only a camp, so far” received “A camp will do for a start.” Work matched for +2, then the row closed. | [Result and partial transcript](reply-12/12-humphrey-camp-answer.png) |

The camp wording is recorded in the full transcript in [live evidence](reply-12/live-evidence.json). The screenshot shows the closing line and +2 reaction. The camp wording sits below its visible crop. The [driver](reply-12/play.cjs) records public actions and saves state observations. State reads assisted selection of named neighbours and free windows. All orders and dialogue choices used public `ui.actions` or rendered controls. I inspected the weather and welcome screenshots visually. The browser recorded no application page errors.

Approach limits remain visible. Mabel initially refused while walking. A 45-second observer wait for her free window timed out. After pausing, observation found her socialising nearby, and the next approach met her. Humphrey's first approach expired with the blocked-route recovery. One native Move closer followed by Chat reached him. Simon's later approach ended because he was walking. These failed attempts remain in the screenshots and evidence. I did not change approach code.

The exact arrival-origin acknowledgement and the clear-weather “Fair day” greeting were not encountered live. Mabel opened with her current activity, and Humphrey opened with rain. Their reply routing and the clear-weather negative case passed the regression tests. Isabel's exact sunny scene, positive joke, every family, every work statement and the neutral fallback were not separately replayed in this short builder check. No standard storyboard or independent acceptance pass was repeated.

Chromium 1255 used SwiftShader at 1440×1000. Times above come from read-only game days, rounded down to minutes. The displayed clock rounds to hours. Rendering and observer waits are not a pacing benchmark. Source and build stayed frozen throughout play.


## Gates and literal outputs

Output blocks omit trailing spaces only. JSON receipts retain the full output, including trailing whitespace.

No whole suite ran. The explicit affected list covers chat, conversation rings, maternal family, asks and courtship integration. This JavaScript area has no TypeScript files, TypeScript configuration or typecheck command. No test configuration, shared harness, fixture module or generated type changed, so the module-graph exception does not apply.

The initial narrow regression failed before implementation: 24 failed and four passed. [The full literal output](reply-12/red.json) preserves the failures. Representative output:

```text
Expected: "arrival_reply"
Received: "visit_news"

Expected: "spring"
Received: "clear"

Test Suites: 1 failed, 1 total
Tests:       24 failed, 4 passed, 28 total
```

The first green run passed all 28 focused cases. The broader family audit then exposed eligibility assumptions in the emitted-line test fixture. Its [literal failure output](reply-12/family-audit.json) remains. The fixture now treats eligibility separately, like the existing direct-answer tests. Risk and consequence integration tests still run.

The initial `--changedSince=f071396` process was terminated. The tool returned session status 143 before the wrapper saved stdout or a completed Jest receipt. Its cause is unknown. This is not reported as a Jest child exit code. The [termination record](reply-12/affected-initial-termination.json) preserves that limit. A subsequent lock waiter was stopped by its own PID before it ran. Its [receipt](reply-12/audit-red-facts.json) records `-15`. The explicit affected gate used the second shared slot.

The affected gate passed 400 tests and failed one fixture precondition: the synthetic food requester lacked a completed contact. The test still requires a real eligible food candidate before asserting that a harvest offer cannot select it. Adding that missing unit-test contact fixed the fixture. No runtime source changed after this gate. Only the failed test file was rerun, retaining the other 22 passing files.

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest --runInBand --runTestsByPath test/chat.test.js test/chat_acceptance.test.js test/chat_answers.test.js test/chat_availability.test.js test/chat_courtship.test.js test/chat_favour_inventory.test.js test/chat_guidance.test.js test/chat_interventions.test.js test/chat_own_question.test.js test/chat_replies.test.js test/chat_row_rules.test.js test/chat_tell.test.js test/chat_tiredness.test.js test/chat_travel.test.js test/chat_visits.test.js test/conversation_rungs.test.js test/mother_family.test.js test/asks.test.js test/week_fixes_2.test.js test/week_fixes_4.test.js test/courtship_contact.test.js test/player_courtship_season.test.js test/nearby_courtship.test.js
```

Exit 1. Literal output:

```text
FAIL test/chat_replies.test.js
  ● does not answer a harvest offer with an unrelated food request

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      141 |   s.favours={requests:{food:{id:"food",kind:"food",status:"offered",giverId:n,householdId:home,targetId:home,quantity:2}}};
      142 |   c.phase="reply";
    > 143 |   expect(lineCandidates(s,c,"favour_ask","npc").some(l=>l.b.request?.id=="food")).toBe(true);
          |                                                                                   ^
      144 |   c.phase="player_turn";
      145 |   const answer=exchange(s,player("help_offer","noticed_harvest"),[{kind:"topic",key:"help"},{kind:"topic",key:"harvest"}]);
      146 |   expect(answer.requestIds||[]).not.toContain("food");

      at Object.<anonymous> (test/chat_replies.test.js:143:83)


Summary of all failing tests
FAIL test/chat_replies.test.js
  ● does not answer a harvest offer with an unrelated food request

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      141 |   s.favours={requests:{food:{id:"food",kind:"food",status:"offered",giverId:n,householdId:home,targetId:home,quantity:2}}};
      142 |   c.phase="reply";
    > 143 |   expect(lineCandidates(s,c,"favour_ask","npc").some(l=>l.b.request?.id=="food")).toBe(true);
          |                                                                                   ^
      144 |   c.phase="player_turn";
      145 |   const answer=exchange(s,player("help_offer","noticed_harvest"),[{kind:"topic",key:"help"},{kind:"topic",key:"harvest"}]);
      146 |   expect(answer.requestIds||[]).not.toContain("food");

      at Object.<anonymous> (test/chat_replies.test.js:143:83)


Test Suites: 1 failed, 22 passed, 23 total
Tests:       1 failed, 400 passed, 401 total
Snapshots:   0 total
Time:        46.423 s
Ran all test suites within paths "test/chat.test.js", "test/chat_acceptance.test.js", "test/chat_answers.test.js", "test/chat_availability.test.js", "test/chat_courtship.test.js", "test/chat_favour_inventory.test.js", "test/chat_guidance.test.js", "test/chat_interventions.test.js", "test/chat_own_question.test.js", "test/chat_replies.test.js", "test/chat_row_rules.test.js", "test/chat_tell.test.js", "test/chat_tiredness.test.js", "test/chat_travel.test.js", "test/chat_visits.test.js", "test/conversation_rungs.test.js", "test/mother_family.test.js", "test/asks.test.js", "test/week_fixes_2.test.js", "test/week_fixes_4.test.js", "test/courtship_contact.test.js", "test/player_courtship_season.test.js", "test/nearby_courtship.test.js".
```

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest --runInBand --runTestsByPath test/chat_replies.test.js
```

Exit 0. Literal output:

```text
Test Suites: 1 passed, 1 total
Tests:       63 passed, 63 total
Snapshots:   0 total
Time:        3.114 s, estimated 4 s
Ran all test suites within paths "test/chat_replies.test.js".
```

```sh
npx eslint src/game/chat.js test/chat_replies.test.js test/week_fixes_2.test.js
```

Exit 0. Literal output:

```text
(no output)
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
    asset app.4745a628c343883fd306.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.63 MiB (7.64 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.4745a628c343883fd306.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.3 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 969 KiB 100 modules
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
    app.4745a628c343883fd306.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.63 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.4745a628c343883fd306.js

  WARNING in webpack performance recommendations:
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 26021 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 702 ms
```


## Limits and delivery

Dependency setup: `node_modules` was missing. `npm ci` installed 1,056 packages in 10 seconds and used 336 MiB. It exited 0. npm reported existing peer, engine and deprecation warnings and 18 moderate vulnerabilities. Dependency manifests did not change.

The production build completed once. Webpack reported three bundle-size warnings. The build embeds the base commit because the implementation was uncommitted when built. [Source checksums](reply-12/source.sha256) identify the exact tested source. [Artifact checksums](reply-12/artifact.sha256) identify the frozen bundle. The final commit adds the same source and its evidence.

Implementation commit: `a509a99d900219b1ecb9c96e2933a05a40c2020a`. The evidence commit contains this report, screenshots, literal receipts, checksums and the driver. Its SHA is supplied in the delivery reply.

The browser closed through its API with process exit 0. I verified server PID `142176`, its command and this worktree before sending SIGTERM. [The stop receipt](reply-12/server-stop.json) records that verification. Port 8192 then had no listener. The browser's shared lock was released. Ports 8080, 8081 and 8082 were untouched.

Unresolved limits are the live scenarios listed above, the unknown cause of the first test-session termination and the existing bundle-size warnings. No known failing reply regression remains. The other live refusals concern approach behaviour outside this task.


## Evidence checks

```sh
sha256sum --check shots/reply-12/source.sha256
```

Exit 0. Literal output:

```text
src/game/chat.js: OK
src/data/conversation_lines.json: OK
docs/conversations.md: OK
test/chat_replies.test.js: OK
test/week_fixes_2.test.js: OK
```

```sh
sha256sum --check shots/reply-12/artifact.sha256
```

Exit 0. Literal output:

```text
dist/COMMITHASH: OK
dist/LASTCOMMITDATETIME: OK
dist/VERSION: OK
dist/app.4745a628c343883fd306.js: OK
dist/app.4745a628c343883fd306.js.map: OK
dist/index.html: OK
dist/runtime.42ef496b93112205a055.js: OK
dist/runtime.42ef496b93112205a055.js.map: OK
dist/save-worker.js: OK
dist/save-worker.js.map: OK
dist/vendors.735462fcf6f21438b365.js: OK
dist/vendors.735462fcf6f21438b365.js.LICENSE.txt: OK
dist/vendors.735462fcf6f21438b365.js.map: OK
```

```sh
python3 shots/reply-12/validate.py
```

Exit 0. Literal output:

```text
Validated 14 report links.
Validated 14 PNG files at 1440x1000.
Validated seed 13, frame index and no application page errors.
Validated report contains no unfinished placeholders.
```

```sh
git diff --check f071396
```

Exit 0. Literal output:

```text
(no output)
```

Staging first found trailing spaces in copied build output and a blank line in a duplicate lint log. The JSON receipts preserve the original output. Duplicate `.log` files are excluded from the commit, and report blocks omit trailing spaces. The final staged whitespace check passed:

```sh
git diff --cached --check
```

Exit 0. Literal output: none.
