import { displayName } from "game/knowledge";

export function journalMilestones(s,actor=s.ui.playerId) {
  return Object.values(s.knowledge?.[actor]?.journalMilestones||{});
}
export function milestoneText(s,m) {
  return m.kind=="trust" ? displayName(s,m.personId)+" trusts you now." : "Your "+m.stage+" is finished. You have a bed of your own.";
}
export function recordMilestone(s,actor,key,details) {
  s.knowledge ||= {};
  const k=s.knowledge[actor] ||= {people:{},feelings:{}};
  const records=k.journalMilestones ||= {};
  if(records[key])return;
  const m=records[key]={id:key,day:s.days,...details};
  if(actor==s.ui.playerId)(s.ui.milestoneNotices ||= []).push({...m,text:milestoneText(s,m)});
}
// A life-day runs dawn to dawn, so work after midnight belongs to the same
// morning account as the evening before it. At dawn itself it belongs tomorrow.
export function milestoneMorningSummary(s,dawn=s.days) {
  return journalMilestones(s).filter(m=>m.day>=dawn-1-1e-9 && m.day<dawn-1e-9).map(m=>milestoneText(s,m));
}
export function morningMessage(s) {
  const dawn=Math.floor(s.days-6/24+1e-9)+6/24;
  return ["Morning. The village stirs in the first light.",s.ui.restSummary,...milestoneMorningSummary(s,dawn)].filter(Boolean).join(" ");
}
