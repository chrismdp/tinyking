import { buildingFootprint } from "game/tree_clearance";
import { Hex } from "game/hex";
import { fenceFootprints, fenceRoute } from "game/fences";
import { path, walkingRoute } from "game/pathfinding";

// Stable separate positions, within the unchanged 85-unit speech/contact reach.
export const CONVERSATION_RADIUS = 30;
export const SPEECH_REACH = 70;
export const SPEECH_SPACING = 45;
export function conversationPositions(state, a, b) {
  const ecs=state.ecs, centre=ecs.spatial[b];
  if(!centre)return null;
  const tileAt=p=>(state.space[Hex().fromPoint(p)] || []).find(id=>ecs.walkable[id]);
  const fences=fenceFootprints(state);
  for(const angle of [0,Math.PI/3,2*Math.PI/3,Math.PI/2]) {
    const dx=Math.cos(angle)*CONVERSATION_RADIUS,dy=Math.sin(angle)*CONVERSATION_RADIUS;
    const points=[{x:centre.x-dx,y:centre.y-dy},{x:centre.x+dx,y:centre.y+dy}];
    if([a,b].every((id,i)=>{
      const from=tileAt(ecs.spatial[id]),to=tileAt(points[i]);
      return from && to && path(state,from,to) && fenceRoute(state,ecs.spatial[id],points[i],fences);
    }))return {[a]:points[0],[b]:points[1]};
  }
  return null;
}

export function speechPosition(state, actor, target) {
  const a = state.ecs.spatial[actor], b = state.ecs.spatial[target];
  if (!a || !b) return null;
  const base = Math.atan2(a.y-b.y,a.x-b.x);
  for (const turn of [0, Math.PI/3, -Math.PI/3, Math.PI]) {
    const point = { x:b.x + Math.cos(base+turn)*SPEECH_SPACING, y:b.y + Math.sin(base+turn)*SPEECH_SPACING };
    const nav = (state.space[Hex().fromPoint(point)] || []).find(id=>state.ecs.walkable[id]);
    if (nav && fenceRoute(state,a,point)) return point;
  }
  return null;
}

// A visit needs a reachable position within speech range, not merely a
// walkable tile under the person. Indoor visits check both sides of the door.
export function chatApproach(state, actor, target) {
  const e=state.ecs,a=e.spatial[actor],b=e.spatial[target];
  if(!a || !b)return null;
  const home=e.interior?.[target]?.buildingId;
  if(home && home!=e.interior?.[actor]?.buildingId) {
    const point=doorstep(state,home),outside=doorstep(state,home,10);
    const route=point && outside && walkingRoute(state,a,point);
    return route && walkingRoute(state,b,outside) ? {...route,home,outside} : null;
  }
  if(Math.hypot(a.x-b.x,a.y-b.y)<=SPEECH_REACH)return walkingRoute(state,a,a);
  const base=Math.atan2(a.y-b.y,a.x-b.x);
  for(const radius of [SPEECH_SPACING,SPEECH_REACH-10])for(const turn of [0,Math.PI/6,-Math.PI/6,Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2,2*Math.PI/3,-2*Math.PI/3,5*Math.PI/6,-5*Math.PI/6,Math.PI]) {
    const point={x:b.x+Math.cos(base+turn)*radius,y:b.y+Math.sin(base+turn)*radius};
    const route=walkingRoute(state,a,point);
    if(route)return route;
  }
  return null;
}

// Door geometry shares the rendered building's footprint and entrance rotation.
export function doorstep(state, home, offset=50) {
  const f=buildingFootprint(state,home);if(!f)return null;
  const angle=Number.isFinite(f.angle)?f.angle:0,d=f.halfDepth+offset;
  const point={x:f.x+Math.sin(angle)*d,y:f.y+Math.cos(angle)*d};
  return (state.space[Hex().fromPoint(point)]||[]).some(id=>state.ecs.walkable[id])?point:null;
}
