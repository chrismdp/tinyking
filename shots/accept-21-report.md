# Independent acceptance of visit-21

FAIL: equivalent harvest loads by the same known person still appear as separate Tell cards. [The three Henry entries](accept-21/59-duplicate-henry-loads.png) differ only by their account labels. The visit, gift, observed courting guidance, recent-experience ordering and large-account checks passed.

I played the frozen candidate from commit `578ccc36b3d513d3b00eb1ba68fba5f86cdd088f` at `http://127.0.0.1:8211/`. The focused run started a fresh seed-13 game. I used rendered controls and public `ui.actions`, with read-only state observations. I did not edit `src/`, inject fixtures, step the simulation, change saves or use a speed above normal. Rest used the normal game command, including the game's own overnight transition.

## Acceptance evidence

| Check | Result and evidence |
| --- | --- |
| Retain an interrupted visit and update its reason | PASS. The elder's [work refusal](accept-21/10-busy-elder.png) retains the target and says around 4pm. The [estimate changes](accept-21/11-live-need-update.png), then the panel offers [Resume](accept-21/12-elder-ready.png). Resume eventually opens [Hugh's chat](accept-21/15-resume-near-door.png). The travel limitation below remains. |
| Keep the intention through a nearby chat | PASS. [Henry's nearby conversation](accept-21/06-nearby-retains-intention.png) opens while Mabel remains the intended target in the recorded state. After End chat, [Mabel's intention remains visible](accept-21/07-after-nearby-chat.png). [Resume opens Mabel's conversation](accept-21/08-resumed-original-visit.png) and clears that intention. |
| Retain and resume a real gift | PASS. The same wood gift changes from [sleeping, tomorrow morning](accept-21/22-gift-sleep-intention.png), to [eating, around 9am](accept-21/23-morning-gift-refresh.png), to [free to accept the gift](accept-21/24-gift-ready.png). I chose Resume without offering it again. [Hugh accepts it](accept-21/26-gift-handoff.png), the intention clears, and item `terrain5_3-4301` changes owner from the player to Hugh. |
| Give honest courting guidance after a family refusal | PASS in the observed state. Cecily [refuses the parents question](accept-21/33-family-refusal.png). The [same-day advice](accept-21/35-courting-advice-after-refusal.png) recommends a gift or favour. The [next morning](accept-21/37-actual-next-day-advice.png) keeps that advice. Neither tells me to ask about her people. This run retains ill will, so the advice with both bonds positive remains unproved. |
| Warn about a known dislike before choosing a courting line | PASS. Before I choose a courting line, [its card says “Known dislike: attention”](accept-21/31-known-courting-risk.png). The visible icon matches Cecily's discovered dislike. The later Family dislike is learned through actual conversation. |
| Tell the fair account | PASS. The [first fair](accept-21/49-fair-news.png) records three participants. Its [four-icon account fits](accept-21/52-tell-fair-opening.png), and I [tell it](accept-21/53-fair-told.png). I then make one late arrival at the scheduled Midsummer Gathering in Reedford. Its [32-person account offers one enabled Season icon](accept-21/65-large-fair-one-icon.png), with four Tired cells and zero free slots. The Season match makes room. I [tell it](accept-21/66-large-fair-told.png), and Margaret acknowledges it. [The before/after proof](accept-21/festival-proof.json) preserves event `terrain5_3-event-1906` and all 32 participants. |
| Group equivalent harvest reports | FAIL for equivalent named reports. [Twenty reports form one card, while Henry has three cards](accept-21/59-duplicate-henry-loads.png). [Read-only proof](accept-21/harvest-proof.json) shows Henry's three loads share person, quantity, field, household, village and season. Only event ID and timestamp differ. I [tell the grouped account](accept-21/60-grouped-harvest-spoken.png), and Hugh acknowledges it. The selected underlying event is `terrain5_3-event-1739`. |
| Put recent personal experiences first | PASS. At day `11.583333333335986`, [Tell puts the player's spring fair first](accept-21/58-grouped-harvests-personal-first.png), ahead of the newer summer harvests. The fair date is `6.75`; the grouped reports extend to `11.540972222224841`. Older personal gifts and the oath follow the harvests. |
| End a visit cleanly | PASS for observed endings. A [dedicated oath visit resumes](accept-21/43-oath-outcome.png) with its original purpose. After I choose to stay, [the acknowledgement and completion notice remain readable](accept-21/44-oath-visit-ending.png). After Hugh fills his row, [the screen explains the ending](accept-21/54-hugh-finished-talking.png). Switching subjects [offers zero further spoken lines](accept-21/55-no-more-lines-after-ending.png). End chat returns to the village. |
| Handle someone who left | PASS for the unavailable-person panel. I select Maud from the real departure in village news. [Her panel says she is away](accept-21/50-person-who-left.png) and offers no Chat or Gift. Hugh's separate intention stays visible. No departure during an open conversation occurred in this run. |

## Findings as a player

1. Tell still repeats equivalent named harvests. Events `terrain5_3-event-1708`, `terrain5_3-event-1713` and `terrain5_3-event-1720` all describe Henry bringing six grain from field `terrain5_3-3922` to `w5_3-home-1`, in Reedbrook during summer of year 1. They occur at `11.466666666669227`, `11.472222222224786` and `11.478472222224791`. Their [three cards](accept-21/59-duplicate-henry-loads.png) add no visible distinction beyond “account 1 of 3.” Group these while retaining their underlying records.
2. “Free to talk now” gives a weak promise when I am some distance away. Hugh repeatedly begins another work batch before I arrive. [A ready screen](accept-21/12-elder-ready.png) becomes [another work refusal](accept-21/13-resume-busy-elder.png). The oath visit repeats this problem. Moving closer finally works, but chasing short windows feels fussy.
3. Courting costs more regard than I can explain from the feedback. After the family refusal, “I hoped we might talk again” takes Cecily from −1 to a final −9. [The screenshot catches the counter at −8 during its animation](accept-21/34-first-courting-result.png). The recorded transcript shows two one-point icon losses, plus another six points on the player line. The risk warning helps, but does not explain that extra cost.
4. The next-day Journal says “A new personal answer can count” after Cecily asks me to stop discussing family and her own affairs. [The main next-step is correct](accept-21/37-actual-next-day-advice.png), but that extra sentence still nudges me towards a boundary she just set.
5. The absent mother's panel combines “† Dead,” “Away in another world hex” and “No household household.” [The result is confusing](accept-21/40-absent-mother-panel.png). Maud's living, departed-person panel is clearer.
6. Completed conversations keep the Other subjects controls available. They do not generate more lines, which is correct, but their presence suggests there is more to do. The new completion notices make End chat clear.
7. The compact account says [“There was a gathering for the Midsummer Gathering”](accept-21/65-large-fair-one-icon.png). It fits, but the repeated wording sounds awkward.

The persistent intention is useful. The world feels alive because people keep working, eating, sleeping and visiting. My provisional ratings are informative 3/5, immersive 3/5, intuitive 3/5 and fun 3/5. Repeated failed approaches and unexplained relationship costs reduce the pleasure of meeting people.

## Controls, checks and limits

The [command console](accept-21/play.cjs) and [complete session log](accept-21/session.jsonl) preserve actions, failed attempts, read-only observations, screenshots and dialogue. Ages and spouse records helped select an eligible prospect. I did not use hidden tastes to choose her. A read-only survey selected discovered, permitted timber. One mistaken fair-event query also matched `affair` event names. I did not use or disclose those unrelated records in play. One summer approach targeted Hugh's moving person ID with Move here. I replaced it with ground tile `terrain5_3-834` before the successful chat.

The five-second observer deadline expired on Tell locators and a screenshot. These failures remain in the log. The successful replacement capture took 12,882ms with a 15-second capture deadline. I then used that capture deadline for further evidence. This changed the observer's screenshot wait, with the game and assertions unchanged.

The standard mechanical playtest ran once, in a separate browser, under the shared lock. All 26 checks passed, including seed identity, arrival, personal chat, physical gifting, construction and resize. Its [literal output](accept-21/mechanical/command.log), [receipt](accept-21/mechanical/receipt.json) and [structured results](accept-21/mechanical/playtest-report.json) are retained. Its own fresh-game scenarios are separate from the focused game's evidence.

Control exception: I found after that run that its `finishChatPanel` helper stops and restarts the renderer ticker while the game is already natively paused. This is outside `ui.actions`. It does not step or accelerate the simulation, but it breaks the strict public-UI boundary. I retain its results as supplementary evidence. Strict acceptance relies on the focused run, which never called a ticker method.

I did not run the standard storyboard. `scripts/storyboard.js` calls `advanceTime`, whose implementation in `scripts/acceptance-selection.js` stops the ticker and calls `sim.step(10, 0)`. That conflicts with this brief's ban on manual ticks. No full test suite, production build or dependency install ran. There is no runtime diff requiring an affected Jest run or a typecheck.

| Gate command | Exit | Literal output |
| --- | --- | --- |
| `CHROME=/usr/bin/google-chrome PLAYTEST_OUT=/home/cp/code/tk-visit21/shots/accept-21/mechanical flock -w 7200 /tmp/27agents-gate.lock npm run playtest -- http://127.0.0.1:8211/ 30` | 0 | [Complete mechanical output](accept-21/mechanical/command.log). All 26 checks passed. |
| `node --check shots/accept-21/play.cjs` | 0 | Empty stdout/stderr. [Log](accept-21/syntax-check.log). |
| `sha256sum --check shots/accept-21/frozen.sha256` | 0 | [Complete output](accept-21/frozen-check.log), reproduced below. |
| `git diff --exit-code 578ccc36b3d513d3b00eb1ba68fba5f86cdd088f -- src test scripts package.json package-lock.json` | 0 | Empty stdout/stderr. [Log](accept-21/source-check.log). |
| `node shots/accept-21/verify.cjs` | 0 | [Complete evidence-check output](accept-21/evidence-check.log). It checks the PNGs, report links and the underlying records cited in the findings. |
| `git diff --cached --check` | 0 | Empty stdout/stderr. [Log](accept-21/whitespace-check.log). |

```text
dist/app.7d63bf57c13837cecc31.js: OK
dist/runtime.42ef496b93112205a055.js: OK
dist/save-worker.js: OK
dist/vendors.735462fcf6f21438b365.js: OK
dist/index.html: OK
worlds/v1/2026-W48.json.gz: OK
```

[Gate receipts](accept-21/gate-receipts.json) preserve exact command arguments, exits and output. The [frame index](accept-21/frames.json) contains hashes for all 67 focused 1440×1000 PNGs. The [evidence check](accept-21/evidence-check.json) found no missing frames and zero page exceptions. It records one favicon 404, ten driver errors, twelve observation deadlines and 21 bounded Rest-wait deadlines. These attempts remain in the session log. The [focused process receipt](accept-21/focus-receipt.json) records exit 0 and the final day `13.917361111115621`. [The final observation](accept-21/final-observation.json) preserves the paused game at 10pm on the last summer day.

The original owned server was PID `272356`. It disappeared during play, and its tool session returned 143. The cause is unknown. The game continued from loaded assets. I restarted the same frozen artifact on port 8211 as PID `274990` and confirmed HTTP 200. After closing the browser, I verified that PID's command and worktree, sent SIGTERM and confirmed that port 8211 refused connections. [Server details](accept-21/server.json), [the replacement server log](accept-21/server-restart.log) and [shutdown proof](accept-21/shutdown.json) are retained. I did not touch ports 8080, 8081 or 8082.

Coverage limits: one generated world, desktop at 1440×1000, ordinary wood, the first harvest and two seasonal gatherings. Advice with two positive bonds remains unproved. Cecily married someone else during the deliberate test waits, and [the Journal marks the courtship ended](accept-21/67-final-journal.png). I kept that outcome. A mid-conversation departure, mobile layout, wedding and later courtship remain unproved. The large account was the summer gathering, following early attendance at a small spring fair. Screenshots 25, 36 and 47 have anticipatory filenames. Their actual states are, respectively, gift delivery still in progress, the same evening and the hour before the fair. The acceptance links above use the later outcomes.

I added this report and the evidence under `shots/accept-21/`. I worked alone, wrote only in this worktree, read no other branch, pushed nothing and used no stash. The full acceptance-commit SHA is supplied in the handoff.
