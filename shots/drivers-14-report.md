The driver fixes passed the affected tests. Browser acceptance remains red. All three planned playtests exited 1, and the single standard storyboard exited 1. Full storyboard completion is unproved.

`discoverTimber` now checks care before returning already known timber, earning rights, or moving to a frontier. If energy is below 20 or tiredness exceeds .9, it clicks the real Rest button and runs normal simulation. An existing sleep finishes without clicking its disabled Rest button. The original 180-second stall deadline remains. Only physical movement or another hour of actual sleep renews it. A failed rest or recovery failure throws. The five-minute shelter deadline and four-log/completed-lean-to assertion are unchanged.

The gift observer requires a new canonical handoff event for this player and recipient. It reports an absent, failed or waiting gift order with its recipient, order and application message. It does not wait for a receipt timeout after a refused order. Existing item, ownership and ten-unit handoff checks remain. Reporting the refusal was the chosen option in the brief; the driver does not silently switch recipients.

The storyboard now installs `window.__TINYKING_PLAYTEST__` before navigation, matching the playtest. Its character/world readiness check passed in 85.124 seconds. The next failure was a real moving-person refusal, not the old missing-observer timeout. No files in `src/`, existing tests, dependency files or build configuration changed.

The new [regression tests](../test/playtest_driver.test.js) first reproduced the known-timber early return. They run native Rest and gift delivery through the existing simulation. They cover high tiredness with sufficient energy, low energy, the exact threshold, existing sleep, stalled rest, refused-order reporting, and exclusion of old gift receipts. Native rest completed eight- and twelve-hour nights before returning wood. The refused-order unit test uses a labelled initial failure snapshot. Actual browser refusals are recorded separately below.

The final affected gate passed 21 tests across two suites. Earlier red output and fixture corrections are retained below. No existing assertion was weakened. This JavaScript repository defines no separate typecheck; relevant syntax and ESLint checks passed. No whole suite ran, and no module-graph exception was needed.

One production build ran, followed by ordinary seed-13 world generation. `npm ci` installed 1,056 packages in 10 seconds; the private `node_modules` used 336 MiB. The build exited 0 with three webpack bundle-size warnings. World generation took 91.23 seconds and produced SHA-256 `43fc68e5e53f128804a556be8788f1d66f9a7593dedb5aa650e104311b718338`.

The frozen server command was `python3 scripts/serve-frozen.py dist --port 8194`. The served application identified `f0713962f9e2a9105ab1f1c3f070faefc27cf6ff`; application source is unchanged from that base. The browser commands used Google Chrome 148.0.7778.178, `CHROME=/usr/bin/google-chrome`, and a worktree-local `TMPDIR`. The three playtests ran consecutively in one background runner, without an overall process timeout or retries. The storyboard ran once without `--closeout`. All used the shared evaluation lock. Source, drivers, world and build stayed frozen across all four commands: [235-file manifest before](drivers-14/freeze-before.json), [identical manifest after](drivers-14/freeze-after.json), [runner](drivers-14/run.py), [receipts](drivers-14/results.json).

Command durations below include waiting for the shared lock. The first browser started about nine minutes after its command queued. Shared-host CPU load was not isolated. No build or Jest run from this worker overlapped an acceptance browser.

| Command | Exit | Passed checks | Command wall time | Literal output and receipt |
| --- | ---: | ---: | ---: | --- |
| `flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- http://localhost:8194/` (playtest-1) | 1 | 16/17 | 1377.512 s | [Output](drivers-14/playtest-1.log), [receipt](drivers-14/playtest-1-receipt.json) |
| `flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- http://localhost:8194/` (playtest-2) | 1 | 16/17 | 1192.825 s | [Output](drivers-14/playtest-2.log), [receipt](drivers-14/playtest-2-receipt.json) |
| `flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- http://localhost:8194/` (playtest-3) | 1 | 25/26 | 1516.728 s | [Output](drivers-14/playtest-3.log), [receipt](drivers-14/playtest-3-receipt.json) |
| `flock -w 7200 /tmp/27agents-gate.lock npm run storyboard -- http://localhost:8194/ shots/drivers-14/storyboard` (storyboard) | 1 | Incomplete | 340.054 s | [Output](drivers-14/storyboard.log), [receipt](drivers-14/storyboard-receipt.json) |

Runs 1 and 2 ended at refused `give_gift` orders. Both snapshots show recipient `w5_3-social-96` hungry and indoors, with the player outside and still holding the wood. The application supplied its generic unavailable-recipient reason. No gift was counted as delivered, and neither attempt reached late construction. These observations do not isolate hunger from the indoor/outdoor handoff boundary as the refusal's cause. [Run 1 observations](drivers-14/playtest-1-gift-refusal.json), [run 2 observations](drivers-14/playtest-2-gift-refusal.json), [run 1 screenshot](drivers-14/playtest-1/playtest-failure.png), [run 2 screenshot](drivers-14/playtest-2/playtest-failure.png).

Run 3 delivered the real gift at 9.583595860379397 units and completed late construction. It retained the unrelated arrival timing failure: 6.054699999999254 seconds exceeds the unchanged six-second maximum. All other recorded arrival conditions passed. The cause of that timing excess was not isolated, and it remains a failure.

Every playtest FAIL line follows verbatim, in run order.

playtest-1, exit 1:

```text
FAIL the playtest ran to the end - "Gift delivery ended without a handoff: {\"personId\":\"w5_3-social-96\",\"day\":1.4229166666667306,\"job\":{\"gift\":{\"type\":\"wood\",\"amount\":1,\"id\":\"terrain5_3-4171\",\"sourceId\":\"terrain5_3-4171\"},\"id\":\"task-27\",\"job\":{\"key\":\"give_gift\"},\"targetId\":\"w5_3-social-96\",\"progress\":0,\"waiting\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"assignedId\":null,\"giftItem\":\"terrain5_3-4171\",\"detail\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"failed\":true}}"
```

playtest-2, exit 1:

```text
FAIL the playtest ran to the end - "Gift delivery ended without a handoff: {\"personId\":\"w5_3-social-96\",\"day\":1.4229166666667306,\"job\":{\"gift\":{\"type\":\"wood\",\"amount\":1,\"id\":\"terrain5_3-4171\",\"sourceId\":\"terrain5_3-4171\"},\"id\":\"task-26\",\"job\":{\"key\":\"give_gift\"},\"targetId\":\"w5_3-social-96\",\"progress\":0,\"waiting\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"assignedId\":null,\"giftItem\":\"terrain5_3-4171\",\"detail\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"failed\":true}}"
```

playtest-3, exit 1:

```text
FAIL the arrival starts without camp, walks two hexes, makes camp and hands over standing in 4–6 seconds - {"seconds":6.054699999999254,"noCamp":true,"steps":2,"walked":true,"nearCamp":true,"standing":true,"bundle":true,"locked":true,"gameDays":0}
```

The late construction result in run 3 was:

```text
PASS logs are delivered and a lean-to finishes - {"seconds":97.266,"gameHours":4}
```

The [late survey](drivers-14/playtest-3/later-timber-exploration.json) recorded energy 75.26666666666536 and tiredness 0.4866056970534371. This browser reached late work already rested. It did not exercise the new above-threshold Rest branch; the native regression tests cover that branch. The [completion frame](drivers-14/playtest-3/completed-shelter-desktop.png) and [26-check report](drivers-14/playtest-3/playtest-report.json) are retained.

The storyboard reached the character screen, arrival and villager frames, then stopped on its first farmer approach at day 0.4958333333333329. The actual result said “They are walking.” No Chat panel opened. The [story record](drivers-14/storyboard/story.json), [failure frame](drivers-14/storyboard/failure.png), and [full state](drivers-14/storyboard/failure-state.json) remain. The recorded browser error list is empty. The required end-to-end storyboard completion is still unproved. I retained the single attempt, reported the availability refusal, and did not change meeting rules or repeat the scenario for a passing result.

Only the owned frozen server, PID 139535, received SIGTERM after its exact command and working directory were checked. Its exit was -15. The PID disappeared and port 8194 closed. Ports 8080, 8081 and 8082 were untouched. [Cleanup receipt](drivers-14/cleanup.json), [final audit](drivers-14/final-audit.json). No delegation, push, stash, vault or ledger write occurred. The delivery commit SHA is returned with the delivery message.

The following records contain the literal output of every development gate, including red attempts. The raw log files preserve console whitespace. The staged whitespace command permits those literal line-end spaces. [Empty-output syntax/source receipts](drivers-14/checks.json) record exit 0 for the three `node --check` commands, `git diff --exit-code f071396 -- src/`, and `git diff --check`.

| Development gate | Exit | Literal output |
| --- | ---: | --- |
| Initial red regression: `flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --runTestsByPath test/playtest_driver.test.js` | 1 | [red.log](drivers-14/red.log) |
| First implementation, fixture corrections pending: `flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --runTestsByPath test/playtest_driver.test.js` | 1 | [fixture-first.log](drivers-14/fixture-first.log) |
| Affected gate, camp discovery fixture correction pending: `flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --changedSince=f071396` | 1 | [affected-first.log](drivers-14/affected-first.log) |
| Existing-sleep regression, red: `flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --changedSince=f071396` | 1 | [sleep-red.log](drivers-14/sleep-red.log) |
| Final affected gate: `flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --changedSince=f071396` | 0 | [affected.log](drivers-14/affected.log) |
| Initial lint, test globals missing: `npx eslint scripts/acceptance-selection.js scripts/playtest.js scripts/storyboard.js test/playtest_driver.test.js` | 1 | [lint-first.log](drivers-14/lint-first.log) |
| Lint after declaring test globals: `npx eslint scripts/acceptance-selection.js scripts/playtest.js scripts/storyboard.js test/playtest_driver.test.js` | 0 | [lint.log](drivers-14/lint.log) |
| Final lint: `npx eslint scripts/acceptance-selection.js scripts/playtest.js scripts/storyboard.js test/playtest_driver.test.js` | 0 | [lint-final.log](drivers-14/lint-final.log) |
| Production build: `flock -w 7200 /tmp/27agents-gate-2.lock npm run build` | 0 | [build.log](drivers-14/build.log) |
| World setup: `flock -w 7200 /tmp/27agents-gate-2.lock npm run build-world -- --seed 13` | 0 | [build-world.log](drivers-14/build-world.log) |

The expandable records below include the complete literal command output, including all four browser commands. Empty lint output is identified in prose.

<details>
<summary>Initial red regression (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --runTestsByPath test/playtest_driver.test.js`

```text
FAIL test/playtest_driver.test.js
  ● finishes real UI Rest before returning already known timber ({"tiredness":1.689,"energy":75,"day":1.75})

    expect(received).toEqual(expected) // deep equality

    - Expected  - 3
    + Received  + 1

    - Array [
    -   "rest",
    - ]
    + Array []

      56 |   const goods = JSON.stringify(s.ecs.good), known = JSON.stringify(s.ecs.playable[p].known);
      57 |   const steps = await discoverTimber(page, 5);
    > 58 |   expect(orders).toEqual(["rest"]);
         |                  ^
      59 |   expect(s.days).toBeGreaterThan(initial.day);
      60 |   expect(s.ecs.personable[p].tiredness).toBeLessThanOrEqual(.9);
      61 |   expect(s.ecs.personable[p].energy).toBeGreaterThanOrEqual(20);

      at test/playtest_driver.test.js:58:18

  ● finishes real UI Rest before returning already known timber ({"tiredness":0.5,"energy":19,"day":0.9166666666666666})

    expect(received).toEqual(expected) // deep equality

    - Expected  - 3
    + Received  + 1

    - Array [
    -   "rest",
    - ]
    + Array []

      56 |   const goods = JSON.stringify(s.ecs.good), known = JSON.stringify(s.ecs.playable[p].known);
      57 |   const steps = await discoverTimber(page, 5);
    > 58 |   expect(orders).toEqual(["rest"]);
         |                  ^
      59 |   expect(s.days).toBeGreaterThan(initial.day);
      60 |   expect(s.ecs.personable[p].tiredness).toBeLessThanOrEqual(.9);
      61 |   expect(s.ecs.personable[p].energy).toBeGreaterThanOrEqual(20);

      at test/playtest_driver.test.js:58:18

  ● reports stalled rest without pretending timber preparation completed

    expect(received).rejects.toThrow()

    Received promise resolved instead of rejected
    Resolved to value: [{"commonWoodland": [], "day": 1.75, "edge": "2", "frontierPermitted": true, "known": 14, "logs": 8, "needs": {"energy": 75, "tiredness": 1.689}, "position": {"id": "15", "x": 0, "y": 0}, "trees": ["17"]}]

      82 |   const { page, orders } = timberCare();
      83 |   page.waitForFunction.mockRejectedValue(new Error("real rest made no progress"));
    > 84 |   await expect(discoverTimber(page, 5)).rejects.toThrow("real rest made no progress");
         |         ^
      85 |   expect(orders).toEqual(["rest"]);
      86 | });
      87 |

      at expect (node_modules/expect/build/index.js:2116:15)
      at Object.<anonymous> (test/playtest_driver.test.js:84:9)

  ● reports an actual hungry recipient refusal promptly with the game reason

    TypeError: (0 , _acceptanceSelection.waitForGiftDelivery) is not a function

       98 | it("reports an actual hungry recipient refusal promptly with the game reason", async () => {
       99 |   const { state: s, person, player, item, page } = giftWorld(true);
    > 100 |   await expect(waitForGiftDelivery(page, person, [])).rejects.toThrow(/Gift delivery ended without a handoff:.*meal/);
          |                                   ^
      101 |   expect(s.days).toBeLessThan(.375 + 1 / 24);
      102 |   expect(s.ecs.controllable[item].controllerId).toBe(player);
      103 |   expect(s.events?.some(e => e.type == "gift")).toBeFalsy();

      at Object.<anonymous> (test/playtest_driver.test.js:100:35)

  ● proves a gift only from its new canonical handoff receipt

    TypeError: (0 , _acceptanceSelection.waitForGiftDelivery) is not a function

      106 | it("proves a gift only from its new canonical handoff receipt", async () => {
      107 |   const { state: s, person, item, page } = giftWorld();
    > 108 |   const delivery = await waitForGiftDelivery(page, person, []);
          |                                             ^
      109 |   expect(delivery).toMatchObject({ itemId: item, type: "heirloom", owner: person, personId: person });
      110 |   expect(delivery.distance).toBeLessThanOrEqual(10);
      111 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(1);

      at Object.<anonymous> (test/playtest_driver.test.js:108:45)

Test Suites: 1 failed, 1 total
Tests:       5 failed, 1 passed, 6 total
Snapshots:   0 total
Time:        3.279 s
Ran all test suites within paths "test/playtest_driver.test.js".
```

</details>

<details>
<summary>First implementation, fixture corrections pending (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --runTestsByPath test/playtest_driver.test.js`

```text
  console.log
    CARE actual Rest before work {"action":"rest","before":{"day":1.75,"needs":{"energy":75,"tiredness":1.689},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":0},"after":{"day":2.250000000000078,"needs":{"energy":100,"tiredness":0.18904999999998878},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":12.000000000000176}}

      at restBeforeWork (scripts/acceptance-selection.js:266:17)

  console.log
    CARE actual Rest before work {"action":"rest","before":{"day":0.9166666666666666,"needs":{"energy":19,"tiredness":0.5},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":0},"after":{"day":1.2500000000000386,"needs":{"energy":83.00000000000078,"tiredness":0.14166666666666666},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":7.999999999999977}}

      at restBeforeWork (scripts/acceptance-selection.js:266:17)

FAIL test/playtest_driver.test.js
  ● finishes real UI Rest before returning already known timber ({"tiredness":1.689,"energy":75,"day":1.75})

    TypeError: expect(received).toMatch(expected)

    Matcher error: received value must be a string

    Received has value: undefined

      60 |   expect(s.ecs.personable[p].tiredness).toBeLessThanOrEqual(.9);
      61 |   expect(s.ecs.personable[p].energy).toBeGreaterThanOrEqual(20);
    > 62 |   expect(s.ui.restSummary).toMatch(/You slept rough/);
         |                            ^
      63 |   expect(s.ecs.planner[p].task?.[0]).not.toBe("sleep");
      64 |   expect(s.ecs.manager[p].jobs).toEqual([]);
      65 |   expect(s.game_speed).toBe("paused");

      at test/playtest_driver.test.js:62:28

  ● finishes real UI Rest before returning already known timber ({"tiredness":0.5,"energy":19,"day":0.9166666666666666})

    TypeError: expect(received).toMatch(expected)

    Matcher error: received value must be a string

    Received has value: undefined

      60 |   expect(s.ecs.personable[p].tiredness).toBeLessThanOrEqual(.9);
      61 |   expect(s.ecs.personable[p].energy).toBeGreaterThanOrEqual(20);
    > 62 |   expect(s.ui.restSummary).toMatch(/You slept rough/);
         |                            ^
      63 |   expect(s.ecs.planner[p].task?.[0]).not.toBe("sleep");
      64 |   expect(s.ecs.manager[p].jobs).toEqual([]);
      65 |   expect(s.game_speed).toBe("paused");

      at test/playtest_driver.test.js:62:28

  ● reports an actual hungry recipient refusal promptly with the game reason

    expect(received).rejects.toThrow()

    Received promise resolved instead of rejected
    Resolved to value: {"distance": 3.961524227066314, "itemId": "item-11", "observedDay": 0.3965277777777777, "owner": "8", "personId": "8", "receiptDay": 0.39583333333333326, "type": "heirloom"}

       98 | it("reports an actual hungry recipient refusal promptly with the game reason", async () => {
       99 |   const { state: s, person, player, item, page } = giftWorld(true);
    > 100 |   await expect(waitForGiftDelivery(page, person, [])).rejects.toThrow(/Gift delivery ended without a handoff:.*meal/);
          |         ^
      101 |   expect(s.days).toBeLessThan(.375 + 1 / 24);
      102 |   expect(s.ecs.controllable[item].controllerId).toBe(player);
      103 |   expect(s.events?.some(e => e.type == "gift")).toBeFalsy();

      at expect (node_modules/expect/build/index.js:2116:15)
      at Object.<anonymous> (test/playtest_driver.test.js:100:9)

Test Suites: 1 failed, 1 total
Tests:       3 failed, 3 passed, 6 total
Snapshots:   0 total
Time:        1.187 s, estimated 4 s
Ran all test suites within paths "test/playtest_driver.test.js".
```

</details>

<details>
<summary>Affected gate, camp discovery fixture correction pending (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --changedSince=f071396`

```text
FAIL test/playtest_driver.test.js
  ● Console

    console.log
      CARE actual Rest before work {"action":"rest","before":{"day":1.75,"needs":{"energy":75,"tiredness":1.689},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":0},"after":{"day":2.250000000000078,"needs":{"energy":100,"tiredness":0.18904999999998878},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":12.000000000000176}}

      at restBeforeWork (scripts/acceptance-selection.js:266:17)

    console.log
      CARE actual Rest before work {"action":"rest","before":{"day":0.9166666666666666,"needs":{"energy":19,"tiredness":0.5},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":0},"after":{"day":1.2500000000000386,"needs":{"energy":83.00000000000078,"tiredness":0.14166666666666666},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":7.999999999999977}}

      at restBeforeWork (scripts/acceptance-selection.js:266:17)

  ● finishes real UI Rest before returning already known timber ({"tiredness":1.689,"energy":75,"day":1.75})

    expect(received).toBe(expected) // Object.is equality

    Expected: "[{\"x\":0,\"y\":0},{\"x\":1,\"y\":0},{\"x\":2,\"y\":0},{\"x\":3,\"y\":0},{\"x\":4,\"y\":0},{\"x\":5,\"y\":0},{\"x\":6,\"y\":0},{\"x\":7,\"y\":0},{\"x\":8,\"y\":0},{\"x\":9,\"y\":0},{\"x\":10,\"y\":0},{\"x\":11,\"y\":0},{\"x\":12,\"y\":0},{\"x\":13,\"y\":0}]"
    Received: "[{\"x\":0,\"y\":0},{\"x\":1,\"y\":0},{\"x\":2,\"y\":0},{\"x\":3,\"y\":0},{\"x\":4,\"y\":0},{\"x\":5,\"y\":0},{\"x\":6,\"y\":0},{\"x\":7,\"y\":0},{\"x\":8,\"y\":0},{\"x\":9,\"y\":0},{\"x\":10,\"y\":0},{\"x\":11,\"y\":0},{\"x\":12,\"y\":0},{\"x\":13,\"y\":0},{\"x\":-2,\"y\":-1},{\"x\":-2,\"y\":0},{\"x\":-2,\"y\":1},{\"x\":-1,\"y\":-2},{\"x\":-1,\"y\":-1},{\"x\":-1,\"y\":0},{\"x\":-1,\"y\":1},{\"x\":0,\"y\":-2},{\"x\":0,\"y\":-1},{\"x\":0,\"y\":1},{\"x\":0,\"y\":2},{\"x\":1,\"y\":-2},{\"x\":1,\"y\":-1},{\"x\":1,\"y\":1},{\"x\":2,\"y\":-1},{\"x\":2,\"y\":1}]"

      68 |   expect(steps[0].care.after.day).toBe(s.days);
      69 |   expect(JSON.stringify(s.ecs.good)).toBe(goods);
    > 70 |   expect(JSON.stringify(s.ecs.playable[p].known)).toBe(known);
         |                                                   ^
      71 | });
      72 |
      73 | it("leaves a player at the existing rest threshold alone", async () => {

      at test/playtest_driver.test.js:70:51

  ● finishes real UI Rest before returning already known timber ({"tiredness":0.5,"energy":19,"day":0.9166666666666666})

    expect(received).toBe(expected) // Object.is equality

    Expected: "[{\"x\":0,\"y\":0},{\"x\":1,\"y\":0},{\"x\":2,\"y\":0},{\"x\":3,\"y\":0},{\"x\":4,\"y\":0},{\"x\":5,\"y\":0},{\"x\":6,\"y\":0},{\"x\":7,\"y\":0},{\"x\":8,\"y\":0},{\"x\":9,\"y\":0},{\"x\":10,\"y\":0},{\"x\":11,\"y\":0},{\"x\":12,\"y\":0},{\"x\":13,\"y\":0}]"
    Received: "[{\"x\":0,\"y\":0},{\"x\":1,\"y\":0},{\"x\":2,\"y\":0},{\"x\":3,\"y\":0},{\"x\":4,\"y\":0},{\"x\":5,\"y\":0},{\"x\":6,\"y\":0},{\"x\":7,\"y\":0},{\"x\":8,\"y\":0},{\"x\":9,\"y\":0},{\"x\":10,\"y\":0},{\"x\":11,\"y\":0},{\"x\":12,\"y\":0},{\"x\":13,\"y\":0},{\"x\":-2,\"y\":-1},{\"x\":-2,\"y\":0},{\"x\":-2,\"y\":1},{\"x\":-1,\"y\":-2},{\"x\":-1,\"y\":-1},{\"x\":-1,\"y\":0},{\"x\":-1,\"y\":1},{\"x\":0,\"y\":-2},{\"x\":0,\"y\":-1},{\"x\":0,\"y\":1},{\"x\":0,\"y\":2},{\"x\":1,\"y\":-2},{\"x\":1,\"y\":-1},{\"x\":1,\"y\":1},{\"x\":2,\"y\":-1},{\"x\":2,\"y\":1}]"

      68 |   expect(steps[0].care.after.day).toBe(s.days);
      69 |   expect(JSON.stringify(s.ecs.good)).toBe(goods);
    > 70 |   expect(JSON.stringify(s.ecs.playable[p].known)).toBe(known);
         |                                                   ^
      71 | });
      72 |
      73 | it("leaves a player at the existing rest threshold alone", async () => {

      at test/playtest_driver.test.js:70:51


Test Suites: 1 failed, 1 passed, 2 total
Tests:       2 failed, 18 passed, 20 total
Snapshots:   0 total
Time:        1.598 s
Ran all test suites related to changed files.
```

</details>

<details>
<summary>Existing-sleep regression, red (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --changedSince=f071396`

```text
FAIL test/playtest_driver.test.js
  ● Console

    console.log
      CARE actual Rest before work {"action":"rest","before":{"day":1.75,"needs":{"energy":75,"tiredness":1.689},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":0},"after":{"day":2.250000000000078,"needs":{"energy":100,"tiredness":0.18904999999998878},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":12.000000000000176}}

      at restBeforeWork (scripts/acceptance-selection.js:266:17)

    console.log
      CARE actual Rest before work {"action":"rest","before":{"day":0.9166666666666666,"needs":{"energy":19,"tiredness":0.5},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":0},"after":{"day":1.2500000000000386,"needs":{"energy":83.00000000000078,"tiredness":0.14166666666666666},"position":{"x":0,"y":0,"id":"15"},"forcedRest":false,"sleepHours":7.999999999999977}}

      at restBeforeWork (scripts/acceptance-selection.js:266:17)

  ● lets an existing native sleep finish while the UI Rest button is disabled

    Rest button is disabled while sleeping

      100 |   s.game_speed = "paused";
      101 |   expect(s.ecs.planner[p].task?.[0]).toBe("sleep");
    > 102 |   page.getByRole = () => { throw new Error("Rest button is disabled while sleeping"); };
          |                                  ^
      103 |   await discoverTimber(page, 5);
      104 |   expect(orders).toEqual([]);
      105 |   expect(s.ecs.planner[p].task?.[0]).not.toBe("sleep");

      at Object.page.getByRole (test/playtest_driver.test.js:102:34)
      at restBeforeWork (scripts/acceptance-selection.js:257:14)
      at discoverTimber (scripts/acceptance-selection.js:424:17)
      at Object.<anonymous> (test/playtest_driver.test.js:103:3)


Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 20 passed, 21 total
Snapshots:   0 total
Time:        1.537 s, estimated 2 s
Ran all test suites related to changed files.
```

</details>

<details>
<summary>Final affected gate (exit 0)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npx jest --runInBand --changedSince=f071396`

```text

Test Suites: 2 passed, 2 total
Tests:       21 passed, 21 total
Snapshots:   0 total
Time:        2.564 s
Ran all test suites related to changed files.
```

</details>

<details>
<summary>Initial lint, test globals missing (exit 1)</summary>

`npx eslint scripts/acceptance-selection.js scripts/playtest.js scripts/storyboard.js test/playtest_driver.test.js`

```text

/home/cp/code/tk-drivers-14/test/playtest_driver.test.js
    1:1   error  'jest' is not defined       no-undef
   12:1   error  'afterEach' is not defined  no-undef
   12:26  error  'global' is not defined     no-undef
   15:3   error  'global' is not defined     no-undef
   18:22  error  'jest' is not defined       no-undef
   19:7   error  'expect' is not defined     no-undef
   22:9   error  'expect' is not defined     no-undef
   41:5   error  'expect' is not defined     no-undef
   45:5   error  'expect' is not defined     no-undef
   51:1   error  'it' is not defined         no-undef
   58:3   error  'expect' is not defined     no-undef
   59:3   error  'expect' is not defined     no-undef
   60:3   error  'expect' is not defined     no-undef
   61:3   error  'expect' is not defined     no-undef
   62:3   error  'expect' is not defined     no-undef
   63:3   error  'expect' is not defined     no-undef
   64:3   error  'expect' is not defined     no-undef
   65:3   error  'expect' is not defined     no-undef
   66:3   error  'expect' is not defined     no-undef
   67:3   error  'expect' is not defined     no-undef
   68:3   error  'expect' is not defined     no-undef
   69:3   error  'expect' is not defined     no-undef
   70:3   error  'expect' is not defined     no-undef
   73:1   error  'it' is not defined         no-undef
   77:3   error  'expect' is not defined     no-undef
   78:3   error  'expect' is not defined     no-undef
   79:3   error  'expect' is not defined     no-undef
   82:1   error  'it' is not defined         no-undef
   85:9   error  'expect' is not defined     no-undef
   86:3   error  'expect' is not defined     no-undef
   99:1   error  'it' is not defined         no-undef
  107:9   error  'expect' is not defined     no-undef
  108:3   error  'expect' is not defined     no-undef
  109:3   error  'expect' is not defined     no-undef
  110:3   error  'expect' is not defined     no-undef
  113:1   error  'it' is not defined         no-undef
  116:3   error  'expect' is not defined     no-undef
  117:3   error  'expect' is not defined     no-undef
  118:3   error  'expect' is not defined     no-undef
  119:9   error  'expect' is not defined     no-undef

✖ 40 problems (40 errors, 0 warnings)

```

</details>

<details>
<summary>Lint after declaring test globals (exit 0)</summary>

`npx eslint scripts/acceptance-selection.js scripts/playtest.js scripts/storyboard.js test/playtest_driver.test.js`

The command produced no stdout or stderr.

</details>

<details>
<summary>Final lint (exit 0)</summary>

`npx eslint scripts/acceptance-selection.js scripts/playtest.js scripts/storyboard.js test/playtest_driver.test.js`

The command produced no stdout or stderr.

</details>

<details>
<summary>Production build (exit 0)</summary>

`flock -w 7200 /tmp/27agents-gate-2.lock npm run build`

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.62 MiB
    asset app.c3231bb01df84ece4487.js 2.68 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.62 MiB (7.64 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.c3231bb01df84ece4487.js 2.68 MiB 3 auxiliary assets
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
    app.c3231bb01df84ece4487.js (2.68 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 66 modules (326 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (129 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.62 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.c3231bb01df84ece4487.js

  WARNING in webpack performance recommendations: 
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 30161 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 676 ms
```

</details>

<details>
<summary>World setup (exit 0)</summary>

`flock -w 7200 /tmp/27agents-gate-2.lock npm run build-world -- --seed 13`

```text

> tinyking@1.0.0 build-world
> node scripts/build-world.js --seed 13

Building world 2026-W48 for seed 13
{"week":"2026-W48","key":"v1/2026-W48.json.gz","seed":13,"out":"/home/cp/code/tk-drivers-14/worlds/v1/2026-W48.json.gz","seconds":91.23,"compressedBytes":4552476,"MiB":4.342}
```

</details>

<details>
<summary>playtest-1 (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- http://localhost:8194/`

```text

> tinyking@1.0.0 playtest
> node scripts/playtest.js http://localhost:8194/

STARTUP menu ready after 2.557 seconds
STARTUP character/world ready after 4.846 seconds
STARTUP click Start new game to standing: 13.029 seconds (includes character screen and arrival)
PASS the world loads and reports the seed requested by the URL or served world - {"loaded":true,"seed":13,"expectedSeed":13,"source":"served world","matches":true}
PASS the arrival starts without camp, walks two hexes, makes camp and hands over standing in 4–6 seconds - {"seconds":5.350400000002237,"noCamp":true,"steps":2,"walked":true,"nearCamp":true,"standing":true,"bundle":true,"locked":true,"gameDays":0}
PASS the player starts at a camp with a bedroll and no house
PASS a waiting build is replaced by explicit chopping and finishes on a new build order
STARTUP menu ready after 3.458 seconds
STARTUP character/world ready after 4.042 seconds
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
PASS the player walks to the ordered tile - {"walker":"terrain5_3-person-4145","from":162,"to":4}
PASS the completed task leaves the panel
CHAT approach w6_3-social-82
CHAT declined during approach {"personId":"w6_3-social-82","message":"They are walking to Family cottage.","availability":true}
CHAT approach w6_3-social-87
CHAT declined during approach {"personId":"w6_3-social-87","message":"They are walking.","availability":true}
EXPLORE neighbour {"person":"w5_3-social-68","moved":"terrain5_3-924","beforeKnown":141,"afterKnown":151}
EXPLORE neighbour {"person":"w5_3-social-77","moved":"terrain5_3-926","beforeKnown":151,"afterKnown":165}
EXPLORE neighbour {"person":"w5_3-social-77","moved":"terrain5_3-1007","beforeKnown":165,"afterKnown":175}
EXPLORE neighbour {"person":"w5_3-social-102","moved":"terrain5_3-1045","beforeKnown":175,"afterKnown":180}
CHAT approach w5_3-social-61
CHAT declined during approach {"personId":"w5_3-social-61","message":"They are walking to weaver workshop.","availability":true}
EXPLORE neighbour {"person":"w6_3-social-116","moved":"terrain5_3-1081","beforeKnown":180,"afterKnown":189}
EXPLORE neighbour {"person":"w5_3-social-86","moved":"terrain5_3-1042","beforeKnown":189,"afterKnown":194}
CHAT approach w6_3-social-116
CHAT panel open w6_3-social-116
CHAT line player.introduction.player_name.base.03
PASS Chat pauses the world, chosen lines make contact and End chat releases the panel - {"person":"w6_3-social-116","lines":[{"id":"player.introduction.player_name.base.03","family":"introduction","disabled":false,"matches":0,"score":0}],"pops":[{"kind":"person","personId":"terrain5_3-person-4145","score":-1,"amount":0,"listenerId":"w6_3-social-116"}],"contact":{"day":0.620138888888888,"position":{"x":2566.884826173783,"y":1428.0196398910978},"otherPosition":{"x":2514.7641439056797,"y":1451.8811684185957}}}
RESTART Create Field {"previous":"terrain5_3-796","selected":"terrain5_3-796","candidates":["terrain5_3-796","terrain5_3-797","terrain5_3-969","terrain5_3-1009","terrain5_3-752","terrain5_3-751","terrain5_3-753","terrain5_3-663","terrain5_3-613","terrain5_3-784","terrain5_3-695","terrain5_3-569","terrain5_3-568"]}
RESTART Create Stockpile {"previous":"terrain5_3-694","selected":"terrain5_3-694","candidates":["terrain5_3-694","terrain5_3-751","terrain5_3-752","terrain5_3-795","terrain5_3-797","terrain5_3-707","terrain5_3-750","terrain5_3-753","terrain5_3-706","terrain5_3-708","terrain5_3-663","terrain5_3-969","terrain5_3-1009","terrain5_3-613","terrain5_3-569","terrain5_3-784","terrain5_3-695","terrain5_3-568","terrain5_3-739"]}
RESTART Cut down {"previous":"terrain5_3-2263","selected":"terrain5_3-2263","candidates":["terrain5_3-2263","terrain5_3-3879","terrain5_3-2407","terrain5_3-3881","terrain5_3-2238","terrain5_3-2239","terrain5_3-2366","terrain5_3-2330","terrain5_3-2419","terrain5_3-2420","terrain5_3-2406","terrain5_3-2418","terrain5_3-2379","terrain5_3-2329","terrain5_3-2405","terrain5_3-2365","terrain5_3-2214","terrain5_3-2213","terrain5_3-2429","terrain5_3-2342","terrain5_3-3882","terrain5_3-2417","terrain5_3-2328","terrain5_3-2442","terrain5_3-2178","terrain5_3-3883","terrain5_3-2443","terrain5_3-2143","terrain5_3-2456","terrain5_3-2177","terrain5_3-2457","terrain5_3-3886","terrain5_3-2458","terrain5_3-2144","terrain5_3-2454","terrain5_3-3884","terrain5_3-2142","terrain5_3-3885","terrain5_3-3887","terrain5_3-2455","terrain5_3-2459","terrain5_3-2100","terrain5_3-2471","terrain5_3-2145","terrain5_3-2060","terrain5_3-2488","terrain5_3-3890","terrain5_3-2489","terrain5_3-2101","terrain5_3-2507","terrain5_3-3891","terrain5_3-3892","terrain5_3-2061","terrain5_3-2102","terrain5_3-2508","terrain5_3-3893","terrain5_3-2017","terrain5_3-2557","terrain5_3-2558","terrain5_3-2559","terrain5_3-2583","terrain5_3-2584","terrain5_3-2146","terrain5_3-2062","terrain5_3-2065","terrain5_3-2103","terrain5_3-2066","terrain5_3-2104","terrain5_3-2067","terrain5_3-2314","terrain5_3-2295","terrain5_3-2241","terrain5_3-2105","terrain5_3-2068","terrain5_3-2147","terrain5_3-2106","terrain5_3-2357","terrain5_3-2069","terrain5_3-2242","terrain5_3-2185","terrain5_3-2358","terrain5_3-2385","terrain5_3-2107","terrain5_3-2186","terrain5_3-2386","terrain5_3-2271","terrain5_3-2343","terrain5_3-2370","terrain5_3-2410","terrain5_3-2359","terrain5_3-2071","terrain5_3-2344","terrain5_3-2315","terrain5_3-2108","terrain5_3-2434","terrain5_3-2187","terrain5_3-2371","terrain5_3-2296","terrain5_3-2297","terrain5_3-2335","terrain5_3-2109","terrain5_3-2220","terrain5_3-2072","terrain5_3-2272","terrain5_3-2073","terrain5_3-2221","terrain5_3-2222","terrain5_3-2110","terrain5_3-2074","terrain5_3-2111","terrain5_3-2345","terrain5_3-2399","terrain5_3-2387","terrain5_3-2336","terrain5_3-2346","terrain5_3-2388","terrain5_3-2337","terrain5_3-2400","terrain5_3-2389","terrain5_3-2401","terrain5_3-2423","terrain5_3-2449","terrain5_3-2411","terrain5_3-2466","terrain5_3-2499"]}
EXPLORE neighbour {"person":"w5_3-social-66","moved":"terrain5_3-744","beforeKnown":206,"afterKnown":207}
PASS Gift chooser queues a real item for delivery
Error: Gift delivery ended without a handoff: {"personId":"w5_3-social-96","day":1.4229166666667306,"job":{"gift":{"type":"wood","amount":1,"id":"terrain5_3-4171","sourceId":"terrain5_3-4171"},"id":"task-27","job":{"key":"give_gift"},"targetId":"w5_3-social-96","progress":0,"waiting":"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.","assignedId":null,"giftItem":"terrain5_3-4171","detail":"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.","failed":true}}
    at waitForGiftDelivery (/home/cp/code/tk-drivers-14/scripts/acceptance-selection.js:239:29)
    at async observeWork (/home/cp/code/tk-drivers-14/scripts/acceptance-selection.js:484:10)
    at async giveGift (/home/cp/code/tk-drivers-14/scripts/playtest.js:366:22)
    at async play (/home/cp/code/tk-drivers-14/scripts/playtest.js:605:5)
    at async /home/cp/code/tk-drivers-14/scripts/playtest.js:77:5
FAIL the playtest ran to the end - "Gift delivery ended without a handoff: {\"personId\":\"w5_3-social-96\",\"day\":1.4229166666667306,\"job\":{\"gift\":{\"type\":\"wood\",\"amount\":1,\"id\":\"terrain5_3-4171\",\"sourceId\":\"terrain5_3-4171\"},\"id\":\"task-27\",\"job\":{\"key\":\"give_gift\"},\"targetId\":\"w5_3-social-96\",\"progress\":0,\"waiting\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"assignedId\":null,\"giftItem\":\"terrain5_3-4171\",\"detail\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"failed\":true}}"
PASS no console errors - []
```

</details>

<details>
<summary>playtest-2 (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- http://localhost:8194/`

```text

> tinyking@1.0.0 playtest
> node scripts/playtest.js http://localhost:8194/

STARTUP menu ready after 2.391 seconds
STARTUP character/world ready after 6.194 seconds
STARTUP click Start new game to standing: 14.976 seconds (includes character screen and arrival)
PASS the world loads and reports the seed requested by the URL or served world - {"loaded":true,"seed":13,"expectedSeed":13,"source":"served world","matches":true}
PASS the arrival starts without camp, walks two hexes, makes camp and hands over standing in 4–6 seconds - {"seconds":5.289199999999255,"noCamp":true,"steps":2,"walked":true,"nearCamp":true,"standing":true,"bundle":true,"locked":true,"gameDays":0}
PASS the player starts at a camp with a bedroll and no house
PASS a waiting build is replaced by explicit chopping and finishes on a new build order
STARTUP menu ready after 4.073 seconds
STARTUP character/world ready after 5.349 seconds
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
CHAT declined during approach {"personId":"w6_3-social-82","message":"They are walking to Family cottage.","availability":true}
EXPLORE neighbour {"person":"w5_3-social-68","moved":"terrain5_3-924","beforeKnown":141,"afterKnown":151}
EXPLORE neighbour {"person":"w5_3-social-77","moved":"terrain5_3-926","beforeKnown":151,"afterKnown":165}
EXPLORE neighbour {"person":"w5_3-social-77","moved":"terrain5_3-1007","beforeKnown":165,"afterKnown":175}
EXPLORE neighbour {"person":"w5_3-social-102","moved":"terrain5_3-1045","beforeKnown":175,"afterKnown":180}
CHAT approach w5_3-social-61
CHAT declined during approach {"personId":"w5_3-social-61","message":"They are walking to weaver workshop.","availability":true}
EXPLORE neighbour {"person":"w6_3-social-116","moved":"terrain5_3-1081","beforeKnown":180,"afterKnown":189}
EXPLORE neighbour {"person":"w5_3-social-86","moved":"terrain5_3-1042","beforeKnown":189,"afterKnown":194}
CHAT approach w6_3-social-116
CHAT panel open w6_3-social-116
CHAT line player.introduction.player_name.base.03
PASS Chat pauses the world, chosen lines make contact and End chat releases the panel - {"person":"w6_3-social-116","lines":[{"id":"player.introduction.player_name.base.03","family":"introduction","disabled":false,"matches":0,"score":0}],"pops":[{"kind":"person","personId":"terrain5_3-person-4145","score":-1,"amount":0,"listenerId":"w6_3-social-116"}],"contact":{"day":0.620138888888888,"position":{"x":2566.884826173783,"y":1428.0196398910978},"otherPosition":{"x":2514.7641439056797,"y":1451.8811684185957}}}
RESTART Create Field {"previous":"terrain5_3-796","selected":"terrain5_3-796","candidates":["terrain5_3-796","terrain5_3-797","terrain5_3-969","terrain5_3-1009","terrain5_3-752","terrain5_3-751","terrain5_3-753","terrain5_3-663","terrain5_3-613","terrain5_3-784","terrain5_3-695","terrain5_3-569","terrain5_3-568"]}
RESTART Create Stockpile {"previous":"terrain5_3-694","selected":"terrain5_3-694","candidates":["terrain5_3-694","terrain5_3-751","terrain5_3-752","terrain5_3-795","terrain5_3-797","terrain5_3-707","terrain5_3-750","terrain5_3-753","terrain5_3-706","terrain5_3-708","terrain5_3-663","terrain5_3-969","terrain5_3-1009","terrain5_3-613","terrain5_3-569","terrain5_3-784","terrain5_3-695","terrain5_3-568","terrain5_3-739"]}
RESTART Cut down {"previous":"terrain5_3-2263","selected":"terrain5_3-2263","candidates":["terrain5_3-2263","terrain5_3-3879","terrain5_3-2407","terrain5_3-3881","terrain5_3-2238","terrain5_3-2239","terrain5_3-2366","terrain5_3-2330","terrain5_3-2419","terrain5_3-2420","terrain5_3-2406","terrain5_3-2418","terrain5_3-2379","terrain5_3-2329","terrain5_3-2405","terrain5_3-2365","terrain5_3-2214","terrain5_3-2213","terrain5_3-2429","terrain5_3-2342","terrain5_3-3882","terrain5_3-2417","terrain5_3-2328","terrain5_3-2442","terrain5_3-2178","terrain5_3-3883","terrain5_3-2443","terrain5_3-2143","terrain5_3-2456","terrain5_3-2177","terrain5_3-2457","terrain5_3-3886","terrain5_3-2458","terrain5_3-2144","terrain5_3-2454","terrain5_3-3884","terrain5_3-2142","terrain5_3-3885","terrain5_3-3887","terrain5_3-2455","terrain5_3-2459","terrain5_3-2100","terrain5_3-2471","terrain5_3-2145","terrain5_3-2060","terrain5_3-2488","terrain5_3-3890","terrain5_3-2489","terrain5_3-2101","terrain5_3-2507","terrain5_3-3891","terrain5_3-3892","terrain5_3-2061","terrain5_3-2102","terrain5_3-2508","terrain5_3-3893","terrain5_3-2017","terrain5_3-2557","terrain5_3-2558","terrain5_3-2559","terrain5_3-2583","terrain5_3-2584","terrain5_3-2146","terrain5_3-2062","terrain5_3-2065","terrain5_3-2103","terrain5_3-2066","terrain5_3-2104","terrain5_3-2067","terrain5_3-2314","terrain5_3-2295","terrain5_3-2241","terrain5_3-2105","terrain5_3-2068","terrain5_3-2147","terrain5_3-2106","terrain5_3-2357","terrain5_3-2069","terrain5_3-2242","terrain5_3-2185","terrain5_3-2358","terrain5_3-2385","terrain5_3-2107","terrain5_3-2186","terrain5_3-2386","terrain5_3-2271","terrain5_3-2343","terrain5_3-2370","terrain5_3-2410","terrain5_3-2359","terrain5_3-2071","terrain5_3-2344","terrain5_3-2315","terrain5_3-2108","terrain5_3-2434","terrain5_3-2187","terrain5_3-2371","terrain5_3-2296","terrain5_3-2297","terrain5_3-2335","terrain5_3-2109","terrain5_3-2220","terrain5_3-2072","terrain5_3-2272","terrain5_3-2073","terrain5_3-2221","terrain5_3-2222","terrain5_3-2110","terrain5_3-2074","terrain5_3-2111","terrain5_3-2345","terrain5_3-2399","terrain5_3-2387","terrain5_3-2336","terrain5_3-2346","terrain5_3-2388","terrain5_3-2337","terrain5_3-2400","terrain5_3-2389","terrain5_3-2401","terrain5_3-2423","terrain5_3-2449","terrain5_3-2411","terrain5_3-2466","terrain5_3-2499"]}
EXPLORE neighbour {"person":"w5_3-social-66","moved":"terrain5_3-744","beforeKnown":206,"afterKnown":207}
PASS Gift chooser queues a real item for delivery
Error: Gift delivery ended without a handoff: {"personId":"w5_3-social-96","day":1.4229166666667306,"job":{"gift":{"type":"wood","amount":1,"id":"terrain5_3-4171","sourceId":"terrain5_3-4171"},"id":"task-26","job":{"key":"give_gift"},"targetId":"w5_3-social-96","progress":0,"waiting":"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.","assignedId":null,"giftItem":"terrain5_3-4171","detail":"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.","failed":true}}
    at waitForGiftDelivery (/home/cp/code/tk-drivers-14/scripts/acceptance-selection.js:239:29)
    at async observeWork (/home/cp/code/tk-drivers-14/scripts/acceptance-selection.js:484:10)
    at async giveGift (/home/cp/code/tk-drivers-14/scripts/playtest.js:366:22)
    at async play (/home/cp/code/tk-drivers-14/scripts/playtest.js:605:5)
    at async /home/cp/code/tk-drivers-14/scripts/playtest.js:77:5
FAIL the playtest ran to the end - "Gift delivery ended without a handoff: {\"personId\":\"w5_3-social-96\",\"day\":1.4229166666667306,\"job\":{\"gift\":{\"type\":\"wood\",\"amount\":1,\"id\":\"terrain5_3-4171\",\"sourceId\":\"terrain5_3-4171\"},\"id\":\"task-26\",\"job\":{\"key\":\"give_gift\"},\"targetId\":\"w5_3-social-96\",\"progress\":0,\"waiting\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"assignedId\":null,\"giftItem\":\"terrain5_3-4171\",\"detail\":\"The gift or recipient is unavailable. Choose an owned item you can reach, then offer the gift again.\",\"failed\":true}}"
PASS no console errors - []
```

</details>

<details>
<summary>playtest-3 (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- http://localhost:8194/`

```text

> tinyking@1.0.0 playtest
> node scripts/playtest.js http://localhost:8194/

STARTUP menu ready after 3.691 seconds
STARTUP character/world ready after 14.854 seconds
STARTUP click Start new game to standing: 30.952 seconds (includes character screen and arrival)
PASS the world loads and reports the seed requested by the URL or served world - {"loaded":true,"seed":13,"expectedSeed":13,"source":"served world","matches":true}
FAIL the arrival starts without camp, walks two hexes, makes camp and hands over standing in 4–6 seconds - {"seconds":6.054699999999254,"noCamp":true,"steps":2,"walked":true,"nearCamp":true,"standing":true,"bundle":true,"locked":true,"gameDays":0}
PASS the player starts at a camp with a bedroll and no house
PASS a waiting build is replaced by explicit chopping and finishes on a new build order
STARTUP menu ready after 4.133 seconds
STARTUP character/world ready after 5.528 seconds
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
CHAT declined during approach {"personId":"w6_3-social-82","message":"They are walking to Family cottage.","availability":true}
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
SIMULATION observation 1/12 {"day":1.0375000000000036,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.03749999999999968,"requestsStarted":true,"winter":false,"frames":2.7800000000043354}}
SIMULATION observation 2/12 {"day":1.0583333333333402,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.016666666666666326,"requestsStarted":true,"winter":false,"frames":2.7800000000043354}}
SIMULATION observation 3/12 {"day":1.1493055555555767,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.024305555555555185,"requestsStarted":true,"winter":false,"frames":2.7800000000043354}}
SIMULATION observation 4/12 {"day":1.2500000000000369,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":-4.371503159461554e-16,"requestsStarted":true,"winter":false,"frames":0.7800000000043354}}
SIMULATION observation 5/12 {"day":1.2506944444444814,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.0006944444444440073,"requestsStarted":true,"winter":false,"frames":8.780000000004335}}
SIMULATION observation 6/12 {"day":1.2520833333333705,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.002083333333332896,"requestsStarted":true,"winter":false,"frames":6.7800000000043354}}
SIMULATION observation 7/12 {"day":1.2534722222222596,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.0034722222222217853,"requestsStarted":true,"winter":false,"frames":4.7800000000043354}}
SIMULATION observation 8/12 {"day":1.2548611111111487,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.004861111111110674,"requestsStarted":true,"winter":false,"frames":2.7800000000043354}}
SIMULATION observation 9/12 {"day":1.2562500000000378,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.006249999999999563,"requestsStarted":true,"winter":false,"frames":0.7800000000043354}}
SIMULATION observation 10/12 {"day":1.2569444444444824,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.006944444444444008,"requestsStarted":true,"winter":false,"frames":8.780000000004335}}
SIMULATION observation 11/12 {"day":1.2583333333333715,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.008333333333332896,"requestsStarted":true,"winter":false,"frames":6.7800000000043354}}
SIMULATION observation 12/12 {"day":1.2666666666667061,"speed":"normal","worldBusy":false,"chatActive":false,"seasonTurn":false,"simulationClock":{"hour":0.016666666666666222,"requestsStarted":true,"winter":false,"frames":0.7800000000043354}}
PASS villagers move about - {"moved":41,"of":83,"gameHours":6}
PASS villagers are drawn on the ground - {"worstOffGround":0}
ground heights seen under villagers: 113 130 137 147 148 180 182 187 191 192 193 198 214
PASS the orders are carried out (or still waiting their turn) - {"fields":1,"fieldWaiting":false,"stockpiles":1,"stockpileWaiting":false,"chatted":true,"chatWaiting":false,"treeGone":true,"treeWaiting":false}
PASS at least one of those orders is done - {"fields":1,"fieldWaiting":false,"stockpiles":1,"stockpileWaiting":false,"chatted":true,"chatWaiting":false,"treeGone":true,"treeWaiting":false}
PASS a lean-to site can be placed from the popup
PASS logs are delivered and a lean-to finishes - {"seconds":97.266,"gameHours":4}
PASS the view follows a window resize - {"width":960,"height":640}
PASS the real debug deep link serves the SPA entry
PASS the targeted playtest ran to the end
PASS no console errors - []
```

</details>

<details>
<summary>storyboard (exit 1)</summary>

`flock -w 7200 /tmp/27agents-gate.lock npm run storyboard -- http://localhost:8194/ shots/drivers-14/storyboard`

```text

> tinyking@1.0.0 storyboard
> node scripts/storyboard.js http://localhost:8194/ shots/drivers-14/storyboard

STARTUP menu ready after 2.698 seconds
STARTUP character/world ready after 85.124 seconds
FRAME 01-arrival.png at 9.00h
FRAME 02-villager.png at 9.02h
CHAT approach w5_3-social-74
Error: Chat approach ended without a panel: {"day":0.4958333333333329,"result":{"personId":"w5_3-social-74","message":"They are walking.","availability":true}}
    at waitForChatPanel (/home/cp/code/tk-drivers-14/scripts/acceptance-selection.js:105:57)
    at async chatVisit (/home/cp/code/tk-drivers-14/scripts/acceptance-selection.js:188:3)
    at async chatForTrust (/home/cp/code/tk-drivers-14/scripts/acceptance-selection.js:198:18)
    at async /home/cp/code/tk-drivers-14/scripts/storyboard.js:100:17
```

</details>

The first staged whitespace command exited 2 because copied lint output and the generated report ended with extra blank lines. The report ending was corrected. Literal console whitespace remains in the raw logs. The final whitespace command permits those literal line endings and final blank lines. This formatting result does not change a runtime assertion.

`git -c core.whitespace=-blank-at-eol diff --cached --check`, exit 2:

```text
shots/drivers-14-report.md:778: new blank line at EOF.
shots/drivers-14/lint-first.log:45: new blank line at EOF.
```

`python3 -m py_compile shots/drivers-14/run.py`, exit 0, produced no stdout or stderr. The report link/JSON audit exited 0:

```text
PASS 36 report links, 39 JSON files, and all literal FAIL lines
```

`git -c core.whitespace=-blank-at-eol,-blank-at-eof diff --cached --check` exited 0 with no stdout or stderr.
