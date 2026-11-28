TinyKing now keeps the current speech above a separate scrolling area for controls and replies. End chat stays in a fixed footer.

Worktree: `/home/cp/code/tk-chat8`. Branch: `chat-layout-8`. Base: `49ef0dcc7330f44dd6ef88cb0b41025db58a73b4`.

- `src/components/chat_panel.js` moves the controls, choices, subjects and history into `.chat-options`. Speech and the footer remain outside it.
- `src/style.scss` bounds the dialog to the viewport, reduces icon cell height, gives names room to wrap and removes the ellipsis rule.
- `src/components/chat_presentation.js` stays unchanged. Playback, locked cells, explanations, match counts and keyboard handlers keep their existing logic.

This is a view change. No logic moved and no Jest tests were added or changed.

The private dependency install was required. `npm ci` added 1,056 packages in 13 seconds. It reported existing peer, engine and deprecation warnings, plus 18 moderate audit findings. Package files stayed unchanged.

The affected gate used the existing chat, answer, row, tiredness and keeping-question tests. No full suite ran. This JavaScript project has no TypeScript configuration or typecheck command.

Affected Jest:

```text
$ flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --runTestsByPath test/chat.test.js test/chat_answers.test.js test/chat_row_rules.test.js test/chat_tiredness.test.js test/chat_own_question.test.js

Test Suites: 5 passed, 5 total
Tests:       88 passed, 88 total
Snapshots:   0 total
Time:        21.358 s
Ran all test suites within paths "test/chat.test.js", "test/chat_answers.test.js", "test/chat_row_rules.test.js", "test/chat_tiredness.test.js", "test/chat_own_question.test.js".

Exit status: 0
```

Initial ESLint:

```text
$ npx eslint src/components/chat_panel.js src/components/chat_presentation.js

/home/cp/code/tk-chat8/src/components/chat_panel.js
   89:1  warning  Expected indentation of 6 spaces but found 4  indent
   90:1  warning  Expected indentation of 6 spaces but found 4  indent
   91:1  warning  Expected indentation of 6 spaces but found 4  indent
   92:1  warning  Expected indentation of 8 spaces but found 6  indent
   93:1  warning  Expected indentation of 6 spaces but found 4  indent
   94:1  warning  Expected indentation of 6 spaces but found 4  indent
   95:1  warning  Expected indentation of 6 spaces but found 4  indent
   96:1  warning  Expected indentation of 6 spaces but found 4  indent
   97:1  warning  Expected indentation of 8 spaces but found 6  indent
   98:1  warning  Expected indentation of 8 spaces but found 6  indent
   99:1  warning  Expected indentation of 6 spaces but found 4  indent
  100:1  warning  Expected indentation of 6 spaces but found 4  indent
  101:1  warning  Expected indentation of 6 spaces but found 4  indent
  102:1  warning  Expected indentation of 6 spaces but found 4  indent

✖ 14 problems (0 errors, 14 warnings)
  0 errors and 14 warnings potentially fixable with the `--fix` option.


Exit status: 0
```

Source ESLint:

```text
$ npx eslint src/components/chat_panel.js src/components/chat_presentation.js

Exit status: 0
```

Production build (one run):

```text
$ flock -w 7200 /tmp/27agents-gate-2.lock npm run build

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.feb2d8c60772f0e56c49.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.63 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.feb2d8c60772f0e56c49.js 2.68 MiB 3 auxiliary assets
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
    app.feb2d8c60772f0e56c49.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.feb2d8c60772f0e56c49.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 16680 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 595 ms

Exit status: 0
```

The app build completed in 16.680 seconds. The save worker build completed in 0.595 seconds. Webpack reported three bundle-size warnings.

The final browser pass used the compiled artifact with:

```text
python3 scripts/serve-frozen.py dist --port 8185
node shots/chat-layout-8/capture.cjs http://127.0.0.1:8185/
```

The source and artifact were frozen during this pass. `chat-layout-8/frozen-artifact.json` records their SHA-256 hashes.

The screenshots use an explicitly labelled initial scene on seed 13. The closest village elder starts beside the player. He starts with Social regard of 20, a prior contact and tiredness of 0.75. The actual UI opens Chat about the local oath. The engine supplies its authored explanation, six locked Tired cells, two spoken icons and the required answers. The script never assigns speech, choices, an active chat or matching results.

The second scene starts the same elder rested, with fresh patience. It preserves the completed oath conversation. This scene supplies the portrait-name captures through another actual Chat.

The first two preview attempts did not produce a panel. The first found no chat-ready neighbour in the discovered area. The second selected a neighbour who then went somewhere else, and the normal approach ended with the existing availability explanation. These attempts are retained in `chat-layout-8/preview-browser-initial.log` and `chat-layout-8/preview-browser.log`. They are scenario limitations, not layout failures. The labelled initial scene then produced the early preview before the production build.

All six final screenshots came from the frozen production build. The browser command exited 0, with no page or console errors. The complete receipt is [browser.log](chat-layout-8/browser.log), and the measured results are [observations.json](chat-layout-8/observations.json).

| Criterion | Evidence |
| --- | --- |
| Speech stays visible with a long line and a full row | [390×844](chat-layout-8/phone-long-full-row.png), [1280×720](chat-layout-8/desktop-long-full-row.png). The authored oath explanation fills multiple lines. All eight occupied cells are visible with both scroll positions at zero. |
| End chat stays reachable | The same two captures show the enabled 44px button inside the viewport. Clicking End chat closes the real conversation. |
| Choices scroll while speech stays fixed | [390×844 after scrolling](chat-layout-8/phone-choices-scrolled.png), [1280×720 after scrolling](chat-layout-8/desktop-choices-scrolled.png). The speech text, speech coordinates and End chat coordinates stay unchanged. |
| Portrait names appear in full | [390×844](chat-layout-8/phone-portrait-name.png), [1280×720](chat-layout-8/desktop-portrait-name.png). “your uncle Hugh Seesi” wraps onto two lines. The label has no horizontal or vertical text overflow. |
| Existing controls and conversation rules remain | The browser checks the exact Tired explanation, non-matching Tired cells, visible match counts, required answers in a full row, Tab and Shift+Tab focus wrapping, Enter to choose an answer, End chat and Escape. The existing affected Jest tests cover locked grievances, tiredness, answers, row rules and ordinary chat. |

| Viewport | Speech top to bottom | End chat top to bottom | Controls scroll, before to after |
| --- | --- | --- | --- |
| 390×844 | 101.97–397.17px | 779.00–823.00px | 0–442px |
| 1280×720 | 123.08–307.59px | 641.00–685.00px | 0–228px |

The page and outer dialog stay at scroll position zero. The long speech stays readable throughout scrolling and focus changes. Game time stays paused throughout the first conversation.

Limits: these are Chromium viewport captures, not physical-phone or Safari checks. The full-row browser scene uses eight cells. Grievance rendering was not observed in this browser pass, but its markup, styles, explanation and matching logic are unchanged, and the existing locked-cell tests passed. No independent full play review or whole test suite ran.

The final artifact and source hashes matched after capture. The owned preview server PID was 55048. The owned frozen server PID was 64116. Both were verified against this worktree and stopped by PID. Ports 8080, 8081 and 8082 were not used. No other branch was read, no delegation ran and nothing was pushed.

Source whitespace check:

```text
$ git diff --cached --check -- src/components/chat_panel.js src/style.scss

Exit status: 0
```

The commit containing this report also contains both source changes, all six final screenshots, gate receipts, the frozen artifact hashes and browser observations. Its SHA is returned in the final handoff.

The capture helper is included with the evidence for repeatability. ESLint formatted its quotes and indentation after the captures. No browser actions or assertions changed.

Capture helper formatting:

```text
$ npx eslint --fix shots/chat-layout-8/capture.cjs

Exit status: 0
```

Final ESLint, including the capture helper:

```text
$ npx eslint src/components/chat_panel.js src/components/chat_presentation.js shots/chat-layout-8/capture.cjs

Exit status: 0
```

The complete staged whitespace check also reported trailing spaces in the verbatim webpack output and extra final blank lines in the evidence. Those receipts retain the original output. The source-only whitespace check passed.
