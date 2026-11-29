// Recovery is integrated before each relationship drift interval, including
// offscreen seasons. Fractional credit is measured in cells, not clock hours.
export const MIN_CHAT_SLOTS=3;
export function slotRate(s, actor, npc) {
  const b=s.ecs.relationships?.[npc]?.known[actor], g=b?.goodwill || 0;
  switch(b?.ring) {
  case "intimate": return g>=90 ? [12,.5] : g>=75 ? [11,.75] : [10,1];
  case "personal": return g>=45 ? [9,1.5] : [8,2];
  case "social": return g>=20 ? [8,3] : [7,4];
  default: return g>=5 ? [6,5] : [6,6];
  }
}
export function chatRecord(s,actor,npc) {
  s.chat ||= {version:1,pairs:{}};
  return s.chat.pairs[actor+":"+npc] ||= {actorId:actor,npcId:npc,resting:0,credit:0,encounters:0,used:{},last:{}};
}
export function patience(s,actor,npc) {
  const [usualMax,hours]=slotRate(s,actor,npc), r=s.chat?.pairs?.[actor+":"+npc];
  const active=s.chat?.active,c=active?.actorId==actor&&active.npcId==npc?active:null;
  const tiredness=s.ecs.personable?.[npc]?.tiredness || 0;
  // Once opened, the actual locked cells are the only fatigue cost, including
  // after a save or a change in the relationship's row size.
  const fillers=c?c.row.filter(i=>i.kind=="tired").length:
    tiredness>.7?usualMax-2:tiredness>.45?usualMax-Math.max(2,Math.floor(usualMax/2)):0;
  const max=Math.max(usualMax,fillers+2);
  const minimum=Math.min(MIN_CHAT_SLOTS,max-fillers),reserve=Math.max(c?.required?2:0,c?.openingReserve||0);
  const resting=Math.min(Math.max(0,max-fillers-reserve),r?.resting || 0),free=max-resting-fillers;
  return {max,minimum,hours,resting,free,fillers,readyIn:Math.max(0,minimum-free-(r?.credit||0))*hours};
}
export function recoverSlots(s,hours) {
  if(hours<=0 || s.chat?.active)return;
  for(const r of Object.values(s.chat?.pairs || {})) {
    const [max,rate]=slotRate(s,r.actorId,r.npcId);
    r.resting=Math.min(max,r.resting);
    if(!r.resting){r.credit=0;continue;}
    r.credit+=hours/rate;
    const n=Math.min(r.resting,Math.floor(r.credit+1e-9));
    r.resting-=n;r.credit=r.resting ? Math.max(0,r.credit-n) : 0;
  }
}
