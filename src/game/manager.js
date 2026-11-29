import { isAdult, LIFE_STAGES } from "game/life_stages";
import { physicalOrder, workBlocked } from "game/energy";
import { customsIntentUnavailable } from "game/village_customs";
import { ownsField } from "game/farming";
export { fieldOrders } from "game/farming";
import { releaseFavourCargo, cancelFavour, requestForTask, favourWaiting, favourReceiver, favourWorkDone } from "game/favours";
import { Hex } from "game/hex";
import { path, navTile } from "game/pathfinding";
import { STAGES, shelterLogSource, deliveryHome } from "game/construction";
import { forageAvailable } from "game/ecology";
import { topController, householdAccess } from "game/playable";
import { disposition } from "game/people";
import { giftOptions } from "game/people";
import { patience } from "game/chat_patience";
import { chatApproach, doorstep, SPEECH_REACH } from "game/conversation";
import { HUMAN_SPEED } from "game/locomotion";
import { HEX_SIZE } from "game/hex";
import { careSpeed } from "game/hunger";
import { chatReadyAt, chatReadyLabel, describeActivity } from "game/chat_availability";
import { displayName } from "game/knowledge";
import { giftRecipientUnavailable, giftSourceLabel } from "game/gift_task";

export const CHAT_APPROACH_JOBS = ["chat"];
const CHAT_APPROACH_HOURS = .5;
export const chatIntentUnavailable = (state,actor,target,intent) => intent?customsIntentUnavailable(state,actor,target,intent):null;

export const CHILD_ORDERS = ["move_to_here", "chat", "ask_about", "give_gift", "play", "tend_garden", "eat_food", "rest", "travel"];
export function playerOrderAllowed(state, key) {
  const p = state.ecs.personable[state.ui.playerId];
  return key != "find_food" && p && !p.dead && (isAdult(p.age ?? LIFE_STAGES.youngAdult.from) || CHILD_ORDERS.includes(key));
}

export const firstFreeJob = (jobs, key) => jobs.find(j => !j.assignedId && !j.waiting && j.job.key == key);

export const jobQueueFor = (ecs, id) => ecs.manager[ecs.guest?.[id] ? id : topController(ecs, id)].jobs;

export const removeJob = (ecs, managerId, key, targetId) => {
  const jobs = ecs.manager[managerId].jobs;
  const idx = jobs.findIndex(j => j.job.key == key && j.targetId == targetId);
  if (idx != -1) {
    const assignedId = jobs[idx].assignedId;
    jobs.splice(idx, 1);
    return assignedId;
  }
  return null;
};

// Gathering promised supplies runs before its delivery without cancelling it.
// Other orders set its work aside; only explicit cancellation ends the promise.
export function enqueueTask(state, job, targetId, metadata = {}) {
  if (!playerOrderAllowed(state, job.key)) return null;
  const manager = state.ecs.manager[state.ui.playerId];
  const entry = { ...metadata, id: "task-" + (manager.nextTask = (manager.nextTask || 0) + 1),
    job, targetId, progress: 0, ...(job.key == "build_shelter" ? { buildStage: state.ecs.construction?.[targetId]?.stage } : {}) };
  const active=state.ecs.planner[state.ui.playerId];
  if(job.key=="rest" && (active.task?.[0]=="sleep" || active.world.forcedRest))return manager.jobs.find(j=>j.job.key=="rest") || entry;
  if(job.key == "move_to_here")delete state.ui.talkResult;
  if(CHAT_APPROACH_JOBS.includes(job.key)) {
    if(!metadata.keepVisitIntention)state.ui.visitIntention={actorId:state.ui.playerId,personId:targetId,jobKey:"chat",
      metadata:{chatFocus:metadata.chatFocus,chatIntent:metadata.chatIntent}};
    entry.chatStartedAt=state.days;
    delete state.ui.talkResult;
    const unavailable = chatIntentUnavailable(state,state.ui.playerId,targetId,metadata.chatIntent) || chatUnavailable(state, state.ui.playerId, targetId);
    const reason = unavailable || chatRouteUnavailable(state,state.ui.playerId,targetId);
    if(reason) {
      entry.failed = true; entry.waiting = entry.detail = reason;
      state.ui.talkResult = {personId:targetId,message:reason,availability:!!unavailable,recovery:unavailable?null:"move_closer"};
      return entry;
    }
  }
  if (job.key == "give_gift") {
    const visit=state.ui.visitIntention;
    if(!visit || visit.personId!=targetId || visit.jobKey=="give_gift")
      state.ui.visitIntention={actorId:state.ui.playerId,personId:targetId,jobKey:"give_gift",metadata:{gift:metadata.gift}};
    delete state.ui.talkResult;
    const reason = giftUnavailable(state, state.ui.playerId, entry);
    if (reason) {
      entry.failed = true; entry.waiting = entry.detail = reason;
      state.ui.talkResult = { personId: targetId, message: reason, giftAvailability:true };
      return entry;
    }
    entry.giftSource = giftSourceLabel(state, entry.gift);
  }
  wakePlayer(state);
  for (const previous of [...manager.jobs]) {
    const request = requestForTask(state, previous);
    if (request?.status == "accepted" &&
      (job.key == "forage" && request.kind == "food" || job.key == "cut_tree_down" && request.kind == "wood")) {
      if (previous.assignedId == state.ui.playerId) interruptOrder(state);
    } else cancelTask(state, previous.id, {keepPromise:true});
  }
  manager.jobs.unshift(entry);
  delete state.ecs.planner[state.ui.playerId].world.fireHome;
  delete state.ecs.planner[state.ui.playerId].world.byFire;
  const planner = state.ecs.planner[state.ui.playerId];
  if (planner.world.stationaryPlayer && planner.task?.[0] == "wait_for" || !["eat_food", "sleep", "forage"].includes(planner.task?.[0]) && !planner.world.feeling.hungry && !planner.world.feeling.tired) interruptOrder(state);
  return entry;
}

export function wakePlayer(state) {
  const planner=state.ecs.planner[state.ui.playerId],world=planner.world;
  if(planner.task?.[0]!="sleep" && !world.forcedRest)return;
  for(const key of ["forcedRest","sleepStart","sleepDawn","sleepHours","sleepCeiling","restCamp"])delete world[key];
  delete state.nightSleep;
  delete state.ui.restSummary;
  interruptOrder(state,true);
}

function interruptOrder(state, wake=false) {
  const id = state.ui.playerId;
  const planner = state.ecs.planner[id];
  const world = planner.world;
  if (!wake && !world.currentJob && ["eat_food", "sleep", "forage"].includes(planner.task?.[0])) return;
  for (const job of state.ecs.manager[id].jobs) if (job.assignedId == id) job.assignedId = null;
  if (world.capturedAttentionOf && state.ecs.planner[world.capturedAttentionOf]) {
    state.ecs.planner[world.capturedAttentionOf].world.capturedBy = null;
  }
  if (world.claimedFarmable && state.ecs.farmable?.[world.claimedFarmable]) {
    const farm = state.ecs.farmable[world.claimedFarmable];
    if (farm.claimerId == id) farm.claimerId = null;
    for (const slot of farm.slots) if (slot.workerId == id) delete slot.workerId;
  }
  world.currentJob = null;
  delete world.doorCall;
  delete world.giftWalk;
  delete world.chatWalk;
  delete world.chatRoute;
  delete world.chatRouteKey;
  delete world.chatOpened;
  delete world.chatActivity;
  world.capturedAttentionOf = null;
  world.claimedFarmable = null;
  world.subtasks = null;
  planner.task = null;
  planner.plan = null;
}

// Commodity gifts retain their physical identity while another order runs.
export const promisedGift = (ecs, id) => Object.values(ecs.manager || {}).some(manager => manager.jobs.some(job => job.giftItem == id));

export function cancelTask(state, taskId, {keepPromise=false}={}) {
  const jobs = state.ecs.manager[state.ui.playerId].jobs;
  const index = jobs.findIndex(j => j.id == taskId);
  if (index < 0) return;
  if (jobs[index].assignedId == state.ui.playerId) { wakePlayer(state); interruptOrder(state); }
  const request=requestForTask(state,jobs[index]);
  if(keepPromise && request)releaseFavourCargo(state,request);
  else cancelFavour(state,request);
  jobs.splice(index, 1);
}

export function cancelJob(state, managerId, key, targetId) {
  const manager = state.ecs.manager[managerId];
  const entry = manager.jobs.find(j => j.job.key == key && j.targetId == targetId);
  if (!entry) return;
  if (manager.ordered && managerId == state.ui.playerId) {
    cancelTask(state, entry.id);
  } else {
    const assignedId = removeJob(state.ecs, managerId, key, targetId);
    const planner = state.ecs.planner[assignedId];
    if (planner) {
      planner.world.currentJob = null;
      planner.plan = null;
    }
  }
}

export function canReachTask(state, actorId, targetId) {
  const tileAt = id => {
    const point = state.ecs.spatial[id];
    return point && (state.space[Hex().fromPoint(point)] || []).find(id => state.ecs.walkable[id]);
  };
  const start = tileAt(actorId), end = tileAt(targetId);
  return !!(start && end && path(state, start, end));
}

// The nearby hint promises a short walk, including terrain and carried weight.
// Explicit visits can still cover longer distances chosen by the player.
export function canChatSoon(state, actor, target) {
  const e=state.ecs,approach=chatApproach(state,actor,target);
  if(!approach)return false;
  let previous=e.spatial[actor],hours=0;
  for(const leg of approach.legs)for(const point of leg.points) {
    hours+=Math.hypot(point.x-previous.x,point.y-previous.y)/(HUMAN_SPEED*HEX_SIZE*(e.walkable[leg.id].speed||1));
    previous=point;
  }
  const weight=(e.holder?.[actor]?.held||[]).reduce((v,id)=>v*(e.haulable?.[id]?.speedModifier||1),1);
  return hours/(weight*careSpeed(e.personable[actor]))<=CHAT_APPROACH_HOURS;
}

function waitingReason(state, actorId, job) {
  const ecs = state.ecs;
  const target = job.targetId;
  if (physicalOrder(job.job.key) && workBlocked(state)) return workBlocked(state);
  if (!playerOrderAllowed(state,job.job.key)) return "This character cannot do adult work";
  if (job.favourId) {
    const request = requestForTask(state, job);
    if (favourWorkDone(state, request)) return null;
    // Harvest starts at the field. Only fuel can change its delivery endpoint.
    return favourWaiting(state, job) || (!canReachTask(state, actorId, request?.kind == "wood" ? favourReceiver(state, request) : target) ? "No path there" : null);
  }
  if (["plough_field","sow_field","tend_field","harvest_field"].includes(job.job.key) && !ownsField(state,actorId,target))return "This is not your household's field";
  if (job.job.key == "sow_field" && ecs.farmable[target]?.slots.some(slot=>slot.state=="ploughed")) {
    const seed = Object.keys(ecs.good || {}).some(id=>ecs.good[id].type=="grain" && ecs.good[id].amount>=1 && householdAccess(ecs,actorId,id)) ||
      Object.keys(ecs.container || {}).some(id=>ecs.container[id].amounts.grain>=1 && householdAccess(ecs,actorId,id));
    if(!seed)return "Needs seed grain. Help with a harvest to earn some.";
  }
  if (job.gatheredDone) {
    const home = deliveryHome(state,actorId);
    if (!home) return "No home for delivery";
    const next = (job.gathered || []).find(id => ecs.haulable[id] && !ecs.haulable[id].heldBy);
    return !canReachTask(state, actorId, home) || (next && !canReachTask(state, actorId, next)) ? "No path there" : null;
  }
  if (job.job.key=="eat_food" && job.assignedId==actorId && ecs.planner[actorId].task?.[0]=="eat_food")return null;
  if (job.job.key == "give_gift") return giftUnavailable(state, actorId, job);
  if (!ecs.spatial[target]) return "Target gone";
  if (job.job.key == "cut_tree_down" && !ecs.good[target]) return "Target gone";
  if (["chat", "ask_about", "give_gift", "play", "invite_home"].includes(job.job.key) && (!ecs.personable[target] || ecs.personable[target].dead || !ecs.planner[target])) return "Target gone";
  if(job.job.key=="chat")return chatUnavailable(state,actorId,target,true) || chatRouteUnavailable(state,actorId,target);
  if (job.job.key == "forage" && !ecs.forageable?.[target]) return "Target gone";
  if (job.job.key == "build_shelter" && !ecs.construction?.[target]) return "Site gone";
  if (!canReachTask(state, actorId, target)) return "No path there";
  if (job.job.key == "forage" && !forageAvailable(state, ecs.forageable[target])) return "Waiting for food to grow";
  const site = ecs.construction?.[target];
  if (job.job.key == "build_shelter" && site.delivered < STAGES[site.stage].logs) {
    const source = shelterLogSource(state, actorId);
    if (!source) return "Waiting for logs";
    if (!reachableShelterLog(state, actorId)) return "No path to logs";
  }
  return null;
}

// Check both legs before replacing an order or walking to fetch its gift.
export function giftUnavailable(state, actor, order) {
  const e = state.ecs, target = order.targetId;
  const recipient = giftRecipientUnavailable(state, actor, target);
  if (recipient) return recipient;
  const source = order.giftItem || order.gift?.sourceId;
  const available = giftOptions(state, actor).some(g => g.sourceId == source && g.type == order.gift?.type);
  if (!available) return "The selected gift is no longer yours or has been used. Choose another owned item.";
  const held = e.haulable?.[source]?.heldBy == actor;
  if ((!held || e.good[source]?.amount > 1) && e.holder[actor].held.length >= e.holder[actor].capacity)
    return "Your hands are full. Deliver or give away a carried item before fetching this gift.";
  if (!held && !e.possession?.[source]?.carried && !canReachTask(state, actor, e.haulable?.[source]?.heldBy || source))
    return "There is no path to the selected gift. Choose an owned item you can reach.";
  const home = e.interior?.[target]?.buildingId;
  const point = home && home != e.interior?.[actor]?.buildingId ? doorstep(state, home) : e.spatial[target];
  const tile = point && (state.space[Hex().fromPoint(point)] || []).find(id => e.walkable[id]);
  if (!tile || !canReachTask(state, actor, tile))
    return `There is no path to ${displayName(state, target)}${home ? "'s door" : ""}. Move onto clear ground before offering the gift.`;
  return null;
}

function reachableShelterLog(state, actorId) {
  return shelterLogSource(state, actorId, id => state.ecs.haulable?.[id]?.heldBy == actorId || canReachTask(state, actorId, id));
}

// Shared by order readiness, runtime failure and the person sheet result.
export function chatUnfriendly(state, actor, target) {
  if(!state.ecs.personality?.[target])return null;
  const hate=disposition(state,target,actor)=="hate",regard=state.ecs.relationships?.[target]?.known[actor]?.goodwill||0;
  const refusal=state.ecs.interior?.[target] ? "They will not come out to talk" : "They do not want to talk to you";
  if(hate)return refusal+". A gift they like or an offered favour can improve goodwill, but their tastes and disposition will not change. Try another neighbour.";
  if(regard<0)return refusal+" while they feel unfriendly. Rebuild goodwill with a gift they like or an offered favour, then try again.";
  return null;
}
export function chatUnreachable(state, target) {
  const e=state.ecs;
  if(e.personable?.[target]?.dead)return "They have died. You cannot visit them now.";
  if(!e.personable?.[target] || !e.planner?.[target] || !e.spatial?.[target])return "They have left this map. You cannot reach them here.";
  if(e.planner[target].task?.[0]=="sleep")return "They are asleep for the night. Visit them in the morning.";
  return null;
}
export function chatDestination(state, target) {
  const e=state.ecs,p=e.planner?.[target];
  if(p?.task?.[0]!="walk_to")return null;
  const destination=p.world.places?.[p.task[1]] || p.task[1],id=destination?.id || destination;
  return e.nameable?.[id]?.nickname && !e.personable?.[id] && !e.mappable?.[id] ? id : null;
}
export function chatUnavailable(state, actor, target, approaching=false) {
  const reason=chatUnreachable(state,target) || chatUnfriendly(state,actor,target);
  if(state.ecs.planner?.[target]?.task?.[0]=="sleep" && state.ecs.personable?.[target] && !state.ecs.personable[target].dead && state.ecs.spatial?.[target])return busyChatMessage(state,actor,target,"sleeping");
  if(reason)return reason;
  const p=state.ecs.planner[target],w=p.world;
  if(w.feeling.hungry || ["eat","eat_food"].includes(p.task?.[0]))return busyChatMessage(state,actor,target,["eat","eat_food"].includes(p.task?.[0])?"eating":"looking for a meal");
  if(w.feeling.tired)return busyChatMessage(state,actor,target,"getting ready to rest");
  if(w.capturedBy && w.capturedBy!=actor)return "They are talking with someone else. Try after that conversation, or chat with another neighbour.";
  const slots=patience(state,actor,target);
  if(slots.free<slots.minimum)return busyChatMessage(state,actor,target,"taking a break from chatting");
  const a=state.ecs.spatial[actor],b=state.ecs.spatial[target];
  const nearbyWalker=p.task?.[0]=="walk_to" && a && b && Math.hypot(a.x-b.x,a.y-b.y)<=SPEECH_REACH;
  if(p.task && !["wait_for","socialise","home_downtime","festival_wait",...(approaching||nearbyWalker?["walk_to"]:[])].includes(p.task[0])) {
    const place=chatDestination(state,target);
    if(place)return busyChatMessage(state,actor,target,"walking to "+state.ecs.nameable[place].nickname);
    return busyChatMessage(state,actor,target,describeActivity(p.task[0]));
  }
  return null;
}
export function chatRouteUnavailable(state,actor,target) {
  if(chatApproach(state,actor,target))return null;
  return state.ecs.interior?.[target] ? "The route to their door or the way outside is blocked. You cannot meet them here." :
    !navTile(state,state.ecs.spatial[target]) ? "They are beyond reachable ground. You cannot get close enough to talk here. Try another neighbour." :
      "The route is blocked. You cannot reach talking distance from here. Try another neighbour.";
}
function busyChatMessage(state,actor,target,activity) {
  const name=displayName(state,target),subject=name=="an unknown person"?"They are":name+" is";
  const readyAt=chatReadyAt(state,actor,target);
  return subject+" "+activity+"."+(readyAt==null?"":" Try again "+chatReadyLabel(state,target,readyAt)+".");
}
// An intention is separate from an order: needs can stop a walk without
// forgetting the person. Availability is always read from the current planner.
export function intendedVisit(state) {
  const visit=state.ui.visitIntention;
  if(!visit || visit.actorId!=state.ui.playerId)return null;
  const jobKey=visit.jobKey||"chat";
  const pending=state.ecs.manager?.[visit.actorId]?.jobs.find(j=>j.job.key==jobKey&&j.targetId==visit.personId);
  if(jobKey=="give_gift") {
    const order=pending||{targetId:visit.personId,...visit.metadata};
    const reason=giftUnavailable(state,visit.actorId,order);
    const busy=giftRecipientUnavailable(state,visit.actorId,visit.personId);
    return {...visit,jobKey,reason,ready:!reason,queued:!!pending,approaching:!!pending&&!pending.waiting,
      readyAt:reason?(busy?chatReadyAt(state,visit.actorId,visit.personId,{includePatience:false}):null):state.days};
  }
  const intentReason=chatIntentUnavailable(state,visit.actorId,visit.personId,visit.metadata?.chatIntent);
  const unavailable=chatUnavailable(state,visit.actorId,visit.personId),route=unavailable?null:chatRouteUnavailable(state,visit.actorId,visit.personId);
  const gone=!state.ecs.spatial?.[visit.personId];
  const reason=gone?unavailable:intentReason || unavailable || route;
  const approaching=!!pending&&!pending.failed;
  return {...visit,jobKey,reason,ready:!reason,queued:!!pending,approaching,readyAt:intentReason||route||chatUnfriendly(state,visit.actorId,visit.personId)?null:chatReadyAt(state,visit.actorId,visit.personId)};
}
export function chatResultMessage(state,target) {
  const visit=intendedVisit(state);
  if(visit?.personId==target)return visit.reason;
  const result=state.ui.talkResult;
  if(result?.personId!=target)return null;
  return result.giftAvailability ? giftRecipientUnavailable(state,state.ui.playerId,target) : result.availability ? chatUnavailable(state,state.ui.playerId,target) : result.message;
}
export function completeChatOrder(state, taskId) {
  const jobs=state.ecs.manager[state.ui.playerId].jobs;
  const index=jobs.findIndex(j=>j.id==taskId);
  if(index<0)return;
  interruptOrder(state);
  jobs[index].progress=1;
  jobs.splice(index,1);
}
function failChatApproach(state, job, reason) {
  const jobs=state.ecs.manager[state.ui.playerId].jobs;
  interruptOrder(state);
  job.failed=true;job.waiting=job.detail=reason;
  const index=jobs.indexOf(job);if(index>=0)jobs.splice(index,1);
  const unavailable=chatUnavailable(state,state.ui.playerId,job.targetId,true);
  state.ui.talkResult={personId:job.targetId,message:reason,availability:reason==unavailable,recovery:!unavailable && !chatIntentUnavailable(state,state.ui.playerId,job.targetId,job.chatIntent) ? "move_closer" : null};
}
export function expireChatApproach(state) {
  if(state.chat?.active)return;
  const actor=state.ui.playerId,jobs=state.ecs.manager?.[actor]?.jobs||[];
  const head=jobs.find(j=>!j.waiting || CHAT_APPROACH_JOBS.includes(j.job.key));
  const job=jobs.find(j=>CHAT_APPROACH_JOBS.includes(j.job.key)&&(j.assignedId==actor||j==head));
  if(!job)return;
  job.chatStartedAt ??= state.days;
  const reason=chatUnavailable(state,actor,job.targetId,true) || chatIntentUnavailable(state,actor,job.targetId,job.chatIntent) || chatRouteUnavailable(state,actor,job.targetId);
  if(reason)failChatApproach(state,job,reason);
}

// Called at a free planner boundary. Only the current player order can become ready.
export function readyPlayerTasks(state) {
  const id = state.ui.playerId;
  const planner = state.ecs.planner[id];
  const jobs = state.ecs.manager[id].jobs;
  // A friend can finish while the player eats or sleeps. Retire the fulfilled
  // order at this free boundary, rather than showing a vanished site forever.
  for (let i = jobs.length - 1; i >= 0; i--) {
    const job = jobs[i];
    // A meal takes time after its portion is eaten. An interruption must not
    // queue a second portion or leave a consumed single portion as a lost target.
    if (!job.assignedId && job.foodConsumed) {
      job.progress=1; jobs.splice(i,1); continue;
    }
    if (!job.assignedId && job.buildStage && !state.ecs.construction?.[job.targetId] && state.ecs.shelter?.[job.targetId]?.stage == job.buildStage) {
      job.progress = 1; job.detail = "Finished with a friend's help"; jobs.splice(i, 1);
    }
  }
  for (const job of jobs) {
    const wasWaiting = job.waiting;
    const reason = waitingReason(state, id, job) || (job.failed ? job.waiting : null);
    job.waiting = reason;
    if (reason) {
      const site = state.ecs.construction?.[job.targetId];
      job.detail = reason == "Waiting for logs" ? `${reason} · ${site.delivered} of ${STAGES[site.stage].logs}` : reason;
    } else if (wasWaiting) {
      job.detail = null;
    }
  }
  const ready = jobs.find(j => !j.waiting && !j.assignedId);
  const site = ready?.job.key == "build_shelter" && state.ecs.construction[ready.targetId];
  planner.world.shelter = site ? { needsLogs: site.delivered < STAGES[site.stage].logs, source: reachableShelterLog(state, id) } : null;
  return ready ? [ready] : [];
}

// Runtime failures need a useful instruction even when the target still exists.
// Keep these specific to the ordered activity; the planner retries after another
// task or an explicit new order, rather than leaving an unexplained failed order.
const retrySteps = {
  move_to_here: "Select nearby clear ground and choose Move here again.",
  forage: "Deliver or give away what you carry, then choose Forage again.",
  cut_tree_down: "Deliver or give away what you carry, then choose Cut down again.",
  build_shelter: "Select your shelter site and choose Build shelter again.",
  create_field: "Select unused grass near your home and choose Create field again.",
  create_stockpile: "Select unused grass and choose Create stockpile again.",
  plough_field: "Let the other worker finish, then choose Plough again.",
  sow_field: "Help with a harvest for seed grain, then choose Sow again.",
  harvest_field: "Let the household use its stored crop, then choose Harvest again.",
  tend_field: "Select your household field and choose Tend again.",
  tend_garden: "Select a sown household garden and choose Help at home again.",
  rest: "Select your camp bedroll or completed shelter and choose Rest again.",
  travel: "Select a reachable map edge and choose Travel again.",
  favour: "Read the request's supply hint; gather its goods or cancel the favour.",
  chat: "Let them finish eating or resting, then choose Chat again.",
  ask_about: "Let them finish eating or resting, then choose Chat and ask about them.",
  give_gift: "Choose an owned item you can reach, then offer the gift again.",
  play: "Choose another nearby child and try Play together again.",
  invite_home: "Finish a house with room, then invite a willing adult friend again."
};
function runtimeWaiting(state, id, job) {
  if(job.favourId && job.failureReason)return job.failureReason;
  const ecs=state.ecs,key=job.job.key,target=job.targetId;
  if (key == "give_gift") return giftUnavailable(state, id, job) || `The handoff to ${displayName(state, target)} is blocked. Move closer on clear ground and offer the carried gift again.`;
  const holder=ecs.holder?.[id];
  if(holder && holder.held.length>=holder.capacity && ["forage","cut_tree_down","build_shelter","give_gift","harvest_field","sow_field"].includes(key))
    return "Your hands are full. Deliver or give away carried goods, then choose this task again.";
  if(["plough_field","sow_field","harvest_field"].includes(key) && ecs.farmable?.[target]?.claimerId && ecs.farmable[target].claimerId!=id)
    return "Another worker is using this field. Let them finish, then choose this field task again.";
  const reason={
    forage:"The plant or carrying space changed", cut_tree_down:"The tree, carrying space or delivery route changed",
    build_shelter:"The site's materials or access changed", create_field:"This plot cannot be made into a field",
    create_stockpile:"This plot cannot hold a stockpile", plough_field:"No patch is available for ploughing",
    sow_field:"No patch or accessible seed grain is available", harvest_field:"No ripe patch fits in the household store",
    tend_field:"No sown patch needs tending now", tend_garden:"No household garden patch needs tending now",
    rest:"No reachable sleeping place is available",
    travel:"The edge route or travel requirements changed", favour:"The favour's goods or work are temporarily unavailable",
    chat:"They cannot stop to talk now", ask_about:"They cannot stop to answer now", give_gift:"The gift or recipient is unavailable",
    play:"Your playmate cannot play now", invite_home:"The invitation needs a willing adult friend and room at home",
    move_to_here:"The walking route is blocked"
  }[key] || "This order's target or access changed";
  return reason+". "+(retrySteps[key] || "Cancel the order and select a reachable target again.");
}
export function deferPlayerTask(state) {
  const id = state.ui.playerId;
  const job = state.ecs.manager[id].jobs.find(j => j.assignedId == id);
  if (!job) return;
  if(CHAT_APPROACH_JOBS.includes(job.job.key)) {
    failChatApproach(state,job,chatUnavailable(state,id,job.targetId,true) || "The way to them is blocked. You cannot reach them from here.");
    return;
  }
  const blocked = waitingReason(state, id, job);
  const reason = job.job.key == "give_gift" ? blocked || runtimeWaiting(state,id,job) : blocked ? blocked.replace(/\.$/, "")+". "+(retrySteps[job.job.key] || "Cancel this order and choose a reachable target again.") : runtimeWaiting(state,id,job);
  interruptOrder(state);
  job.waiting = job.detail = reason;
  job.failed = !job.favourId;
  if (job.job.key == "give_gift") state.ui.talkResult = { personId: job.targetId, message: reason, giftAvailability:true };
}

// Recheck at the edge for promises/orders added during the walk out. Keep the
// committed journey itself; borrowed cargo is released while still on-map.
export function cancelLocalTasksForTravel(state, keepTaskId) {
  for(const job of [...state.ecs.manager[state.ui.playerId].jobs])if(job.id!=keepTaskId)cancelTask(state,job.id);
  for(const request of Object.values(state.favours?.requests||{}))cancelFavour(state,request);
}
