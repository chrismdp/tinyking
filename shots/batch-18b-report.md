# Batch 18b builder report

Fixed the four findings on `batch-18`, based on `1b3866768fd8c9026d5bde75ac2dcca12071d300`. The delivery commit is given in the final handoff. Source stayed frozen during the focused live play; [frozen-src.sha256](batch-18b/frozen-src.sha256) records all 198 source files and [frozen-dist.sha256](batch-18b/frozen-dist.sha256) records the production artifacts.

## Changes and acceptance evidence

1. **Phone popup compositing.** The positioned Popper shell now has visible overflow. A bounded inner `.popper-content` owns scrolling, an opaque background and paint containment; the shell isolates its stacking context. The map remains visible around the actual Family Cottage card at 390×844 using Chromium revision 1255 with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. [Phone popup](batch-18b/03-door-popup-home-phone.png), [desktop popup](batch-18b/04-door-popup-home-desktop.png), [later phone recheck](batch-18b/12-door-later-phone.png). These are normal screenshots with no presentation overrides.

   Native mouse-wheel scrolling reached `scrollTop=163` in the ordinary 399px card content. Expanding the existing development-only debug disclosure provided real content taller than either viewport: 1,037px. Its bounded phone card was 236px tall and scrolled to 801; the desktop card was 630px tall and scrolled to 407. [Ordinary scroll](batch-18b/05-popup-scrolled-phone.png), [tall phone scroll](batch-18b/06-tall-popup-scrolled-phone.png), [tall desktop scroll](batch-18b/07-tall-popup-scrolled-desktop.png). No extra content was injected.

2. **Door framing with the unfinished home card.** `freeMapRect` uses actual element bounds, including the complete activity strip and individual notice children. Both drawing and focusing now use the family marker's real height, 115 world units plus 26 for each stacked lead. Previously the camera framed height 70. The Journal action earned through Geoffrey's family reply showed Hugh's door while a timber order had interrupted the lean-to build. The popup ended at y=396.3125 and the home card raised the strip to y=514.8125. After 16px margins, the measured free rectangle was x=12–378, y=412.3125–498.8125, with framing target (195, 455.5625). The whole gold marker is visibly within the gap. [Journal and home card](batch-18b/02-journal-door-home-phone.png), [phone](batch-18b/03-door-popup-home-phone.png), [desktop](batch-18b/04-door-popup-home-desktop.png). Closing the popup restored the notice stack and kept the door clear: [phone notices](batch-18b/13-door-with-notices-phone.png), [desktop notices](batch-18b/14-door-with-notices-desktop.png).

   Five regression cases cover three popup/strip height combinations, a notice stack, and actual stacked marker heights. Existing tests were not edited.

3. **Meal search and other activities.** Gift and Chat refusals now share `describeActivity` in `chat_availability.js`. It explicitly describes all 61 primitive task functions the planner can emit, including food search, collection, storage, travel, social visits and brief task cleanup. `recover_meal` says “looking for a meal”. The existing `chatReadyAt`/`chatReadyLabel` path supplies a return time when measurable; the timed chopping regression checks “around 12pm” in both refusals. No finishing time is invented for an unmeasured search.

   During normal play, an unintroduced neighbour (`terrain5_3-person-4147`) began `recover_meal` with `hungry: true` and hunger 0.9232271534211994. Offering an actual owned log through the gift chooser produced “They are looking for a meal. Offer the gift after they finish.” The clock, player position and existing Rest order stayed identical before and after refusal. [Phone refusal](batch-18b/10-meal-search-gift-phone.png), [desktop refusal](batch-18b/11-meal-search-gift-desktop.png). The original named Geoffrey case was not repeated; the live check used this naturally hungry neighbour.

4. **Outdoor refusal.** `chatUnfriendly` chooses “They do not want to talk to you” for outdoor targets and retains “They will not come out to talk” for indoor targets. This prefix is shared by both negative-goodwill and hostile-disposition refusals. A living neighbour on discovered ground (`w5_3-social-80`) refused while outdoors, running `walk_to`; `interior` was null. The visible refusal uses the outdoor wording. [Phone](batch-18b/08-outdoor-unfriendly-phone.png), [desktop](batch-18b/09-outdoor-unfriendly-desktop.png). This live case exercised hostile disposition. The temporary negative-goodwill version and indoor wording were reviewed in the shared code, not separately triggered in the browser. No tests were added for copy or layout.

## Play controls and limits

The [browser controller](batch-18b/browser.cjs) ran against the frozen development server at `http://localhost:8198/?seed=13`. The production build used the same frozen source. [evidence.json](batch-18b/evidence.json) preserves literal browser commands, results, measured element bounds, screenshots and failed-command records. There were no browser command failures or uncaught page errors. Its 15 captured frames include the early preview and final feature evidence. The two `reference-*` images came only from the explicitly authorised acceptance branch.

The player remained William Clebasi (`terrain5_3-person-4145`), seed 13, from 9am through about 5:08pm on Day 1. Selection and orders used public `ui.actions` or rendered controls. Family directions came from an actual spoken question. Timber came from normal chopping. Only the normal ticker and native Rest advanced simulation; pauses were observer pauses. There was no fixture, save injection, clock assignment, manual tick, relationship edit, position edit or inventory edit. The tall-content check opened the existing Info debug disclosure. Screenshots use resized desktop Chromium viewports, not a physical phone or touch device. No whole-suite, mechanical playtest or storyboard run was performed.

Dependencies were already installed in this worktree (336 MiB); `npm ci` was unnecessary. Manifests were unchanged. This plain JavaScript repository has no applicable TypeScript area or typecheck script. No delegation, other model, stash, push, vault write, delegation-log write or bench-ledger write occurred. Only the brief's acceptance branch/report/screenshots were read outside the current branch.

The first test-first run exposed 48 activity-description failures. Its initial Three.js camera test could not load the package's ESM wrapper in Jest; that was a test harness error, not a camera assertion failure. The camera tests were replaced with pure framing-function regressions, run red before adding that module, then green. [Original red output](batch-18b/test-red.txt), [pure framing red](batch-18b/framing-red.txt), [focused green](batch-18b/test-green.txt). The final affected gate below includes both new files and all relevant existing refusal, visit, gift, guidance, route, family and order tests.

The production build ran exactly once and passed with three bundle-size warnings. [command-receipts.json](batch-18b/command-receipts.json) retains the exact output strings of the three final gate commands, including whitespace. Display logs trim trailing spaces only.

## Literal final gate output

### affected Jest

Command: `flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand test/camera_framing.test.js test/refusal_activity.test.js test/chat_availability.test.js test/chat_visits.test.js test/gift_delivery.test.js test/chat_guidance.test.js test/chat_routes.test.js test/chat_tiredness.test.js test/replay_findings.test.js test/replay2_findings.test.js test/family_leads.test.js test/chat_acceptance.test.js test/manager.test.js`

Exit: `0`.

```text

Test Suites: 13 passed, 13 total
Tests:       212 passed, 212 total
Snapshots:   0 total
Time:        23.077 s, estimated 27 s
Ran all test suites matching test/camera_framing.test.js|test/refusal_activity.test.js|test/chat_availability.test.js|test/chat_visits.test.js|test/gift_delivery.test.js|test/chat_guidance.test.js|test/chat_routes.test.js|test/chat_tiredness.test.js|test/replay_findings.test.js|test/replay2_findings.test.js|test/family_leads.test.js|test/chat_acceptance.test.js|test/manager.test.js.
```

### ESLint

Command: `npx eslint src`

Exit: `0`.

Output: empty (zero bytes).

### production build

Command: `flock -w 7200 /tmp/27agents-gate-2.lock npm run build`

Exit: `0`.

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.65 MiB
    asset app.7c8d02eaaeadf097bd4a.js 2.71 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.65 MiB (7.7 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.7c8d02eaaeadf097bd4a.js 2.71 MiB 3 auxiliary assets
  orphan modules 471 KiB [orphan] 139 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.33 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.51 MiB
      modules by path ./src/game/*.js 1010 KiB 105 modules
      modules by path ./src/components/*.js 88.3 KiB 8 modules
      ./src/index.js + 66 modules 316 KiB [built] [code generated]
      ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss 133 KiB [built] [code generated]
  json modules 1.83 MiB
    ./src/data/event_types.json 16.4 KiB [built] [code generated]
    ./src/data/crops.json 80 bytes [built] [code generated]
    ./src/data/secret_activities.json 1.01 KiB [built] [code generated]
    ./src/data/conversation_lines.json 1.81 MiB [built] [code generated]

  WARNING in asset size limit: The following asset(s) exceed the recommended size limit (244 KiB).
  This can impact web performance.
  Assets:
    app.7c8d02eaaeadf097bd4a.js (2.71 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (316 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (133 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.65 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.7c8d02eaaeadf097bd4a.js

  WARNING in webpack performance recommendations:
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 36475 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1072 ms
```

## Evidence verification and cleanup

`node shots/batch-18b/verify.cjs` exited 0. Literal output:

```text
PASS actual phone popup ends at 396.3125; raised home strip starts at 514.8125; free map rectangle {"left":12,"top":412.3125,"right":378,"bottom":498.8125}
PASS framing target at (195, 455.5625) lies inside that measured gap; visible full marker checked in screenshots 03 and 12
PASS 06-tall-popup-scrolled-phone: 1037px content in 236px card, viewport 844px, native wheel scrollTop 801
PASS 07-tall-popup-scrolled-desktop: 1037px content in 630px card, viewport 900px, native wheel scrollTop 407
PASS actual recover_meal refusal: They are looking for a meal. Offer the gift after they finish. Hunger 0.9232271534211994; clock, position and Rest order unchanged
PASS outdoor refusal: interior null, task walk_to, message They do not want to talk to you. A gift they like or an offered favour can improve goodwill, but their tastes and disposition will not change. Try another neighbour.
PASS all four fixes captured at both 390x844 and 1440x900; notices and later popup recheck preserved
PASS 15 screenshot headers and viewport dimensions; no browser command failures or uncaught page errors
```

`sha256sum -c shots/batch-18b/frozen-src.sha256` and the equivalent `frozen-dist.sha256` command exited 0. Every file was unchanged. Their complete outputs are [source check](batch-18b/frozen-src-check.txt) and [artifact check](batch-18b/frozen-dist-check.txt). `node --check shots/batch-18b/browser.cjs` and `git diff --check` exited 0 with no output.

Chromium closed through its API, printed `CLOSED`, and the controller exited 0 after terminal EOF. The server PID was 208256. Its `/proc` working directory, command and listener were verified before SIGTERM; the server tool session exited 0. The process disappeared and port 8198 had no listener. [Stop receipt](batch-18b/server-stop.json), [listener after cleanup](batch-18b/server-after.txt). Ports 8080, 8081 and 8082 were untouched.

No required implementation work remains. The physical-device and separately unobserved wording cases above are the limits of this focused builder play.

The first staged whitespace check found an extra blank line at the end of the server display log. It was removed; the repeated staged check passed with no output. [Initial output](batch-18b/staged-whitespace-initial.txt), [final empty output](batch-18b/staged-whitespace.txt).
