import React from "react";
import PropTypes from "prop-types";
import { GameState } from "./contexts";
import { intendedVisit } from "game/manager";
import { chatReadyLabel } from "game/chat_availability";
import { nearbyChatTarget } from "game/guidance";
import { displayName } from "game/knowledge";

export function VisitIntention({personId}) {
  const s=React.useContext(GameState),visit=intendedVisit(s);
  if(!visit || s.chat?.active || (personId?visit.personId!=personId:s.ui.show.selected_person==visit.personId))return null;
  const who=displayName(s,visit.personId),alternative=visit.reason&&nearbyChatTarget(s,visit.actorId,visit.personId);
  return <aside className="talk-result" aria-label="Intended visit">
    <strong>Visit intended · {who}</strong>
    <p>{visit.reason || (visit.approaching?"You are on your way to visit.":visit.queued?"Your gift is queued and will continue when they can accept it.":visit.jobKey=="give_gift"?"Free to accept your gift now. Resume when you are ready.":"Free to talk now. Resume when you are ready.")}</p>
    {visit.reason&&<small>{visit.readyAt==null?"No reliable meeting time yet. Check again after their current needs or work.":`Earliest chance: ${chatReadyLabel(s,visit.personId,visit.readyAt)}. Needs and work may change.`}</small>}
    {!personId&&<button onClick={()=>s.ui.actions.select_entity(visit.personId,false)}>Show {who}</button>}
    {visit.ready&&!visit.queued&&<button onClick={()=>{
      s.ui.actions.select_entity(visit.personId,false);
      s.ui.actions.talk_to(visit.personId,visit.jobKey,visit.metadata);
    }}>Resume visit with {who}</button>}
    {alternative&&<button onClick={()=>{
      s.ui.actions.select_entity(alternative,false);
      s.ui.actions.talk_to(alternative,"chat",{keepVisitIntention:true});
    }}>Chat with {displayName(s,alternative)=="an unknown person"?"nearby neighbour":displayName(s,alternative)}</button>}
    <button onClick={()=>{delete s.ui.visitIntention;s.ui.actions.end_turn();}}>Forget visit</button>
  </aside>;
}
VisitIntention.propTypes={personId:PropTypes.string};
