/* global it, expect, require */
import { peopleWorld } from "./support/people";
import { newEntities } from "game/entities";
import { enqueueTask, cancelTask } from "game/manager";
import { giftPhase, giftRecipientUnavailable } from "game/gift_task";
import { doorstep } from "game/conversation";
import { give } from "game/holder";

function setup({ indoor = false, hungry = false } = {}) {
  const w = peopleWorld(), { state: s, player, person, tiles } = w;
  s.events = [];
  s.ecs.meetingPlace = {};
  s.villages.village.sharedPlaces = [];
  for (const planner of Object.values(s.ecs.planner)) {
    planner.world.nightHome = null;
    planner.task = ["wait_for", 1]; planner.plan = []; planner.world.wait_until = s.days + 1;
  }
  const [item, home] = newEntities(s, [
    { spatial: { ...s.ecs.spatial[tiles[1]] }, good: { type: "wood", amount: 1 }, haulable: {}, controllable: { controllerId: player } },
    { spatial: { ...s.ecs.spatial[tiles[3]] }, building: { entrance: 3 }, household: {}, controllable: { controllerId: person } }
  ]);
  s.ecs.household[person].houseId = home;
  const p = s.ecs.planner[person];
  p.task = ["wait_for", 1]; p.plan = []; p.world.wait_until = s.days + 1;
  if (hungry) { s.ecs.personable[person].hunger = 1.1; p.world.feeling.hungry = true; }
  if (indoor) { s.ecs.spatial[person] = { ...s.ecs.spatial[home] }; s.ecs.interior = { [person]: { buildingId: home } }; }
  return { ...w, item, home, gift: { sourceId: item, type: "wood" } };
}

const until = (w, f) => { for (let i = 0; i < 2000 && !f(); i++) w.step(.005); expect(f()).toBeTruthy(); };

it.each([false, true])("delivers to an awake hungry recipient, indoors: %s", indoor => {
  const w = setup({ indoor, hungry: true }), { state: s, player, person, item, gift, home } = w;
  expect(giftRecipientUnavailable(s, player, person)).toBeNull();
  const order = enqueueTask(s, { key: "give_gift" }, person, { gift });
  if (indoor) {
    until(w, () => !!s.ecs.planner[player].world.doorCall?.knocked);
    expect(s.ecs.interior[person]).toBeDefined();
    expect(s.ecs.controllable[item].controllerId).toBe(player);
    expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
    const a = s.ecs.spatial[player], b = doorstep(s, home);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThanOrEqual(10);
  }
  until(w, () => order.progress == 1);
  expect(s.ecs.controllable[item].controllerId).toBe(person);
  expect(s.ecs.planner[person].world.capturedBy).toBeFalsy();
  const receipts = s.events.filter(e => e.type == "gift");
  expect(receipts).toHaveLength(1);
  const a = receipts[0].positions[player], b = receipts[0].positions[person];
  expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThanOrEqual(10);
  if (indoor) {
    expect(s.ecs.interior[person]).toBeUndefined();
    expect(Math.hypot(b.x - doorstep(s, home, 10).x, b.y - doorstep(s, home, 10).y)).toBeLessThanOrEqual(10);
  }
});

it.each(["sleep", "eat", "eat_food", "chop_tree", "captured", "dead", "gone", "unowned", "route", "source-route", "full"])("refuses %s before walking or replacing the current order", reason => {
  const w = setup(), { state: s, player, person, item, gift, tiles } = w;
  const previous = enqueueTask(s, { key: "move_to_here" }, tiles[0]);
  const p = s.ecs.planner[person];
  if (["sleep", "eat", "eat_food", "chop_tree"].includes(reason)) p.task = [reason];
  if (reason == "sleep") s.ecs.personable[person].tiredness = 1;
  if (reason == "eat") p.world.mealRemaining = 1 / 24;
  if (reason == "eat_food") p.world.eatingUntil = s.days + 1 / 24;
  if (reason == "chop_tree") p.world.workRemaining = 2 / 24;
  if (reason == "captured") p.world.capturedBy = "someone-else";
  if (reason == "dead") s.ecs.personable[person].dead = true;
  if (reason == "gone") delete s.ecs.spatial[person];
  if (reason == "unowned") s.ecs.controllable[item].controllerId = person;
  if (reason == "route") for (const tile of tiles) s.ecs.walkable[tile].neighbours = {};
  if (reason == "source-route") { s.ecs.spatial[item] = { x: -10000, y: -10000 }; }
  if (reason == "full") { s.ecs.holder[player] = { held: ["a", "b"], capacity: 2 }; }
  const before = { ...s.ecs.spatial[player] }, order = enqueueTask(s, { key: "give_gift" }, person, { gift });
  expect(order.failed).toBe(true);
  expect(order.waiting).toBeTruthy();
  expect(s.ecs.manager[player].jobs).toEqual([previous]);
  expect(s.ecs.spatial[player]).toEqual(before);
  expect(s.ui.talkResult).toMatchObject({ personId: person, message: order.waiting });
  expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
});

it("accepts a handoff on a walk without requiring chat patience, goodwill or a meal", () => {
  const { state: s, player, person } = setup({ hungry: true });
  s.ecs.planner[person].task = ["walk_to", "home"];
  s.ecs.relationships[person].known[player] = { ring: "public", goodwill: -3 };
  s.chat = { pairs: { [player + ":" + person]: { resting: 6 } } };
  expect(giftRecipientUnavailable(s, player, person)).toBeNull();
});

it("rechecks a recipient who starts eating during collection and keeps the gift", () => {
  const w = setup(), { state: s, player, person, gift, item } = w;
  const order = enqueueTask(s, { key: "give_gift" }, person, { gift });
  until(w, () => !!order.giftItem);
  s.ecs.planner[person].task = ["eat"]; s.ecs.planner[person].plan = [];
  s.ecs.planner[person].world.mealRemaining = 1 / 24;
  until(w, () => !!order.failed);
  expect(s.ecs.haulable[item].heldBy).toBe(player);
  expect(s.ecs.controllable[item].controllerId).toBe(player);
  expect(s.ecs.planner[person].world.capturedBy).toBeFalsy();
  expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
});

it("releases a resident if the gift is cancelled after knocking", () => {
  const w = setup({ indoor: true }), { state: s, player, person, gift, item } = w;
  const order = enqueueTask(s, { key: "give_gift" }, person, { gift });
  until(w, () => !!s.ecs.planner[player].world.doorCall?.coming);
  cancelTask(s, order.id);
  expect(s.ecs.planner[person].world.capturedBy).toBeFalsy();
  expect(s.ecs.haulable[item].heldBy).toBe(player);
  expect(s.events.filter(e => e.type == "gift")).toHaveLength(0);
});

it("derives collection, carrying and physical handoff from the selected order and positions", () => {
  const { state: s, player, person, item, gift } = setup();
  const order = { job: { key: "give_gift" }, targetId: person, gift };
  expect(giftPhase(s, order)).toBe("fetching");
  give(s.ecs, item, player);
  expect(giftPhase(s, order)).toBe("carrying");
  order.giftItem = item;
  s.ecs.spatial[player] = { ...s.ecs.spatial[person], x: s.ecs.spatial[person].x - 6 };
  expect(giftPhase(s, order)).toBe("handoff");
  s.ecs.interior = { [person]: { buildingId: "house" } };
  expect(giftPhase(s, order)).toBe("carrying");
  s.ecs.planner[player].world.doorCall = { targetId: person, knocked: true };
  expect(giftPhase(s, order)).toBe("handoff");
  expect(giftPhase(s, { job: { key: "chat" }, targetId: person })).toBeNull();
});

it("retains a gift-only intention and refreshes sleep, meal and work estimates without borrowing Chat restrictions",()=>{
  const {state:s,player,person,gift}=setup(),planner=s.ecs.planner[person];
  planner.task=["sleep"];s.ecs.personable[person].tiredness=.4;
  enqueueTask(s,{key:"give_gift"},person,{gift});
  const {intendedVisit,chatResultMessage}=require("game/manager");
  expect(intendedVisit(s)).toMatchObject({personId:person,jobKey:"give_gift",metadata:{gift},ready:false});
  planner.task=["eat","meal"];planner.world.mealRemaining=.5/24;
  expect(intendedVisit(s).readyAt).toBeCloseTo(s.days+.5/24);
  expect(chatResultMessage(s,person)).not.toMatch(/sleep/);
  planner.task=["trade_work"];planner.world.workRemaining=2/24;
  expect(intendedVisit(s).readyAt).toBeCloseTo(s.days+2/24);
  planner.plan=[["carry_home"]];
  expect(intendedVisit(s).readyAt).toBeNull();
  planner.plan=[];planner.task=["wait_for",1];
  s.ecs.relationships[person].known[player]={ring:"public",goodwill:-3};
  s.chat={pairs:{[player+":"+person]:{resting:6}}};
  expect(intendedVisit(s)).toMatchObject({ready:true});
  planner.task=["eat","meal"];planner.world.mealRemaining=.5/24;
  expect(intendedVisit(s).readyAt).toBeCloseTo(s.days+.5/24);
});

it("clears a gift intention only after the real handoff, while a gift can leave a Chat intention in place",()=>{
  const w=setup(),{state:s,person,gift}=w;
  const {intendedVisit}=require("game/manager");
  const order=enqueueTask(s,{key:"give_gift"},person,{gift});
  expect(intendedVisit(s).queued).toBe(true);
  until(w,()=>order.progress==1);
  expect(intendedVisit(s)).toBeNull();
  enqueueTask(s,{key:"chat"},person,{chatFocus:"family"});
  enqueueTask(s,{key:"give_gift"},person,{gift});
  expect(intendedVisit(s)).toMatchObject({jobKey:"chat",metadata:{chatFocus:"family"}});
});
