/* global it, expect */
import { peopleWorld } from "./support/people";
import { chatReadyAt, chatReadyLabel } from "game/chat_availability";
import { patience, recoverSlots } from "game/chat_patience";
import { path } from "game/pathfinding";

it("estimates known remaining work in game hours without changing the state", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.days = 16/24;
  s.ecs.planner[n].task = ["chop_tree", "tree"];
  s.ecs.planner[n].world.workRemaining = 2/24;
  const before = JSON.stringify(s);
  expect(chatReadyAt(s,p,n)).toBeCloseTo(18/24);
  expect(JSON.stringify(s)).toBe(before);
  s.ecs.personable[n].hunger = 1;
  expect(chatReadyAt(s,p,n)).toBeCloseTo(18.5/24);
});

it("does not infer an unknown order's length from progress or an old work timer", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.ecs.planner[n].task = ["carry_home"];
  s.ecs.planner[n].world.workRemaining = 2/24;
  s.ecs.manager[n].jobs = [{ assignedId:n, job:{key:"forage"}, progress:.8 }];
  expect(chatReadyAt(s,p,n)).toBeNull();
});

it("uses readyIn for a neighbour with resting chat slots", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.chat = { pairs:{[p+":"+n]:{actorId:p,npcId:n,resting:5,credit:.5}} };
  expect(chatReadyAt(s,p,n)).toBeCloseTo(s.days+patience(s,p,n).readyIn/24);
  const ready = chatReadyAt(s,p,n);
  recoverSlots(s,(ready-s.days)*24);
  s.days = ready;
  expect(patience(s,p,n).free).toBeGreaterThanOrEqual(patience(s,p,n).minimum);
});

it.each([22,2])("estimates a sleeping neighbour's next morning from %s o'clock", hour => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.days = hour/24;
  s.ecs.planner[n].task = ["sleep"];
  s.ecs.planner[n].world.feeling.tired = true;
  s.ecs.personable[n].tiredness = hour==22?.9:.4;
  expect(chatReadyAt(s,p,n)).toBeCloseTo((hour>=21?1:0)+6/24);
});

it("combines a task with the actual patience cooldown, including fractional recovery", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.days = 10/24;
  s.ecs.planner[n].task = ["eat", "grain"];
  s.ecs.planner[n].world.mealRemaining = .5/24;
  s.chat = { pairs:{[p+":"+n]:{resting:4,credit:.75}} };
  expect(patience(s,p,n).readyIn).toBe(1.5);
  expect(chatReadyAt(s,p,n)).toBeCloseTo(11.5/24);
});

it("does not promise a return time before an unmeasured need or follow-on delivery", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.ecs.planner[n].world.feeling.tired = true;
  expect(chatReadyAt(s,p,n)).toBeNull();
  s.ecs.planner[n].world.feeling = {};
  s.ecs.planner[n].task = ["forage", "plant"];
  s.ecs.planner[n].world.workRemaining = .5/24;
  s.ecs.planner[n].plan = [["carry_home"]];
  expect(chatReadyAt(s,p,n)).toBeNull();
});

it("does not estimate the end of someone else's conversation", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.ecs.planner[n].world.capturedBy = "another visitor";
  expect(chatReadyAt(s,p,n)).toBeNull();
});

it("does not predict waking during the next night after prolonged exhaustion", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.days=6/24;s.ecs.planner[n].task=["sleep"];
  s.ecs.personable[n].tiredness=2.1;
  expect(chatReadyAt(s,p,n)).toBeCloseTo(1+6/24);
});

it("estimates the current trade order, including a break between repeated work batches", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.days=10/24;s.ecs.planner[n].task=["trade_work","forge"];
  s.ecs.planner[n].world.profession={trade:"smith",workplaceId:"forge"};
  s.ecs.planner[n].world.workRemaining=.25/24;
  expect(chatReadyAt(s,p,n)).toBeCloseTo(10.25/24);
});

it("uses the measured meal timer and rejects a missing timer", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.days=10/24;s.ecs.planner[n].task=["eat","grain"];
  s.ecs.planner[n].world.feeling.hungry=true;
  expect(chatReadyAt(s,p,n)).toBeNull();
  s.ecs.planner[n].world.mealRemaining=.25/24;
  expect(chatReadyAt(s,p,n)).toBeCloseTo(10.25/24);
});

it("estimates only a running walk with no unmeasured work after arrival", () => {
  const { state:s, player:p, person:n, tiles } = peopleWorld();
  const planner=s.ecs.planner[n];
  planner.task=["walk_to",tiles[5]];planner.world.target=tiles[5];
  expect(chatReadyAt(s,p,n)).toBeNull();
  planner.world.route=path(s,tiles[3],tiles[5]);
  const ready=chatReadyAt(s,p,n);
  expect(ready).toBeGreaterThan(s.days);
  s.ecs.walkable[tiles[3]].speed=.5;
  expect(chatReadyAt(s,p,n)).toBeGreaterThan(ready);
  planner.plan=[["trade_work",tiles[5]]];
  expect(chatReadyAt(s,p,n)).toBeNull();
});

it("estimates building only after all required timber is delivered", () => {
  const { state:s, player:p, person:n } = peopleWorld();
  s.ecs.planner[n].task=["work_shelter","site"];
  s.ecs.construction={site:{stage:"lean-to",delivered:3,work:.5}};
  expect(chatReadyAt(s,p,n)).toBeNull();
  s.ecs.construction.site.delivered=4;
  expect(chatReadyAt(s,p,n)).toBeCloseTo(s.days+1.5/24);
});

it("rounds a return time up to the next whole hour so nobody is told to come back early", () => {
  const { state:s, person:n } = peopleWorld();
  s.days = 10;
  s.ecs.planner[n].task = ["chop_tree", "tree"];
  expect(chatReadyLabel(s, n, 10 + 13.75/24)).toBe("around 2pm");
  expect(chatReadyLabel(s, n, 10 + 13/24)).toBe("around 1pm");
});
