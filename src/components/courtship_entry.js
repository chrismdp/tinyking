import React from "react";
import PropTypes from "prop-types";
import { GameState } from "./contexts";
import { courtshipReadiness, courtshipGuidance, playerCourtships } from "game/courtship_readiness";
import { displayName } from "game/knowledge";

export function CourtshipEntry({personId}) {
  const s=React.useContext(GameState),entry=courtshipReadiness(s,s.ui.playerId,personId);
  if(!entry)return null;
  const who=displayName(s,personId),guidance=courtshipGuidance(s,entry);
  const yours={public:`You are still getting to know ${who}.`,social:`You enjoy ${who}'s company, but do not yet feel close.`,personal:`You feel close to ${who}.`,intimate:`You feel very close to ${who}.`};
  const theirs={public:`${who} is still getting to know you.`,social:`${who} enjoys your company, but does not yet feel close.`,personal:`${who} feels close to you.`,intimate:`${who} feels very close to you.`};
  return <article className={"courtship-entry "+entry.status} aria-label={"Courtship with "+who}>
    <h4>{entry.status=="closed"?"Courtship ended":entry.status=="married"?"Married":"Courting"} · {who}</h4>
    <p>{entry.daysDone} of {entry.daysNeeded} courting days completed.</p>
    <p>{entry.elapsedEnough?"Enough time has passed since you began courting.":`${Math.floor(entry.elapsed)} of ${entry.elapsedNeeded} days have passed since you began courting.`}</p>
    <p>{theirs[entry.prospectRing]} {yours[entry.playerRing]}</p>
    <p>{guidance.missing}</p>
    {guidance.action && <p className="courtship-next">Next: {guidance.action}. {entry.today?"Today already counts; further personal answers add no courting progress today.":"A new personal answer can count in place of today's courting exchange."}</p>}
    {entry.status=="open" && <button onClick={()=>s.ui.actions.talk_to(personId,"chat",{chatFocus:"family"})}>Chat with {who}</button>}
  </article>;
}
CourtshipEntry.propTypes={personId:PropTypes.string.isRequired};

export function CourtshipJournal() {
  const s=React.useContext(GameState),entries=playerCourtships(s);
  if(!entries.length)return null;
  return <section aria-label="Your courtships">{entries.map(entry=><CourtshipEntry key={entry.personId} personId={entry.personId}/>)}</section>;
}
