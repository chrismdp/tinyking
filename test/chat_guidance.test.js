/* global it, expect, require */
import { peopleWorld } from "./support/people";
import { openingGuidance, soonestChatNeighbour, nearbyChatTarget } from "game/guidance";
it("keeps one concrete conversation hint after the first contact and after opening progress is dismissed",()=>{
  const {state:s,player,person,tiles}=peopleWorld();s.intro={active:false};s.ui.show={};
  s.ecs.playable[player].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  expect(openingGuidance(s)).toMatchObject({key:"chat",targetId:expect.any(String)});
  s.knowledge={[player]:{people:{[person]:{conversation:{day:s.days}}},feelings:{}}};s.guidance={[player]:{opening:{dismissed:true,seen:[]}}};
  expect(openingGuidance(s)).toMatchObject({key:"chat", targetId:expect.any(String)});
});
it("names the real meal that delays a queued conversation",()=>{
  const {state:s,player,person}=peopleWorld();s.intro={active:false};s.ui.show={};
  s.ecs.manager[player].jobs=[{job:{key:"chat"},targetId:person}];
  s.ecs.planner[person].world.feeling.hungry=true;
  expect(openingGuidance(s).key).toBe("waiting_meal");
});

it("gives chat guidance while the world is paused for chat",()=>{
  const {state:s,player:p}=peopleWorld();s.intro={active:false};s.game_speed="paused";
  s.ecs.manager[p].jobs=[{job:{key:"chat"}}];s.chat={active:{npcId:"someone"}};
  expect(openingGuidance(s).key).toBe("chat_open");
});

it("offers another available neighbour when the nearest person is unfriendly",()=>{
  const {state:s,player:p,person:n,tiles}=peopleWorld();s.intro={active:false};s.ui.show={};
  s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  s.ecs.spatial[n]={...s.ecs.spatial[p],x:s.ecs.spatial[p].x+40};
  s.ecs.relationships[n].known[p]={ring:"public",goodwill:-3,base:0};
  const hint=openingGuidance(s);
  expect(hint.targetId).toBeDefined();expect(hint.targetId).not.toBe(n);
  expect(require("game/manager").chatUnavailable(s,p,hint.targetId)).toBeNull();
});

it("offers a free neighbour instead of chasing the nearest walker",()=>{
  const {state:s,player:p,person:n,tiles}=peopleWorld();s.intro={active:false};s.ui.show={};
  s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  s.ecs.spatial[n]={...s.ecs.spatial[p],x:s.ecs.spatial[p].x+40};
  s.ecs.planner[n].task=["walk_to",tiles[5]];
  expect(openingGuidance(s).targetId).toBeDefined();
  expect(openingGuidance(s).targetId).not.toBe(n);
});

it.each(["blocked", "slow"])("does not offer a nearby chat without a short reachable route: %s", reason=>{
  const {state:s,player:p,tiles}=peopleWorld();s.intro={active:false};s.ui.show={};
  s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  for(const t of tiles)if(reason=="blocked")s.ecs.walkable[t].neighbours={};else s.ecs.walkable[t].speed=.1;
  expect(openingGuidance(s).targetId).toBeUndefined();
});

it("does not describe a personal promise or set-aside delivery as running work",()=>{
  const {state:s,player:p,person:n,tiles}=peopleWorld();s.intro={active:false};s.ui.show={};s.days=1.4;
  s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  s.knowledge={[p]:{people:{},favours:["ask"]}};
  s.favours={requests:{ask:{id:"ask",actorId:p,giverId:n,targetId:n,kind:"word",status:"accepted"}}};
  expect(openingGuidance(s).key).not.toBe("working");
  s.favours.requests.ask.kind="food";expect(openingGuidance(s).key).not.toBe("working");
  s.ecs.manager[p].jobs=[{job:{key:"favour"},favourId:"ask"}];expect(openingGuidance(s).key).toBe("working");
  s.favours.requests.ask.status="expired";expect(openingGuidance(s).key).not.toBe("working");
});
it("updates a failed approach message when the neighbour is available again",()=>{
  const {state:s,player:p,person:n}=peopleWorld();
  const {enqueueTask,chatResultMessage}=require("game/manager");
  s.ecs.planner[n].task=["sleep"];enqueueTask(s,{key:"chat"},n);
  expect(chatResultMessage(s,n)).toBeTruthy();
  s.ecs.planner[n].task=null;s.ecs.planner[n].world.feeling={};
  expect(chatResultMessage(s,n)).toBeNull();
});

it.each(["paused", "normal"])("guides the current walk without offering speed controls at %s speed", speed => {
  const {state:s, player:p, tiles} = peopleWorld();
  s.intro = { active: false };
  s.ui.show = {};
  s.game_speed = speed;
  s.ecs.manager[p].jobs = [{ job: { key: "move_to_here" }, targetId: tiles[1] }];
  expect(openingGuidance(s)).toEqual({ actorId: p, key: "moving", text: "Let your character finish walking to the selected ground." });
});

it("chooses the soonest reachable busy neighbour, including recovering patience", () => {
  const {state:s,player:p,person:n,parent:other,sibling,tiles}=peopleWorld();
  s.intro={active:false};s.ui.show={};s.days=10/24;
  s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  for(const id of [n,other,sibling])s.ecs.spatial[id]={...s.ecs.spatial[p],x:s.ecs.spatial[p].x+40};
  s.ecs.planner[n].task=["chop_tree",tiles[0]];s.ecs.planner[n].world.workRemaining=2/24;
  s.ecs.planner[sibling].task=["carry_home"]; // Unknown duration cannot win.
  s.chat={pairs:{[p+":"+other]:{resting:4,credit:.9}}}; // 0.6 hours to recover.
  expect(soonestChatNeighbour(s,p,[n,other,sibling])).toMatchObject({personId:other,readyAt:expect.closeTo(10.6/24)});
  expect(openingGuidance(s)).toMatchObject({key:"neighbours_busy",personId:other});
  s.ecs.relationships[other].known[p]={ring:"public",goodwill:-3,base:0};
  expect(soonestChatNeighbour(s,p,[n,other,sibling]).personId).toBe(n);
});

it("keeps the short reachable-walk filter for a future chat hint", () => {
  const {state:s,player:p,person:n,tiles}=peopleWorld();
  s.ecs.planner[n].task=["eat","grain"];s.ecs.planner[n].world.mealRemaining=.5/24;
  for(const tile of tiles)s.ecs.walkable[tile].speed=.1;
  expect(soonestChatNeighbour(s,p,[n])).toBeNull();
});


it("offers an available alternative to the intended person, keeping the guidance preference for new neighbours",()=>{
  const {state:s,player:p,person:n,parent,sibling,tiles}=peopleWorld();
  s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  s.knowledge={[p]:{people:{[parent]:{conversation:{day:s.days}}}}};
  expect(nearbyChatTarget(s,p,n)).toBe(sibling);
  s.ecs.planner[sibling].world.feeling.hungry=true;
  expect(nearbyChatTarget(s,p,n)).toBe(parent);
  s.ecs.relationships[parent].known[p]={ring:"public",goodwill:-3,base:0};
  expect(nearbyChatTarget(s,p,n)).toBeNull();
});

it("offers the least visited known alternative when everyone nearby is acquainted",()=>{
  const {state:s,player:p,person:n,parent,sibling,tiles}=peopleWorld();
  s.ecs.playable[p].known=tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  s.knowledge={[p]:{people:Object.fromEntries([n,parent,sibling].map(id=>[id,{conversation:{day:s.days}}]))}};
  s.chat={pairs:{[p+":"+parent]:{encounters:3},[p+":"+sibling]:{encounters:1}}};
  expect(nearbyChatTarget(s,p,n)).toBe(sibling);
});

it.each(["unexplored","dead","blocked","slow"])("does not offer an alternative who is %s",reason=>{
  const {state:s,player:p,person:n,parent,sibling,tiles}=peopleWorld();
  s.ecs.playable[p].known=reason=="unexplored"?[]:tiles.map(id=>require("game/hex").Hex().fromPoint(s.ecs.spatial[id]));
  if(reason=="dead")for(const id of [parent,sibling])s.ecs.personable[id].dead=true;
  for(const tile of tiles) {
    if(reason=="blocked")s.ecs.walkable[tile].neighbours={};
    if(reason=="slow")s.ecs.walkable[tile].speed=.1;
  }
  expect(nearbyChatTarget(s,p,n)).toBeNull();
});
