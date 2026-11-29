/* global it, expect */
import { peopleWorld } from "./support/people";
import { enqueueTask, expireChatApproach, intendedVisit, chatResultMessage } from "game/manager";
import { openChat } from "game/chat";
import { serialiseGame, restoreGame } from "game/save_game";

it("retains an interrupted intention, refreshes measured availability through needs and work, and resumes explicitly",()=>{
  const {state:s,player:p,person:n}=peopleWorld(),planner=s.ecs.planner[n];
  s.days=6/24;
  enqueueTask(s,{key:"chat"},n,{chatFocus:"family"});
  planner.world.feeling.hungry=true;
  expireChatApproach(s);
  expect(intendedVisit(s)).toMatchObject({personId:n,ready:false,readyAt:null,metadata:{chatFocus:"family"}});
  planner.task=["eat","grain"];planner.world.mealRemaining=.25/24;
  expect(intendedVisit(s).readyAt).toBeCloseTo(6.25/24);
  planner.world.feeling={};planner.task=["perform_subtask_in_slot"];planner.world.workRemaining=.5/24;
  expect(intendedVisit(s).readyAt).toBeCloseTo(6.5/24);
  expect(intendedVisit(s).reason).not.toMatch(/meal|eating|sleep/);
  planner.plan=[["carry_home"]];
  expect(intendedVisit(s).readyAt).toBeNull();
  enqueueTask(s,{key:"move_to_here"},p);
  expect(s.ui.talkResult).toBeUndefined();
  expect(restoreGame(serialiseGame(s)).ui.visitIntention).toMatchObject({personId:n});
  planner.task=["wait_for",1];planner.plan=[];
  const before=JSON.stringify(s),visit=intendedVisit(s);
  expect(visit).toMatchObject({ready:true,readyAt:s.days});
  expect(JSON.stringify(s)).toBe(before);
  enqueueTask(s,{key:"chat"},n,visit.metadata);
  s.ecs.spatial[p]={...s.ecs.spatial[n],x:s.ecs.spatial[n].x-45};
  expect(openChat(s,p,n)).toBe(true);
  expect(s.chat.active.focus).toBe("family");
  expect(intendedVisit(s)).toBeNull();
});

it("keeps the original intention while visiting a nearby neighbour and refreshes an old static result",()=>{
  const {state:s,player:p,person:n,parent}=peopleWorld();
  s.ecs.planner[n].task=["sleep"];s.ecs.personable[n].tiredness=.2;
  enqueueTask(s,{key:"chat"},n);
  s.ui.talkResult={personId:n,message:"Yesterday's sleep"};
  s.ecs.planner[n].task=["eat","grain"];s.ecs.planner[n].world.mealRemaining=.5/24;
  expect(chatResultMessage(s,n)).toMatch(/eating/);
  enqueueTask(s,{key:"chat"},parent,{keepVisitIntention:true});
  expect(intendedVisit(s).personId).toBe(n);
  enqueueTask(s,{key:"chat"},parent);
  expect(intendedVisit(s).personId).toBe(parent);
  expect(s.ecs.planner[n].world.capturedBy).toBeFalsy();
  expect(s.ecs.manager[p].jobs.every(j=>j.targetId!=n)).toBe(true);
});
