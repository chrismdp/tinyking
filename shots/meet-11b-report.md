Completed on `meet-11`, from `e3fd4e64337e6453f1a29f0f0f433511071cf64c`.
Source and test commit: `1752b4e5612e34f1b6df98e2e527f77d00276dba`.

The oath test now proves that an assigned, unfinished approach survives 1.1 hours while eligible. It then checks immediate cancellation on lost trust, a meal, or departure. Every case preserves the original contact object, grants no oath, captures no target, leaves no queued job or active player task, and reports the actual reason.

This exposed a real bug before the source fix: `expireChatApproach` did not recheck oath eligibility. The revised test failed on lost trust while the other 26 tests passed. The two-line manager fix rechecks the intent each frame and suppresses movement recovery when that intent is unavailable. The visible failure message remains available through `chatResultMessage`.

The blocked-route test now blocks the route before enqueue. It asserts immediate failure without movement, contact, capture, or leftover jobs. Impossible recovery offers no action. Restoring the route exposes Move closer at the same clock value. The action queues exactly one `chat` order with `approachOnly:true` for the actual person. Simulation completes it within `SPEECH_REACH`, clears the old `talkResult`, releases attention, and records no conversation. No source fix was needed for this contract.

The oath test expands from one case to three, adding two tests. Existing assertions elsewhere remain intact. ESLint required Jest globals, quote and indentation fixes in the older file, and removal of unused imports.

The two-file command ran for the baseline, revised red test, and green result:

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest --runInBand --runTestsByPath test/replay2_findings.test.js test/replay_findings.test.js
```

| Stage | Exit | Literal result | Complete output |
| --- | --- | --- | --- |
| Baseline | 1 | 2 failed suites; 2 failed, 23 passed, 25 total tests | [baseline.txt](meet-11b/baseline.txt) |
| Revised regression before source fix | 1 | 1 failed, 1 passed suite; 1 failed, 26 passed, 27 total tests | [contract-red.txt](meet-11b/contract-red.txt) |
| After source fix | 0 | 2 passed suites; 27 passed, 27 total tests | [replay.txt](meet-11b/replay.txt) |

Chat, route, guidance, manager, player-order, interaction, and customs checks:

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npx jest --runInBand --runTestsByPath test/chat*.test.js test/*routes.test.js test/manager.test.js test/people_orders.test.js test/people_interactions.test.js test/village_customs.test.js
```

Exit 0. [Complete literal output](meet-11b/related.txt). Overlapping globs selected `chat_routes.test.js` twice: 22 suite runs cover 21 distinct files.

```text
Test Suites: 22 passed, 22 total
Tests:       299 passed, 299 total
Snapshots:   0 total
Time:        31.956 s, estimated 46 s
```

Final ESLint:

```sh
npx eslint --max-warnings 0 src/game/manager.js test/replay2_findings.test.js test/replay_findings.test.js
```

Exit 0, zero warnings, [no stdout or stderr](meet-11b/eslint.txt). The [initial lint failure](meet-11b/eslint-initial.txt) reported 226 errors and 40 warnings before the lint fixes.

One production build:

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build
```

Exit 0. [Complete literal output](meet-11b/build.txt). The app compiled with the same three bundle-size warnings described in the previous report; the save worker compiled successfully.

One whole-suite run, explicitly authorised by this brief as the exception to the builder affected-only rule:

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest --silent
```

Exit 0. [Complete literal output](meet-11b/full.txt):

```text
Test Suites: 187 passed, 187 total
Tests:       1792 passed, 1792 total
Snapshots:   1 passed, 1 total
Time:        128.89 s
```

Source and test [hashes](meet-11b/frozen.sha256) matched after all gates. Source and test `git diff --check` passed. Raw output receipts preserve tool whitespace. Dependencies already existed as a private directory; no install was needed. This JavaScript area has no typecheck command. No additional browser review ran; the changed contracts used the real simulation fixture. All writes stayed inside this worktree. No delegation, other-branch inspection, push, stash, vault or ledger writes occurred. Ports 8080, 8081, and 8082 were untouched. No unresolved functional failures remain.
