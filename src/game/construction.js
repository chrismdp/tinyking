import { recordMilestone } from "game/journal_milestones";
import { spendEnergy } from "game/energy";
import { TIMBER } from "game/goods";
import { setTileElevation } from "game/biome_field";
import { householdStore } from "game/favours";
import { growthRecord } from "game/settlement_growth";
import { recordEvent } from "game/events";
import { buildingFootprint, canClearForBuilding, reserveBuildingClearance } from "game/tree_clearance";
import { groundForState, shelterSurface } from "game/geography";
import { Hex } from "game/hex";
import { newEntities, deleteEntity, removeFromSpace } from "game/entities";
import { topController } from "game/playable";
import { take, give } from "game/holder";
import { HOUR } from "game/time";
import { path } from "game/pathfinding";
import { careSpeed } from "game/hunger";
import { Task } from "game/htn";

export const STAGES = {
  "lean-to": { logs: 4, hours: 2, capacity: 8, next: "hut" },
  hut: { logs: 10, hours: 5, capacity: 20, next: "house" },
  house: { logs: 20, hours: 10, capacity: 40 }
};

// The site keeps the intention even when a gathering or movement order replaces
// the build job. Read its delivered materials and shared effort, not job progress.
export function constructionGoal(state) {
  const ecs = state.ecs, player = state.ui.playerId;
  const siteId = Object.keys(ecs.construction || {}).find(id =>
    ecs.controllable[id] && topController(ecs, id) == player);
  if (!siteId) return null;
  const site = ecs.construction[siteId], stage = STAGES[site.stage];
  const job = ecs.manager[player].jobs.find(j => j.job.key == "build_shelter" && j.targetId == siteId);
  const active = job?.assignedId == player && !job.waiting;
  return {
    siteId, title: "Your " + site.stage,
    phase: site.delivered < stage.logs ? "needs_logs" : site.work > 0 ? "building" : "ready",
    logsDelivered: site.delivered, logsNeeded: stage.logs,
    minutesRemaining: Math.max(0, Math.ceil((stage.hours - site.work) * 60 - 1e-9)),
    action: active ? null : { key: "build_shelter", targetId: siteId, label: "Resume building" }
  };
}

export function localHome(state, actorId) {
  const ecs=state.ecs,home=ecs.household?.[actorId]?.houseId;
  if(home && ecs.spatial[home] && (ecs.building?.[home] || ecs.camp?.[home] || ecs.shelter?.[home]?.stage))return home;
  return [...Object.keys(ecs.shelter||{}).filter(id=>ecs.shelter[id].stage),...Object.keys(ecs.camp||{})]
    .find(id=>ecs.controllable[id] && topController(ecs,id)==actorId);
}
export function deliveryHome(state,actorId) {
  const home=localHome(state,actorId);
  return householdStore(state,home) || home;
}
export function shelterPlacementReason(state, targetId) {
  const ecs=state.ecs;
  if(ecs.construction?.[targetId])return "A shelter is already being built here.";
  if(ecs.shelter?.[targetId]) {
    if(topController(ecs,targetId)!=state.ui.playerId)return "This shelter belongs to someone else.";
    if(!STAGES[ecs.shelter[targetId].stage]?.next)return "This house is fully built.";
    return canClearForBuilding(state,buildingFootprint(state,targetId),state.ui.playerId)?null:"The larger shelter needs clear ground.";
  }
  if(ecs.mappable?.[targetId]?.terrain!="grassland")return "A shelter needs grassland.";
  if(ecs.mappable[targetId].villagePlot)return "This ground belongs to a village plot.";
  if(ecs.mappable[targetId].route?.length)return "A shelter would block this route.";
  const preview={ecs:{spatial:{site:ecs.spatial[targetId]},shelter:{site:{}}}};
  if(!canClearForBuilding(state,buildingFootprint(preview,"site"),state.ui.playerId))return "Trees belonging to someone else block this site.";
  const hex=Hex().fromPoint(ecs.spatial[targetId]);
  const camp=Object.keys(ecs.camp||{}).find(id=>topController(ecs,id)==state.ui.playerId);
  if(!camp||hex.distance(Hex().fromPoint(ecs.spatial[camp]))>3)return "Choose grass within three tiles of your camp.";
  if((state.space[hex]||[]).some(id=>id!=targetId&&(ecs.building?.[id]||ecs.camp?.[id]||ecs.farmable?.[id]||ecs.stockpile?.[id])))
    return "This tile is occupied by a camp, building, field or stockpile. Choose an empty neighbouring tile.";
  if(state.map?.geography&&!shelterSurface(state,ecs.spatial[targetId]))return "This ground is too steep for a shelter.";
  const campTile=state.space[Hex().fromPoint(ecs.spatial[camp])].find(id=>ecs.mappable[id]);
  if(!path(state,campTile,targetId))return "There is no walking route from camp to this tile.";
  if([...Object.keys(ecs.shelter||{}),...Object.keys(ecs.construction||{})].some(id=>topController(ecs,id)==state.ui.playerId))return "You already have a shelter or a shelter site.";
  return null;
}
export const canPlaceShelter=(state,targetId)=>shelterPlacementReason(state,targetId)==null;

export function placeShelter(state, targetId) {
  if (!canPlaceShelter(state, targetId)) return null;
  if (state.map?.geography && !state.ecs.shelter?.[targetId]) {
    const geography = shelterSurface(state, state.ecs.spatial[targetId]);
    if (!geography) return null;
    state.map.geography = geography;
    const ground = groundForState(state);
    for (const id of Object.keys(state.ecs.mappable)) setTileElevation(state,id,ground.hex(state.ecs.spatial[id]).centre);
  }
  const stage = state.ecs.shelter?.[targetId] ? STAGES[state.ecs.shelter[targetId].stage].next : "lean-to";
  let id = targetId;
  if (!state.ecs.shelter?.[id]) {
    [id] = newEntities(state, [{
      spatial: { ...state.ecs.spatial[targetId], immovable: true },
      nameable: { nickname: "Lean-to" }, shelter: { stage: null },
      controllable: { controllerId: state.ui.playerId }
    }]);
  }
  state.ecs.construction ||= {};
  state.ecs.construction[id] = { id, stage, delivered: 0, work: 0 };
  reserveBuildingClearance(state, id);
  state.redraws.push(id);
  return id;
}

// Timber comes from the player's stores, never from standing trees.
export function shelterLogSource(state, actorId, reachable = () => true) {
  const ecs = state.ecs;
  const owner = topController(ecs, actorId);
  const owned = id => ecs.controllable[id] && topController(ecs, id) == owner;
  const homes = [...Object.keys(ecs.camp || {}), ...Object.keys(ecs.shelter || {}).filter(id => ecs.shelter[id].stage)].filter(owned);
  const log = Object.keys(ecs.haulable || {}).find(id => TIMBER.includes(ecs.good[id]?.type) && owned(id) &&
    (ecs.haulable[id].heldBy == actorId ||
      (ecs.haulable[id].heldBy ? owned(ecs.haulable[id].heldBy) && ecs.stockpile?.[ecs.haulable[id].heldBy] :
        homes.some(home => Hex().fromPoint(ecs.spatial[home]).distance(Hex().fromPoint(ecs.spatial[id])) == 0))) && reachable(id));
  return log || Object.keys(ecs.container || {}).find(id => owned(id) && TIMBER.some(type => ecs.container[id].amounts[type] >= 1) && reachable(id));
}

export function collectShelterLog(state, actorId, world, dt, firstRun, source) {
  const ecs = state.ecs;
  let log = source;
  if (ecs.container[source]) {
    const type = TIMBER.find(type => ecs.container[source].amounts[type] >= 1);
    if (!type) return Task.ABORT;
    if (ecs.holder[actorId].held.length >= ecs.holder[actorId].capacity) return Task.ABORT;
    ecs.container[source].amounts[type]--;
    [log] = newEntities(state, [{ spatial: { ...ecs.spatial[actorId] }, good: { type, amount: 1 },
      haulable: {}, controllable: { controllerId: topController(ecs, actorId) } }]);
  }
  if (!ecs.haulable[log]) return Task.ABORT;
  const previousHolder = ecs.haulable[log].heldBy;
  if (!give(ecs, log, actorId)) return Task.ABORT;
  removeFromSpace(state, log);
  state.redraws.push(log, actorId, source);
  if (previousHolder) state.redraws.push(previousHolder);
  return Task.FINISH;
}

export function deliverShelterLog(state, actorId, world, dt, firstRun, targetId) {
  const ecs = state.ecs;
  const site = ecs.construction?.[targetId];
  const log = ecs.holder[actorId].held.find(id => TIMBER.includes(ecs.good[id]?.type));
  if (!site || !log) return Task.ABORT;
  if (site.delivered >= STAGES[site.stage].logs) return Task.FINISH;
  take(ecs, log);
  deleteEntity(state, log);
  site.delivered++;
  const job = ecs.manager[topController(ecs, actorId)].jobs.find(j => j.assignedId == actorId);
  if (job) {
    job.detail = `${site.delivered} of ${STAGES[site.stage].logs} logs`;
    job.progress = site.delivered / STAGES[site.stage].logs / 2;
  }
  state.redraws.push(targetId, actorId);
  return Task.FINISH;
}

// Workers share the site's effort total; helping leaves their own home intact.
export function workOnShelter(state, actorId, world, dt, firstRun, targetId) {
  const ecs = state.ecs;
  const site = ecs.construction?.[targetId];
  if (!site) return ecs.shelter?.[targetId]?.stage ? Task.FINISH : Task.ABORT;
  const stage = STAGES[site.stage];
  if (site.delivered < stage.logs) return Task.ABORT;
  const job = ecs.manager[topController(ecs, actorId)].jobs.find(j => j.targetId == targetId);
  spendEnergy(state,actorId,dt / HOUR);
  site.work += dt / HOUR * careSpeed(ecs.personable[actorId]);
  if (job) {
    job.detail = "Building";
    job.progress = (site.delivered / stage.logs + Math.min(1, site.work / stage.hours)) / 2;
  }
  if (site.work + 1e-9 < stage.hours) return Task.CONTINUE;
  ecs.shelter[targetId].stage = site.stage;
  ecs.nameable[targetId].nickname = site.stage == "lean-to" ? "Lean-to" : site.stage == "hut" ? "Hut" : "House";
  ecs.sleepable[targetId] = { id: targetId, capacity: site.stage == "house" ? 6 : 1, level: 1, occupiers: [] };
  ecs.container[targetId] = { id: targetId, capacity: stage.capacity, amounts: ecs.container[targetId]?.amounts || {} };
  ecs.household ||= {};
  const owner = topController(ecs, targetId);
  const previousHome=ecs.household[owner]?.houseId;
  const previous=ecs.household[previousHome];
  ecs.household[targetId] ||= {id:targetId,fields:[],backyards:[],storeId:targetId};
  if(previousHome!=targetId && previous?.fields?.length) {
    for(const field of previous.fields){ecs.farmable[field].houseId=targetId;ecs.household[targetId].fields.push(field);}
    previous.fields=[];
  }
  ecs.household[owner] = { id: owner, houseId: targetId };
  for (const camp of Object.keys(ecs.camp || {})) if(topController(ecs,camp)==owner)ecs.sleepable[camp].capacity = 0;
  if(site.stage=="house") {
    (ecs.building ||= {})[targetId]={id:targetId,rooms:[],entrance:0};
    (ecs.village ||= {})[targetId] ||= {id:targetId,villageId:null};
    ecs.household[targetId] ||= {id:targetId,fields:[],backyards:[]};
    ecs.household[targetId].storeId = householdStore(state,targetId);
    growthRecord(state,targetId).construction = {timber:stage.logs,workHours:stage.hours};
    recordEvent(state,"house_built",[owner],[targetId],{houseId:targetId,timber:stage.logs,reason:"completed player construction"});
  }
  recordMilestone(state,owner,"shelter:"+targetId+":"+site.stage,{kind:"shelter",placeId:targetId,stage:site.stage});
  delete ecs.planner[owner].world.places.sleep;
  delete ecs.construction[targetId];
  state.redraws.push(targetId);
  return Task.FINISH;
}
