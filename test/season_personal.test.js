/* global it, expect */
import { peopleWorld } from "./support/people";
import { recordEvent } from "game/events";
import { recordMilestone } from "game/journal_milestones";
import { seasonLines, SEASON_PAGE_LINES } from "game/seasons";

it("keeps a completed shelter and accepted gift ahead of aggregate work in a busy recap",()=>{
  const {state:s,player:p,person:n}=peopleWorld();s.days=2;
  recordMilestone(s,p,"shelter:home:lean-to",{kind:"shelter",stage:"lean-to",placeId:"home"});
  const gift=recordEvent(s,"gift",[p,n],[],{gifts:[{type:"wood",amount:1}],goodwill:3});
  for(let i=0;i<8;i++)recordEvent(s,"quarrel",[p,n]);
  recordEvent(s,"harvest",[p],[],{quantity:10});
  const lines=seasonLines(s,0);
  expect(lines).toHaveLength(SEASON_PAGE_LINES);
  expect(lines[0]).toMatchObject({id:"shelter:home:lean-to",section:"player"});
  expect(lines[1]).toMatchObject({id:gift.id,section:"player",eventIds:[gift.id]});
  expect(lines.findIndex(l=>l.id=="harvest")).toBeGreaterThan(1);
  expect(seasonLines(s,1)).toEqual([]);
});

it("selects one significant gift, preferring a personal possession over repeated ordinary gifts",()=>{
  const {state:s,player:p,person:n}=peopleWorld();s.days=2;
  s.ecs.possession={keepsake:{name:"Mother's brooch",ownerId:n}};
  s.ecs.good={};
  const keepsake=recordEvent(s,"gift",[p,n],["keepsake"],{goodwill:2});
  recordEvent(s,"gift",[p,n],[],{gifts:[{type:"wood",amount:1}],goodwill:3});
  recordEvent(s,"gift",[n,p],[],{gifts:[{type:"grain",amount:1}],goodwill:10});
  const gifts=seasonLines(s,0).filter(l=>l.eventIds.includes(keepsake.id));
  expect(gifts).toHaveLength(1);
  expect(gifts[0].eventIds).toEqual([keepsake.id]);
  expect(seasonLines(s,0).filter(l=>l.section=="player")).toHaveLength(1);
});
