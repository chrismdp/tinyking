// A disclosed village permits a local door or workplace lead, never tracking an
// undisclosed person or importing the residents of another map.
export function familyLocation(s,personId,villageId=s.ecs.village?.[personId]?.villageId) {
  const e=s.ecs;
  if(!villageId || e.village?.[personId]?.villageId!=villageId || e.personable?.[personId]?.dead)return null;
  const home=e.household?.[personId]?.houseId;
  const work=e.profession?.[personId]?.workplaceId;
  const green=s.villages?.[villageId]?.sharedPlaces?.find(id=>e.meetingPlace?.[id]?.kind=="green");
  const placeId=[home,work,green].find(id=>id&&e.spatial?.[id]);
  if(!placeId)return null;
  const kind=placeId==home?"home":placeId==work?"workplace":"meeting";
  const placeName=e.nameable?.[placeId]?.nickname || (kind=="home"?"family door":kind=="workplace"?"workshop":"village green");
  return {placeId,kind,placeName,point:e.spatial[placeId],villageId};
}
export function familyLeads(s,actor=s.ui.playerId) {
  const k=s.knowledge?.[actor],met=k?.maternalFamily?.met||[];
  return (s.backstories?.[actor]?.relatives||[]).flatMap(r=>{
    const heard=k?.familyWhereabouts?.[r.id];
    if(!heard || met.includes(r.id))return [];
    const place=familyLocation(s,r.id,heard.villageId);
    return place?[{...place,personId:r.id,name:r.name,term:r.term,day:heard.day}]:[];
  });
}
