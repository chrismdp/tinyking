# TinyKing gift delivery

Branch: `gift-15`. Base: `d719c204f44bdcca5a646a11b1865b435b086a26`.

The refusal in `playtest-1-gift-refusal.json` came from `talk` rejecting different interiors. The recipient remained inside while the player stood outside with the wood. `get_attention` also waited on hunger, and the order manager only checked the route to the recipient's tile. It did not arrange a meeting at the door.

Gifts now use `approach_gift`. The player fetches the selected item, walks to the real door and knocks. An available resident comes outside for a handoff within ten units. The handoff retains the existing interior, fence, ownership and distance checks. It transfers one physical item and records one gift event.

Hunger, low goodwill and spent chat patience do not prevent a gift. A walking person can receive a gift when the player catches up. Eating, sleeping, active work and another conversation produce a specific refusal. The refusal uses the known name and `chatReadyAt` / `chatReadyLabel` when the current task has a measurable finish. Otherwise it names the event to wait for, such as the end of the meal. It does not invent a time.

Before replacing the current order, the manager checks the recipient, ownership, carrying space and both routes. A failed attempt leaves the current order intact. A later refusal retains the carried gift. Cancellation releases a resident who answered the door.

The activity strip and Journal derive fetching, carrying and handoff phases from the order, real cargo and positions. Both show the source and recipient. The source label is saved when the gift is ordered, so it remains visible after collection. The strip wraps long recipient names.

Changed runtime files: `src/game/gift_task.js`, the gift sections of `src/game/manager.js` and `src/game/tasks.js`, the gift plan in `src/game/player.js`, its primitive in `src/game/primitive.js`, `src/components/status_strip.js` and two gift styles in `src/style.scss`. Chat replies, `approach_chat`, chat availability and pathfinding remain unchanged. No existing test changed.

The new logic tests cover hungry recipients outside and inside, knocking before transfer, the doorstep position, one receipt, cancellation, early refusal and later refusal. They also cover gift phases from cargo and position. No copy or layout tests were added. The recorded red regression failed 16 tests. An earlier run stopped because the new helper module did not yet exist. It used placeholder helper exports and the unchanged gift flow. Fixture omissions were corrected during development. The final affected gate passed 175 tests across 14 files. Additional direct gift callers in history and succession were checked separately.

Dependencies were absent. `npm ci` exited 0, added 1,056 packages in 27 seconds and used 336 MiB. npm reported peer, engine and deprecation warnings, plus 18 moderate vulnerabilities. Dependency files did not change.

This is JavaScript. There is no TypeScript configuration or applicable typecheck command. No whole suite ran. No module-graph exception was needed. All heavy commands used a shared gate lock. No delegation, push, stash, vault write or ledger write occurred.

## Live evidence

I played one new seed-13 game in the frozen production build at `http://127.0.0.1:8201/?seed=13&intro=skip`. The actor remained William Clebasi. The observed `travel.seed` was 13. The game ran from Day 1, about 09:03, to 22:14. The character and world became ready after 74.908 seconds.

The browser opted into `window.__TINYKING_PLAYTEST__`. Public `ui.actions` issued every order, selection and observer pause. Read-only state supplied recipient selection, gift choices, positions and receipts. No fixture, inventory edit, position edit, manual simulation tick or speed increase was used. The intro used the existing URL skip option. No game reload or seed change occurred.

| Criterion | Evidence | Result |
| --- | --- | --- |
| Fetch a real gift | [Timber delivered](gift-15/02-timber-delivered.png), [fetching](gift-15/04-fetching.png) | Cut down produced three real logs at camp. The gift order showed Fetching gift and the camp source. |
| Carry to the recipient | [Carrying](gift-15/live-687-carrying.png), [named source and recipient](gift-15/06-named-fetching.png) | The strip changed to Carrying gift. After the first gift introduced Henry, the next order named Henry Seesi. |
| Finish a physical handoff | [First handoff](gift-15/live-790-carrying.png), [accepted gift](gift-15/05-first-gift-accepted.png) | One receipt transferred log `terrain5_3-4171` to Henry at 13:20. The receipt distance was 9.604415605423357 units. |
| Reach an indoor recipient | [Resident indoors](gift-15/08-evening-recipient.png), [knocking](gift-15/live-1309-knock.png), [handoff](gift-15/live-1318-carrying.png), [finished](gift-15/live-1328-done.png) | Henry returned indoors at 21:46. The player knocked at 21:50. Henry came outside. One receipt transferred log `terrain5_3-4172` at 22:08, 5.2791265149895015 units from the player. |
| Show source and recipient in the Journal | [Journal and strip](gift-15/09-doorstep-order-journal.png) | Both showed Carrying gift to Henry Seesi and From In your hands → Henry Seesi. The earlier order retained its camp source after collection. |
| Refuse active work before walking | [Work refusal](gift-15/03-busy-before-walk.png) | At 11:25, the target was doing `trade_work`. The panel said “They are working. Offer the gift around 12pm.” The player remained at camp and no gift order entered the queue. |
| Refuse sleep before walking | [Sleep refusal](gift-15/10-sleep-before-walk.png) | At 22:14, Henry was asleep indoors. The panel said “Henry Seesi is sleeping. Offer the gift tomorrow morning.” Position, game time and receipt count were identical before and after the offer. The queue stayed empty. |
| Preserve a collected item on cancellation | [Read-only transcript](gift-15/live.jsonl) | I cancelled the second order after pickup. The log remained in hand during a real Move here trip to Henry's door, then transferred through the fresh order. |

The [receipt summary](gift-15/summary.json) retains both event IDs, original item identities, final owners and measured positions. The [complete observation log](gift-15/live.jsonl), [controller](gift-15/live.cjs) and [small-state observer](gift-15/fast.cjs) retain the browser evidence. Screenshot filenames containing `carrying` are capture identifiers. Their visible activity can be Handing over.

Limits: Henry had eaten before his evening return. His hunger was 0.5 and his hungry flag was clear. The live session therefore proves the indoor handoff with a fed resident. Hungry recipients inside and outside, eating refusals, later refusals, lost ownership, full hands and blocked routes are covered by the affected logic tests. I did not force those conditions into the live game or extend the calendar to find them. I checked the desktop view at 1440×900. I did not check mobile layout.

Between 21:53 and 21:59, the label briefly returned to Carrying while the player closed the last gap. It then showed Handing over again. The observation log retains these changes.

No browser page error occurred. One console resource error came from the missing `/favicon.ico`, confirmed in the [server log](gift-15/server.txt). The game scripts loaded successfully.

The production artifact and changed runtime files still matched their saved hashes after browser shutdown. Chromium closed through its API. I verified server PID `190814`, its command and its worktree before sending SIGTERM. Port 8201 then had no listener. Ports 8080, 8081 and 8082 were untouched. The final response supplies the delivery commit SHA.

## Command receipts

These outputs retain the development failures. The [command receipts](gift-15/command-receipts.json) preserve exact output strings, including trailing spaces. The text below omits trailing spaces. Empty output means that the command printed nothing.

<details>
<summary>Final affected tests: exit 0</summary>

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest test/gift_delivery.test.js test/social_gifts.test.js test/people_orders.test.js test/gift_choices.test.js test/chat_visits.test.js test/chat_availability.test.js test/htn.test.js test/tasks.test.js test/people_interactions.test.js test/player_day.test.js test/arrival_tasks.test.js test/succession_controls.test.js test/food_economy.test.js test/fixed_simulation.test.js --runInBand
```

```text

Test Suites: 14 passed, 14 total
Tests:       175 passed, 175 total
Snapshots:   0 total
Time:        12.782 s
Ran all test suites matching test/gift_delivery.test.js|test/social_gifts.test.js|test/people_orders.test.js|test/gift_choices.test.js|test/chat_visits.test.js|test/chat_availability.test.js|test/htn.test.js|test/tasks.test.js|test/people_interactions.test.js|test/player_day.test.js|test/arrival_tasks.test.js|test/succession_controls.test.js|test/food_economy.test.js|test/fixed_simulation.test.js.
```

</details>

<details>
<summary>Additional direct gift callers: exit 0</summary>

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest test/history_items.test.js test/succession.test.js --runInBand
```

```text

Test Suites: 2 passed, 2 total
Tests:       20 passed, 20 total
Snapshots:   0 total
Time:        4.417 s
Ran all test suites matching test/history_items.test.js|test/succession.test.js.
```

</details>

<details>
<summary>ESLint: exit 0</summary>

```sh
npx eslint src/game/gift_task.js src/game/manager.js src/game/player.js src/game/primitive.js src/game/tasks.js src/components/status_strip.js test/gift_delivery.test.js
```

```text
```

</details>

<details>
<summary>Production build: exit 0</summary>

```sh
flock -w 7200 /tmp/27agents-gate-2.lock npm run build
```

```text

> tinyking@1.0.0 build
> webpack --config webpack.prod.js

app:
  assets by path *.js 3.63 MiB
    asset app.1b75be27d68e7699fdd3.js 2.69 MiB [emitted] [immutable] [minimized] [big] (name: app) 1 related asset
    asset vendors.735462fcf6f21438b365.js 962 KiB [emitted] [immutable] [minimized] [big] (name: vendors) (id hint: vendor) 2 related assets
    asset runtime.42ef496b93112205a055.js 1.58 KiB [emitted] [immutable] [minimized] (name: runtime) 1 related asset
  asset index.html 479 bytes [emitted] [minimized]
  asset COMMITHASH 40 bytes [emitted]
  asset LASTCOMMITDATETIME 25 bytes [emitted]
  asset VERSION 19 bytes [emitted]
  Entrypoint app [big] 3.63 MiB (7.68 MiB) = runtime.42ef496b93112205a055.js 1.58 KiB vendors.735462fcf6f21438b365.js 962 KiB app.1b75be27d68e7699fdd3.js 2.69 MiB 3 auxiliary assets
  orphan modules 467 KiB [orphan] 138 modules
  runtime modules 3.9 KiB 9 modules
  javascript modules 5.32 MiB
    modules by path ./node_modules/ 3.82 MiB 123 modules
    modules by path ./src/ 1.49 MiB
      modules by path ./src/game/*.js 998 KiB 105 modules
      modules by path ./src/components/*.js 87.6 KiB 8 modules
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
    app.1b75be27d68e7699fdd3.js (2.69 MiB)
      Largest modules: ./src/data/conversation_lines.json (1.81 MiB), ./src/index.js + 65 modules (312 KiB), ./node_modules/css-loader/dist/cjs.js!./node_modules/sass-loader/dist/cjs/index.js!./src/style.scss (130 KiB)
    vendors.735462fcf6f21438b365.js (962 KiB)
      Largest modules: ./node_modules/three/build/three.core.js (1.39 MiB), ./node_modules/@fortawesome/free-solid-svg-icons/index.es.js (696 KiB), ./node_modules/three/build/three.module.js (647 KiB)

  WARNING in entrypoint size limit: The following entrypoint(s) combined asset size exceeds the recommended limit (244 KiB). This can impact web performance.
  Entrypoints:
    app (3.63 MiB)
        runtime.42ef496b93112205a055.js
        vendors.735462fcf6f21438b365.js
        app.1b75be27d68e7699fdd3.js

  WARNING in webpack performance recommendations:
  You can limit the size of your bundles by using import() or require.ensure to lazy load some parts of your application.
  For more info visit https://webpack.js.org/guides/code-splitting/

  app (webpack 5.112.2) compiled with 3 warnings in 29526 ms

save-worker:
  asset save-worker.js 11.9 KiB [emitted] [minimized] (name: main) 1 related asset
  orphan modules 58.2 KiB [orphan] 14 modules
  ./src/game/save_worker.js + 11 modules 60.6 KiB [built] [code generated]
  save-worker (webpack 5.112.2) compiled successfully in 872 ms
```

</details>

<details>
<summary>Red regression: exit 1</summary>

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest test/gift_delivery.test.js --runInBand
```

```text
FAIL test/gift_delivery.test.js
  ● delivers to an awake hungry recipient, indoors: false

    expect(received).toBeTruthy()

    Received: false

      26 | }
      27 |
    > 28 | const until = (w, f) => { for (let i = 0; i < 2000 && !f(); i++) w.step(.005); expect(f()).toBeTruthy(); };
         |                                                                                            ^
      29 |
      30 | it.each([false, true])("delivers to an awake hungry recipient, indoors: %s", indoor => {
      31 |   const w = setup({ indoor, hungry: true }), { state: s, player, person, item, gift, home } = w;

      at until (test/gift_delivery.test.js:28:92)
      at test/gift_delivery.test.js:42:3

  ● delivers to an awake hungry recipient, indoors: true

    expect(received).toBeTruthy()

    Received: false

      26 | }
      27 |
    > 28 | const until = (w, f) => { for (let i = 0; i < 2000 && !f(); i++) w.step(.005); expect(f()).toBeTruthy(); };
         |                                                                                            ^
      29 |
      30 | it.each([false, true])("delivers to an awake hungry recipient, indoors: %s", indoor => {
      31 |   const w = setup({ indoor, hungry: true }), { state: s, player, person, item, gift, home } = w;

      at until (test/gift_delivery.test.js:28:92)
      at test/gift_delivery.test.js:35:5

  ● refuses sleep before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses eat before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses eat_food before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses chop_tree before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses captured before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses dead before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses gone before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses unowned before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses route before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses source-route before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● refuses full before walking or replacing the current order

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: undefined

      70 |   if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
      71 |   const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
    > 72 |   expect(order.failed).toBe(true);
         |                        ^
      73 |   expect(order.waiting).toBeTruthy();
      74 |   expect(s.ecs.manager[player].jobs).toEqual([previous]);
      75 |   expect(s.ecs.spatial[player]).toEqual(before);

      at test/gift_delivery.test.js:72:24

  ● rechecks a recipient who starts eating during collection and keeps the gift

    expect(received).toBeTruthy()

    Received: false

      26 | }
      27 |
    > 28 | const until = (w, f) => { for (let i = 0; i < 2000 && !f(); i++) w.step(.005); expect(f()).toBeTruthy(); };
         |                                                                                            ^
      29 |
      30 | it.each([false, true])("delivers to an awake hungry recipient, indoors: %s", indoor => {
      31 |   const w = setup({ indoor, hungry: true }), { state: s, player, person, item, gift, home } = w;

      at until (test/gift_delivery.test.js:28:92)
      at Object.<anonymous> (test/gift_delivery.test.js:88:3)

  ● releases a resident if the gift is cancelled after knocking

    expect(received).toBeTruthy()

    Received: false

      26 | }
      27 |
    > 28 | const until = (w, f) => { for (let i = 0; i < 2000 && !f(); i++) w.step(.005); expect(f()).toBeTruthy(); };
         |                                                                                            ^
      29 |
      30 | it.each([false, true])("delivers to an awake hungry recipient, indoors: %s", indoor => {
      31 |   const w = setup({ indoor, hungry: true }), { state: s, player, person, item, gift, home } = w;

      at until (test/gift_delivery.test.js:28:92)
      at Object.<anonymous> (test/gift_delivery.test.js:98:3)

  ● derives collection, carrying and physical handoff from the selected order and positions

    expect(received).toBe(expected) // Object.is equality

    Expected: "carrying"
    Received: "fetching"

      108 |   expect(giftPhase(s, order)).toBe("fetching");
      109 |   give(s.ecs, item, player);
    > 110 |   expect(giftPhase(s, order)).toBe("carrying");
          |                               ^
      111 |   order.giftItem = item;
      112 |   s.ecs.spatial[player] = { ...s.ecs.spatial[person], x: s.ecs.spatial[person].x - 6 };
      113 |   expect(giftPhase(s, order)).toBe("handoff");

      at Object.<anonymous> (test/gift_delivery.test.js:110:31)

Test Suites: 1 failed, 1 total
Tests:       16 failed, 16 total
Snapshots:   0 total
Time:        2.341 s
Ran all test suites matching test/gift_delivery.test.js.
```

</details>

<details>
<summary>First development check: exit 1</summary>

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest test/gift_delivery.test.js test/social_gifts.test.js test/people_orders.test.js --runInBand
```

```text
FAIL test/gift_delivery.test.js
  ● delivers to an awake hungry recipient, indoors: true

    TypeError: Cannot read properties of undefined (reading 'filter')

      36 |     expect(s.ecs.interior[person]).toBeDefined();
      37 |     expect(s.ecs.controllable[item].controllerId).toBe(player);
    > 38 |     expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                     ^
      39 |     const a = s.ecs.spatial[player], b = doorstep(s, home);
      40 |     expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThanOrEqual(10);
      41 |   }

      at test/gift_delivery.test.js:38:21

  ● refuses sleep before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses eat before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses eat_food before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses chop_tree before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses captured before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses dead before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses gone before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses unowned before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses route before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses source-route before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● refuses full before walking or replacing the current order

    TypeError: Cannot read properties of undefined (reading 'filter')

      77 |   // Timed obligations reuse the chat estimate, rather than losing the reason.
      78 |   if (["eat", "eat_food", "chop_tree"].includes(reason)) expect(order.waiting).toMatch(/around/);
    > 79 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      80 | });
      81 |
      82 | it("rechecks a recipient who starts eating during collection and keeps the gift", () => {

      at test/gift_delivery.test.js:79:19

  ● rechecks a recipient who starts eating during collection and keeps the gift

    TypeError: Cannot read properties of undefined (reading 'filter')

      90 |   expect(s.ecs.controllable[item].controllerId).toBe(player);
      91 |   expect(s.ecs.planner[person].world.capturedBy).toBeFalsy();
    > 92 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
         |                   ^
      93 | });
      94 |
      95 | it("releases a resident if the gift is cancelled after knocking", () => {

      at Object.<anonymous> (test/gift_delivery.test.js:92:19)

  ● releases a resident if the gift is cancelled after knocking

    TypeError: Cannot read properties of undefined (reading 'filter')

      100 |   expect(s.ecs.planner[person].world.capturedBy).toBeFalsy();
      101 |   expect(s.ecs.haulable[item].heldBy).toBe(player);
    > 102 |   expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
          |                   ^
      103 | });
      104 |
      105 | it("derives collection, carrying and physical handoff from the selected order and positions", () => {

      at Object.<anonymous> (test/gift_delivery.test.js:102:19)

FAIL test/people_orders.test.js
  ● keeps a gift in hand when a meal replaces it and accepts a fresh delivery order

    expect(received).toBe(expected) // Object.is equality

    Expected: 1
    Received: 0

      136 |   const delivery=enqueueTask(state,{key:"give_gift"},person,{gift:task.gift,giftItem:item});
      137 |   step(3);
    > 138 |   expect(delivery.progress).toBe(1);
          |                             ^
      139 |   expect(task.progress).toBeLessThan(1);
      140 |   expect(state.ecs.controllable[item].controllerId).toBe(person);
      141 |   expect(state.ecs.personable[player].energy).toBeGreaterThan(20);

      at Object.<anonymous> (test/people_orders.test.js:138:29)


Test Suites: 2 failed, 1 passed, 3 total
Tests:       15 failed, 33 passed, 48 total
Snapshots:   0 total
Time:        3.928 s
Ran all test suites matching test/gift_delivery.test.js|test/social_gifts.test.js|test/people_orders.test.js.
```

</details>

<details>
<summary>Second development check: exit 1</summary>

```sh
flock -w 7200 /tmp/27agents-gate.lock npx jest test/gift_delivery.test.js test/people_orders.test.js --runInBand
```

```text
FAIL test/people_orders.test.js
  ● Console

    console.log
      gift delivery diagnostic {
        gift: { sourceId: '11', type: 'wood' },
        giftItem: '11',
        id: 'task-3',
        job: { key: 'give_gift' },
        targetId: '8',
        progress: 0,
        failed: true,
        detail: 'They is walking. Offer the gift after they finish.',
        waiting: 'They is walking. Offer the gift after they finish.'
      } {
        id: '8',
        world: {
          places: { socialDestination: [Object] },
          no_place_for: {
            container_with_space: 0.5416666666666666,
            stockpile_open_slot: 0.5416666666666666,
            harvestable_field: 0.5416666666666666,
            sowable_field: 0.5416666666666666,
            ploughable_field: 0.5416666666666666,
            meet: null
          },
          feeling: {},
          holding: {},
          days: 0.5,
          ordered: false,
          actorId: '8',
          stationaryPlayer: false,
          child: false,
          gardenHelp: null,
          friendOffer: null,
          tradeReady: true,
          label: undefined,
          target: { x: 237, y: 25.980762113533157 },
          blockedWalkEdges: {},
          failedWalkTargets: {},
          walkRevision: '0:',
          route: [ [Object], [Object], [Object] ],
          routeLandUse: 0,
          routeFences: '',
          fenceSegment: '6:405:25.980762113533157',
          wait_until: 0.5223842012459899,
          social: {
            partnerId: '10',
            visitor: true,
            homeId: '4',
            stage: 'outbound',
            expires: 0.875
          },
          fenceWaypoints: [ [Object] ]
        },
        plan: [
          [ 'socialise', '10' ],
          [ 'return_from_visit' ],
          [ 'walk_to', '4' ],
          [ 'end_visit' ]
        ],
        task: [ 'walk_to', 'socialDestination' ]
      }

      at Object.<anonymous> (test/people_orders.test.js:137:11)

  ● keeps a gift in hand when a meal replaces it and accepts a fresh delivery order

    expect(received).toBe(expected) // Object.is equality

    Expected: 1
    Received: 0

      137 |   console.log("gift delivery diagnostic", delivery, state.ecs.planner[person]);
      138 |   step(3);
    > 139 |   expect(delivery.progress).toBe(1);
          |                             ^
      140 |   expect(task.progress).toBeLessThan(1);
      141 |   expect(state.ecs.controllable[item].controllerId).toBe(person);
      142 |   expect(state.ecs.personable[player].energy).toBeGreaterThan(20);

      at Object.<anonymous> (test/people_orders.test.js:139:29)

Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 34 passed, 35 total
Snapshots:   0 total
Time:        3.902 s, estimated 4 s
Ran all test suites matching test/gift_delivery.test.js|test/people_orders.test.js.
```

</details>

Frozen artifact and runtime hash checks, exit 0:

```sh
sha256sum --check shots/gift-15/artifact.sha256
sha256sum --check shots/gift-15/source.sha256
```

```text
dist/COMMITHASH: OK
dist/LASTCOMMITDATETIME: OK
dist/VERSION: OK
dist/app.1b75be27d68e7699fdd3.js: OK
dist/app.1b75be27d68e7699fdd3.js.map: OK
dist/index.html: OK
dist/runtime.42ef496b93112205a055.js: OK
dist/runtime.42ef496b93112205a055.js.map: OK
dist/save-worker.js: OK
dist/save-worker.js.map: OK
dist/vendors.735462fcf6f21438b365.js: OK
dist/vendors.735462fcf6f21438b365.js.LICENSE.txt: OK
dist/vendors.735462fcf6f21438b365.js.map: OK
src/game/gift_task.js: OK
src/game/manager.js: OK
src/game/player.js: OK
src/game/primitive.js: OK
src/game/tasks.js: OK
src/components/status_strip.js: OK
src/style.scss: OK
```

Screenshot headers and final whitespace checks, exit 0:

```text
Validated 20 PNG screenshots at 1440x900.
```

`git diff --check` printed nothing and exited 0.

The first staged whitespace check reported trailing spaces in the recorded webpack output. I preserved the exact output in the JSON receipts and removed trailing spaces from the report and text logs. The final staged whitespace check passed.
