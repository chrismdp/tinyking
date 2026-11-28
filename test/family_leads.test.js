/* global it, expect */
import { peopleWorld } from "./support/people";
import { familyLeads, familyLocation } from "game/family_leads";
import { familyGoal, familySearchFacts } from "game/mother_family";
import { openingGuidance } from "game/guidance";

function setup() {
  const f=peopleWorld(),s=f.state;
  s.backstories={[f.player]:{motherId:f.parent,relatives:[{id:f.person,name:"Agnes Miller",term:"aunt"},{id:f.sibling,name:"Alice Miller",term:"aunt"}]}};
  s.knowledge={[f.player]:{people:{},maternalFamily:{met:[]}}};
  s.villages.village.id="village";
  s.intro={active:false};s.ui.show={};s.days=.4;
  return f;
}
it("requires disclosure, chooses a real home before a workplace, and does not reveal a face or terrain",()=>{
  const {state:s,player,person,tiles}=setup(),before=JSON.stringify(s.ecs.playable[player]);
  s.ecs.profession={[person]:{workplaceId:"forge"}};s.ecs.spatial.forge={x:10,y:10};
  expect(familyLeads(s)).toEqual([]);
  s.knowledge[player].familyWhereabouts={[person]:{villageId:"village",day:.4}};
  expect(familyLeads(s)[0]).toMatchObject({personId:person,placeId:tiles[3],kind:"home"});
  expect(JSON.stringify(s.ecs.playable[player])).toBe(before);
  expect(s.knowledge[player].people).toEqual({});
  delete s.ecs.spatial[tiles[3]];
  expect(familyLeads(s)[0]).toMatchObject({placeId:"forge",kind:"workplace"});
});
it("uses the disclosed village green when no local door exists and excludes met or departed relatives",()=>{
  const {state:s,player,person,tiles}=setup();
  s.knowledge[player].familyWhereabouts={[person]:{villageId:"village",day:.4}};
  delete s.ecs.spatial[tiles[3]];
  s.villages.village.sharedPlaces=["green"];s.ecs.meetingPlace={green:{kind:"green"}};s.ecs.spatial.green={x:20,y:30};
  expect(familyLeads(s)[0]).toMatchObject({placeId:"green",kind:"meeting"});
  s.ecs.village[person].villageId="away";
  expect(familyLeads(s)).toEqual([]);
  s.ecs.village[person].villageId="village";
  s.knowledge[player].maternalFamily.met.push(person);
  expect(familyLeads(s)).toEqual([]);
});
it("replaces the broad search with a followable lead and never repeats a met relative",()=>{
  const {state:s,player,person,sibling,tiles}=setup();
  expect(familyGoal(s).search.map(r=>r.id)).toEqual([person,sibling]);
  s.knowledge[player].familyWhereabouts={[person]:{villageId:"village",day:.4}};
  expect(familyGoal(s)).toMatchObject({broadSearch:false,leads:[{personId:person}],search:[{id:sibling}]});
  expect(openingGuidance(s)).toMatchObject({key:"family_lead",selectId:tiles[3]});
  s.knowledge[player].maternalFamily.met.push(person,sibling);
  expect(familyGoal(s)).toMatchObject({broadSearch:false,leads:[],search:[]});
});
it("gives an acquainted speaker a specific door binding without disclosing it to the player early",()=>{
  const {state:s,player,person,sibling,tiles}=setup();
  s.ecs.relationships[sibling].known[person]={ring:"social"};
  expect(familySearchFacts(s,player,sibling)[0]).toMatchObject({answer:"known",place_id:tiles[3]});
  expect(familyLocation(s,person)).toMatchObject({placeId:tiles[3],kind:"home"});
  expect(familyLeads(s)).toEqual([]);
});
