# TinyKing ui-16 builder report

The person panel leaves Stop reachable and offers a nearby conversation inside a refusal. The phone camera moves the door marker clear of morning notices. A black rectangle still limits the popup-open phone view, as recorded below.

Implementation commit: `91d50faa868de5663a55dbb27f9b6b8f2e795af8` on `ui-16`, based on `d719c204f44bdcca5a646a11b1865b435b086a26`. The following evidence commit contains this report and screenshots. Its SHA is supplied in the delivery message.

## Changes and evidence

`src/game/guidance.js` now exports `nearbyChatTarget`. Both opening guidance and the refusal panel use it. It excludes the intended person, dead people and unexplored people. It checks actual chat availability and a short reachable route. It keeps the existing preference for new neighbours, then the least-visited acquaintance. Six new tests failed before implementation and passed afterwards. Existing assertions remain unchanged.

`src/components/person_panel.js` puts Chat with nearby neighbour inside the refusal message. It uses the neighbour's learned name when available. It records the intended person before selecting the alternative. `src/components/status_strip.js` offers Back to that person after the alternative conversation. This is view state scoped to the current actor.

The status strip measures its own position. The person sheet ends 12 pixels above it, including when news or a return button changes the strip's height. The person's details still scroll. Camera framing finds the largest clear map rectangle around visible panels, controls and individual notices. A Journal focus follows that rectangle until the player pans, zooms, selects another target or recentres. The phone building popup scrolls within 28svh.

| Acceptance item | Actual observation | Evidence |
| --- | --- | --- |
| Stop while inspecting a person | At 1440×900, the sheet ended at y=775 and the strip began at y=787. At 390×844, the sheet ended at y=615 and the strip began at y=627. Stop's centre hit Stop. Normal button clicks removed the Chat order while the sheet remained open. | [Desktop order](ui-16/02-stop-available-desktop.png), [desktop stopped](ui-16/03-stopped-with-panel-open.png), [phone order](ui-16/04-stop-available-phone.png), [phone stopped](ui-16/05-stopped-phone.png). |
| Useful action inside a refusal | Geoffrey's natural “They are walking.” message offered Chat with nearby neighbour. Clicking it opened Andrew Jobari's actual conversation at day 1, about 12:35. | [Refusal action](ui-16/09-nearby-action-in-refusal-phone.png), [Andrew conversation](ui-16/10-nearby-conversation.png). |
| Return to the intended person | End chat revealed Back to an unknown person. Clicking it selected Geoffrey's original ID, `w5_3-social-74`. The alternative was Andrew, `w5_3-social-79`. | [Return button](ui-16/12-return-link-after-nearby-chat.png), [original panel restored](ui-16/13-returned-to-intended-person.png). |
| Follow a real disclosed door | Andrew answered the actual Hugh question with Hugh's door in Reedbrook. The Journal offered that door. Its button selected `w5_3-home-6` and focused the map. | [Spoken directions](ui-16/11-spoken-family-directions.png), [Journal](ui-16/14-family-lead-journal-phone.png). |
| Keep the marker clear of restored phone notices | After a normal Rest, the morning notice occupied y=155–217 and guidance y=225–285. Closing the place popup reframed the marker below both. The cottage and gold marker were visible. | [Final morning view](ui-16/20-final-door-clear-of-morning-notices-phone.png), [final unchanged source view](ui-16/31-final-marker-with-morning-notices.png). |
| Frame a place beside its details | Desktop framing left the named door and cottage clear of the popup. The phone popup ended at y=396.31. Its gold label lay below that panel, but a black rendering rectangle obscured part of the label and cottage. This part is only partly verified. | [Desktop](ui-16/21-final-door-framed-desktop.png), [phone final source styles](ui-16/30-final-place-panel-restored-source-styles.png), [scrollable details](ui-16/24-place-details-scrolled-phone.png). |

## Live method and limits

The server ran `python3 scripts/serve-frozen.py dist --port 8202`. Play used one generated seed-13 William Clebasi, actor `terrain5_3-person-4145`, from day `0.375` to `1.2833333333333754`. The final artifact was loaded with the ordinary Continue button from the game's own autosave. The recorded script URL ends in `app.e0051474b1fc6bc2ec02.js`. The seed and actor stayed the same.

The browser used public `ui.actions`, rendered controls and detached read-only observations. Only the normal ticker and native Rest advanced time. There was no fixture, save injection, assigned clock, explicit simulation tick, position edit, inventory edit or relationship edit. The production observation flag exposed the ordinary state and actions. The session used Chromium 1255 with SwiftShader and 1440×900, 1280×720 and 390×844 viewports. No page overflow was measured in the saved frames. This was not a physical-device test or a full acceptance campaign.

The first production preview exposed insufficient space below the full phone building popup. Screenshot 15 retains that failure. I shortened the popup and ran a second production build because this was a demonstrated layout problem. Source and artifact stayed frozen during each candidate's observations. The final change between builds was three CSS lines. Stop, neighbour selection and return behavior used identical source in both builds. Those passing observations remain valid.

The final popup-open phone captures contain a black rectangle beneath the door label. It remains in screenshot 30 after all diagnostic styles were removed. The rectangle disappears from the clear target area when the popup closes. DOM inspection found no element covering that map area. No page exception was recorded. I did not establish whether this is a renderer defect or a graphics-driver limitation, and I did not change unrelated rendering code. Full visibility of the cottage with the phone popup open remains unproved.

Frames 25–29 are diagnostics, including temporary popup position, paint containment and canvas stacking styles. Frame 29's filename says “final”, but the diagnostic bottom-position style still existed then. Those frames are not evidence for the shipped layout. Frame 30 records the restored source styles. No diagnostic style changed simulation state or entered the source diff.

The live alternative was unnamed at the time of the offer. The learned-name label is implemented, but an already named alternative was not observed live. A meal-specific refusal, landscape phones, touch hardware and rare missing-route recovery were not exercised. The tests cover the choice of an alternative during hunger, hostility, blocked routes, slow routes and lack of explored ground. No tests were added for placement or copy.

The first server launch ended with its shell before the browser connected. The browser reported `page.goto: net::ERR_CONNECTION_REFUSED`. I restarted the server as an owned foreground tool session, then generated the counted game. The console retained one 404 resource error for the missing favicon. No application page error was recorded. The browser closed through Playwright. Server PID 187440 matched this worktree and the exact port-8202 command before SIGTERM. It was absent afterwards. [Stop receipt](ui-16/server-stop.json).

I read only the two other-branch reports named in the brief, as explicitly requested. I did not inspect other implementations, delegate, push, stash, write to the vault or ledger, or use ports 8080, 8081 or 8082. All task files stayed in this worktree.

## Verification receipts

`node_modules` was missing. `npm ci` exited 0, installed 1,056 packages in 25 seconds and reported 18 moderate vulnerabilities, plus peer, engine and deprecation warnings. Dependency manifests did not change. This JavaScript repository has no configured typecheck command. No TypeScript area changed.

The affected gate used explicit guidance callers, status/Journal helpers and relevant integration regressions. The import graph includes broad simulation cycles, so a generated transitive list approached the whole suite. I ran the two explicit batches below instead. They passed 219 tests across 20 files. No whole suite ran. No harness, configuration or generated type changed.

A duplicate copy of the second affected batch was accidentally queued. I cancelled its verified owned flock PID 186751 before a Jest child started. Its shell printed `Terminated` and exited 143. The original second batch ran once and passed. [Cancellation receipt](ui-16/affected-direct-cancelled.txt).

The following blocks reproduce each gate's literal output. Raw files and exit receipts are also in [gate-receipts.json](ui-16/gate-receipts.json). Empty output is shown as an empty block.

### jest-red

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_guidance.test.js
```

Exit 1.

```text
FAIL test/chat_guidance.test.js
  ● offers an available alternative to the intended person, keeping the guidance preference for new neighbours

    TypeError: (0 , _guidance.nearbyChatTarget) is not a function

      102 |   s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
      103 |   s.knowledge={[p]:{people:{[parent]:{conversation:{day:s.days}}}}};
    > 104 |   expect(nearbyChatTarget(s,p,n)).toBe(sibling);
          |                          ^
      105 |   s.ecs.planner[sibling].world.feeling.hungry=true;
      106 |   expect(nearbyChatTarget(s,p,n)).toBe(parent);
      107 |   s.ecs.relationships[parent].known[p]={ring:"public",goodwill:-3,base:0};

      at Object.<anonymous> (test/chat_guidance.test.js:104:26)

  ● offers the least visited known alternative when everyone nearby is acquainted

    TypeError: (0 , _guidance.nearbyChatTarget) is not a function

      114 |   s.knowledge={[p]:{people:Object.fromEntries([n,parent,sibling].map(id=>[id,{conversation:{day:s.days}}]))}};
      115 |   s.chat={pairs:{[p+":"+parent]:{encounters:3},[p+":"+sibling]:{encounters:1}}};
    > 116 |   expect(nearbyChatTarget(s,p,n)).toBe(sibling);
          |                          ^
      117 | });
      118 |
      119 | it.each(["unexplored","dead","blocked","slow"])("does not offer an alternative who is %s",reason=>{

      at Object.<anonymous> (test/chat_guidance.test.js:116:26)

  ● does not offer an alternative who is unexplored

    TypeError: (0 , _guidance.nearbyChatTarget) is not a function

      125 |     if(reason=="slow")s.ecs.walkable[tile].speed=.1;
      126 |   }
    > 127 |   expect(nearbyChatTarget(s,p,n)).toBeNull();
          |                          ^
      128 | });
      129 |

      at test/chat_guidance.test.js:127:26

  ● does not offer an alternative who is dead

    TypeError: (0 , _guidance.nearbyChatTarget) is not a function

      125 |     if(reason=="slow")s.ecs.walkable[tile].speed=.1;
      126 |   }
    > 127 |   expect(nearbyChatTarget(s,p,n)).toBeNull();
          |                          ^
      128 | });
      129 |

      at test/chat_guidance.test.js:127:26

  ● does not offer an alternative who is blocked

    TypeError: (0 , _guidance.nearbyChatTarget) is not a function

      125 |     if(reason=="slow")s.ecs.walkable[tile].speed=.1;
      126 |   }
    > 127 |   expect(nearbyChatTarget(s,p,n)).toBeNull();
          |                          ^
      128 | });
      129 |

      at test/chat_guidance.test.js:127:26

  ● does not offer an alternative who is slow

    TypeError: (0 , _guidance.nearbyChatTarget) is not a function

      125 |     if(reason=="slow")s.ecs.walkable[tile].speed=.1;
      126 |   }
    > 127 |   expect(nearbyChatTarget(s,p,n)).toBeNull();
          |                          ^
      128 | });
      129 |

      at test/chat_guidance.test.js:127:26

Test Suites: 1 failed, 1 total
Tests:       6 failed, 13 passed, 19 total
Snapshots:   0 total
Time:        3.973 s
Ran all test suites matching test/chat_guidance.test.js.
```

### jest-green

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_guidance.test.js
```

Exit 0.

```text
Test Suites: 1 passed, 1 total
Tests:       19 passed, 19 total
Snapshots:   0 total
Time:        1.138 s, estimated 4 s
Ran all test suites matching test/chat_guidance.test.js.
```

### affected

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/chat_guidance.test.js test/people_goals.test.js test/replay_findings.test.js test/replay2_findings.test.js test/ask_journal_view.test.js test/ask_journal.test.js test/wood_task_estimates.test.js test/journal_fair.test.js test/journal_milestones.test.js test/family_leads.test.js test/season_polish.test.js
```

Exit 0.

```text

Test Suites: 11 passed, 11 total
Tests:       73 passed, 73 total
Snapshots:   0 total
Time:        4.48 s
Ran all test suites matching test/chat_guidance.test.js|test/people_goals.test.js|test/replay_findings.test.js|test/replay2_findings.test.js|test/ask_journal_view.test.js|test/ask_journal.test.js|test/wood_task_estimates.test.js|test/journal_fair.test.js|test/journal_milestones.test.js|test/family_leads.test.js|test/season_polish.test.js.
```

### affected-more

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/play_session_feedback.test.js test/week_fixes_2.test.js test/mother_family.test.js test/chat_tiredness.test.js test/fireside.test.js test/world_journeys.test.js test/week_fixes_3.test.js test/succession_knowledge.test.js test/chat.test.js
```

Exit 0.

```text

Test Suites: 9 passed, 9 total
Tests:       146 passed, 146 total
Snapshots:   0 total
Time:        20.618 s
Ran all test suites matching test/play_session_feedback.test.js|test/week_fixes_2.test.js|test/mother_family.test.js|test/chat_tiredness.test.js|test/fireside.test.js|test/world_journeys.test.js|test/week_fixes_3.test.js|test/succession_knowledge.test.js|test/chat.test.js.
```

### eslint

```sh
npx eslint src/components/person_panel.js src/components/status_strip.js src/game/guidance.js src/render/camera.js src/render/world_view.js test/chat_guidance.test.js
```

Exit 0.

```text

/home/cp/code/tk-ui-16/test/chat_guidance.test.js
  61:25  warning  'p' is assigned a value but never used  no-unused-vars

✖ 1 problem (0 errors, 1 warning)

```

### build-initial

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build
```

Exit 0.

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.63 MiB
    asset app.cedacf982be71294ff13.js 2.69 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.63 MiB (7.67 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.cedacf982be71294ff13.js 2.69 MiB 3 auxiliary assets
  orphan modules 469 KiB [orphan] 139 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.31 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.49 MiB
      modules by path ./src/game/*.js 990 KiB 103 modules
      modules by path ./src/components/*.js 89.5 KiB 8 modules
      ./src/index.js + 65 modules 314 KiB [built] [code generated]
      ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss 131 KiB [built] [code generated]
  json modules 1.83 MiB
    ./src/data/event_types.json 16.4 KiB [built] [code generated]
    ./src/data/crops.json 80 bytes [built] [code generated]
    ./src/data/secret_activities.json 1.01 KiB [built] [code generated]
    ./src/data/conversation_lines.json 1.81 MiB [built] [code generated]

  WARNING in asset size limit: The following asset(s) exceed the recommended size limit (244 KiB).
  This can impact web performance.
  Assets: 
    app.cedacf982be71294ff13.js (2.69 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 65 modules (314 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (131 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.63 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.cedacf982be71294ff13.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 44585 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1276 ms
```

### build

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build
```

Exit 0.

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.63 MiB
    asset app.e0051474b1fc6bc2ec02.js 2.69 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.63 MiB (7.67 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.e0051474b1fc6bc2ec02.js 2.69 MiB 3 auxiliary assets
  orphan modules 469 KiB [orphan] 139 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.31 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.49 MiB
      modules by path ./src/game/*.js 990 KiB 103 modules
      modules by path ./src/components/*.js 89.5 KiB 8 modules
      ./src/index.js + 65 modules 314 KiB [built] [code generated]
      ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss 131 KiB [built] [code generated]
  json modules 1.83 MiB
    ./src/data/event_types.json 16.4 KiB [built] [code generated]
    ./src/data/crops.json 80 bytes [built] [code generated]
    ./src/data/secret_activities.json 1.01 KiB [built] [code generated]
    ./src/data/conversation_lines.json 1.81 MiB [built] [code generated]

  WARNING in asset size limit: The following asset(s) exceed the recommended size limit (244 KiB).
  This can impact web performance.
  Assets: 
    app.e0051474b1fc6bc2ec02.js (2.69 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 65 modules (314 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (131 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.63 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.e0051474b1fc6bc2ec02.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 29272 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1080 ms
```

### driver-syntax

```sh
node --check shots/ui-16/play.cjs
```

Exit 0.

```text
```

### whitespace

```sh
git diff --check
```

Exit 0.

```text
```

Command: `sha256sum --check shots/ui-16/src.sha256`. Exit 0. Every listed file printed `OK`. [Literal output](ui-16/source-check.txt).

Command: `sha256sum --check shots/ui-16/dist.sha256`. Exit 0. Every listed file printed `OK`. [Literal output](ui-16/artifact-check.txt).

The final source and dist hash checks passed after play. The build embeds the base HEAD because the source diff was uncommitted when compiled. The saved content hashes identify the exact tested source and artifact. The implementation commit above contains that source. No source changed after the final build.
