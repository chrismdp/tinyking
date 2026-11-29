import { displayName } from "game/knowledge";

// A public gathering can contain dozens of attendees. Its opening names the
// event; the original event ID still carries its facts and disclosure rules.
export function publicEventOpening(event) {
  if(event?.type!="festival" || event.people.length<=3)return null;
  return event.title?`There was a gathering for the ${event.title}.`:"There was a gathering at the fair.";
}

export function tellChoices(s,c,lines) {
  const personal=line=>line.b.event.people.includes(c.actorId)&&line.b.event.day>=s.days-7;
  const ordered=[...lines].sort((a,b)=>Number(personal(b))-Number(personal(a))||b.b.event.day-a.b.event.day||a.useKey.localeCompare(b.useKey));
  const result=[],groups=new Map();
  for(const line of ordered) {
    const e=line.b.event;
    // Group only indistinguishable anonymous loads from the same place and
    // season. Named people, quantities and promised messages stay distinct.
    const anonymous=e.people.every(id=>id!=c.actorId&&displayName(s,id)=="an unknown person");
    const key=e.type=="harvest"&&anonymous&&!line.promiseId?JSON.stringify([e.villageId,e.season,e.quantity,e.amount]):null;
    if(key&&groups.has(key)) {groups.get(key).reportCount++;continue;}
    const entry={...line,reportCount:1};
    result.push(entry);
    if(key)groups.set(key,entry);
  }
  return result;
}
