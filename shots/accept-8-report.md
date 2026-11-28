Accept the chat layout at frozen candidate `b29b26a097c3975d7c705091b869ef3de0c25c12`. Speech and End chat stay visible at both requested sizes. All offered replies remain reachable and readable. I found no blocking overlap, lost control, horizontal overflow, or text clipped outside the intended scroll region.

The long oath needs scrolling before a complete reply card appears. This adds a minor usability cost. The first reply title remains visible. One phone swipe reveals both complete replies, and the selected reply plus Say this fits comfortably. The player can read the whole oath throughout that action.

Reviewed on 28 November 2026, branch `chat-accept-8`, using Google Chrome 148.0.7778.178 and the production build served on `127.0.0.1:8186`. The build's `dist/COMMITHASH` is the frozen candidate. No files in `src/` changed. Nothing was pushed.

The worktree needed `npm ci`. It installed 1,056 packages in 18 seconds. The application build took 39.956 seconds and reported three bundle-size warnings. The save worker built in 1.664 seconds. The build ran once.

The focused play used one genuinely generated seed-13 world, with no fixtures, imported saves, injected relationships, assigned needs, assigned clock, or fabricated results. There was no saved weekly world in this worktree. The explicit seed URL uses ordinary game generation. Browser selection and camera movement used public `ui.actions`, with read-only state to locate people and inspect availability. Chat subjects, replies, icon explanations and End chat used actual controls. Normal simulation ticks from the existing `advanceTime` helper advanced meals, sleep and movement during preparation. Time stopped normally inside each conversation. The paused 3D ticker was stopped during focused dialogue inspection, as in the repository's existing chat helper, and restarted afterwards. Speech playback, DOM layout and browser input remained live.

Seven encounters opened across six NPCs: Geoffrey, Emmeline twice, Alan, Nicholas, Hugh and Mabel. The oath and request were exchanges within Hugh's encounter. Six settled encounters remain valid after excluding Nicholas's prematurely captured terminal playback. The table records each required subject and the extra referral. Every listed settled view was observed at both 390×844 and 1280×720. Full-card counts include the complete card, icons and supporting text inside the choices region, at scroll position zero.

| Conversation and actual action | Phone full cards | Desktop full cards | Speech / End chat without scroll | Choices and clipping | Evidence, phone / desktop |
| --- | ---: | ---: | --- | --- | --- |
| Family: Geoffrey Jobari. Answer the weather greeting, open Other subjects → Family, ask “Who are your people?” He keeps his family private. | 1 of 4 | 2 of 4 | Both visible / both visible | All four reachable. No overlap. Lower cards clip only at the scroll boundary. | [390](accept-8/01-family-390.png) / [1280](accept-8/01-family-1280.png) |
| Work: Emmeline Frifoblo. Open Other subjects → Work, ask “Has the workshop been here long?” | 1 of 4 | 2 of 4 | Both visible / both visible | All four readable by scrolling. No overlap. | [390](accept-8/02-work-390.png) / [1280](accept-8/02-work-1280.png) |
| Help referral: reopen Emmeline, open Help, ask “Anyone hereabouts need a hand?” She refers the player to Elias Bobarin. | 1 of 1 | 1 of 1 | Both visible / both visible | The complete acknowledgement fits. This referral is separate from the actual request below. | [390](accept-8/03-request-390.png) / [1280](accept-8/03-request-1280.png) |
| Tired NPC: Alan Frifoblo, at game day 0.901389. Three locked Tired cells plus two greeting icons occupy five of six slots. | 2 of 4 | 2 of 4 | Both visible / both visible | Remaining replies scroll into view. Tapping Tired displays its full explanation. No overlap. | [390](accept-8/04-tired-390.png) / [1280](accept-8/04-tired-1280.png) |
| Actual request: Hugh Seesi. Say “I am Dionisia Seesi's child.” He recognises the player and asks them to carry news to Margaret. | 1 of 3 | 2 of 3 | Both visible / both visible | Accept, decline and oath lines are reachable. Declining produces “Fair enough.” | [390](accept-8/06-kin-recognition-390.png) / [1280](accept-8/06-kin-recognition-1280.png) |
| Oath: Hugh Seesi. Decline the news request, then say “I would like to swear the local oath.” His 357-character speech appears above a full eight-slot row. | 0 of 2 initially, 2 after swipe | 0 of 2 initially, 2 after keyboard scroll | Both visible / both visible | Initial cards are cut at the scroll boundary. One swipe reveals both complete cards. Touch selection and Say this record actual oath membership. | [390 initial](accept-8/07-oath-long-390.png) / [1280 initial](accept-8/07-oath-long-1280.png), [390 scrolled](accept-8/07-oath-touch-scroll-390.png), [390 selected](accept-8/07-oath-touch-selected-390.png) |
| Refusal: Mabel Frifoblo. Open Family and ask “Have you family here in Reedbrook?” She refuses, then her row fills and she ends the exchange. | 2 of 4 before reply, no further choices after ending | 2 of 4 before reply, no further choices after ending | Both visible / both visible | The completed exchange intentionally offers End chat instead of more replies. Spoken lines preserve the refusal. No overlap. | [390 opening](accept-8/08-new-neighbour-390.png) / [1280 opening](accept-8/08-new-neighbour-1280.png), [390 ending](accept-8/08-family-refusal-390.png) / [1280 ending](accept-8/08-family-refusal-1280.png), [390 refusal transcript](accept-8/08-refusal-transcript-390.png) / [1280 refusal transcript](accept-8/08-refusal-transcript-1280.png) |

The main usability observation is the initial oath view. To reproduce the observed case:

1. Open `http://localhost:8186/?seed=13`, choose Start new game, then Start game.
2. Visit Hugh Seesi, the Reedbrook elder and smith, during an available evening window. The observed first encounter opened at game day `1.854166666666798`, approximately 20:30 on day two. Three Tired cells were already present.
3. Say “I am Dionisia Seesi's child.” Hugh recognises the relationship and offers the real news request `terrain5_3-favour-11`.
4. Choose “I can't take that on just now.” Wait for “Fair enough.”
5. Choose “I would like to swear the local oath.” Wait for the complete oath speech. The row contains Tired ×3, Work, Agnes, Hugh, Help and Woodland, with zero of eight slots free.
6. At 390×844, return the choices scroll region to its top. The first reply title appears above the footer, but its complete card does not fit in the remaining initial view. The desktop also shows only part of each reply card.
7. On the phone, swipe upward inside the choices region from approximately `(210,710)` to `(210,450)`. The region scrolls 245 pixels. Both 139-pixel reply cards fit within the 349-pixel region. The speech and End chat remain visible.
8. Tap “I swear the local oath.” The selected card and Say this appear together. Tap Say this. The actual membership becomes `oath`.

The initial phone screenshot shows the exact tradeoff:

![Full row and long oath at 390×844, with the first reply partly visible](accept-8/07-oath-long-390.png)

The selected phone reply remains fully readable and tappable:

![Selected oath reply with Say this, while the entire speech and End chat remain visible](accept-8/07-oath-touch-selected-390.png)

Input observations:

| Input | Actual result | Evidence |
| --- | --- | --- |
| Phone touch swipe in Emmeline's work chat | Scrolled from 0 to 404 pixels. Three complete replies became visible. Speech and End chat stayed fixed. The gesture did not select a reply. | [Touch scroll](accept-8/02-work-touch-scroll.png) |
| Phone touch selection in Alan's tired chat | The first tap left transcript length unchanged at one and revealed Say this. The second tap spoke the line and produced a real family referral. | [Selected reply](accept-8/04-tired-touch-selected.png), [NPC reply](accept-8/04-tired-family-reply-390.png) |
| Phone touch selection in the full-row oath | A complete reply and Say this fit together after one swipe. Confirmation recorded actual oath membership. | [Selected oath reply](accept-8/07-oath-touch-selected-390.png), `oath-taken` in [observations](accept-8/observations.jsonl) |
| Tab through Emmeline's work chat | Reached every reply, Other subjects, spoken lines and End chat. The region scrolled to 341/404 pixels as focus moved and wrapped within the dialog. | [Keyboard scroll](accept-8/02-work-keyboard-scroll.png), `keyboard-tabs` in [observations](accept-8/observations.jsonl) |
| Tab through the desktop oath | Reached both replies and scrolled the region to 184 pixels. Both complete cards became visible. | [Desktop keyboard scroll](accept-8/07-oath-keyboard-1280.png) |
| Page Down with keyboard focus inside Mabel's phone chat | Scrolled the region to 345 pixels and exposed three complete replies. Speech and End chat stayed visible. | [Phone Page Down](accept-8/08-keyboard-page-down-390.png) |
| Tired icon on phone and desktop | Displayed “Tired: they are tired and do not want a long chat. This cell cannot match and stays until the chat ends.” The explanation fitted and left complete replies available. | [390 explanation](accept-8/04-tired-explanation-390.png) / [1280 explanation](accept-8/04-tired-explanation-1280.png) |

Touch and keyboard scrolling behaved consistently during the observed gestures. This is desktop Chromium touch emulation, not a physical-phone performance measurement. I did not measure frame rates or claim native-device momentum behaviour.

Chat-only provisional ratings:

| Quality | Rating | Judgment |
| --- | --- | --- |
| Informative | 4/5 | Speaker labels, full speech, reply matches, risks and the Tired explanation communicate the current exchange. The oath's whole promise remains readable. |
| Immersive | 4/5 | Speech stays anchored above replies. Kin recognition, a concrete news request and privacy refusals give the dialogue a clear social context. |
| Intuitive | 4/5 | End chat stays in place. Swiping and keyboard focus reveal replies, and touch confirmation is clear. The initial long-oath view costs an extra scroll before a complete card appears. |
| Fun | 4/5 | Visible matching and real responses make choices meaningful. Scrolling never blocked a chosen response in this pass. These are provisional judgments from this one session. |

The browser measurements, actual transcripts, scroll positions, input records and oath result are saved in [observations.jsonl](accept-8/observations.jsonl). A small local browser operator is saved in [operator.cjs](accept-8/operator.cjs). It is acceptance tooling only. No repository runtime or existing driver was edited.

Failed attempts and limits remain part of the evidence. The first server was launched as a shell background process and exited when that shell ended. The first mechanical attempt therefore failed with `ERR_CONNECTION_REFUSED`, exit 1. Its [literal log](accept-8/playtest-attempt1.log), [JSON receipt](accept-8/mechanical-attempt1/playtest-report.json) and [screenshot](accept-8/mechanical-attempt1/playtest-failure.png) are retained. The replacement server ran in a persistent owned process.

Several real Chat approaches ended with normal availability messages because the NPC started walking or working before contact. Andrew also refused all contact through the ordinary unfriendly-person rule. These were preparation outcomes, not evidence of chat-panel clipping. Selection then used the existing rules on detached snapshots and actual movement to an available person. No availability or disposition was changed.

An initial local XPath selector was invalid before any reply was submitted. I corrected the local operator. Nicholas's risky help offer did produce the real social-closeness rebuff and a regard penalty, but the operator captured the player's line before terminal speech playback finished. The [phone](accept-8/05-refusal-390.png) and [desktop](accept-8/05-refusal-1280.png) images are retained as an invalid final-refusal capture. I corrected the operator's terminal wait and used Mabel's separate real refusal as settled visual evidence. Her refusal is visible in the actual spoken-lines controls. I did not reload or reconstruct Nicholas's state.

Mechanical play completed successfully, exit 0. All 26 recorded checks passed, including actual chosen Chat contact, native pause, End chat release, physical gift delivery, movement, work, shelter completion, resize, the debug deep link and no console errors. The command used the repository's real UI driver and an explicit seed URL. Its [JSON receipt](accept-8/mechanical/playtest-report.json) and literal output below preserve the actual outcomes.

The standard storyboard did not work against this production build. It ran once and exited 1 at `waitForCharacter`, after its existing 300,000 ms wait for the observer timed out. It produced zero story frames and zero story actions. Its [failure screenshot](accept-8/storyboard/failure.png), [JSON receipt](accept-8/storyboard/story.json) and [literal output](accept-8/storyboard.log) are retained.

The driver creates a fresh browser page without setting `window.__TINYKING_PLAYTEST__`. The production application exposes `window.tinyking` only when that flag is set. `waitForCharacter` requires `window.tinyking.renderer`, so the standard driver cannot pass that wait. The failure screenshot shows that the actual character screen loaded. This is a driver incompatibility, not demonstrated chat-layout failure. The focused operator and mechanical driver both opted into the existing observer. I did not edit or rerun the standard storyboard. Full storyboard coverage remains unproved.

This diff contains documentation, screenshots and local acceptance evidence. It reaches no application code. No Jest suite or typecheck applies to this evidence-only diff. No whole suite ran. The required production build and browser commands are recorded below. The source-freeze check and local operator syntax check both exited 0 with no output:

```text
$ git diff --exit-code b29b26a -- src/
[no output]
[exit 0]
$ node --check shots/accept-8/operator.cjs
[no output]
[exit 0]
```

A formatting-only check identified two trailing spaces in the original webpack output. I retained them to preserve the literal receipt. This did not inspect or fail application behaviour:

```text
$ git diff --cached --check
shots/accept-8/build.log:32: trailing whitespace.
+  Assets: 
shots/accept-8/build.log:45: trailing whitespace.
+  WARNING in webpack performance recommendations: 
[exit 2]
```

Only the owned frozen server, PID `67137`, received SIGTERM. Its recorded command and `/proc` working directory matched this worktree before termination. The process ended and all owned acceptance browsers closed. Ports 8080, 8081 and 8082 were untouched. The [stop receipt](accept-8/server-stop.json) records the verified PID, command, directory and signal.

Literal command output follows. The complete setup output also remains in [npm-ci.log](accept-8/npm-ci.log).

```text
$ npm run build

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.d7846e3235995f014cd4.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.63 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.d7846e3235995f014cd4.js 2.68 MiB 3 auxiliary assets
  orphan modules 482 KiB [orphan] 140 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.29 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.47 MiB
      modules by path ./src/game/*.js 962 KiB 99 modules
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
    app.d7846e3235995f014cd4.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.d7846e3235995f014cd4.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 39956 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 1664 ms

[exit 0]
```

```text
$ PLAYTEST_OUT=shots/accept-8/mechanical CHROME=/usr/bin/google-chrome flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- 'http://localhost:8186/?seed=13'

> tinyking@1.0.0 playtest
> node scripts/playtest.js http://localhost:8186/?seed=13

STARTUP menu ready after 3.076 seconds
STARTUP character/world ready after 76.963 seconds
STARTUP click Start new game to standing: 84.294 seconds (includes character screen and arrival)
PASS the world loads and reports the seed requested by the URL or served world - {"loaded":true,"seed":13,"expectedSeed":13,"source":"URL","matches":true}
PASS the arrival starts without camp, walks two hexes, makes camp and hands over standing in 4–6 seconds - {"seconds":5.3430000000000035,"noCamp":true,"steps":2,"walked":true,"nearCamp":true,"standing":true,"bundle":true,"locked":true,"gameDays":0}
PASS the player starts at a camp with a bedroll and no house
PASS a waiting build is replaced by explicit chopping and finishes on a new build order
STARTUP menu ready after 3.543 seconds
STARTUP character/world ready after 94.657 seconds
PASS clicking a villager selects it - {"selected":"terrain5_3-person-4145"}
PASS explicit Cut down work makes natural terrain eligible for designation - {"site":{"id":"terrain5_3-694","trees":["terrain5_3-2309"],"eligible":true,"distance":211.80033736339502},"after":[{"id":"terrain5_3-739","trees":[],"eligible":true,"distance":96.18618445634972},{"id":"terrain5_3-695","trees":[],"eligible":true,"distance":100.01252583764267},{"id":"terrain5_3-784","trees":[],"eligible":true,"distance":100.5446705613693},{"id":"terrain5_3-694","trees":[],"eligible":true,"distance":173.18872186793104},{"id":"terrain5_3-568","trees":[],"eligible":true,"distance":359.786746719095},{"id":"terrain5_3-569","trees":[],"eligible":true,"distance":376.6359980895185},{"id":"terrain5_3-613","trees":[],"eligible":true,"distance":459.05170475586533}]}
EXPLORE neighbour {"care":"Wait half an hour","before":0.42847222222222203,"after":0.44999999999999973}
EXPLORE neighbour {"person":"w5_3-social-77","moved":"terrain5_3-700","beforeKnown":91,"afterKnown":99}
EXPLORE neighbour {"person":"w6_3-social-116","moved":"terrain5_3-702","beforeKnown":99,"afterKnown":109}
EXPLORE neighbour {"person":"w6_3-social-82","moved":"terrain5_3-704","beforeKnown":109,"afterKnown":119}
EXPLORE neighbour {"person":"w6_3-social-82","moved":"terrain5_3-750","beforeKnown":119,"afterKnown":129}
EXPLORE neighbour {"person":"w6_3-social-82","moved":"terrain5_3-839","beforeKnown":129,"afterKnown":139}
PASS clicking a tile opens its job menu, and Move here starts an order - {"target":"terrain5_3-794"}
PASS the current order appears in the status strip
PASS Chat starts a personal order from the person panel - {"person":"w6_3-social-82"}
PASS the person panel has no Recruit order
PASS Create Field, Create Stockpile and Cut down can be ordered from the popups - {"fieldTile":"terrain5_3-796","stockpileTile":"terrain5_3-694","tree":"terrain5_3-2263"}
PASS the player walks to the ordered tile - {"walker":"terrain5_3-person-4145","from":149,"to":4}
PASS the completed task leaves the panel
CHAT approach w6_3-social-82
CHAT declined during approach {"personId":"w6_3-social-82","message":"They are walking to Family cottage. Try there after they arrive, or chat with another neighbour.","availability":true}
EXPLORE neighbour {"person":"w5_3-social-68","moved":"terrain5_3-924","beforeKnown":141,"afterKnown":151}
EXPLORE neighbour {"person":"w5_3-social-77","moved":"terrain5_3-926","beforeKnown":151,"afterKnown":165}
EXPLORE neighbour {"person":"w5_3-social-77","moved":"terrain5_3-1007","beforeKnown":165,"afterKnown":175}
EXPLORE neighbour {"person":"w5_3-social-102","moved":"terrain5_3-1045","beforeKnown":175,"afterKnown":180}
EXPLORE neighbour {"person":"w5_3-social-86","moved":"terrain5_3-1081","beforeKnown":180,"afterKnown":189}
EXPLORE neighbour {"person":"w5_3-social-86","moved":"terrain5_3-1042","beforeKnown":189,"afterKnown":194}
CHAT approach w6_3-social-116
CHAT panel open w6_3-social-116
CHAT line player.introduction.player_name.base.03
PASS Chat pauses the world, chosen lines make contact and End chat releases the panel - {"person":"w6_3-social-116","lines":[{"id":"player.introduction.player_name.base.03","family":"introduction","disabled":false,"matches":0,"score":0}],"pops":[{"kind":"person","personId":"terrain5_3-person-4145","score":-1,"amount":0,"listenerId":"w6_3-social-116"}],"contact":{"day":0.6180555555555547,"position":{"x":2566.884826173783,"y":1428.0196398910978},"otherPosition":{"x":2514.7641439056797,"y":1451.8811684185957}}}
RESTART Create Field {"previous":"terrain5_3-796","selected":"terrain5_3-796","candidates":["terrain5_3-796","terrain5_3-797","terrain5_3-969","terrain5_3-1009","terrain5_3-752","terrain5_3-751","terrain5_3-753","terrain5_3-663","terrain5_3-613","terrain5_3-784","terrain5_3-695","terrain5_3-569","terrain5_3-568"]}
RESTART Create Stockpile {"previous":"terrain5_3-694","selected":"terrain5_3-694","candidates":["terrain5_3-694","terrain5_3-751","terrain5_3-752","terrain5_3-795","terrain5_3-797","terrain5_3-707","terrain5_3-750","terrain5_3-753","terrain5_3-706","terrain5_3-708","terrain5_3-663","terrain5_3-969","terrain5_3-1009","terrain5_3-613","terrain5_3-569","terrain5_3-784","terrain5_3-695","terrain5_3-568","terrain5_3-739"]}
RESTART Cut down {"previous":"terrain5_3-2263","selected":"terrain5_3-2263","candidates":["terrain5_3-2263","terrain5_3-3879","terrain5_3-2407","terrain5_3-3881","terrain5_3-2238","terrain5_3-2239","terrain5_3-2366","terrain5_3-2330","terrain5_3-2419","terrain5_3-2420","terrain5_3-2406","terrain5_3-2418","terrain5_3-2379","terrain5_3-2329","terrain5_3-2405","terrain5_3-2365","terrain5_3-2214","terrain5_3-2213","terrain5_3-2429","terrain5_3-2342","terrain5_3-3882","terrain5_3-2417","terrain5_3-2328","terrain5_3-2442","terrain5_3-2178","terrain5_3-3883","terrain5_3-2443","terrain5_3-2143","terrain5_3-2456","terrain5_3-2177","terrain5_3-2457","terrain5_3-3886","terrain5_3-2458","terrain5_3-2144","terrain5_3-2454","terrain5_3-3884","terrain5_3-2142","terrain5_3-3885","terrain5_3-3887","terrain5_3-2455","terrain5_3-2459","terrain5_3-2100","terrain5_3-2471","terrain5_3-2145","terrain5_3-2060","terrain5_3-2488","terrain5_3-3890","terrain5_3-2489","terrain5_3-2101","terrain5_3-2507","terrain5_3-3891","terrain5_3-3892","terrain5_3-2061","terrain5_3-2102","terrain5_3-2508","terrain5_3-3893","terrain5_3-2017","terrain5_3-2557","terrain5_3-2558","terrain5_3-2559","terrain5_3-2583","terrain5_3-2584","terrain5_3-2146","terrain5_3-2062","terrain5_3-2065","terrain5_3-2103","terrain5_3-2066","terrain5_3-2104","terrain5_3-2067","terrain5_3-2314","terrain5_3-2295","terrain5_3-2241","terrain5_3-2105","terrain5_3-2068","terrain5_3-2147","terrain5_3-2106","terrain5_3-2357","terrain5_3-2069","terrain5_3-2242","terrain5_3-2185","terrain5_3-2358","terrain5_3-2385","terrain5_3-2107","terrain5_3-2186","terrain5_3-2386","terrain5_3-2271","terrain5_3-2343","terrain5_3-2370","terrain5_3-2410","terrain5_3-2359","terrain5_3-2071","terrain5_3-2344","terrain5_3-2315","terrain5_3-2108","terrain5_3-2434","terrain5_3-2187","terrain5_3-2371","terrain5_3-2296","terrain5_3-2297","terrain5_3-2335","terrain5_3-2109","terrain5_3-2220","terrain5_3-2072","terrain5_3-2272","terrain5_3-2073","terrain5_3-2221","terrain5_3-2222","terrain5_3-2110","terrain5_3-2074","terrain5_3-2111","terrain5_3-2345","terrain5_3-2399","terrain5_3-2387","terrain5_3-2336","terrain5_3-2346","terrain5_3-2388","terrain5_3-2337","terrain5_3-2400","terrain5_3-2389","terrain5_3-2401","terrain5_3-2423","terrain5_3-2449","terrain5_3-2411","terrain5_3-2466","terrain5_3-2499"]}
EXPLORE neighbour {"person":"w5_3-social-66","moved":"terrain5_3-744","beforeKnown":206,"afterKnown":207}
PASS Gift chooser queues a real item for delivery
PASS the player walks over and gives the gift - {"itemId":"terrain5_3-4171","type":"wood","owner":"w5_3-social-96","personId":"w5_3-social-96","distance":9.583595860379397,"receiptDay":1.0138888888888888,"observedDay":1.0145833333333334}
SIMULATION observation 1/12 {"day":1.036805555555559,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.03680555555555524,"requestsStarted":true,"winter":false,"frames":5.562000000051256}}
SIMULATION observation 2/12 {"day":1.0576388888888957,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.01597222222222188,"requestsStarted":true,"winter":false,"frames":0.5400000000540466}}
SIMULATION observation 3/12 {"day":1.1493055555555767,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.024305555555555185,"requestsStarted":true,"winter":false,"frames":2.5220000000582345}}
SIMULATION observation 4/12 {"day":1.2500000000000369,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":-4.371503159461554e-16,"requestsStarted":true,"winter":false,"frames":0.5220000000582345}}
SIMULATION observation 5/12 {"day":1.2506944444444814,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.0006944444444440073,"requestsStarted":true,"winter":false,"frames":8.522000000058235}}
SIMULATION observation 6/12 {"day":1.2520833333333705,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.002083333333332896,"requestsStarted":true,"winter":false,"frames":5.520000000061028}}
SIMULATION observation 7/12 {"day":1.2534722222222596,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.0034722222222217853,"requestsStarted":true,"winter":false,"frames":0.5200000000610281}}
SIMULATION observation 8/12 {"day":1.2541666666667042,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.0041666666666662295,"requestsStarted":true,"winter":false,"frames":8.514000000062424}}
SIMULATION observation 9/12 {"day":1.2555555555555933,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.005555555555555119,"requestsStarted":true,"winter":false,"frames":3.514000000062424}}
SIMULATION observation 10/12 {"day":1.2562500000000378,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.006249999999999563,"requestsStarted":true,"winter":false,"frames":9.51600000005963}}
SIMULATION observation 11/12 {"day":1.257638888888927,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.007638888888888452,"requestsStarted":true,"winter":false,"frames":5.518000000063821}}
SIMULATION observation 12/12 {"day":1.2659722222222616,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.015972222222221777,"requestsStarted":true,"winter":false,"frames":2.5000000000680096}}
PASS villagers move about - {"moved":39,"of":83,"gameHours":6}
PASS villagers are drawn on the ground - {"worstOffGround":0}
ground heights seen under villagers: 113 130 139 147 148 180 182 187 191 192 193 198 214
PASS the orders are carried out (or still waiting their turn) - {"fields":1,"fieldWaiting":false,"stockpiles":1,"stockpileWaiting":false,"chatted":true,"chatWaiting":false,"treeGone":true,"treeWaiting":false}
PASS at least one of those orders is done - {"fields":1,"fieldWaiting":false,"stockpiles":1,"stockpileWaiting":false,"chatted":true,"chatWaiting":false,"treeGone":true,"treeWaiting":false}
PASS a lean-to site can be placed from the popup
PASS logs are delivered and a lean-to finishes - {"seconds":42.015,"gameHours":4}
PASS the view follows a window resize - {"width":960,"height":640}
PASS the real debug deep link serves the SPA entry
PASS the targeted playtest ran to the end
PASS no console errors - []

[exit 0]
```

```text
$ PLAYTEST_OUT=shots/accept-8/mechanical CHROME=/usr/bin/google-chrome npm run playtest -- 'http://localhost:8186/?seed=13' (first server attempt)

> tinyking@1.0.0 playtest
> node scripts/playtest.js http://localhost:8186/?seed=13

page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:8186/?seed=13
Call log:
[2m  - navigating to "http://localhost:8186/?seed=13", waiting until "load"[22m

    at opening (/home/cp/code/tk-accept8/scripts/playtest.js:101:14)
    at /home/cp/code/tk-accept8/scripts/playtest.js:76:40
FAIL the playtest ran to the end - "page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:8186/?seed=13"
PASS no console errors - []

[exit 1]
```

```text
$ CHROME=/usr/bin/google-chrome flock -w 7200 /tmp/27agents-gate.lock npm run storyboard -- http://localhost:8186/ shots/accept-8/storyboard

> tinyking@1.0.0 storyboard
> node scripts/storyboard.js http://localhost:8186/ shots/accept-8/storyboard

STARTUP menu ready after 2.856 seconds
page.waitForFunction: Timeout 300000ms exceeded.
    at waitForCharacter (/home/cp/code/tk-accept8/scripts/acceptance-selection.js:443:14)
    at async /home/cp/code/tk-accept8/scripts/storyboard.js:66:5 {
  log: [],
  name: 'TimeoutError'
}

[exit 1]
```
