/* global jest, afterEach, global, expect, it */
jest.mock("../scripts/game-register", () => ({}));
import { discoverTimber, waitForGiftDelivery } from "../scripts/acceptance-selection";
import { economy } from "./support/economy";
import { peopleWorld } from "./support/people";
import { Hex } from "game/hex";
import { path } from "game/pathfinding";
import { resourcePermission } from "game/village_customs";
import { newEntities } from "game/entities";
import { enqueueTask } from "game/manager";
import { createPossession } from "game/possessions";

afterEach(() => { delete global.window; });

function simulationPage(s, step) {
  global.window = { tinyking: s, tinykingGeography: { Hex, path }, tinykingCustoms: { resourcePermission } };
  return {
    evaluate: async (fn, arg) => JSON.parse(JSON.stringify(fn(arg) ?? null)),
    waitForFunction: jest.fn(async (fn, arg, options) => {
      expect(options.timeout).toBe(180000);
      for (let minute = 0; minute < 24 * 60; minute++) {
        if (fn(arg)) return;
        expect(s.game_speed).toBe("normal");
        step();
      }
      throw new Error("No real progress during the fixture day");
    })
  };
}

function timberCare({ energy = 75, tiredness = 1.689, day = 1 + 18 / 24 } = {}) {
  const w = economy(), { s, p, tiles } = w;
  // INITIAL late work state, with ample already discovered legal standing wood.
  s.days = day;
  Object.assign(s.ecs.personable[p], { energy, tiredness });
  s.map = { centre: { x: 0, y: 0 }, radius: 20 };
  s.ecs.playable[p].known = tiles.map(id => { const h = Hex().fromPoint(s.ecs.spatial[id]); return { x: h.x, y: h.y }; });
  // Include the camp's ordinary sight radius so resting in place reveals no
  // additional ground through the native simulation's discovery update.
  for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) {
    if (Hex().distance(Hex(x, y)) <= 2 && !s.ecs.playable[p].known.some(h => h.x == x && h.y == y)) s.ecs.playable[p].known.push({ x, y });
  }
  const [tree] = newEntities(s, [{ spatial: { ...s.ecs.spatial[tiles[1]] }, good: { type: "wood", amount: 8 } }]);
  s.game_speed = "paused";
  const orders = [];
  s.ui.actions = { set_speed: speed => { s.game_speed = speed; }, choose_job: (id, job, target) => {
    expect(id).toBe(p); orders.push(job.key); return enqueueTask(s, job, target);
  } };
  const page = simulationPage(s, () => w.step(1));
  page.getByRole = (role, options) => {
    expect([role, options]).toEqual(["button", { name: "Rest", exact: true }]);
    return { click: async () => s.ui.actions.choose_job(p, { key: "rest" }, p) };
  };
  return { ...w, tree, page, orders };
}

it.each([
  { tiredness: 1.689, energy: 75, day: 1 + 18 / 24 },
  { tiredness: .5, energy: 19, day: 22 / 24 }
])("finishes real UI Rest before returning already known timber (%j)", async initial => {
  const { s, p, tree, page, orders } = timberCare(initial);
  const goods = JSON.stringify(s.ecs.good), known = JSON.stringify(s.ecs.playable[p].known);
  const steps = await discoverTimber(page, 5);
  expect(orders).toEqual(["rest"]);
  expect(s.days).toBeGreaterThan(initial.day);
  expect(s.ecs.personable[p].tiredness).toBeLessThanOrEqual(.9);
  expect(s.ecs.personable[p].energy).toBeGreaterThanOrEqual(20);
  expect(s.ecs.planner[p].world.sleepHours).toBeGreaterThanOrEqual(6);
  expect(s.ui.dayMessage).toMatch(/^Morning/);
  expect(s.ecs.planner[p].task?.[0]).not.toBe("sleep");
  expect(s.ecs.manager[p].jobs).toEqual([]);
  expect(s.game_speed).toBe("paused");
  expect(steps.at(-1).trees).toContain(tree);
  expect(steps[0].care.after.day).toBe(s.days);
  expect(JSON.stringify(s.ecs.good)).toBe(goods);
  expect(JSON.stringify(s.ecs.playable[p].known)).toBe(known);
});

it("leaves a player at the existing rest threshold alone", async () => {
  const { s, page, orders } = timberCare({ tiredness: .9, energy: 20 });
  const before = JSON.stringify(s);
  await discoverTimber(page, 5);
  expect(orders).toEqual([]);
  expect(page.waitForFunction).not.toHaveBeenCalled();
  expect(JSON.stringify(s)).toBe(before);
});

it("reports stalled rest without pretending timber preparation completed", async () => {
  const { page, orders } = timberCare();
  page.waitForFunction.mockRejectedValue(new Error("real rest made no progress"));
  await expect(discoverTimber(page, 5)).rejects.toThrow("real rest made no progress");
  expect(orders).toEqual(["rest"]);
});

it("lets an existing native sleep finish while the UI Rest button is disabled", async () => {
  const { s, p, page, orders, step } = timberCare();
  enqueueTask(s, { key: "rest" }, p);
  s.game_speed = "normal";
  step(1);
  s.game_speed = "paused";
  expect(s.ecs.planner[p].task?.[0]).toBe("sleep");
  page.getByRole = () => { throw new Error("Rest button is disabled while sleeping"); };
  await discoverTimber(page, 5);
  expect(orders).toEqual([]);
  expect(s.ecs.planner[p].task?.[0]).not.toBe("sleep");
  expect(s.ecs.personable[p].tiredness).toBeLessThanOrEqual(.9);
});

function giftWorld(hungry = false) {
  const w = peopleWorld(), { state: s, player, person } = w;
  // INITIAL owned gift and recipient need. Only the native planner can refuse
  // or deliver it; no event, failed order or ownership outcome is supplied.
  const item = createPossession(s, player, "Carved ring", "heirloom");
  s.ecs.personable[person].hunger = hungry ? 1 : 0;
  enqueueTask(s, { key: "give_gift" }, person, { gift: { sourceId: item, type: "heirloom" } });
  return { ...w, item, page: simulationPage(s, () => w.step(1 / 60)) };
}

it("reports a failed gift's hungry recipient refusal immediately with the game reason", async () => {
  const { state: s, person, player, item, page } = giftWorld(true);
  // INITIAL refused-order snapshot from the reported failure. This is a unit
  // test of the observer, not evidence of a new simulated refusal or handoff.
  const job = s.ecs.manager[player].jobs[0];
  job.failed = true;
  job.waiting = "They need a meal. Try another neighbour.";
  s.ui.talkResult = { personId: person, message: job.waiting };
  await expect(waitForGiftDelivery(page, person, [])).rejects.toThrow(/Gift delivery ended without a handoff:.*meal/);
  expect(s.days).toBe(.375);
  expect(s.ecs.controllable[item].controllerId).toBe(player);
  expect(s.events?.some(e => e.type == "gift")).toBeFalsy();
});

it("proves a gift only from its new canonical handoff receipt", async () => {
  const { state: s, person, item, page } = giftWorld();
  const delivery = await waitForGiftDelivery(page, person, []);
  expect(delivery).toMatchObject({ itemId: item, type: "heirloom", owner: person, personId: person });
  expect(delivery.distance).toBeLessThanOrEqual(10);
  expect(s.events.filter(e => e.type == "gift")).toHaveLength(1);
  await expect(waitForGiftDelivery(page, person, s.events.map(e => e.id))).rejects.toThrow("without a handoff");
});
