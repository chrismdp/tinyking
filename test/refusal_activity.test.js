import * as primitive from "game/primitive";
import { peopleWorld } from "./support/people";
import { giftRecipientUnavailable } from "game/gift_task";
import { chatUnavailable } from "game/manager";
import { describeActivity } from "game/chat_availability";

// The HTN planner emits primitive functions, including brief cleanup tasks.
const keys = Object.keys(primitive).filter(key => typeof primitive[key] == "function");
it.each(keys)("describes planner task %s in refusals without inventing work", key => {
  const {state: s, player, person} = peopleWorld();
  expect(describeActivity(key)).not.toMatch(/busy with/);
  s.ecs.planner[person].task = [key];
  for (const refusal of [giftRecipientUnavailable(s, player, person), chatUnavailable(s, player, person)]) {
    if (refusal) expect(refusal).not.toMatch(/busy with work/);
  }
});

it("identifies a hungry recipient's meal search and leaves their order intact", () => {
  const {state: s, player, person} = peopleWorld();
  s.ecs.planner[person].task = ["recover_meal"];
  s.ecs.planner[person].world.feeling.hungry = true;
  const before = JSON.stringify(s);
  expect(giftRecipientUnavailable(s, player, person)).toContain("looking for a meal");
  expect(chatUnavailable(s, player, person)).toContain("looking for a meal");
  expect(JSON.stringify(s)).toBe(before);
});

it("includes the measured return time when a recipient's current work is timed", () => {
  const {state: s, player, person} = peopleWorld();
  s.days = 10 / 24;
  s.ecs.planner[person].task = ["chop_tree"];
  s.ecs.planner[person].world.workRemaining = 2 / 24;
  expect(giftRecipientUnavailable(s, player, person)).toContain("Offer the gift around 12pm.");
  expect(chatUnavailable(s, player, person)).toContain("Try again around 12pm.");
});
