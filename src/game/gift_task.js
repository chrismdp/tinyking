import { chatReadyAt, chatReadyLabel } from "game/chat_availability";
import { giftChoices } from "game/gift_choices";
import { displayName } from "game/knowledge";
import { fenceHandoffClear } from "game/fences";
import { squaredDistance } from "game/math";

const FREE_TASKS = ["wait_for", "socialise", "home_downtime", "festival_wait", "walk_to"];

// Gifts need a short handoff, not chat patience or a favourable disposition.
// Hunger alone is welcome; an actual meal or sleep must finish first.
export function giftRecipientUnavailable(state, actor, target) {
  const e = state.ecs, p = e.planner?.[target], person = e.personable?.[target];
  const name = displayName(state, target), unknown = name == "an unknown person", subject = unknown ? "They" : name;
  const be = unknown ? "are" : "is";
  if (person?.dead) return `${subject} ${unknown ? "have" : "has"} died. You cannot give them a gift.`;
  if (!person || !p || !e.spatial?.[target]) return `${subject} ${be} away from this map. You cannot deliver a gift here.`;
  if (actor == target) return "Choose another person to receive your gift.";
  const key = p.task?.[0], w = p.world;
  let activity, after;
  if (key == "sleep") { activity = "sleeping"; after = "after they wake"; }
  else if (["eat", "eat_food"].includes(key)) { activity = "eating"; after = "after their meal"; }
  else if (w.capturedBy && w.capturedBy != actor) { activity = "talking with someone else"; after = "after that conversation"; }
  else if (w.capturedBy != actor && key && !FREE_TASKS.includes(key)) {
    activity = { chop_tree: "chopping wood", forage: "gathering food", trade_work: "working", work_shelter: "building", perform_subtask_in_slot: "working in the field", tend_garden: "tending the garden" }[key] || "busy with work";
    after = "after they finish";
  }
  if (!activity) return null;
  const ready = chatReadyAt(state, actor, target);
  return `${subject} ${be} ${activity}. Offer the gift ${ready == null ? after : chatReadyLabel(state, target, ready)}.`;
}

export function giftSourceLabel(state, gift) {
  return giftChoices(state, state.ui.playerId).find(c => c.gift.sourceId == gift?.sourceId && c.gift.type == gift?.type)?.source || "Selected gift";
}

export function giftHandoffReady(state, actor, target) {
  const e = state.ecs, a = e.spatial?.[actor], b = e.spatial?.[target];
  return !!(a && b && e.interior?.[actor]?.buildingId == e.interior?.[target]?.buildingId &&
    squaredDistance(a, b) <= 100 && fenceHandoffClear(state, a, b));
}

// Read the real cargo and positions, including a gift already held when ordered.
export function giftPhase(state, order) {
  if (order?.job.key != "give_gift") return null;
  const e = state.ecs, actor = state.ui.playerId, item = order.giftItem || order.gift?.sourceId;
  if (e.haulable?.[item]?.heldBy != actor) return "fetching";
  const call = e.planner[actor].world.doorCall;
  return giftHandoffReady(state, actor, order.targetId) || call?.targetId == order.targetId && call.knocked ? "handoff" : "carrying";
}

export function giftPhaseLabel(state, order) {
  const phase = giftPhase(state, order), recipient = displayName(state, order.targetId);
  return phase == "fetching" ? "Fetching gift" : phase == "handoff" ? "Handing over to " + recipient : "Carrying gift to " + recipient;
}
