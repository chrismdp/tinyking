/* global it, expect */
import LINES from "data/conversation_lines.json";
import { peopleWorld } from "./support/people";
import { openChat, speakLine, reply, lineCandidates, iconKey } from "game/chat";

function setup(traits=[]) {
  const w=peopleWorld(),{state:s,player:p,person:n}=w;
  s.ecs.spatial[p]={...s.ecs.spatial[n]};
  s.ecs.personality[n]={traits,likes:[],dislikes:[]};
  s.world={home:{x:0,y:0},hexes:[]};s.weather={"0,0":{type:"clear"}};
  openChat(s,p,n);s.chat.active.row=[];delete s.chat.active.expectation;
  return w;
}

// The emitted player row is the fixture boundary, as in chat_answers. Bindings
// for facts and consequential actions have their own integration tests.
function exchange(s,row,icons=[],b={}) {
  const c=s.chat.active;c.lastPops=[];
  const line={...row,key:row.id,useKey:row.id,icons,b,disclosure:{},resolve:null,level:null,
    effects:row.effects.filter(e=>e.op=="set_reply_purpose")};
  expect(speakLine(s,line)).toBe(true);
  reply(s,c.reply);
  return c.transcript.filter(l=>l.speaker=="npc"&&l.family!="leave_taking").at(-1);
}
const player=(family,situation)=>LINES.find(l=>l.speaker=="player"&&l.family==family&&l.situation==situation);

it("acknowledges the arrival story instead of changing to visits, work or weather",()=>{
  const {state:s,player:p,person:n}=setup();s.backstories={[p]:{motherId:n,relatives:[]}};
  const answer=exchange(s,player("direct_answer","arrival_origin"),[{kind:"topic",key:"family"}]);
  expect(answer.family).toBe("arrival_reply");
});

it.each(["no_kin","spouse","child","parent"])("answers a player's %s family statement",situation=>{
  const {state:s}=setup();
  expect(exchange(s,player("player_family",situation),[{kind:"topic",key:"family"}]).family).toBe("player_family_reply");
});

it.each(["clear","spring","season_early","named"])("answers the spoken %s subject even with unrelated row matches",situation=>{
  const {state:s}=setup(["brave"]),c=s.chat.active;
  c.row=[{kind:"topic",key:"harvest"},{kind:"topic",key:"food"}];
  const answer=exchange(s,player("season_talk",situation),[{kind:"topic",key:"season"}]);
  expect(answer.family).toBe("season_talk");
  expect(answer.situation).toBe(({named:"clear",season_early:"early"})[situation]||situation);
});

it.each(["camp","lean_to","hut","house","building","felling","clearing","own_field_sown","own_field_ripe","favour_in_hand"])("answers the player's actual %s work",situation=>{
  const {state:s}=setup();
  const answer=exchange(s,player("player_work",situation),[{kind:"topic",key:"work"}]);
  if(["clearing","favour_in_hand"].includes(situation))expect(answer.family).toBe("answer_acknowledged");
  else expect(answer).toMatchObject({family:"player_work_reply",situation});
});

const routes={
  introduction:["introduction_reply","name_answer"],work_question:["work_talk","field_talk"],
  player_work:["player_work_reply"],season_talk:["season_talk"],village_question:["village_talk","elder_answer","commons_answer"],
  lands_question:["lands_villages","lands_roads","lands_beyond","lands_country","lands_place"],
  family_question:["family_answer","household_answer","residence_answer","relative_news","death_reply"],
  player_family:["player_family_reply"],gossip_question:["event_news","relationship_answer"],visit_question:["visit_news"],
  help_offer:["favour_ask"],favour_accept:["favour_accepted","favour_unavailable"],favour_decline:["favour_declined"],
  favour_progress:["favour_progress"],need_question:["need_news","favour_ask"],leave_taking:["leave_taking"],
  referral_reply:["open"],maternal_search:["maternal_whereabouts"],maternal_introduction:["maternal_recognition"],
  customs_answer:["customs_acknowledged"],customs_question:["village_oath","village_leave"],
  direct_answer:["answer_acknowledged","guarded_acknowledged","arrival_reply"],confidence_question:["confidence_reply"],
  flirt:["flirt_reply"],gossip_tell:["gossip_reaction","death_reaction"],mood_reply:["answer_acknowledged"],
  mood_talk:["mood_answer"],own_question:["own_news"],make_peace:["meeting_reply"],introduce:["meeting_reply"],
  promise_followup:["promise_step"],proposal:["proposal_reply"]
};

it.each(Object.keys(routes))("routes every authored %s line to a fitting answer or neutral acknowledgement",family=>{
  const rows=LINES.filter(l=>l.speaker=="player"&&l.family==family);
  expect(rows.length).toBeGreaterThan(0);
  for(const row of rows) {
    const purpose=row.effects.find(e=>e.op=="set_reply_purpose")?.purpose;
    if(purpose)expect(routes[family]).toContain(purpose);
    if(row.resolve)for(const purpose of [row.resolve.success_reply,row.resolve.failure_reply])expect(routes[family]).toContain(purpose);
    // Test the answer selector at its emitted-line boundary. Consequential
    // action effects are covered by the customs, courtship and favour tests.
    const {state:s,person:n}=setup(["timid","greedy","gloomy"]);
    const icons=row.icons.filter(i=>i.kind!="event").map(i=>i.kind=="person"?{kind:"person",personId:n}:i);
    const answer=exchange(s,row,icons);
    const initiative=purpose=="open"||family=="direct_answer"&&purpose=="answer_acknowledged";
    expect([...routes[family],"answer_acknowledged",...(initiative?["own_news","visit_news","event_news","work_talk","season_talk"]:[])]).toContain(answer.family);
    if(s.chat.active.lastPops.some(p=>p.amount<0)) {
      expect(answer.tone).toBe("negative");
      expect(answer.text).not.toMatch(/lovely day|pleased to meet|a bit of company cheers|ha! they can have mine/i);
    }
  }
});

it("audits every player-line family in the catalogue",()=>{
  expect([...new Set(LINES.filter(l=>l.speaker=="player").map(l=>l.family))].sort()).toEqual(Object.keys(routes).sort());
});

it.each(["player_match","reply_match","mixed_matches"])("keeps negative weather reactions and reply words together: %s",where=>{
  const {state:s,person:n}=setup(["timid","cheerful"]),c=s.chat.active;
  // This is an unsolicited weather topic; invited topics have their own tests.
  c.transcript[0].icons=[];
  const icons=[{kind:"topic",key:"season"}];
  if(where=="player_match")c.row=[...icons];
  if(where=="mixed_matches") {
    // A positive portrait pop must not hide the disliked season pop.
    s.ecs.personality[n].traits.push("proud");
    icons.push({kind:"person",personId:n});c.row=[...icons];
  }
  const answer=exchange(s,player("season_talk","named"),icons);
  expect(c.lastPops.some(p=>p.amount<0)).toBe(true);
  expect(answer.displeasure).toContain("topic:season");
  expect(answer.tone).toBe("negative");
  expect(answer.text).not.toMatch(/lovely|fine day|can't complain|cheers|well done|pleased/i);
  expect(c.transcript.filter(l=>l.family=="taste_reaction")).toEqual([]);
});

it.each(["grumbling","cheerful","joking"])("answers %s with the same mood and an honest tone",situation=>{
  for(const traits of [["cheerful"],["gloomy","hard-working"]]) {
    const {state:s}=setup(traits),c=s.chat.active;
    const answer=exchange(s,player("mood_talk",situation),[{kind:"mood",key:situation}]);
    expect(answer.family).toBe("mood_answer");expect(answer.situation).toBe(situation);
    if(c.lastPops.some(p=>p.amount<0))expect(answer.tone).toBe("negative");
  }
});

it("does not carry a previous reply purpose or displeasure into the next exchange",()=>{
  const {state:s}=setup(["timid"]);
  exchange(s,player("season_talk","named"),[{kind:"topic",key:"season"}]);
  const answer=exchange(s,{id:"unknown",family:"unhandled",situation:"statement",speaker:"player",text:"I see.",effects:[],tags:{}},[]);
  expect(answer).toMatchObject({family:"answer_acknowledged",tone:"neutral",icons:[]});
  expect(answer.displeasure).toBeUndefined();
});

it("uses an icon-free neutral answer when the fitting authored wording is spent",()=>{
  const {state:s}=setup(),c=s.chat.active;
  c.usedIds.push(...LINES.filter(l=>l.family=="season_talk"&&l.speaker=="npc").map(l=>l.id));
  c.row=[{kind:"topic",key:"village"}];
  const answer=exchange(s,player("season_talk","named"),[{kind:"topic",key:"season"}]);
  expect(answer).toMatchObject({family:"answer_acknowledged",tone:"neutral",icons:[],pops:[]});
  expect(c.row.map(iconKey)).toContain("topic:village");
});

it("does not answer a harvest offer with an unrelated food request",()=>{
  const {state:s,player:p,person:n}=setup(),c=s.chat.active;
  const home=s.ecs.household[n].houseId;
  s.ecs.household[home]={storeId:home};s.ecs.container={[home]:{capacity:100,amounts:{}}};
  s.ecs.relationships[n].known[p]={ring:"personal",goodwill:36};
  (s.knowledge[p].people[n] ||= {traits:[]}).conversation={day:s.days};
  s.favours={requests:{food:{id:"food",kind:"food",status:"offered",giverId:n,householdId:home,targetId:home,quantity:2}}};
  c.phase="reply";
  expect(lineCandidates(s,c,"favour_ask","npc").some(l=>l.b.request?.id=="food")).toBe(true);
  c.phase="player_turn";
  const answer=exchange(s,player("help_offer","noticed_harvest"),[{kind:"topic",key:"help"},{kind:"topic",key:"harvest"}]);
  expect(answer.requestIds||[]).not.toContain("food");
  expect(["fallback_noticed_harvest","fallback_answer"]).toContain(answer.situation);
  expect(c.pendingOfferId).toBeUndefined();
});

it("does not answer a spouse question with no children",()=>{
  const {state:s,player:p,person:n}=setup();
  s.ecs.relationships[n].known[p]={ring:"personal",goodwill:36};
  s.ecs.kinship[n]={parents:[],children:[],spouse:null};
  const answer=exchange(s,player("family_question","spouse"),[{kind:"topic",key:"family"}]);
  expect(answer.situation).toBe("fallback_spouse");
});

it("keeps the question's bound relative, subject and icons after a player speaks",()=>{
  const {state:s,parent}=setup(),c=s.chat.active;
  const icons=[{kind:"topic",key:"family"},{kind:"person",personId:parent}];
  exchange(s,player("family_question","known_relative"),icons,{relative:{id:parent}});
  expect(c.question).toMatchObject({family:"family_question",situation:"known_relative",relativeId:parent,icons});
  c.phase="reply";
  expect(lineCandidates(s,c,"relative_news","npc").every(l=>!l.b.relative||l.b.relative.id==parent)).toBe(true);
});
