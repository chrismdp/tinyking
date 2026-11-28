/* global it, expect */
import { peopleWorld } from "./support/people";
import { peopleGoals, recogniseConversation } from "game/guidance";
import { recordMilestone, journalMilestones, milestoneMorningSummary } from "game/journal_milestones";
import { workOnShelter } from "game/construction";
import { HOUR } from "game/time";

it("announces newly earned local trust once without opening the Journal, and keeps the person's identity",()=>{
  const {state:s,player,person}=peopleWorld();
  s.knowledge={[player]:{people:{[person]:{conversation:{day:s.days}}}}};
  peopleGoals(s);expect(journalMilestones(s)).toEqual([]);
  s.ecs.relationships[person].known[player]={ring:"social"};
  recogniseConversation(s,player,person,[]);
  expect(journalMilestones(s)).toMatchObject([{kind:"trust",personId:person,day:s.days}]);
  expect(s.ui.milestoneNotices).toHaveLength(1);
  peopleGoals(s);recogniseConversation(s,player,person,[]);
  expect(s.ui.milestoneNotices).toHaveLength(1);
  s.ui.playerId=person;expect(journalMilestones(s)).toEqual([]);
});
it("detects trust after an earlier introduction during simulation without a Journal read",()=>{
  const {state:s,player,person,step}=peopleWorld();
  s.knowledge={[player]:{people:{[person]:{conversation:{day:s.days}}}}};
  peopleGoals(s);s.ecs.relationships[person].known[player]={ring:"personal"};
  step(1/60);
  expect(journalMilestones(s)).toMatchObject([{kind:"trust",personId:person}]);
});
it("announces each actual shelter completion once, including upgrades, never a funded unfinished frame",()=>{
  const {state:s,player}=peopleWorld();
  const site="shelter";s.ecs.sleepable={};s.ecs.container={};
  s.ecs.shelter={[site]:{stage:null}};s.ecs.construction={[site]:{stage:"lean-to",delivered:4,work:0}};
  s.ecs.controllable[site]={controllerId:player};s.ecs.nameable[site]={nickname:"Lean-to"};
  workOnShelter(s,player,s.ecs.planner[player].world,HOUR,false,site);
  expect(journalMilestones(s)).toEqual([]);
  workOnShelter(s,player,s.ecs.planner[player].world,HOUR,false,site);
  workOnShelter(s,player,s.ecs.planner[player].world,HOUR,false,site);
  expect(journalMilestones(s)).toMatchObject([{kind:"shelter",placeId:site,stage:"lean-to"}]);
  expect(s.ui.milestoneNotices).toHaveLength(1);
  s.ecs.construction[site]={stage:"hut",delivered:10,work:4};
  workOnShelter(s,player,s.ecs.planner[player].world,HOUR,false,site);
  expect(journalMilestones(s).map(m=>m.stage)).toEqual(["lean-to","hut"]);
});
it("carries results into exactly the following dawn, including work after midnight",()=>{
  const {state:s,player,person}=peopleWorld();
  s.days=2.8;recordMilestone(s,player,"trust",{kind:"trust",personId:person});
  s.days=3.1;recordMilestone(s,player,"shelter:hut",{kind:"shelter",placeId:"hut",stage:"hut"});
  expect(milestoneMorningSummary(s,3.25)).toHaveLength(2);
  expect(milestoneMorningSummary(s,2.25)).toEqual([]);
  expect(milestoneMorningSummary(s,4.25)).toEqual([]);
  s.days=3.25;recordMilestone(s,player,"shelter:house",{kind:"shelter",placeId:"house",stage:"house"});
  expect(milestoneMorningSummary(s,3.25)).toHaveLength(2);
  expect(milestoneMorningSummary(s,4.25)).toHaveLength(1);
});
