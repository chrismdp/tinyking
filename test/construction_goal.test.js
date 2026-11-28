import { constructionGoal } from "game/construction";
import { enqueueTask } from "game/manager";
import { peopleWorld } from "./support/people";
import { newEntities } from "game/entities";

function homeSite(delivered = 0, work = 0) {
  return { ui: { playerId: "player" }, ecs: {
    controllable: { player: { controllerId: "player" }, site: { controllerId: "player" } },
    construction: { site: { stage: "lean-to", delivered, work } },
    manager: { player: { jobs: [] } }
  } };
}

it("has no construction goal before placing a site or after finishing it", () => {
  const s = homeSite();
  delete s.ecs.construction;
  expect(constructionGoal(s)).toBeNull();
  s.ecs.shelter = { site: { stage: "lean-to" } };
  expect(constructionGoal(s)).toBeNull();
});

it("keeps missing logs and all remaining work visible while another order runs", () => {
  const s = homeSite(3);
  s.ecs.manager.player.jobs = [{ job: { key: "cut_tree_down" }, targetId: "tree", assignedId: "player" }];
  expect(constructionGoal(s)).toEqual({
    siteId: "site", title: "Your lean-to", phase: "needs_logs",
    logsDelivered: 3, logsNeeded: 4, minutesRemaining: 120,
    action: { key: "build_shelter", targetId: "site", label: "Resume building" }
  });
});

it("offers building when all logs are delivered", () => {
  expect(constructionGoal(homeSite(4))).toMatchObject({
    phase: "ready", logsDelivered: 4, logsNeeded: 4, minutesRemaining: 120,
    action: { key: "build_shelter", targetId: "site" }
  });
});

it("retains work progress and resumes a paused build without offering to restart active work", () => {
  const s = homeSite(4, 0.5);
  expect(constructionGoal(s)).toMatchObject({ phase: "building", minutesRemaining: 90, action: { key: "build_shelter" } });
  s.ecs.manager.player.jobs = [{ job: { key: "build_shelter" }, targetId: "site", assignedId: "player" }];
  expect(constructionGoal(s).action).toBeNull();
});

it("offers recovery for a waiting build, including after its timber arrives", () => {
  const s = homeSite(3);
  s.ecs.manager.player.jobs = [{ job: { key: "build_shelter" }, targetId: "site", waiting: "Waiting for logs" }];
  expect(constructionGoal(s).action).toMatchObject({ key: "build_shelter", targetId: "site" });
  s.ecs.construction.site.delivered = 4;
  expect(constructionGoal(s)).toMatchObject({ phase: "ready", action: { key: "build_shelter" } });
});

it("tracks only the player's site and uses the requirements of an upgrade", () => {
  const s = homeSite(8, 2);
  s.ecs.construction.site.stage = "hut";
  expect(constructionGoal(s)).toMatchObject({ title: "Your hut", logsNeeded: 10, minutesRemaining: 180 });
  s.ecs.controllable.site.controllerId = "neighbour";
  s.ecs.controllable.neighbour = { controllerId: "neighbour" };
  expect(constructionGoal(s)).toBeNull();
});

it("keeps the same site through timber and movement orders, then resumes its accumulated work", () => {
  const { state: s, player, tiles } = peopleWorld();
  const [site] = newEntities(s, [{ spatial: { ...s.ecs.spatial[tiles[1]] },
    construction: { stage: "lean-to", delivered: 3, work: 0 }, controllable: { controllerId: player } }]);
  enqueueTask(s, { key: "build_shelter" }, site);
  enqueueTask(s, { key: "cut_tree_down" }, tiles[2]);
  expect(s.ecs.manager[player].jobs.map(j => j.job.key)).toEqual(["cut_tree_down"]);
  expect(constructionGoal(s)).toMatchObject({ siteId: site, logsDelivered: 3 });
  enqueueTask(s, { key: "move_to_here" }, tiles[3]);
  const action = constructionGoal(s).action;
  enqueueTask(s, { key: action.key }, action.targetId);
  expect(s.ecs.manager[player].jobs[0]).toMatchObject({ job: { key: "build_shelter" }, targetId: site });
  expect(s.ecs.construction[site]).toMatchObject({ delivered: 3, work: 0 });
});
