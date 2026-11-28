import React from "react";
import PropTypes from "prop-types";
import { GameState } from "./contexts";
import { arrivalVillage } from "game/guidance";
import { upcomingFestival, festivalPlace } from "game/seasons";
import { full } from "game/time";
import { journalMilestones, milestoneText } from "game/journal_milestones";
import { displayName } from "game/knowledge";

export function showJournalPlace(s,placeId,point=s.ecs.spatial[placeId]) {
  s.ui.show.journal=false;
  if(placeId)s.ui.actions.select_entity(placeId,false);
  if(point)s.renderer?.focusOn(point,650);
  s.ui.actions.end_turn();
}
export function FamilyLeads({leads}) {
  const s=React.useContext(GameState);
  if(!leads?.length)return null;
  return <section className="journal-leads"><h3>Family directions</h3>{leads.map(l=><p key={l.personId}>Your {l.term} {l.name} · {l.placeName}<br/><button onClick={()=>showJournalPlace(s,l.placeId,l.point)}>Show {l.name}’s {l.kind=="home"?"door":l.placeName}</button></p>)}</section>;
}
FamilyLeads.propTypes={leads:PropTypes.array};
export function ComingFair() {
  const s=React.useContext(GameState),f=upcomingFestival(s);
  const village=s.villages?.[arrivalVillage(s)],place=village&&festivalPlace(s,village);
  if(!place)return null;
  const green=s.ecs.nameable?.[place.id]?.nickname || village.name+" green";
  return <section className="journal-fair"><h3>{f.title}</h3><p>{full(f.day)} · until 11pm</p><p>Meet the neighbours at {green}.</p><button onClick={()=>showJournalPlace(s,place.id,place)}>Show {green}</button></section>;
}
export function EarnedMilestones() {
  const s=React.useContext(GameState),records=journalMilestones(s),a=s.ui.playerId;
  if(!records.length)return null;
  // Keep one useful next step beside the latest result, with all results named.
  const latest=records.at(-1),person=latest.personId;
  return <section className="journal-milestones"><h3>Making a life here</h3>{records.map(m=><p key={m.id}>✓ {milestoneText(s,m)}</p>)}
    {latest.kind=="shelter"?<button onClick={()=>{s.ui.show.journal=false;s.ui.actions.choose_job(a,{key:"rest"},a);}}>Rest in your {latest.stage}</button>:s.ecs.spatial[person]&&<button onClick={()=>showJournalPlace(s,person)}>Visit {displayName(s,person)}</button>}
  </section>;
}
export function MilestoneNotice() {
  const s=React.useContext(GameState),m=s.ui.milestoneNotices?.[0];
  if(!m)return null;
  return <aside className="morning-line milestone-notice" role="status"><span>{m.text}</span><button aria-label="Dismiss milestone message" onClick={()=>{s.ui.milestoneNotices.shift();s.ui.actions.end_turn();}}>×</button></aside>;
}
