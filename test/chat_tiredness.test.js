/* global it, expect, jest */
import { peopleWorld } from "./support/people";
import { openChat, closeChat, speakLine, chatChoices, previewLine, patience } from "game/chat";
import { chatRecord } from "game/chat_patience";
import { chatUnavailable } from "game/manager";
import { openingGuidance } from "game/guidance";
import { predicate } from "game/chat_facts";
import { Hex } from "game/hex";
import { serialiseGame, restoreGame } from "game/save_game";
import { poppingRow } from "../src/components/chat_presentation";

jest.mock("game/name", () => ({name:n=>n?.nickname||"?",firstName:n=>n?.nickname?.split(" ")[0]||"?",familyName:n=>n?.nickname?.split(" ")[1]||"?"}));
const topic=key=>({kind:"topic",key});
const line=(id,icons,extra={})=>({id,key:id,useKey:id,speaker:"player",text:id,icons,effects:[],tags:{},disclosure:{},...extra});
function setup(tiredness=0,ring="public",goodwill=0) {
  const w=peopleWorld(),{state:s,player:p,person:n}=w;
  s.ecs.spatial[p]={...s.ecs.spatial[n],x:s.ecs.spatial[n].x-45};
  s.ecs.personable[n].tiredness=tiredness;
  s.ecs.relationships[n].known[p]={ring,goodwill,base:goodwill};
  if(ring=="intimate")s.opinionThresholds={hate:-1000,love:-999};
  s.ui.actions={close_chat:()=>closeChat(s)};
  return w;
}

it.each([["public",0,6],["personal",45,9],["intimate",90,12]])("seeds %s rows from the other person's tiredness at both strict thresholds",(ring,goodwill,max)=>{
  for(const [tiredness,usable] of [[0,max],[1.2,max],[1.2001,Math.floor(max/2)],[1.8,Math.floor(max/2)],[1.8001,2]]) {
    const {state:s,player:p,person:n}=setup(tiredness,ring,goodwill);
    expect(patience(s,p,n)).toMatchObject({max,minimum:Math.min(3,usable),free:usable});
    expect(openChat(s,p,n)).toBe(true);
    const c=s.chat.active;
    expect(c.row.filter(i=>i.kind=="tired")).toHaveLength(max-usable);
    expect(c.transcript[0].presentation.before.row).toEqual(Array.from({length:max-usable},()=>({kind:"tired"})));
    expect(c.row.length+patience(s,p,n).resting).toBeLessThanOrEqual(max);
    expect(chatChoices(s).some(l=>previewLine(s,l).fits)).toBe(true);
  }
});

it("ends a tired person's chat sooner by filling the same visible row",()=>{
  for(const tiredness of [0,1.3]) {
    const {state:s,player:p,person:n}=setup(tiredness);
    expect(openChat(s,p,n)).toBe(true);
    const c=s.chat.active;
    speakLine(s,line("clear-opening",c.row.filter(i=>i.kind!="tired")));
    expect(c.row).toHaveLength(tiredness?3:0);
    expect(speakLine(s,line("three-topics",["work","faith","harvest"].map(topic)))).toBe(true);
    expect(c.endReason).toBe(tiredness?"row_full":undefined);
    expect(c.row).toHaveLength(tiredness?6:3);
  }
});

it("never matches tired fillers in previews, speech or playback, and preserves locked cells through saves and answer overflow",()=>{
  const {state:s,player:p,person:n}=setup(1.9);
  expect(openChat(s,p,n)).toBe(true);
  const c=s.chat.active;
  speakLine(s,line("clear-opening",c.row.filter(i=>i.kind!="tired")));
  for(let i=0;i<6;i++)speakLine(s,line("match"+i,[topic("work")]));
  speakLine(s,line("defy",[],{defiant:true}));
  const restored=restoreGame(serialiseGame(s)),active=restored.chat.active;
  expect(active.row).toEqual([...Array.from({length:4},()=>({kind:"tired"})),{kind:"grievance"}]);
  const filler=line("filler",[{kind:"tired"}]);
  expect(previewLine(restored,filler).matches).toBe(0);
  expect(poppingRow(filler,active.row).every(cell=>cell.pop===null)).toBe(true);
  active.expectation="work";
  expect(speakLine(restored,line("answer",[topic("work"),topic("faith")],{answers:["work"]}))).toBe(true);
  expect(active.row.filter(i=>i.kind=="tired")).toHaveLength(4);
  expect(active.row.filter(i=>i.kind=="grievance")).toHaveLength(1);
  expect(active.lastPops.some(i=>["tired","grievance"].includes(i.kind))).toBe(false);
  closeChat(restored);
  expect(restored.chat.active).toBeUndefined();
  expect(chatRecord(restored,p,n).resting).toBe(2);
});

it("reserves required opening room without dropping tired cells when patience is spent",()=>{
  const {state:s,player:p,person:n}=setup(1.9);
  chatRecord(s,p,n).resting=6;
  expect(openChat(s,p,n,{openingFamily:"greeting",required:true})).toBe(true);
  expect(s.chat.active.row.filter(i=>i.kind=="tired")).toHaveLength(4);
  expect(patience(s,p,n).resting).toBe(0);
  expect(s.chat.active.row).toHaveLength(6);
});

it("keeps the original tired cells and two usable cells when regard reduces the row size",()=>{
  const {state:s,player:p,person:n}=setup(1.9,"intimate",90);
  expect(openChat(s,p,n)).toBe(true);
  speakLine(s,line("clear-opening",s.chat.active.row.filter(i=>i.kind!="tired")));
  speakLine(s,line("defy",[],{defiant:true}));
  expect(s.ecs.relationships[n].known[p].goodwill).toBeLessThan(90);
  expect(s.chat.active.row.filter(i=>i.kind=="tired")).toHaveLength(10);
  expect(patience(s,p,n).max).toBeGreaterThanOrEqual(12);
});

it.each([[0,3,3],[1.3,0,3],[1.9,0,2]])("uses occupied cells consistently for starting, hints and free-cell predicates: %s",(tiredness,resting,free)=>{
  const {state:s,player:p,person:n,tiles,parent,sibling}=setup(tiredness);
  s.intro={active:false};s.ui.show={};
  s.ecs.playable[p].known=tiles.map(id=>Hex().fromPoint(s.ecs.spatial[id]));
  for(const id of [parent,sibling])s.ecs.planner[id].world.feeling.tired=true;
  chatRecord(s,p,n).resting=resting;
  s.ecs.personable[p].tiredness=2;
  expect(chatUnavailable(s,p,n)).toBeNull();
  expect(openingGuidance(s).targetId).toBe(n);
  expect(patience(s,p,n).free).toBe(free);
  expect(openChat(s,p,n)).toBe(true);
  const c=s.chat.active;
  const empty=patience(s,p,n).max-patience(s,p,n).resting-c.row.length;
  expect(predicate(s,c,{}, {test:"free_cells_at_least",args:{count:empty}})).toBe(true);
  expect(predicate(s,c,{}, {test:"free_cells_at_least",args:{count:empty+1}})).toBe(false);
  closeChat(s);chatRecord(s,p,n).resting=resting+1;
  expect(chatUnavailable(s,p,n)).toBeTruthy();
  expect(openingGuidance(s).targetId).toBeUndefined();
  expect(openChat(s,p,n)).toBe(false);
});

it("still refuses someone whose planner says they need rest before setting off",()=>{
  const {state:s,player:p,person:n}=setup(1.9);
  s.ecs.planner[n].world.feeling.tired=true;
  expect(chatUnavailable(s,p,n)).toBeTruthy();
  expect(openChat(s,p,n)).toBe(false);
});
