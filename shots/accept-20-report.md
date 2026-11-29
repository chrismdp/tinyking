Four checks passed. Check 1 is FAIL / incomplete: the courting display and daily limit passed, but successful personal-disclosure credit remains unproved. Cecily refused both later questions about her family. These refusals correctly earned no credit. They do not demonstrate a defect in the credit calculation.

I played candidate `7fb3e8932e18b366220a4ac57e22837dbf30d848` on `courting-20`, using `http://127.0.0.1:8208/`. One fresh New Game loaded the supplied seed-13 world. Play ended at the first spring recap, `days = 7.25`. I did not press Begin summer. Changes are this report, screenshots, the command console, and evidence files. All 200 source files and 13 compiled files matched their starting hashes.

| Check | Verdict | Observed result and screenshots |
| --- | --- | --- |
| 1. Courting progress, guidance, daily cap, and later personal answer | FAIL / incomplete | Cecily Bobarin was a real unmarried adult, age 28. The [first person panel](accept-20/16-after-courting-person-panel.png) and [first Journal](accept-20/17-first-courting-journal.png) show 1 of 6 days, elapsed time, both feelings, current blockers, and a next action. The [second person panel](accept-20/21-second-day-person-panel.png) and [second Journal](accept-20/22-second-day-journal.png) show 2 of 6 days and different feelings in each direction. A [same-day courting repeat](accept-20/23-same-day-courting-repeat.png) left the count and both goodwill values unchanged. The [Journal warning](accept-20/25-journal-after-same-day-repeat.png) says today already counts. Later family questions produced [a refusal](accept-20/30-final-family-question-result.png), and the [final Journal](accept-20/31-final-courting-journal.png) still showed two days. No successful new personal answer was obtained. |
| 2. Rest explains home, sleep, and tonight's event | PASS | The [arrival control](accept-20/01-arrival-rest.png) says “Rest · go home and sleep” and explains daytime and night sleep. The [fair-day control](accept-20/29-fair-day-rest-event.png) adds “Tonight: Seedwake Fair · 6pm–11pm.” Native Rest took William home to his completed bed. Daytime sleep continued for its minimum period, even after energy reached 100. Night sleep reached morning. |
| 3. Tired fair opening and attendance label | PASS | [Attend was present](accept-20/32-fair-before-attendance.png) before the journey. Arrival counted at `days = 6.833333333333333`, and the control became [“Attended · Reedford”](accept-20/33-fair-attended.png). Margaret's [opening row](accept-20/34-tired-fair-opening.png) had three Tired cells, Season and Work, and one free slot out of six. “I am Dionisia Seesi's child” was enabled and required one icon. Her tiredness was `0.6833333333333332`. I selected the introduction, and the game recorded Margaret as met. |
| 4. First recap names the completed home and gift | PASS | The [first recap](accept-20/37-first-season-recap.png) leads with the finished lean-to and “You gave wood to Cecily Bobarin.” Both came from this run. It also includes Margaret's reunion and fair attendance, with eight other news items grouped below. |
| 5. No spoken third-person account of an event shared by both speakers | PASS in this run | William and Cecily generated a real quarrel and reconciliation. Her later [own-news answer](accept-20/24-own-news-after-shared-events.png) was a quiet fallback and retold neither shared event. Other news remained available: Cecily volunteered another woman's departure, and Margaret described her own quarrel with Adam in the first person. William was not a participant in either event. The person panel retained third-person history entries; those entries were separate from spoken dialogue. |

The courting observations were:

| Action | Actual time | Courting days | Elapsed days shown | Result |
| --- | --- | --- | --- | --- |
| First courting exchange | Day 3, `2.453472222222447` | 1 of 6 | 0 of 5 | Entry created; a quarrel also occurred. |
| Second courting day | Day 5, `4.430555555555814` | 2 of 6 | 1 of 5 | Cecily enjoyed William's company; William was still getting to know her. |
| Another offered courting line that day | Day 5, `4.431250000000258` | 2 of 6 | 1 of 5 | Both goodwill values and the day count stayed unchanged. |
| “Have you kin hereabouts?” | Day 6, `5.497916666666547` | 2 of 6 | 3 of 5 | Refused for lack of trust. |
| “Is your family close by?” | Day 7, `6.581944444444284` | 2 of 6 | 4 of 5 | Refused again. |

The elapsed counter uses full days, rather than calendar-date changes. Less than two full days passed before the second courting exchange, so its one-day display was correct. A second flirt remained selectable on the same day, but neither the count nor either bond grew. The observed goodwill values before and after that repeat were exactly `6.05714285714285` and `11.342857142857138`.

Several screens need attention:

| Priority | Finding | Evidence |
| --- | --- | --- |
| Medium | The next action can recommend a family question that the neighbour will refuse. The Journal still said “Ask about her people” after refusal. Cecily's Family and attention dislikes were already known. On Day 6, following Family first offered William's uncle question. That answer lowered her from familiar acquaintance to acquaintance. The later personal question lost more goodwill and was refused. | [Referral](accept-20/26-family-topic-first-offered-question.png), [refusal](accept-20/27-new-personal-family-answer.png), [persistent advice](accept-20/31-final-courting-journal.png). Frame 27's filename anticipates a new answer; its actual result is refusal. |
| Medium | The first courting line, “I would like to know you better,” produced a quarrel and took Cecily from 0 to −8. The red portrait warned of a dislike, but the resulting cost was a surprise. My recovery involved three wood gifts before her goodwill became positive. | [First answer](accept-20/15-first-courting-answer.png), [third repair gift](accept-20/19-gifts-reopen-conversation.png). |
| Low | The quiet own-news answer left an unlabelled purple tile in the captured row. The recorded atom was `mood:content`. This is a visual finding from that frame; persistence after a later render was not checked. | [Blank tile](accept-20/24-own-news-after-shared-events.png). |
| Low | An ordinary late chat said “Their row filled” while its final row showed one free slot. The statement describes an earlier point in the exchange, but the final display makes the ending confusing. | [Ended chat with a free slot](accept-20/14-ordinary-chat-filled-with-slot-free.png). |
| Low | The recap says William “spoke with 3 people.” Only Cecily and Margaret had conversation panels. Mabel accepted a gift but refused Chat. The recap wording appears to include that gift contact. | [Recap](accept-20/37-first-season-recap.png), [final state and conversation history](accept-20/final-state.json). |

Provisional player ratings: informative 4/5, immersive 3/5, intuitive 2/5, fun 2/5. The counters, Rest explanation, and fair introduction were clear. Refusals and recovery dominated the courting journey. Margaret's welcome and the personal recap were rewarding moments.

All game changes used visible controls or public `ui.actions`. State observations selected adults by age, spouse status, and distance, and located discovered permitted resources. I did not select a partner by hidden tastes. Mabel's initial refusal, her accepted gift, and Cecily's difficult first exchange remain in the evidence. There were no fixtures, edited saves, manual simulation steps, clock edits, teleporting, inventory edits, or relationship edits. Speed commands used only normal and paused. Calendar progress used normal simulation and native Rest.

The browser ran under `/tmp/27agents-gate-2.lock`, with Chromium 1255. Dependencies were already present, so no install or rebuild was needed. Screenshots are unmodified 1440×1000 captures. The viewport was 960×700 between captures. All task artifacts are inside this worktree. No agent was delegated, no other branch was read, and nothing was pushed or stashed.

This was the focused real-play pass requested in the brief. I did not run the standard storyboard: its `advanceTime` helper calls simulation steps directly, contrary to the no-ticks constraint. No Jest suite ran. The diff contains acceptance evidence and its console, with no game, test, package, or build-configuration changes. There is no affected TypeScript area.

| Command | Exit | Literal output |
| --- | --- | --- |
| `node --check shots/accept-20/play.cjs` | 0 | [syntax-check.log](accept-20/syntax-check.log), empty stdout and stderr; [receipt](accept-20/syntax-check.json) |
| `sha256sum --check shots/accept-20/source-before.sha256` | 0 | [source-check.log](accept-20/source-check.log), all 200 entries `OK` |
| `sha256sum --check shots/accept-20/artifact-before.sha256` | 0 | [artifact-check.log](accept-20/artifact-check.log), all 13 entries `OK` |
| `git diff --cached --check` | 0 | [whitespace-check.log](accept-20/whitespace-check.log), empty output |

[session.jsonl](accept-20/session.jsonl) preserves commands, actual results, dialogue, screenshots and failures. [frames.json](accept-20/frames.json) indexes the 36 PNG files. [evidence-check.json](accept-20/evidence-check.json) records the image audit and errors. [run-receipts.json](accept-20/run-receipts.json) records process and hash-check receipts. The browser closed, and its console exited 0 after EOF.

There were no application page errors. The only captured browser console error was the favicon 404. Four driver selector errors and 15 observer timeout messages remain in the log. Two early Chat waits discarded their timeout objects; their actions and failed outcomes remain recorded. Other timeouts paused real travel or sleep before completion, then resumed the same pending orders. The initial noninteractive console was closed before loading the game. Optional screenshot 36 was not captured because an exact-text transcript selector failed; the full welcome and Adam story remain in the recorded transcript.

At cleanup, saved server PID `249607` was already absent. Its owning exec session returned 143. The cause of that termination was not established. A probe of port 8208 returned connection refused. [shutdown.json](accept-20/shutdown.json) records this state. The cleanup did not signal another server. Ports 8080, 8081 and 8082 were not accessed.

Limits: one served world, one first season, the spring fair, a lean-to, and ordinary wood gifts. No wedding, sixth courting day, housing refusal, route closure, other season, or mobile layout was tested. Successful new personal-answer credit remains the missing required observation. The played candidate SHA is above; the evidence commit SHA is returned with delivery.
