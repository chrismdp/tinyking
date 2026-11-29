/* global it, expect */
import { peopleWorld } from "./support/people";
import { openChat, chatChoices, previewLine } from "game/chat";
import { festivalPeople } from "game/seasons";

it.each([6.8,13.8,20.8,27.8])("leaves a fitting introduction after a tired guest's festival opener on day %s",days=>{
  const {state:s,player:p,person:n}=peopleWorld();
  s.days=days;
  s.ecs.spatial[p]={...s.ecs.spatial[n]};
  s.ecs.personable[n].tiredness=.9;
  s.ecs.planner[n].world.festivalPlace={...s.ecs.spatial[n]};
  s.festivals={active:{}};
  expect(openChat(s,p,n)).toBe(true);
  const c=s.chat.active;
  expect(c.transcript[0].family).toBe("festival");
  expect(c.row.some(i=>i.kind=="tired")).toBe(true);
  expect(chatChoices(s).some(l=>l.family=="introduction"&&previewLine(s,l).fits)).toBe(true);
});

it.each([6.8,13.8,20.8,27.8])("fits a real courting exchange with locked fatigue on day %s",days=>{
  const {state:s,player:p,person:n}=peopleWorld();
  s.days=days;s.ecs.spatial[p]={...s.ecs.spatial[n]};
  s.ecs.nameable[p].male=true;
  s.ecs.personality[p].orientation="both";s.ecs.personality[n].orientation="both";
  s.ecs.personable[n].tiredness=.9;
  s.ecs.relationships[n].known[p]={ring:"social",goodwill:16};
  s.ecs.planner[n].world.festivalPlace={...s.ecs.spatial[n]};s.festivals={active:{}};
  expect(openChat(s,p,n)).toBe(true);
  s.chat.active.focus="family";
  const courting=chatChoices(s).find(l=>l.family=="flirt");
  expect(courting).toBeDefined();
  expect(previewLine(s,courting).fits).toBe(true);
  expect(s.chat.active.row.some(i=>i.kind=="tired")).toBe(true);
});

it("fits the advertised family introduction at a tired relative's fair opening",()=>{
  const {state:s,player:p,person:n,parent}=peopleWorld();
  s.days=6.8;s.ecs.spatial[p]={...s.ecs.spatial[n]};
  s.backstories={[p]:{motherId:parent,relatives:[{id:n,name:"Agnes",term:"aunt"}]}};
  s.ecs.personable[n].tiredness=.9;
  s.ecs.planner[n].world.festivalPlace={...s.ecs.spatial[n]};s.festivals={active:{}};
  expect(openChat(s,p,n)).toBe(true);
  s.chat.active.focus="family";
  const introduction=chatChoices(s).find(l=>l.family=="maternal_introduction");
  expect(introduction).toBeDefined();
  expect(previewLine(s,introduction).fits).toBe(true);
});

it("refreshes festival shortcuts when guests leave the current candidate list",()=>{
  const {state:s,person:n,parent,sibling}=peopleWorld();
  s.festivals={active:{}};
  expect(festivalPeople(s,[n,parent])).toEqual(expect.arrayContaining([n,parent]));
  expect(festivalPeople(s,[sibling])).toEqual([sibling]);
  expect(festivalPeople(s,[])).toEqual([]);
});
